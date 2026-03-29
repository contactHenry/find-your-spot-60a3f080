import { Utensils, Coffee, Dumbbell, Wrench, Sparkles } from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  utensils: <Utensils className="h-6 w-6" />,
  coffee: <Coffee className="h-6 w-6" />,
  dumbbell: <Dumbbell className="h-6 w-6" />,
  wrench: <Wrench className="h-6 w-6" />,
  sparkles: <Sparkles className="h-6 w-6" />,
};

// Placeholder images for category types
const categoryImages: Record<string, string> = {
  utensils: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop",
  coffee: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=400&h=300&fit=crop",
  dumbbell: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=300&fit=crop",
  wrench: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=400&h=300&fit=crop",
  sparkles: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400&h=300&fit=crop",
};

interface CategoryGridProps {
  categories: { id: string; name: string; icon: string }[];
  selectedCategory: string | null;
  onSelectCategory: (id: string | null) => void;
}

const CategoryGrid = ({ categories, selectedCategory, onSelectCategory }: CategoryGridProps) => {
  return (
    <section id="categories" className="bg-background">
      <div className="container mx-auto px-4 py-10">
        <h3 className="text-lg font-bold mb-1">Browse by category</h3>
        <p className="text-sm text-muted-foreground mb-6">Explore our curated collections</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
          {categories.map((cat, i) => (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(selectedCategory === cat.id ? null : cat.id)}
              className={`group relative overflow-hidden rounded-lg transition-all duration-300 opacity-0 animate-fade-in ${
                selectedCategory === cat.id
                  ? "ring-2 ring-primary ring-offset-2"
                  : "hover:shadow-elevated"
              }`}
              style={{ animationDelay: `${i * 0.06}s` }}
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={categoryImages[cat.icon] || categoryImages.sparkles}
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <span className="text-sm font-bold text-white drop-shadow-sm">{cat.name}</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoryGrid;
