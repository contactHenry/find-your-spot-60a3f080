import { Shield, Star, Users } from "lucide-react";

const items = [
  { icon: Shield, title: "Verified Listings", desc: "Every listing is reviewed for quality" },
  { icon: Star, title: "Real Reviews", desc: "Authentic feedback from real customers" },
  { icon: Users, title: "Trusted by Thousands", desc: "A growing community of happy users" },
];

const TrustStrip = () => (
  <section className="border-y bg-card">
    <div className="container mx-auto px-4 py-12">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
        {items.map((item, i) => (
          <div key={i} className="flex items-start gap-4 opacity-0 animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary">
              <item.icon className="h-5 w-5 text-foreground" />
            </div>
            <div>
              <p className="font-semibold text-sm">{item.title}</p>
              <p className="text-sm text-muted-foreground mt-0.5">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default TrustStrip;
