"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";

/** A soft orange light that follows the pointer and swells over links and buttons (desktop only). */
export function CursorGlow() {
  const x = useMotionValue(-400);
  const y = useMotionValue(-400);
  const sx = useSpring(x, { stiffness: 180, damping: 26, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 180, damping: 26, mass: 0.6 });
  const [on, setOn] = useState(false);
  const [hot, setHot] = useState(false);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const raf = requestAnimationFrame(() => setOn(true));
    const move = (e: PointerEvent) => {
      x.set(e.clientX); y.set(e.clientY);
      setHot(!!(e.target as Element | null)?.closest?.("a, button, [role=button], input, select, textarea"));
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", move); };
  }, [x, y]);
  if (!on) return null;
  return (
    <>
      <motion.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[60] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-screen"
        style={{ x: sx, y: sy, background: "radial-gradient(circle, rgb(235 84 53 / .22), transparent 65%)" }}
        animate={{ width: hot ? 220 : 420, height: hot ? 220 : 420 }}
        transition={{ duration: 0.4 }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[61] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#D4A35A]/70"
        style={{ x, y }}
        animate={{ width: hot ? 46 : 10, height: hot ? 46 : 10, backgroundColor: hot ? "rgba(212,163,90,0.08)" : "rgba(212,163,90,0.9)" }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
      />
    </>
  );
}
