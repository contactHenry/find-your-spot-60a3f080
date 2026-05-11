import { useEffect, useState } from "react";
import { Search, MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import heroBg1 from "@/assets/hero-bg.jpg";
import heroBg2 from "@/assets/hero-bg-2.jpg";
import heroBg3 from "@/assets/hero-bg-3.jpg";
import heroBg4 from "@/assets/hero-bg-4.jpg";

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  locationFilter: string;
  onLocationChange: (location: string) => void;
}

const HERO_IMAGES = [heroBg1, heroBg2, heroBg3, heroBg4];

const HeroSection = ({ searchQuery, onSearchChange, locationFilter, onLocationChange }: HeroSectionProps) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setActiveIndex((i) => (i + 1) % HERO_IMAGES.length);
    }, 6000);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative text-primary-foreground pt-40 pb-20 isolate">
      {/* Rotating background images */}
      {HERO_IMAGES.map((img, i) => (
        <div
          key={i}
          className="absolute inset-0 bg-cover bg-center transition-opacity duration-[1500ms] ease-in-out"
          style={{
            backgroundImage: `url(${img})`,
            opacity: i === activeIndex ? 1 : 0,
          }}
          aria-hidden="true"
        />
      ))}
      {/* Dark overlay #000000 @ 40% */}
      <div className="absolute inset-0 bg-black/40" aria-hidden="true" />

      <div className="container mx-auto px-4 relative z-10">
        <p className="text-xs md:text-sm uppercase tracking-[0.35em] text-accent mb-5 opacity-0 animate-fade-in">Discover. Connect. List.</p>
        <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl font-medium mb-5 leading-[1.05] tracking-tight max-w-4xl opacity-0 animate-fade-in">
          List better. <em className="text-accent not-italic font-normal italic">Live better.</em>
        </h1>
        <p className="text-primary-foreground/80 text-base md:text-lg max-w-xl font-light opacity-0 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          A curated guide to the places, tables and experiences worth knowing — handpicked by editors, loved by locals.
        </p>
      </div>

      {/* Search bar straddling the hero/body edge */}
      <div className="container mx-auto px-4 absolute left-0 right-0 bottom-0 z-30" style={{ transform: "translateY(50%)" }}>
        <div
          className="flex items-stretch bg-card rounded-lg overflow-hidden shadow-xl opacity-0 animate-fade-in border-[3px] border-accent"
          style={{ animationDelay: "0.2s" }}
        >
          <div className="relative flex-[3]">
            <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="what are you looking for?"
              className="h-16 pl-14 pr-4 bg-card text-foreground border-0 border-r border-border rounded-none text-base placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          <div className="relative flex-[1.2]">
            <MapPin className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Location"
              className="h-16 pl-14 pr-4 bg-card text-foreground border-0 rounded-none text-base placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0"
              value={locationFilter}
              onChange={(e) => onLocationChange(e.target.value)}
            />
          </div>
          <Button className="h-16 px-10 bg-primary text-primary-foreground hover:bg-primary/90 rounded-none font-bold text-base min-w-[130px]">
            Search
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
