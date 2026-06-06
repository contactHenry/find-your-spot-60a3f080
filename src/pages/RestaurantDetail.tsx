import { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { MapPin } from "lucide-react";

const RestaurantDetail = () => {
  const { id } = useParams();
  const [params] = useSearchParams();
  const date = params.get("date") ?? new Date().toISOString().slice(0, 10);
  const party = Number(params.get("party") ?? 2);
  const navigate = useNavigate();

  const [restaurant, setRestaurant] = useState<any>(null);
  const [slots, setSlots] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const { data: r } = await supabase.from("restaurants").select("*").eq("id", id).maybeSingle();
      setRestaurant(r);
      const start = `${date}T00:00:00`;
      const end = `${date}T23:59:59`;
      const { data: s } = await supabase.from("restaurant_slots").select("*").eq("restaurant_id", id).gte("slot_at", start).lte("slot_at", end).order("slot_at");
      setSlots(s ?? []);
    })();
  }, [id, date]);

  if (!restaurant) return <div className="min-h-screen flex items-center justify-center">Loading…</div>;

  const reserve = () => {
    if (!selected) return;
    const payload = {
      type: "restaurant",
      label: `${restaurant.name}`,
      sub: `${new Date(selected.slot_at).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })} · ${party} guest${party > 1 ? "s" : ""}`,
      total: 0,
      details: {
        restaurant_id: restaurant.id,
        restaurant_name: restaurant.name,
        slot_id: selected.id,
        slot_at: selected.slot_at,
        party_size: party,
      },
    };
    sessionStorage.setItem("pending_booking", JSON.stringify(payload));
    navigate("/checkout");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO title={`${restaurant.name} — Listoria`} description={restaurant.description} />
      <div className="bg-primary"><Navbar /></div>
      <main className="container mx-auto px-4 py-8">
        <div className="aspect-[21/8] rounded-lg overflow-hidden mb-6">
          <img src={restaurant.image_url} alt={restaurant.name} className="w-full h-full object-cover" />
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <div>
              <h1 className="font-serif text-4xl font-bold">{restaurant.name}</h1>
              <p className="text-muted-foreground flex items-center gap-1 mt-1">
                <MapPin className="h-4 w-4" /> {restaurant.address || restaurant.city} · {restaurant.cuisine} · {restaurant.price_range}
              </p>
            </div>
            <div className="bg-card border border-border rounded-lg p-5">
              <h2 className="font-serif text-xl font-bold mb-2">About</h2>
              <p className="text-sm text-foreground/80 leading-relaxed">{restaurant.description}</p>
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg p-5 h-fit">
            <div className="flex items-center gap-2 mb-3">
              <div className="bg-primary text-primary-foreground rounded px-2 py-1 text-sm font-bold">{restaurant.review_score.toFixed(1)}</div>
              <div className="text-xs text-muted-foreground">{restaurant.review_count} reviews</div>
            </div>
            <h3 className="font-semibold mb-2">Pick a time on {new Date(date).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}</h3>
            {slots.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tables available for this date.</p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {slots.map((s) => {
                  const time = new Date(s.slot_at).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
                  const isSelected = selected?.id === s.id;
                  return (
                    <button
                      key={s.id}
                      disabled={!s.available}
                      onClick={() => setSelected(s)}
                      className={`px-2 py-2 rounded text-sm font-semibold border ${
                        !s.available ? "opacity-40 line-through cursor-not-allowed border-border" :
                        isSelected ? "bg-accent text-accent-foreground border-accent" : "border-border hover:border-accent"
                      }`}
                    >
                      {time}
                    </button>
                  );
                })}
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-3">Party of {party}</p>
            <Button onClick={reserve} disabled={!selected} className="w-full mt-4 bg-accent hover:bg-accent/90 text-accent-foreground">
              Reserve table
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default RestaurantDetail;
