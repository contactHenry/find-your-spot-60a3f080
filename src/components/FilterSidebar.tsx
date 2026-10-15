import { Star, SlidersHorizontal, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Utensils, Coffee, Dumbbell, Wrench, Sparkles } from "lucide-react";
import { PRICE_BUCKETS } from "@/lib/supabase-queries";

const iconMap: Record<string, React.ReactNode> = {
  utensils: <Utensils className="h-3.5 w-3.5" />,
  coffee: <Coffee className="h-3.5 w-3.5" />,
  dumbbell: <Dumbbell className="h-3.5 w-3.5" />,
  wrench: <Wrench className="h-3.5 w-3.5" />,
  sparkles: <Sparkles className="h-3.5 w-3.5" />,
};

const ratingOptions = [4.5, 4.0, 3.5, 0];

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

function FilterContent({
  categories, selectedCategory, onSelectCategory,
  minRating, onMinRatingChange,
  selectedPrices, onPricesChange,
  locationFilter, onLocationChange,
  activeFilterCount, onClearAll,
}: FilterSidebarProps) {
  const togglePrice = (p: string) => {
    onPricesChange(
      selectedPrices.includes(p)
        ? selectedPrices.filter((x) => x !== p)
        : [...selectedPrices, p]
    );
  };

  return (
    <div className="space-y-5">
      {activeFilterCount > 0 && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground">{activeFilterCount} active</span>
          <button onClick={onClearAll} className="text-xs font-semibold text-primary hover:underline">
            Clear all
          </button>
        </div>
      )}

      {/* Category */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Category</h4>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(selectedCategory === cat.id ? null : cat.id)}
              aria-pressed={selectedCategory === cat.id}
              className={`inline-flex items-center gap-1.5 rounded px-3 py-1.5 text-xs font-medium transition-all duration-200 border ${
                selectedCategory === cat.id
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-border hover:border-primary/30"
              }`}
            >
              {iconMap[cat.icon]}
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <Separator />

      {/* Rating */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Rating</h4>
        <div className="flex flex-wrap gap-2">
          {ratingOptions.map((r) => (
            <button
              key={r}
              onClick={() => onMinRatingChange(minRating === r ? 0 : r)}
              aria-pressed={minRating === r}
              className={`inline-flex items-center gap-1 rounded px-3 py-1.5 text-xs font-medium transition-all duration-200 border ${
                minRating === r && r > 0
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-border hover:border-primary/30"
              }`}
            >
              <Star className={`h-3 w-3 ${minRating === r && r > 0 ? "fill-primary-foreground" : "fill-star text-star"}`} />
              {r > 0 ? `${r}+` : "All"}
            </button>
          ))}
        </div>
      </div>

      <Separator />

      {/* Price Range */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Price</h4>
        <div className="grid grid-cols-2 gap-2">
          {PRICE_BUCKETS.map((b) => (
            <button
              key={b.id}
              onClick={() => togglePrice(b.id)}
              aria-pressed={selectedPrices.includes(b.id)}
              className={`rounded px-3 py-2 text-xs font-medium transition-all duration-200 border ${
                selectedPrices.includes(b.id)
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-border hover:border-primary/30"
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>

      <Separator />

      {/* Location */}
      <div>
        <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">Location</h4>
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="e.g. Brooklyn, Chicago…"
            className="pl-9 bg-card border-border rounded-lg h-10"
            value={locationFilter}
            onChange={(e) => onLocationChange(e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

export function DesktopFilterSidebar(props: FilterSidebarProps) {
  return (
    <aside className="hidden lg:block w-64 shrink-0">
      <div className="sticky top-6 rounded-lg border border-black/20 bg-card p-5">
        <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4" /> Filters
        </h3>
        <FilterContent {...props} />
      </div>
    </aside>
  );
}

export function MobileFilterSheet(props: FilterSidebarProps) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" size="sm" className="lg:hidden rounded-lg">
          <SlidersHorizontal className="h-4 w-4 mr-1.5" />
          Filters
          {props.activeFilterCount > 0 && (
            <Badge className="ml-1.5 h-5 w-5 p-0 flex items-center justify-center text-[10px] rounded-full bg-primary text-primary-foreground">
              {props.activeFilterCount}
            </Badge>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80 overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-sm font-bold flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </SheetTitle>
        </SheetHeader>
        <div className="mt-6">
          <FilterContent {...props} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
