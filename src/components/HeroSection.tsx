import { Search, MapPin, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  locationFilter: string;
  onLocationChange: (location: string) => void;
}

const HeroSection = ({ searchQuery, onSearchChange, locationFilter, onLocationChange }: HeroSectionProps) => {
  return (
    <section className="text-white py-12 md:py-16" style={{ background: "linear-gradient(135deg, #e8b955 0%, #e8a84e 20%, #d4956a 40%, #c0917a 55%, #7ebfb5 75%, #5cc0c7 90%, #4abfcf 100%)" }}>
      <div className="container mx-auto px-4">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 opacity-0 animate-fade-in">
          Find your next experience
        </h1>
        <p className="text-white/80 text-sm md:text-base mb-8 opacity-0 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          Search top-rated services, places, and local businesses
        </p>

        {/* Multi-field search bar */}
        <div className="flex flex-col sm:flex-row gap-2 opacity-0 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="What are you looking for?"
              className="h-12 pl-10 bg-card text-foreground border-2 border-accent rounded-lg text-sm placeholder:text-muted-foreground focus-visible:ring-accent"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          <div className="relative flex-1 sm:max-w-[240px]">
            <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Location"
              className="h-12 pl-10 bg-card text-foreground border-0 rounded-lg text-sm placeholder:text-muted-foreground"
              value={locationFilter}
              onChange={(e) => onLocationChange(e.target.value)}
            />
          </div>
          <Button className="h-12 px-8 bg-accent text-accent-foreground hover:bg-accent/90 rounded-lg font-semibold text-sm">
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
