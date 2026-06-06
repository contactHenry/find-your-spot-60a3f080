import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Calendar as CalIcon, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CITIES } from "@/lib/booking";

const today = () => new Date().toISOString().slice(0, 10);
const plusDays = (d: string, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x.toISOString().slice(0, 10);
};

const StaysSearch = () => {
  const navigate = useNavigate();
  const [destination, setDestination] = useState("");
  const [checkin, setCheckin] = useState(today());
  const [checkout, setCheckout] = useState(plusDays(today(), 2));
  const [guests, setGuests] = useState(2);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams({ destination, checkin, checkout, guests: String(guests) });
    navigate(`/stays/search?${q.toString()}`);
  };

  return (
    <form
      onSubmit={submit}
      className="flex flex-col md:flex-row items-stretch bg-card border-2 border-accent rounded-lg overflow-hidden shadow-2xl"
    >
      <div className="flex-1 px-4 py-3 border-r border-border">
        <label className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold">Destination</label>
        <input
          list="stay-cities"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          placeholder="Where are you going?"
          className="w-full bg-transparent outline-none text-sm font-medium text-foreground placeholder:text-muted-foreground"
        />
        <datalist id="stay-cities">
          {CITIES.map((c) => <option key={c} value={c} />)}
        </datalist>
      </div>
      <div className="flex-1 px-4 py-3 border-r border-border">
        <label className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold flex items-center gap-1">
          <CalIcon className="h-3 w-3" /> Check-in
        </label>
        <input
          type="date"
          value={checkin}
          min={today()}
          onChange={(e) => setCheckin(e.target.value)}
          className="w-full bg-transparent outline-none text-sm font-medium text-foreground"
        />
      </div>
      <div className="flex-1 px-4 py-3 border-r border-border">
        <label className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold flex items-center gap-1">
          <CalIcon className="h-3 w-3" /> Check-out
        </label>
        <input
          type="date"
          value={checkout}
          min={checkin}
          onChange={(e) => setCheckout(e.target.value)}
          className="w-full bg-transparent outline-none text-sm font-medium text-foreground"
        />
      </div>
      <div className="w-full md:w-40 px-4 py-3 border-r border-border">
        <label className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold flex items-center gap-1">
          <Users className="h-3 w-3" /> Guests
        </label>
        <input
          type="number"
          min={1}
          max={10}
          value={guests}
          onChange={(e) => setGuests(Number(e.target.value))}
          className="w-full bg-transparent outline-none text-sm font-medium text-foreground"
        />
      </div>
      <Button type="submit" className="rounded-none bg-accent hover:bg-accent/90 text-accent-foreground px-8 text-base font-semibold">
        <Search className="h-5 w-5 mr-2" /> Search
      </Button>
    </form>
  );
};

export default StaysSearch;
