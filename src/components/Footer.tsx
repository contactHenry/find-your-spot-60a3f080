import { Instagram, Twitter, Youtube } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import listoriaLogo from "@/assets/listoria-logo-full.png";

const columns = [
  {
    title: "Discover",
    links: ["Restaurants", "Experiences", "Gift cards", "Insider rewards"],
  },
  {
    title: "Company",
    links: ["About", "Careers", "Press", "Contact"],
  },
  {
    title: "Support",
    links: ["Help center", "Privacy", "Terms", "Cookies"],
  },
];

const Footer = () => (
  <footer className="bg-black text-primary-foreground mt-auto">
    <div className="container mx-auto px-6 pt-20 pb-10">
      {/* Cinematic top: brand statement + newsletter */}
      <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 pb-16 border-b border-primary-foreground/10">
        <div>
          <div className="flex items-center gap-3 mb-6">
            <span className="font-serif text-3xl font-semibold tracking-[0.2em] uppercase">Listoria</span>
          </div>
          <p className="text-xs uppercase tracking-[0.25em] text-accent mb-4">Discover. Connect. List.</p>
          <h3 className="font-serif text-3xl md:text-4xl font-medium leading-tight tracking-tight max-w-md italic">
            List better. <span className="text-accent not-italic">Live better.</span>
          </h3>
        </div>

        <div className="flex flex-col justify-end">
          <p className="text-sm text-primary-foreground/60 mb-3">
            Get curated dining picks and member-only offers.
          </p>
          <form className="flex gap-2 max-w-md">
            <Input
              type="email"
              placeholder="your@email.com"
              className="h-12 bg-primary-foreground/5 border-primary-foreground/15 text-primary-foreground placeholder:text-primary-foreground/40 focus-visible:ring-accent"
            />
            <Button type="submit" className="h-12 bg-accent text-accent-foreground hover:bg-accent/90 font-bold px-6">
              Subscribe
            </Button>
          </form>
        </div>
      </div>

      {/* Link columns */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-12">
        {columns.map((col) => (
          <div key={col.title}>
            <h4 className="font-semibold text-xs uppercase tracking-widest text-accent mb-5">{col.title}</h4>
            <ul className="space-y-3">
              {col.links.map((l) => (
                <li key={l}>
                  <a href="#" className="text-sm text-primary-foreground/70 hover:text-primary-foreground transition-colors">
                    {l}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h4 className="font-semibold text-xs uppercase tracking-widest text-accent mb-5">Follow</h4>
          <div className="flex items-center gap-4">
            {[Instagram, Twitter, Youtube].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="h-9 w-9 flex items-center justify-center rounded-full border border-primary-foreground/15 text-primary-foreground/70 hover:text-accent hover:border-accent transition-colors"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-primary-foreground/10 text-xs text-primary-foreground/50">
        <p>© 2026 Listoria. List Better. Live Better.</p>
        <div className="flex items-center gap-6">
          <a href="#" className="hover:text-accent">English (US)</a>
          <a href="#" className="hover:text-accent">NGN ₦</a>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
