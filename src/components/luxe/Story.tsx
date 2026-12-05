"use client";

import { animate, motion, useInView, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/**
 * "Since 1882" statement: the words light up one by one as the reader scrolls,
 * then the real numbers (founding year, flavours, product lines) count up.
 */
export function Story({ eyebrow, title, text, stats }: {
  eyebrow: string;
  title: string;
  text: string;
  stats: { value: number; label: string; plain?: boolean }[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const words = title.split(/\s+/).filter(Boolean);
  return (
    <section className="relative isolate overflow-hidden py-28 sm:py-40">
      <div aria-hidden className="absolute top-1/2 left-1/2 -z-10 aspect-square w-[70rem] max-w-[160vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(235_84_53/.16),transparent_60%)]" />
      <motion.div
        aria-hidden
        className="absolute top-1/2 left-1/2 -z-10 aspect-square w-[44rem] max-w-[120vw] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/15"
        animate={reduce ? undefined : { rotate: -360 }}
        transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
      >
        <span className="absolute top-1/2 -left-1 size-2 rounded-full bg-gold shadow-[0_0_20px_4px_rgb(212_163_90/.6)]" />
      </motion.div>

      <div ref={ref} className="container-page mx-auto max-w-5xl text-center">
        <motion.p
          initial={reduce ? false : { opacity: 0, letterSpacing: "0.7em" }}
          whileInView={{ opacity: 1, letterSpacing: "0.32em" }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1.2 }}
          className="eyebrow mb-8"
        >
          {eyebrow}
        </motion.p>
        <h2 className="text-[clamp(2rem,5vw,4.4rem)] leading-[1.12] text-balance">
          {words.map((w, k) => (
            <Word key={k} progress={scrollYProgress} range={[k / words.length, (k + 1) / words.length]} reduce={reduce} gold={k >= words.length - 3}>
              {w}
            </Word>
          ))}
        </h2>
        {text && (
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 0.9 }}
            className="mx-auto mt-8 max-w-xl text-lg text-ink-muted"
          >
            {text}
          </motion.p>
        )}

        <div className="hairline mx-auto mt-16 max-w-3xl" />
        <dl className="mx-auto mt-12 grid max-w-3xl grid-cols-3 gap-4">
          {stats.map((s, k) => (
            <motion.div
              key={s.label}
              initial={reduce ? false : { opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ delay: k * 0.15, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col-reverse items-center gap-2"
            >
              <dt className="text-xs font-semibold tracking-[0.25em] text-ink-muted uppercase rtl:tracking-normal rtl:text-sm">{s.label}</dt>
              <dd className="font-display text-5xl font-bold text-ink sm:text-7xl"><Counter to={s.value} plain={s.plain} /></dd>
            </motion.div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Word({ children, progress, range, reduce, gold }: { children: string; progress: MotionValue<number>; range: [number, number]; reduce: boolean | null; gold?: boolean }) {
  const opacity = useTransform(progress, range, [0.2, 1]);
  const y = useTransform(progress, range, [12, 0]);
  const blur = useTransform(progress, range, ["blur(6px)", "blur(0px)"]);
  return (
    <motion.span style={reduce ? undefined : { opacity, y, filter: blur }} className={`me-[0.26em] inline-block ${gold ? "gold-text italic" : ""}`}>
      {children}
    </motion.span>
  );
}

function Counter({ to, plain }: { to: number; plain?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const reduce = useReducedMotion();
  const [v, setV] = useState(plain || reduce ? to : 0);
  useEffect(() => {
    if (!inView || reduce || plain) return;
    const c = animate(0, to, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, to, plain, reduce]);
  return <span ref={ref} className="tabular-nums">{v}</span>;
}
