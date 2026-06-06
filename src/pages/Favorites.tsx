import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import { Button } from "@/components/ui/button";
import { Heart, Bookmark } from "lucide-react";

const Favorites = () => {
  const { user, loading } = useAuth();

  const { data: listings = [], isLoading } = useQuery({
    queryKey: ["favorites-listings", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("favorites")
        .select("listing_id, listings(*, categories(name, icon))")
        .eq("user_id", user!.id);
      return data?.map((f: any) => f.listings).filter(Boolean) ?? [];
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
            <Link to="/auth"><Button className="rounded-full px-8">Sign In</Button></Link>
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
        <h1 className="text-3xl font-serif mb-2">Your Favorites</h1>
        <p className="text-sm text-muted-foreground mb-10">Listings you've saved for later</p>
        {isLoading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : listings.length === 0 ? (
          <div className="py-24 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary mx-auto mb-5">
              <Bookmark className="h-7 w-7 text-muted-foreground" />
            </div>
            <h2 className="text-lg font-serif mb-1">No favorites yet</h2>
            <p className="text-sm text-muted-foreground mb-6">Save listings to compare them later</p>
            <Link to="/"><Button variant="outline" className="rounded-full px-8">Browse Listings</Button></Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {listings.map((listing: any, i: number) => (
              <Link key={listing.id} to={`/listing/${listing.id}`}>
                <ListingCard listing={listing} index={i} />
              </Link>
            ))}
          </div>
        )}
      </div>
      <div className="flex-1" />
      <Footer />
    </div>
  );
};

export default Favorites;
