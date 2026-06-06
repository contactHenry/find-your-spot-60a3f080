import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import FlightCard from "@/components/FlightCard";
import FlightsSearch from "@/components/search/FlightsSearch";
import { supabase } from "@/integrations/supabase/client";

const FlightsSearchPage = () => {
  const [params] = useSearchParams();
  const origin = params.get("origin") ?? "";
  const destination = params.get("destination") ?? "";
  const depart = params.get("depart") ?? new Date().toISOString().slice(0, 10);
  const pax = Number(params.get("pax") ?? 1);
  const cabin = params.get("cabin") ?? "economy";

  const [flights, setFlights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<"price" | "duration">("price");
  const [maxStops, setMaxStops] = useState(2);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const start = `${depart}T00:00:00`;
      const end = `${depart}T23:59:59`;
      let q = supabase.from("flights").select("*").gte("depart_at", start).lte("depart_at", end);
      if (origin) q = q.eq("origin", origin);
      if (destination) q = q.eq("destination", destination);
      if (cabin) q = q.eq("cabin", cabin);
      const { data } = await q;
      setFlights(data ?? []);
      setLoading(false);
    })();
  }, [origin, destination, depart, cabin]);

  const filtered = flights
    .filter((f) => f.stops <= maxStops)
    .sort((a, b) => (sort === "price" ? a.price - b.price : a.duration_min - b.duration_min));

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO title={`Flights ${origin} → ${destination} — Listoria`} description="Search flights" />
      <div className="bg-primary text-primary-foreground">
        <Navbar />
        <div className="container mx-auto px-4 py-6"><FlightsSearch /></div>
      </div>
      <div className="container mx-auto px-4 py-8 flex flex-col lg:flex-row gap-6">
        <aside className="lg:w-64 shrink-0 space-y-4">
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="font-semibold text-sm mb-3">Sort by</h3>
            <div className="space-y-1 text-sm">
              <label className="flex items-center gap-2"><input type="radio" checked={sort === "price"} onChange={() => setSort("price")} /> Price (lowest)</label>
              <label className="flex items-center gap-2"><input type="radio" checked={sort === "duration"} onChange={() => setSort("duration")} /> Duration (shortest)</label>
            </div>
            <h3 className="font-semibold text-sm mt-4 mb-3">Stops</h3>
            <div className="space-y-1 text-sm">
              {[0, 1, 2].map((s) => (
                <label key={s} className="flex items-center gap-2"><input type="radio" checked={maxStops === s} onChange={() => setMaxStops(s)} />
                  {s === 0 ? "Direct only" : `Up to ${s} stop${s > 1 ? "s" : ""}`}
                </label>
              ))}
            </div>
          </div>
        </aside>
        <main className="flex-1">
          <h1 className="font-serif text-2xl font-bold mb-4">
            {origin} → {destination}
            <span className="font-normal text-base text-muted-foreground"> · {filtered.length} flights</span>
          </h1>
          {loading ? (
            <div className="text-center py-16 text-muted-foreground">Searching flights…</div>
          ) : filtered.length === 0 ? (
            <div className="bg-card border border-border rounded-lg p-12 text-center text-muted-foreground">
              No flights match your filters on this date. Try another date or route.
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((f) => <FlightCard key={f.id} flight={f} pax={pax} />)}
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default FlightsSearchPage;
