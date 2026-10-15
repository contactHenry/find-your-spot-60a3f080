import { supabase } from "@/integrations/supabase/client";

export type SortOption = "rating" | "newest" | "price_asc" | "price_desc";

export interface Listing {
  id: string;
  title: string;
  description: string;
  price_range: string;
  rating: number;
  location: string;
  image_url: string;
  category_id: string;
  created_at: string;
  categories: { name: string; icon: string } | null;
  review_count: number;
}

// Listing prices are stored as display strings ("$120"); buckets filter on the parsed amount.
export const PRICE_BUCKETS = [
  { id: "under-25", label: "Under $25", min: 0, max: 25 },
  { id: "25-75", label: "$25 – $75", min: 25, max: 75 },
  { id: "75-150", label: "$75 – $150", min: 75, max: 150 },
  { id: "150-plus", label: "$150+", min: 150, max: Infinity },
] as const;

export const parsePrice = (price: string | null | undefined) => {
  const n = Number(String(price ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

export interface ListingFilters {
  searchQuery?: string;
  categoryId?: string;
  minRating?: number;
  priceRange?: string[];
  location?: string;
  sort?: SortOption;
}

const LISTING_SELECT = "*, categories(name, icon), reviews(count)";

type ListingRow = Omit<Listing, "review_count"> & { reviews?: { count: number }[] | null };

const normalize = (row: ListingRow): Listing => {
  const { reviews, ...rest } = row;
  return { ...rest, review_count: reviews?.[0]?.count ?? 0 };
};

export async function fetchListings(filters: ListingFilters = {}): Promise<Listing[]> {
  let query = supabase.from("listings").select(LISTING_SELECT);

  if (filters.searchQuery) {
    // Sanitize: strip PostgREST filter-syntax special chars and limit length
    const q = filters.searchQuery
      .replace(/[,.()%*\\"']/g, " ")
      .trim()
      .slice(0, 100);
    if (q.length > 0) {
      const pattern = `%${q}%`;
      query = query.or(
        [
          `title.ilike.${pattern}`,
          `description.ilike.${pattern}`,
          `location.ilike.${pattern}`,
        ].join(",")
      );
    }
  }
  if (filters.categoryId) {
    query = query.eq("category_id", filters.categoryId);
  }
  if (filters.minRating && filters.minRating > 0) {
    query = query.gte("rating", filters.minRating);
  }
  if (filters.location) {
    const loc = filters.location.replace(/[%*\\]/g, " ").trim().slice(0, 100);
    if (loc) query = query.ilike("location", `%${loc}%`);
  }

  const sort = filters.sort || "rating";
  query =
    sort === "newest"
      ? query.order("created_at", { ascending: false })
      : query.order("rating", { ascending: false });

  const { data, error } = await query;
  if (error) throw error;

  let listings = ((data ?? []) as unknown as ListingRow[]).map(normalize);

  if (filters.priceRange && filters.priceRange.length > 0) {
    const buckets = PRICE_BUCKETS.filter((b) => filters.priceRange!.includes(b.id));
    listings = listings.filter((l) => {
      const p = parsePrice(l.price_range);
      return buckets.some((b) => p >= b.min && p < b.max);
    });
  }

  if (sort === "price_asc" || sort === "price_desc") {
    listings.sort((a, b) => {
      const diff = parsePrice(a.price_range) - parsePrice(b.price_range);
      return sort === "price_asc" ? diff : -diff;
    });
  }

  return listings;
}

export async function fetchCategories() {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name");
  if (error) throw error;
  return data;
}

export async function fetchListingById(id: string): Promise<Listing> {
  const { data, error } = await supabase
    .from("listings")
    .select(LISTING_SELECT)
    .eq("id", id)
    .single();
  if (error) throw error;
  return normalize(data as unknown as ListingRow);
}

export async function fetchReviewsByListing(listingId: string) {
  const [{ data, error }, { data: reviewers, error: reviewersError }] = await Promise.all([
    supabase.from("reviews").select("*").eq("listing_id", listingId).order("created_at", { ascending: false }),
    supabase.rpc("get_listing_reviewers", { _listing_id: listingId }),
  ]);
  if (error) throw error;
  if (reviewersError) throw reviewersError;
  const byReview = new Map(reviewers?.map((reviewer) => [reviewer.review_id, reviewer]));
  return data.map((review) => {
    const reviewer = byReview.get(review.id);
    return { ...review, profiles: reviewer ? { name: reviewer.name, avatar_url: reviewer.avatar_url } : null };
  });
}

export async function fetchLocations(): Promise<string[]> {
  const { data, error } = await supabase
    .from("listings")
    .select("location");
  if (error) throw error;
  // Extract unique city/area names
  const unique = [...new Set(data?.map((d) => d.location) || [])];
  return unique.sort();
}
