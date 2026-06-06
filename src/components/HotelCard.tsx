import { Link } from "react-router-dom";
import { Star, MapPin } from "lucide-react";
import { formatPrice } from "@/lib/booking";

interface Props {
  hotel: {
    id: string;
    name: string;
    city: string;
    country: string;
    star_rating: number;
    review_score: number;
    review_count: number;
    image_url: string;
    amenities: string[];
  };
  fromPrice?: number;
  nights?: number;
  search?: string;
}

const HotelCard = ({ hotel, fromPrice, nights = 1, search = "" }: Props) => {
  return (
    <Link to={`/stays/${hotel.id}${search}`} className="block bg-card rounded-lg border border-border hover:shadow-xl transition overflow-hidden">
      <div className="flex flex-col md:flex-row">
        <div className="md:w-64 h-48 md:h-auto shrink-0 overflow-hidden">
          <img src={hotel.image_url} alt={hotel.name} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 p-4 flex flex-col md:flex-row gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1 mb-1">
              {Array.from({ length: hotel.star_rating }).map((_, i) => (
                <Star key={i} className="h-3 w-3 fill-[hsl(var(--star))] text-[hsl(var(--star))]" />
              ))}
            </div>
            <h3 className="font-serif text-xl font-bold text-foreground leading-tight">{hotel.name}</h3>
            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
              <MapPin className="h-3 w-3" /> {hotel.city}, {hotel.country}
            </p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {hotel.amenities.slice(0, 4).map((a) => (
                <span key={a} className="text-[11px] px-2 py-0.5 bg-muted rounded text-muted-foreground">{a}</span>
              ))}
            </div>
          </div>
          <div className="md:w-44 flex flex-col items-end justify-between gap-2">
            <div className="flex items-start gap-2">
              <div className="text-right">
                <div className="text-xs font-semibold text-foreground">
                  {hotel.review_score >= 9 ? "Exceptional" : hotel.review_score >= 8 ? "Very Good" : "Good"}
                </div>
                <div className="text-[11px] text-muted-foreground">{hotel.review_count} reviews</div>
              </div>
              <div className="bg-primary text-primary-foreground rounded px-2 py-1 text-sm font-bold">
                {hotel.review_score.toFixed(1)}
              </div>
            </div>
            <div className="text-right">
              {fromPrice && (
                <>
                  <div className="text-[11px] text-muted-foreground">{nights} night{nights > 1 ? "s" : ""}</div>
                  <div className="text-xl font-bold text-foreground">{formatPrice(fromPrice * nights)}</div>
                </>
              )}
              <button className="mt-2 bg-accent text-accent-foreground px-4 py-2 rounded text-sm font-semibold hover:bg-accent/90">
                See availability →
              </button>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default HotelCard;
