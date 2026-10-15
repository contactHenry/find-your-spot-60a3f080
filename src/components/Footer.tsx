import { useState } from "react";
import { Link } from "react-router-dom";
import { Facebook, Linkedin, Instagram } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import logo from "@/assets/listoria-logo.png";
import flagUs from "@/assets/flag-us.svg";

const RESTAURANTS_CATEGORY_ID = "a1111111-1111-1111-1111-111111111111";

const columns = [
  {
    title: "Discover",
    links: [
      { label: "Restaurants", to: `/search?category=${RESTAURANTS_CATEGORY_ID}` },
      { label: "Experiences", to: "/search" },
      { label: "Gift cards", to: "/info/gift-cards" },
      { label: "Insider rewards", to: "/info/insider-rewards" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", to: "/info/about" },
      { label: "Careers", to: "/info/careers" },
      { label: "Press", to: "/info/press" },
      { label: "Contact", to: "/info/contact" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help center", to: "/info/help" },
      { label: "Privacy policy", to: "/info/privacy" },
      { label: "Terms of service", to: "/info/terms" },
      { label: "Cookies policy", to: "/info/cookies" },
    ],
  },
];

// X (Twitter) mark — lucide's Twitter glyph is the retired bird.
const XIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
    <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
  </svg>
);

const socials = [
  { label: "Facebook", Icon: Facebook, href: "https://www.facebook.com/" },
  { label: "LinkedIn", Icon: Linkedin, href: "https://www.linkedin.com/" },
  { label: "X", Icon: XIcon, href: "https://x.com/" },
  { label: "Instagram", Icon: Instagram, href: "https://www.instagram.com/" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Footer = () => {
  const { toast } = useToast();
  const [email, setEmail] = useState("");

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      toast({ title: "Enter a valid email address", variant: "destructive" });
      return;
    }
    // No mailing-list provider is connected yet; be honest instead of faking a signup.
    toast({
      title: "Newsletter coming soon",
      description: "Sign-ups open shortly — create an account to get member-only offers in the meantime.",
    });
    setEmail("");
  };

  return (
    <footer className="mt-auto bg-black font-footer text-white">
      <div className="container mx-auto px-4 pb-10 pt-16 md:pt-[66px]">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[391px_1fr] lg:gap-[26px]">
          {/* Brand column */}
          <div className="flex flex-col justify-between gap-10">
            <Link to="/" aria-label="Listoria home">
              <img src={logo} alt="Listoria — Discover. Connect. List." loading="lazy" width={391} height={111} className="h-auto w-64 md:w-[391px]" />
            </Link>
            <p className="text-sm leading-10 tracking-[-0.1px]">Unforgettable tables, effortlessly booked.</p>
          </div>

          <div className="flex flex-col gap-12 md:flex-row md:gap-9 lg:justify-end">
            <div className="grid grid-cols-2 gap-9 sm:grid-cols-3">
              {columns.map((col) => (
                <div key={col.title} className="min-w-[86px]">
                  <h2 className="text-sm leading-[26px] tracking-[-0.1px] opacity-65">{col.title}</h2>
                  <ul className="mt-2.5 space-y-4">
                    {col.links.map((l) => (
                      <li key={l.label}>
                        <Link to={l.to} className="whitespace-nowrap text-sm leading-10 tracking-[-0.2px] hover:text-accent">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-[42px] md:w-[361px]">
              <div className="space-y-4">
                <p className="text-sm leading-[26px] tracking-[-0.1px] opacity-65">Get curated dining picks and member-only offers.</p>
                <form className="flex gap-2" onSubmit={subscribe} noValidate>
                  <label className="sr-only" htmlFor="footer-email">Email address</label>
                  <input
                    id="footer-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="h-10 min-w-0 flex-1 border border-white bg-transparent px-2.5 text-xs text-white placeholder:text-white/65 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  />
                  <button type="submit" className="h-10 w-[91px] shrink-0 border border-black bg-white text-xs text-black/80 hover:bg-white/90">
                    Subscribe
                  </button>
                </form>
              </div>
              <div className="space-y-4">
                <h2 className="text-base leading-[26px] tracking-[-0.1px] opacity-65">Follow us</h2>
                <div className="flex items-center gap-4">
                  {socials.map(({ label, Icon, href }) => (
                    <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="hover:text-accent">
                      <Icon className="h-6 w-6" strokeWidth={1.5} />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#cacaca] py-2.5 sm:flex-row sm:items-center">
          <p className="text-sm leading-[26px] tracking-[-0.1px] opacity-65">© {new Date().getFullYear()} Listoria. All rights reserved.</p>
          <div className="flex items-center gap-4" title="Prices shown in US dollars">
            <img src={flagUs} alt="" className="h-[30px] w-[30px] rounded-full object-cover" width={30} height={30} />
            <span className="text-base opacity-65">USD</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
