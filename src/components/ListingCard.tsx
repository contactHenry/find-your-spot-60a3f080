import { MapPin, Heart } from "lucide-react";
import { Card } from "@/components/ui/card";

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

const getRatingLabel = (rating: number) => {
  if (rating >= 4.5) return "Excellent";
  if (rating >= 4.0) return "Very Good";
  if (rating >= 3.5) return "Good";
  if (rating >= 3.0) return "Pleasant";
  return "Fair";
};

const ListingCard = ({ listing, index = 0 }: ListingCardProps) => {
  return (
    <Card className="group overflow-hidden border border-border hover:shadow-elevated transition-all duration-300 bg-card rounded-xl opacity-0 animate-fade-in" style={{ animationDelay: `${index * 0.05}s` }}>
      <div className="relative aspect-[4/3] overflow-hidden">
        <img
          src={listing.image_url}
          alt={listing.title}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          loading="lazy"
        />
        <button className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-card/90 backdrop-blur-sm text-muted-foreground hover:text-destructive transition-colors shadow-soft">
          <Heart className="h-4.5 w-4.5" />
        </button>
      </div>
      <div className="p-4 space-y-3">
        <div className="space-y-1.5">
          <h3 className="font-bold text-base leading-snug group-hover:text-primary transition-colors line-clamp-1">
            {listing.title}
          </h3>
          <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span className="line-clamp-2">{listing.location}</span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border pt-3">
          <div className="flex items-center gap-2">
            <span className="flex items-center justify-center h-7 min-w-[32px] px-1.5 rounded-md bg-primary text-primary-foreground text-xs font-bold">
              {listing.rating.toFixed(1)}
            </span>
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-foreground leading-tight">{getRatingLabel(listing.rating)}</span>
              <span className="text-[11px] text-muted-foreground leading-tight">924 reviews</span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground text-right">
            Starting from<br />
            <span className="text-sm font-bold text-foreground">{listing.price_range}</span>
          </p>
        </div>
      </div>
    </Card>
  );
};

export default ListingCard;
