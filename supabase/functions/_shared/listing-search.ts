// Listing search rules shared by the homepage chat function and the MCP tools.
// Dependency-free: callers pass their own database client.
import { distanceKm, filterByApproximateDistance, inferKnownLocation, LOCATION_COORDS, MAX_ASSISTANT_NEARBY_DISTANCE_KM } from "./location-coords.ts";

export const MAX_LISTING_RESULTS = 6;
export const MAX_QUERY_LENGTH = 100;
export const MAX_CATEGORY_LENGTH = 80;
const LISTING_FIELDS = "id, title, description, price_range, rating, location, image_url, category_id, categories(name)";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// deno-lint-ignore no-explicit-any
type ListingClient = { from: (table: string) => any };

export interface PublicListing {
  id: string;
  title: string;
  description: string;
  price_range: string;
  rating: number;
  location: string;
  image_url: string;
  category_id: string;
  categories: { name: string } | null;
}

export function cleanText(value: string): string {
  return value.replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, MAX_QUERY_LENGTH);
}

export function inferCategory(value: string): string | undefined {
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

/** Match a category by its words, so "Fitness & Wellness" is found despite the stripped "&". */
export function categoryPattern(category: string): string {
  return `%${cleanText(category).split(" ").join("%")}%`;
}

export function isListingId(value: unknown): value is string {
  return typeof value === "string" && UUID_PATTERN.test(value);
}

/** Public listings by free text, category name and location text, best rated first. */
export async function queryPublicListings(
  client: ListingClient,
  query: string,
  category?: string,
  location?: string,
  limit = MAX_LISTING_RESULTS,
): Promise<PublicListing[]> {
  let requestQuery = client.from("listings").select(LISTING_FIELDS).order("rating", { ascending: false }).limit(limit);
  const safeQuery = cleanText(query);
  if (safeQuery) {
    const pattern = `%${safeQuery}%`;
    requestQuery = requestQuery.or(`title.ilike.${pattern},description.ilike.${pattern},location.ilike.${pattern}`);
  }
  if (category) {
    const { data: categories, error } = await client.from("categories").select("id, name").ilike("name", categoryPattern(category)).limit(5);
    if (error) throw new Error("Category search is temporarily unavailable.");
    if (!categories?.length) return [];
    requestQuery = requestQuery.in("category_id", categories.map((item: { id: string }) => item.id));
  }
  if (location) requestQuery = requestQuery.ilike("location", `%${cleanText(location)}%`);
  const { data, error } = await requestQuery;
  if (error) throw new Error("Listing search is temporarily unavailable.");
  return data ?? [];
}

/** Search as the assistant does: infer a category or known place from the words when none is given. */
export function searchPublicListings(client: ListingClient, query: string, category?: string | null, location?: string | null, context = "") {
  const inferredCategory = category || inferCategory(query) || inferCategory(context);
  const inferredLocation = location || inferKnownLocation(query) || inferKnownLocation(context);
  const categorySearch = Boolean(inferredCategory && inferredLocation);
  return queryPublicListings(client, categorySearch ? "" : query, inferredCategory, inferredLocation);
}

/** Resolve a city or neighbourhood name to one known area centre. Never accepts coordinates. */
export function resolveKnownPlace(name: string): { location: string; center: [number, number] } | null {
  const wanted = cleanText(name).toLowerCase();
  if (wanted.length < 3) return null;
  const keys = Object.keys(LOCATION_COORDS);
  const parts = (key: string) => key.split(",").map((part) => part.trim().toLowerCase());
  const normalized = (key: string) => cleanText(key).toLowerCase();
  const known = inferKnownLocation(wanted)?.toLowerCase();
  const match = keys.find((key) => normalized(key) === wanted)
    ?? keys.find((key) => parts(key)[0] === wanted)
    ?? keys.find((key) => parts(key).includes(wanted))
    ?? (known ? keys.find((key) => parts(key)[0] === known) ?? keys.find((key) => parts(key).includes(known)) : undefined);
  return match ? { location: match, center: LOCATION_COORDS[match] } : null;
}

/** Listings within roughly 100 km of a named place's centre, nearest first. */
export async function findListingsNearPlace(client: ListingClient, place: string, category?: string | null) {
  const resolved = resolveKnownPlace(place);
  if (!resolved) return null;
  const listings = await queryPublicListings(client, "", category || undefined, undefined, 250);
  const nearby = filterByApproximateDistance(listings, resolved.center).slice(0, MAX_LISTING_RESULTS);
  return {
    place: resolved.location,
    listings: nearby.map((listing) => ({
      ...listing,
      approximate_distance_km: Math.round(distanceKm(resolved.center, LOCATION_COORDS[listing.location])),
    })),
    note: `Only results within approximately ${MAX_ASSISTANT_NEARBY_DISTANCE_KM} km are included. Distances are rough neighborhood-level estimates, not exact business distances.`,
  };
}

export async function getPublicListing(client: ListingClient, id: string): Promise<PublicListing | null> {
  if (!isListingId(id)) return null;
  const { data, error } = await client.from("listings").select(LISTING_FIELDS).eq("id", id).maybeSingle();
  if (error) throw new Error("Listing details are temporarily unavailable.");
  return data ?? null;
}
