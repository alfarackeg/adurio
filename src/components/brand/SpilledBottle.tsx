"use client";

import { motion, useReducedMotion } from "framer-motion";

/** A tipped-over syrup bottle with a puddle that spreads — the 404 illustration. */
export function SpilledBottle({ label }: { label: string }) {
  const reduce = useReducedMotion();
  return (
    <figure className="mx-auto w-72 sm:w-96">
      <svg viewBox="0 0 400 220" role="img" aria-label={label} className="w-full overflow-visible">
        <motion.path
          d="M150 190c-30 0-70 6-70 16s60 12 140 12 160-2 160-12-40-14-90-14c-20 0-30-8-60-8s-50 6-80 6Z"
          fill="var(--color-secondary)"
          opacity=".85"
          initial={reduce ? false : { scaleX: 0.15, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 0.85 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.5 }}
          style={{ transformOrigin: "120px 200px" }}
        />
        <motion.g
          initial={reduce ? false : { rotate: 0, y: -40 }}
          animate={{ rotate: -78, y: 0 }}
          transition={{ type: "spring", stiffness: 120, damping: 12 }}
          style={{ transformOrigin: "120px 190px" }}
        >
          <rect x="102" y="40" width="36" height="22" rx="4" fill="var(--color-ink)" />
          <path d="M106 62h28v20c0 8 30 18 30 42v58a10 10 0 0 1-10 10H86a10 10 0 0 1-10-10v-58c0-24 30-34 30-42Z" fill="var(--color-primary)" />
          <rect x="84" y="120" width="72" height="44" rx="6" fill="var(--color-surface)" />
          <circle cx="120" cy="142" r="10" fill="var(--color-secondary)" />
        </motion.g>
        {[0, 1, 2].map((i) => (
          <motion.circle key={i} r="6" fill="var(--color-secondary)" cx={240 + i * 30} cy={182 - (i % 2) * 6}
            initial={reduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.1 + i * 0.15, type: "spring" }} />
        ))}
      </svg>
      <figcaption className="mt-1 text-sm font-bold text-secondary">{label}</figcaption>
    </figure>
  );
}
