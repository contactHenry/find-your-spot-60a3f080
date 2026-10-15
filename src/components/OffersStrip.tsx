import { Link } from "react-router-dom";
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
  title?: string;
  subtitle?: string;
  headingId?: string;
}

const OffersStrip = ({
  offers = PRIMARY_OFFERS,
  title = "Offers",
  subtitle = "Promotions, deals, and special offers for you",
  headingId,
}: OffersStripProps) => (
  <section aria-labelledby={headingId}>
    <SectionHeading id={headingId} title={title} subtitle={subtitle} subtitleTone="link" weight="bold" />
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {offers.map((offer, i) => (
        <article
          key={offer.title}
          className="flex gap-5 border border-black/20 bg-card p-5 opacity-0 animate-fade-in sm:gap-7"
          style={{ animationDelay: `${i * 0.1}s` }}
        >
          <div className="flex min-w-0 flex-1 flex-col items-start gap-4">
            <span
              className={cn(
                "flex h-[33px] items-center px-2.5 text-sm",
                offer.tone === "save" ? "bg-offer text-offer-foreground" : "bg-link text-link-foreground",
              )}
            >
              {offer.badge}
            </span>
            <h3 className="font-sans text-xl font-medium text-black md:text-2xl">{offer.title}</h3>
            <p className="text-base leading-6 text-black">{offer.desc}</p>
            <Link
              to={offer.to}
              className="rounded-[4px] border border-black px-2.5 text-sm leading-10 text-black transition-colors hover:bg-black hover:text-white"
            >
              {offer.cta}
            </Link>
          </div>
          <img
            src={offer.image}
            alt=""
            className="hidden h-[198px] w-[180px] shrink-0 rounded-[4px] object-cover sm:block"
            loading="lazy"
            width={180}
            height={198}
          />
        </article>
      ))}
    </div>
  </section>
);

export default OffersStrip;
