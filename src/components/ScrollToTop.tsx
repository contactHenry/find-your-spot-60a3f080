import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** New pages start at the top; links with a #hash scroll to that section once it renders. */
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    // Sections can render after data loads, so retry briefly before giving up.
    let tries = 0;
    const id = window.setInterval(() => {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (el || ++tries > 20) {
        window.clearInterval(id);
        el?.scrollIntoView({ block: "start" });
      }
    }, 50);
    return () => window.clearInterval(id);
  }, [pathname, hash]);
  return null;
};

export default ScrollToTop;
