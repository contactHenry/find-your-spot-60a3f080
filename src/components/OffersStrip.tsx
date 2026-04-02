import { Percent, Gift } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const offers = [
  {
    badge: "Save 15%",
    badgeColor: "bg-[hsl(var(--offer-green))] text-[hsl(var(--offer-green-foreground))]",
    title: "No catch. Just getaways.",
    desc: "At least 15% off select listings — just book early. Limited availability.",
    cta: "Save with a Gateway Deal",
  },
  {
    badge: "New",
    badgeColor: "bg-primary text-primary-foreground",
    title: "Discover new listings",
    desc: "Featured listings with free cancellation and flexible booking options.",
    cta: "Explore deals",
  },
];

const OffersStrip = () => (
  <section className="bg-background">
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-xl font-extrabold mb-1">Offers</h2>
      <p className="text-sm text-muted-foreground mb-5">Promotions, deals, and special offers for you</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {offers.map((offer, i) => (
          <Card
            key={i}
            className="p-5 border border-border bg-card hover:shadow-soft transition-shadow rounded-xl flex flex-col gap-3 opacity-0 animate-fade-in"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <Badge className={`${offer.badgeColor} text-xs font-semibold px-2.5 py-1 rounded w-fit`}>
              {offer.badge}
            </Badge>
            <h4 className="font-bold text-base">{offer.title}</h4>
            <p className="text-sm text-muted-foreground leading-relaxed">{offer.desc}</p>
            <Button variant="outline" size="sm" className="w-fit rounded-lg border-primary text-primary hover:bg-primary/5 font-semibold text-xs mt-1">
              {offer.cta}
            </Button>
          </Card>
        ))}
      </div>
    </div>
  </section>
);

export default OffersStrip;
