import { useState } from "react";
import { Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const tabs = [
  {
    label: "Popular cities",
    items: [
      "Lagos restaurants", "Abuja restaurants", "Port Harcourt restaurants",
      "Ibadan restaurants", "Kano restaurants", "Enugu restaurants",
      "Benin City restaurants", "Calabar restaurants", "Jos restaurants",
    ],
  },
  {
    label: "Cuisines",
    items: [
      "Nigerian", "Italian", "Chinese", "Mexican", "Indian",
      "Mediterranean", "Japanese", "Lebanese", "American",
    ],
  },
  {
    label: "Dining styles",
    items: [
      "Fine dining", "Casual dining", "Cafés & coffee", "Fast casual",
      "Buffet", "Family style", "Rooftop bars", "Brunch spots", "Late-night eats",
    ],
  },
  {
    label: "Experiences",
    items: [
      "Wine tasting", "Cooking classes", "Food tours", "Chef's table",
      "Live music dining", "Sunday brunch", "Romantic dinners",
      "Group bookings", "Private events",
    ],
  },
];

const footerLinks = [
  "Cuisines", "Cities", "Neighborhoods", "Restaurants", "Cafés", "Bars",
  "Experiences", "Private dining", "Catering", "Reservations", "Gift cards",
  "All destinations",
];

const TrustStrip = () => {
  const [active, setActive] = useState(0);

  return (
    <section className="bg-background border-y border-border">
      <div className="container mx-auto px-4 py-10 space-y-8">
        {/* Promo card */}
        <div>
          <h2 className="text-xl font-extrabold mb-3">Dine more, spend less</h2>
          <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card p-5">
            <div className="flex-1">
              <h3 className="font-bold text-base mb-1">Sign in, save more</h3>
              <p className="text-sm text-muted-foreground">
                Save 10% or more at participating restaurants — just look for the{" "}
                <span className="text-accent font-semibold">gold Insider</span> label
              </p>
              <div className="flex items-center gap-3 mt-3">
                <Link to="/auth">
                  <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-5 font-semibold">
                    Sign in
                  </Button>
                </Link>
                <Link to="/auth" className="text-sm font-semibold text-primary hover:underline">
                  Register
                </Link>
              </div>
            </div>
            <div className="hidden sm:flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-accent/15">
              <Gift className="h-8 w-8 text-accent" />
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};

export default TrustStrip;
