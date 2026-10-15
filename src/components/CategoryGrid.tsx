import { Link } from "react-router-dom";
import SectionHeading from "@/components/SectionHeading";
import { cn } from "@/lib/utils";

const categoryImages: Record<string, string> = {
  sparkles: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1200&h=640&fit=crop",
  coffee: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1200&h=640&fit=crop",
  dumbbell: "https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=800&h=640&fit=crop",
  wrench: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&h=640&fit=crop",
  utensils: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=640&fit=crop",
};

interface CategoryGridProps {
  categories: { id: string; name: string; icon: string }[];
}

const CategoryGrid = ({ categories }: CategoryGridProps) => {
  const renderCard = (cat: { id: string; name: string; icon: string }, i: number) => (
    <Link
      key={cat.id}
      to={`/search?category=${cat.id}&view=map`}
      className={cn(
        "group relative block h-[220px] overflow-hidden rounded-lg opacity-0 animate-fade-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:h-[319px]",
      )}
      style={{ animationDelay: `${i * 0.06}s` }}
    >
      <img
        src={categoryImages[cat.icon] || categoryImages.sparkles}
        alt=""
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        loading="lazy"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
      <span className="absolute bottom-6 left-6 text-xl text-white md:bottom-7 md:left-7 md:text-2xl">{cat.name}</span>
    </Link>
  );

  return (
    <section aria-labelledby="categories-heading">
      <SectionHeading id="categories-heading" title="Trending Categories" subtitle="Explore our curated collections" />
      <div className="mb-[22px] grid grid-cols-1 gap-[22px] sm:grid-cols-2">
        {categories.slice(0, 2).map((cat, i) => renderCard(cat, i))}
      </div>
      <div className="grid grid-cols-1 gap-[22px] sm:grid-cols-3">
        {categories.slice(2, 5).map((cat, i) => renderCard(cat, i + 2))}
      </div>
    </section>
  );
};

export default CategoryGrid;
