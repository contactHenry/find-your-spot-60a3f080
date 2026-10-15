import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

const EmptyState = ({ icon: Icon, title, description, action }: EmptyStateProps) => (
  <div className="surface flex flex-col items-center px-6 py-20 text-center md:py-28">
    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary">
      <Icon className="h-7 w-7 text-muted-foreground" />
    </span>
    <h2 className="mt-6 font-display text-2xl font-semibold">{title}</h2>
    <p className="mt-3 max-w-sm text-muted-foreground">{description}</p>
    {action && <div className="mt-8">{action}</div>}
  </div>
);

export default EmptyState;
