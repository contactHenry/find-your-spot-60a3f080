import { useEffect, useState } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice, nightsBetween } from "@/lib/booking";
import { Star, MapPin, Check } from "lucide-react";

const HotelDetail = () => {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const checkin = params.get("checkin") ?? new Date().toISOString().slice(0, 10);
  const checkout = params.get("checkout") ?? checkin;
  const guests = Number(params.get("guests") ?? 2);
  const nights = nightsBetween(checkin, checkout);

  const [hotel, setHotel] = useState<any>(null);
  const [rooms, setRooms] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const { data: h } = await supabase.from("hotels").select("*").eq("id", id).maybeSingle();
      setHotel(h);
      const { data: r } = await supabase.from("hotel_rooms").select("*").eq("hotel_id", id).order("price_per_night");
      setRooms(r ?? []);
    })();
  }, [id]);

  const reserve = (room: any) => {
    const total = room.price_per_night * nights;
    const payload = {
      type: "stay",
      label: `${hotel.name} — ${room.name}`,
      sub: `${checkin} → ${checkout} · ${guests} guest${guests > 1 ? "s" : ""}`,
      total,
      details: {
        hotel_id: hotel.id,
        hotel_name: hotel.name,
        room_id: room.id,
        room_name: room.name,
        checkin, checkout, guests, nights,
        price_per_night: room.price_per_night,
      },
    };
    sessionStorage.setItem("pending_booking", JSON.stringify(payload));
    navigate("/checkout");
  };

  if (!hotel) return <div className="min-h-screen flex items-center justify-center">Loading…</div>;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO title={`${hotel.name} — Listoria`} description={hotel.description} />
      <div className="bg-primary"><Navbar /></div>
      <main className="container mx-auto px-4 py-8 space-y-6">
        <div>
          <div className="flex items-center gap-1 mb-1">
            {Array.from({ length: hotel.star_rating }).map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-[hsl(var(--star))] text-[hsl(var(--star))]" />
            ))}
          </div>
          <h1 className="font-serif text-4xl font-bold text-foreground">{hotel.name}</h1>
          <p className="text-muted-foreground mt-1 flex items-center gap-1"><MapPin className="h-4 w-4" /> {hotel.address}, {hotel.city}, {hotel.country}</p>
        </div>

        <div className="grid grid-cols-4 gap-2 rounded-lg overflow-hidden max-h-96">
          <img src={hotel.image_url} alt={hotel.name} className="col-span-2 row-span-2 w-full h-full object-cover" />
          {((hotel.gallery as string[]) ?? []).slice(0, 4).map((g, i) => (
            <img key={i} src={g} alt="" className="w-full h-full object-cover" />
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <div className="bg-card border border-border rounded-lg p-5">
              <h2 className="font-serif text-2xl font-bold">About this property</h2>
              <p className="mt-2 text-sm text-foreground/80 leading-relaxed">{hotel.description}</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-5">
              <h2 className="font-serif text-xl font-bold">Amenities</h2>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                {(hotel.amenities ?? []).map((a: string) => (
                  <div key={a} className="flex items-center gap-2"><Check className="h-4 w-4 text-accent" /> {a}</div>
                ))}
              </div>
            </div>
          </div>
          <div className="bg-card border border-border rounded-lg p-5 h-fit">
            <div className="flex items-center gap-2 mb-2">
              <div className="bg-primary text-primary-foreground rounded px-2 py-1 text-sm font-bold">{hotel.review_score.toFixed(1)}</div>
              <div>
                <div className="text-sm font-semibold">{hotel.review_score >= 9 ? "Exceptional" : hotel.review_score >= 8 ? "Very Good" : "Good"}</div>
                <div className="text-xs text-muted-foreground">{hotel.review_count} reviews</div>
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-3">{nights} night{nights > 1 ? "s" : ""} · {guests} guest{guests > 1 ? "s" : ""}</p>
            <p className="text-xs text-muted-foreground mt-1">{checkin} → {checkout}</p>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-5">
          <h2 className="font-serif text-2xl font-bold mb-4">Choose your room</h2>
          <div className="space-y-3">
            {rooms.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-4 p-4 border border-border rounded-lg">
                <div className="flex-1">
                  <div className="font-semibold text-foreground">{r.name}</div>
                  <div className="text-sm text-muted-foreground">{r.bed_type} · Sleeps {r.max_guests}</div>
                  <div className="flex gap-3 mt-2 text-xs">
                    {r.refundable && <span className="text-[hsl(var(--offer-green))] font-semibold">✓ Free cancellation</span>}
                    {r.breakfast_included && <span className="text-[hsl(var(--offer-green))] font-semibold">✓ Breakfast included</span>}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold">{formatPrice(r.price_per_night)}</div>
                  <div className="text-xs text-muted-foreground">per night</div>
                  <div className="text-sm font-semibold mt-1">{formatPrice(r.price_per_night * nights)} total</div>
                  <Button onClick={() => reserve(r)} className="mt-2 bg-accent hover:bg-accent/90 text-accent-foreground">Reserve</Button>
                </div>
              </div>
            ))}
            {rooms.length === 0 && <div className="text-center text-muted-foreground py-6">No rooms available.</div>}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default HotelDetail;
