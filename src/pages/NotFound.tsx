import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEO title="Page not found — Listoria" description="The page you were looking for doesn't exist." canonical={location.pathname} />
      <Navbar />
      <main className="container mx-auto flex flex-1 flex-col items-start justify-center px-4 py-24">
        <p className="font-display text-sm font-bold uppercase tracking-widest text-link">404</p>
        <h1 className="mt-3 font-display text-3xl font-bold md:text-[36px]">We couldn't find that page</h1>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">It may have moved, or the link might be incomplete. Try searching for what you need instead.</p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link to="/" className="flex h-11 items-center rounded-full bg-primary px-6 text-primary-foreground hover:bg-primary/90">Back to home</Link>
          <Link to="/search" className="flex h-11 items-center rounded-full border border-black px-6 hover:bg-black hover:text-white">Search listings</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
