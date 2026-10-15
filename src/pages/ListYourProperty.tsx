import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import Navbar from "@/components/Navbar";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import { useAuth } from "@/hooks/useAuth";

const STEPS = [
  { title: "Create your account", body: "Sign up with your business email so we can reach you about your listing." },
  { title: "Tell us about the place", body: "Category, neighborhood, starting price and a few great photos are all it takes." },
  { title: "Go live", body: "Once reviewed, your listing appears in search, on the map and in category collections." },
];

const PERKS = [
  "Appear in search, the map view and Trending Categories",
  "Collect reviews and ratings from the community",
  "Guests get one-tap directions and sharing from your page",
  "Get featured in Offers and member collections",
];

const ListYourProperty = () => {
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO
        title="List your property — Listoria"
        description="Put your restaurant, café, studio or service in front of guests who are ready to book. See how listing on Listoria works."
        canonical="/list-your-property"
      />
      <Navbar />
      <section className="bg-primary pb-20 text-primary-foreground">
        <div className="container mx-auto px-4">
          <h1 className="max-w-[779px] font-display text-[32px] font-bold leading-tight sm:text-5xl">Get discovered by guests near you</h1>
          <p className="mt-6 max-w-[779px] text-lg md:text-2xl">List your restaurant, café, studio or service where people come to find their next favorite place.</p>
          <div className="mt-10 flex flex-wrap gap-4 font-nav">
            {user ? (
              <a href="#how-it-works" className="flex h-11 items-center rounded-full bg-white px-6 text-black hover:bg-white/90">See how it works</a>
            ) : (
              <>
                <Link to="/auth?mode=register&redirect=%2Flist-your-property" className="flex h-11 items-center rounded-full bg-white px-6 text-black hover:bg-white/90">Create an account</Link>
                <Link to="/auth?mode=signin&redirect=%2Flist-your-property" className="flex h-11 items-center rounded-full border border-white px-6 hover:bg-white/10">I already have one</Link>
              </>
            )}
          </div>
        </div>
      </section>

      <main className="container mx-auto flex-1 px-4 py-16">
        <h2 id="how-it-works" className="scroll-mt-6 font-display text-2xl font-medium md:text-[36px]">How it works</h2>
        <ol className="mt-10 grid gap-[22px] md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="rounded-lg border border-black/20 p-6">
              <span className="flex h-[42px] w-[34px] items-center justify-center rounded-[2px] bg-rating font-display text-sm text-rating-foreground">{i + 1}</span>
              <h3 className="mt-4 font-display text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-16 grid gap-10 rounded-lg border border-black/20 p-6 md:grid-cols-2 md:p-10">
          <div>
            <h2 className="font-display text-2xl font-medium">What you get</h2>
            <p className="mt-2 text-link">Everything guests see on Listoria, working for your business.</p>
          </div>
          <ul className="space-y-4">
            {PERKS.map((perk) => (
              <li key={perk} className="flex gap-3">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-offer" strokeWidth={2.5} />
                <span>{perk}</span>
              </li>
            ))}
          </ul>
        </div>

        {user && (
          <p className="mt-10 rounded-lg bg-muted p-6 text-muted-foreground">
            You're signed in as <span className="font-medium text-foreground">{user.email}</span>. Self-serve listing submission is opening soon — we'll email you as soon as you can add your property.
          </p>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default ListYourProperty;
