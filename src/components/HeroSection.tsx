import { Search, MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import heroBg from "@/assets/hero-bg.jpg";

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  locationFilter: string;
  onLocationChange: (location: string) => void;
}

const HeroSection = ({ searchQuery, onSearchChange, locationFilter, onLocationChange }: HeroSectionProps) => {
  return (
    <section
      className="relative bg-primary text-primary-foreground pt-40 pb-20 bg-cover bg-center"
      style={{ backgroundImage: `linear-gradient(hsl(var(--primary) / 0.75), hsl(var(--primary) / 0.85)), url(${heroBg})` }}
    >
      <div className="container mx-auto px-4 relative z-10">
        <h1 className="text-4xl sm:text-5xl md:text-[3.25rem] font-extrabold mb-4 leading-tight opacity-0 animate-fade-in">
          Find your next experience
        </h1>
        <p className="text-primary-foreground/70 text-base md:text-lg opacity-0 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          Search top-rated services, places, and local businesses
        </p>
      </div>

      {/* Search bar straddling the hero/body edge */}
      <div className="container mx-auto px-4 absolute left-0 right-0 bottom-0" style={{ transform: "translateY(50%)" }}>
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
