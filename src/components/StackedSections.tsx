import { Children, isValidElement } from "react";

interface StackedSectionsProps {
  children: React.ReactNode;
}

/**
 * Simple wrapper — panels scroll normally without GSAP sticky/scrub effects.
 */
const StackedSections = ({ children }: StackedSectionsProps) => {
  const items = Children.toArray(children).filter(isValidElement);

  return (
    <div>
      {items.map((child, i) => (
        <div key={i}>
          {child}
        </div>
      ))}
    </div>
  );
};

export default StackedSections;
