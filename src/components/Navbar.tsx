import { Heart, Menu, LogOut, Home, LayoutGrid, MapPin, Star, Building2, ChevronDown, UserRound, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import { useScrolled } from "@/hooks/use-scrolled";
import { cn } from "@/lib/utils";
import logo from "@/assets/listoria-logo.png";
import flagUs from "@/assets/flag-us.svg";

type TabId = "home" | "categories" | "top-rated" | "location";

const NAV_TABS: { id: TabId; label: string; icon: typeof Home; to: string }[] = [
  { id: "home", label: "Home", icon: Home, to: "/" },
  { id: "categories", label: "Categories", icon: LayoutGrid, to: "/#categories" },
  { id: "top-rated", label: "Top Rated", icon: Star, to: "/search?sort=rating" },
  { id: "location", label: "Location", icon: MapPin, to: "/search?view=map" },
];

const useActiveTab = (): TabId | null => {
  const { pathname, hash, search } = useLocation();
  if (pathname === "/") return hash === "#categories" ? "categories" : "home";
  if (pathname === "/search") {
    const params = new URLSearchParams(search);
    if (params.get("view") === "map") return "location";
    if (params.get("sort") === "rating") return "top-rated";
  }
  return null;
};

interface NavbarProps {
  /** "overlay" floats transparently over the home hero until the page scrolls. */
  variant?: "overlay" | "solid";
}

const Navbar = ({ variant = "solid" }: NavbarProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, loading, signOut, displayName, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = useActiveTab();
  const scrolled = useScrolled();
  const transparent = variant === "overlay" && !scrolled;

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  // Same-page anchors scroll smoothly instead of jumping.
  const handleTabClick = (e: React.MouseEvent, to: string) => {
    setMobileOpen(false);
    if (location.pathname !== "/" || !(to === "/" || to.startsWith("/#"))) return;
    e.preventDefault();
    navigate(to, { replace: true, preventScrollReset: true });
    if (to === "/") window.scrollTo({ top: 0, behavior: "smooth" });
    else document.querySelector(to.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const authRedirect = location.pathname === "/auth" ? "" : `&redirect=${encodeURIComponent(location.pathname + location.search)}`;
  const initial = displayName.charAt(0) || "?";

  return (
    <header
      className={cn(
        "inset-x-0 top-0 z-50 text-primary-foreground transition-[background-color,box-shadow,backdrop-filter] duration-300",
        variant === "overlay" ? "fixed" : "sticky",
        transparent ? "bg-transparent" : "bg-primary/95 shadow-[0_1px_0_hsl(0_0%_100%/0.08)] backdrop-blur-xl",
      )}
    >
      <div className="page-container flex h-20 items-center justify-between gap-6">
        <Link to="/" className="flex shrink-0 items-center" aria-label="Listoria home">
          <img src={logo} alt="Listoria" className="h-9 w-auto md:h-10" width={141} height={40} />
        </Link>

        {/* Primary tabs */}
        <nav aria-label="Primary" className="hidden items-center gap-1 rounded-xl border border-white/10 bg-white/[0.06] p-1 backdrop-blur lg:flex">
          {NAV_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <Link
                key={tab.id}
                to={tab.to}
                onClick={(e) => handleTabClick(e, tab.to)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-medium transition-all",
                  active ? "bg-white text-primary shadow-soft" : "text-white/80 hover:bg-white/10 hover:text-white",
                )}
              >
                <tab.icon className="h-4 w-4" strokeWidth={2} />
                {tab.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <span className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/80 xl:flex" title="Browsing listings in the United States">
            <img src={flagUs} alt="" className="h-5 w-5 rounded-full object-cover" width={20} height={20} />
            USA
          </span>
          <Link to="/list-your-property" className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white">
            List your property
          </Link>

          {loading ? (
            <span className="h-10 w-28 animate-pulse rounded-xl bg-white/10" aria-hidden="true" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                className="flex items-center gap-2 rounded-xl border border-white/20 py-1 pl-1 pr-3 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label="Account menu"
              >
                <Avatar className="h-8 w-8 rounded-lg">
                  <AvatarFallback className="rounded-lg bg-white text-sm font-semibold uppercase text-primary">{initial}</AvatarFallback>
                </Avatar>
                <ChevronDown className="h-4 w-4 text-white/70" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={10} className="w-60 rounded-2xl p-2">
                <DropdownMenuLabel className="px-3 py-2">
                  <span className="block truncate font-semibold text-foreground">{displayName}</span>
                  <span className="block truncate text-xs font-normal text-muted-foreground">{user.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="rounded-lg px-3 py-2.5" onSelect={() => navigate("/account")}>
                  <UserRound className="mr-2.5 h-4 w-4" /> Account
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-lg px-3 py-2.5" onSelect={() => navigate("/favorites")}>
                  <Heart className="mr-2.5 h-4 w-4" /> Favorites
                </DropdownMenuItem>
                <DropdownMenuItem className="rounded-lg px-3 py-2.5" onSelect={() => navigate("/list-your-property")}>
                  <Building2 className="mr-2.5 h-4 w-4" /> Your listings
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem className="rounded-lg px-3 py-2.5" onSelect={() => navigate("/admin")}>
                    <ShieldCheck className="mr-2.5 h-4 w-4" /> Admin
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem className="rounded-lg px-3 py-2.5" onSelect={handleSignOut}>
                  <LogOut className="mr-2.5 h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <>
              <Link
                to={`/auth?mode=signin${authRedirect}`}
                className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-white/90 transition-colors hover:bg-white/10 hover:text-white"
              >
                Sign in
              </Link>
              <Link
                to={`/auth?mode=register${authRedirect}`}
                className="inline-flex h-10 items-center rounded-xl bg-white px-4 text-sm font-semibold text-primary transition-colors hover:bg-white/90"
              >
                Register
              </Link>
            </>
          )}
        </div>

        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <button
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 text-white transition-colors hover:bg-white/10 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="right" className="flex w-[88vw] max-w-sm flex-col border-white/10 bg-primary p-6 text-primary-foreground">
            <SheetHeader>
              <SheetTitle className="text-left font-display text-2xl text-primary-foreground">Menu</SheetTitle>
            </SheetHeader>
            <nav aria-label="Mobile" className="mt-8 flex flex-col gap-1">
              {NAV_TABS.map((tab) => (
                <Link
                  key={tab.id}
                  to={tab.to}
                  onClick={(e) => handleTabClick(e, tab.to)}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-4 py-3.5 text-base font-medium",
                    activeTab === tab.id ? "bg-white text-primary" : "text-white/85 hover:bg-white/10",
                  )}
                >
                  <tab.icon className="h-5 w-5" /> {tab.label}
                </Link>
              ))}
              <div className="my-4 h-px bg-white/10" />
              {user && (
                <Link to="/account" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-white/85 hover:bg-white/10">
                  <UserRound className="h-5 w-5" /> Account
                </Link>
              )}
              {isAdmin && (
                <Link to="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-white/85 hover:bg-white/10">
                  <ShieldCheck className="h-5 w-5" /> Admin
                </Link>
              )}
              <Link to="/favorites" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-white/85 hover:bg-white/10">
                <Heart className="h-5 w-5" /> Favorites
              </Link>
              <Link to="/list-your-property" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-xl px-4 py-3.5 text-white/85 hover:bg-white/10">
                <Building2 className="h-5 w-5" /> List your property
              </Link>
            </nav>
            <div className="mt-auto flex gap-3 pt-8">
              {user ? (
                <button onClick={handleSignOut} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-white/25 font-semibold">
                  <LogOut className="h-4 w-4" /> Sign out
                </button>
              ) : (
                <>
                  <Link to={`/auth?mode=signin${authRedirect}`} onClick={() => setMobileOpen(false)} className="flex h-12 flex-1 items-center justify-center rounded-xl border border-white/25 font-semibold">
                    Sign in
                  </Link>
                  <Link to={`/auth?mode=register${authRedirect}`} onClick={() => setMobileOpen(false)} className="flex h-12 flex-1 items-center justify-center rounded-xl bg-white font-semibold text-primary">
                    Register
                  </Link>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
};

export default Navbar;
