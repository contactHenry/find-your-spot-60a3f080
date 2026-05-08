import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import offerRoom from "@/assets/offer-room.jpg";
import offerBeach from "@/assets/offer-beach.jpg";

const offers = [
  {
    badge: "Save 15%",
    badgeColor: "bg-[hsl(var(--offer-green))] text-[hsl(var(--offer-green-foreground))]",
    title: "No catch. Just getaways.",
    desc: "At least 15% off select listings, just book early. Limited availability.",
    cta: "Save with a Gateway Deal",
    image: offerRoom,
  },
  {
    badge: "New",
    badgeColor: "bg-primary text-primary-foreground",
    title: "Discover new listings",
    desc: "Featured listings with free cancellation and flexible booking options.",
    cta: "Explore deals",
    image: offerBeach,
  },
];

const OffersStrip = () => (
  <section className="bg-background">
    <div className="container mx-auto px-4 pt-14 pb-8">
      <h2 className="text-2xl font-extrabold mb-1">Offers</h2>
      <p className="text-sm text-primary mb-5">Promotions, deals, and special offers for you</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {offers.map((offer, i) => (
          <Card
            key={i}
            className="group border-0 shadow-none bg-transparent rounded-none overflow-hidden flex flex-row opacity-0 animate-fade-in p-0 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-elevated"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <div className="flex flex-col gap-2 p-5 flex-1 justify-center">
              <Badge className={`${offer.badgeColor} text-xs font-semibold px-2.5 py-1 rounded w-fit`}>
                {offer.badge}
              </Badge>
              <h4 className="font-bold text-lg mt-1">{offer.title}</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">{offer.desc}</p>
              <Button variant="outline" size="sm" className="w-fit rounded-sm border-foreground text-foreground hover:bg-muted font-medium text-xs mt-2">
                {offer.cta}
              </Button>
            </div>
            <div className="w-[180px] min-h-[180px] flex-shrink-0 overflow-hidden">
              <img
                src={offer.image}
                alt={offer.title}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                loading="lazy"
                width={180}
                height={180}
              />
            </div>
          </Card>
        ))}
      </div>
    </div>
  </section>
);

export default OffersStrip;
