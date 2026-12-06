"use client";

import { useEffect, useState } from "react";

/**
 * True on phones and touch tablets. Heavy decoration (blur transitions, reflections, colour wipes)
 * is swapped for lighter motion there, so animation stays smooth on modest hardware.
 * Starts false on the server and first render, then settles on the client.
 */
export function useLite() {
  const [lite, setLite] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(max-width: 767px), (pointer: coarse)");
    const on = () => setLite(q.matches);
    const id = requestAnimationFrame(on);
    q.addEventListener("change", on);
    return () => { cancelAnimationFrame(id); q.removeEventListener("change", on); };
  }, []);
  return lite;
}
