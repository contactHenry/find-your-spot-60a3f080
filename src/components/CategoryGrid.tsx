import { Utensils, Coffee, Dumbbell, Wrench, Sparkles } from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  utensils: <Utensils className="h-5 w-5" />,
  coffee: <Coffee className="h-5 w-5" />,
  dumbbell: <Dumbbell className="h-5 w-5" />,
  wrench: <Wrench className="h-5 w-5" />,
  sparkles: <Sparkles className="h-5 w-5" />,
};

interface CategoryGridProps {
  categories: { id: string; name: string; icon: string }[];
  selectedCategory: string | null;
  onSelectCategory: (id: string | null) => void;
}

const CategoryGrid = ({ categories, selectedCategory, onSelectCategory }: CategoryGridProps) => {
  return (
    <section className="container mx-auto px-4 py-14">
      <h2 className="text-2xl md:text-3xl font-serif mb-2">Browse by Category</h2>
      <p className="text-muted-foreground text-sm mb-8">Explore our curated collections</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {categories.map((cat, i) => (
          <button
            key={cat.id}
            onClick={() => onSelectCategory(selectedCategory === cat.id ? null : cat.id)}
            className={`group flex flex-col items-center gap-3 rounded-2xl p-6 transition-all duration-300 opacity-0 animate-fade-in hover-lift ${
              selectedCategory === cat.id
                ? "bg-foreground text-background shadow-elevated"
                : "bg-card border border-border hover:border-foreground/10"
            }`}
            style={{ animationDelay: `${i * 0.06}s` }}
          >
            <div className={`transition-colors ${selectedCategory === cat.id ? "text-background" : "text-foreground"}`}>
              {iconMap[cat.icon] || <Sparkles className="h-5 w-5" />}
            </div>
            <span className="text-sm font-medium">{cat.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default CategoryGrid;
