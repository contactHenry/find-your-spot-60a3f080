import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, ClipboardList, Store, UserPlus } from "lucide-react";
import ListingPreview, { type PreviewListing } from "@/components/ListingPreview";
import terraceDinner from "@/assets/hero-bg-3.jpg";

const STEPS = [
  { icon: UserPlus, title: "Create a free account", body: "Sign up with your business email in under a minute." },
  { icon: ClipboardList, title: "Tell us about your place", body: "Add your category, location, starting price, a description and a great photo." },
  { icon: BadgeCheck, title: "We review, you go live", body: "Our team checks every application, then your listing appears in search, on the map and in its category." },
];

interface ListYourBusinessBandProps {
  example?: PreviewListing;
}

const ListYourBusinessBand = ({ example }: ListYourBusinessBandProps) => (
  <section aria-labelledby="list-band-heading" className="overflow-hidden rounded-2xl border border-border/80 bg-card">
    <div className="grid lg:grid-cols-2">
      <div className="p-8 sm:p-10 lg:p-14">
        <p className="eyebrow">For businesses</p>
        <h2 id="list-band-heading" className="mt-4 font-display text-3xl font-semibold leading-[1.1] tracking-[-0.02em] md:text-[2.75rem]">
          List your business where guests are already looking
        </h2>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted-foreground">
          Restaurants, cafés, studios and home pros use Listoria to reach people who are ready to visit.
        </p>

        <ol className="mt-10 space-y-7">
          {STEPS.map((step, i) => (
            <li key={step.title} className="relative flex gap-5">
              {i < STEPS.length - 1 && <span className="absolute left-5 top-12 h-[calc(100%-1rem)] w-px bg-border" aria-hidden="true" />}
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background">
                <step.icon className="h-[18px] w-[18px] text-primary" />
              </span>
              <div className="pt-1">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Step {i + 1}</p>
                <h3 className="mt-1 font-display text-lg font-semibold">{step.title}</h3>
                <p className="mt-1.5 leading-relaxed text-muted-foreground">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link to="/list-your-property" className="btn-primary h-12 px-6">
            <Store className="h-4 w-4" /> List your property
          </Link>
          <Link to="/list-your-property#how-it-works" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
            See how listing works <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>

      <div className="relative min-h-[420px] lg:min-h-full">
        <img src={terraceDinner} alt="Guests sharing dinner on a restaurant terrace" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary/60 via-primary/10 to-transparent" />
        {example && (
          <div className="absolute bottom-8 left-8 right-8 flex flex-col items-start gap-3 sm:left-auto">
            <span className="inline-flex items-center gap-2 rounded-lg bg-card px-3 py-2 text-xs font-semibold shadow-soft">
              <BadgeCheck className="h-4 w-4 text-offer" /> Approved · now live in search
            </span>
            <ListingPreview listing={example} label="Example of a live listing" />
          </div>
        )}
      </div>
    </div>
  </section>
);

export default ListYourBusinessBand;
