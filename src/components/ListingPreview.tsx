import { MapPin } from "lucide-react";
import RatingPill from "@/components/RatingPill";
import { cn } from "@/lib/utils";

export interface PreviewListing {
  title: string;
  location: string;
  image_url: string;
  rating: number;
  price_range: string;
  category?: string;
}

/** Compact, static listing card used to show owners what their page will look like. */
const ListingPreview = ({ listing, className, label }: { listing: PreviewListing; className?: string; label?: string }) => (
  <figure className={cn("w-64 rounded-2xl border border-border/80 bg-card p-3 shadow-lift", className)} aria-label={label ?? "Example listing"}>
    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
      <img src={listing.image_url} alt="" className="h-full w-full object-cover" loading="lazy" />
      {listing.category && (
        <span className="absolute left-2.5 top-2.5 rounded-md bg-white/95 px-2 py-1 text-[11px] font-semibold text-foreground">{listing.category}</span>
      )}
    </div>
    <figcaption className="px-1 pb-1 pt-3">
      <div className="flex items-start justify-between gap-2">
        <p className="font-display font-semibold leading-snug line-clamp-1">{listing.title}</p>
        <RatingPill rating={listing.rating} className="shrink-0" />
      </div>
      <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
        <MapPin className="h-3 w-3" /> {listing.location}
      </p>
      <p className="mt-2.5 text-xs text-muted-foreground">
        from <span className="font-display text-sm font-semibold text-foreground">{listing.price_range}</span>
      </p>
    </figcaption>
  </figure>
);

export default ListingPreview;
