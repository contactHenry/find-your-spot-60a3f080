import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import terraceDinner from "@/assets/hero-bg-3.jpg";

const ListYourBusinessBand = () => (
  <section aria-labelledby="list-band-heading" className="relative isolate overflow-hidden rounded-[2rem] bg-primary text-primary-foreground md:rounded-[2.5rem]">
    <img src={terraceDinner} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-30" loading="lazy" />
    <div className="absolute inset-0 -z-10 bg-gradient-to-r from-primary via-primary/90 to-primary/40" />
    <div className="grid items-center gap-10 px-7 py-14 md:grid-cols-[1.4fr_1fr] md:px-14 md:py-20">
      <div>
        <p className="eyebrow text-accent">For businesses</p>
        <h2 id="list-band-heading" className="mt-4 font-display text-3xl font-semibold leading-[1.1] md:text-5xl">
          Get discovered by guests who are ready to go.
        </h2>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/75">
          List your restaurant, café, studio or service on Listoria. It takes about five minutes to apply.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row md:justify-end">
        <Link to="/list-your-property" className="btn-accent h-14 px-7 text-base">
          List your property <ArrowRight className="h-5 w-5" />
        </Link>
        <Link to="/list-your-property#how-it-works" className="inline-flex h-14 items-center justify-center rounded-full border border-white/25 px-7 font-semibold text-white transition-colors hover:bg-white/10">
          How it works
        </Link>
      </div>
    </div>
  </section>
);

export default ListYourBusinessBand;
