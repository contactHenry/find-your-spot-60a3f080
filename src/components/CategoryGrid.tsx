import { Utensils, Coffee, Dumbbell, Wrench, Sparkles } from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  utensils: <Utensils className="h-6 w-6" />,
  coffee: <Coffee className="h-6 w-6" />,
  dumbbell: <Dumbbell className="h-6 w-6" />,
  wrench: <Wrench className="h-6 w-6" />,
  sparkles: <Sparkles className="h-6 w-6" />,
};

interface CategoryGridProps {
  categories: { id: string; name: string; icon: string }[];
  selectedCategory: string | null;
  onSelectCategory: (id: string | null) => void;
}

const CategoryGrid = ({ categories, selectedCategory, onSelectCategory }: CategoryGridProps) => {
  return (
    <section className="container mx-auto px-4 py-12">
      <h2 className="text-2xl md:text-3xl font-serif mb-6">Browse by Category</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {categories.map((cat, i) => (
          <button
            key={cat.id}
            onClick={() => onSelectCategory(selectedCategory === cat.id ? null : cat.id)}
            className={`flex flex-col items-center gap-2 rounded-xl p-5 transition-all duration-200 opacity-0 animate-fade-in ${
              selectedCategory === cat.id
                ? "bg-primary text-primary-foreground shadow-lg"
                : "bg-card hover:bg-accent border border-border hover:border-primary/20"
            }`}
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div className={selectedCategory === cat.id ? "text-primary-foreground" : "text-primary"}>
              {iconMap[cat.icon] || <Sparkles className="h-6 w-6" />}
            </div>
            <span className="text-sm font-medium">{cat.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
};

export default CategoryGrid;
