"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const KEY = "adurio-eco";
/** A frame this long is a visible stutter, also on phones that cap themselves at 30 frames a second to save battery. */
const STUTTER = 42;

/** Budget Android phones and data-saver visitors start light. Browsers that don't say (iPhones) are judged by how they run. */
function looksWeak() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return !!nav.connection?.saveData || (nav.deviceMemory !== undefined && (nav.deviceMemory <= 4 || nav.hardwareConcurrency <= 4) && window.matchMedia("(pointer: coarse)").matches);
}

/**
 * Light mode for phones that can't keep up. Also sets <html data-eco>, which globals.css uses to drop costly decoration.
 * Call watch() when a heavy animation starts: two that stutter switch light mode on for the rest of the visit.
 */
export function useEco() {
  const [eco, setEco] = useState(false);
  const strikes = useRef(0);
  const busy = useRef(false);

  const enable = useCallback(() => {
    document.documentElement.dataset.eco = "";
    try { sessionStorage.setItem(KEY, "1"); } catch { /* private mode */ }
    setEco(true);
  }, []);

  useEffect(() => {
    let saved = false;
    try { saved = sessionStorage.getItem(KEY) === "1"; } catch { /* private mode */ }
    if (!saved && !looksWeak()) return;
    const id = requestAnimationFrame(enable);
    return () => cancelAnimationFrame(id);
  }, [enable]);

  const watch = useCallback((ms: number) => {
    if (eco || busy.current || !window.matchMedia("(pointer: coarse)").matches) return;
    busy.current = true;
    const start = performance.now();
    let last = start;
    let late = 0;
    const tick = (now: number) => {
      const gap = now - last;
      // A gap of half a second means the page was in the background, not that the phone is slow.
      if (gap > STUTTER && gap < 500) late += gap;
      last = now;
      if (now - start < ms) return void requestAnimationFrame(tick);
      busy.current = false;
      strikes.current = late / ms > 0.2 ? strikes.current + 1 : 0;
      if (strikes.current >= 2) enable();
    };
    requestAnimationFrame(tick);
  }, [eco, enable]);

  return { eco, watch };
}
