import { Utensils, Facebook, Instagram, Twitter, Youtube, Globe, Mail, Phone, MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const columns = [
  {
    title: "Discover",
    links: ["Restaurants near me", "Top-rated dining", "New on Discover", "Trending cuisines", "Curated experiences", "Gift cards"],
  },
  {
    title: "For diners",
    links: ["Reservations", "Group bookings", "Private dining", "Dietary options", "Insider rewards", "Help center"],
  },
  {
    title: "For restaurants",
    links: ["List your restaurant", "Partner portal", "Marketing tools", "Reservation system", "Pricing", "Success stories"],
  },
  {
    title: "Company",
    links: ["About Discover", "Newsroom", "Careers", "Investor relations", "Sustainability", "Contact us"],
  },
  {
    title: "Legal",
    links: ["Privacy policy", "Terms of service", "Cookie settings", "Accessibility", "Modern slavery", "Trust & safety"],
  },
];

const cuisines = [
  "Nigerian", "Italian", "Japanese", "Chinese", "Mediterranean",
  "Indian", "Mexican", "Lebanese", "American", "French", "Thai", "Korean",
];

const cities = [
  "Lagos", "Abuja", "Port Harcourt", "Ibadan", "Kano",
  "Enugu", "Benin City", "Calabar", "Jos", "Uyo", "Kaduna", "Owerri",
];

const Footer = () => (
  <footer className="bg-primary text-primary-foreground mt-auto">
    {/* Newsletter strip */}
    <div className="border-b border-primary-foreground/10">
      <div className="container mx-auto px-4 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <h3 className="text-2xl font-extrabold mb-1">Get exclusive dining offers</h3>
          <p className="text-sm text-primary-foreground/70">
            Join 250,000+ diners. New restaurants, chef events & member-only deals — straight to your inbox.
          </p>
        </div>
        <form className="flex w-full md:w-auto gap-2 md:min-w-[420px]">
          <Input
            type="email"
            placeholder="your@email.com"
            className="h-11 bg-primary-foreground text-foreground border-0 placeholder:text-muted-foreground"
          />
          <Button type="submit" className="h-11 bg-accent text-accent-foreground hover:bg-accent/90 font-bold px-6">
            Subscribe
          </Button>
        </form>
      </div>
    </div>

    {/* Main grid */}
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 mb-10">
        {/* Brand */}
        <div className="col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-accent">
              <Utensils className="h-5 w-5 text-accent-foreground" />
            </div>
            <span className="text-xl font-extrabold">Discover</span>
          </div>
          <p className="text-sm text-primary-foreground/70 leading-relaxed mb-5 max-w-sm">
            The modern way to discover and book unforgettable dining. Trusted by 2M+ diners across 40+ cities.
          </p>
          <div className="space-y-2 text-sm text-primary-foreground/70">
            <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-accent" /> 14 Marina Road, Lagos, NG</div>
            <div className="flex items-center gap-2"><Phone className="h-4 w-4 text-accent" /> +234 (0) 800 346 8237</div>
            <div className="flex items-center gap-2"><Mail className="h-4 w-4 text-accent" /> hello@discover.dine</div>
          </div>
        </div>

        {columns.map((col) => (
          <div key={col.title}>
            <h4 className="font-bold text-sm mb-4">{col.title}</h4>
            <ul className="space-y-2.5">
              {col.links.map((l) => (
                <li key={l}>
                  <a href="#" className="text-sm text-primary-foreground/70 hover:text-accent transition-colors">
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Cuisines & Cities */}
      <div className="grid md:grid-cols-2 gap-8 py-8 border-t border-primary-foreground/10">
        <div>
          <h4 className="font-bold text-sm mb-3 text-accent">Browse by cuisine</h4>
          <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-primary-foreground/70">
            {cuisines.map((c, i) => (
              <span key={c} className="flex items-center gap-3">
                <a href="#" className="hover:text-accent hover:underline">{c}</a>
                {i < cuisines.length - 1 && <span className="text-primary-foreground/30">·</span>}
              </span>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-bold text-sm mb-3 text-accent">Browse by city</h4>
          <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs text-primary-foreground/70">
            {cities.map((c, i) => (
              <span key={c} className="flex items-center gap-3">
                <a href="#" className="hover:text-accent hover:underline">{c}</a>
                {i < cities.length - 1 && <span className="text-primary-foreground/30">·</span>}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* App + socials */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 py-8 border-t border-primary-foreground/10">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Get the app</span>
          <button className="h-10 px-4 rounded-md bg-primary-foreground/10 hover:bg-primary-foreground/15 text-xs font-bold border border-primary-foreground/15">
            App Store
          </button>
          <button className="h-10 px-4 rounded-md bg-primary-foreground/10 hover:bg-primary-foreground/15 text-xs font-bold border border-primary-foreground/15">
            Google Play
          </button>
        </div>
        <div className="flex items-center gap-4">
          <button className="flex items-center gap-1.5 text-sm text-primary-foreground/70 hover:text-accent">
            <Globe className="h-4 w-4" /> English (US)
          </button>
          <span className="text-primary-foreground/20">|</span>
          <span className="text-sm text-primary-foreground/70">NGN ₦</span>
          <span className="text-primary-foreground/20">|</span>
          <div className="flex items-center gap-3">
            {[Facebook, Instagram, Twitter, Youtube].map((Icon, i) => (
              <a key={i} href="#" className="text-primary-foreground/70 hover:text-accent transition-colors">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>

    {/* Bottom bar */}
    <div className="bg-[hsl(var(--primary)/0.6)] border-t border-primary-foreground/10">
      <div className="container mx-auto px-4 py-5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-primary-foreground/60">
        <p>© 2026 Discover Dining, Inc. All rights reserved.</p>
        <div className="flex items-center gap-4">
          <a href="#" className="hover:text-accent">Sitemap</a>
          <a href="#" className="hover:text-accent">Press kit</a>
          <a href="#" className="hover:text-accent">Affiliates</a>
          <a href="#" className="hover:text-accent">Do not sell my info</a>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
