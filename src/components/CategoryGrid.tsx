const categoryImages: Record<string, string> = {
  sparkles: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&h=500&fit=crop",
  coffee: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=800&h=500&fit=crop",
  dumbbell: "https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=800&h=500&fit=crop",
  wrench: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&h=500&fit=crop",
  utensils: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=500&fit=crop",
};

interface CategoryGridProps {
  categories: { id: string; name: string; icon: string }[];
  selectedCategory: string | null;
  onSelectCategory: (id: string | null) => void;
}

const CategoryGrid = ({ categories, selectedCategory, onSelectCategory }: CategoryGridProps) => {
  const topRow = categories.slice(0, 2);
  const bottomRow = categories.slice(2, 5);

  const renderCard = (cat: { id: string; name: string; icon: string }, i: number, tall = false) => (
    <button
      key={cat.id}
      onClick={() => onSelectCategory(selectedCategory === cat.id ? null : cat.id)}
      className={`group relative rounded-xl overflow-hidden opacity-0 animate-fade-in ${
        selectedCategory === cat.id
          ? "ring-2 ring-primary"
          : ""
      }`}
      style={{ animationDelay: `${i * 0.06}s` }}
    >
      <div className="h-[280px]">
        <img
          src={categoryImages[cat.icon] || categoryImages.sparkles}
          alt={cat.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </div>
      {/* Gradient overlay + label */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      <span className="absolute bottom-4 left-4 text-white font-bold text-lg drop-shadow-md">
        {cat.name}
      </span>
    </button>
  );

  return (
    <section id="categories" className="bg-background">
      <div className="container mx-auto px-4 py-8">
        <h2 className="text-2xl md:text-3xl font-extrabold mb-1">Trending Categories</h2>
        <p className="text-sm text-primary mb-6">Explore our curated collections</p>

        {/* Top row: 2 equal cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          {topRow.map((cat, i) => renderCard(cat, i, true))}
        </div>

        {/* Bottom row: 3 equal cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {bottomRow.map((cat, i) => renderCard(cat, i + 2))}
        </div>
      </div>
    </section>
  );
};

export default CategoryGrid;
