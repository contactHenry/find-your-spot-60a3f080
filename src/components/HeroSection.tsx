import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface HeroSectionProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const HeroSection = ({ searchQuery, onSearchChange }: HeroSectionProps) => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-accent via-background to-secondary py-20 md:py-28">
      <div className="absolute inset-0 opacity-30" style={{
        backgroundImage: "radial-gradient(circle at 20% 50%, hsl(25 90% 48% / 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 20%, hsl(40 60% 50% / 0.08) 0%, transparent 40%)"
      }} />
      <div className="container relative mx-auto px-4 text-center">
        <h1 className="text-4xl md:text-6xl font-serif tracking-tight mb-4 animate-fade-in">
          Discover the Best
          <span className="block text-primary">Local Businesses</span>
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 opacity-0 animate-fade-in" style={{ animationDelay: "0.15s" }}>
          Find top-rated restaurants, services, and experiences in your area. Trusted reviews from real people.
        </p>
        <div className="relative max-w-lg mx-auto opacity-0 animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Try 'best coffee in Brooklyn'..."
            className="h-14 pl-12 text-base rounded-xl bg-card shadow-lg border-0 ring-1 ring-border focus-visible:ring-2 focus-visible:ring-primary"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
