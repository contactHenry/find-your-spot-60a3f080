import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { generateReference, formatPrice } from "@/lib/booking";
import { toast } from "@/hooks/use-toast";

const Checkout = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [pending, setPending] = useState<any>(null);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [card, setCard] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const raw = sessionStorage.getItem("pending_booking");
    if (!raw) { navigate("/"); return; }
    setPending(JSON.parse(raw));
  }, [navigate]);

  useEffect(() => {
    if (!loading && !user) navigate("/auth?redirect=/checkout");
    if (user?.email && !email) setEmail(user.email);
  }, [user, loading, navigate, email]);

  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pending || !user) return;
    if (!firstName || !lastName || !email) {
      toast({ title: "Missing info", description: "Please fill all required fields." });
      return;
    }
    setSubmitting(true);
    const reference = generateReference();
    const { data, error } = await supabase.from("bookings").insert({
      user_id: user.id,
      type: pending.type,
      reference,
      status: "confirmed",
      total_price: pending.total,
      currency: "USD",
      details: pending.details,
      guest_info: { firstName, lastName, email, phone },
    }).select().single();

    if (pending.type === "restaurant" && pending.details.slot_id) {
      await supabase.from("restaurant_slots").update({ available: false }).eq("id", pending.details.slot_id);
    }

    setSubmitting(false);
    if (error || !data) {
      toast({ title: "Booking failed", description: error?.message ?? "Try again", variant: "destructive" });
      return;
    }
    sessionStorage.removeItem("pending_booking");
    navigate(`/confirmation/${data.id}`);
  };

  if (!pending) return null;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO title="Checkout — Listoria" description="Complete your booking" />
      <div className="bg-primary"><Navbar /></div>
      <main className="container mx-auto px-4 py-8 max-w-5xl grid md:grid-cols-3 gap-6">
        <form onSubmit={pay} className="md:col-span-2 bg-card border border-border rounded-lg p-6 space-y-5">
          <h1 className="font-serif text-2xl font-bold">Guest details</h1>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">First name *</label>
              <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Last name *</label>
              <Input value={lastName} onChange={(e) => setLastName(e.target.value)} required />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Email *</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Phone</label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>

          {pending.total > 0 && (
            <>
              <h2 className="font-serif text-xl font-bold pt-2">Payment</h2>
              <div>
                <label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Card number (demo)</label>
                <Input value={card} onChange={(e) => setCard(e.target.value)} placeholder="4242 4242 4242 4242" />
                <p className="text-xs text-muted-foreground mt-1">This is a demo — no real charge is made.</p>
              </div>
            </>
          )}

          <Button type="submit" disabled={submitting} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground text-base py-6">
            {submitting ? "Confirming…" : pending.total > 0 ? `Pay ${formatPrice(pending.total)} & confirm` : "Confirm reservation"}
          </Button>
        </form>

        <aside className="bg-card border border-border rounded-lg p-5 h-fit">
          <h2 className="font-serif text-xl font-bold mb-3">Your booking</h2>
          <div className="text-xs uppercase tracking-wide text-muted-foreground">{pending.type}</div>
          <div className="font-semibold text-foreground mt-1">{pending.label}</div>
          <div className="text-sm text-muted-foreground mt-1">{pending.sub}</div>
          {pending.total > 0 && (
            <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-bold">{formatPrice(pending.total)}</span>
            </div>
          )}
        </aside>
      </main>
      <Footer />
    </div>
  );
};

export default Checkout;
