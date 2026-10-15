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

export const LISTING_GRID = "grid grid-cols-1 gap-[22px] sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
// Narrower track for layouts that share the row with a sidebar.
export const LISTING_GRID_NARROW = "grid grid-cols-1 gap-[22px] sm:grid-cols-2 xl:grid-cols-3";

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
      <div className={viewMode === "grid" ? grid : "flex flex-col gap-4"}>
        {Array.from({ length: skeletonCount }).map((_, i) => (
          <div key={i} className={viewMode === "grid" ? "space-y-3" : "flex gap-4"}>
            <Skeleton className={viewMode === "grid" ? "h-[208px] rounded-lg" : "h-36 w-48 rounded-lg shrink-0"} />
            <div className="space-y-2 flex-1 pt-1">
              <Skeleton className="h-4 w-3/4 rounded" />
              <Skeleton className="h-3 w-1/2 rounded" />
              <Skeleton className="h-3 w-1/3 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="py-20 text-center">
        <SearchX className="h-10 w-10 mx-auto text-muted-foreground/40 mb-4" />
        <h3 className="text-base font-bold mb-1">{emptyTitle}</h3>
        <p className="text-sm text-muted-foreground">{emptyDescription}</p>
      </div>
    );
  }

  if (viewMode === "list") {
    return (
      <div className="flex flex-col gap-4">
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
