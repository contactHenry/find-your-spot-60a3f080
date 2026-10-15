import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** New pages start at the top; hash links and in-page query changes keep their position. */
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  return null;
};

export default ScrollToTop;
