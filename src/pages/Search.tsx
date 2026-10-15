import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { X } from "lucide-react";
import Navbar from "@/components/Navbar";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import SearchBar from "@/components/SearchBar";
import PageHeader from "@/components/PageHeader";
import ListingsGrid from "@/components/ListingsGrid";
import ListingsMap from "@/components/ListingsMap";
import SortBar, { type ViewMode } from "@/components/SortBar";
import { DesktopFilterSidebar, MobileFilterSheet } from "@/components/FilterSidebar";
import { useDebounce } from "@/hooks/use-debounce";
import { fetchCategories, fetchListings, PRICE_BUCKETS, type SortOption } from "@/lib/supabase-queries";

const SORTS: SortOption[] = ["rating", "newest", "price_asc", "price_desc"];
const VIEWS: ViewMode[] = ["grid", "list", "map"];
const RATINGS = [4.5, 4, 3.5];

const Search = () => {
  const [params, setParams] = useSearchParams();

  // The URL is the source of truth so every result set is shareable and survives refresh.
  const q = params.get("q") ?? "";
  const loc = params.get("loc") ?? "";
  const category = params.get("category");
  const minRating = RATINGS.includes(Number(params.get("rating"))) ? Number(params.get("rating")) : 0;
  const prices = (params.get("price") ?? "").split(",").filter((p) => PRICE_BUCKETS.some((b) => b.id === p));
  const sortParam = params.get("sort") as SortOption | null;
  const sort: SortOption = sortParam && SORTS.includes(sortParam) ? sortParam : "rating";
  const viewParam = params.get("view") as ViewMode | null;
  const view: ViewMode = viewParam && VIEWS.includes(viewParam) ? viewParam : "grid";

  // Location is typed in the sidebar too; keep the input snappy and debounce the URL write.
  const [locInput, setLocInput] = useState(loc);
  const debouncedLoc = useDebounce(locInput, 300);
  useEffect(() => setLocInput(loc), [loc]);

  const update = (changes: Record<string, string | null>) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      return next;
    }, { replace: true });
  };

  useEffect(() => {
    if (debouncedLoc.trim() !== loc) update({ loc: debouncedLoc.trim() || null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedLoc]);

  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });

  const { data: listings = [], isLoading, isError, refetch } = useQuery({
    queryKey: ["listings", "search", q, loc, category, minRating, prices.join(","), sort],
    queryFn: () =>
      fetchListings({
        searchQuery: q || undefined,
        location: loc || undefined,
        categoryId: category || undefined,
        minRating,
        priceRange: prices,
        sort,
      }),
  });

  const categoryName = categories.find((c) => c.id === category)?.name;
  const activeFilterCount = [category, minRating > 0, prices.length > 0, loc].filter(Boolean).length;

  const heading = useMemo(() => {
    if (q && categoryName) return `${categoryName} matching “${q}”`;
    if (q) return `Results for “${q}”`;
    if (categoryName) return categoryName;
    if (view === "map") return "Browse by location";
    if (sortParam === "rating") return "Top rated";
    if (sort === "newest") return "New on Listoria";
    return "All listings";
  }, [q, categoryName, view, sort, sortParam]);

  const filterProps = {
    categories,
    selectedCategory: category,
    onSelectCategory: (id: string | null) => update({ category: id }),
    minRating,
    onMinRatingChange: (r: number) => update({ rating: r > 0 ? String(r) : null }),
    selectedPrices: prices,
    onPricesChange: (p: string[]) => update({ price: p.length ? p.join(",") : null }),
    locationFilter: locInput,
    onLocationChange: setLocInput,
    activeFilterCount,
    onClearAll: () => {
      setLocInput("");
      update({ category: null, rating: null, price: null, loc: null });
    },
  };

  const chips = [
    categoryName && { label: categoryName, clear: () => update({ category: null }) },
    minRating > 0 && { label: `${minRating}+ rating`, clear: () => update({ rating: null }) },
    ...prices.map((p) => ({
      label: PRICE_BUCKETS.find((b) => b.id === p)!.label,
      clear: () => update({ price: prices.filter((x) => x !== p).join(",") || null }),
    })),
    loc && { label: `Near ${loc}`, clear: () => { setLocInput(""); update({ loc: null }); } },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const preserve = new URLSearchParams(params);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO
        title={`${heading} — Listoria`.slice(0, 60)}
        description="Search and filter top-rated restaurants, cafés, beauty rooms, fitness studios and home services on Listoria."
        canonical="/search"
      />
      <Navbar />

      <main className="page-container flex-1 pb-24">
        <PageHeader
          eyebrow={q || loc ? "Search results" : "Explore"}
          title={heading}
          subtitle={loc ? `Places in and around ${loc}.` : "Filter by category, rating and price, or switch to the map to browse by area."}
        >
          <SearchBar size="compact" initialQuery={q} initialLocation={loc} preserveParams={preserve} className="max-w-4xl" />
          {chips.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {chips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.clear}
                  className="inline-flex h-9 items-center gap-2 rounded-lg bg-secondary px-3.5 text-sm font-medium transition-colors hover:bg-foreground/10"
                  aria-label={`Remove filter ${chip.label}`}
                >
                  {chip.label} <X className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          )}
        </PageHeader>

        <div className="flex gap-10 xl:gap-12">
          <DesktopFilterSidebar {...filterProps} />
          <div className="min-w-0 flex-1">
            <SortBar
              resultCount={listings.length}
              isLoading={isLoading}
              sort={sort}
              onSortChange={(s) => update({ sort: s === "rating" ? null : s })}
              viewMode={view}
              onViewModeChange={(v) => update({ view: v === "grid" ? null : v })}
            >
              <MobileFilterSheet {...filterProps} />
            </SortBar>

            {isError ? (
              <div className="surface px-6 py-20 text-center">
                <p className="mb-6 text-lg text-muted-foreground">We couldn't load listings right now.</p>
                <button onClick={() => refetch()} className="btn-outline">
                  Try again
                </button>
              </div>
            ) : view === "map" ? (
              <ListingsMap listings={listings} isLoading={isLoading} />
            ) : (
              <ListingsGrid
                listings={listings}
                isLoading={isLoading}
                viewMode={view}
                narrow
                skeletonCount={6}
                emptyDescription={activeFilterCount > 0 || q ? "Try removing a filter or searching for something broader." : "Check back soon — new places are added regularly."}
              />
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Search;
