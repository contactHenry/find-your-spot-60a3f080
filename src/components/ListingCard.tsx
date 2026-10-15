import { Link } from "react-router-dom";
import FavoriteButton from "@/components/FavoriteButton";
import { cn } from "@/lib/utils";
import { formatReviewCount, getRatingLabel } from "@/lib/listing-format";
import type { Listing } from "@/lib/supabase-queries";

interface ListingCardProps {
  listing: Pick<Listing, "id" | "title" | "location" | "image_url" | "rating" | "price_range"> & {
    review_count?: number;
  };
  index?: number;
  /** "full" shows rating + price (Figma listing card); "compact" shows a single subline. */
  variant?: "full" | "compact";
  subline?: string;
  className?: string;
}

const ListingCard = ({ listing, index = 0, variant = "full", subline, className }: ListingCardProps) => {
  const rating = Number(listing.rating ?? 0);

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-lg border border-black/20 bg-card opacity-0 animate-fade-in transition-shadow duration-300 hover:shadow-elevated",
        className,
      )}
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <Link to={`/listing/${listing.id}`} className="flex flex-1 flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
        <div className="relative h-[208px] overflow-hidden border-b border-black/30">
          <img
            src={listing.image_url}
            alt={listing.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            loading="lazy"
          />
        </div>

        <div className="flex flex-1 flex-col px-[10px] pt-4 pb-4">
          <div className={cn("space-y-2 px-[10px]", variant === "full" && "border-b border-black/20 pb-[10px]")}>
            <h3 className="font-display text-base font-bold leading-snug text-black line-clamp-1">{listing.title}</h3>
            <p className="font-display text-sm text-black line-clamp-1">{subline ?? listing.location}</p>
          </div>

          {variant === "full" && (
            <div className="mt-4 flex items-center justify-between gap-3 px-[10px]">
              <div className="flex items-center gap-2">
                <span className="flex h-[42px] w-[34px] shrink-0 items-center justify-center rounded-[2px] bg-rating font-display text-xs text-rating-foreground">
                  {rating.toFixed(1)}
                </span>
                <span className="flex flex-col gap-1.5 font-display leading-none text-black">
                  <span className="text-sm font-bold">{getRatingLabel(rating)}</span>
                  <span className="text-xs">{formatReviewCount(listing.review_count ?? 0)}</span>
                </span>
              </div>
              <span className="flex flex-col items-end gap-2 font-display leading-none text-black">
                <span className="text-xs">Starting from</span>
                <span className="text-sm font-bold">{listing.price_range}</span>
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
