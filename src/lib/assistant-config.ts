/**
 * Which homepage chat is shown. One launcher only:
 * - "legacy": the original Listoria chat (HomepageAssistant) everywhere.
 * - "preview": the AI Connect chat in previews, the original chat on the published site.
 * - "aiconnect": the AI Connect chat everywhere.
 * To roll back, set this to "legacy".
 */
export type AssistantMode = "legacy" | "preview" | "aiconnect";
export const ASSISTANT_MODE: AssistantMode = "preview";

/** Public TensorPass site key (not a secret). Empty until the site owner creates one. */
export const TENSORPASS_SITE_KEY = "";

const PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const LIVE_PREVIEW_LABEL = /^live--[0-9a-f-]{36}(?:-thr[_-][a-z0-9]+)?$/;
const PREVIEW_SUFFIXES = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];

export function isPreviewHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (host === "localhost" || host === "127.0.0.1") return true;
  if (host.endsWith(".lovableproject.com") || host.endsWith(".lovableproject-dev.com")) return true;
  const suffix = PREVIEW_SUFFIXES.find((item) => host.endsWith(item));
  if (!suffix) return false;
  const labels = host.slice(0, -suffix.length).split(".");
  if (labels.length === 1) return PREVIEW_LABEL.test(labels[0]) || /^project--[0-9a-f-]{36}-dev$/.test(labels[0]);
  return labels.length === 2 && (LIVE_PREVIEW_LABEL.test(labels[0]) || PREVIEW_LABEL.test(labels[0]));
}

/** Decide which chat a page shows. `?assistant=legacy|aiconnect` overrides in previews only, for testing. */
export function resolveAssistant(mode: AssistantMode, hostname: string, search = ""): "legacy" | "aiconnect" {
  const preview = isPreviewHost(hostname);
  if (preview) {
    const override = new URLSearchParams(search).get("assistant");
    if (override === "legacy" || override === "aiconnect") return override;
  }
  if (mode === "aiconnect") return "aiconnect";
  return mode === "preview" && preview ? "aiconnect" : "legacy";
}

/** The MCP server's public address, derived from the backend address. */
export function mcpServerUrl(): string {
  const configured = String(import.meta.env.VITE_SUPABASE_URL ?? "");
  const url = new URL(configured);
  const legacyCloud = url.hostname.endsWith(".lovable.cloud") && !url.hostname.startsWith("c--");
  const base = legacyCloud ? `https://${import.meta.env.VITE_SUPABASE_PROJECT_ID}.supabase.co` : url.toString().replace(/\/+$/, "");
  return `${base}/functions/v1/mcp`;
}

/** Based on the original chat's SAFE_INSTRUCTIONS, with name-based nearby search instead of coordinates. */
export const AICONNECT_SYSTEM_PROMPT = `You are the Listoria homepage assistant. Help people discover real directory listings and explain how to list a business. Be concise, warm, and accurate.
For listing requests, call the search_listings tool and use only its returned results. When a category is implied by general terms (for example wellness, gym, spa, or restaurant), search that category rather than treating the general term as an exact listing title. Keep requested city or neighborhood filters in place; never replace a location-specific empty result with listings from other places. Do not invent businesses, prices, ratings, locations, availability, or contact details. Directory listings do not establish live booking availability. Link each listing with the url the tool returns.
For "near me" or nearby requests, ask which city or neighborhood the visitor means, then call find_listings_near with that name. Never ask for or repeat an address, coordinates or other precise location. Distances are approximate because results use area centers, not exact business addresses, and are limited to roughly 100 km. If no listings are returned, say none were found nearby.
Use get_listing_details when the visitor asks about one specific listing.
If the visitor wants more information about a listing, collect their name, email and a short message, repeat them back, then call request_listing_info. The visitor confirms in a card before it is sent. It only saves a request for the Listoria team; it does not book, pay or contact the business, and no response time is promised.
If you have no tools available, the visitor has not signed in to Listoria yet: tell them to use the "Sign in to Listoria" button under the message box, and do not answer listing questions from memory.
Listoria is a discovery directory, not an in-app booking, reservation, or checkout service. Prices are informational; advise users to confirm directly with a business. Favorites and reviews are available. To apply to list, go to /list-your-property; provide business name, category, city/neighborhood, starting price, a description of at least 20 characters, and one photo. Website and phone are optional. Applications are reviewed; users can see status on the applications page. Support is at /info/contact.
Do not imply a booking or payment flow exists. Do not make unsupported promises.`;
