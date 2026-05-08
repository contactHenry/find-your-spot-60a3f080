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
    <Card className="group overflow-hidden border-0 shadow-none bg-transparent rounded-none opacity-0 animate-fade-in transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-elevated" style={{ animationDelay: `${index * 0.05}s` }}>
      {/* Image */}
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

      {/* Content */}
      <div className="p-4 pt-3 space-y-2">
        <h3 className="font-bold text-base leading-snug group-hover:text-primary transition-colors line-clamp-1">
          {listing.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-1">{listing.location}</p>

        <div className="flex items-center justify-between pt-3 mt-1 border-t border-border">
          <div className="flex items-center gap-2">
            <span className="flex items-center justify-center h-7 min-w-[28px] px-1.5 rounded-md bg-primary text-primary-foreground text-xs font-bold">
              {listing.rating.toFixed(1)}
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-foreground leading-tight">{getRatingLabel(listing.rating)}</span>
              <span className="text-xs text-muted-foreground leading-tight">924 reviews</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground text-right">
            Starting from<br />
            <span className="text-base font-bold text-foreground">{listing.price_range}</span>
          </p>
        </div>
      </div>
    </Card>
  );
};

export default ListingCard;
