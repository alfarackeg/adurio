"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Keeps the rest of the page from slowing down what is on screen.
 * - CSS animations pause in sections that are out of view (see [data-offscreen] in globals.css): the gold text sheen
 *   repaints on every frame, so a few of them further down are enough to make swiping stutter.
 * - On phones, sections well out of view are skipped by the renderer, holding their measured height so nothing jumps.
 */
export function PauseOffscreen() {
  const path = usePathname();
  useEffect(() => {
    const pause = new IntersectionObserver((list) => list.forEach((e) => e.target.toggleAttribute("data-offscreen", !e.isIntersecting)));
    document.querySelectorAll("main section, main > *, footer").forEach((el) => pause.observe(el));

    const parts = document.querySelectorAll<HTMLElement>("main section, footer");
    const skip = new IntersectionObserver((list) => list.forEach(({ target, isIntersecting, boundingClientRect: box }) => {
      const { style } = target as HTMLElement;
      if (!isIntersecting && box.height > 0) style.containIntrinsicBlockSize = `auto ${box.height}px`;
      style.contentVisibility = isIntersecting ? "" : "auto";
    }), { rootMargin: "500px" });
    if (window.matchMedia("(max-width: 767px), (pointer: coarse)").matches) parts.forEach((el) => skip.observe(el));
    return () => { pause.disconnect(); skip.disconnect(); parts.forEach((el) => { el.style.contentVisibility = ""; }); };
  }, [path]);
  return null;
}
