"use client";

import Image from "next/image";
import {
  AnimatePresence, animate, motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform,
  type MotionValue, type PanInfo, type Variants,
} from "framer-motion";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { ArrowIcon } from "@/components/ui/icons";
import { Fruit, type FruitKind } from "./Fruit";
import { useLite } from "./useLite";

export type FlavourScene = {
  id: string;
  /** Copy from the admin hero slide this flavour belongs to. */
  title: string;
  subtitle: string;
  buttonText: string;
  buttonHref: string;
  flavour: string;
  lineName: string;
  productHref: string;
  color: string;
  photo: { url: string; width: number; height: number } | null;
  fruits: FruitKind[];
};

const AUTOPLAY = 6500;
/** A new swipe is ignored until the outgoing bottle has cleared the stage. */
const LOCK = 650;
const SWIPE_OFFSET = 70;
const SWIPE_VELOCITY = 450;

const arrive = [0.16, 1, 0.3, 1] as const; // fast in, long settle
const leave = [0.5, 0, 0.85, 0.6] as const; // slow start, accelerates off stage

/** Travel is +1 when the new flavour enters from the right edge, -1 from the left. */
type Travel = { dir: 1 | -1; lite: boolean; reduce: boolean };

const fade: Variants = { enter: { opacity: 0 }, show: { opacity: 1, transition: { duration: 0.3 } }, exit: { opacity: 0, transition: { duration: 0.2 } } };

const bottleMove: Variants = {
  enter: (t: Travel) => (t.reduce ? { opacity: 0 } : { x: `${t.dir * 62}vw`, rotate: t.dir * 9, scale: 0.9, opacity: 1, ...(t.lite ? {} : { filter: "blur(16px)" }) }),
  show: (t: Travel) => (t.reduce ? { opacity: 1 } : {
    x: "0vw", rotate: 0, scale: 1, opacity: 1, ...(t.lite ? {} : { filter: "blur(0px)", transitionEnd: { filter: "none" } }),
    transition: { duration: 1, delay: 0.1, ease: arrive },
  }),
  exit: (t: Travel) => (t.reduce ? { opacity: 0 } : {
    x: `${t.dir * -58}vw`, rotate: t.dir * -7, scale: 1.14, opacity: 0, ...(t.lite ? {} : { filter: "blur(14px)" }),
    transition: { duration: 0.62, ease: leave, opacity: { duration: 0.22, delay: 0.38 } },
  }),
};

const letterMove: Variants = {
  enter: { y: "105%" },
  show: (k: number) => ({ y: "0%", transition: { duration: 0.7, delay: 0.12 + k * 0.04, ease: arrive } }),
  exit: (k: number) => ({ y: "-105%", transition: { duration: 0.45, delay: k * 0.02, ease: leave } }),
};

const lineMove: Variants = {
  enter: { opacity: 0, y: 26 },
  show: (k: number) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: 0.48 + k * 0.09, ease: arrive } }),
  exit: (k: number) => ({ opacity: 0, y: -14, transition: { duration: 0.2, delay: k * 0.03 } }),
};

/**
 * Where ingredients settle (percent of the whole stage), and how close to the camera they are.
 * depth > 1 sits in front of the bottle, large and out of focus; depth < 1 sits behind it.
 */
const SPOTS = [
  { x: 34, y: 25, s: 92, r: -16, depth: 0.8, blur: 0 },
  { x: 65, y: 21, s: 74, r: 18, depth: 0.7, blur: 0 },
  { x: 63, y: 62, s: 104, r: -12, depth: 1.2, blur: 0 },
  { x: 37, y: 69, s: 66, r: 26, depth: 1.1, blur: 0 },
  { x: 93, y: 40, s: 150, r: 30, depth: 1.8, blur: 7 },
  { x: 5, y: 86, s: 130, r: -24, depth: 1.7, blur: 6 },
];

/**
 * Full-screen flavour stage. Swiping (or the rail, arrows, keyboard, autoplay) hands one bottle over to the next:
 * the old one accelerates off as the new one glides in, both on stage together for a beat, while the new colour
 * floods from the leading edge and the giant flavour name rolls over behind them.
 */
export function FlavourHero({ scenes, since, productCta, rtl, labels }: {
  scenes: FlavourScene[];
  since: string;
  productCta: string;
  rtl: boolean;
  labels: { prev: string; next: string; slide: string };
}) {
  const reduce = !!useReducedMotion();
  const lite = useLite();
  const n = scenes.length;
  const [{ i, dir, seq }, setAt] = useState<{ i: number; dir: 1 | -1; seq: number }>({ i: 0, dir: rtl ? -1 : 1, seq: 0 });
  const [paused, setPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [ready, setReady] = useState(false);
  const lockedUntil = useRef(0);
  const s = scenes[i];
  const travel: Travel = { dir, lite, reduce };

  /** step: +1 next, -1 previous. In Arabic the next flavour comes from the left. */
  const go = useCallback((step: 1 | -1, to?: number) => {
    const now = performance.now();
    if (n < 2 || now < lockedUntil.current) return;
    lockedUntil.current = now + LOCK;
    setAt((a) => {
      const next = to ?? (a.i + step + n) % n;
      return next === a.i ? a : { i: next, dir: (rtl ? -step : step) as 1 | -1, seq: a.seq + 1 };
    });
  }, [n, rtl]);

  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.25 });
  useEffect(() => {
    const on = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", on);
    // Fetch the other bottles once the first is up, so a swipe never waits for its photo.
    const id = setTimeout(() => setReady(true), 1200);
    return () => { document.removeEventListener("visibilitychange", on); clearTimeout(id); };
  }, []);
  const hold = paused || !inView || tabHidden || reduce;
  useEffect(() => {
    if (n < 2 || hold) return;
    const id = setTimeout(() => go(1), AUTOPLAY);
    return () => clearTimeout(id);
  }, [seq, n, hold, go]);

  // The stage follows the finger a little before the swipe commits.
  const drag = useMotionValue(0);
  const dragBottle = useTransform(drag, (v) => v * 0.45);
  const dragTilt = useTransform(drag, [-400, 400], [-7, 7]);
  const dragWord = useTransform(drag, (v) => v * 0.12);
  const onPan = (_: PointerEvent, p: PanInfo) => { if (!reduce) drag.set(p.offset.x); };
  const onPanEnd = (_: PointerEvent, p: PanInfo) => {
    animate(drag, 0, { type: "spring", stiffness: 180, damping: 24 });
    if (Math.abs(p.offset.x) < Math.abs(p.offset.y)) return;
    if (Math.abs(p.offset.x) < SWIPE_OFFSET && Math.abs(p.velocity.x) < SWIPE_VELOCITY) return;
    const left = p.offset.x < 0;
    go(left !== rtl ? 1 : -1);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    go((e.key === "ArrowRight") !== rtl ? 1 : -1);
  };

  // Mouse parallax and scroll
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 16 });
  const sy = useSpring(my, { stiffness: 50, damping: 16 });
  useEffect(() => {
    if (reduce || lite) return;
    const onMove = (e: PointerEvent) => { mx.set(e.clientX / window.innerWidth - 0.5); my.set(e.clientY / window.innerHeight - 0.5); };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my, reduce, lite]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const stageY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  const moves = reduce ? fade : lineMove;

  return (
    <motion.section
      ref={ref}
      className="flavour-hero relative isolate -mt-[var(--header-h)] flex flex-col md:min-h-[max(44rem,calc(100svh-2.25rem))] overflow-hidden bg-[#0D0907] text-ink select-none"
      style={{ touchAction: "pan-y" }}
      aria-roledescription="carousel"
      aria-label={s.title}
      onPan={onPan}
      onPanEnd={onPanEnd}
      onKeyDown={onKeyDown}
      onHoverStart={() => setPaused(true)}
      onHoverEnd={() => setPaused(false)}
    >
      {/* ---------- Colour ---------- */}
      <div aria-hidden className="absolute inset-0 -z-30 isolate">
        <AnimatePresence initial={false} custom={travel}>
          <motion.div
            key={seq}
            className="absolute inset-0"
            style={{ zIndex: seq, background: flood(s.color) }}
            initial={reduce ? { opacity: 0 } : { clipPath: `circle(0% at ${dir > 0 ? 100 : 0}% 92%)` }}
            animate={reduce ? { opacity: 1 } : { clipPath: `circle(150% at ${dir > 0 ? 100 : 0}% 92%)` }}
            // The old colour stays put underneath until the new one covers it.
            exit={{ opacity: 0.999, transition: { duration: 1.1 } }}
            transition={{ duration: 0.9, delay: reduce ? 0 : 0.05, ease: [0.4, 0, 0.2, 1] }}
          />
        </AnimatePresence>
      </div>
      <div aria-hidden className="absolute inset-x-0 top-0 -z-20 h-36 bg-gradient-to-b from-black/35 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-20 h-44 bg-gradient-to-t from-[#0D0907] to-transparent" />

      {/* ---------- Giant flavour name ---------- */}
      <motion.div aria-hidden style={{ x: dragWord }} className="pointer-events-none absolute inset-x-0 top-[calc(var(--header-h)+1.5rem)] -z-10 grid justify-items-center md:top-[15%]">
        <AnimatePresence initial={false}>
          <motion.div key={seq} initial="enter" animate="show" exit="exit" className="[grid-area:1/1]">
            <BigWord text={s.flavour} color={s.color} rtl={rtl} reduce={reduce} />
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* ---------- Bottle and ingredients ---------- */}
      <motion.div aria-hidden style={reduce ? undefined : { y: stageY }} className="pointer-events-none absolute inset-x-0 top-0 h-[calc(var(--header-h)+44svh)] md:h-full">
        <AnimatePresence initial={false} custom={travel}>
          <motion.div key={seq} custom={travel} initial="enter" animate="show" exit="exit" className="absolute inset-0">
            {pieces(s.fruits).map((kind, k) => (
              <Ingredient key={k} index={k} kind={kind} color={kind === "citrus" && s.fruits[0] === "mint" ? LIME : s.color} travel={travel} rtl={rtl} drag={drag} sx={sx} sy={sy} />
            ))}
            {s.photo && (
              <motion.div style={{ x: dragBottle, rotate: dragTilt }} className="absolute inset-x-0 top-[calc(var(--header-h)+1rem)] bottom-0 z-10 flex justify-center md:top-[15%] md:bottom-[19%]">
                <motion.div custom={travel} variants={bottleMove} className="relative h-full will-change-transform" style={{ aspectRatio: String(s.photo.width / s.photo.height) }}>
                  <div className="absolute -bottom-3 left-1/2 h-8 w-[130%] -translate-x-1/2 rounded-[100%] bg-black/45 blur-xl" />
                  <Image src={s.photo.url} alt="" fill priority={i === 0} loading={i === 0 ? undefined : "eager"} sizes={BOTTLE_SIZES} draggable={false} className="object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,0.4)]" />
                </motion.div>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* ---------- Copy ---------- */}
      <motion.div style={reduce ? undefined : { opacity: copyOpacity }} className="container-page relative z-20 grid pt-[calc(var(--header-h)+44svh+1.25rem)] pb-6 md:mt-auto md:pt-[var(--header-h)] md:pb-[9.5rem]">
        <AnimatePresence initial={false}>
          <motion.div
            key={seq} initial="enter" animate="show" exit="exit"
            className="flex flex-col items-center gap-3 text-center [grid-area:1/1] md:flex-row md:items-end md:justify-between md:gap-0 md:text-start"
          >
            <div className="md:w-[31%]">
              <Line k={0} moves={moves} className="flex items-center justify-center gap-3 text-sm font-semibold text-white/85 md:justify-start">
                <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span aria-hidden className="h-px w-8 bg-white/50" />
                <span>{s.lineName}</span>
              </Line>
              <Line k={1} moves={moves} className="mt-2 max-md:hidden font-display text-[clamp(2.4rem,4.6vw,4.4rem)] leading-[1.15] font-bold text-white rtl:leading-[1.4]">
                {s.flavour}
              </Line>
              <motion.h1 custom={2} variants={moves} className="mt-1 text-[clamp(1.35rem,2vw,1.9rem)] text-balance text-gold-soft">{s.title}</motion.h1>
            </div>
            <div className="md:w-[27%]">
              <Line k={2} moves={moves} className="mb-3 hidden text-sm font-semibold text-gold-soft md:block">{since}</Line>
              {s.subtitle && <Line k={3} moves={moves} className="mx-auto line-clamp-2 max-w-sm max-md:min-h-[3.1rem] text-[0.95rem] leading-relaxed text-white/90 md:mx-0 md:line-clamp-none md:text-base">{s.subtitle}</Line>}
              <Line k={4} moves={moves} className="mt-4 flex justify-center gap-2 md:mt-6 md:flex-wrap md:gap-3 md:justify-start">
                {s.buttonText && s.buttonHref && <Cta href={s.buttonHref} className="lux-btn whitespace-nowrap max-lg:h-12! max-lg:px-4! max-lg:text-sm">{s.buttonText}<ArrowIcon className="size-5 rtl:-scale-x-100" /></Cta>}
                {s.productHref && <Link href={s.productHref} draggable={false} className="lux-btn-ghost whitespace-nowrap max-lg:h-12! max-lg:px-4! max-lg:text-sm">{productCta}</Link>}
              </Line>
            </div>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* ---------- Flavour rail ---------- */}
      {n > 1 && (
        <div className="relative z-20 flex flex-col items-center gap-3 pb-7 md:absolute md:inset-x-0 md:bottom-7 md:pb-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <button type="button" onClick={() => go(-1)} aria-label={labels.prev} className="lux-round bg-black/20 max-sm:hidden!"><ArrowIcon className="size-4 -scale-x-100 rtl:scale-x-100" /></button>
            {scenes.map((x, k) => (
              <button
                key={x.id} type="button" onClick={() => go(k > i ? 1 : -1, k)} aria-current={k === i}
                aria-label={`${labels.slide.replace("{n}", String(k + 1))}: ${x.flavour}`}
                className={`relative size-11 overflow-hidden rounded-full border-2 transition-[transform,border-color] duration-300 sm:size-12 ${k === i ? "scale-115 border-white" : "border-white/25 hover:border-white/70"}`}
                style={{ background: `radial-gradient(circle at 50% 30%, color-mix(in oklab, ${x.color} 70%, white), ${x.color})` }}
              >
                {x.photo && <Image src={x.photo.url} alt="" fill sizes="48px" draggable={false} className="object-contain p-1" />}
              </button>
            ))}
            <button type="button" onClick={() => go(1)} aria-label={labels.next} className="lux-round bg-black/20 max-sm:hidden!"><ArrowIcon className="size-4 rtl:-scale-x-100" /></button>
          </div>
          <span aria-hidden className="relative h-0.5 w-40 overflow-hidden rounded-full bg-white/20">
            <motion.span
              key={`${seq}-${hold}`} className="absolute inset-0 origin-left bg-white rtl:origin-right"
              initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: hold ? 0.3 : AUTOPLAY / 1000, ease: "linear" }}
            />
          </span>
        </div>
      )}

      {ready && (
        <div aria-hidden className="pointer-events-none absolute size-px overflow-hidden opacity-0">
          {scenes.slice(1).map((x) => x.photo && <Image key={x.id} src={x.photo.url} alt="" width={x.photo.width} height={x.photo.height} sizes={BOTTLE_SIZES} loading="eager" />)}
        </div>
      )}
    </motion.section>
  );
}

/** Citrus next to mint is lime, whatever the bottle colour. */
const LIME = "#B5CC3A";

const BOTTLE_SIZES = "(min-width: 768px) 24vw, 45vw";

/** One ingredient per spot. Sparkles read as noise at this size, so real ingredients fill every place. */
const pieces = (kinds: FruitKind[]) => {
  const real = kinds.filter((k) => k !== "sparkle");
  return real.length ? SPOTS.map((_, k) => real[k % real.length]) : [];
};

/** Rich stage light in the flavour's colour. Pale flavours are deepened so white copy stays readable. */
const flood = (c: string) =>
  `radial-gradient(75% 85% at 50% 42%, color-mix(in oklab, ${c} 88%, #1a0d06) 0%, color-mix(in oklab, ${c} 68%, #140a05) 48%, color-mix(in oklab, ${c} 40%, #0D0907) 100%)`;

function Line({ k, moves, className, children }: { k: number; moves: Variants; className: string; children: ReactNode }) {
  return <motion.div custom={k} variants={moves} className={className}>{children}</motion.div>;
}

function Cta({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return /^https?:\/\//.test(href)
    ? <a href={href} target="_blank" rel="noopener" draggable={false} className={className}>{children}</a>
    : <Link href={href} draggable={false} className={className}>{children}</Link>;
}

/** Latin names roll over letter by letter. Arabic letters are joined, so an Arabic name rolls word by word. */
function BigWord({ text, color, rtl, reduce }: { text: string; color: string; rtl: boolean; reduce: boolean }) {
  const parts = rtl ? text.split(/\s+/) : Array.from(text.toUpperCase());
  const width = (rtl ? 150 : 132) / Math.max(text.length, 4);
  return (
    <div
      className="flex justify-center font-black whitespace-nowrap"
      style={{
        fontSize: `min(${width.toFixed(1)}vw, var(--word-max))`, lineHeight: rtl ? 1.5 : 1, gap: rtl ? "0.25em" : undefined,
        color: `color-mix(in oklab, ${color} 62%, white)`, opacity: 0.42,
      } as CSSProperties}
    >
      {parts.map((p, k) => (
        <span key={k} className="inline-block overflow-hidden">
          <motion.span custom={k} variants={reduce ? fade : letterMove} className="inline-block">{p === " " ? "\u00a0" : p}</motion.span>
        </span>
      ))}
    </div>
  );
}

function Ingredient({ index, kind, color, travel, rtl, drag, sx, sy }: {
  index: number; kind: FruitKind; color: string; travel: Travel; rtl: boolean; drag: MotionValue<number>; sx: MotionValue<number>; sy: MotionValue<number>;
}) {
  const p = SPOTS[index % SPOTS.length];
  const px = useTransform(() => drag.get() * 0.45 * p.depth + sx.get() * -36 * p.depth);
  const py = useTransform(() => sy.get() * -24 * p.depth);
  const far = 45 + p.depth * 35;
  // Nearer pieces travel further, so the handover has depth. Defined per piece: distance and delay both depend on the spot.
  const move: Variants = travel.reduce ? fade : {
    enter: (t: Travel) => ({ x: `${t.dir * far}vw`, rotate: p.r + t.dir * 140, opacity: 1 }),
    show: { x: "0vw", rotate: p.r, opacity: 1, transition: { duration: 1.05, delay: 0.24 + index * 0.05, ease: arrive } },
    exit: (t: Travel) => ({ x: `${-t.dir * far}vw`, rotate: p.r - t.dir * 90, opacity: 0, transition: { duration: 0.5 + 0.12 / p.depth, ease: leave, opacity: { delay: 0.4, duration: 0.2 } } }),
  };
  return (
    <motion.div
      className={`flavour-bit absolute ${p.depth > 1 ? "z-20" : "z-0"} ${p.blur ? "max-lg:hidden" : ""}`}
      style={{ left: `${rtl ? 100 - p.x : p.x}%`, top: `${p.y}%`, x: px, y: py }}
    >
      <div className="-translate-x-1/2 -translate-y-1/2">
        <motion.div custom={travel} variants={move} className="will-change-transform max-md:scale-60">
          <div className={travel.lite ? undefined : "drop-shadow-[0_16px_18px_rgba(0,0,0,0.35)]"} style={{ filter: p.blur && !travel.lite ? `blur(${p.blur}px)` : undefined }}>
            <Fruit kind={kind} size={p.s} color={color} />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
