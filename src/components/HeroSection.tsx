import { Search, MapPin } from "lucide-react";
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
    <section className="relative bg-primary text-primary-foreground pb-10 pt-16">
      <div className="container mx-auto px-4">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold mb-1 opacity-0 animate-fade-in">
          Find your next experience
        </h1>
        <p className="text-primary-foreground/70 text-sm md:text-base mb-0 opacity-0 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          Search top-rated services, places, and local businesses
        </p>
      </div>

      {/* Search bar positioned to straddle the hero/body edge */}
      <div className="container mx-auto px-4 relative" style={{ transform: "translateY(50%)", marginTop: "-1px" }}>
        <div
          className="flex flex-col sm:flex-row items-stretch bg-accent rounded-lg p-1 gap-1 shadow-lg opacity-0 animate-fade-in mt-8"
          style={{ animationDelay: "0.2s" }}
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="What are you looking for?"
              className="h-12 pl-10 bg-card text-foreground border-0 rounded-md text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-accent"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          <div className="relative flex-1 sm:max-w-[260px]">
            <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Location"
              className="h-12 pl-10 bg-card text-foreground border-0 rounded-md text-sm placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-accent"
              value={locationFilter}
              onChange={(e) => onLocationChange(e.target.value)}
            />
          </div>
          <Button className="h-12 px-8 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md font-bold text-sm">
            Search
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
