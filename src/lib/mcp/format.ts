import type { PublicListing } from "../../../supabase/functions/_shared/listing-search.ts";

export const DIRECTORY_NOTE =
  "These are the only current results; do not add businesses, prices, ratings or availability that are not listed here. Listoria is a discovery directory with no booking or payment.";

export const toListingJson = (listing: PublicListing & { approximate_distance_km?: number }) => ({
  id: listing.id,
  title: listing.title,
  category: listing.categories?.name ?? null,
  description: listing.description,
  price_range: listing.price_range,
  rating: Number(listing.rating),
  location: listing.location,
  url: `/listing/${listing.id}`,
  ...(listing.approximate_distance_km === undefined ? {} : { approximate_distance_km: listing.approximate_distance_km }),
});

export const textResult = (value: unknown) => ({ content: [{ type: "text" as const, text: JSON.stringify(value) }] });
