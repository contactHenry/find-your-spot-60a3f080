import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const RatingPill = ({ rating, className }: { rating: number; className?: string }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 rounded-full bg-rating px-2.5 py-1 text-xs font-semibold tabular-nums text-rating-foreground",
      className,
    )}
  >
    <Star className="h-3 w-3 fill-accent text-accent" aria-hidden="true" />
    {Number(rating ?? 0).toFixed(1)}
  </span>
);

export default RatingPill;
