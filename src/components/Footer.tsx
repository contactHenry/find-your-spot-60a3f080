const Footer = () => (
  <footer className="border-t bg-primary text-primary-foreground py-10 mt-auto">
    <div className="container mx-auto px-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h4 className="font-bold text-sm mb-3">Discover</h4>
          <p className="text-xs text-primary-foreground/60 leading-relaxed">
            Find the best local experiences, services, and businesses. Trusted by thousands of users worldwide.
          </p>
        </div>
        <div>
          <h4 className="font-bold text-xs uppercase tracking-wider mb-3 text-primary-foreground/80">Support</h4>
          <ul className="space-y-2 text-xs text-primary-foreground/60">
            <li className="hover:text-primary-foreground cursor-pointer transition-colors">Help Center</li>
            <li className="hover:text-primary-foreground cursor-pointer transition-colors">Safety Information</li>
            <li className="hover:text-primary-foreground cursor-pointer transition-colors">Cancellation Options</li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-xs uppercase tracking-wider mb-3 text-primary-foreground/80">Company</h4>
          <ul className="space-y-2 text-xs text-primary-foreground/60">
            <li className="hover:text-primary-foreground cursor-pointer transition-colors">About</li>
            <li className="hover:text-primary-foreground cursor-pointer transition-colors">Careers</li>
            <li className="hover:text-primary-foreground cursor-pointer transition-colors">Press</li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-xs uppercase tracking-wider mb-3 text-primary-foreground/80">Legal</h4>
          <ul className="space-y-2 text-xs text-primary-foreground/60">
            <li className="hover:text-primary-foreground cursor-pointer transition-colors">Privacy Policy</li>
            <li className="hover:text-primary-foreground cursor-pointer transition-colors">Terms of Service</li>
            <li className="hover:text-primary-foreground cursor-pointer transition-colors">Cookie Settings</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10 mt-8 pt-6 text-center">
        <p className="text-xs text-primary-foreground/50">
          © 2026 Discover. All rights reserved.
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
