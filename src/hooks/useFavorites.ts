import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useToast } from "./use-toast";

export function useFavorites() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: favoriteIds = [] } = useQuery({
    queryKey: ["favorites", user?.id],
    queryFn: async () => {
      const { data } = await supabase
        .from("favorites")
        .select("listing_id")
        .eq("user_id", user!.id);
      return data?.map((f) => f.listing_id) ?? [];
    },
    enabled: !!user,
  });

  const toggle = useMutation({
    mutationFn: async (listingId: string) => {
      if (!user) throw new Error("Not authenticated");
      const isFav = favoriteIds.includes(listingId);
      if (isFav) {
        await supabase.from("favorites").delete().eq("user_id", user.id).eq("listing_id", listingId);
      } else {
        await supabase.from("favorites").insert({ user_id: user.id, listing_id: listingId });
      }
      return !isFav;
    },
    onSuccess: (added) => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      toast({ title: added ? "Saved to favorites" : "Removed from favorites" });
    },
  });

  return { favoriteIds, toggleFavorite: toggle.mutate, isToggling: toggle.isPending };
}
