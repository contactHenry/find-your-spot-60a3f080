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
      navigate(`/auth?mode=signin&redirect=${encodeURIComponent(location.pathname + location.search)}`);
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
        "flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-foreground shadow-soft backdrop-blur transition-all hover:scale-105 hover:bg-white active:scale-95 disabled:opacity-70",
        className,
      )}
    >
      <Heart className={cn("h-[18px] w-[18px] transition-colors", saved && "fill-destructive text-destructive")} strokeWidth={2} />
    </button>
  );
};

export default FavoriteButton;
