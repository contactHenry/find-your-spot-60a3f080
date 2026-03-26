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

interface ListingsGridProps {
  listings: Listing[];
  isLoading: boolean;
  title?: string;
}

const ListingsGrid = ({ listings, isLoading, title = "Featured Listings" }: ListingsGridProps) => {
  if (isLoading) {
    return (
      <section className="container mx-auto px-4 py-12">
        <h2 className="text-2xl md:text-3xl font-serif mb-6">{title}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-[4/3] rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (listings.length === 0) {
    return (
      <section className="container mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-serif mb-2">No results found</h2>
        <p className="text-muted-foreground">Try adjusting your search or browse a different category.</p>
      </section>
    );
  }

  return (
    <section className="container mx-auto px-4 py-12">
      <h2 className="text-2xl md:text-3xl font-serif mb-6">{title}</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {listings.map((listing, i) => (
          <ListingCard key={listing.id} listing={listing} index={i} />
        ))}
      </div>
    </section>
  );
};

export default ListingsGrid;
