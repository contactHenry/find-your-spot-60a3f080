import { Link } from "react-router-dom";
import { MapPin, Clock } from "lucide-react";

interface Props {
  restaurant: {
    id: string;
    name: string;
    city: string;
    cuisine: string;
    price_range: string;
    image_url: string;
    review_score: number;
    review_count: number;
  };
  slots?: string[]; // times like "19:00"
  search?: string;
}

const RestaurantCard = ({ restaurant, slots = [], search = "" }: Props) => {
  return (
    <div className="bg-card rounded-lg border border-border hover:shadow-xl transition overflow-hidden">
      <Link to={`/restaurants/${restaurant.id}${search}`} className="block">
        <div className="aspect-[16/10] overflow-hidden">
          <img src={restaurant.image_url} alt={restaurant.name} className="w-full h-full object-cover" />
        </div>
      </Link>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/restaurants/${restaurant.id}${search}`}>
            <h3 className="font-serif text-lg font-bold text-foreground leading-tight">{restaurant.name}</h3>
          </Link>
          <div className="bg-primary text-primary-foreground rounded px-2 py-0.5 text-xs font-bold shrink-0">
            {restaurant.review_score.toFixed(1)}
          </div>
        </div>
        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
          <MapPin className="h-3 w-3" /> {restaurant.city} · {restaurant.cuisine} · {restaurant.price_range}
        </p>
        {slots.length > 0 && (
          <div className="mt-3">
            <div className="text-[11px] uppercase tracking-wide text-muted-foreground font-bold flex items-center gap-1 mb-2">
              <Clock className="h-3 w-3" /> Available today
            </div>
            <div className="flex flex-wrap gap-1.5">
              {slots.slice(0, 5).map((t) => (
                <Link
                  key={t}
                  to={`/restaurants/${restaurant.id}${search}`}
                  className="text-xs px-3 py-1 bg-accent text-accent-foreground rounded font-semibold hover:bg-accent/90"
                >
                  {t}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantCard;
