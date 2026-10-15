import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const RatingPill = ({ rating, className }: { rating: number; className?: string }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 rounded-md bg-rating px-2 py-1 text-xs font-semibold tabular-nums text-rating-foreground",
      className,
    )}
  >
    {Number(rating) > 0 ? (
      <>
        <Star className="h-3 w-3 fill-accent text-accent" aria-hidden="true" />
        {Number(rating).toFixed(1)}
      </>
    ) : (
      "New"
    )}
  </span>
);

export default RatingPill;
