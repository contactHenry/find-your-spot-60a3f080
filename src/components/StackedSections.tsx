import { Children, isValidElement, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface StackedSectionsProps {
  children: React.ReactNode;
}

/**
 * Wraps children so each becomes a sticky "panel" that the next one slides over.
 * Creates a scroll-stack / overlap effect — drastically reduces total scroll length.
 * Each child MUST render with a solid background to occlude the panel beneath it.
 */
const StackedSections = ({ children }: StackedSectionsProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const items = Children.toArray(children).filter(isValidElement);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>(".stack-panel");
      panels.forEach((panel, i) => {
        if (i === panels.length - 1) return;
        const next = panels[i + 1];
        gsap.fromTo(
          panel,
          { scale: 1, opacity: 1 },
          {
            scale: 0.94,
            opacity: 0.45,
            ease: "none",
            scrollTrigger: {
              trigger: next,
              start: "top bottom",
              end: "top top",
              scrub: true,
            },
          }
        );
      });
      ScrollTrigger.refresh();
    }, containerRef);
    return () => ctx.revert();
  }, [items.length]);

  return (
    <div ref={containerRef} className="relative">
      {items.map((child, i) => (
        <div
          key={i}
          className="stack-panel sticky top-0"
          style={{ zIndex: i + 1, willChange: "transform, opacity" }}
        >
          {child}
        </div>
      ))}
    </div>
  );
};

export default StackedSections;
