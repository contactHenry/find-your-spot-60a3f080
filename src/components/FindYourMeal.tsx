import { useMemo, useState } from "react";
import SectionHeading from "@/components/SectionHeading";
import ListingCard from "@/components/ListingCard";
import { LISTING_GRID } from "@/components/ListingsGrid";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { coordsFor } from "@/lib/location-coords";
import { distanceKm, useUserPosition } from "@/hooks/use-user-position";
import type { Listing } from "@/lib/supabase-queries";

const TABS: { label: string; keywords: string[] }[] = [
  { label: "Meals & Dining", keywords: ["kitchen", "fork", "steak", "restaurant", "dining", "bistro", "pizza", "pasta"] },
  { label: "Specialty Cuisines", keywords: ["omakase", "sushi", "oaxacan", "taco", "french", "neapolitan", "seafood"] },
  { label: "Chef Experiences", keywords: ["chef", "tasting", "counter", "omakase", "open flame"] },
  { label: "Events & Tastings", keywords: ["tasting", "mezcal", "bourbon", "cellar", "wine", "flight"] },
  { label: "Local Markets & Bites", keywords: ["café", "cafe", "coffee", "espresso", "pastr", "oyster", "raw bar", "granola"] },
];

interface FindYourMealProps {
  listings: Listing[];
  isLoading: boolean;
}

const FindYourMeal = ({ listings, isLoading }: FindYourMealProps) => {
  const [activeTab, setActiveTab] = useState(0);
  const position = useUserPosition();

  const tabListings = useMemo(() => {
    const { keywords } = TABS[activeTab];
    const matches = listings.filter((l) => {
      const hay = `${l.title} ${l.description} ${l.categories?.name ?? ""}`.toLowerCase();
      return keywords.some((k) => hay.includes(k));
    });
    // Pad with the rest so every vibe shows a full row.
    const rest = listings.filter((l) => !matches.includes(l));
    return [...matches, ...rest].slice(0, 4);
  }, [listings, activeTab]);

  const subline = (l: Listing) => {
    const coords = coordsFor(l.location, l.id);
    if (!position || !coords) return l.location;
    return `${Math.round(distanceKm(position, coords)).toLocaleString()} km away`;
  };

  return (
    <section aria-labelledby="meal-heading">
      <SectionHeading id="meal-heading" title="Find Your Next Meal" subtitle="Pick a vibe and explore top restaurants around you" />

      <div role="tablist" aria-label="Dining vibes" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
        {TABS.map((tab, i) => (
          <button
            key={tab.label}
            role="tab"
            aria-selected={activeTab === i}
            onClick={() => setActiveTab(i)}
            className={cn(
              "h-[50px] shrink-0 whitespace-nowrap rounded-full border px-4 text-base transition-colors",
              activeTab === i ? "border-black text-black" : "border-transparent text-black/70 hover:text-black",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className={LISTING_GRID}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="h-[208px] rounded-lg" />
              <Skeleton className="h-4 w-3/4 rounded" />
              <Skeleton className="h-3 w-1/2 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div key={activeTab} role="tabpanel" className={LISTING_GRID}>
          {tabListings.map((listing, i) => (
            <ListingCard key={listing.id} listing={listing} index={i} variant="compact" subline={subline(listing)} />
          ))}
        </div>
      )}
    </section>
  );
};

export default FindYourMeal;
