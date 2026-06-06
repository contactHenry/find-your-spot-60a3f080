import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice, formatDate } from "@/lib/booking";
import { Hotel, Plane, UtensilsCrossed } from "lucide-react";

const ICONS: Record<string, any> = { stay: Hotel, flight: Plane, restaurant: UtensilsCrossed };

const MyBookings = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loadingB, setLoadingB] = useState(true);

  useEffect(() => {
    if (!loading && !user) navigate("/auth?redirect=/bookings");
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase.from("bookings").select("*").order("created_at", { ascending: false });
      setBookings(data ?? []);
      setLoadingB(false);
    })();
  }, [user]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO title="My trips — Listoria" description="Your booked trips" />
      <div className="bg-primary"><Navbar /></div>
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <h1 className="font-serif text-3xl font-bold mb-6">My trips</h1>
        {loadingB ? (
          <div className="text-muted-foreground">Loading…</div>
        ) : bookings.length === 0 ? (
          <div className="bg-card border border-border rounded-lg p-12 text-center">
            <p className="text-muted-foreground">You haven't booked anything yet.</p>
            <Link to="/" className="text-accent font-semibold mt-2 inline-block">Start exploring →</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((b) => {
              const Icon = ICONS[b.type] ?? Hotel;
              const d = b.details as any;
              const label = d.hotel_name || d.restaurant_name || `${d.airline} ${d.flight_number}` || b.type;
              return (
                <Link key={b.id} to={`/confirmation/${b.id}`} className="block bg-card border border-border rounded-lg p-4 hover:shadow-lg transition">
                  <div className="flex items-center gap-4">
                    <Icon className="h-10 w-10 text-accent shrink-0" />
                    <div className="flex-1">
                      <div className="text-xs uppercase tracking-wide text-muted-foreground">{b.type} · {b.reference}</div>
                      <div className="font-semibold text-foreground">{label}</div>
                      <div className="text-sm text-muted-foreground">Booked {formatDate(b.created_at)}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold">{b.total_price > 0 ? formatPrice(b.total_price, b.currency) : "—"}</div>
                      <div className="text-xs font-semibold text-[hsl(var(--offer-green))] capitalize">{b.status}</div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default MyBookings;
