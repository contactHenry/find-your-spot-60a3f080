import { supabase } from "@/integrations/supabase/client";

export type SortOption = "rating" | "newest" | "price_asc" | "price_desc";

export interface ListingFilters {
  searchQuery?: string;
  categoryId?: string;
  minRating?: number;
  priceRange?: string[];
  location?: string;
  sort?: SortOption;
}

const priceOrder: Record<string, number> = { "$": 1, "$$": 2, "$$$": 3, "$$$$": 4 };

export async function fetchListings(filters: ListingFilters = {}) {
  let query = supabase
    .from("listings")
    .select("*, categories(name, icon)");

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
  if (filters.priceRange && filters.priceRange.length > 0) {
    query = query.in("price_range", filters.priceRange);
  }
  if (filters.location) {
    query = query.ilike("location", `%${filters.location}%`);
  }

  // Sort
  const sort = filters.sort || "rating";
  if (sort === "rating") {
    query = query.order("rating", { ascending: false });
  } else if (sort === "newest") {
    query = query.order("created_at", { ascending: false });
  } else {
    // price sorts — we'll sort client-side since price_range is text
    query = query.order("rating", { ascending: false });
  }

  const { data, error } = await query;
  if (error) throw error;

  // Client-side price sort
  if (sort === "price_asc" || sort === "price_desc") {
    data?.sort((a, b) => {
      const diff = (priceOrder[a.price_range] || 0) - (priceOrder[b.price_range] || 0);
      return sort === "price_asc" ? diff : -diff;
    });
  }

  return data;
}

export async function fetchCategories() {
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name");
  if (error) throw error;
  return data;
}

export async function fetchListingById(id: string) {
  const { data, error } = await supabase
    .from("listings")
    .select("*, categories(name, icon)")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

export async function fetchReviewsByListing(listingId: string) {
  const { data, error } = await supabase
    .from("reviews")
    .select("*, profiles(name, avatar_url)")
    .eq("listing_id", listingId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data;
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
