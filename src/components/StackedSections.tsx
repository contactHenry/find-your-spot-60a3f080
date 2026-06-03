import { Children, isValidElement, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface StackedSectionsProps {
  children: React.ReactNode;
}

/**
 * Tier-1 stacked-scroll: every panel is sticky and guaranteed at least one
 * full viewport of scroll time, so each section is fully visible before the
 * next one slides up over it. Nothing is ever clipped or skipped — the
 * overlap happens only AFTER the current panel has had its full moment.
 *
 * GSAP scrubs a refined micro-scale on the outgoing panel for cinematic
 * depth (no opacity — content stays solid).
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
          { scale: 1 },
          {
            scale: 0.97,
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
          className="stack-panel sticky top-0 min-h-screen flex flex-col"
          style={{ zIndex: i + 1, willChange: "transform" }}
        >
          <div className="flex-1 flex flex-col justify-center">
            {child}
          </div>
        </div>
      ))}
    </div>
  );
};

export default StackedSections;
