import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { cn } from "@/lib/utils";
import offerRoom from "@/assets/offer-room.jpg";
import offerBeach from "@/assets/offer-beach.jpg";

export interface Offer {
  badge: string;
  tone: "save" | "new";
  title: string;
  desc: string;
  cta: string;
  to: string;
  image: string;
}

const PRIMARY_OFFERS: Offer[] = [
  {
    badge: "Save 15%",
    tone: "save",
    title: "No catch. Just getaways.",
    desc: "At least 15% off select listings, just book early. Limited availability.",
    cta: "Save with a Gateway Deal",
    to: "/search?sort=price_asc",
    image: offerRoom,
  },
  {
    badge: "New",
    tone: "new",
    title: "Discover new listings",
    desc: "Featured listings with free cancellation and flexible booking options.",
    cta: "Explore deals",
    to: "/search?sort=newest",
    image: offerBeach,
  },
];

interface OffersStripProps {
  offers?: Offer[];
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  headingId?: string;
}

const OffersStrip = ({
  offers = PRIMARY_OFFERS,
  eyebrow = "Offers",
  title = "Deals worth planning around",
  subtitle = "Promotions, deals, and special offers for you",
  headingId,
}: OffersStripProps) => (
  <section aria-labelledby={headingId}>
    <SectionHeading id={headingId} eyebrow={eyebrow} title={title} subtitle={subtitle} />
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {offers.map((offer, i) => (
        <Link
          key={offer.title}
          to={offer.to}
          className="group surface flex flex-col overflow-hidden opacity-0 animate-fade-in transition-shadow duration-300 hover:shadow-lift sm:flex-row"
          style={{ animationDelay: `${i * 0.08}s` }}
        >
          <div className="flex flex-1 flex-col items-start p-7 md:p-9">
            <span
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-semibold",
                offer.tone === "save" ? "bg-offer/20 text-foreground" : "bg-link/10 text-link",
              )}
            >
              {offer.badge}
            </span>
            <h3 className="mt-5 font-display text-2xl font-semibold leading-tight md:text-[1.75rem]">{offer.title}</h3>
            <p className="mt-3 leading-relaxed text-muted-foreground">{offer.desc}</p>
            <span className="mt-auto inline-flex items-center gap-1.5 pt-7 text-sm font-semibold text-foreground">
              {offer.cta}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </div>
          <div className="relative h-52 shrink-0 overflow-hidden sm:h-auto sm:w-56 md:w-64">
            <img
              src={offer.image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
          </div>
        </Link>
      ))}
    </div>
  </section>
);

export default OffersStrip;
