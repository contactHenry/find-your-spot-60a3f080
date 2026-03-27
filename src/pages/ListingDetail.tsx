import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, MapPin, Heart, Share2, Clock } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StarRating from "@/components/StarRating";
import ListingCard from "@/components/ListingCard";
import ReviewForm from "@/components/ReviewForm";
import ContactDialog from "@/components/ContactDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";
import { fetchListingById, fetchReviewsByListing, fetchListings } from "@/lib/supabase-queries";
import { format } from "date-fns";

const RatingBar = ({ stars, count, total }: { stars: number; count: number; total: number }) => (
  <div className="flex items-center gap-2 text-sm">
    <span className="w-8 text-muted-foreground">{stars}★</span>
    <div className="flex-1 h-2 rounded-full bg-secondary overflow-hidden">
      <div
        className="h-full rounded-full bg-star transition-all"
        style={{ width: total > 0 ? `${(count / total) * 100}%` : "0%" }}
      />
    </div>
    <span className="w-8 text-right text-muted-foreground">{count}</span>
  </div>
);

const ListingDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { favoriteIds, toggleFavorite, isToggling } = useFavorites();
  const { toast } = useToast();
  const navigate = useNavigate();

  const isFavorited = id ? favoriteIds.includes(id) : false;

  const { data: listing, isLoading } = useQuery({
    queryKey: ["listing", id],
    queryFn: () => fetchListingById(id!),
    enabled: !!id,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["reviews", id],
    queryFn: () => fetchReviewsByListing(id!),
    enabled: !!id,
  });

  const { data: related = [] } = useQuery({
    queryKey: ["related", listing?.category_id],
    queryFn: () => fetchListings({ categoryId: listing!.category_id }),
    enabled: !!listing?.category_id,
    select: (data) => data?.filter((l) => l.id !== id).slice(0, 4) ?? [],
  });

  const ratingBreakdown = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: reviews.filter((r) => Math.round(r.rating) === stars).length,
  }));

  const handleFavorite = () => {
    if (!user) { navigate("/auth"); return; }
    if (id) toggleFavorite(id);
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast({ title: "Link copied!" });
    } catch {
      toast({ title: "Couldn't copy link", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar searchQuery="" onSearchChange={() => {}} />
        <div className="container mx-auto px-4 py-8 space-y-6">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-[400px] w-full rounded-2xl" />
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar searchQuery="" onSearchChange={() => {}} />
        <div className="container mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-serif mb-4">Listing not found</h1>
          <Link to="/"><Button variant="outline">Back to Home</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar searchQuery="" onSearchChange={() => {}} />

      <div className="container mx-auto px-4 pt-6">
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to listings
        </Link>
      </div>

      {/* Hero Image */}
      <div className="container mx-auto px-4 mt-4">
        <div className="relative w-full h-64 sm:h-80 md:h-[420px] rounded-2xl overflow-hidden">
          <img src={listing.image_url} alt={listing.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
            <div>
              <Badge className="mb-2 bg-card/90 text-foreground backdrop-blur-sm border-0">
                {listing.categories?.name}
              </Badge>
              <h1 className="text-2xl md:text-4xl font-serif text-white drop-shadow-lg">
                {listing.title}
              </h1>
            </div>
            <Badge className="bg-card/90 text-foreground backdrop-blur-sm border-0 text-lg px-3 py-1">
              {listing.price_range}
            </Badge>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            <div className="flex flex-wrap items-center gap-4">
              <StarRating rating={listing.rating} />
              <span className="text-muted-foreground">·</span>
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <MapPin className="h-4 w-4" /><span>{listing.location}</span>
              </div>
              <span className="text-muted-foreground">·</span>
              <span className="text-muted-foreground">{reviews.length} reviews</span>
            </div>

            <Separator />

            <section>
              <h2 className="text-xl font-serif mb-4">Overview</h2>
              <p className="text-muted-foreground leading-relaxed">{listing.description}</p>
            </section>

            <section className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { label: "Price Range", value: listing.price_range },
                { label: "Category", value: listing.categories?.name ?? "—" },
                { label: "Rating", value: `${listing.rating} / 5` },
              ].map((h) => (
                <div key={h.label} className="rounded-xl bg-secondary/50 p-4">
                  <p className="text-xs text-muted-foreground mb-1">{h.label}</p>
                  <p className="font-semibold">{h.value}</p>
                </div>
              ))}
            </section>

            <Separator />

            {/* Reviews */}
            <section>
              <h2 className="text-xl font-serif mb-6">
                Reviews <span className="text-muted-foreground font-sans text-base">({reviews.length})</span>
              </h2>

              <div className="mb-6 max-w-xs space-y-1.5">
                {ratingBreakdown.map((r) => (
                  <RatingBar key={r.stars} stars={r.stars} count={r.count} total={reviews.length} />
                ))}
              </div>

              {/* Review Form */}
              <div className="mb-8">
                <ReviewForm listingId={id!} />
              </div>

              <div className="space-y-6">
                {reviews.map((review) => (
                  <div key={review.id} className="flex gap-4">
                    <Avatar className="h-10 w-10 shrink-0">
                      <AvatarFallback className="bg-primary/10 text-primary text-sm">
                        {(review.profiles as any)?.name?.charAt(0)?.toUpperCase() ?? "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-sm">{(review.profiles as any)?.name ?? "Anonymous"}</p>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="h-3 w-3" />
                          {format(new Date(review.created_at), "MMM d, yyyy")}
                        </div>
                      </div>
                      <StarRating rating={review.rating} />
                      <p className="text-sm text-muted-foreground">{review.comment}</p>
                    </div>
                  </div>
                ))}
                {reviews.length === 0 && (
                  <p className="text-muted-foreground text-sm">No reviews yet. Be the first!</p>
                )}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="sticky top-24 space-y-4 rounded-2xl border bg-card p-6">
              <div className="text-center space-y-2">
                <p className="text-2xl font-serif">{listing.title}</p>
                <StarRating rating={listing.rating} />
              </div>
              <Separator />
              <ContactDialog listingTitle={listing.title} />
              <Button
                variant="outline"
                className={`w-full gap-2 ${isFavorited ? "border-primary text-primary" : ""}`}
                size="lg"
                onClick={handleFavorite}
                disabled={isToggling}
              >
                <Heart className={`h-4 w-4 ${isFavorited ? "fill-primary" : ""}`} />
                {isFavorited ? "Saved" : "Save to Favorites"}
              </Button>
              <Button variant="ghost" className="w-full gap-2" onClick={handleShare}>
                <Share2 className="h-4 w-4" /> Share
              </Button>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-16">
            <Separator className="mb-8" />
            <h2 className="text-xl font-serif mb-6">Similar Listings</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((item, i) => (
                <Link key={item.id} to={`/listing/${item.id}`}>
                  <ListingCard listing={item as any} index={i} />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="flex-1" />
      <Footer />
    </div>
  );
};

export default ListingDetail;
