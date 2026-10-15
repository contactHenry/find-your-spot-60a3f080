import { Star, SlidersHorizontal, MapPin, Utensils, Coffee, Dumbbell, Wrench, Sparkles } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { PRICE_BUCKETS } from "@/lib/supabase-queries";
import { cn } from "@/lib/utils";

const iconMap: Record<string, typeof Utensils> = {
  utensils: Utensils,
  coffee: Coffee,
  dumbbell: Dumbbell,
  wrench: Wrench,
  sparkles: Sparkles,
};

const ratingOptions = [4.5, 4.0, 3.5];

interface FilterSidebarProps {
  categories: { id: string; name: string; icon: string }[];
  selectedCategory: string | null;
  onSelectCategory: (id: string | null) => void;
  minRating: number;
  onMinRatingChange: (r: number) => void;
  selectedPrices: string[];
  onPricesChange: (p: string[]) => void;
  locationFilter: string;
  onLocationChange: (l: string) => void;
  activeFilterCount: number;
  onClearAll: () => void;
}

const chip = (active: boolean) =>
  cn(
    "inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-all",
    active
      ? "border-primary bg-primary text-primary-foreground shadow-soft"
      : "border-border bg-card text-foreground hover:border-foreground/30",
  );

const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <fieldset className="space-y-4">
    <legend className="mb-4 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{title}</legend>
    {children}
  </fieldset>
);

function FilterContent({
  categories, selectedCategory, onSelectCategory,
  minRating, onMinRatingChange,
  selectedPrices, onPricesChange,
  locationFilter, onLocationChange,
}: FilterSidebarProps) {
  const togglePrice = (p: string) =>
    onPricesChange(selectedPrices.includes(p) ? selectedPrices.filter((x) => x !== p) : [...selectedPrices, p]);

  return (
    <div className="space-y-9">
      <Group title="Category">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => {
            const Icon = iconMap[cat.icon] ?? Sparkles;
            const active = selectedCategory === cat.id;
            return (
              <button key={cat.id} type="button" onClick={() => onSelectCategory(active ? null : cat.id)} aria-pressed={active} className={chip(active)}>
                <Icon className="h-4 w-4" /> {cat.name}
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Rating">
        <div className="flex flex-wrap gap-2">
          {ratingOptions.map((r) => {
            const active = minRating === r;
            return (
              <button key={r} type="button" onClick={() => onMinRatingChange(active ? 0 : r)} aria-pressed={active} className={chip(active)}>
                <Star className={cn("h-3.5 w-3.5", active ? "fill-accent text-accent" : "fill-star text-star")} />
                {r}+
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Price">
        <div className="grid grid-cols-2 gap-2">
          {PRICE_BUCKETS.map((b) => {
            const active = selectedPrices.includes(b.id);
            return (
              <button key={b.id} type="button" onClick={() => togglePrice(b.id)} aria-pressed={active} className={cn(chip(active), "justify-center px-3")}>
                {b.label}
              </button>
            );
          })}
        </div>
      </Group>

      <Group title="Location">
        <label className="relative block">
          <span className="sr-only">Filter by location</span>
          <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            className="field pl-11"
            placeholder="e.g. Brooklyn, Chicago"
            value={locationFilter}
            onChange={(e) => onLocationChange(e.target.value)}
            maxLength={100}
          />
        </label>
      </Group>
    </div>
  );
}

export function DesktopFilterSidebar(props: FilterSidebarProps) {
  return (
    <aside className="hidden w-72 shrink-0 lg:block" aria-label="Filters">
      <div className="sticky top-28 rounded-3xl border border-border/70 bg-card p-7">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </h2>
          {props.activeFilterCount > 0 && (
            <button type="button" onClick={props.onClearAll} className="text-sm font-semibold text-link hover:underline">
              Clear all
            </button>
          )}
        </div>
        <FilterContent {...props} />
      </div>
    </aside>
  );
}

export function MobileFilterSheet(props: FilterSidebarProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button type="button" className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold lg:hidden">
          <SlidersHorizontal className="h-4 w-4" />
          Filters
          {props.activeFilterCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] text-primary-foreground">
              {props.activeFilterCount}
            </span>
          )}
        </button>
      </SheetTrigger>
      <SheetContent side="bottom" className="max-h-[88vh] overflow-y-auto rounded-t-[2rem] px-6 pb-10 pt-8">
        <SheetHeader className="mb-8 flex-row items-center justify-between space-y-0">
          <SheetTitle className="font-display text-2xl">Filters</SheetTitle>
          {props.activeFilterCount > 0 && (
            <button type="button" onClick={props.onClearAll} className="text-sm font-semibold text-link">
              Clear all
            </button>
          )}
        </SheetHeader>
        <FilterContent {...props} />
      </SheetContent>
    </Sheet>
  );
}
