import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import TrustStrip from "@/components/TrustStrip";
import OffersStrip from "@/components/OffersStrip";
import CategoryGrid from "@/components/CategoryGrid";
import ListingsGrid from "@/components/ListingsGrid";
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
    return "Guests love these";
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
      <div style={{ background: "linear-gradient(135deg, #e8b955 0%, #e8a84e 20%, #d4956a 40%, #c0917a 55%, #7ebfb5 75%, #5cc0c7 90%, #4abfcf 100%)" }}>
        <Navbar transparent />
        <HeroSection
          searchQuery={searchInput}
          onSearchChange={setSearchInput}
          locationFilter={locationFilter}
          onLocationChange={setLocationFilter}
        />
      </div>

      {!hasActiveSearch && <TrustStrip />}
      {!hasActiveSearch && <OffersStrip />}

      {!hasActiveSearch && (
        <CategoryGrid
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
      )}

      {/* Listings section */}
      <section id="listings" className="bg-background">
        <div className="container mx-auto px-4 py-10">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold">{title}</h3>
              {!hasActiveSearch && (
                <p className="text-sm text-muted-foreground mt-0.5">Hand-picked places you'll love</p>
              )}
            </div>
            <MobileFilterSheet {...filterProps} />
          </div>

          <div className="flex gap-8">
            <DesktopFilterSidebar {...filterProps} />

            <div className="flex-1 min-w-0">
              <SortBar
                resultCount={(listings as any[]).length}
                sort={sort}
                onSortChange={setSort}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
              />
              <ListingsGrid
                listings={listings as any}
                isLoading={isLoading}
                viewMode={viewMode}
              />
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
