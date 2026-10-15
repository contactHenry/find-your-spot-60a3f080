import { LayoutGrid, List, ArrowUpDown, Map } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { SortOption } from "@/lib/supabase-queries";

export type ViewMode = "grid" | "list" | "map";

interface SortBarProps {
  resultCount: number;
  isLoading?: boolean;
  sort: SortOption;
  onSortChange: (s: SortOption) => void;
  viewMode: ViewMode;
  onViewModeChange: (v: ViewMode) => void;
  children?: React.ReactNode;
}

const VIEWS: { id: ViewMode; label: string; icon: typeof List }[] = [
  { id: "grid", label: "Grid view", icon: LayoutGrid },
  { id: "list", label: "List view", icon: List },
  { id: "map", label: "Map view", icon: Map },
];

const SortBar = ({ resultCount, isLoading, sort, onSortChange, viewMode, onViewModeChange, children }: SortBarProps) => {
  return (
    <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        {children}
        <p className="text-[15px] text-muted-foreground" aria-live="polite">
          {isLoading ? (
            "Searching…"
          ) : (
            <>
              <span className="font-bold text-foreground">{resultCount}</span> result{resultCount !== 1 ? "s" : ""} found
            </>
          )}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Select value={sort} onValueChange={(v) => onSortChange(v as SortOption)}>
          <SelectTrigger className="h-11 w-[190px] rounded-full border-border bg-card px-4 text-sm font-medium" aria-label="Sort results">
            <ArrowUpDown className="mr-1.5 h-4 w-4 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="rounded-2xl">
            <SelectItem value="rating">Highest rated</SelectItem>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="price_asc">Price: low to high</SelectItem>
            <SelectItem value="price_desc">Price: high to low</SelectItem>
          </SelectContent>
        </Select>
        <div className="flex gap-1 rounded-full border border-border bg-card p-1" role="group" aria-label="Result layout">
          {VIEWS.map((v) => (
            <Button
              key={v.id}
              variant="ghost"
              size="icon"
              aria-label={v.label}
              aria-pressed={viewMode === v.id}
              className={cn("h-9 w-9 rounded-full", viewMode === v.id && "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground")}
              onClick={() => onViewModeChange(v.id)}
            >
              <v.icon className="h-4 w-4" />
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SortBar;
