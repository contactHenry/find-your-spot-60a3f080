import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ListingCard from "@/components/ListingCard";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";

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
      <div className="min-h-screen flex flex-col">
        <Navbar searchQuery="" onSearchChange={() => {}} />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <Heart className="h-12 w-12 mx-auto text-muted-foreground" />
            <h1 className="text-2xl font-serif">Sign in to see favorites</h1>
            <Link to="/auth"><Button>Sign In</Button></Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar searchQuery="" onSearchChange={() => {}} />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-serif mb-6">Your Favorites</h1>
        {isLoading ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : listings.length === 0 ? (
          <div className="py-16 text-center">
            <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No favorites yet. Start exploring!</p>
            <Link to="/"><Button variant="outline" className="mt-4">Browse Listings</Button></Link>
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
