import { MapPin, Heart } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
      className="group flex overflow-hidden border-0 shadow-sm hover:shadow-xl transition-all duration-300 opacity-0 animate-fade-in bg-card"
      style={{ animationDelay: `${index * 0.04}s` }}
    >
      <div className="relative w-48 sm:w-56 shrink-0 overflow-hidden">
        <img
          src={listing.image_url}
          alt={listing.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <button className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-card/80 backdrop-blur-sm text-muted-foreground hover:text-primary transition-colors">
          <Heart className="h-4 w-4" />
        </button>
      </div>
      <div className="flex-1 p-4 flex flex-col justify-between">
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-base leading-tight group-hover:text-primary transition-colors">
              {listing.title}
            </h3>
            <Badge className="shrink-0 bg-secondary text-secondary-foreground border-0 font-medium">
              {listing.price_range}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">{listing.description}</p>
        </div>
        <div className="flex items-center gap-3 mt-3 flex-wrap">
          {listing.categories && (
            <Badge variant="secondary" className="text-xs font-normal">
              {listing.categories.name}
            </Badge>
          )}
          <StarRating rating={listing.rating} />
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{listing.location}</span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ListingCardHorizontal;
