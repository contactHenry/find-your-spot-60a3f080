import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import HotelCard from "@/components/HotelCard";
import StaysSearch from "@/components/search/StaysSearch";
import { supabase } from "@/integrations/supabase/client";
import { nightsBetween } from "@/lib/booking";

const StaysSearchPage = () => {
  const [params] = useSearchParams();
  const destination = params.get("destination") ?? "";
  const checkin = params.get("checkin") ?? new Date().toISOString().slice(0, 10);
  const checkout = params.get("checkout") ?? checkin;
  const guests = Number(params.get("guests") ?? 2);
  const nights = nightsBetween(checkin, checkout);

  const [hotels, setHotels] = useState<any[]>([]);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [minStars, setMinStars] = useState(0);
  const [maxPrice, setMaxPrice] = useState(2000);

  useEffect(() => {
    (async () => {
      setLoading(true);
      let q = supabase.from("hotels").select("*").gte("review_score", 0);
      if (destination) q = q.ilike("city", `%${destination}%`);
      const { data } = await q;
      const list = data ?? [];
      setHotels(list);
      if (list.length) {
        const { data: rooms } = await supabase
          .from("hotel_rooms")
          .select("hotel_id, price_per_night")
          .in("hotel_id", list.map((h: any) => h.id));
        const map: Record<string, number> = {};
        (rooms ?? []).forEach((r: any) => {
          if (!map[r.hotel_id] || r.price_per_night < map[r.hotel_id]) map[r.hotel_id] = r.price_per_night;
        });
        setPrices(map);
      }
      setLoading(false);
    })();
  }, [destination]);

  const search = `?${params.toString()}`;
  const filtered = hotels.filter(
    (h) => h.star_rating >= minStars && (prices[h.id] ?? 0) * nights <= maxPrice * nights,
  );

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO title={`Stays in ${destination || "all destinations"} — Listoria`} description="Search hotels and stays" />
      <div className="bg-primary text-primary-foreground">
        <Navbar />
        <div className="container mx-auto px-4 py-6"><StaysSearch /></div>
      </div>
      <div className="container mx-auto px-4 py-8 flex flex-col lg:flex-row gap-6">
        <aside className="lg:w-64 shrink-0 space-y-5">
          <div className="bg-card border border-border rounded-lg p-4">
            <h3 className="font-semibold text-sm mb-3">Filter by</h3>
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Star rating</label>
              <div className="mt-2 space-y-1">
                {[5,4,3,0].map((s) => (
                  <label key={s} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="radio" checked={minStars === s} onChange={() => setMinStars(s)} />
                    {s === 0 ? "Any" : `${s}+ stars`}
                  </label>
                ))}
              </div>
            </div>
            <div className="mt-4">
              <label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Max price / night</label>
              <input type="range" min={50} max={2000} step={50} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="w-full mt-2 accent-accent" />
              <div className="text-sm font-semibold">Up to ${maxPrice}</div>
            </div>
          </div>
        </aside>
        <main className="flex-1">
          <div className="flex items-baseline justify-between mb-4">
            <h1 className="font-serif text-2xl font-bold">
              {destination || "All destinations"}: <span className="font-normal text-base text-muted-foreground">{filtered.length} properties found</span>
            </h1>
            <div className="text-sm text-muted-foreground">{nights} night{nights > 1 ? "s" : ""} · {guests} guest{guests > 1 ? "s" : ""}</div>
          </div>
          {loading ? (
            <div className="text-center py-16 text-muted-foreground">Loading stays…</div>
          ) : filtered.length === 0 ? (
            <div className="bg-card border border-border rounded-lg p-12 text-center">
              <p className="text-muted-foreground">No properties match your filters. Try widening your search.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filtered.map((h) => (
                <HotelCard key={h.id} hotel={h} fromPrice={prices[h.id]} nights={nights} search={search} />
              ))}
            </div>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
};

export default StaysSearchPage;
