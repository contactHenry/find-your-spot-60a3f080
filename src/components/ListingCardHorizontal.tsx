import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import FavoriteButton from "@/components/FavoriteButton";
import RatingPill from "@/components/RatingPill";
import { formatReviewCount, getRatingLabel } from "@/lib/listing-format";
import type { Listing } from "@/lib/supabase-queries";

interface ListingCardHorizontalProps {
  listing: Listing;
  index?: number;
}

const ListingCardHorizontal = ({ listing, index = 0 }: ListingCardHorizontalProps) => {
  const rating = Number(listing.rating ?? 0);
  return (
    <article
      className="group relative flex overflow-hidden rounded-2xl border border-border/70 bg-card opacity-0 animate-fade-in transition-shadow duration-300 hover:shadow-lift"
      style={{ animationDelay: `${Math.min(index, 8) * 0.04}s` }}
    >
      <Link to={`/listing/${listing.id}`} className="flex min-w-0 flex-1 flex-col sm:flex-row focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <div className="relative aspect-[16/10] shrink-0 overflow-hidden sm:aspect-auto sm:w-64">
          <img
            src={listing.image_url}
            alt={listing.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            loading="lazy"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-5 p-6 sm:pr-20">
          <div className="space-y-2">
            {listing.categories && <p className="eyebrow">{listing.categories.name}</p>}
            <h3 className="font-display text-xl font-semibold leading-snug line-clamp-1">{listing.title}</h3>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{listing.location}</span>
            </p>
            <p className="hidden text-sm leading-relaxed text-muted-foreground sm:block line-clamp-2">{listing.description}</p>
          </div>
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2.5 text-muted-foreground">
              <RatingPill rating={rating} />
              <span>
                <span className="font-semibold text-foreground">{getRatingLabel(rating)}</span> · {formatReviewCount(listing.review_count)}
              </span>
            </span>
            <span className="whitespace-nowrap text-muted-foreground">
              from <span className="font-display text-base font-semibold text-foreground">{listing.price_range}</span>
            </span>
          </div>
        </div>
      </Link>
      <FavoriteButton listingId={listing.id} listingTitle={listing.title} className="absolute right-4 top-4" />
    </article>
  );
};

export default ListingCardHorizontal;
