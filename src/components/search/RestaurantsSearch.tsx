import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Calendar as CalIcon, Users, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CITIES } from "@/lib/booking";

const today = () => new Date().toISOString().slice(0, 10);

const TIMES = ["18:00","18:30","19:00","19:30","20:00","20:30","21:00"];

const RestaurantsSearch = () => {
  const navigate = useNavigate();
  const [city, setCity] = useState("");
  const [date, setDate] = useState(today());
  const [time, setTime] = useState("19:00");
  const [party, setParty] = useState(2);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams({ city, date, time, party: String(party) });
    navigate(`/restaurants/search?${q.toString()}`);
  };

  return (
    <form onSubmit={submit} className="flex flex-col md:flex-row items-stretch bg-card border-2 border-accent rounded-lg overflow-hidden shadow-2xl">
      <div className="flex-1 px-4 py-3 border-r border-border">
        <label className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold flex items-center gap-1">
          <MapPin className="h-3 w-3" /> City
        </label>
        <input list="rest-cities" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Where are you dining?" className="w-full bg-transparent outline-none text-sm font-medium text-foreground placeholder:text-muted-foreground" />
        <datalist id="rest-cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
      </div>
      <div className="flex-1 px-4 py-3 border-r border-border">
        <label className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold flex items-center gap-1">
          <CalIcon className="h-3 w-3" /> Date
        </label>
        <input type="date" value={date} min={today()} onChange={(e) => setDate(e.target.value)} className="w-full bg-transparent outline-none text-sm font-medium text-foreground" />
      </div>
      <div className="w-full md:w-36 px-4 py-3 border-r border-border">
        <label className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold flex items-center gap-1">
          <Clock className="h-3 w-3" /> Time
        </label>
        <select value={time} onChange={(e) => setTime(e.target.value)} className="w-full bg-transparent outline-none text-sm font-medium text-foreground">
          {TIMES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>
      <div className="w-full md:w-32 px-4 py-3 border-r border-border">
        <label className="text-[10px] uppercase tracking-wide text-muted-foreground font-bold flex items-center gap-1">
          <Users className="h-3 w-3" /> Party
        </label>
        <input type="number" min={1} max={12} value={party} onChange={(e) => setParty(Number(e.target.value))} className="w-full bg-transparent outline-none text-sm font-medium text-foreground" />
      </div>
      <Button type="submit" className="rounded-none bg-accent hover:bg-accent/90 text-accent-foreground px-8 text-base font-semibold">
        <Search className="h-5 w-5 mr-2" /> Find a table
      </Button>
    </form>
  );
};

export default RestaurantsSearch;
