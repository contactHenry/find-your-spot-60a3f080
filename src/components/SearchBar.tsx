import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  initialQuery?: string;
  initialLocation?: string;
  /** Extra params (category, sort, view…) to keep when re-searching from the results page. */
  preserveParams?: URLSearchParams;
  size?: "hero" | "compact";
  className?: string;
}

const SearchBar = ({ initialQuery = "", initialLocation = "", preserveParams, size = "hero", className }: SearchBarProps) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState(initialQuery);
  const [loc, setLoc] = useState(initialLocation);

  useEffect(() => setQuery(initialQuery), [initialQuery]);
  useEffect(() => setLoc(initialLocation), [initialLocation]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(preserveParams);
    const q = query.trim();
    const l = loc.trim();
    if (q) params.set("q", q); else params.delete("q");
    if (l) params.set("loc", l); else params.delete("loc");
    const qs = params.toString();
    navigate(`/search${qs ? `?${qs}` : ""}`);
  };

  const hero = size === "hero";
  const field = cn(
    "flex items-center gap-2.5 rounded-[4px] bg-white px-4 md:px-5",
    hero ? "h-14 md:h-[75px]" : "h-12",
  );
  const input = cn(
    "w-full min-w-0 bg-transparent text-black placeholder:text-black/50 focus:outline-none",
    hero ? "text-base md:text-2xl" : "text-base",
  );

  return (
    <form
      role="search"
      onSubmit={submit}
      className={cn(
        "flex flex-col gap-1.5 rounded-[4px] bg-accent shadow-xl md:flex-row",
        hero ? "p-2 md:p-[9px]" : "p-1.5",
        className,
      )}
    >
      <label className={cn(field, "md:flex-[712]")}>
        <Search className="h-5 w-5 shrink-0 text-black md:h-6 md:w-6" strokeWidth={1.5} aria-hidden="true" />
        <span className="sr-only">What are you looking for?</span>
        <input
          className={input}
          placeholder="what are you looking for?"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          maxLength={100}
        />
      </label>
      <label className={cn(field, "md:flex-[336]")}>
        <MapPin className="h-5 w-5 shrink-0 text-black md:h-6 md:w-6" strokeWidth={1.5} aria-hidden="true" />
        <span className="sr-only">Location</span>
        <input
          className={input}
          placeholder="Location"
          value={loc}
          onChange={(e) => setLoc(e.target.value)}
          maxLength={100}
        />
      </label>
      <button
        type="submit"
        className={cn(
          "flex items-center justify-center rounded-[4px] bg-primary px-5 text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white",
          hero ? "h-14 text-lg md:h-[75px] md:w-[161px] md:text-2xl" : "h-12 md:w-32 text-base",
        )}
      >
        Search
      </button>
    </form>
  );
};

export default SearchBar;
