const Footer = () => (
  <footer className="border-t bg-card py-10 mt-12">
    <div className="container mx-auto px-4">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <span className="text-sm font-bold text-primary-foreground">D</span>
          </div>
          <span className="font-serif text-lg">Discover</span>
        </div>
        <p className="text-sm text-muted-foreground">
          © 2026 Discover. Find the best local businesses near you.
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
