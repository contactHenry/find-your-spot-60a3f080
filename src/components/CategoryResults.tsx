import { useMemo } from "react";
import { Link } from "react-router-dom";
import ListingCard from "./ListingCard";
import { Skeleton } from "@/components/ui/skeleton";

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

interface CategoryResultsProps {
  categoryName: string;
  listings: Listing[];
  isLoading: boolean;
  onClear: () => void;
}

const CategoryResults = ({ categoryName, listings, isLoading, onClear }: CategoryResultsProps) => {
  const groups = useMemo(() => {
    const map = new Map<string, Listing[]>();
    for (const l of listings) {
      const key = l.location || "Other";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(l);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [listings]);

  return (
    <section id="category-results" className="scroll-mt-32 bg-background">
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-sm text-primary mb-1">Category</p>
            <h2 className="text-2xl md:text-3xl font-extrabold">
              {categoryName} <span className="text-muted-foreground font-normal">· {listings.length} {listings.length === 1 ? "listing" : "listings"}</span>
            </h2>
          </div>
          <button
            onClick={onClear}
            className="text-sm font-medium text-primary underline shrink-0"
            style={{ borderRadius: "4px" }}
          >
            Clear category
          </button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-[4/3] rounded-lg" />
                <Skeleton className="h-4 w-3/4 rounded" />
                <Skeleton className="h-3 w-1/2 rounded" />
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8">No listings yet in this category.</p>
        ) : (
          <div className="space-y-10">
            {groups.map(([location, items]) => (
              <div key={location}>
                <div className="flex items-baseline justify-between mb-4 pb-2 border-b border-border">
                  <h3 className="text-lg md:text-xl font-bold">{location}</h3>
                  <span className="text-xs text-muted-foreground">{items.length} {items.length === 1 ? "place" : "places"}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                  {items.map((listing, i) => (
                    <Link key={listing.id} to={`/listing/${listing.id}`}>
                      <ListingCard listing={listing} index={i} />
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default CategoryResults;
