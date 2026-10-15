import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import FavoriteButton from "@/components/FavoriteButton";
import RatingPill from "@/components/RatingPill";
import { cn } from "@/lib/utils";
import { formatReviewCount, getRatingLabel } from "@/lib/listing-format";
import type { Listing } from "@/lib/supabase-queries";

interface ListingCardProps {
  listing: Pick<Listing, "id" | "title" | "location" | "image_url" | "rating" | "price_range"> & {
    review_count?: number;
    categories?: { name: string; icon: string } | null;
  };
  index?: number;
  /** "full" shows rating, reviews and price; "compact" shows a single subline. */
  variant?: "full" | "compact";
  subline?: string;
  className?: string;
}

const ListingCard = ({ listing, index = 0, variant = "full", subline, className }: ListingCardProps) => {
  const rating = Number(listing.rating ?? 0);

  return (
    <article
      className={cn("group relative flex h-full flex-col opacity-0 animate-fade-in", className)}
      style={{ animationDelay: `${Math.min(index, 8) * 0.05}s` }}
    >
      <Link
        to={`/listing/${listing.id}`}
        className="flex flex-1 flex-col rounded-[4px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] bg-muted">
          <img
            src={listing.image_url}
            alt={listing.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            loading="lazy"
          />
          <div className="pointer-events-none absolute inset-0 rounded-[4px] ring-1 ring-inset ring-black/5" />
          {listing.categories?.name && (
            <span className="absolute left-3.5 top-3.5 rounded-md bg-white/95 px-2.5 py-1 text-xs font-semibold text-foreground shadow-soft backdrop-blur">
              {listing.categories.name}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col px-1 pt-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-display text-lg font-semibold leading-snug text-foreground line-clamp-1">{listing.title}</h3>
            {variant === "full" && <RatingPill rating={rating} className="mt-0.5 shrink-0" />}
          </div>
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="line-clamp-1">{subline ?? listing.location}</span>
          </p>

          {variant === "full" && (
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4 text-sm">
              <span className="text-muted-foreground">
                <span className="font-semibold text-foreground">{getRatingLabel(rating)}</span>
                <span className="mx-1.5 text-border">•</span>
                {formatReviewCount(listing.review_count ?? 0)}
              </span>
              <span className="whitespace-nowrap text-muted-foreground">
                from <span className="font-display text-base font-semibold text-foreground">{listing.price_range}</span>
              </span>
            </div>
          )}
        </div>
      </Link>

      <FavoriteButton listingId={listing.id} listingTitle={listing.title} className="absolute right-3 top-3" />
    </article>
  );
};

export default ListingCard;
