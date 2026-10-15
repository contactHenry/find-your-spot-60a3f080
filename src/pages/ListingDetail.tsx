import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ChevronRight, MapPin, Heart, Share2, Navigation, Tag, Star, LayoutGrid } from "lucide-react";
import Navbar from "@/components/Navbar";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import RatingPill from "@/components/RatingPill";
import SectionHeading from "@/components/SectionHeading";
import ListingCard from "@/components/ListingCard";
import ReviewForm from "@/components/ReviewForm";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";
import { fetchListingById, fetchReviewsByListing, fetchListings } from "@/lib/supabase-queries";
import { formatReviewCount, getRatingLabel } from "@/lib/listing-format";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

const RatingBar = ({ stars, count, total }: { stars: number; count: number; total: number }) => (
  <div className="flex items-center gap-3 text-sm">
    <span className="flex w-8 items-center gap-1 text-muted-foreground">
      {stars} <Star className="h-3 w-3 fill-current" aria-hidden="true" />
    </span>
    <div className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
      <div className="h-full rounded-full bg-primary transition-all" style={{ width: total > 0 ? `${(count / total) * 100}%` : "0%" }} />
    </div>
    <span className="w-6 text-right tabular-nums text-muted-foreground">{count}</span>
  </div>
);

type ReviewProfile = { name: string | null; avatar_url: string | null } | null;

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
      <div className="flex min-h-screen flex-col bg-background">
        <Navbar />
        <div className="page-container space-y-8 py-12">
          <Skeleton className="h-4 w-48 rounded-full" />
          <Skeleton className="h-12 w-2/3 rounded-2xl" />
          <Skeleton className="aspect-[21/9] w-full rounded-2xl" />
          <div className="grid gap-12 lg:grid-cols-[1fr_380px]">
            <Skeleton className="h-48 rounded-2xl" />
            <Skeleton className="h-72 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Navbar />
        <div className="page-container flex flex-1 flex-col items-center justify-center py-32 text-center">
          <h1 className="font-display text-4xl font-semibold">Listing not found</h1>
          <p className="mt-4 max-w-md text-lg text-muted-foreground">It may have been removed, or the link is incomplete.</p>
          <Link to="/search" className="btn-primary mt-8">Browse listings</Link>
        </div>
        <Footer />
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
  const rating = Number(listing.rating ?? 0);
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${listing.title}, ${listing.location}`)}`;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO
        title={`${listing.title} — ${listing.location} | Listoria`.slice(0, 60)}
        description={shortDesc || `${listing.title} in ${listing.location} — rated ${listing.rating}/5 on Listoria.`}
        canonical={`/listing/${listing.id}`}
        type="product"
        jsonLd={productJsonLd}
      />
      <Navbar />

      <main className="page-container flex-1 pb-24">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="pt-10">
          <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
            <li><Link to="/" className="hover:text-foreground">Home</Link></li>
            <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
            {listing.categories?.name && (
              <>
                <li><Link to={`/search?category=${listing.category_id}`} className="hover:text-foreground">{listing.categories.name}</Link></li>
                <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
              </>
            )}
            <li aria-current="page" className="truncate font-medium text-foreground">{listing.title}</li>
          </ol>
        </nav>

        {/* Title + actions */}
        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <h1 className="font-display text-4xl font-semibold leading-[1.05] tracking-[-0.02em] md:text-6xl">{listing.title}</h1>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-[15px] text-muted-foreground">
              <span className="flex items-center gap-2">
                <RatingPill rating={rating} />
                <span className="font-semibold text-foreground">{getRatingLabel(rating)}</span>
              </span>
              <a href="#reviews" className="underline-offset-4 hover:text-foreground hover:underline">{formatReviewCount(reviews.length)}</a>
              <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" />{listing.location}</span>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={handleShare} className="btn-outline h-11 px-5">
              <Share2 className="h-4 w-4" /> Share
            </button>
            <button type="button" onClick={handleFavorite} disabled={isToggling} aria-pressed={isFavorited} className={cn("btn-outline h-11 px-5", isFavorited && "border-destructive/40 text-destructive")}>
              <Heart className={cn("h-4 w-4", isFavorited && "fill-destructive")} /> {isFavorited ? "Saved" : "Save"}
            </button>
          </div>
        </div>

        {/* Hero image */}
        <div className="relative mt-10 aspect-[4/3] overflow-hidden rounded-2xl bg-muted sm:aspect-[16/9] lg:aspect-[21/9]">
          <img src={listing.image_url} alt={listing.title} className="h-full w-full object-cover" />
          <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-black/5" />
        </div>

        <div className="mt-14 grid gap-14 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-16">
          {/* Main column */}
          <div className="space-y-16">
            <section aria-labelledby="about-heading">
              <h2 id="about-heading" className="font-display text-2xl font-semibold md:text-3xl">About this place</h2>
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{listing.description}</p>
            </section>

            <section aria-label="Highlights" className="grid gap-4 sm:grid-cols-3">
              {[
                { icon: Tag, label: "Starting from", value: listing.price_range },
                { icon: LayoutGrid, label: "Category", value: listing.categories?.name ?? "—" },
                { icon: Star, label: "Guest rating", value: rating > 0 ? `${rating.toFixed(1)} / 5` : "Not yet rated" },
              ].map((h) => (
                <div key={h.label} className="surface p-6">
                  <h.icon className="h-5 w-5 text-link" aria-hidden="true" />
                  <p className="mt-4 text-sm text-muted-foreground">{h.label}</p>
                  <p className="mt-1 font-display text-xl font-semibold">{h.value}</p>
                </div>
              ))}
            </section>

            <section id="reviews" aria-labelledby="reviews-heading" className="scroll-mt-28">
              <h2 id="reviews-heading" className="font-display text-2xl font-semibold md:text-3xl">
                Reviews <span className="text-muted-foreground">· {reviews.length}</span>
              </h2>

              {reviews.length > 0 && (
                <div className="mt-8 grid gap-8 md:grid-cols-[220px_1fr]">
                  <div className="surface flex flex-col items-center justify-center p-6 text-center">
                    <p className="font-display text-5xl font-semibold">{rating.toFixed(1)}</p>
                    <p className="mt-2 font-semibold">{getRatingLabel(rating)}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{formatReviewCount(reviews.length)}</p>
                  </div>
                  <div className="flex flex-col justify-center gap-3">
                    {ratingBreakdown.map((r) => (
                      <RatingBar key={r.stars} stars={r.stars} count={r.count} total={reviews.length} />
                    ))}
                  </div>
                </div>
              )}

              {reviews.length === 0 && (
                <p className="mt-4 text-muted-foreground">No reviews yet — be the first to share your experience.</p>
              )}

              <div className="mt-8">
                <ReviewForm listingId={id!} />
              </div>

              <ul className={cn("divide-y divide-border", reviews.length > 0 && "mt-12")}>
                {reviews.map((review) => {
                  const profile = review.profiles as ReviewProfile;
                  return (
                    <li key={review.id} className="flex gap-4 py-8 first:pt-0">
                      <Avatar className="h-11 w-11 shrink-0">
                        <AvatarFallback className="bg-secondary font-semibold text-foreground">
                          {profile?.name?.charAt(0)?.toUpperCase() ?? "G"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-semibold">{profile?.name ?? "Guest"}</p>
                          <time className="text-sm text-muted-foreground" dateTime={review.created_at}>
                            {format(new Date(review.created_at), "MMM d, yyyy")}
                          </time>
                        </div>
                        <RatingPill rating={Number(review.rating)} className="mt-2" />
                        <p className="mt-3 leading-relaxed text-muted-foreground">{review.comment}</p>
                      </div>
                    </li>
                  );
                })}

              </ul>
            </section>
          </div>

          {/* Sticky action card */}
          <aside className="lg:order-none">
            <div className="sticky top-28 rounded-2xl border border-border/70 bg-card p-7 shadow-soft">
              <p className="text-sm text-muted-foreground">Starting from</p>
              <p className="mt-1 font-display text-4xl font-semibold">{listing.price_range}</p>
              <div className="mt-5 flex items-center gap-2 text-sm">
                <RatingPill rating={rating} />
                <span className="font-semibold">{getRatingLabel(rating)}</span>
                <span className="text-muted-foreground">· {formatReviewCount(reviews.length)}</span>
              </div>
              <div className="my-7 h-px bg-border" />
              <p className="flex items-start gap-2 text-[15px]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                {listing.location}
              </p>
              <div className="mt-7 flex flex-col gap-3">
                <a href={directionsUrl} target="_blank" rel="noopener noreferrer" className="btn-accent">
                  <Navigation className="h-4 w-4" /> Get directions
                </a>
                <button type="button" onClick={handleFavorite} disabled={isToggling} className={cn("btn-outline", isFavorited && "border-destructive/40 text-destructive")}>
                  <Heart className={cn("h-4 w-4", isFavorited && "fill-destructive")} />
                  {isFavorited ? "Saved to favorites" : "Save to favorites"}
                </button>
              </div>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-24 border-t border-border pt-20">
            <SectionHeading id="related-heading" eyebrow="You might also like" title={`More ${listing.categories?.name ?? "places"}`} />
            <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item, i) => (
                <ListingCard key={item.id} listing={item} index={i} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default ListingDetail;
