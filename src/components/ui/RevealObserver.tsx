"use client";

import { useEffect } from "react";

/**
 * Adds .is-visible to [data-reveal] elements once their top edge has entered the
 * viewport, including elements skipped over by fast scrolling or anchor jumps
 * (which an IntersectionObserver would never report).
 */
export function RevealObserver() {
  useEffect(() => {
    let pending = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pending.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    let raf = 0;
    const check = () => {
      raf = 0;
      const limit = window.innerHeight * 0.92;
      pending = pending.filter((el) => {
        if (el.getBoundingClientRect().top < limit) {
          el.classList.add("is-visible");
          return false;
        }
        return true;
      });
      if (!pending.length) cleanup();
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    const cleanup = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    check();
    return () => {
      cleanup();
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
