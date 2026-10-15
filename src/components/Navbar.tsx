import { Heart, Menu, LogOut, Home, LayoutGrid, MapPin, Star, Building2 } from "lucide-react";
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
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
  /** "overlay" sits on top of the home hero; "solid" is the navy bar used on inner pages. */
  variant?: "overlay" | "solid";
}

const Navbar = ({ variant = "solid" }: NavbarProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const activeTab = useActiveTab();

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

  return (
    <nav
      className={cn(
        "z-50 text-primary-foreground",
        variant === "overlay" ? "absolute inset-x-0 top-0 bg-transparent" : "relative bg-primary",
      )}
    >
      <div className="container mx-auto px-4 pt-6 md:pt-[31px]">
        {/* Top row: logo + account actions */}
        <div className="flex h-11 items-center justify-between gap-4">
          <Link to="/" className="flex shrink-0 items-center" aria-label="Listoria home">
            <img src={logo} alt="Listoria" className="h-10 w-auto md:h-[50px]" width={176} height={50} />
          </Link>

          <div className="hidden items-center gap-[26px] font-nav text-base md:flex">
            <div className="flex items-center gap-3.5">
              <span className="flex items-center gap-2" title="Browsing listings in the United States">
                <span>USA</span>
                <img src={flagUs} alt="" className="h-10 w-10 rounded-full object-cover" width={40} height={40} />
              </span>
              <Link to="/list-your-property" className="px-2.5 py-2.5 hover:underline underline-offset-4">
                List your property
              </Link>
            </div>

            {user ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/favorites"
                  className="flex h-11 items-center gap-2 rounded-full border border-white px-5 hover:bg-white/10"
                >
                  <Heart className="h-4 w-4" /> Favorites
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger className="rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" aria-label="Account menu">
                    <Avatar className="h-11 w-11 border-2 border-white/40">
                      <AvatarFallback className="bg-white text-primary font-semibold">
                        {user.email?.charAt(0)?.toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="truncate font-normal text-muted-foreground">{user.email}</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => navigate("/favorites")}>
                      <Heart className="mr-2 h-4 w-4" /> Favorites
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => navigate("/list-your-property")}>
                      <Building2 className="mr-2 h-4 w-4" /> List your property
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={handleSignOut}>
                      <LogOut className="mr-2 h-4 w-4" /> Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <div className="flex items-center gap-[26px]">
                <Link
                  to={`/auth?mode=register${authRedirect}`}
                  className="flex h-11 w-[106px] items-center justify-center rounded-full border border-white hover:bg-white/10"
                >
                  Register
                </Link>
                <Link
                  to={`/auth?mode=signin${authRedirect}`}
                  className="flex h-11 w-[106px] items-center justify-center rounded-full bg-white font-display text-black hover:bg-white/90"
                >
                  Sign In
                </Link>
              </div>
            )}
          </div>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full text-primary-foreground hover:bg-white/10 hover:text-primary-foreground md:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80 bg-primary text-primary-foreground border-white/10">
              <SheetHeader>
                <SheetTitle className="text-left text-primary-foreground">Menu</SheetTitle>
              </SheetHeader>
              <div className="mt-6 flex flex-col gap-1 font-nav">
                {NAV_TABS.map((tab) => (
                  <Link
                    key={tab.id}
                    to={tab.to}
                    onClick={(e) => handleTabClick(e, tab.to)}
                    className={cn(
                      "flex items-center gap-3 rounded-full px-4 py-3",
                      activeTab === tab.id ? "border border-white" : "hover:bg-white/10",
                    )}
                  >
                    <tab.icon className="h-5 w-5" /> {tab.label}
                  </Link>
                ))}
                <div className="my-3 h-px bg-white/15" />
                <Link to="/favorites" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-full px-4 py-3 hover:bg-white/10">
                  <Heart className="h-5 w-5" /> Favorites
                </Link>
                <Link to="/list-your-property" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 rounded-full px-4 py-3 hover:bg-white/10">
                  <Building2 className="h-5 w-5" /> List your property
                </Link>
                <div className="mt-4 flex gap-3">
                  {user ? (
                    <button onClick={handleSignOut} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full border border-white">
                      <LogOut className="h-4 w-4" /> Sign out
                    </button>
                  ) : (
                    <>
                      <Link to={`/auth?mode=register${authRedirect}`} onClick={() => setMobileOpen(false)} className="flex h-11 flex-1 items-center justify-center rounded-full border border-white">
                        Register
                      </Link>
                      <Link to={`/auth?mode=signin${authRedirect}`} onClick={() => setMobileOpen(false)} className="flex h-11 flex-1 items-center justify-center rounded-full bg-white text-black">
                        Sign In
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Tab row */}
        <div className="mt-6 hidden items-center gap-5 font-nav text-base md:mt-[43px] md:flex">
          {NAV_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <Link
                key={tab.id}
                to={tab.to}
                onClick={(e) => handleTabClick(e, tab.to)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-[54px] items-center justify-center gap-2.5 rounded-full border px-5 transition-colors",
                  active ? "border-white" : "border-transparent hover:border-white/40",
                )}
              >
                <tab.icon className="h-6 w-6" strokeWidth={1.5} />
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>
      {variant === "solid" && <div className="h-6 md:h-8" />}
    </nav>
  );
};

export default Navbar;
