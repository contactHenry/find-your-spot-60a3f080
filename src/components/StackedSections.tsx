import { Children, isValidElement, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface StackedSectionsProps {
  children: React.ReactNode;
}

/**
 * Sections render in normal flow (no sticky covering), so nothing is ever
 * hidden behind another panel. GSAP adds a seamless scroll-tied reveal on
 * each panel (subtle slide + scale-in) to preserve the "overlap feel"
 * without occluding the previous section's content.
 */
const StackedSections = ({ children }: StackedSectionsProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const items = Children.toArray(children).filter(isValidElement);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray<HTMLElement>(".stack-panel");
      panels.forEach((panel, i) => {
        if (i === 0) return;
        gsap.fromTo(
          panel,
          { y: 60, scale: 0.985 },
          {
            y: 0,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: panel,
              start: "top bottom",
              end: "top center",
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
          className="stack-panel relative"
          style={{ willChange: "transform" }}
        >
          {child}
        </div>
      ))}
    </div>
  );
};

export default StackedSections;
