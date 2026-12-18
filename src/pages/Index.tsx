import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import SEO from "@/components/SEO";
import HeroSection from "@/components/HeroSection";
import OffersStrip, { type Offer } from "@/components/OffersStrip";
import CategoryGrid from "@/components/CategoryGrid";
import ListingsGrid from "@/components/ListingsGrid";
import FindYourMeal from "@/components/FindYourMeal";
import SectionHeading from "@/components/SectionHeading";
import ViewAllLink from "@/components/ViewAllLink";
import ListYourBusinessBand from "@/components/ListYourBusinessBand";
import Footer from "@/components/Footer";
import HomepageAssistant from "@/components/HomepageAssistant";
import ListoriaAiConnectChat from "@/components/ListoriaAiConnectChat";
import { ASSISTANT_MODE, resolveAssistant } from "@/lib/assistant-config";
import { fetchListings, fetchCategories, type Listing } from "@/lib/supabase-queries";
import memberDinner from "@/assets/hero-bg-2.jpg";
import terraceDinner from "@/assets/hero-bg-3.jpg";

const SECONDARY_OFFERS: Offer[] = [
  {
    badge: "Members",
    tone: "save",
    title: "Sign in, save more",
    desc: "Create a free account to save favorites, leave reviews and unlock member-only offers.",
    cta: "Join Listoria",
    to: "/auth?mode=register",
    image: memberDinner,
  },
  {
    badge: "New",
    tone: "new",
    title: "This week's top rated",
    desc: "The places our community rates highest right now, refreshed as new reviews come in.",
    cta: "See top rated",
    to: "/search?sort=rating",
    image: terraceDinner,
  },
];

const isRestaurant = (l: Listing) => l.categories?.icon === "utensils";

const Index = () => {
  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const { data: listings = [], isLoading } = useQuery({
    queryKey: ["listings", "home"],
    queryFn: () => fetchListings({ sort: "rating" }),
  });

  // Disjoint pools so no listing repeats across home sections.
  const { restaurantsLoved, topLocal, mealListings, restaurantsCategoryId } = useMemo(() => {
    const used = new Set<string>();
    const take = (pool: Listing[], n: number) => {
      const out: Listing[] = [];
      for (const l of pool) {
        if (out.length >= n) break;
        if (!used.has(l.id)) { out.push(l); used.add(l.id); }
      }
      return out;
    };

    const restaurants = listings.filter(isRestaurant);
    const loved = take(restaurants, 4);

    // Round-robin the remaining categories so "all in one place" really mixes them.
    const byCategory = new Map<string, Listing[]>();
    for (const l of listings) {
      if (isRestaurant(l) || used.has(l.id)) continue;
      byCategory.set(l.category_id, [...(byCategory.get(l.category_id) ?? []), l]);
    }
    const mixed: Listing[] = [];
    const queues = [...byCategory.values()];
    while (queues.some((q) => q.length)) for (const q of queues) if (q.length) mixed.push(q.shift()!);
    const local = take(mixed, 8);

    const remaining = listings.filter((l) => !used.has(l.id));
    const meal = [...remaining.filter(isRestaurant), ...remaining.filter((l) => l.categories?.icon === "coffee")];

    return {
      restaurantsLoved: loved,
      topLocal: local,
      mealListings: meal,
      restaurantsCategoryId: restaurants[0]?.category_id,
    };
  }, [listings]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const l of listings) counts[l.category_id] = (counts[l.category_id] ?? 0) + 1;
    return counts;
  }, [listings]);

  const homeJsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Listoria",
      url: "/",
      potentialAction: {
        "@type": "SearchAction",
        target: "/search?q={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Listoria",
      url: "/",
      slogan: "Discover. Connect. List.",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO
        title="Listoria — Top-rated restaurants, stays & experiences"
        description="Discover hand-picked restaurants, beauty rooms, fitness studios, cafés and home services on Listoria — the directory of guest favorites."
        canonical="/"
        jsonLd={homeJsonLd}
      />
      <Navbar variant="overlay" />
      <HeroSection listingCount={listings.length || undefined} categoryCount={categories.length || undefined} />

      <main className="page-container">
        <div className="section pt-20 md:pt-28">
          <OffersStrip headingId="offers-heading" />
        </div>

        <section aria-labelledby="loved-heading" className="section">
          <SectionHeading
            id="loved-heading"
            eyebrow="Restaurants"
            title="Restaurants guests love"
            subtitle="The tables our community keeps coming back to."
            action={<ViewAllLink to={restaurantsCategoryId ? `/search?category=${restaurantsCategoryId}` : "/search"}>Discover more</ViewAllLink>}
          />
          <ListingsGrid listings={restaurantsLoved} isLoading={isLoading} />
        </section>

        <div id="categories" className="section scroll-mt-20">
          <CategoryGrid categories={categories} counts={categoryCounts} />
        </div>

        <section aria-labelledby="local-heading" className="section">
          <SectionHeading
            id="local-heading"
            eyebrow="Top rated"
            title="Discover top local spots"
            subtitle="From beauty to cafés, fitness, dining, and home services — all in one place."
            action={<ViewAllLink to="/search?sort=rating" />}
          />
          <ListingsGrid listings={topLocal} isLoading={isLoading} skeletonCount={8} />
        </section>

        <div className="section">
          <FindYourMeal listings={mealListings} isLoading={isLoading} />
        </div>

        <div className="section">
          <OffersStrip
            offers={SECONDARY_OFFERS}
            eyebrow="Members"
            title="More ways to save"
            subtitle="Member perks and fresh picks from the community."
            headingId="more-offers-heading"
          />
        </div>

        <div className="pb-24 pt-8 md:pb-32">
          <ListYourBusinessBand
            example={
              restaurantsLoved[0] && {
                title: restaurantsLoved[0].title,
                location: restaurantsLoved[0].location,
                image_url: restaurantsLoved[0].image_url,
                rating: Number(restaurantsLoved[0].rating),
                price_range: restaurantsLoved[0].price_range,
                category: restaurantsLoved[0].categories?.name,
              }
            }
          />
        </div>
      </main>

      <Footer />
      {/* One chat launcher only; see src/lib/assistant-config.ts to switch or roll back. */}
      {resolveAssistant(ASSISTANT_MODE, window.location.hostname, window.location.search) === "aiconnect"
        ? <ListoriaAiConnectChat />
        : <HomepageAssistant />}
    </div>
  );
};

export default Index;
