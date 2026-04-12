const categoryImages: Record<string, string> = {
  sparkles: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&h=500&fit=crop",
  coffee: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=800&h=500&fit=crop",
  dumbbell: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&h=500&fit=crop",
  wrench: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=800&h=500&fit=crop",
  utensils: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=500&fit=crop",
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
      <div className={tall ? "aspect-[4/3]" : "aspect-[4/3]"}>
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
