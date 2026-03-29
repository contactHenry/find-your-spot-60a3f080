import { Tag, Percent, Gift } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const offers = [
  {
    icon: Percent,
    badge: "Save 15%",
    badgeColor: "bg-[hsl(var(--offer-green))] text-[hsl(var(--offer-green-foreground))]",
    title: "Early Booker Deal",
    desc: "Save at least 15% on select listings when you book early. Limited availability.",
  },
  {
    icon: Gift,
    badge: "New",
    badgeColor: "bg-primary text-primary-foreground",
    title: "No catch. Just getaways.",
    desc: "Discover new featured listings with free cancellation and flexible booking options.",
  },
];

const OffersStrip = () => (
  <section className="bg-background">
    <div className="container mx-auto px-4 py-10">
      <h3 className="text-lg font-bold mb-1">Offers</h3>
      <p className="text-sm text-muted-foreground mb-6">Promotions, deals and special offers for you</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {offers.map((offer, i) => (
          <Card
            key={i}
            className="p-5 border border-border bg-card hover:shadow-soft transition-shadow rounded-lg flex gap-4 items-start opacity-0 animate-fade-in"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <div className="shrink-0">
              <Badge className={`${offer.badgeColor} text-xs font-semibold px-2 py-1 rounded`}>
                {offer.badge}
              </Badge>
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-sm mb-1">{offer.title}</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{offer.desc}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  </section>
);

export default OffersStrip;
