import ListingCard from "./ListingCard";
import ListingCardHorizontal from "./ListingCardHorizontal";
import { Skeleton } from "@/components/ui/skeleton";
import { SearchX } from "lucide-react";
import type { Listing } from "@/lib/supabase-queries";

interface ListingsGridProps {
  listings: Listing[];
  isLoading: boolean;
  viewMode?: "grid" | "list";
  skeletonCount?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  narrow?: boolean;
}

export const LISTING_GRID = "grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
// Narrower track for layouts that share the row with a sidebar.
export const LISTING_GRID_NARROW = "grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3";

const ListingsGrid = ({
  listings,
  isLoading,
  viewMode = "grid",
  skeletonCount = 4,
  emptyTitle = "No listings found",
  emptyDescription = "Try adjusting your filters or search terms.",
  narrow = false,
}: ListingsGridProps) => {
  const grid = narrow ? LISTING_GRID_NARROW : LISTING_GRID;
  if (isLoading) {
    return (
      <div className={viewMode === "grid" ? grid : "flex flex-col gap-6"}>
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <div key={i} className={viewMode === "grid" ? "space-y-4" : "flex gap-5 rounded-2xl border border-border/70 p-3"}>
            <Skeleton className={viewMode === "grid" ? "aspect-[4/3] rounded-2xl" : "h-40 w-56 rounded-2xl shrink-0"} />
            <div className="flex-1 space-y-3 px-1 pt-1">
              <Skeleton className="h-5 w-3/4 rounded-full" />
              <Skeleton className="h-4 w-1/2 rounded-full" />
              <Skeleton className="h-4 w-1/3 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="surface flex flex-col items-center px-6 py-20 text-center">
        <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary">
          <SearchX className="h-6 w-6 text-muted-foreground" />
        </span>
        <h3 className="font-display text-xl font-semibold">{emptyTitle}</h3>
        <p className="mt-2 max-w-sm text-muted-foreground">{emptyDescription}</p>
      </div>
    );
  }

  if (viewMode === "list") {
    return (
      <div className="flex flex-col gap-6">
        {listings.map((listing, i) => (
          <ListingCardHorizontal key={listing.id} listing={listing} index={i} />
        ))}
      </div>
    );
  }

  return (
    <div className={grid}>
      {listings.map((listing, i) => (
        <ListingCard key={listing.id} listing={listing} index={i} />
      ))}
    </div>
  );
};

export default ListingsGrid;
