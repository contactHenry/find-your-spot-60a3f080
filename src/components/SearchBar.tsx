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

  const Field = ({
    label,
    icon: Icon,
    value,
    onChange,
    placeholder,
    className: fieldClass,
  }: {
    label: string;
    icon: typeof Search;
    value: string;
    onChange: (v: string) => void;
    placeholder: string;
    className?: string;
  }) => (
    <label
      className={cn(
        "group flex min-w-0 cursor-text items-center gap-3 rounded-2xl px-4 transition-colors hover:bg-secondary focus-within:bg-secondary",
        hero ? "h-16 md:h-[72px] md:px-5" : "h-14",
        fieldClass,
      )}
    >
      <Icon className="h-5 w-5 shrink-0 text-muted-foreground transition-colors group-focus-within:text-primary" aria-hidden="true" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-foreground/60">{label}</span>
        <input
          className="w-full min-w-0 bg-transparent text-[15px] font-medium text-foreground placeholder:font-normal placeholder:text-muted-foreground focus:outline-none md:text-base"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={100}
        />
      </span>
    </label>
  );

  return (
    <form
      role="search"
      onSubmit={submit}
      className={cn(
        "flex flex-col gap-1 rounded-[1.75rem] bg-card p-2 text-left shadow-lift md:flex-row md:items-center",
        !hero && "rounded-3xl shadow-soft ring-1 ring-border/70",
        className,
      )}
    >
      {/* Calling as functions keeps input focus across re-renders. */}
      {Field({ label: "What", icon: Search, value: query, onChange: setQuery, placeholder: "Sushi, yoga, plumber…", className: "md:flex-[1.6]" })}
      <span className="mx-2 hidden h-10 w-px bg-border md:block" aria-hidden="true" />
      {Field({ label: "Where", icon: MapPin, value: loc, onChange: setLoc, placeholder: "City or neighborhood", className: "md:flex-1" })}
      <button
        type="submit"
        className={cn(
          "flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-accent font-semibold text-accent-foreground transition-all hover:brightness-95 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/40",
          hero ? "h-14 px-8 text-base md:h-[64px]" : "h-12 px-6 md:h-[52px]",
        )}
      >
        <Search className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
        Search
      </button>
    </form>
  );
};

export default SearchBar;
