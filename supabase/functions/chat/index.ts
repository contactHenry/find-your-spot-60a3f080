import { createOpenAI } from "npm:@ai-sdk/openai@4";
import { createClient } from "npm:@supabase/supabase-js@2";
import { convertToModelMessages, jsonSchema, stepCountIs, streamText, tool, validateUIMessages } from "npm:ai@7";
import { z } from "npm:zod@4";
import { distanceKm, filterByApproximateDistance, inferKnownLocation, isValidCoordinates, LOCATION_COORDS, MAX_ASSISTANT_NEARBY_DISTANCE_KM } from "../_shared/location-coords.ts";
import {
  createLovableAiGatewayRunIdFetch,
  getLovableAiGatewayResponseHeaders,
  getLovableAiGatewayRunId,
  withLovableAiGatewayRunIdHeader,
} from "../_shared/run-id.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-lovable-aig-run-id",
  "Access-Control-Expose-Headers": "X-Lovable-AIG-Run-ID",
};
const MAX_MESSAGES = 24;
const MAX_MESSAGE_LENGTH = 4_000;
const MAX_RESULTS = 6;
const assistantSchema = z.object({
  action: z.enum(["chat", "resume"]).optional(),
  messages: z.array(z.object({
    id: z.string().max(128),
    role: z.enum(["user", "assistant"]),
    parts: z.array(z.object({
      type: z.string().max(64),
      text: z.string().max(MAX_MESSAGE_LENGTH).optional(),
      state: z.string().max(64).optional(),
      toolCallId: z.string().max(128).optional(),
      toolName: z.string().max(128).optional(),
      input: z.unknown().optional(),
      output: z.unknown().optional(),
      errorText: z.string().max(500).optional(),
      providerExecuted: z.boolean().optional(),
    }).passthrough()).max(40),
  }).passthrough()).min(1).max(MAX_MESSAGES).optional(),
  location: z.object({ latitude: z.number(), longitude: z.number() }).strict().nullable().optional(),
}).strict();

const SAFE_INSTRUCTIONS = `You are the Listoria homepage assistant. Help people discover real directory listings and explain how to list a business. Be concise, warm, and accurate.
For listing requests, call the search_public_listings tool and use only its returned results. When a category is implied by general terms (for example wellness, gym, spa, or restaurant), search that category rather than treating the general term as an exact listing title. Keep requested city or neighborhood filters in place; never replace a location-specific empty result with listings from other places. Do not invent businesses, prices, ratings, locations, availability, or contact details. Directory listings do not establish live booking availability.
If this request includes coordinates from the visitor tapping the nearby button, call find_nearby_listings before answering. Do not ask for a city or neighborhood when coordinates are included. Distances are approximate because results use area centroids, not exact business addresses. Nearby results are limited to approximately 100 km. If the tool returns listings, include them in the answer and do not claim none were found; if no listings are returned, explain that no current listings were found nearby.
Listoria is a discovery directory, not an in-app booking, reservation, or checkout service. Prices are informational; advise users to confirm directly with a business. Favorites and reviews are available. To apply to list, go to /list-your-property; provide business name, category, city/neighborhood, starting price, a description of at least 20 characters, and one photo. Website and phone are optional. Applications are reviewed; users can see status on the applications page. Support is at /info/contact.
Do not imply a booking or payment flow exists. Never request or repeat precise location data. Do not make unsupported promises.`;

function jsonError(message: string, status: number, headers = corsHeaders) {
  return new Response(JSON.stringify({ error: message }), { status, headers: { ...headers, "Content-Type": "application/json" } });
}

function cleanText(value: string) {
  return value.replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 100);
}

function inferCategory(value: string) {
  const query = cleanText(value).toLowerCase();
  const categories: [string, string[]][] = [
    ["Fitness & Wellness", ["fitness", "wellness", "gym", "yoga", "pilates", "climbing", "sauna", "massage"]],
    ["Beauty & Spa", ["beauty", "spa", "facial", "nail", "salon", "skincare"]],
    ["Restaurants", ["restaurant", "dining", "food", "sushi", "brunch", "dinner", "lunch"]],
    ["Coffee & Cafés", ["coffee", "cafe", "espresso", "bakery"]],
    ["Home Services", ["home service", "plumber", "plumbing", "electrician", "cleaning", "repair"]],
  ];
  return categories.find(([, terms]) => terms.some((term) => query.includes(term)))?.[0];
}

function parseUpstreamMessage(body: unknown, fallback: string) {
  if (typeof body === "object" && body !== null && "message" in body && typeof body.message === "string") return body.message.slice(0, 500);
  if (typeof body === "object" && body !== null && "error" in body) {
    const err = body.error;
    if (typeof err === "object" && err !== null && "message" in err && typeof err.message === "string") return err.message.slice(0, 500);
    if (typeof err === "string") return err.slice(0, 500);
  }
  return fallback;
}

function providerAccessDenied(body: unknown) {
  if (typeof body !== "object" || body === null) return true;
  const type = "type" in body && typeof body.type === "string" ? body.type : "";
  const props = "props" in body && typeof body.props === "object" && body.props !== null ? body.props : null;
  const requires = props && "requires" in props && typeof props.requires === "string" ? props.requires : "";
  if (requires) return false;
  return !["provider_not_available_in_region", "model_requires_retention_consent", "model_vendor_not_enabled", "credit_limit_reached"].includes(type);
}

function corsPreflight() {
  return new Response("ok", { headers: corsHeaders });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return corsPreflight();
  if (request.method !== "POST") return jsonError("Method not allowed.", 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const aiKey = Deno.env.get("LOVABLE_API_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey || !aiKey) return jsonError("The assistant is not configured yet. Please try again later.", 503);

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 64_000) return jsonError("This message is too long. Please shorten it and try again.", 413);
  let input: z.infer<typeof assistantSchema>;
  try {
    const requestBody = await request.text();
    if (requestBody.length > 64_000) return jsonError("This message is too long. Please shorten it and try again.", 413);
    input = assistantSchema.parse(JSON.parse(requestBody));
  } catch {
    return jsonError("That chat request could not be read. Please try again.", 400);
  }
  const action = input.action ?? "chat";
  if (action === "chat") {
    const lastMessage = input.messages?.at(-1);
    if (!lastMessage || lastMessage.role !== "user") return jsonError("Please send a message to continue.", 400);
    const lastText = lastMessage.parts.filter((part): part is { type: "text"; text: string } =>
      typeof part === "object" && part !== null && "type" in part && part.type === "text" && "text" in part && typeof part.text === "string",
    ).map((part) => part.text).join(" ").trim();
    if (!lastText || lastText.length > MAX_MESSAGE_LENGTH) return jsonError("Please send a message under 4,000 characters.", 400);
    if (input.messages?.some((message) => message.parts.some((part) =>
      typeof part === "object" && part !== null && "type" in part && part.type === "text" && "text" in part && typeof part.text === "string" && part.text.length > MAX_MESSAGE_LENGTH,
    ))) return jsonError("Each message must be under 4,000 characters. Please start a new chat.", 400);
  }
  if (input.location && !isValidCoordinates(input.location.latitude, input.location.longitude)) return jsonError("Location could not be verified. Please try again without nearby results.", 400);

  const serviceClient = createClient(supabaseUrl, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const authHeader = request.headers.get("authorization") ?? "";
  const bearer = authHeader.match(/^Bearer\s+(.+)$/i)?.[1];
  const apiKey = request.headers.get("apikey");
  if (!apiKey || !bearer) return jsonError("This request could not be authenticated.", 401);
  const dataClient = createClient(supabaseUrl, apiKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: `Bearer ${bearer}` } },
  });
  const { error: keyCheckError } = await dataClient.from("listings").select("id").limit(0);
  if (keyCheckError) return jsonError("This request could not be authenticated.", 401);
  const authClient = createClient(supabaseUrl, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
  let userId: string | null = null;
  let tokenRole: string | null = null;
  if (action === "resume" || bearer !== apiKey) {
    if (bearer === apiKey) return jsonError("Please sign in as a Listoria administrator to restore assistant access.", 401);
    const { data: authData, error: authError } = await authClient.auth.getUser(bearer);
    userId = authData.user?.id ?? null;
    tokenRole = authData.user ? "authenticated" : null;
    if (authError || !userId) {
      return jsonError("Your app session could not be verified. Please refresh and try again.", 401);
    }
  } else {
    // The discovery chat is intentionally public; it exposes only public listings.
    tokenRole = "anon";
  }
  if (action === "resume") {
    if (tokenRole !== "authenticated" || !userId) return jsonError("Please sign in as a Listoria administrator to restore assistant access.", 401);
    const { data: roles, error: roleError } = await serviceClient.from("user_roles").select("role").eq("user_id", userId);
    if (roleError || !roles?.some((role) => role.role === "admin")) return jsonError("Only a Listoria administrator can restore assistant access.", 403);
    const { error: resumeError } = await serviceClient.from("ai_provider_access_state").upsert({
      id: true,
      blocked: false,
      http_status: null,
      reason: null,
      blocked_at: null,
    }, { onConflict: "id" });
    if (resumeError) return jsonError("Assistant access could not be restored. Please try again later.", 503);
    return new Response(JSON.stringify({ ok: true }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
  const { data: accessState, error: stateError } = await serviceClient
    .from("ai_provider_access_state")
    .select("blocked, http_status, reason")
    .eq("id", true)
    .maybeSingle();
  if (stateError) return jsonError("The assistant is temporarily unavailable. Please try again later.", 503);
  if (accessState?.blocked) {
    const status = accessState.http_status === 403 ? 403 : 503;
    return jsonError(accessState.reason ?? "The assistant is temporarily unavailable. Please try again later.", status);
  }

  const listingQuery = async (query: string, category?: string, location?: string, limit = MAX_RESULTS) => {
    let requestQuery = dataClient.from("listings")
      .select("id, title, description, price_range, rating, location, image_url, category_id, categories(name)")
      .order("rating", { ascending: false })
      .limit(limit);
    const safeQuery = cleanText(query);
    if (safeQuery) {
      const pattern = `%${safeQuery}%`;
      requestQuery = requestQuery.or(`title.ilike.${pattern},description.ilike.${pattern},location.ilike.${pattern}`);
    }
    if (category) {
      const { data: categories, error } = await dataClient.from("categories").select("id, name").ilike("name", `%${cleanText(category)}%`).limit(5);
      if (error) throw new Error("Category search is temporarily unavailable.");
      if (!categories?.length) return [];
      requestQuery = requestQuery.in("category_id", categories.map((item) => item.id));
    }
    if (location) requestQuery = requestQuery.ilike("location", `%${cleanText(location)}%`);
    const { data, error } = await requestQuery;
    if (error) throw new Error("Listing search is temporarily unavailable.");
    return data ?? [];
  };

  const userLatLng = input.location ? [input.location.latitude, input.location.longitude] as [number, number] : null;
  const recentUserContext = (input.messages ?? [])
    .filter((message) => message.role === "user")
    .slice(-4, -1)
    .flatMap((message) => message.parts.map((part) => typeof part.text === "string" ? part.text : ""))
    .join(" ");
  const tools = {
    search_public_listings: tool({
      description: "Search the live public directory by service/business words, category, or neighborhood; returns up to six listings.",
      inputSchema: jsonSchema<{ query: string; category: string | null; location: string | null }>({
        type: "object",
        properties: {
          query: { type: "string", maxLength: 100 },
          category: { type: ["string", "null"], maxLength: 80 },
          location: { type: ["string", "null"], maxLength: 100 },
        },
        required: ["query", "category", "location"],
        additionalProperties: false,
      }),
      execute: async ({ query, category, location }) => {
        const inferredCategory = category ?? inferCategory(query) ?? inferCategory(recentUserContext);
        const inferredLocation = location ?? inferKnownLocation(query) ?? inferKnownLocation(recentUserContext);
        const categorySearch = Boolean(inferredCategory && inferredLocation);
        const results = await listingQuery(categorySearch ? "" : query, inferredCategory, inferredLocation);
        return results;
      },
    }),
    find_nearby_listings: tool({
      description: "Find current directory entries near the visitor, only when this request includes their one-time location coordinates. Distances are approximate area-level estimates.",
      inputSchema: jsonSchema<{ category: string | null; query: string }>({
        type: "object",
        properties: {
          category: { type: ["string", "null"], maxLength: 80 },
          query: { type: "string", maxLength: 100 },
        },
        required: ["category", "query"],
        additionalProperties: false,
      }),
      execute: async ({ category, query }) => {
        if (!userLatLng) return { listings: [], note: "Nearby search needs the visitor to tap Find near me first." };
        const inferredCategory = category ?? inferCategory(query);
        const categorySearch = Boolean(inferredCategory);
        let listings = await listingQuery(categorySearch ? "" : query, inferredCategory, undefined, 250);
        if (listings.length === 0 && inferredCategory) listings = await listingQuery("", inferredCategory, undefined, 250);
        const sorted = filterByApproximateDistance(listings, userLatLng).slice(0, MAX_RESULTS);
        return {
          listings: sorted.map((listing) => ({ ...listing, approximate_distance_km: LOCATION_COORDS[listing.location] ? Math.round(distanceKm(userLatLng, LOCATION_COORDS[listing.location])) : null })),
          note: `Only results within approximately ${MAX_ASSISTANT_NEARBY_DISTANCE_KM} km are included. Distances are rough neighborhood-level estimates, not exact business distances.`,
        };
      },
    }),
  };

  let resolveUpstreamResponse: (value: Response) => void = () => {};
  let firstUpstreamResponse: Response | undefined;
  const upstreamResponse = new Promise<Response>((resolve) => { resolveUpstreamResponse = resolve; });
  const persistProviderBlock = async (response: Response, body: unknown) => {
    if (response.status !== 403 || !providerAccessDenied(body)) return;
    const reason = parseUpstreamMessage(body, "The assistant is temporarily unavailable until provider access is restored.");
    const { error } = await serviceClient.from("ai_provider_access_state").upsert({
      id: true,
      blocked: true,
      http_status: 403,
      reason,
      blocked_at: new Date().toISOString(),
    }, { onConflict: "id" });
    if (error) console.error("Could not persist assistant provider block", error.message);
  };
  const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(request));
  const provider = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey: aiKey,
    headers: { "Lovable-API-Key": aiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: async (resource, init) => {
      const upstream = await runIdFetch.fetch(resource, init);
      if (upstream.status === 403) {
        const body = await upstream.clone().json().catch(() => null);
        await persistProviderBlock(upstream, body);
      }
      if (!firstUpstreamResponse) {
        firstUpstreamResponse = upstream;
        resolveUpstreamResponse(upstream);
      }
      return upstream;
    },
  });

  try {
    const validatedMessages = await validateUIMessages({ messages: input.messages as never, tools });
    const modelMessages = await convertToModelMessages(validatedMessages, { tools });
    const result = streamText({
      model: provider.responses("openai/gpt-6-astra"),
      instructions: SAFE_INSTRUCTIONS,
      messages: modelMessages,
      tools,
      ...(!userLatLng ? { activeTools: ["search_public_listings" as const] } : {}),
      prepareStep: ({ stepNumber }) => userLatLng && stepNumber === 0
        ? { toolChoice: { type: "tool" as const, toolName: "find_nearby_listings" as const } }
        : undefined,
      stopWhen: stepCountIs(2),
      maxRetries: 0,
      abortSignal: request.signal,
      providerOptions: {
        openai: {
          forceReasoning: true,
          reasoningEffort: "low",
          reasoningSummary: "auto",
          store: false,
          include: ["reasoning.encrypted_content"],
        },
      },
      onError: ({ error }) => console.error("Homepage assistant stream error", error instanceof Error ? error.name : "unknown"),
    });
    const sdkResponse = result.toUIMessageStreamResponse({
      sendReasoning: true,
      onError: (error) => error instanceof Error ? error.message.slice(0, 500) : "The assistant could not complete that request.",
    });

    const firstResponse = await Promise.race([
      upstreamResponse,
      request.signal.aborted ? Promise.resolve(null) : new Promise<null>((resolve) => request.signal.addEventListener("abort", () => resolve(null), { once: true })),
    ]);
    if (request.signal.aborted) return jsonError("Request cancelled.", 499);
    if (!firstResponse) return jsonError("The request could not be completed.", 503);
    if (!firstResponse.ok) {
      const body = await firstResponse.clone().json().catch(() => null);
      const status = firstResponse.status;
      const safeMessage = parseUpstreamMessage(body, status === 401
        ? "The assistant is not configured yet. Please try again later."
        : "The assistant is temporarily unavailable. Please try again later.");
      if (status === 403) {
        await persistProviderBlock(firstResponse, body);
      }
      return jsonError(safeMessage, status, getLovableAiGatewayResponseHeaders(firstResponse.headers, corsHeaders));
    }
    return await withLovableAiGatewayRunIdHeader(sdkResponse, runIdFetch, corsHeaders);
  } catch (error) {
    if (request.signal.aborted) return jsonError("Request cancelled.", 499);
    console.error("Homepage assistant request error", error instanceof Error ? error.name : "unknown");
    return jsonError(error instanceof Error ? error.message.slice(0, 500) : "The assistant could not complete that request.", 500);
  }
});