import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/** Consistent top-of-page block for inner pages: generous space, one clear title. */
const PageHeader = ({ eyebrow, title, subtitle, children, className }: PageHeaderProps) => (
  <header className={cn("pb-10 pt-12 md:pb-14 md:pt-16", className)}>
    {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
    <h1 className="max-w-3xl font-display text-4xl font-semibold leading-[1.05] tracking-[-0.02em] md:text-[3.5rem]">{title}</h1>
    {subtitle && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{subtitle}</p>}
    {children && <div className="mt-8">{children}</div>}
  </header>
);

export default PageHeader;
