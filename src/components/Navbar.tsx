import { Heart, Menu, X, LogOut, Home, Grid3X3, MapPin, Star } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import logo from "@/assets/listoria-logo.png";

const navTabs = [
  { label: "Home", icon: Home, to: "/", hash: "" },
  { label: "Categories", icon: Grid3X3, to: "/", hash: "#categories" },
  { label: "Top Rated", icon: Star, to: "/", hash: "#top-rated" },
  { label: "Location", icon: MapPin, to: "/", hash: "#location" },
];

const Navbar = ({ transparent = false }: { transparent?: boolean }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const isActive = (hash: string) => {
    if (!hash) return location.pathname === "/" && !location.hash;
    return location.hash === hash;
  };

  const handleTabClick = (e: React.MouseEvent, hash: string) => {
    if (location.pathname !== "/") return; // let router handle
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

  return (
    <nav className="absolute top-0 left-0 right-0 z-50 bg-transparent text-primary-foreground">
      {/* Top row: Logo + Right actions */}
      <div className="container mx-auto flex h-14 items-center justify-between gap-4 px-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <img src={logo} alt="Listoria" className="h-9 w-auto" />
        </Link>

        <div className="hidden md:flex items-center gap-3">
          <span className="text-sm text-primary-foreground/80 cursor-pointer hover:text-primary-foreground">List your property</span>
          {user ? (
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8 cursor-pointer border-2 border-primary-foreground/30">
                <AvatarFallback className="bg-primary-foreground/20 text-primary-foreground text-xs font-semibold">
                  {user.email?.charAt(0)?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="sm" onClick={handleSignOut} className="rounded-full text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/10">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <>
              <Link to="/auth">
                <Button size="sm" className="rounded-full px-6 text-sm font-semibold border border-primary-foreground/50 bg-primary text-primary-foreground hover:bg-primary-foreground/10">
                  Register
                </Button>
              </Link>
              <Link to="/auth">
                <Button size="sm" className="rounded-full px-6 text-sm font-semibold bg-primary-foreground text-primary hover:bg-primary-foreground/90">
                  Sign In
                </Button>
              </Link>
            </>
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

      {/* Second row: Nav tabs aligned left */}
      <div className="hidden md:block container mx-auto px-4 pb-3">
        <div className="flex items-center gap-1">
          {navTabs.map((tab) => {
            const active = isActive(tab.hash);
            return (
              <Link
                key={tab.label}
                to={`${tab.to}${tab.hash}`}
                onClick={(e) => handleTabClick(e, tab.hash)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  active
                    ? "border border-primary-foreground/50 text-primary-foreground bg-primary-foreground/10"
                    : "text-primary-foreground/70 hover:text-primary-foreground hover:bg-primary-foreground/5"
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="bg-primary border-t border-primary-foreground/10 p-4 md:hidden space-y-3 animate-fade-in">
          <div className="flex flex-wrap gap-2">
            {navTabs.map((tab) => (
              <Link
                key={tab.label}
                to={`${tab.to}${tab.hash}`}
                onClick={(e) => { handleTabClick(e, tab.hash); setMobileMenuOpen(false); }}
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
