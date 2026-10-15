import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { cn } from "@/lib/utils";

const categoryImages: Record<string, string> = {
  sparkles: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1200&h=800&fit=crop",
  coffee: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1200&h=800&fit=crop",
  dumbbell: "https://images.unsplash.com/photo-1549060279-7e168fcee0c2?w=800&h=800&fit=crop",
  wrench: "https://images.unsplash.com/photo-1504148455328-c376907d081c?w=800&h=800&fit=crop",
  utensils: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=800&fit=crop",
};

interface CategoryGridProps {
  categories: { id: string; name: string; icon: string }[];
  counts?: Record<string, number>;
}

const CategoryGrid = ({ categories, counts = {} }: CategoryGridProps) => (
  <section aria-labelledby="categories-heading">
    <SectionHeading
      id="categories-heading"
      eyebrow="Categories"
      title="Trending categories"
      subtitle="Explore our curated collections — from quiet cafés to trusted home pros."
    />
    {/* Bento layout: two wide tiles, then three square-ish tiles. */}
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-6">
      {categories.slice(0, 5).map((cat, i) => {
        const count = counts[cat.id];
        return (
          <Link
            key={cat.id}
            to={`/search?category=${cat.id}`}
            className={cn(
              "group relative isolate flex h-64 overflow-hidden rounded-3xl opacity-0 animate-fade-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 md:h-80",
              i < 2 ? "lg:col-span-3" : "lg:col-span-2",
              i === 4 && "sm:col-span-2 lg:col-span-2",
            )}
            style={{ animationDelay: `${i * 0.06}s` }}
          >
            <img
              src={categoryImages[cat.icon] || categoryImages.sparkles}
              alt=""
              className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="mt-auto flex w-full items-end justify-between gap-4 p-6 md:p-7">
              <div>
                <h3 className="font-display text-2xl font-semibold text-white md:text-[1.75rem]">{cat.name}</h3>
                {count !== undefined && <p className="mt-1 text-sm text-white/75">{count} {count === 1 ? "place" : "places"}</p>}
              </div>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-all group-hover:bg-white group-hover:text-primary">
                <ArrowUpRight className="h-5 w-5" />
              </span>
            </div>
          </Link>
        );
      })}
    </div>
  </section>
);

export default CategoryGrid;
