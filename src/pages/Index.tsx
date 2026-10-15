import { useEffect, useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/Navbar";
import SEO from "@/components/SEO";
import HeroSection from "@/components/HeroSection";
import OffersStrip, { type Offer } from "@/components/OffersStrip";
import CategoryGrid from "@/components/CategoryGrid";
import ListingsGrid from "@/components/ListingsGrid";
import FindYourMeal from "@/components/FindYourMeal";
import SectionHeading from "@/components/SectionHeading";
import Footer from "@/components/Footer";
import { fetchListings, fetchCategories, type Listing } from "@/lib/supabase-queries";
import memberDinner from "@/assets/hero-bg-2.jpg";
import terraceDinner from "@/assets/hero-bg-3.jpg";

const SECONDARY_OFFERS: Offer[] = [
  {
    badge: "Members",
    tone: "save",
    title: "Sign in, save more.",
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
  const { hash } = useLocation();

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  const { data: listings = [], isLoading } = useQuery({
    queryKey: ["listings", "home"],
    queryFn: () => fetchListings({ sort: "rating" }),
  });

  // Arriving from another page via /#categories: scroll once the section exists.
  useEffect(() => {
    if (!hash) return;
    const id = requestAnimationFrame(() => document.querySelector(hash)?.scrollIntoView({ block: "start" }));
    return () => cancelAnimationFrame(id);
  }, [hash, categories.length]);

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
      <div className="relative">
        <Navbar variant="overlay" />
        <HeroSection />
      </div>

      <main className="container mx-auto flex flex-col gap-16 px-4 pb-20 pt-[140px] md:gap-10 md:pb-[210px] md:pt-[100px]">
        <OffersStrip headingId="offers-heading" />

        <section aria-labelledby="loved-heading">
          <SectionHeading
            id="loved-heading"
            title="Restaurants guests love"
            action={
              <Link
                to={restaurantsCategoryId ? `/search?category=${restaurantsCategoryId}` : "/search"}
                className="text-lg text-link underline underline-offset-4 hover:no-underline md:text-2xl"
              >
                Discover more
              </Link>
            }
          />
          <ListingsGrid listings={restaurantsLoved} isLoading={isLoading} />
        </section>

        <div id="categories" className="scroll-mt-6">
          <CategoryGrid categories={categories} />
        </div>

        <section aria-labelledby="local-heading">
          <SectionHeading
            id="local-heading"
            title="Discover Top Local Spots"
            subtitle="From beauty to cafés, fitness, dining, and home services, all in one place"
          />
          <ListingsGrid listings={topLocal} isLoading={isLoading} skeletonCount={8} />
        </section>

        <div>
          <FindYourMeal listings={mealListings} isLoading={isLoading} />
        </div>

        <div>
          <OffersStrip offers={SECONDARY_OFFERS} title="More ways to save" subtitle="Member perks and fresh picks from the community" headingId="more-offers-heading" />
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Index;
