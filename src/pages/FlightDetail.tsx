import { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice, formatDate, formatTime } from "@/lib/booking";
import { Plane } from "lucide-react";

const FlightDetail = () => {
  const { id } = useParams();
  const [params] = useSearchParams();
  const pax = Number(params.get("pax") ?? 1);
  const navigate = useNavigate();
  const [flight, setFlight] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("flights").select("*").eq("id", id).maybeSingle();
      setFlight(data);
    })();
  }, [id]);

  if (!flight) return <div className="min-h-screen flex items-center justify-center">Loading…</div>;

  const total = flight.price * pax;
  const reserve = () => {
    const payload = {
      type: "flight",
      label: `${flight.airline} ${flight.flight_number}`,
      sub: `${flight.origin} → ${flight.destination} · ${formatDate(flight.depart_at)}`,
      total,
      details: {
        flight_id: flight.id,
        airline: flight.airline,
        flight_number: flight.flight_number,
        origin: flight.origin,
        destination: flight.destination,
        depart_at: flight.depart_at,
        arrive_at: flight.arrive_at,
        cabin: flight.cabin,
        pax,
        price_per_pax: flight.price,
      },
    };
    sessionStorage.setItem("pending_booking", JSON.stringify(payload));
    navigate("/checkout");
  };

  const hours = Math.floor(flight.duration_min / 60);
  const mins = flight.duration_min % 60;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO title={`${flight.airline} ${flight.flight_number} — Listoria`} description="Flight details" />
      <div className="bg-primary"><Navbar /></div>
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <div className="bg-card border border-border rounded-lg p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
              <Plane className="h-6 w-6 text-primary" />
            </div>
            <div>
              <div className="font-bold text-foreground">{flight.airline}</div>
              <div className="text-sm text-muted-foreground">{flight.flight_number} · {flight.cabin}</div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 items-center py-6 border-t border-b border-border">
            <div>
              <div className="text-3xl font-bold">{formatTime(flight.depart_at)}</div>
              <div className="text-sm">{flight.origin}</div>
              <div className="text-xs text-muted-foreground">{flight.origin_city}</div>
              <div className="text-xs text-muted-foreground mt-1">{formatDate(flight.depart_at)}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-muted-foreground">{hours}h {mins}m</div>
              <div className="relative my-2">
                <div className="h-px bg-border" />
                <Plane className="absolute left-1/2 -translate-x-1/2 -top-2 h-4 w-4 text-accent rotate-90" />
              </div>
              <div className="text-xs text-muted-foreground">{flight.stops === 0 ? "Direct" : `${flight.stops} stop${flight.stops > 1 ? "s" : ""}`}</div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">{formatTime(flight.arrive_at)}</div>
              <div className="text-sm">{flight.destination}</div>
              <div className="text-xs text-muted-foreground">{flight.destination_city}</div>
              <div className="text-xs text-muted-foreground mt-1">{formatDate(flight.arrive_at)}</div>
            </div>
          </div>
          <div className="flex items-center justify-between mt-6">
            <div>
              <div className="text-xs text-muted-foreground">{pax} traveller{pax > 1 ? "s" : ""}</div>
              <div className="text-3xl font-bold">{formatPrice(total)}</div>
            </div>
            <Button onClick={reserve} className="bg-accent hover:bg-accent/90 text-accent-foreground px-8 py-6 text-base">Continue to checkout →</Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default FlightDetail;
