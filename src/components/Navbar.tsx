import { Search, Heart, Menu, X, LogOut } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const Navbar = ({ searchQuery, onSearchChange }: NavbarProps) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-50 border-b bg-card/95 backdrop-blur-xl">
      <div className="container mx-auto flex h-[72px] items-center justify-between gap-6 px-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent">
            <span className="text-sm font-bold text-accent-foreground">D</span>
          </div>
          <span className="font-serif text-xl tracking-tight hidden sm:block">Discover</span>
        </Link>

        {/* Center search */}
        <div className="relative flex-1 max-w-xl hidden md:block">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search services, places, or experiences..."
            className="h-11 pl-11 rounded-full bg-secondary border-0 text-sm placeholder:text-muted-foreground/70 focus-visible:ring-1 focus-visible:ring-foreground/20"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {/* Right actions */}
        <div className="hidden md:flex items-center gap-1">
          <Link to="/favorites">
            <Button variant="ghost" size="sm" className="rounded-full gap-1.5 text-sm font-normal">
              <Heart className="h-4 w-4" /> Favorites
            </Button>
          </Link>
          {user ? (
            <div className="flex items-center gap-2 ml-1">
              <Avatar className="h-8 w-8 cursor-pointer">
                <AvatarFallback className="bg-secondary text-foreground text-xs font-medium">
                  {user.email?.charAt(0)?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="sm" onClick={handleSignOut} className="rounded-full text-sm font-normal">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <Link to="/auth">
              <Button size="sm" className="rounded-full px-5 text-sm font-medium">Sign In</Button>
            </Link>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="md:hidden rounded-full"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t bg-card p-4 md:hidden space-y-3 animate-fade-in">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search..."
              className="h-11 pl-11 rounded-full bg-secondary border-0"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Link to="/favorites" className="flex-1">
              <Button variant="outline" size="sm" className="w-full rounded-full">
                <Heart className="h-4 w-4 mr-1.5" /> Favorites
              </Button>
            </Link>
            {user ? (
              <Button variant="outline" size="sm" className="flex-1 rounded-full" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-1.5" /> Sign Out
              </Button>
            ) : (
              <Link to="/auth" className="flex-1">
                <Button size="sm" className="w-full rounded-full">Sign In</Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
