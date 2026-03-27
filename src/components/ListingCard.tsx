import { MapPin, Heart } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import StarRating from "./StarRating";

interface ListingCardProps {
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

const ListingCard = ({ listing, index = 0 }: ListingCardProps) => {
  return (
    <Card className="group overflow-hidden border border-border/60 shadow-card hover:shadow-elevated transition-all duration-300 bg-card rounded-2xl opacity-0 animate-fade-in" style={{ animationDelay: `${index * 0.05}s` }}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-t-2xl">
        <img
          src={listing.image_url}
          alt={listing.title}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <button className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-card/90 backdrop-blur-sm text-muted-foreground hover:text-accent transition-colors shadow-soft">
          <Heart className="h-4 w-4" />
        </button>
        <Badge className="absolute bottom-3 left-3 bg-card/90 text-foreground backdrop-blur-sm border-0 font-medium text-xs rounded-full px-2.5 py-1 shadow-soft">
          {listing.price_range}
        </Badge>
      </div>
      <div className="p-4 space-y-2">
        <h3 className="font-semibold text-[15px] leading-snug group-hover:text-accent transition-colors line-clamp-1">
          {listing.title}
        </h3>
        <div className="flex items-center gap-2">
          {listing.categories && (
            <span className="text-xs text-muted-foreground">
              {listing.categories.name}
            </span>
          )}
          <span className="text-border">·</span>
          <StarRating rating={listing.rating} />
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3 shrink-0" />
          <span className="truncate">{listing.location}</span>
        </div>
      </div>
    </Card>
  );
};

export default ListingCard;
