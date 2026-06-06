import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import RestaurantCard from "@/components/RestaurantCard";
import RestaurantsSearch from "@/components/search/RestaurantsSearch";
import { supabase } from "@/integrations/supabase/client";

const RestaurantsSearchPage = () => {
  const [params] = useSearchParams();
  const city = params.get("city") ?? "";
  const date = params.get("date") ?? new Date().toISOString().slice(0, 10);

  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [slots, setSlots] = useState<Record<string, string[]>>({});
  const [cuisine, setCuisine] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      let q = supabase.from("restaurants").select("*");
      if (city) q = q.ilike("city", `%${city}%`);
      const { data } = await q;
      const list = data ?? [];
      setRestaurants(list);
      if (list.length) {
        const start = `${date}T00:00:00`;
        const end = `${date}T23:59:59`;
        const { data: s } = await supabase
          .from("restaurant_slots")
          .select("restaurant_id, slot_at, available")
          .in("restaurant_id", list.map((r: any) => r.id))
          .gte("slot_at", start).lte("slot_at", end).eq("available", true);
        const map: Record<string, string[]> = {};
        (s ?? []).forEach((sl: any) => {
          const t = new Date(sl.slot_at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
          (map[sl.restaurant_id] ||= []).push(t);
        });
        setSlots(map);
      }
      setLoading(false);
    })();
  }, [city, date]);

  const search = `?${params.toString()}`;
  const cuisines = ["All", ...Array.from(new Set(restaurants.map((r) => r.cuisine)))];
  const filtered = cuisine === "All" ? restaurants : restaurants.filter((r) => r.cuisine === cuisine);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO title={`Restaurants in ${city || "all cities"} — Listoria`} description="Reserve a restaurant" />
      <div className="bg-primary text-primary-foreground">
        <Navbar />
        <div className="container mx-auto px-4 py-6"><RestaurantsSearch /></div>
      </div>
      <main className="container mx-auto px-4 py-8">
        <div className="flex items-baseline justify-between mb-4">
          <h1 className="font-serif text-2xl font-bold">
            {city || "All cities"} <span className="font-normal text-base text-muted-foreground">· {filtered.length} restaurants</span>
          </h1>
          <select value={cuisine} onChange={(e) => setCuisine(e.target.value)} className="bg-card border border-border rounded px-3 py-1.5 text-sm">
            {cuisines.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        {loading ? (
          <div className="text-center py-16 text-muted-foreground">Loading restaurants…</div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((r) => <RestaurantCard key={r.id} restaurant={r} slots={slots[r.id] ?? []} search={search} />)}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default RestaurantsSearchPage;
