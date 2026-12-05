"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

/**
 * Section heading for the product-line cards: the eyebrow pill scales and tilts with scroll,
 * the title grows into place when it enters the viewport. Static for reduced-motion users.
 */
export function LineHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 0.45, 1], [0.7, 1, 1.1]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, 0]);
  return (
    <div ref={ref} className="mx-auto mb-8 max-w-3xl px-4 text-center sm:mb-11">
      {eyebrow && (
        <motion.span
          style={reduce ? undefined : { scale, rotate }}
          className="mb-6 inline-flex items-center gap-3"
        >
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold" />
          <span className="eyebrow">{eyebrow}</span>
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold" />
        </motion.span>
      )}
      <motion.h2
        initial={reduce ? false : { scale: 0.72, opacity: 0.4 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.2, margin: "0px 0px -5% 0px" }}
        transition={{ duration: 0.8, ease: [0.2, 0.6, 0.25, 1] }}
        style={{ transformOrigin: "50% 100%" }}
        className="text-5xl leading-tight text-balance sm:text-7xl"
      >
        {title}
      </motion.h2>
      {subtitle && <p className="mt-3 text-ink-muted sm:text-lg">{subtitle}</p>}
    </div>
  );
}
