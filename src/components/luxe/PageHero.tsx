"use client";

import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef, type ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Cinematic header for inner pages: a glow in the page's colour, a slowly turning gold ring,
 * a giant outlined word drifting behind, rising gold dust, and a title that reveals word by word.
 * `aside` (e.g. a fan of bottles) sits on the end side on large screens.
 */
export function PageHero({
  eyebrow, title, subtitle, crumbs, color = "#EB5435", ghost, aside, children,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  crumbs?: ReactNode;
  color?: string;
  ghost?: string;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], ["0%", "-18%"]);
  const lift = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const words = title.split(/\s+/).filter(Boolean);
  const last = words.length > 1 ? words.length - 1 : -1;

  return (
    <section ref={ref} className="relative isolate -mt-[var(--header-h)] overflow-hidden pt-[var(--header-h)]">
      <motion.div
        aria-hidden className="absolute inset-0 -z-20"
        initial={reduce ? false : { opacity: 0, scale: 1.15 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.6, ease }}
        style={{ background: `radial-gradient(60% 90% at 75% 30%, color-mix(in oklab, ${color} 38%, transparent), transparent 70%), radial-gradient(40% 60% at 10% 0%, rgb(212 163 90 / .10), transparent 70%)` }}
      />
      <motion.div
        aria-hidden className="absolute -end-40 -top-40 -z-10 aspect-square w-[44rem] rounded-full border border-gold/15"
        animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 80, repeat: Infinity, ease: "linear" }}
      >
        <span className="absolute top-1/2 -left-1 size-2 rounded-full bg-gold shadow-[0_0_20px_4px_rgb(212_163_90/.6)]" />
      </motion.div>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {Array.from({ length: 14 }, (_, k) => (
          <span key={k} className="gold-dust" style={{
            left: `${(k * 41) % 100}%`, animationDelay: `${-(k * 1.9) % 14}s`, animationDuration: `${11 + (k % 6) * 2}s`,
            width: `${2 + (k % 3)}px`, height: `${2 + (k % 3)}px`, opacity: 0.2 + (k % 5) * 0.1,
          }} />
        ))}
      </div>
      {ghost && (
        <motion.p aria-hidden style={reduce ? undefined : { x: drift }}
          className="text-outline pointer-events-none absolute -end-[3vw] bottom-0 -z-10 font-display text-[clamp(6rem,18vw,16rem)] leading-none whitespace-nowrap italic opacity-50 select-none">
          {ghost}
        </motion.p>
      )}

      <motion.div style={reduce ? undefined : { y: lift, opacity: fade }} className="container-page relative pt-8 pb-14 sm:pb-20">
        {crumbs && <motion.div initial={reduce ? false : { opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>{crumbs}</motion.div>}
        <div className={`grid items-center gap-10 ${aside ? "lg:grid-cols-[1.1fr_1fr]" : ""}`}>
          <div className="pt-10 sm:pt-14">
            {eyebrow && (
              <motion.p initial={reduce ? false : { opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15, duration: 0.8, ease }}
                className="eyebrow flex items-center gap-4">
                <span className="h-px w-10 bg-gold/70" />{eyebrow}
              </motion.p>
            )}
            <h1 className="mt-5 text-[clamp(2.8rem,7vw,6rem)] leading-[1.02] text-balance" aria-label={title}>
              {words.map((w, k) => (
                <span key={k} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom [&:not(:last-child)]:me-[0.24em]">
                  <motion.span
                    className={`inline-block ${k === last ? "gold-text italic" : ""}`}
                    initial={reduce ? false : { y: "110%", rotate: 4 }}
                    animate={{ y: 0, rotate: 0 }}
                    transition={{ delay: 0.25 + k * 0.08, duration: 0.9, ease }}
                  >
                    {w}
                  </motion.span>
                </span>
              ))}
            </h1>
            {subtitle && (
              <motion.p initial={reduce ? false : { opacity: 0, y: 16, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }} transition={{ delay: 0.5 + words.length * 0.08, duration: 0.8 }}
                className="mt-5 max-w-xl text-lg text-ink-muted">
                {subtitle}
              </motion.p>
            )}
            {children && (
              <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 + words.length * 0.08, duration: 0.7 }} className="mt-8">
                {children}
              </motion.div>
            )}
          </div>
          {aside && <div className="relative hidden lg:block">{aside}</div>}
        </div>
      </motion.div>
      <div className="hairline absolute inset-x-0 bottom-0" />
    </section>
  );
}

/** A fan of up to three product photos for a page header: the centre one floats, the sides tilt out. */
export function BottleFan({ images, color }: { images: { url: string; width: number; height: number; alt: string }[]; color: string }) {
  const reduce = useReducedMotion();
  const pos = images.length >= 3 ? [-1, 0, 1] : images.length === 2 ? [-0.6, 0.6] : [0];
  return (
    <div className="relative mx-auto h-[26rem] max-w-[30rem]">
      <div aria-hidden className="absolute inset-x-10 bottom-4 h-24 rounded-full blur-3xl" style={{ background: color, opacity: 0.45 }} />
      {images.slice(0, 3).map((im, k) => {
        const p = pos[k];
        const centre = p === 0 || images.length === 1;
        return (
          <div key={im.url} className="absolute bottom-6 -translate-x-1/2" style={{ left: `${50 + p * 26}%`, height: centre ? "92%" : "70%", aspectRatio: String(im.width / im.height), zIndex: centre ? 2 : 1 }}>
            <motion.div
              className="size-full"
              initial={reduce ? false : { opacity: 0, y: 80, rotate: p * 30, filter: "blur(12px)" }}
              animate={{ opacity: 1, y: 0, rotate: p * 9, filter: centre ? "blur(0px)" : "blur(1px)" }}
              transition={{ delay: 0.35 + k * 0.12, type: "spring", stiffness: 70, damping: 14 }}
            >
              <motion.div className="relative size-full" animate={reduce ? undefined : { y: [0, centre ? -14 : -8, 0] }} transition={{ duration: 4 + k, repeat: Infinity, ease: "easeInOut" }}>
                <Image src={im.url} alt={im.alt} fill priority={centre} sizes="(min-width: 1024px) 18vw, 1px" className="object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,0.6)]" />
              </motion.div>
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
