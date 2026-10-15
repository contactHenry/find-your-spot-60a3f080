import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, MapPin, Heart, Share2, Navigation } from "lucide-react";
import Navbar from "@/components/Navbar";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import StarRating from "@/components/StarRating";
import ListingCard from "@/components/ListingCard";
import ReviewForm from "@/components/ReviewForm";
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
    <span className="w-6 text-muted-foreground text-xs">{stars}★</span>
    <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
      <div
        className="h-full rounded-full bg-foreground transition-all"
        style={{ width: total > 0 ? `${(count / total) * 100}%` : "0%" }}
      />
    </div>
    <span className="w-6 text-right text-xs text-muted-foreground">{count}</span>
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
    if (!user) { navigate(`/auth?mode=signin&redirect=${encodeURIComponent(`/listing/${id}`)}`); return; }
    if (id) toggleFavorite(id);
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: listing?.title, url: window.location.href });
        return;
      }
      await navigator.clipboard.writeText(window.location.href);
      toast({ title: "Link copied!" });
    } catch (err) {
      if ((err as DOMException)?.name === "AbortError") return;
      toast({ title: "Couldn't copy link", variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-8 space-y-6">
          <Skeleton className="h-6 w-32 rounded-full" />
          <Skeleton className="h-[420px] w-full rounded-2xl" />
          <Skeleton className="h-8 w-2/3 rounded-full" />
          <Skeleton className="h-20 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-24 text-center">
          <h1 className="text-2xl font-serif mb-4">Listing not found</h1>
          <Link to="/"><Button variant="outline" className="rounded-full">Back to Home</Button></Link>
        </div>
      </div>
    );
  }

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: listing.title,
    description: listing.description,
    image: listing.image_url,
    category: listing.categories?.name,
    ...(reviews.length > 0 && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: listing.rating,
        reviewCount: reviews.length,
      },
    }),
  };

  const shortDesc = (listing.description || "").slice(0, 155);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO
        title={`${listing.title} — ${listing.location} | Listoria`.slice(0, 60)}
        description={shortDesc || `${listing.title} in ${listing.location} — rated ${listing.rating}/5 on Listoria.`}
        canonical={`/listing/${listing.id}`}
        type="product"
        jsonLd={productJsonLd}
      />
      <Navbar />

      <div className="container mx-auto px-4 pt-6">
        <button type="button" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate("/search"))} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to listings
        </button>
      </div>

      {/* Hero Image */}
      <div className="container mx-auto px-4 mt-4">
        <div className="relative w-full h-64 sm:h-80 md:h-[460px] rounded-2xl overflow-hidden">
          <img src={listing.image_url} alt={listing.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
          <div className="absolute bottom-8 left-8 right-8 flex items-end justify-between">
            <div>
              <Link to={`/search?category=${listing.category_id}`}>
                <Badge className="mb-3 bg-card/90 text-foreground hover:bg-card backdrop-blur-md border-0 rounded-full px-3 py-1 text-xs font-medium shadow-soft">
                  {listing.categories?.name}
                </Badge>
              </Link>
              <h1 className="text-3xl md:text-5xl font-serif text-white drop-shadow-lg">
                {listing.title}
              </h1>
            </div>
            <span className="text-2xl font-serif text-white drop-shadow-lg">
              {listing.price_range}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main */}
          <div className="lg:col-span-2 space-y-12">
            {/* Quick info */}
            <div className="flex flex-wrap items-center gap-4 text-sm">
              <StarRating rating={listing.rating} />
              <span className="text-border">·</span>
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <MapPin className="h-4 w-4" /><span>{listing.location}</span>
              </div>
              <span className="text-border">·</span>
              <span className="text-muted-foreground">{reviews.length} reviews</span>
            </div>

            <Separator />

            {/* Overview */}
            <section>
              <h2 className="text-xl font-serif mb-4">Overview</h2>
              <p className="text-muted-foreground leading-relaxed text-[15px]">{listing.description}</p>
            </section>

            {/* Highlights */}
            <section className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { label: "Price Range", value: listing.price_range },
                { label: "Category", value: listing.categories?.name ?? "—" },
                { label: "Rating", value: `${listing.rating} / 5` },
              ].map((h) => (
                <div key={h.label} className="rounded-2xl bg-secondary/60 p-5">
                  <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wider">{h.label}</p>
                  <p className="font-semibold text-lg">{h.value}</p>
                </div>
              ))}
            </section>

            <Separator />

            {/* Reviews */}
            <section>
              <h2 className="text-xl font-serif mb-6">
                Reviews <span className="text-muted-foreground font-sans text-sm">({reviews.length})</span>
              </h2>

              <div className="mb-8 max-w-xs space-y-2">
                {ratingBreakdown.map((r) => (
                  <RatingBar key={r.stars} stars={r.stars} count={r.count} total={reviews.length} />
                ))}
              </div>

              <div className="mb-10">
                <ReviewForm listingId={id!} />
              </div>

              <div className="space-y-8">
                {reviews.map((review) => (
                  <div key={review.id} className="flex gap-4">
                    <Avatar className="h-9 w-9 shrink-0">
                      <AvatarFallback className="bg-secondary text-foreground text-xs font-medium">
                        {(review.profiles as any)?.name?.charAt(0)?.toUpperCase() ?? "U"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-sm">{(review.profiles as any)?.name ?? "Anonymous"}</p>
                        <span className="text-xs text-muted-foreground">
                          {format(new Date(review.created_at), "MMM d, yyyy")}
                        </span>
                      </div>
                      <StarRating rating={review.rating} />
                      <p className="text-sm text-muted-foreground leading-relaxed">{review.comment}</p>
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
          <div>
            <div className="sticky top-[88px] space-y-4 rounded-2xl border border-border/60 bg-card p-6 shadow-card">
              <div className="text-center space-y-2">
                <p className="text-xl font-display font-bold">{listing.title}</p>
                <div className="flex justify-center">
                  <StarRating rating={listing.rating} />
                </div>
                <p className="text-sm text-muted-foreground">
                  Starting from <span className="font-bold text-foreground">{listing.price_range}</span>
                </p>
              </div>
              <Separator />
              <Button asChild className="w-full gap-2 rounded-xl" size="lg">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${listing.title}, ${listing.location}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Navigation className="h-4 w-4" />
                  Get directions
                </a>
              </Button>
              <Button
                variant="outline"
                className={`w-full gap-2 rounded-xl ${isFavorited ? "border-destructive text-destructive hover:text-destructive" : ""}`}
                size="lg"
                onClick={handleFavorite}
                disabled={isToggling}
              >
                <Heart className={`h-4 w-4 transition-all ${isFavorited ? "fill-destructive text-destructive" : ""}`} />
                {isFavorited ? "Saved" : "Save to Favorites"}
              </Button>
              <Button variant="ghost" className="w-full gap-2 rounded-xl" onClick={handleShare}>
                <Share2 className="h-4 w-4" /> Share
              </Button>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-16">
            <Separator className="mb-12" />
            <h2 className="text-xl font-serif mb-2">Similar Listings</h2>
            <p className="text-sm text-muted-foreground mb-8">You might also like these</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((item, i) => (
                <ListingCard key={item.id} listing={item} index={i} />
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
