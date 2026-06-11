import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import SEO from "@/components/SEO";

import HeroSection from "@/components/HeroSection";
import TrustStrip from "@/components/TrustStrip";
import OffersStrip from "@/components/OffersStrip";
import CategoryGrid from "@/components/CategoryGrid";
import CategoryResults from "@/components/CategoryResults";
import ListingsGrid from "@/components/ListingsGrid";
import Footer from "@/components/Footer";
import StackedSections from "@/components/StackedSections";
import { fetchListings, fetchCategories, type SortOption } from "@/lib/supabase-queries";
import { useDebounce } from "@/hooks/use-debounce";

const TOP_RATED_TABS = [
  { label: "Home" },
  { label: "Categories" },
  { label: "Top Rated" },
  { label: "Location" },
];

const Index = () => {
  const [topRatedTab, setTopRatedTab] = useState(0);
  const [searchInput, setSearchInput] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [minRating, setMinRating] = useState(0);
  const [selectedPrices, setSelectedPrices] = useState<string[]>([]);
  const [locationFilter, setLocationFilter] = useState("");
  const [sort, setSort] = useState<SortOption>("rating");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const debouncedSearch = useDebounce(searchInput, 300);
  const debouncedLocation = useDebounce(locationFilter, 300);

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const { data: listings = [], isLoading } = useQuery({
    queryKey: ["listings", debouncedSearch, selectedCategory, minRating, selectedPrices, debouncedLocation, sort],
    queryFn: () => fetchListings({
      searchQuery: debouncedSearch || undefined,
      categoryId: selectedCategory || undefined,
      minRating,
      priceRange: selectedPrices.length > 0 ? selectedPrices : undefined,
      location: debouncedLocation || undefined,
      sort,
    }),
  });

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategory) count++;
    if (minRating > 0) count++;
    if (selectedPrices.length > 0) count++;
    if (locationFilter) count++;
    return count;
  }, [selectedCategory, minRating, selectedPrices, locationFilter]);

  const clearAllFilters = () => {
    setSelectedCategory(null);
    setMinRating(0);
    setSelectedPrices([]);
    setLocationFilter("");
  };

  const title = useMemo(() => {
    if (debouncedSearch) return `Results for "${debouncedSearch}"`;
    if (selectedCategory) {
      const cat = categories.find((c) => c.id === selectedCategory);
      return cat ? cat.name : "Listings";
    }
    return "Stay at our top unique listings";
  }, [debouncedSearch, selectedCategory, categories]);

  const hasActiveSearch = debouncedSearch || activeFilterCount > 0;

  // Top Rated listings pool
  const topRatedListings = useMemo(() => {
    const all = [...(listings as any[])];

    let topRatedSorted: any[];
    if (topRatedTab === 0) {
      topRatedSorted = [...all].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } else if (topRatedTab === 1) {
      const seen = new Set<string>();
      const unique: any[] = [];
      for (const l of [...all].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0))) {
        const key = l.category_id || l.categories?.name || "_";
        if (!seen.has(key)) { seen.add(key); unique.push(l); }
      }
      topRatedSorted = unique;
    } else if (topRatedTab === 2) {
      topRatedSorted = [...all].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    } else {
      topRatedSorted = [...all].sort((a, b) => (a.location || "").localeCompare(b.location || ""));
    }
    return topRatedSorted.slice(0, 8);
  }, [listings, topRatedTab]);


  const filterProps = {
    categories,
    selectedCategory,
    onSelectCategory: setSelectedCategory,
    minRating,
    onMinRatingChange: setMinRating,
    selectedPrices,
    onPricesChange: setSelectedPrices,
    locationFilter,
    onLocationChange: setLocationFilter,
    activeFilterCount,
    onClearAll: clearAllFilters,
  };

  const homeJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Listoria",
      url: "/",
      potentialAction: {
        "@type": "SearchAction",
        target: "/?q={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Listoria",
      url: "/",
      slogan: "List Better. Live Better.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO
        title="Listoria — Top-rated restaurants, stays & experiences"
        description="Discover hand-picked restaurants, stays, beauty rooms, fitness studios and home services on Listoria — the editorial directory of guest favorites."
        canonical="/"
        jsonLd={homeJsonLd}
      />
      <Navbar />
      <HeroSection
        searchQuery={searchInput}
        onSearchChange={setSearchInput}
        locationFilter={locationFilter}
        onLocationChange={setLocationFilter}
      />

      {/* Stacked / overlapping scroll sections (GSAP) */}
      <StackedSections>
        {/* Panel 1 — Offers + Top Rated + Categories */}
        <div className="bg-background pt-20">
          {!hasActiveSearch && <OffersStrip />}

          <section id="top-rated" className="scroll-mt-32">
            <div className="container mx-auto px-4 py-12">
              <div className="flex items-end justify-between gap-6 mb-6">
                <div>
                  <h2 className="text-2xl md:text-3xl font-extrabold mb-1">Top Rated · Guest Favorites</h2>
                  <p className="text-sm text-primary">The highest-rated places our community keeps coming back to</p>
                </div>
                <div className="hidden md:flex items-center gap-0 ml-auto border-b border-border">
                  {TOP_RATED_TABS.map((tab, i) => {
                    const active = topRatedTab === i;
                    return (
                      <button
                        key={tab.label}
                        onClick={() => setTopRatedTab(i)}
                        className={`px-4 py-2.5 text-sm font-medium transition-colors border-b-2 ${
                          active
                            ? "text-foreground border-foreground"
                            : "text-muted-foreground border-transparent hover:text-foreground"
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <ListingsGrid
                listings={topRatedListings}
                isLoading={isLoading}
                viewMode={viewMode}
              />
            </div>
          </section>

        </div>

        {/* Panel 2 — Trending Categories */}
        <div className="bg-background">
          {!hasActiveSearch && (
            <CategoryGrid
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={(id) => {
                setSelectedCategory(id);
                if (id) {
                  requestAnimationFrame(() => {
                    document.getElementById("category-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
                  });
                }
              }}
            />
          )}
        </div>

        {/* Panel 2b — Category Results with Map (only when a category is selected) */}
        {selectedCategory && (
          <div className="bg-background">
            <CategoryResults
              categoryName={categories.find((c) => c.id === selectedCategory)?.name || "Category"}
              listings={listings as any[]}
              isLoading={isLoading}
              onClear={() => setSelectedCategory(null)}
            />
          </div>
        )}

        {/* Panel 3 — Trust */}
        <div className="bg-background">
          {!hasActiveSearch && <TrustStrip />}
        </div>

        {/* Panel 6 — Footer */}
        <div className="bg-background">
          <Footer />
        </div>
      </StackedSections>

    </div>
  );
};

export default Index;
