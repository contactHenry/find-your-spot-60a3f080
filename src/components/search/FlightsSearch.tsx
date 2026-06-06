import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plane, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AIRPORTS } from "@/lib/booking";

const today = () => new Date().toISOString().slice(0, 10);
const plusDays = (d: string, n: number) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x.toISOString().slice(0, 10);
};

const FlightsSearch = () => {
  const navigate = useNavigate();
  const [origin, setOrigin] = useState("JFK");
  const [destination, setDestination] = useState("LHR");
  const [depart, setDepart] = useState(today());
  const [returnDate, setReturnDate] = useState(plusDays(today(), 7));
  const [pax, setPax] = useState(1);
  const [cabin, setCabin] = useState("economy");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams({ origin, destination, depart, return: returnDate, pax: String(pax), cabin });
    navigate(`/flights/search?${q.toString()}`);
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex gap-4 text-sm text-primary-foreground/90">
        <select
          value={cabin}
          onChange={(e) => setCabin(e.target.value)}
          className="bg-primary-foreground/10 border border-primary-foreground/30 rounded px-2 py-1 text-xs"
        >
          <option value="economy">Economy</option>
          <option value="premium">Premium</option>
          <option value="business">Business</option>
          <option value="first">First</option>
        </select>
      </div>
      <div className="flex flex-col md:flex-row items-stretch bg-card border-2 border-accent rounded-lg overflow-hidden shadow-2xl">
        <div className="flex-1 px-4 py-3 border-r border-border">
          <label className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold flex items-center gap-1">
            <Plane className="h-3 w-3" /> From
          </label>
          <select value={origin} onChange={(e) => setOrigin(e.target.value)} className="w-full bg-transparent outline-none text-sm font-medium text-foreground">
            {AIRPORTS.map((a) => <option key={a.code} value={a.code}>{a.city} ({a.code})</option>)}
          </select>
        </div>
        <div className="flex-1 px-4 py-3 border-r border-border">
          <label className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold flex items-center gap-1">
            <Plane className="h-3 w-3 rotate-90" /> To
          </label>
          <select value={destination} onChange={(e) => setDestination(e.target.value)} className="w-full bg-transparent outline-none text-sm font-medium text-foreground">
            {AIRPORTS.filter((a) => a.code !== origin).map((a) => <option key={a.code} value={a.code}>{a.city} ({a.code})</option>)}
          </select>
        </div>
        <div className="flex-1 px-4 py-3 border-r border-border">
          <label className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold">Depart</label>
          <input type="date" value={depart} min={today()} onChange={(e) => setDepart(e.target.value)} className="w-full bg-transparent outline-none text-sm font-medium text-foreground" />
        </div>
        <div className="flex-1 px-4 py-3 border-r border-border">
          <label className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold">Return</label>
          <input type="date" value={returnDate} min={depart} onChange={(e) => setReturnDate(e.target.value)} className="w-full bg-transparent outline-none text-sm font-medium text-foreground" />
        </div>
        <div className="w-full md:w-32 px-4 py-3 border-r border-border">
          <label className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold flex items-center gap-1">
            <Users className="h-3 w-3" /> Pax
          </label>
          <input type="number" min={1} max={9} value={pax} onChange={(e) => setPax(Number(e.target.value))} className="w-full bg-transparent outline-none text-sm font-medium text-foreground" />
        </div>
        <Button type="submit" className="rounded-none bg-accent hover:bg-accent/90 text-accent-foreground px-8 text-base font-semibold">
          <Search className="h-5 w-5 mr-2" /> Search
        </Button>
      </div>
    </form>
  );
};

export default FlightsSearch;
