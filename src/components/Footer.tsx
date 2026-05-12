import { Facebook, Linkedin, Twitter, Instagram } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import logo from "@/assets/listoria-logo.png";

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
    links: ["Help center", "Privacy policy", "Terms of service", "Cookies policy"],
  },
];

const Footer = () => (
  <footer className="bg-black text-primary-foreground mt-auto">
    <div className="container mx-auto px-6 pt-20 pb-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-12">
        {/* Brand column */}
        <div className="lg:col-span-4 flex flex-col justify-between">
          <img
            src={logo}
            alt="Listoria — Discover. Connect. List."
            loading="lazy"
            width={1536}
            height={1024}
            className="w-64 h-auto -ml-2"
          />
          <p className="text-sm text-primary-foreground/80 mt-12">
            Unforgettable tables, effortlessly booked.
          </p>
        </div>

        {/* Link columns */}
        <div className="lg:col-span-5 grid grid-cols-3 gap-8">
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-base font-medium text-primary-foreground/60 mb-6">
                {col.title}
              </h4>
              <ul className="space-y-6">
                {col.links.map((l) => (
                  <li key={l}>
                    <a
                      href="#"
                      className="text-sm text-primary-foreground hover:text-accent transition-colors"
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Newsletter + social */}
        <div className="lg:col-span-3 flex flex-col gap-8">
          <div>
            <p className="text-sm text-primary-foreground/80 mb-3">
              Get curated dining picks and member-only offers.
            </p>
            <form className="flex gap-0">
              <Input
                type="email"
                placeholder="your@email.com"
                className="h-11 rounded-none bg-transparent border border-primary-foreground/30 text-primary-foreground placeholder:text-primary-foreground/50 focus-visible:ring-0 focus-visible:border-primary-foreground"
              />
              <Button
                type="submit"
                className="h-11 rounded-none bg-primary-foreground text-black hover:bg-primary-foreground/90 font-medium px-5"
              >
                Subscribe
              </Button>
            </form>
          </div>

          <div>
            <h4 className="text-base font-medium text-primary-foreground/60 mb-4">
              Support
            </h4>
            <div className="flex items-center gap-4">
              {[Facebook, Linkedin, Twitter, Instagram].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="text-primary-foreground/80 hover:text-accent transition-colors"
                  aria-label="Social link"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-primary-foreground/15 text-xs text-primary-foreground/60">
        <p>© 2026 Listoria. All rights reserved.</p>
        <div className="flex items-center gap-2">
          <span className="inline-block h-5 w-5 rounded-full bg-gradient-to-b from-red-500 via-white to-blue-600" aria-hidden />
          <a href="#" className="hover:text-accent">NGN</a>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
