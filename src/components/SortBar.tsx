import { LayoutGrid, List, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { SortOption } from "@/lib/supabase-queries";

interface SortBarProps {
  resultCount: number;
  sort: SortOption;
  onSortChange: (s: SortOption) => void;
  viewMode: "grid" | "list";
  onViewModeChange: (v: "grid" | "list") => void;
}

const SortBar = ({ resultCount, sort, onSortChange, viewMode, onViewModeChange }: SortBarProps) => {
  return (
    <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b">
      <p className="text-sm text-muted-foreground">
        <span className="font-bold text-foreground">{resultCount}</span>{" "}
        result{resultCount !== 1 ? "s" : ""} found
      </p>
      <div className="flex items-center gap-2">
        <Select value={sort} onValueChange={(v) => onSortChange(v as SortOption)}>
          <SelectTrigger className="w-[160px] h-9 bg-card border-border text-xs rounded-lg">
            <ArrowUpDown className="h-3 w-3 mr-1 text-muted-foreground" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="rating">Highest Rated</SelectItem>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="price_asc">Price: Low → High</SelectItem>
            <SelectItem value="price_desc">Price: High → Low</SelectItem>
          </SelectContent>
        </Select>
        <div className="hidden sm:flex rounded-lg border overflow-hidden">
          <Button
            variant="ghost"
            size="icon"
            className={`h-9 w-9 rounded-none ${viewMode === "grid" ? "bg-primary/10 text-primary" : ""}`}
            onClick={() => onViewModeChange("grid")}
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className={`h-9 w-9 rounded-none ${viewMode === "list" ? "bg-primary/10 text-primary" : ""}`}
            onClick={() => onViewModeChange("list")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SortBar;
