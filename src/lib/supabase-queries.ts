import { supabase } from "@/integrations/supabase/client";

export async function fetchListings(searchQuery?: string, categoryId?: string) {
  let query = supabase
    .from("listings")
    .select("*, categories(name, icon)")
    .order("rating", { ascending: false });

  if (searchQuery) {
    query = query.or(`title.ilike.%${searchQuery}%,description.ilike.%${searchQuery}%,location.ilike.%${searchQuery}%`);
  }
  if (categoryId) {
    query = query.eq("category_id", categoryId);
  }

  const { data, error } = await query;
  if (error) throw error;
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
