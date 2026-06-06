import { Link } from "react-router-dom";
import { Plane } from "lucide-react";
import { formatPrice, formatTime } from "@/lib/booking";

interface Props {
  flight: {
    id: string;
    airline: string;
    flight_number: string;
    origin: string;
    origin_city: string;
    destination: string;
    destination_city: string;
    depart_at: string;
    arrive_at: string;
    duration_min: number;
    stops: number;
    cabin: string;
    price: number;
  };
  pax?: number;
}

const FlightCard = ({ flight, pax = 1 }: Props) => {
  const hours = Math.floor(flight.duration_min / 60);
  const mins = flight.duration_min % 60;
  const total = flight.price * pax;
  return (
    <Link to={`/flights/${flight.id}?pax=${pax}`} className="block bg-card rounded-lg border border-border hover:shadow-xl transition p-5">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 w-40 shrink-0">
          <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center">
            <Plane className="h-5 w-5 text-primary" />
          </div>
          <div>
            <div className="font-semibold text-sm text-foreground">{flight.airline}</div>
            <div className="text-[11px] text-muted-foreground">{flight.flight_number}</div>
          </div>
        </div>
        <div className="flex-1 flex items-center gap-4">
          <div>
            <div className="text-xl font-bold text-foreground">{formatTime(flight.depart_at)}</div>
            <div className="text-xs text-muted-foreground">{flight.origin} · {flight.origin_city}</div>
          </div>
          <div className="flex-1 text-center">
            <div className="text-[11px] text-muted-foreground">{hours}h {mins}m</div>
            <div className="relative my-1">
              <div className="h-px bg-border" />
              <div className="absolute left-1/2 -translate-x-1/2 -top-1 h-2 w-2 rounded-full bg-accent" />
            </div>
            <div className="text-[11px] text-muted-foreground">
              {flight.stops === 0 ? "Direct" : `${flight.stops} stop${flight.stops > 1 ? "s" : ""}`}
            </div>
          </div>
          <div>
            <div className="text-xl font-bold text-foreground">{formatTime(flight.arrive_at)}</div>
            <div className="text-xs text-muted-foreground">{flight.destination} · {flight.destination_city}</div>
          </div>
        </div>
        <div className="w-40 text-right">
          <div className="text-[11px] text-muted-foreground capitalize">{flight.cabin}</div>
          <div className="text-xl font-bold text-foreground">{formatPrice(total)}</div>
          <div className="text-[11px] text-muted-foreground">{pax > 1 ? `${pax} travellers` : "per person"}</div>
          <button className="mt-2 bg-accent text-accent-foreground px-4 py-1.5 rounded text-sm font-semibold hover:bg-accent/90">
            Select →
          </button>
        </div>
      </div>
    </Link>
  );
};

export default FlightCard;
