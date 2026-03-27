const Footer = () => (
  <footer className="border-t bg-card py-12 mt-16">
    <div className="container mx-auto px-4">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent">
            <span className="text-sm font-bold text-accent-foreground">D</span>
          </div>
          <span className="font-serif text-lg tracking-tight">Discover</span>
        </div>
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <span>About</span>
          <span>Privacy</span>
          <span>Terms</span>
          <span>Contact</span>
        </div>
        <p className="text-sm text-muted-foreground">
          © 2026 Discover. All rights reserved.
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
