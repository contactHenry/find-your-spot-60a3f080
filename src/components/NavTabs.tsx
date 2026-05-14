import { Home, Grid3X3, MapPin, Star } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const navTabs = [
  { label: "Home", icon: Home, hash: "" },
  { label: "Categories", icon: Grid3X3, hash: "#categories" },
  { label: "Top Rated", icon: Star, hash: "#top-rated" },
  { label: "Location", icon: MapPin, hash: "#location" },
];

interface NavTabsProps {
  variant?: "light" | "dark";
  className?: string;
}

const NavTabs = ({ variant = "dark", className = "" }: NavTabsProps) => {
  const location = useLocation();

  const isActive = (hash: string) => {
    if (!hash) return location.pathname === "/" && !location.hash;
    return location.hash === hash;
  };

  const handleClick = (e: React.MouseEvent, hash: string) => {
    if (location.pathname !== "/") return;
    e.preventDefault();
    if (!hash) {
      window.history.replaceState(null, "", "/");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = document.querySelector(hash);
    if (el) {
      window.history.replaceState(null, "", hash);
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const base =
    variant === "light"
      ? {
          active: "border border-foreground/40 text-foreground bg-foreground/5",
          inactive: "text-muted-foreground hover:text-foreground hover:bg-foreground/5",
        }
      : {
          active: "border border-primary-foreground/50 text-primary-foreground bg-primary-foreground/10",
          inactive: "text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/5",
        };

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {navTabs.map((tab) => {
        const active = isActive(tab.hash);
        return (
          <Link
            key={tab.label}
            to={`/${tab.hash}`}
            onClick={(e) => handleClick(e, tab.hash)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              active ? base.active : base.inactive
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
};

export default NavTabs;
