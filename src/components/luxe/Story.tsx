"use client";

import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/**
 * "Since 2019" statement: the words are simply there (Feras, 2026-12-28: no writing effect),
 * and the real numbers (founding year, flavours, product lines) count up.
 */
export function Story({ eyebrow, title, text, stats }: {
  eyebrow: string;
  title: string;
  text: string;
  stats: { value: number; label: string; plain?: boolean }[];
}) {
  const reduce = useReducedMotion();
  const words = title.split(/\s+/).filter(Boolean);
  return (
    <section className="relative isolate overflow-x-clip py-28 sm:py-40">
      <div aria-hidden className="page-glow absolute top-1/2 left-1/2 -z-10 aspect-square w-[70rem] max-w-[160vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(235_84_53/.16),transparent_60%)]" />
      <div
        aria-hidden
        className="page-glow absolute top-1/2 left-1/2 -z-10 aspect-square w-[44rem] max-w-[120vw] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/15 md:motion-safe:animate-[spin_90s_linear_infinite_reverse]"
      >
        <span className="absolute top-1/2 -left-1 size-2 rounded-full bg-gold shadow-[0_0_20px_4px_rgb(var(--gleam)/.6)]" />
      </div>

      <div className="container-page mx-auto max-w-5xl text-center">
        <p className="eyebrow mb-8">{eyebrow}</p>
        <h2 className="text-[clamp(2rem,5vw,4.4rem)] leading-[1.12] text-balance">
          {words.slice(0, -3).join(" ")} <span className="gold-text italic">{words.slice(-3).join(" ")}</span>
        </h2>
        {text && <p className="mx-auto mt-8 max-w-xl text-lg text-ink-muted">{text}</p>}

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

function Counter({ to, plain }: { to: number; plain?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const reduce = useReducedMotion();
  const [v, setV] = useState(plain ? to : 0);
  useEffect(() => {
    if (!inView || plain) return;
    const c = animate(0, to, { duration: reduce ? 0 : 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, to, plain, reduce]);
  return <span ref={ref} className="tabular-nums">{v}</span>;
}
