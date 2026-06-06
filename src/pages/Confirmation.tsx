import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/booking";
import { Button } from "@/components/ui/button";

const Confirmation = () => {
  const { id } = useParams();
  const [booking, setBooking] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("bookings").select("*").eq("id", id).maybeSingle();
      setBooking(data);
    })();
  }, [id]);

  if (!booking) return <div className="min-h-screen flex items-center justify-center">Loading…</div>;

  const guest = booking.guest_info as any;
  const d = booking.details as any;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO title="Booking confirmed — Listoria" description="Your booking is confirmed" />
      <div className="bg-primary"><Navbar /></div>
      <main className="container mx-auto px-4 py-12 max-w-2xl">
        <div className="bg-card border border-border rounded-lg p-8 text-center">
          <CheckCircle2 className="h-16 w-16 text-[hsl(var(--offer-green))] mx-auto" />
          <h1 className="font-serif text-3xl font-bold mt-4">You're all set, {guest?.firstName}!</h1>
          <p className="text-muted-foreground mt-2">Your booking is confirmed. We've sent a copy to {guest?.email}.</p>
          <div className="mt-6 inline-block bg-secondary px-6 py-3 rounded">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">Booking reference</div>
            <div className="text-2xl font-bold font-mono">{booking.reference}</div>
          </div>
        </div>
        <div className="bg-card border border-border rounded-lg p-6 mt-4 text-left">
          <h2 className="font-serif text-xl font-bold capitalize">{booking.type} details</h2>
          <dl className="mt-3 space-y-2 text-sm">
            {Object.entries(d).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-border pb-1">
                <dt className="text-muted-foreground capitalize">{k.replace(/_/g, " ")}</dt>
                <dd className="text-foreground font-medium text-right">{String(v)}</dd>
              </div>
            ))}
          </dl>
          {booking.total_price > 0 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
              <span className="font-semibold">Total paid</span>
              <span className="text-xl font-bold">{formatPrice(booking.total_price, booking.currency)}</span>
            </div>
          )}
        </div>
        <div className="flex gap-3 mt-6">
          <Link to="/bookings" className="flex-1"><Button className="w-full" variant="outline">View all trips</Button></Link>
          <Link to="/" className="flex-1"><Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">Plan another</Button></Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Confirmation;
