"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";

/**
 * Opening curtain, once per browser session: the logo rises out of the dark with "Since 1882",
 * then the curtain splits. A tiny inline script hides it before first paint on later pages.
 */
export function Intro({ logo, since }: { logo: ReactNode; since: string }) {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(true);
  useEffect(() => {
    const skip = document.documentElement.classList.contains("intro-seen") || reduce;
    if (!skip) try { sessionStorage.setItem("adurio-intro", "1"); } catch {}
    const id = setTimeout(() => setShow(false), skip ? 0 : 2300);
    return () => clearTimeout(id);
  }, [reduce]);
  if (!show) return null;
  const ease = [0.76, 0, 0.24, 1] as const;
  return (
    <div className="intro-curtain pointer-events-none fixed inset-0 z-[80]" aria-hidden>
      <motion.div className="absolute inset-x-0 top-0 h-1/2 bg-[#0D0907]" initial={{ y: 0 }} animate={{ y: "-100%" }} transition={{ delay: 1.6, duration: 0.8, ease }} />
      <motion.div className="absolute inset-x-0 bottom-0 h-1/2 bg-[#0D0907]" initial={{ y: 0 }} animate={{ y: "100%" }} transition={{ delay: 1.6, duration: 0.8, ease }} />
      <motion.div
        className="absolute inset-0 grid place-items-center"
        initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: 1.45, duration: 0.3 }}
      >
        <div className="flex flex-col items-center gap-5">
          <motion.div
            initial={{ opacity: 0, y: 30, filter: "blur(12px)", scale: 0.9 }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)", scale: 1, transitionEnd: { filter: "none" } }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="[&_img]:!h-20 sm:[&_img]:!h-24"
          >
            {logo}
          </motion.div>
          <motion.div className="h-px w-40 origin-center bg-gradient-to-r from-transparent via-[#D4A35A] to-transparent" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.5, duration: 0.8, ease }} />
          <motion.span className="eyebrow" initial={{ opacity: 0, letterSpacing: "0.6em" }} animate={{ opacity: 1, letterSpacing: "0.32em" }} transition={{ delay: 0.7, duration: 0.8 }}>
            {since}
          </motion.span>
        </div>
      </motion.div>
    </div>
  );
}

/** Runs before paint: skips the curtain for the rest of the session. */
export const introScript = `try{if(sessionStorage.getItem("adurio-intro"))document.documentElement.classList.add("intro-seen")}catch(e){}`;
