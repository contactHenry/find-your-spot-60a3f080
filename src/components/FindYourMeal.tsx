import { useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const TABS: { label: string; keywords: string[] }[] = [
  { label: "Meals & Dining", keywords: ["kitchen", "fork", "steak", "restaurant", "dining", "bistro"] },
  { label: "Specialty Cuisines", keywords: ["ramen", "taco", "sakura", "verde", "coastal", "asian", "mexican", "italian"] },
  { label: "Chef Experiences", keywords: ["chef", "ember", "oak", "tasting menu", "omakase"] },
  { label: "Events & Tastings", keywords: ["event", "tasting", "wine", "cafe", "café", "coffee"] },
  { label: "Local Markets & Bites", keywords: ["market", "bite", "spa", "wellness", "fitness", "home"] },
];

interface Listing {
  id: string;
  title: string;
  location: string;
  image_url: string;
}

interface FindYourMealProps {
  listings: Listing[];
  isLoading: boolean;
}

const FindYourMeal = ({ listings, isLoading }: FindYourMealProps) => {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <section>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h2 className="text-2xl md:text-3xl font-extrabold mb-1">Find Your Next Meal</h2>
          <p className="text-sm text-primary">
            Pick a vibe and explore top restaurants around you
          </p>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 mt-5 mb-6 flex-wrap">
          {TABS.map((tab, i) => (
            <button
              key={tab.label}
              onClick={() => setActiveTab(i)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                activeTab === i
                  ? "border-2 border-foreground text-foreground"
                  : "border border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Cards grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-[4/3] rounded-lg" />
                <Skeleton className="h-4 w-3/4 rounded" />
                <Skeleton className="h-3 w-1/2 rounded" />
              </div>
            ))}
          </div>
        ) : (
          (() => {
            // Match listings to the active tab via keyword hints; pad with rotated rest.
            const { keywords } = TABS[activeTab];
            const matches = listings.filter((l) => {
              const hay = `${l.title} ${l.location}`.toLowerCase();
              return keywords.some((k) => hay.includes(k.toLowerCase()));
            });
            const rest = listings.filter((l) => !matches.includes(l));
            // Rotate the fallback pool so different tabs land on different cards.
            const rotated = rest.length
              ? [...rest.slice(activeTab % rest.length), ...rest.slice(0, activeTab % rest.length)]
              : [];
            const tabListings = [...matches, ...rotated].slice(0, 4);
            return (
              <div key={activeTab} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {tabListings.map((listing, i) => (
                  <Link key={`${activeTab}-${listing.id}-${i}`} to={`/listing/${listing.id}`}>
                    <Card
                      className="group overflow-hidden border-0 shadow-none bg-transparent rounded-none opacity-0 animate-fade-in transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-elevated"
                      style={{ animationDelay: `${i * 0.05}s` }}
                    >
                      <div className="aspect-[4/3] overflow-hidden">
                        <img
                          src={listing.image_url}
                          alt={listing.title}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                          loading="lazy"
                        />
                      </div>
                      <div className="p-4 pt-3">
                        <h3 className="font-bold text-base text-foreground leading-snug line-clamp-1">
                          {listing.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">{listing.location}</p>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            );
          })()
        )}
      </div>
    </section>
  );
};

export default FindYourMeal;
