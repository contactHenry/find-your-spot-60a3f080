import { Link } from "react-router-dom";
import ListingCard from "./ListingCard";
import ListingCardHorizontal from "./ListingCardHorizontal";
import { Skeleton } from "@/components/ui/skeleton";
import { SearchX } from "lucide-react";

interface Listing {
  id: string;
  title: string;
  description: string;
  price_range: string;
  rating: number;
  location: string;
  image_url: string;
  categories: { name: string; icon: string } | null;
}

interface ListingsGridProps {
  listings: Listing[];
  isLoading: boolean;
  viewMode?: "grid" | "list";
}

const ListingsGrid = ({ listings, isLoading, viewMode = "grid" }: ListingsGridProps) => {
  if (isLoading) {
    return (
      <div className={viewMode === "grid"
        ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
        : "flex flex-col gap-4"
      }>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className={viewMode === "grid" ? "space-y-3" : "flex gap-4"}>
            <Skeleton className={viewMode === "grid" ? "aspect-[4/3] rounded-lg" : "h-36 w-48 rounded-lg shrink-0"} />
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
        <h2 className="text-base font-bold mb-1">No listings found</h2>
        <p className="text-sm text-muted-foreground">Try adjusting your filters or search terms.</p>
      </div>
    );
  }

  if (viewMode === "list") {
    return (
      <div className="flex flex-col gap-4">
        {listings.map((listing, i) => (
          <Link key={listing.id} to={`/listing/${listing.id}`}>
            <ListingCardHorizontal listing={listing} index={i} />
          </Link>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {listings.map((listing, i) => (
        <Link key={listing.id} to={`/listing/${listing.id}`}>
          <ListingCard listing={listing} index={i} />
        </Link>
      ))}
    </div>
  );
};

export default ListingsGrid;
