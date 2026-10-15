import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import ListingsGrid from "@/components/ListingsGrid";
import type { Listing } from "@/lib/supabase-queries";
import PageHeader from "@/components/PageHeader";
import EmptyState from "@/components/EmptyState";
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

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO
        title="Your favorites — Listoria"
        description="Your saved Listoria listings — revisit the places you've bookmarked and compare them side by side."
        canonical="/favorites"
      />
      <Navbar />
      <main className="page-container flex-1 pb-24">
        <PageHeader
          eyebrow="Saved"
          title="Your favorites"
          subtitle={user && listings.length > 0 ? `${listings.length} ${listings.length === 1 ? "place" : "places"} saved for later.` : "Places you've saved to compare and come back to."}
        />
        {!loading && !user ? (
          <EmptyState
            icon={Heart}
            title="Sign in to see your favorites"
            description="Tap the heart on any listing to save it here — they'll follow you to every device."
            action={<Link to="/auth?mode=signin&redirect=%2Ffavorites" className="btn-primary">Sign in</Link>}
          />
        ) : !isLoading && listings.length === 0 ? (
          <EmptyState
            icon={Bookmark}
            title="No favorites yet"
            description="Tap the heart on any listing to save it for later."
            action={<Link to="/search" className="btn-primary">Browse listings</Link>}
          />
        ) : (
          <ListingsGrid listings={listings} isLoading={isLoading || loading} />
        )}
      </main>
      <Footer />
    </div>
  );
};

export default Favorites;
