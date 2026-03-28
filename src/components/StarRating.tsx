import { Star } from "lucide-react";

const StarRating = ({ rating }: { rating: number }) => {
  return (
    <div className="flex items-center gap-0.5">
      <div className="flex items-center gap-0.5 bg-primary/10 text-primary rounded px-1.5 py-0.5">
        <Star className="h-3 w-3 fill-primary" />
        <span className="text-xs font-bold">{rating.toFixed(1)}</span>
      </div>
    </div>
  );
};

export default StarRating;
