import { LOCATION_COORDS, distanceKm, filterByApproximateDistance, inferKnownLocation, isValidCoordinates, sortByApproximateDistance } from "./location-coords";

export const MAX_ASSISTANT_LISTINGS = 6;

export function normalizeAssistantSearchTerm(value: string): string {
  return value.replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 100);
}

export function inferAssistantCategory(value: string): string | undefined {
  const query = normalizeAssistantSearchTerm(value).toLowerCase();
  const categories: [string, string[]][] = [
    ["Fitness & Wellness", ["fitness", "wellness", "gym", "yoga", "pilates", "climbing", "sauna", "massage"]],
    ["Beauty & Spa", ["beauty", "spa", "facial", "nail", "salon", "skincare"]],
    ["Restaurants", ["restaurant", "dining", "food", "sushi", "brunch", "dinner", "lunch"]],
    ["Coffee & Cafés", ["coffee", "cafe", "café", "espresso", "bakery"]],
    ["Home Services", ["home service", "plumber", "plumbing", "electrician", "cleaning", "repair"]],
  ];
  return categories.find(([, terms]) => terms.some((term) => query.includes(term)))?.[0];
}

export function assistantListingUrl(listingId: string): string {
  return `/listing/${listingId}`;
}

export { LOCATION_COORDS, distanceKm, filterByApproximateDistance, inferKnownLocation, isValidCoordinates, sortByApproximateDistance };