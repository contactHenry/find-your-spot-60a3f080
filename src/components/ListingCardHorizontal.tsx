import { MapPin, Heart } from "lucide-react";
import { Card } from "@/components/ui/card";
import StarRating from "./StarRating";

interface ListingCardHorizontalProps {
  listing: {
    id: string;
    title: string;
    description: string;
    price_range: string;
    rating: number;
    location: string;
    image_url: string;
    categories: { name: string; icon: string } | null;
  };
  index?: number;
}

const ListingCardHorizontal = ({ listing, index = 0 }: ListingCardHorizontalProps) => {
  return (
    <Card
      className="group flex overflow-hidden border border-border/60 shadow-card hover:shadow-elevated transition-all duration-300 bg-card rounded-2xl opacity-0 animate-fade-in"
      style={{ animationDelay: `${index * 0.04}s` }}
    >
      <div className="relative w-44 sm:w-56 shrink-0 overflow-hidden rounded-l-2xl">
        <img
          src={listing.image_url}
          alt={listing.title}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
        />
        <button className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-card/90 backdrop-blur-sm text-muted-foreground hover:text-accent transition-colors shadow-soft">
          <Heart className="h-4 w-4" />
        </button>
      </div>
      <div className="flex-1 p-5 flex flex-col justify-between">
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-[15px] leading-snug group-hover:text-accent transition-colors">
              {listing.title}
            </h3>
            <span className="shrink-0 text-sm font-medium text-muted-foreground">
              {listing.price_range}
            </span>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">{listing.description}</p>
        </div>
        <div className="flex items-center gap-3 mt-3 flex-wrap">
          {listing.categories && (
            <span className="text-xs text-muted-foreground">{listing.categories.name}</span>
          )}
          <StarRating rating={listing.rating} />
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{listing.location}</span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ListingCardHorizontal;
