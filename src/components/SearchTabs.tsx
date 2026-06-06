import { Hotel, Plane, UtensilsCrossed } from "lucide-react";

export type Vertical = "stays" | "flights" | "restaurants";

interface Props {
  active: Vertical;
  onChange: (v: Vertical) => void;
}

const TABS: { id: Vertical; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "stays", label: "Stays", icon: Hotel },
  { id: "flights", label: "Flights", icon: Plane },
  { id: "restaurants", label: "Restaurants", icon: UtensilsCrossed },
];

const SearchTabs = ({ active, onChange }: Props) => {
  return (
    <div className="flex gap-2">
      {TABS.map((t) => {
        const Icon = t.icon;
        const isActive = active === t.id;
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition ${
              isActive
                ? "bg-primary-foreground text-primary"
                : "bg-transparent text-primary-foreground border border-primary-foreground/40 hover:bg-primary-foreground/10"
            }`}
          >
            <Icon className="h-4 w-4" />
            {t.label}
          </button>
        );
      })}
    </div>
  );
};

export default SearchTabs;
