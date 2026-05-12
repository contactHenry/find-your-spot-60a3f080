import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import TrustStrip from "@/components/TrustStrip";
import OffersStrip from "@/components/OffersStrip";
import CategoryGrid from "@/components/CategoryGrid";
import ListingsGrid from "@/components/ListingsGrid";
import FindYourMeal from "@/components/FindYourMeal";
import SortBar from "@/components/SortBar";
import { DesktopFilterSidebar, MobileFilterSheet } from "@/components/FilterSidebar";
import Footer from "@/components/Footer";
import { fetchListings, fetchCategories, type SortOption } from "@/lib/supabase-queries";
import { useDebounce } from "@/hooks/use-debounce";

const Index = () => {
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

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <HeroSection
        searchQuery={searchInput}
        onSearchChange={setSearchInput}
        locationFilter={locationFilter}
        onLocationChange={setLocationFilter}
      />

      {/* Section 1 */}
      <div className="bg-background">
        {!hasActiveSearch && <OffersStrip />}

        {/* Top listings - 1 row */}
        <section>
          <div className="container mx-auto px-4 py-12">
            <div className="flex items-end justify-between mb-8 pb-5 border-b border-border/60">
              <div>
                <p className="text-[11px] font-sans font-medium uppercase tracking-[0.22em] text-accent mb-2">The Edit · No. 01</p>
                <h2 className="font-serif text-3xl md:text-4xl font-light text-foreground tracking-tight">Restaurants guests love</h2>
              </div>
              <a href="#" className="hidden sm:inline-block text-sm font-medium text-foreground border-b border-foreground/40 hover:border-foreground pb-0.5">Discover more</a>
            </div>
            <ListingsGrid
              listings={(listings as any[]).slice(0, 4)}
              isLoading={isLoading}
              viewMode={viewMode}
            />
          </div>
        </section>

        {!hasActiveSearch && (
          <CategoryGrid
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />
        )}
      </div>

      {/* Section 2 — white */}
      <div className="bg-white">
        <section id="listings">
          <div className="container mx-auto px-4 py-16">
            <div className="max-w-2xl mb-10 pb-6 border-b border-border/60">
              <p className="text-[11px] font-sans font-medium uppercase tracking-[0.22em] text-accent mb-3">The Edit · No. 02</p>
              <h2 className="font-serif text-3xl md:text-5xl font-light text-foreground tracking-tight leading-[1.05]">
                Discover top <em className="italic font-normal">local</em> spots
              </h2>
              <p className="text-base text-muted-foreground mt-4 leading-relaxed">
                From beauty rooms and quiet cafés to fitness studios, dining and home services — a hand-picked directory, all in one place.
              </p>
            </div>

            <ListingsGrid
              listings={(listings as any[]).slice(4, 12)}
              isLoading={isLoading}
              viewMode={viewMode}
            />
          </div>
        </section>

        <FindYourMeal listings={listings as any[]} isLoading={isLoading} />
      </div>

      {/* Section 3 */}
      <div className="bg-background">
        {!hasActiveSearch && <TrustStrip />}
      </div>

      <Footer />
    </div>
  );
};

export default Index;
