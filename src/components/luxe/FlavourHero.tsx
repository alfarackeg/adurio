"use client";

import Image from "next/image";
import {
  motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue, type PanInfo,
} from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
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

const AUTOPLAY = 5000;
const SWIPE_OFFSET = 60;
const SWIPE_VELOCITY = 350;

const arrive = "cubic-bezier(0.16, 1, 0.3, 1)"; // fast in, long settle
const leave = "cubic-bezier(0.5, 0, 0.85, 0.6)"; // slow start, accelerates off stage
const release = "cubic-bezier(0.3, 0.3, 0.8, 0.75)"; // carries on at the finger's speed

/**
 * Where ingredients settle (percent of the whole stage; mx is x on phones, clear of the bottle's label), and how close to the camera they are.
 * depth > 1 sits in front of the bottle, large and out of focus; depth < 1 sits behind it.
 */
const SPOTS = [
  { x: 33, mx: 19, y: 26, s: 128, r: -14, depth: 0.8, blur: 0 },
  { x: 67, mx: 82, y: 22, s: 104, r: 16, depth: 0.7, blur: 0 },
  { x: 64, mx: 84, y: 61, s: 140, r: -10, depth: 1.2, blur: 0 },
  { x: 36, mx: 15, y: 70, s: 100, r: 20, depth: 1.1, blur: 0 },
  { x: 93, mx: 93, y: 40, s: 200, r: 26, depth: 1.8, blur: 6 },
  { x: 1, mx: 1, y: 88, s: 150, r: -22, depth: 1.7, blur: 5 },
];

/**
 * Full-screen flavour stage with one bottle on it at any time. The bottle follows the finger; letting go sends it
 * off the way it was already moving, and only once it has left does the next one come in from the other edge.
 * Meanwhile the new colour floods in and the giant flavour name rolls over, so the stage is never still.
 *
 * Built to stay smooth on weak phones: every movement is a transform or opacity animation the browser runs off the
 * main thread (Web Animations and CSS keyframes), and React only renders after the bottle has set off.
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
  const [{ i, prev, dir, seq }, setAt] = useState<{ i: number; prev: number; dir: 1 | -1; seq: number }>({ i: 0, prev: 0, dir: rtl ? -1 : 1, seq: 0 });
  const [paused, setPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [ready, setReady] = useState(false);
  /** Which flavour's bottle is on stage. It trails `i` until the old bottle is out of sight. */
  const [shown, setShown] = useState(0);
  const onStage = scenes[shown];

  // The bottle and ingredients ("actors") are moved directly, each by its own depth.
  const stage = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  const grab = useRef<number | null>(null);
  /** Side the next bottle comes from, in px; null when there is no entrance to play. */
  const enterFrom = useRef<number | null>(null);
  /** step: +1 next, -1 previous. In Arabic the next flavour comes from the left. speed: the finger's, in px/s. */
  const go = useCallback((step: 1 | -1, to?: number, speed = 0) => {
    const next = to ?? (i + step + n) % n;
    if (n < 2 || leaving.current || next === i) return;
    const from = (rtl ? -step : step) as 1 | -1;
    const turn = () => setAt((a) => ({ i: next, prev: a.i, dir: from, seq: a.seq + 1 }));
    if (reduce) { turn(); setShown(next); return; }
    leaving.current = true;
    const wide = edge(stage.current);
    const out = -from * wide;
    const x = position(stage.current);
    place(stage.current, x, wide);
    const duration = speed ? Math.min(360, Math.max(170, (Math.abs(out - x) / speed) * 1000)) : 400;
    const main = bottle(stage.current);
    actors(stage.current).forEach((el) => {
      // Pieces far from the exit side would still be in view when the bottle is gone, so they fade on the way.
      const fades = el !== main;
      el.animate(
        [{ transform: pose(el, x, wide), opacity: 1 }, ...(fades ? [{ opacity: 1, offset: 0.4 }] : []), { transform: pose(el, out, wide), opacity: fades ? 0 : 1 }],
        { duration, easing: speed ? release : leave, fill: "forwards" },
      );
    });
    // Two frames later the browser owns the movement, and rendering the new copy can't hold it up.
    requestAnimationFrame(() => requestAnimationFrame(turn));
    setTimeout(() => { enterFrom.current = -out; setShown(next); }, duration + 20);
  }, [i, n, rtl, reduce]);

  // The new bottle is in the page: bring it in from the other side before the browser paints it.
  useLayoutEffect(() => {
    const from = enterFrom.current;
    leaving.current = false;
    if (from === null) return;
    enterFrom.current = null;
    const wide = edge(stage.current);
    const main = bottle(stage.current);
    actors(stage.current).forEach((el, k) => {
      el.getAnimations().forEach((a) => a.cancel());
      el.style.transform = "";
      const start = pose(el, from, wide);
      el.animate(
        el === main
          ? [{ transform: start }, { transform: "translate3d(0,0,0) rotate(0deg) scale(1)" }]
          : [{ transform: `${start} scale(0.5) rotate(-100deg)`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "translate3d(0,0,0) scale(1) rotate(0deg)", opacity: 1 }],
        { duration: el === main ? 850 : 1000, delay: el === main ? 0 : k * 35, easing: arrive, fill: "backwards" },
      );
    });
  }, [shown]);

  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.25 });
  useEffect(() => {
    const on = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", on);
    // Fetch the other bottles once the first is up, so a swipe never waits for its photo.
    const id = setTimeout(() => setReady(true), 400);
    return () => { document.removeEventListener("visibilitychange", on); clearTimeout(id); };
  }, []);
  const hold = paused || !inView || tabHidden || reduce;
  const auto = useRef<ReturnType<typeof setTimeout>>(undefined);
  const arm = useCallback(() => {
    clearTimeout(auto.current);
    if (n > 1 && !hold) auto.current = setTimeout(() => go(1), AUTOPLAY);
  }, [n, hold, go]);
  useEffect(() => { arm(); return () => clearTimeout(auto.current); }, [seq, arm]);

  const wideRef = useRef(1000);
  const onPanStart = (_: PointerEvent, p: PanInfo) => {
    if (reduce || n < 2 || leaving.current || Math.abs(p.offset.x) < Math.abs(p.offset.y)) return;
    clearTimeout(auto.current);
    wideRef.current = edge(stage.current);
    const x = position(stage.current);
    place(stage.current, x, wideRef.current);
    grab.current = x - p.offset.x;
  };
  const onPan = (_: PointerEvent, p: PanInfo) => {
    if (grab.current === null) return;
    const x = grab.current + p.offset.x;
    actors(stage.current).forEach((el) => { el.style.transform = pose(el, x, wideRef.current); });
  };
  const onPanEnd = (_: PointerEvent, p: PanInfo) => {
    const swiped = Math.abs(p.offset.x) > Math.abs(p.offset.y)
      && (Math.abs(p.offset.x) > SWIPE_OFFSET || Math.abs(p.velocity.x) > SWIPE_VELOCITY)
      // Pulled out and pushed back again: the visitor changed their mind.
      && p.offset.x * p.velocity.x >= 0;
    const grabbed = grab.current !== null;
    grab.current = null;
    if (!grabbed && !reduce) return;
    if (swiped) return go((p.offset.x < 0) !== rtl ? 1 : -1, undefined, Math.max(900, Math.abs(p.velocity.x)));
    actors(stage.current).forEach((el) => {
      const start = el.style.transform;
      el.style.transform = "";
      el.animate([{ transform: start }, { transform: pose(el, 0, 1) }], { duration: 450, easing: arrive });
    });
    arm();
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

  // Autoplay waits only while the visitor is on a button, so a mouse resting on the stage doesn't freeze it.
  const rest: Rest = {
    onPointerEnter: (e) => { if (e.pointerType === "mouse") setPaused(true); },
    onPointerLeave: () => setPaused(false),
    onFocus: (e) => { if (e.target.matches(":focus-visible")) setPaused(true); },
    onBlur: () => setPaused(false),
  };

  // The previous flavour stays in the page just long enough to play its way out.
  const layers = [...(seq > 0 ? [{ s: scenes[prev], n: prev, key: seq - 1, out: true }] : []), { s: scenes[i], n: i, key: seq, out: false }];
  const phase = (out: boolean) => (out ? "is-out" : seq > 0 ? "is-in" : "");

  return (
    <motion.section
      ref={ref}
      className="flavour-hero relative isolate -mt-[var(--header-h)] flex flex-col md:min-h-[max(44rem,calc(100svh-2.25rem))] overflow-hidden bg-[#0D0907] text-ink select-none"
      style={{ touchAction: "pan-y" }}
      aria-roledescription="carousel"
      aria-label={scenes[i].title}
      onPanStart={onPanStart}
      onPan={onPan}
      onPanEnd={onPanEnd}
      onKeyDown={onKeyDown}
    >
      {/* ---------- Colour ---------- */}
      <div aria-hidden className="absolute inset-0 -z-30 isolate">
        {layers.map((l) => (
          // The old colour stays put underneath until the new one covers it.
          <div key={l.key} className={`fh-colour absolute inset-0 ${l.key > 0 ? "is-in" : ""}`} style={{ zIndex: l.key, background: flood(l.s.color), "--from": `${dir > 0 ? 100 : 0}%` } as CSSProperties} />
        ))}
      </div>
      <div aria-hidden className="absolute inset-x-0 top-0 -z-20 h-36 bg-gradient-to-b from-black/35 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-20 h-44 bg-gradient-to-t from-[#0D0907] to-transparent" />

      {/* ---------- Giant flavour name ---------- */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[calc(var(--header-h)+1.5rem)] -z-10 grid justify-items-center md:top-[15%]">
        {layers.map((l) => (
          <div key={l.key} className={`fh-word [grid-area:1/1] ${phase(l.out)}`}><BigWord text={l.s.flavour} color={l.s.color} rtl={rtl} /></div>
        ))}
      </div>

      {/* ---------- Bottle and ingredients ---------- */}
      <motion.div ref={stage} aria-hidden style={reduce || lite ? undefined : { y: stageY }} className="pointer-events-none absolute inset-x-0 top-0 h-[calc(var(--header-h)+44svh)] md:h-full">
        {onStage.fruits.map((kind, k) => (
          <Ingredient key={`${shown}-${k}`} index={k} kind={kind} lite={lite} rtl={rtl} sx={sx} sy={sy} />
        ))}
        {onStage.photo && (
          <div key={shown} data-bottle data-depth="1" className="absolute inset-x-0 top-[calc(var(--header-h)+1rem)] bottom-0 z-10 flex justify-center will-change-transform md:top-[15%] md:bottom-[19%]">
            <div className={`relative h-full ${seq === 0 ? "flavour-rise" : ""}`} style={{ aspectRatio: String(onStage.photo.width / onStage.photo.height) }}>
              <div className="absolute -bottom-6 left-1/2 h-14 w-[170%] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(0_0_0/.5),transparent)]" />
              <div className="flavour-bob absolute inset-0">
                <Image src={onStage.photo.url} alt="" fill priority={shown === 0} loading={shown === 0 ? undefined : "eager"} decoding="sync" sizes={BOTTLE_SIZES} draggable={false} className="object-contain md:drop-shadow-[0_30px_30px_rgba(0,0,0,0.4)]" />
              </div>
            </div>
          </div>
        )}
      </motion.div>

      {/* ---------- Copy ---------- */}
      <motion.div style={reduce || lite ? undefined : { opacity: copyOpacity }} className="container-page relative z-20 grid pt-[calc(var(--header-h)+44svh+1.25rem)] pb-6 md:mt-auto md:pt-[var(--header-h)] md:pb-[9.5rem]">
        {layers.map(({ s, n: at, key, out }) => (
          <div
            key={key} inert={out}
            className={`fh-copy ${phase(out)} flex flex-col items-center gap-3 text-center [grid-area:1/1] md:flex-row md:items-end md:justify-between md:gap-0 md:text-start`}
          >
            <div className="md:w-[31%]">
              <Line k={0} className="flex items-center justify-center gap-3 text-sm font-semibold text-white/85 md:justify-start">
                <span className="tabular-nums">{String(at + 1).padStart(2, "0")}</span>
                <span aria-hidden className="h-px w-8 bg-white/50" />
                <span>{s.lineName}</span>
              </Line>
              <Line k={1} className="mt-2 max-md:hidden font-display text-[clamp(2.4rem,4.6vw,4.4rem)] leading-[1.15] font-bold text-white rtl:leading-[1.4]">
                {s.flavour}
              </Line>
              <h1 style={k(2)} className="fh-line mt-1 text-[clamp(1.35rem,2vw,1.9rem)] text-balance text-gold-soft">{s.title}</h1>
            </div>
            <div className="md:w-[27%]">
              <Line k={2} className="mb-3 hidden text-sm font-semibold text-gold-soft md:block">{since}</Line>
              {s.subtitle && <Line k={3} className="mx-auto line-clamp-2 max-w-sm max-md:min-h-[3.1rem] text-[0.95rem] leading-relaxed text-white/90 md:mx-0 md:line-clamp-none md:text-base">{s.subtitle}</Line>}
              <Line k={4} rest={rest} className="mt-4 flex justify-center gap-2 md:mt-6 md:flex-wrap md:gap-3 md:justify-start">
                {s.buttonText && s.buttonHref && <Cta href={s.buttonHref} className="lux-btn whitespace-nowrap max-lg:h-12! max-lg:px-4! max-lg:text-sm">{s.buttonText}<ArrowIcon className="size-5 rtl:-scale-x-100" /></Cta>}
                {s.productHref && <Link href={s.productHref} draggable={false} className="lux-btn-ghost whitespace-nowrap max-lg:h-12! max-lg:px-4! max-lg:text-sm">{productCta}</Link>}
              </Line>
            </div>
          </div>
        ))}
      </motion.div>

      {/* ---------- Flavour rail ---------- */}
      {n > 1 && (
        <div className="relative z-20 flex flex-col items-center gap-3 pb-7 md:absolute md:inset-x-0 md:bottom-7 md:pb-0">
          <div {...rest} className="flex items-center gap-2 sm:gap-3">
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
            <span key={`${seq}-${hold}`} className={`absolute inset-0 origin-left bg-white rtl:origin-right ${hold ? "" : "fh-progress"}`} style={{ animationDuration: `${AUTOPLAY}ms` }} />
          </span>
        </div>
      )}

      {ready && (
        <div aria-hidden className="pointer-events-none absolute size-px overflow-hidden opacity-0">
          {scenes.slice(1).map((x) => x.photo && <Image key={x.id} src={x.photo.url} alt="" width={x.photo.width} height={x.photo.height} sizes={BOTTLE_SIZES} loading="eager" />)}
          {scenes.slice(1).flatMap((x) => [...new Set(x.fruits)].map((f) => <Fruit key={`${x.id}-${f}`} kind={f} size={SPOTS[0].s} eager />))}
        </div>
      )}
    </motion.section>
  );
}

const BOTTLE_SIZES = "(min-width: 768px) 24vw, 45vw";

/** Rich stage light in the flavour's colour. Pale flavours are deepened so white copy stays readable. */
const flood = (c: string) =>
  `radial-gradient(75% 85% at 50% 42%, color-mix(in oklab, ${c} 88%, #1a0d06) 0%, color-mix(in oklab, ${c} 68%, #140a05) 48%, color-mix(in oklab, ${c} 40%, #0D0907) 100%)`;

type Rest = Pick<HTMLAttributes<HTMLDivElement>, "onPointerEnter" | "onPointerLeave" | "onFocus" | "onBlur">;

/** Place in the stagger, read by the fh-* keyframes in globals.css. */
const k = (n: number) => ({ "--k": n }) as CSSProperties;

function Line({ k: order, className, rest, children }: { k: number; className: string; rest?: Rest; children: ReactNode }) {
  return <div style={k(order)} className={`fh-line ${className}`}>{rest ? <div {...rest} className="contents">{children}</div> : children}</div>;
}

const actors = (stage: HTMLElement | null) => Array.from(stage?.querySelectorAll<HTMLElement>("[data-depth]") ?? []);
const bottle = (stage: HTMLElement | null) => stage?.querySelector<HTMLElement>("[data-bottle]") ?? null;
/** Distance from the middle at which the bottle is fully off screen. */
const edge = (stage: HTMLElement | null) => window.innerWidth / 2 + ((bottle(stage)?.firstElementChild as HTMLElement | null)?.offsetWidth ?? 200) * 0.75;
/** The bottle's distance from the middle right now, also halfway through an animation. */
const position = (stage: HTMLElement | null) => { const b = bottle(stage); return b ? new DOMMatrix(getComputedStyle(b).transform).m41 : 0; };
/** Freezes everything at x, dropping any running animation. */
const place = (stage: HTMLElement | null, x: number, wide: number) => actors(stage).forEach((el) => {
  el.getAnimations().forEach((a) => a.cancel());
  el.style.transform = pose(el, x, wide);
});

/** Where an actor is when the bottle is x px off centre. Nearer pieces travel further, so the stage has depth. */
function pose(el: HTMLElement, x: number, edge: number) {
  const move = `translate3d(${(x * Number(el.dataset.depth)).toFixed(1)}px,0,0)`;
  if (!("bottle" in el.dataset)) return move;
  const t = Math.max(-1, Math.min(1, x / edge));
  return `${move} rotate(${(t * 9).toFixed(2)}deg) scale(${(1 - Math.abs(t) * 0.08).toFixed(3)})`;
}

function Cta({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return /^https?:\/\//.test(href)
    ? <a href={href} target="_blank" rel="noopener" draggable={false} className={className}>{children}</a>
    : <Link href={href} draggable={false} className={className}>{children}</Link>;
}

/** Latin names roll over letter by letter. Arabic letters are joined, so an Arabic name rolls word by word. */
function BigWord({ text, color, rtl }: { text: string; color: string; rtl: boolean }) {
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
      {parts.map((p, at) => (
        <span key={at} className="inline-block overflow-hidden">
          <span style={k(at)} className="fh-letter inline-block">{p === " " ? "\u00a0" : p}</span>
        </span>
      ))}
    </div>
  );
}

/** Idle drift, different for every spot so the pieces never move in step. */
const drift = (k: number) => ({
  "--dx": `${[14, -16, 18, -12, -22, 20][k % 6]}px`, "--dy": `${[-22, -18, 20, -20, 26, -24][k % 6]}px`, "--dr": `${[12, -14, 10, -16, 9, -8][k % 6]}deg`,
  animationDuration: `${3.4 + (k % 3) * 0.7}s`, animationDelay: `${k * -1.3}s`,
}) as CSSProperties;

function Ingredient({ index, kind, lite, rtl, sx, sy }: { index: number; kind: FruitKind; lite: boolean; rtl: boolean; sx: MotionValue<number>; sy: MotionValue<number> }) {
  const p = SPOTS[index % SPOTS.length];
  const px = useTransform(sx, (v) => v * -36 * p.depth);
  const py = useTransform(sy, (v) => v * -24 * p.depth);
  return (
    <div
      data-depth={p.depth}
      className={`absolute left-(--mx) will-change-transform md:left-(--x) ${p.depth > 1 ? "z-20" : "z-0"} ${p.blur ? "max-lg:hidden" : ""}`}
      style={{ "--x": `${rtl ? 100 - p.x : p.x}%`, "--mx": `${rtl ? 100 - p.mx : p.mx}%`, top: `${p.y}%` } as CSSProperties}
    >
      <motion.div style={lite ? undefined : { x: px, y: py }}>
        <div className="-translate-x-1/2 -translate-y-1/2">
          <div className="flavour-drift max-md:scale-60" style={drift(index)}>
            <div className={lite ? undefined : "drop-shadow-[0_16px_18px_rgba(0,0,0,0.35)]"} style={{ rotate: `${p.r}deg`, filter: p.blur && !lite ? `blur(${p.blur}px)` : undefined }}>
              <Fruit kind={kind} size={p.s} eager />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
