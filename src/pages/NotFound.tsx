import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Compass } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import SearchBar from "@/components/SearchBar";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO title="Page not found — Listoria" description="The page you were looking for doesn't exist." canonical={location.pathname} />
      <Navbar />
      <main className="page-container flex flex-1 flex-col items-center justify-center py-24 text-center md:py-32">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary">
          <Compass className="h-7 w-7 text-link" />
        </span>
        <p className="eyebrow mt-8">Error 404</p>
        <h1 className="mt-4 font-display text-4xl font-semibold tracking-[-0.02em] md:text-6xl">This page took a wrong turn</h1>
        <p className="mt-5 max-w-lg text-lg text-muted-foreground">It may have moved, or the link might be incomplete. Try a search instead.</p>
        <SearchBar size="compact" className="mt-10 w-full max-w-3xl" />
        <Link to="/" className="mt-8 text-sm font-semibold text-link underline-offset-4 hover:underline">Back to home</Link>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
