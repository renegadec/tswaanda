import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * Handles client-side route changes and links such as /#fresh or
 * /products#naturday that the browser cannot resolve on its own.
 */
export default function ScrollManager() {
  const { key, pathname, hash } = useLocation();

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame;

    if (hash) {
      const id = decodeURIComponent(hash.slice(1));

      // The sticky header is always at the top of the viewport, so
      // scrollIntoView() would consider #top already reached.
      if (id === "top") {
        window.scrollTo({
          top: 0,
          left: 0,
          behavior: reduceMotion ? "auto" : "smooth",
        });
        return;
      }

      frame = requestAnimationFrame(() => {
        const target = document.getElementById(id);
        if (target) {
          target.scrollIntoView({
            behavior: reduceMotion ? "auto" : "smooth",
            block: "start",
          });
        } else {
          window.scrollTo(0, 0);
        }
      });
    } else {
      window.scrollTo(0, 0);
    }

    return () => {
      if (frame) cancelAnimationFrame(frame);
    };
  }, [key, pathname, hash]);

  return null;
}
