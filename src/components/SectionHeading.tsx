import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  /** Figma uses ink-blue subtitles for promotional sections, grey elsewhere. */
  subtitleTone?: "link" | "muted";
  action?: ReactNode;
  weight?: "bold" | "medium";
  className?: string;
  id?: string;
}

const SectionHeading = ({
  title,
  subtitle,
  subtitleTone = "muted",
  action,
  weight = "medium",
  className,
  id,
}: SectionHeadingProps) => (
  <div className={cn("mb-8 md:mb-10 flex items-start justify-between gap-6", className)}>
    <div className="min-w-0">
      <h2
        id={id}
        className={cn(
          "font-display text-2xl leading-tight text-foreground sm:text-3xl md:text-[36px]",
          weight === "bold" ? "font-bold" : "font-medium",
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            "mt-2 text-base md:mt-4 md:text-2xl",
            subtitleTone === "link" ? "text-link" : "text-muted-foreground",
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
    {action && <div className="shrink-0 pt-1">{action}</div>}
  </div>
);

export default SectionHeading;
