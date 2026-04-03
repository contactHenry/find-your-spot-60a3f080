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
    <section className="relative bg-primary text-primary-foreground pt-32 pb-24">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold mb-3 opacity-0 animate-fade-in">
          Find your next experience
        </h1>
        <p className="text-primary-foreground/70 text-base md:text-lg mb-0 opacity-0 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          Search top-rated services, places, and local businesses
        </p>
      </div>

      {/* Search bar straddling the hero/body edge */}
      <div className="container mx-auto px-4 absolute left-0 right-0 bottom-0" style={{ transform: "translateY(50%)" }}>
        <div
          className="flex flex-col sm:flex-row items-stretch bg-accent rounded-lg p-1.5 gap-1.5 shadow-lg opacity-0 animate-fade-in"
          style={{ animationDelay: "0.2s" }}
        >
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="what are you looking for?"
              className="h-14 pl-12 bg-card text-foreground border-0 rounded-md text-base placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-accent"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          <div className="relative flex-1 sm:max-w-[300px]">
            <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Location"
              className="h-14 pl-12 bg-card text-foreground border-0 rounded-md text-base placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-accent"
              value={locationFilter}
              onChange={(e) => onLocationChange(e.target.value)}
            />
          </div>
          <Button className="h-14 px-10 bg-primary text-primary-foreground hover:bg-primary/90 rounded-md font-bold text-base">
            Search
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
