import { Heart, Menu, X, LogOut, Home, Grid3X3, MapPin, Star } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";

const navTabs = [
  { label: "Home", icon: Home, to: "/" },
  { label: "Categories", icon: Grid3X3, to: "/#categories" },
  { label: "Top Rated", icon: Star, to: "/#listings" },
  { label: "Locations", icon: MapPin, to: "/#listings" },
];

const HERO_GRADIENT = "linear-gradient(135deg, #e8b955 0%, #e8a84e 20%, #d4956a 40%, #c0917a 55%, #7ebfb5 75%, #5cc0c7 90%, #4abfcf 100%)";

const Navbar = ({ transparent = false }: { transparent?: boolean }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-50 text-white" style={{ background: transparent ? "transparent" : HERO_GRADIENT }}>
      <div className="container mx-auto flex h-16 items-center justify-between gap-4 px-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <span className="text-xl font-bold tracking-tight">Discover</span>
        </Link>

        {/* Nav tabs - desktop */}
        <div className="hidden md:flex items-center gap-1">
          {navTabs.map((tab) => (
            <Link
              key={tab.label}
              to={tab.to}
              className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm font-medium text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10 transition-colors"
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </Link>
          ))}
        </div>

        {/* Right actions */}
        <div className="hidden md:flex items-center gap-2">
          <Link to="/favorites">
            <Button variant="ghost" size="sm" className="rounded-full gap-1.5 text-sm text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10">
              <Heart className="h-4 w-4" /> Favorites
            </Button>
          </Link>
          {user ? (
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8 cursor-pointer border-2 border-primary-foreground/30">
                <AvatarFallback className="bg-primary-foreground/20 text-primary-foreground text-xs font-semibold">
                  {user.email?.charAt(0)?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="sm" onClick={handleSignOut} className="rounded-full text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Link to="/auth">
              <Button size="sm" className="rounded-full px-5 text-sm font-semibold bg-primary-foreground text-primary hover:bg-primary-foreground/90">
                Sign In
              </Button>
            </Link>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="md:hidden rounded-full text-primary-foreground hover:bg-primary-foreground/10"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {mobileMenuOpen && (
        <div className="bg-primary border-t border-primary-foreground/10 p-4 md:hidden space-y-3 animate-fade-in">
          <div className="flex flex-wrap gap-2">
            {navTabs.map((tab) => (
              <Link
                key={tab.label}
                to={tab.to}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-full text-sm text-primary-foreground/80 hover:bg-primary-foreground/10"
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </Link>
            ))}
          </div>
          <div className="flex gap-2 pt-2">
            <Link to="/favorites" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
              <Button variant="outline" size="sm" className="w-full rounded-full border-primary-foreground/30 text-primary-foreground bg-transparent hover:bg-primary-foreground/10">
                <Heart className="h-4 w-4 mr-1.5" /> Favorites
              </Button>
            </Link>
            {user ? (
              <Button variant="outline" size="sm" className="flex-1 rounded-full border-primary-foreground/30 text-primary-foreground bg-transparent hover:bg-primary-foreground/10" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-1.5" /> Sign Out
              </Button>
            ) : (
              <Link to="/auth" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                <Button size="sm" className="w-full rounded-full bg-primary-foreground text-primary hover:bg-primary-foreground/90">Sign In</Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
