import { Gift } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const TrustStrip = () => {

  return (
    <section className="bg-background border-y border-border">
      <div className="container mx-auto px-4 py-10 space-y-8">
        {/* Promo card */}
        <div>
          <h2 className="text-2xl md:text-3xl font-extrabold mb-1">Dine more, spend less</h2>
          <p className="text-sm text-primary mb-6">Save more every time you dine with us</p>
          <div className="group flex items-center justify-between gap-4 p-5 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-elevated">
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
