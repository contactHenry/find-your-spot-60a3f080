import { MapPin, Heart, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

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
    <Card className="group overflow-hidden border border-border shadow-card hover:shadow-elevated transition-all duration-300 bg-card rounded-lg opacity-0 animate-fade-in" style={{ animationDelay: `${index * 0.05}s` }}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={listing.image_url}
          alt={listing.title}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
        />
        <button className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-card/90 backdrop-blur-sm text-muted-foreground hover:text-destructive transition-colors shadow-soft">
          <Heart className="h-4 w-4" />
        </button>
      </div>
      <div className="p-4 space-y-2">
        <h3 className="font-bold text-sm leading-snug group-hover:text-primary transition-colors line-clamp-1">
          {listing.title}
        </h3>
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5 bg-primary/10 text-primary rounded px-1.5 py-0.5">
            <Star className="h-3 w-3 fill-primary" />
            <span className="text-xs font-bold">{listing.rating.toFixed(1)}</span>
          </div>
          {listing.categories && (
            <span className="text-xs text-muted-foreground">
              · {listing.categories.name}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3 shrink-0" />
            <span className="truncate">{listing.location}</span>
          </div>
          <Badge variant="secondary" className="text-xs font-semibold px-2 py-0.5 rounded">
            {listing.price_range}
          </Badge>
        </div>
      </div>
    </Card>
  );
};

export default ListingCard;
