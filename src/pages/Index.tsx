import { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import SearchTabs, { type Vertical } from "@/components/SearchTabs";
import StaysSearch from "@/components/search/StaysSearch";
import FlightsSearch from "@/components/search/FlightsSearch";
import RestaurantsSearch from "@/components/search/RestaurantsSearch";
import { ShieldCheck, Tag, Sparkles, Globe } from "lucide-react";

const Index = () => {
  const [tab, setTab] = useState<Vertical>("stays");

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SEO
        title="Listoria — Book Stays, Flights & Restaurants"
        description="Listoria is a smarter way to book hotels, flights and restaurant reservations worldwide. List Better. Live Better."
      />

      {/* Hero with search */}
      <header className="relative bg-primary text-primary-foreground pb-16">
        <Navbar transparent />
        <div className="container mx-auto px-4 pt-24">
          <h1 className="font-serif text-4xl md:text-6xl font-bold leading-tight max-w-3xl">
            Book stays, flights & restaurants.
          </h1>
          <p className="mt-3 text-lg text-primary-foreground/80 max-w-2xl">
            One platform for everywhere you go and every table you take. List Better. Live Better.
          </p>

          <div className="mt-8">
            <SearchTabs active={tab} onChange={setTab} />
            <div className="mt-4">
              {tab === "stays" && <StaysSearch />}
              {tab === "flights" && <FlightsSearch />}
              {tab === "restaurants" && <RestaurantsSearch />}
            </div>
          </div>
        </div>
      </header>

      {/* Trust strip */}
      <section className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { icon: ShieldCheck, t: "Free cancellation", s: "On most stays" },
            { icon: Tag, t: "Best price guarantee", s: "We'll match it" },
            { icon: Sparkles, t: "24/7 support", s: "Real people, real fast" },
            { icon: Globe, t: "Worldwide inventory", s: "10+ cities, 50+ airports" },
          ].map(({ icon: Icon, t, s }) => (
            <div key={t} className="flex items-center gap-3">
              <Icon className="h-8 w-8 text-accent shrink-0" />
              <div>
                <div className="text-sm font-bold text-foreground">{t}</div>
                <div className="text-xs text-muted-foreground">{s}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Destinations */}
      <section className="container mx-auto px-4 py-12">
        <h2 className="font-serif text-3xl font-bold text-foreground">Trending destinations</h2>
        <p className="text-muted-foreground mt-1">Most-booked cities by Listoria travellers</p>
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { city: "Paris", img: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&q=70" },
            { city: "Tokyo", img: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=70" },
            { city: "New York", img: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800&q=70" },
            { city: "Barcelona", img: "https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800&q=70" },
            { city: "London", img: "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&q=70" },
            { city: "Dubai", img: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=70" },
            { city: "Rome", img: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=800&q=70" },
            { city: "Sydney", img: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=800&q=70" },
          ].map((d) => (
            <a
              key={d.city}
              href={`/stays/search?destination=${encodeURIComponent(d.city)}`}
              className="group relative aspect-[4/3] overflow-hidden rounded-lg"
            >
              <img src={d.img} alt={d.city} className="absolute inset-0 w-full h-full object-cover transition group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <div className="font-serif text-xl font-bold text-primary-foreground">{d.city}</div>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Browse by vertical */}
      <section className="bg-secondary/40 py-12">
        <div className="container mx-auto px-4">
          <h2 className="font-serif text-3xl font-bold text-foreground">Plan your next trip</h2>
          <div className="mt-6 grid md:grid-cols-3 gap-5">
            {[
              { tag: "Stays", title: "Find a place to stay", desc: "Hotels, boutique inns, and city apartments", img: "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=900&q=70", href: "/stays/search" },
              { tag: "Flights", title: "Fly anywhere", desc: "Compare 50+ routes across 10 hub airports", img: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=900&q=70", href: "/flights/search" },
              { tag: "Restaurants", title: "Reserve a table", desc: "Tonight's best tables in 10 cities", img: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=900&q=70", href: "/restaurants/search" },
            ].map((c) => (
              <a key={c.tag} href={c.href} className="group relative aspect-[4/3] overflow-hidden rounded-lg block">
                <img src={c.img} alt={c.title} className="absolute inset-0 w-full h-full object-cover transition group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/50 to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 text-primary-foreground">
                  <div className="text-xs uppercase tracking-wide opacity-80">{c.tag}</div>
                  <div className="font-serif text-2xl font-bold mt-1">{c.title}</div>
                  <div className="text-sm opacity-90 mt-1">{c.desc}</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
