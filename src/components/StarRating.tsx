import { Star } from "lucide-react";

const StarRating = ({ rating }: { rating: number }) => {
  return (
    <div className="flex items-center gap-0.5">
      <Star className="h-3.5 w-3.5 fill-star text-star" />
      <span className="ml-0.5 text-sm font-medium">{rating.toFixed(1)}</span>
    </div>
  );
};

export default StarRating;
