import { Link, useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import SEO from "@/components/SEO";
import Footer from "@/components/Footer";
import NotFound from "./NotFound";

interface InfoPageContent {
  title: string;
  intro: string;
  sections: { heading: string; body: string }[];
  cta?: { label: string; to: string };
  /** Pages whose final copy must come from the business (legal, press, careers). */
  pendingCopy?: boolean;
}

const PAGES: Record<string, InfoPageContent> = {
  about: {
    title: "About Listoria",
    intro: "Listoria is a directory of the places people keep going back to — restaurants, cafés, beauty rooms, fitness studios and trusted home services.",
    sections: [
      { heading: "Discover", body: "Search by what you need and where you are, then narrow results by category, rating and price. Every listing shows its rating, location and starting price up front." },
      { heading: "Connect", body: "Save favorites to compare later, read reviews from the community and get directions to a business straight from its listing." },
      { heading: "List", body: "Businesses can apply to be listed so new guests can find them." },
    ],
    cta: { label: "Start exploring", to: "/search" },
  },
  careers: {
    title: "Careers",
    intro: "We're a small team building a better way to discover local businesses.",
    sections: [],
    pendingCopy: true,
  },
  press: {
    title: "Press",
    intro: "Writing about Listoria? We're happy to help.",
    sections: [{ heading: "Press kit", body: "Our logo and brand assets will be available here shortly." }],
    pendingCopy: true,
  },
  contact: {
    title: "Contact",
    intro: "Here's how to reach the right people.",
    sections: [
      { heading: "Visiting a business", body: "Open its listing and use “Get directions” to plan your route, or “Share” to send it to friends." },
      { heading: "Listing your business", body: "Head to List your property to see how listing works and create your account." },
    ],
    cta: { label: "List your property", to: "/list-your-property" },
  },
  help: {
    title: "Help center",
    intro: "Answers to the most common questions.",
    sections: [
      { heading: "How do I save a place?", body: "Tap the heart on any listing. You'll be asked to sign in the first time; saved places appear under Favorites." },
      { heading: "How do I leave a review?", body: "Sign in, open the listing and use the Write a Review form below the overview." },
      { heading: "How do I search near me?", body: "Type a neighborhood or city into the Location field, or use the Location tab to browse everything on a map." },
      { heading: "Why is a price shown as “Starting from”?", body: "It's the lowest typical price the business offers. Final prices depend on the service or menu you choose." },
    ],
    cta: { label: "Search listings", to: "/search" },
  },
  privacy: {
    title: "Privacy policy",
    intro: "This page will hold Listoria's full privacy policy.",
    sections: [{ heading: "What we store today", body: "When you create an account we store your name and email to sign you in, plus the favorites and reviews you choose to save." }],
    pendingCopy: true,
  },
  terms: {
    title: "Terms of service",
    intro: "This page will hold Listoria's full terms of service.",
    sections: [],
    pendingCopy: true,
  },
  cookies: {
    title: "Cookies policy",
    intro: "This page will hold Listoria's full cookies policy.",
    sections: [{ heading: "Sign-in", body: "We keep you signed in using your browser's local storage." }],
    pendingCopy: true,
  },
  "gift-cards": {
    title: "Gift cards",
    intro: "Gift cards are on the way. In the meantime, save a place to your favorites and share its link with someone special.",
    sections: [],
    cta: { label: "Find a place to gift", to: "/search?sort=rating" },
  },
  "insider-rewards": {
    title: "Insider rewards",
    intro: "Members get first look at offers and new listings.",
    sections: [{ heading: "Join for free", body: "Create an account to save favorites, leave reviews and see member offers on the home page." }],
    cta: { label: "Create an account", to: "/auth?mode=register" },
  },
};

const Info = () => {
  const { slug = "" } = useParams<{ slug: string }>();
  const page = PAGES[slug];
  if (!page) return <NotFound />;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO title={`${page.title} — Listoria`} description={page.intro.slice(0, 155)} canonical={`/info/${slug}`} />
      <Navbar />
      <main className="container mx-auto flex-1 px-4 py-16">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold md:text-[36px]">{page.title}</h1>
          <p className="mt-4 text-lg text-link md:text-xl">{page.intro}</p>
          {page.pendingCopy && (
            <p className="mt-6 rounded-lg border border-black/20 bg-muted p-4 text-sm text-muted-foreground">
              We're finalizing this page. If you need something specific in the meantime, our{" "}
              <Link to="/info/help" className="text-link underline">help center</Link> covers the most common questions.
            </p>
          )}
          <div className="mt-10 space-y-8">
            {page.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-display text-xl font-semibold">{section.heading}</h2>
                <p className="mt-2 leading-7 text-muted-foreground">{section.body}</p>
              </section>
            ))}
          </div>
          {page.cta && (
            <Link to={page.cta.to} className="mt-10 inline-flex h-11 items-center rounded-full bg-primary px-6 text-primary-foreground hover:bg-primary/90">
              {page.cta.label}
            </Link>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Info;
