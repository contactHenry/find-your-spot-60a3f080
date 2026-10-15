import { Heart } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useFavorites } from "@/hooks/useFavorites";
import { cn } from "@/lib/utils";

interface FavoriteButtonProps {
  listingId: string;
  listingTitle: string;
  className?: string;
}

const FavoriteButton = ({ listingId, listingTitle, className }: FavoriteButtonProps) => {
  const { user } = useAuth();
  const { favoriteIds, toggleFavorite, isToggling } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();
  const saved = favoriteIds.includes(listingId);

  const handleClick = () => {
    if (!user) {
      navigate(`/auth?redirect=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }
    toggleFavorite(listingId);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isToggling}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${listingTitle} from favorites` : `Save ${listingTitle} to favorites`}
      className={cn(
        "flex h-7 w-7 items-center justify-center rounded-full bg-white text-black shadow-sm transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-70",
        className,
      )}
    >
      <Heart className={cn("h-4 w-4", saved && "fill-destructive text-destructive")} strokeWidth={1.75} />
    </button>
  );
};

export default FavoriteButton;
