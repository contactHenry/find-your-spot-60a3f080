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
      <SectionHeading id="meal-heading" eyebrow="Eat & drink" title="Find your next meal" subtitle="Pick a vibe and explore top restaurants and cafés around you." />

      <div role="tablist" aria-label="Dining vibes" className="no-scrollbar -mx-5 mb-10 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
        {TABS.map((tab, i) => (
          <button
            key={tab.label}
            role="tab"
            aria-selected={activeTab === i}
            onClick={() => setActiveTab(i)}
            className={cn(
              "h-11 shrink-0 whitespace-nowrap rounded-full border px-5 text-sm font-semibold transition-all",
              activeTab === i
                ? "border-primary bg-primary text-primary-foreground shadow-soft"
                : "border-border bg-card text-foreground/75 hover:border-foreground/30 hover:text-foreground",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className={LISTING_GRID}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="aspect-[4/3] rounded-3xl" />
              <Skeleton className="h-5 w-3/4 rounded-full" />
              <Skeleton className="h-4 w-1/2 rounded-full" />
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
