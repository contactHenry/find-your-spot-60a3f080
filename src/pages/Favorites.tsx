import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import ListingsGrid from "@/components/ListingsGrid";
import type { Listing } from "@/lib/supabase-queries";
import { Button } from "@/components/ui/button";
import { Heart, Bookmark } from "lucide-react";

const Favorites = () => {
  const { user, loading } = useAuth();

  const { data: listings = [], isLoading } = useQuery({
    queryKey: ["favorites-listings", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("favorites")
        .select("listing_id, listings(*, categories(name, icon), reviews(count))")
        .eq("user_id", user!.id);
      return (data ?? [])
        .map((f) => f.listings as unknown as (Omit<Listing, "review_count"> & { reviews?: { count: number }[] }) | null)
        .filter((l): l is NonNullable<typeof l> => Boolean(l))
        .map(({ reviews, ...l }) => ({ ...l, review_count: reviews?.[0]?.count ?? 0 }) as Listing);
    },
    enabled: !!user,
  });

  if (!loading && !user) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
         <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-5">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary mx-auto">
              <Heart className="h-7 w-7 text-muted-foreground" />
            </div>
            <h1 className="text-2xl font-serif">Sign in to see favorites</h1>
            <p className="text-sm text-muted-foreground">Save listings to compare them later</p>
            <Link to="/auth?mode=signin&redirect=%2Ffavorites"><Button className="rounded-full px-8">Sign In</Button></Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO
        title="Your favorites — Listoria"
        description="Your saved Listoria listings — revisit the restaurants, stays and experiences you've bookmarked and compare them side by side."
        canonical="/favorites"
      />
      <Navbar />
      <div className="container mx-auto px-4 py-12">
        <h1 className="font-display text-3xl font-bold md:text-[36px] mb-2">Your Favorites</h1>
        <p className="text-lg text-link mb-10">Listings you've saved for later</p>
        {!isLoading && listings.length === 0 ? (
          <div className="py-24 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary mx-auto mb-5">
              <Bookmark className="h-7 w-7 text-muted-foreground" />
            </div>
            <h2 className="text-lg font-serif mb-1">No favorites yet</h2>
            <p className="text-sm text-muted-foreground mb-6">Save listings to compare them later</p>
            <Link to="/search"><Button variant="outline" className="rounded-full px-8">Browse Listings</Button></Link>
          </div>
        ) : (
          <ListingsGrid listings={listings} isLoading={isLoading || loading} />
        )}
      </div>
      <div className="flex-1" />
      <Footer />
    </div>
  );
};

export default Favorites;
