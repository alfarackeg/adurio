"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** The row of product-line cards. A touch screen has no hover, so there the card in view opens by itself (`data-open`) and closes when swiped away. */
export function LineStrip({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Some Samsung phones claim to have hover, so the pointer is asked about too.
    if (!window.matchMedia("(hover: none), (pointer: coarse)").matches) return;
    const seen = new IntersectionObserver((list) => list.forEach(({ target, intersectionRatio: part }) => {
      if (part >= 0.65) target.setAttribute("data-open", "");
      else if (part <= 0.35) target.removeAttribute("data-open");
    }), { threshold: [0.35, 0.65] });
    ref.current?.querySelectorAll(".line-card").forEach((card) => seen.observe(card));
    return () => seen.disconnect();
  }, []);
  return <div ref={ref} className="line-strip">{children}</div>;
}
