import { Menu, X, LogOut, BookOpen } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import logo from "@/assets/listoria-logo.png";

const Navbar = ({ transparent = false }: { transparent?: boolean }) => {
  const [open, setOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <nav className={`${transparent ? "absolute top-0 left-0 right-0 bg-transparent" : "bg-primary"} z-50 text-primary-foreground`}>
      <div className="container mx-auto flex h-14 items-center justify-between gap-4 px-4">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <img src={logo} alt="Listoria" className="h-9 w-auto" />
        </Link>
        <div className="hidden md:flex items-center gap-4 text-sm">
          <Link to="/stays/search" className="hover:underline">Stays</Link>
          <Link to="/flights/search" className="hover:underline">Flights</Link>
          <Link to="/restaurants/search" className="hover:underline">Restaurants</Link>
          {user && (
            <Link to="/bookings" className="hover:underline flex items-center gap-1">
              <BookOpen className="h-4 w-4" /> My trips
            </Link>
          )}
        </div>
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2">
              <Avatar className="h-8 w-8 border-2 border-primary-foreground/30">
                <AvatarFallback className="bg-primary-foreground/20 text-primary-foreground text-xs font-semibold">
                  {user.email?.charAt(0)?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-primary-foreground hover:bg-primary-foreground/10">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <>
              <Link to="/auth">
                <Button size="sm" className="rounded px-5 text-sm font-semibold border border-primary-foreground/50 bg-transparent text-primary-foreground hover:bg-primary-foreground/10">
                  Register
                </Button>
              </Link>
              <Link to="/auth">
                <Button size="sm" className="rounded px-5 text-sm font-semibold bg-primary-foreground text-primary hover:bg-primary-foreground/90">
                  Sign in
                </Button>
              </Link>
            </>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden text-primary-foreground hover:bg-primary-foreground/10"
          onClick={() => setOpen(!open)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>
      {open && (
        <div className="bg-primary border-t border-primary-foreground/10 p-4 md:hidden space-y-2">
          <Link to="/stays/search" className="block py-2" onClick={() => setOpen(false)}>Stays</Link>
          <Link to="/flights/search" className="block py-2" onClick={() => setOpen(false)}>Flights</Link>
          <Link to="/restaurants/search" className="block py-2" onClick={() => setOpen(false)}>Restaurants</Link>
          {user ? (
            <>
              <Link to="/bookings" className="block py-2" onClick={() => setOpen(false)}>My trips</Link>
              <Button onClick={handleSignOut} size="sm" className="w-full">Sign out</Button>
            </>
          ) : (
            <Link to="/auth" onClick={() => setOpen(false)}>
              <Button size="sm" className="w-full bg-primary-foreground text-primary">Sign in</Button>
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
