import { createOpenAI } from "npm:@ai-sdk/openai@4";
import { createClient } from "npm:@supabase/supabase-js@2";
import { convertToModelMessages, stepCountIs, streamText, tool } from "npm:ai@7";
import { z } from "npm:zod@4";
import { distanceKm, isValidCoordinates, LOCATION_COORDS, sortByApproximateDistance } from "../_shared/location-coords.ts";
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
  messages: z.array(z.object({
    id: z.string().max(128),
    role: z.enum(["user", "assistant"]),
    parts: z.array(z.unknown()).max(40),
  }).strict()).min(1).max(MAX_MESSAGES),
  location: z.object({ latitude: z.number(), longitude: z.number() }).strict().nullable().optional(),
}).strict();

const SAFE_INSTRUCTIONS = `You are the Listoria homepage assistant. Help people discover real directory listings and explain how to list a business. Be concise, warm, and accurate.
For listing requests, call the search_public_listings tool and use only its returned results. Do not invent businesses, prices, ratings, locations, availability, or contact details. Directory listings do not establish live booking availability.
For a nearby request, call find_nearby_listings only when coordinates are included in this request. Distances are approximate because results use area centroids, not exact business addresses.
Listoria is a discovery directory, not an in-app booking, reservation, or checkout service. Prices are informational; advise users to confirm directly with a business. Favorites and reviews are available. To apply to list, go to /list-your-property; provide business name, category, city/neighborhood, starting price, a description of at least 20 characters, and one photo. Website and phone are optional. Applications are reviewed; users can see status on the applications page. Support is at /info/contact.
Do not imply a booking or payment flow exists. Never request or repeat precise location data. Do not make unsupported promises.`;

function jsonError(message: string, status: number, headers = corsHeaders) {
  return new Response(JSON.stringify({ error: message }), { status, headers: { ...headers, "Content-Type": "application/json" } });
}

function cleanText(value: string) {
  return value.replace(/[,.()%*\\"']/g, " ").trim().slice(0, 100);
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
    input = assistantSchema.parse(await request.json());
  } catch {
    return jsonError("That chat request could not be read. Please try again.", 400);
  }
  const lastMessage = input.messages.at(-1);
  if (!lastMessage || lastMessage.role !== "user") return jsonError("Please send a message to continue.", 400);
  const lastText = lastMessage.parts.filter((part): part is { type: "text"; text: string } =>
    typeof part === "object" && part !== null && "type" in part && part.type === "text" && "text" in part && typeof part.text === "string",
  ).map((part) => part.text).join(" ").trim();
  if (!lastText || lastText.length > MAX_MESSAGE_LENGTH) return jsonError("Please send a message under 4,000 characters.", 400);
  if (input.messages.some((message) => message.role === "assistant" && message.parts.some((part) =>
    typeof part === "object" && part !== null && "type" in part && typeof part.type === "string" && part.type.startsWith("tool-"),
  ))) return jsonError("Please start a new chat to continue.", 400);
  if (input.location && !isValidCoordinates(input.location.latitude, input.location.longitude)) return jsonError("Location could not be verified. Please try again without nearby results.", 400);

  const serviceClient = createClient(supabaseUrl, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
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

  const dataClient = createClient(supabaseUrl, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const listingQuery = async (query: string, category?: string, location?: string) => {
    let requestQuery = dataClient.from("listings")
      .select("id, title, description, price_range, rating, location, image_url, category_id, categories(name)")
      .order("rating", { ascending: false })
      .limit(MAX_RESULTS);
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
  const tools = {
    search_public_listings: tool({
      description: "Search the live public directory by service/business words, category, or neighborhood; returns up to six listings.",
      inputSchema: z.object({ query: z.string().max(100), category: z.string().max(80).nullable(), location: z.string().max(100).nullable() }),
      execute: async ({ query, category, location }) => listingQuery(query, category ?? undefined, location ?? undefined),
    }),
    find_nearby_listings: tool({
      description: "Find current directory entries near the visitor, only when this request includes their one-time location coordinates. Distances are approximate area-level estimates.",
      inputSchema: z.object({ category: z.string().max(80).nullable(), query: z.string().max(100) }),
      execute: async ({ category, query }) => {
        if (!userLatLng) return { listings: [], note: "Nearby search needs the visitor to tap Find near me first." };
        const listings = await listingQuery(query, category ?? undefined);
        const sorted = sortByApproximateDistance(listings, userLatLng).slice(0, MAX_RESULTS);
        return {
          listings: sorted.map((listing) => ({ ...listing, approximate_distance_km: LOCATION_COORDS[listing.location] ? Math.round(distanceKm(userLatLng, LOCATION_COORDS[listing.location])) : null })),
          note: "Distances are rough neighborhood-level estimates, not exact business distances.",
        };
      },
    }),
  };

  let resolveUpstreamResponse: (value: Response) => void = () => {};
  let firstUpstreamResponse: Response | undefined;
  const upstreamResponse = new Promise<Response>((resolve) => { resolveUpstreamResponse = resolve; });
  const runIdFetch = createLovableAiGatewayRunIdFetch(getLovableAiGatewayRunId(request));
  const provider = createOpenAI({
    baseURL: "https://ai.gateway.lovable.dev/v1",
    apiKey: aiKey,
    headers: { "Lovable-API-Key": aiKey, "X-Lovable-AIG-SDK": "vercel-ai-sdk" },
    fetch: async (resource, init) => {
      const upstream = await runIdFetch.fetch(resource, init);
      if (!firstUpstreamResponse) {
        firstUpstreamResponse = upstream;
        resolveUpstreamResponse(upstream);
      }
      return upstream;
    },
  });

  try {
    const modelMessages = await convertToModelMessages(input.messages as never, { tools });
    const result = streamText({
      model: provider.responses("openai/gpt-6-astra"),
      instructions: SAFE_INSTRUCTIONS,
      messages: modelMessages,
      tools,
      stopWhen: stepCountIs(4),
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
        const { error: persistError } = await serviceClient.from("ai_provider_access_state").upsert({
          id: true,
          blocked: true,
          http_status: status,
          reason: safeMessage,
          blocked_at: new Date().toISOString(),
        }, { onConflict: "id" });
        if (persistError) console.error("Could not persist assistant provider block", persistError.message);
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