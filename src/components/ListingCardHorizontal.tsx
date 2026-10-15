import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import FavoriteButton from "@/components/FavoriteButton";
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
      className="group relative flex overflow-hidden rounded-lg border border-black/20 bg-card opacity-0 animate-fade-in transition-shadow duration-300 hover:shadow-elevated"
      style={{ animationDelay: `${index * 0.04}s` }}
    >
      <Link to={`/listing/${listing.id}`} className="flex flex-1 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <div className="relative w-36 sm:w-56 shrink-0 overflow-hidden">
          <img
            src={listing.image_url}
            alt={listing.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            loading="lazy"
          />
        </div>
        <div className="flex flex-1 min-w-0 flex-col justify-between gap-3 p-4 pr-14">
          <div className="space-y-1.5">
            {listing.categories && (
              <span className="text-xs font-medium uppercase tracking-wide text-link">{listing.categories.name}</span>
            )}
            <h3 className="font-display text-base font-bold leading-snug line-clamp-1">{listing.title}</h3>
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{listing.location}</span>
            </p>
            <p className="hidden sm:block text-sm text-muted-foreground line-clamp-2">{listing.description}</p>
          </div>
          <div className="flex items-end justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-8 items-center justify-center rounded-[2px] bg-rating font-display text-xs text-rating-foreground">
                {rating.toFixed(1)}
              </span>
              <span className="flex flex-col gap-1 font-display leading-none">
                <span className="text-sm font-bold">{getRatingLabel(rating)}</span>
                <span className="text-xs text-muted-foreground">{formatReviewCount(listing.review_count)}</span>
              </span>
            </div>
            <span className="flex flex-col items-end gap-1 font-display leading-none">
              <span className="text-xs text-muted-foreground">Starting from</span>
              <span className="text-sm font-bold">{listing.price_range}</span>
            </span>
          </div>
        </div>
      </Link>
      <FavoriteButton listingId={listing.id} listingTitle={listing.title} className="absolute right-3 top-3" />
    </article>
  );
};

export default ListingCardHorizontal;
