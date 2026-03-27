import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const HeroSection = ({ searchQuery, onSearchChange }: HeroSectionProps) => {
  return (
    <section className="relative overflow-hidden bg-secondary/40 py-24 md:py-32">
      {/* Subtle decorative circles */}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-accent/5 blur-3xl" />
      <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-secondary blur-3xl" />

      <div className="container relative mx-auto px-4 text-center">
        <p className="text-sm font-medium tracking-widest uppercase text-muted-foreground mb-4 opacity-0 animate-fade-in">
          Find what you're looking for
        </p>
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-serif tracking-tight mb-5 opacity-0 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          Discover the Best
          <span className="block mt-1 italic text-accent">Local Experiences</span>
        </h1>
        <p className="text-base md:text-lg text-muted-foreground max-w-md mx-auto mb-10 opacity-0 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          Trusted reviews from real people. Find top-rated services near you.
        </p>
        <div className="relative max-w-xl mx-auto opacity-0 animate-fade-in" style={{ animationDelay: "0.35s" }}>
          <Search className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search services, places, or experiences..."
            className="h-14 pl-13 text-base rounded-full bg-card shadow-elevated border-0 ring-1 ring-border/60 focus-visible:ring-2 focus-visible:ring-foreground/20 pl-14"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
