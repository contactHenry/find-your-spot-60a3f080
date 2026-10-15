import { Link } from "react-router-dom";
import { Facebook, Linkedin, Instagram } from "lucide-react";
import NewsletterForm from "@/components/NewsletterForm";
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
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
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

const Footer = () => (
  <footer className="mt-auto bg-foreground text-white">
    <div className="page-container pb-10 pt-20 md:pt-24">
      <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-10">
        {/* Brand + newsletter */}
        <div className="lg:col-span-5">
          <Link to="/" aria-label="Listoria home" className="inline-block">
            <img src={logo} alt="Listoria — Discover. Connect. List." loading="lazy" width={282} height={80} className="h-auto w-56 md:w-64" />
          </Link>
          <p className="mt-6 max-w-sm text-lg leading-relaxed text-white/70">Unforgettable tables, effortlessly booked.</p>
          <div className="mt-10 max-w-md">
            <p className="mb-4 text-sm font-medium text-white/80">Get curated dining picks and member-only offers.</p>
            <NewsletterForm source="footer" />
          </div>
        </div>

        {/* Link columns */}
        <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7 lg:pl-10">
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/50">{col.title}</h2>
              <ul className="mt-6 space-y-4">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-[15px] text-white/85 transition-colors hover:text-accent">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="mt-20 flex flex-col gap-6 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-white/50">© {new Date().getFullYear()} Listoria. All rights reserved.</p>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-1">
            {socials.map(({ label, Icon, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
              </a>
            ))}
          </div>
          <span className="flex items-center gap-2 text-sm text-white/60" title="Prices shown in US dollars">
            <img src={flagUs} alt="" className="h-5 w-5 rounded-full object-cover" width={20} height={20} />
            USD
          </span>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
