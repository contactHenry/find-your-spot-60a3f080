import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const ViewAllLink = ({ to, children = "View all" }: { to: string; children?: React.ReactNode }) => (
  <Link
    to={to}
    className="group inline-flex h-11 items-center gap-2 rounded-full border border-foreground/15 bg-card px-5 text-sm font-semibold text-foreground transition-all hover:border-foreground/40 hover:shadow-soft"
  >
    {children}
    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
  </Link>
);

export default ViewAllLink;
