import { LOCATION_COORDS, distanceKm, isValidCoordinates, sortByApproximateDistance } from "./location-coords";

export const MAX_ASSISTANT_LISTINGS = 6;

export function normalizeAssistantSearchTerm(value: string): string {
  return value.replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 100);
}

export function assistantListingUrl(listingId: string): string {
  return `/listing/${listingId}`;
}

export { LOCATION_COORDS, distanceKm, isValidCoordinates, sortByApproximateDistance };