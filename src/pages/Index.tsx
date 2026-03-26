import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import CategoryGrid from "@/components/CategoryGrid";
import ListingsGrid from "@/components/ListingsGrid";
import Footer from "@/components/Footer";
import { fetchListings, fetchCategories } from "@/lib/supabase-queries";
import { useDebounce } from "@/hooks/use-debounce";

const Index = () => {
  const [searchInput, setSearchInput] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const debouncedSearch = useDebounce(searchInput, 300);

  const { data: categories = [], isLoading: catLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const { data: listings = [], isLoading: listLoading } = useQuery({
    queryKey: ["listings", debouncedSearch, selectedCategory],
    queryFn: () => fetchListings(debouncedSearch || undefined, selectedCategory || undefined),
  });

  const title = useMemo(() => {
    if (debouncedSearch) return `Results for "${debouncedSearch}"`;
    if (selectedCategory) {
      const cat = categories.find((c) => c.id === selectedCategory);
      return cat ? cat.name : "Listings";
    }
    return "Featured Listings";
  }, [debouncedSearch, selectedCategory, categories]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar searchQuery={searchInput} onSearchChange={setSearchInput} />
      <HeroSection searchQuery={searchInput} onSearchChange={setSearchInput} />
      <CategoryGrid
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />
      <ListingsGrid
        listings={listings as any}
        isLoading={listLoading}
        title={title}
      />
      <div className="flex-1" />
      <Footer />
    </div>
  );
};

export default Index;
