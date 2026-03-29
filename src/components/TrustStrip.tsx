import { Shield, Star, Users, BadgeCheck } from "lucide-react";

const items = [
  { icon: BadgeCheck, title: "Verified Listings", desc: "Every listing is reviewed and verified for quality" },
  { icon: Star, title: "100K+ Reviews", desc: "Real feedback from verified customers you can trust" },
  { icon: Users, title: "2M+ Properties", desc: "Hotels, apartments, resorts & more across the globe" },
  { icon: Shield, title: "Trusted Service", desc: "24/7 customer support for every booking and inquiry" },
];

const TrustStrip = () => (
  <section className="bg-card border-b">
    <div className="container mx-auto px-4 py-10">
      <h3 className="text-base font-bold mb-6">Why Discover?</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((item, i) => (
          <div
            key={i}
            className="flex items-start gap-3 p-3 rounded-lg opacity-0 animate-fade-in"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <item.icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-sm">{item.title}</p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default TrustStrip;
