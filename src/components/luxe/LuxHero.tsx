"use client";

import Image from "next/image";
import { AnimatePresence, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { useLite } from "./useLite";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@/i18n/navigation";
import { ArrowIcon } from "@/components/ui/icons";
import { Fruit, type FruitKind } from "./Fruit";

export type HeroScene = {
  id: string;
  title: string;
  subtitle: string;
  buttonText: string;
  buttonHref: string;
  color: string;
  flavour: string;
  photos: { url: string; width: number; height: number }[];
  fruits: FruitKind[];
};

const DURATION = 7000;
const ease = [0.22, 1, 0.36, 1] as const;
const isExternal = (h: string) => /^https?:\/\//.test(h);

/** Where the fruit settle around the bottle (percent of the stage) and how far they move with the mouse. */
const SPOTS = [
  { x: 16, y: 18, s: 64, d: 46, r: -18 },
  { x: 84, y: 26, s: 78, d: 60, r: 14 },
  { x: 10, y: 66, s: 40, d: 30, r: 24 },
  { x: 90, y: 72, s: 52, d: 52, r: -10 },
  { x: 30, y: 8, s: 26, d: 24, r: 0 },
  { x: 72, y: 88, s: 46, d: 70, r: 30 },
];

/**
 * Cinematic dark hero: one spotlit bottle per scene (admin slides), a colour wash that floods the stage on every change,
 * a giant outlined flavour name drifting behind, fruit that burst out of the bottle and float with the mouse.
 */
export function LuxHero({ scenes, since, secondary, rtl, labels }: {
  scenes: HeroScene[];
  since: string;
  secondary: { label: string; href: string };
  rtl: boolean;
  labels: { prev: string; next: string; slide: string };
}) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = scenes.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);
  const s = scenes[i];


  // Mouse parallax
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 16 });
  const sy = useSpring(my, { stiffness: 50, damping: 16 });
  const tiltY = useTransform(sx, [-0.5, 0.5], [-10, 10]);
  const tiltX = useTransform(sy, [-0.5, 0.5], [8, -8]);
  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => { mx.set(e.clientX / window.innerWidth - 0.5); my.set(e.clientY / window.innerHeight - 0.5); };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my, reduce]);

  // Scroll: the stage zooms in and the copy lifts away
  const ref = useRef<HTMLElement>(null);
  // Autoplay only while the hero is on screen and the tab is visible: scene changes are the heaviest animation on the page.
  const inView = useInView(ref, { amount: 0.25 });
  const [tabHidden, setTabHidden] = useState(false);
  useEffect(() => {
    const on = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);
  const hold = paused || !inView || tabHidden;
  useEffect(() => {
    if (n < 2 || hold || reduce) return;
    const id = setTimeout(() => go(1), DURATION);
    return () => clearTimeout(id);
  }, [i, n, hold, reduce, go]);
  const lite = useLite();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const stageY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -160]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  const words = s.title.split(/\s+/).filter(Boolean);
  const [main, side1, side2] = s.photos;

  return (
    <section
      ref={ref}
      className="relative isolate -mt-[var(--header-h)] min-h-[max(42rem,calc(100svh-2.25rem))] overflow-hidden bg-[#0D0907] text-ink"
      aria-roledescription="carousel"
      aria-label={s.title}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* ---------- Atmosphere ---------- */}
      <motion.div
        aria-hidden className="absolute inset-0 -z-10"
        animate={{ background: `radial-gradient(60% 70% at ${rtl ? 32 : 68}% 55%, color-mix(in oklab, ${s.color} 55%, transparent) 0%, color-mix(in oklab, ${s.color} 18%, transparent) 45%, transparent 75%)` }}
        transition={{ duration: 1.2, ease }}
      />
      <AnimatePresence initial={false}>
        {!lite && <motion.div
          key={`wash-${s.id}`}
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{ background: `radial-gradient(circle at ${rtl ? 32 : 68}% 55%, ${s.color}, color-mix(in oklab, ${s.color} 40%, black))` }}
          initial={{ clipPath: `circle(0% at ${rtl ? 32 : 68}% 55%)`, opacity: 0.95 }}
          animate={{ clipPath: `circle(150% at ${rtl ? 32 : 68}% 55%)`, opacity: [0.95, 0.95, 0] }}
          transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1], opacity: { duration: 1.6, times: [0, 0.45, 1] } }}
        />}
      </AnimatePresence>
      {/* spotlight cone + vignette */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-[conic-gradient(from_180deg_at_var(--spot-x)_-10%,transparent_42%,rgb(255_236_210/.10)_50%,transparent_58%)] [--spot-x:68%] rtl:[--spot-x:32%]" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_50%_40%,transparent_55%,#0D0907_100%)]" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#0D0907] to-transparent" />
      <GoldDust />

      {/* Giant drifting flavour name */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[46%] -z-10 overflow-hidden opacity-40 md:top-[40%]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`name-${s.id}`}
            initial={{ opacity: 0, filter: "blur(20px)", y: 40 }}
            animate={{ opacity: 1, filter: "blur(0px)", y: 0, transitionEnd: { filter: "none" } }}
            exit={{ opacity: 0, filter: "blur(20px)", y: -40 }}
            transition={{ duration: 0.9, ease }}
          >
            <motion.div
              className="flex w-max gap-[6vw] whitespace-nowrap font-display text-[24vw] leading-none font-bold italic md:text-[17vw]"
              animate={reduce ? undefined : { x: rtl ? ["0%", "50%"] : ["0%", "-50%"] }}
              transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
            >
              {[0, 1, 2, 3].map((k) => (
                <span key={k} className="text-outline" style={{ WebkitTextStroke: `1px color-mix(in oklab, ${s.color} 60%, #F6ECDF)` }}>{s.flavour}</span>
              ))}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="container-page relative grid min-h-[max(42rem,calc(100svh-2.25rem))] items-center gap-4 pt-[calc(var(--header-h)+2.5rem)] pb-28 md:grid-cols-[1fr_1.05fr] md:pb-20">
        {/* ---------- Copy ---------- */}
        <motion.div style={reduce ? undefined : { y: copyY, opacity: copyOpacity }} className="relative z-10 will-change-transform text-center md:text-start">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8, ease }}
            className="mb-6 inline-flex items-center gap-3"
          >
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold" />
            <span className="eyebrow">{since}</span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold md:hidden" />
          </motion.div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={`copy-${s.id}`} exit={{ opacity: 0, y: -24, filter: "blur(8px)", transition: { duration: 0.4 } }}>
              <h1 className="text-[clamp(2.9rem,7.2vw,6.6rem)] text-balance text-ink">
                {words.map((w, k) => (
                  <span key={k} className="inline-block overflow-hidden pb-[0.12em] align-bottom [&:not(:last-child)]:me-[0.24em]">
                    <motion.span
                      className={k === words.length - 1 && words.length > 1 ? "inline-block italic gold-text" : "inline-block"}
                      initial={reduce ? false : { y: "110%", rotate: 6 }}
                      animate={{ y: 0, rotate: 0 }}
                      transition={{ delay: 0.15 + k * 0.08, duration: 0.9, ease }}
                    >
                      {w}
                    </motion.span>
                  </span>
                ))}
              </h1>
              {s.subtitle && (
                <motion.p
                  initial={reduce ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.8, ease }}
                  className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-ink-muted md:mx-0"
                >
                  {s.subtitle}
                </motion.p>
              )}
              <motion.div
                initial={reduce ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.65, duration: 0.8, ease }}
                className="mt-9 flex flex-wrap justify-center gap-3 md:justify-start"
              >
                {s.buttonText && s.buttonHref && (
                  isExternal(s.buttonHref)
                    ? <a href={s.buttonHref} target="_blank" rel="noopener" className="lux-btn">{s.buttonText}<ArrowIcon className="size-5 rtl:-scale-x-100" /></a>
                    : <Link href={s.buttonHref} className="lux-btn">{s.buttonText}<ArrowIcon className="size-5 rtl:-scale-x-100" /></Link>
                )}
                <Link href={secondary.href} className="lux-btn-ghost">{secondary.label}</Link>
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </motion.div>

        {/* ---------- Stage ---------- */}
        <motion.div style={reduce ? undefined : { y: stageY }} className="relative will-change-transform h-[52svh] min-h-[22rem] md:h-[78svh] md:max-h-[46rem]">
          <motion.div className="absolute inset-0 [perspective:1400px]" style={reduce ? undefined : { rotateY: tiltY, rotateX: tiltX }}>
            {/* halo ring */}
            <motion.div
              aria-hidden
              className="absolute top-1/2 left-1/2 aspect-square w-[78%] max-w-[34rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/25"
              animate={reduce ? undefined : { rotate: 360 }}
              transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            >
              <span className="absolute -top-1 left-1/2 size-2 rounded-full bg-gold shadow-[0_0_18px_4px_rgb(212_163_90/.6)]" />
            </motion.div>
            <div aria-hidden className="absolute top-1/2 left-1/2 aspect-square w-[58%] max-w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/5" />

            {/* floor glow */}
            <div aria-hidden className="absolute bottom-[4%] left-1/2 h-10 w-[60%] -translate-x-1/2 rounded-[100%] blur-2xl" style={{ background: `color-mix(in oklab, ${s.color} 70%, transparent)` }} />

            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={`stage-${s.id}`} className="absolute inset-0">
                {side1 && <Bottle photo={side1} cls="start-[6%] bottom-[12%] h-[58%] opacity-60 md:blur-[1.5px]" from={{ x: rtl ? 80 : -80, rotate: -18 }} to={{ rotate: -10 }} delay={0.35} reduce={reduce} lite={lite} />}
                {side2 && <Bottle photo={side2} cls="end-[6%] bottom-[12%] h-[58%] opacity-60 md:blur-[1.5px]" from={{ x: rtl ? -80 : 80, rotate: 18 }} to={{ rotate: 10 }} delay={0.45} reduce={reduce} lite={lite} />}
                {main && <Bottle photo={main} cls="left-1/2 bottom-[6%] h-[86%] -translate-x-1/2 z-10" from={{ y: 160, rotate: -14, scale: 0.8 }} to={{ rotate: 0 }} delay={0.1} reduce={reduce} lite={lite} reflect />}

                {s.fruits.map((f, k) => {
                  const p = SPOTS[k % SPOTS.length];
                  return (
                    <FruitBit key={k} kind={f} color={s.color} spot={p} index={k} rtl={rtl} sx={sx} sy={sy} reduce={reduce} />
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </div>

      {/* ---------- Scene navigation ---------- */}
      {n > 1 && (
        <div className="absolute inset-x-0 bottom-9 z-20">
          <div className="container-page flex items-center justify-center gap-6 md:justify-between">
            <div className="hidden items-baseline gap-3 font-display text-ink md:flex">
              <span className="text-4xl">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-ink-muted">/ {String(n).padStart(2, "0")}</span>
            </div>
            <div className="flex items-center gap-5">
              {scenes.map((x, k) => (
                <button
                  key={x.id} type="button" onClick={() => setI(k)} aria-current={k === i}
                  aria-label={labels.slide.replace("{n}", String(k + 1))}
                  className="group relative py-3 text-start"
                >
                  <span className={`block text-xs font-semibold tracking-[0.2em] uppercase transition-colors rtl:tracking-normal ${k === i ? "text-ink" : "text-ink-muted group-hover:text-ink"}`}>{x.flavour}</span>
                  <span className="absolute inset-x-0 bottom-0 h-px bg-white/15">
                    {k === i && (
                      <motion.span
                        key={`bar-${i}-${hold}`}
                        className="absolute inset-0 origin-left bg-gold rtl:origin-right"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: hold || reduce ? 0.3 : DURATION / 1000, ease: "linear" }}
                      />
                    )}
                  </span>
                </button>
              ))}
            </div>
            <div className="hidden gap-2 md:flex">
              <button type="button" onClick={() => go(-1)} aria-label={labels.prev} className="lux-round"><ArrowIcon className="size-4 -scale-x-100 rtl:scale-x-100" /></button>
              <button type="button" onClick={() => go(1)} aria-label={labels.next} className="lux-round"><ArrowIcon className="size-4 rtl:-scale-x-100" /></button>
            </div>
          </div>
        </div>
      )}

      {/* scroll cue */}
      <motion.div aria-hidden className="absolute bottom-28 left-1/2 hidden h-12 w-px -translate-x-1/2 overflow-hidden bg-white/10 md:block">
        <motion.span className="absolute inset-x-0 top-0 h-1/2 bg-gold" animate={reduce ? undefined : { y: ["-100%", "200%"] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }} />
      </motion.div>
    </section>
  );
}

function Bottle({ photo, cls, from, to, delay, reduce, reflect, lite }: {
  photo: HeroScene["photos"][number]; cls: string; from: Record<string, number>; to: Record<string, number>; delay: number; reduce: boolean | null; reflect?: boolean; lite?: boolean;
}) {
  const ratio = photo.width / photo.height;
  return (
    <motion.div
      className={`absolute ${cls}`}
      style={{ aspectRatio: String(ratio) }}
      initial={reduce ? false : lite ? { opacity: 0, ...from } : { opacity: 0, filter: "blur(16px)", ...from }}
      animate={lite ? { opacity: 1, x: 0, y: 0, scale: 1, ...to } : { opacity: 1, filter: "blur(0px)", x: 0, y: 0, scale: 1, ...to, transitionEnd: { filter: "none" } }}
      exit={lite ? { opacity: 0, y: -60, transition: { duration: 0.4 } } : { opacity: 0, y: -90, scale: 1.08, filter: "blur(18px)", transition: { duration: 0.55, ease: [0.55, 0, 0.75, 0] } }}
      transition={{ delay, type: "spring", stiffness: 70, damping: 15, mass: 1.1 }}
    >
      <motion.div className="relative size-full will-change-transform" animate={reduce ? undefined : { y: [0, -14, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: delay * 3 }}>
        <Image src={photo.url} alt="" fill priority sizes="(min-width: 768px) 22vw, 40vw" className="object-contain drop-shadow-[0_40px_40px_rgba(0,0,0,0.65)]" />
        {reflect && !lite && (
          <div aria-hidden className="absolute inset-x-0 top-full h-[38%] overflow-hidden opacity-30 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]">
            <div className="relative h-[263%] -scale-y-100">
              <Image src={photo.url} alt="" fill sizes="(min-width: 768px) 22vw, 40vw" className="object-contain object-bottom blur-[1px]" />
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

type Spring = ReturnType<typeof useSpring>;
function FruitBit({ kind, color, spot, index, rtl, sx, sy, reduce }: {
  kind: FruitKind; color: string; spot: (typeof SPOTS)[number]; index: number; rtl: boolean; sx: Spring; sy: Spring; reduce: boolean | null;
}) {
  const px = useTransform(sx, (v) => v * spot.d);
  const py = useTransform(sy, (v) => v * spot.d);
  const left = rtl ? 100 - spot.x : spot.x;
  return (
    <motion.div className="absolute z-20 will-change-transform" style={{ left: `${left}%`, top: `${spot.y}%`, x: reduce ? 0 : px, y: reduce ? 0 : py }}>
      <motion.div
        className="-translate-x-1/2 -translate-y-1/2"
        initial={reduce ? false : { x: `${(50 - left) * 6}%`, y: `${(55 - spot.y) * 6}%`, scale: 0, rotate: -120, opacity: 0 }}
        animate={{ x: 0, y: 0, scale: 1, rotate: spot.r, opacity: 1 }}
        exit={{ scale: 0, opacity: 0, rotate: spot.r + 90, transition: { duration: 0.35 } }}
        transition={{ delay: 0.45 + index * 0.07, type: "spring", stiffness: 90, damping: 11 }}
      >
        <motion.div
          animate={reduce ? undefined : { y: [0, -12, 0], rotate: [0, 10, 0] }}
          transition={{ duration: 4 + index * 0.7, repeat: Infinity, ease: "easeInOut" }}
          className="will-change-transform drop-shadow-[0_14px_18px_rgba(0,0,0,0.5)]"
          style={{ filter: index === 4 ? "blur(1.5px)" : undefined }}
        >
          <Fruit kind={kind} size={spot.s} color={color} />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** Slow rising specks of gold light. */
function GoldDust() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {Array.from({ length: 26 }).map((_, k) => (
        <span
          key={k}
          className="gold-dust"
          style={{
            left: `${(k * 37) % 100}%`,
            animationDelay: `${-(k * 1.7) % 14}s`,
            animationDuration: `${10 + (k % 7) * 2}s`,
            width: `${2 + (k % 3)}px`,
            height: `${2 + (k % 3)}px`,
            opacity: 0.25 + (k % 5) * 0.12,
          }}
        />
      ))}
    </div>
  );
}
