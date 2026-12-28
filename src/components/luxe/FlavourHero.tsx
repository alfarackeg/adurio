"use client";

import Image from "next/image";
import {
  motion, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue, type PanInfo,
} from "framer-motion";
import { memo, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { ArrowIcon } from "@/components/ui/icons";
import { Fruit, type FruitKind } from "./Fruit";
import { useEco } from "./useEco";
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

const arrive = "cubic-bezier(0.22, 0.75, 0.3, 1)"; // glides in from the edge where the eye can follow it, then settles
const leave = "cubic-bezier(0.5, 0, 0.85, 0.6)"; // slow start, accelerates off stage
const release = "cubic-bezier(0.3, 0.3, 0.8, 0.75)"; // carries on at the finger's speed

/**
 * Where ingredients settle (percent of the whole stage; mx is x on phones, clear of the bottle's label), and how close to the camera they are.
 * depth > 1 sits in front of the bottle, large and out of focus; depth < 1 sits behind it.
 */
const SPOTS = [
  { x: 33, mx: 19, y: 27, s: 166, r: -14, depth: 0.8, blur: 0 },
  { x: 67, mx: 82, y: 24.5, s: 136, r: 16, depth: 0.7, blur: 0 },
  { x: 64, mx: 84, y: 61, s: 182, r: -10, depth: 1.2, blur: 0 },
  { x: 36, mx: 15, y: 70, s: 130, r: 20, depth: 1.1, blur: 0 },
  { x: 93, mx: 93, y: 40, s: 260, r: 26, depth: 1.8, blur: 6 },
  { x: 1, mx: 1, y: 88, s: 196, r: -22, depth: 1.7, blur: 5 },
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
  const { eco, watch } = useEco();
  const n = scenes.length;
  const [{ i, prev, dir, seq }, setAt] = useState<{ i: number; prev: number; dir: 1 | -1; seq: number }>({ i: 0, prev: 0, dir: rtl ? -1 : 1, seq: 0 });
  const [paused, setPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [ready, setReady] = useState(false);
  // Every flavour's bottle and ingredients ("actors") stay in the page, parked beside the stage with their photos decoded,
  // so the next one slides in complete. They are moved directly, each by its own depth.
  const stage = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  const grab = useRef<number | null>(null);
  /** The finger has moved since it came down, so letting go is not a tap. */
  const dragged = useRef(false);
  const set = useCallback((k: number) => stage.current?.children[k] as HTMLElement | undefined, []);
  /** step: +1 next, -1 previous. In Arabic the next flavour comes from the left. speed: the finger's, in px/s. */
  const go = useCallback((step: 1 | -1, to?: number, speed = 0) => {
    const next = to ?? (i + step + n) % n;
    if (n < 2 || !ready || leaving.current || next === i) return;
    const from = (rtl ? -step : step) as 1 | -1;
    const turn = () => setAt((a) => ({ i: next, prev: a.i, dir: from, seq: a.seq + 1 }));
    if (reduce) return turn();
    const old = set(i);
    const incoming = set(next);
    if (!old || !incoming) return;
    leaving.current = true;
    watch(1100);
    incoming.style.visibility = "visible"; // it may be parked further away than the neighbours
    const wide = edge(old);
    const out = -from * wide;
    const x = position(old);
    place(old, x, wide);
    const duration = speed ? Math.min(360, Math.max(170, (Math.abs(out - x) / speed) * 1000)) : 400;
    const exits = actors(old).map((el) => el.animate(
      [{ transform: pose(el, x, wide) }, { transform: pose(el, out, wide, true) }],
      { duration, easing: speed ? release : leave, fill: "forwards" },
    ));

    const enter = (delay: number) => actors(incoming).forEach((el, k) => {
      el.getAnimations().forEach((a) => a.cancel());
      el.style.transform = "none";
      const main = !isPiece(el);
      el.animate(
        [{ transform: pose(el, -out, wide, true) + (main ? "" : " rotate(-70deg)") }, { transform: pose(el, 0, wide) + (main ? "" : " rotate(0deg)") }],
        { duration: main ? 720 : 860, delay: delay + (main ? 0 : k * 25), easing: arrive, fill: "backwards" },
      );
    });
    const photo = bottle(incoming)?.querySelector("img");
    const loaded = !photo || (photo.complete && photo.naturalWidth > 0);
    // Usual case: the entrance is handed over together with the exit, so nothing can come between them.
    if (loaded) enter(duration - 30);
    else actors(incoming).forEach((el) => { el.style.transform = pose(el, -out, wide, true); });
    const gone = Promise.allSettled(exits.map((a) => a.finished));
    gone.then(() => {
      leaving.current = false;
      incoming.style.visibility = "";
      // Back to the parking spot (globals.css), ready for the next visit.
      actors(old).forEach((el) => { el.getAnimations().forEach((a) => a.cancel()); el.style.transform = ""; });
    });
    // On a slow connection, wait for the photo instead of bringing in an empty stage.
    if (!loaded) Promise.race([photo.decode().catch(() => {}), new Promise((done) => setTimeout(done, 4000))]).then(() => gone).then(() => enter(0));
    // Two frames later the browser owns the movement, and rendering the new copy can't hold it up.
    requestAnimationFrame(() => requestAnimationFrame(turn));
  }, [i, n, rtl, reduce, ready, set, watch]);

  // Light mode moves the cast as a whole, so nothing may be left hanging on the separate pieces.
  useEffect(() => {
    if (eco) stage.current?.querySelectorAll<HTMLElement>("[data-depth]").forEach((el) => { el.getAnimations().forEach((a) => a.cancel()); el.style.transform = ""; });
  }, [eco]);

  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.25 });
  useEffect(() => {
    const on = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", on);
    // Fetch the other flavours once the first is up, so a swipe never waits for its photos.
    const id = setTimeout(() => setReady(true), 300);
    return () => { document.removeEventListener("visibilitychange", on); clearTimeout(id); };
  }, []);
  // Loading is not enough: phones decode a photo when it is first drawn, which shows as a bottle popping in late.
  useEffect(() => {
    if (!ready) return;
    [set((i + 1) % n), set((i - 1 + n) % n)].forEach((el) => el?.querySelectorAll("img").forEach((img) => { img.decode().catch(() => {}); }));
  }, [ready, i, n, set]);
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
    wideRef.current = edge(set(i));
    const x = position(set(i));
    place(set(i), x, wideRef.current);
    grab.current = x - p.offset.x;
  };
  const onPan = (_: PointerEvent, p: PanInfo) => {
    // A finger always slips a little while tapping.
    if (Math.hypot(p.offset.x, p.offset.y) > 10) dragged.current = true;
    if (grab.current === null) return;
    const x = grab.current + p.offset.x;
    actors(set(i)).forEach((el) => { el.style.transform = pose(el, x, wideRef.current); });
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
    actors(set(i)).forEach((el) => {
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
  const rest: Rest = useMemo(() => ({
    onPointerEnter: (e) => { if (e.pointerType === "mouse") setPaused(true); },
    onPointerLeave: () => setPaused(false),
    onFocus: (e) => { if (e.target.matches(":focus-visible")) setPaused(true); },
    onBlur: () => setPaused(false),
  }), []);

  // The previous flavour stays in the page just long enough to play its way out.
  const layers = [...(seq > 0 ? [{ s: scenes[prev], n: prev, key: seq - 1, out: true }] : []), { s: scenes[i], n: i, key: seq, out: false }];
  const phase = (out: boolean) => (out ? "is-out" : seq > 0 ? "is-in" : "");

  return (
    <motion.section
      ref={ref}
      data-eco={eco || undefined}
      className="flavour-hero relative isolate -mt-[var(--header-h)] flex flex-col md:min-h-[max(44rem,calc(100svh-2.25rem))] overflow-clip bg-background text-ink select-none"
      style={{ touchAction: "pan-y" }}
      aria-roledescription="carousel"
      aria-label={scenes[i].title}
      onPointerDownCapture={() => { dragged.current = false; }}
      onPanStart={onPanStart}
      onPan={onPan}
      onPanEnd={onPanEnd}
      onKeyDown={onKeyDown}
    >
      {/* ---------- Colour ---------- */}
      <div aria-hidden className="absolute inset-0 -z-30 isolate">
        {layers.map((l) => (
          // The old colour stays put underneath until the new one covers it.
          <div key={l.key} className={`fh-colour absolute inset-0 will-change-[opacity] ${l.key > 0 ? "is-in" : ""}`} style={{ zIndex: l.key, background: flood(l.s.color), "--from": `${dir > 0 ? 100 : 0}%` } as CSSProperties} />
        ))}
      </div>

      {/* ---------- Giant flavour name ---------- */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[calc(var(--header-h)+1.5rem)] -z-10 grid justify-items-center md:top-[15%]">
        {layers.map((l) => (
          <div key={l.key} className={`fh-word [grid-area:1/1] ${phase(l.out)}`}><BigWord text={l.s.flavour} color={l.s.color} rtl={rtl} /></div>
        ))}
      </div>

      {/* ---------- Bottle and ingredients ---------- */}
      <motion.div ref={stage} aria-hidden style={reduce || lite ? undefined : { y: stageY }} className="pointer-events-none absolute inset-x-0 top-0 h-[calc(var(--header-h)+44svh)] md:h-full">
        {scenes.map((x, at) => {
          const near = at === prev || at === (i + 1) % n || at === (i - 1 + n) % n;
          return (
            <div key={x.id} data-set={at === i ? "on" : near ? "near" : "off"} className="absolute inset-0">
              {(at === 0 || ready) && <Cast scene={x} first={at === 0} rise={seq === 0 && at === 0} lite={lite} rtl={rtl} sx={sx} sy={sy} />}
            </div>
          );
        })}
      </motion.div>

      {/* A tap on the picture opens the product; a swipe that starts on it still only changes the flavour. For mouse and touch: the copy has the same link for everyone else. */}
      {scenes[i].productHref && (
        <Link
          href={scenes[i].productHref} prefetch={false} draggable={false} tabIndex={-1} aria-hidden data-hero-tap
          onClick={(e) => { if (dragged.current || leaving.current) e.preventDefault(); }}
          className="absolute inset-x-[16%] top-(--header-h) z-[21] h-[44svh] md:inset-x-[36%] md:top-[15%] md:h-[66%]"
        />
      )}

      {/* The colour melts into the page, so the hero and the section under it read as one. */}
      <div aria-hidden className="melt-into-page absolute inset-x-0 bottom-0 -z-20 h-3/5" />
      <div aria-hidden className="melt-into-page pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-[22%]" />

      {/* ---------- Copy ---------- */}
      <motion.div style={reduce || lite ? undefined : { opacity: copyOpacity }} className="container-page relative z-20 grid pt-[calc(var(--header-h)+44svh+1.25rem)] pb-6 md:mt-auto md:pt-[var(--header-h)] md:pb-[9.5rem]">
        {layers.map(({ s, n: at, key, out }) => (
          <div
            key={key} inert={out}
            className={`fh-copy ${phase(out)} flex flex-col items-center gap-3 text-center [grid-area:1/1] md:flex-row md:items-end md:justify-between md:gap-0 md:text-start`}
          >
            <Copy s={s} at={at} since={since} productCta={productCta} rest={rest} />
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
                className={`relative size-11 overflow-hidden rounded-full border-2 transition-transform duration-300 sm:size-12 ${k === i ? "scale-115 border-white" : "border-white/25 hover:border-white/70"}`}
                style={{ background: `radial-gradient(circle at 50% 30%, color-mix(in oklab, ${x.color} 70%, white), ${x.color})` }}
              >
                {x.photo && <RailPhoto url={x.photo.url} />}
              </button>
            ))}
            <button type="button" onClick={() => go(1)} aria-label={labels.next} className="lux-round bg-black/20 max-sm:hidden!"><ArrowIcon className="size-4 rtl:-scale-x-100" /></button>
          </div>
          <span aria-hidden className="relative h-0.5 w-40 overflow-hidden rounded-full bg-white/20">
            <span key={`${seq}-${hold}`} className={`absolute inset-0 origin-left bg-white rtl:origin-right ${hold ? "" : "fh-progress"}`} style={{ animationDuration: `${AUTOPLAY}ms` }} />
          </span>
        </div>
      )}
    </motion.section>
  );
}

/** Just above the widest bottle on each screen: a bigger photo only costs memory and decoding time. */
const BOTTLE_SIZES = "(min-width: 768px) 16vw, 30vw";
/** Frappé cans are about twice as wide as a bottle of the same height. */
const CAN_SIZES = "(min-width: 768px) 30vw, 48vw";

// The pieces below are memoised so that changing flavour renders only the new copy, not every bottle and button again.

const RailPhoto = memo(function RailPhoto({ url }: { url: string }) {
  return <Image src={url} alt="" fill sizes="48px" draggable={false} className="object-contain p-1" />;
});

/** One flavour's bottle and ingredients. In light mode it moves as a single picture. */
const Cast = memo(function Cast({ scene, first, rise, lite, rtl, sx, sy }: {
  scene: FlavourScene; first: boolean; rise: boolean; lite: boolean; rtl: boolean; sx: MotionValue<number>; sy: MotionValue<number>;
}) {
  const { photo } = scene;
  return (
    <div data-cast className="absolute inset-0">
      <div className="fh-float absolute inset-0">
        {scene.fruits.map((kind, order) => <Ingredient key={order} index={order} kind={kind} lite={lite} rtl={rtl} sx={sx} sy={sy} />)}
        {photo && (
          <div data-bottle data-depth="1" className="absolute inset-x-0 top-[calc(var(--header-h)+1rem)] bottom-0 z-10 flex justify-center will-change-transform md:top-[15%] md:bottom-[19%]">
            <div className={`relative h-full ${rise ? "flavour-rise" : ""}`} style={{ aspectRatio: String(photo.width / photo.height) }}>
              <div className="absolute -bottom-6 left-1/2 h-14 w-[170%] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(var(--shade)/.5),transparent)]" />
              <div className="flavour-bob absolute inset-0">
                <Image src={photo.url} alt="" fill priority={first} loading={first ? undefined : "eager"} decoding="sync" sizes={photo.width / photo.height > 0.35 ? CAN_SIZES : BOTTLE_SIZES} draggable={false} className="object-contain md:drop-shadow-[0_30px_30px_rgb(var(--shade)/0.4)]" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

const Copy = memo(function Copy({ s, at, since, productCta, rest }: { s: FlavourScene; at: number; since: string; productCta: string; rest: Rest }) {
  return (
    <>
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
          {s.productHref && <Link href={s.productHref} prefetch={false} draggable={false} className="lux-btn-ghost whitespace-nowrap max-lg:h-12! max-lg:px-4! max-lg:text-sm">{productCta}</Link>}
        </Line>
      </div>
    </>
  );
});

/** Rich stage light in the flavour's colour. Pale flavours are deepened so white copy stays readable; the light look mixes them with ivory instead (globals.css). */
const flood = (c: string) => [
  // Shade behind the header and the rail. Part of the same picture, so the phone blends one full-screen layer and not three.
  "linear-gradient(to bottom, var(--hero-shade), transparent 9rem)",
  "linear-gradient(to top, var(--color-background), transparent 11rem)",
  `radial-gradient(75% 85% at 50% 42%, color-mix(in oklab, ${c} var(--hero-1), var(--hero-mix)) 0%, color-mix(in oklab, ${c} var(--hero-2), var(--hero-mix)) 48%, color-mix(in oklab, ${c} var(--hero-3), var(--color-background)) 100%)`,
].join(", ");

type Rest = Pick<HTMLAttributes<HTMLDivElement>, "onPointerEnter" | "onPointerLeave" | "onFocus" | "onBlur">;

/** Place in the stagger, read by the fh-* keyframes in globals.css. */
const k = (n: number) => ({ "--k": n }) as CSSProperties;

function Line({ k: order, className, rest, children }: { k: number; className: string; rest?: Rest; children: ReactNode }) {
  return <div style={k(order)} className={`fh-line ${className}`}>{rest ? <div {...rest} className="contents">{children}</div> : children}</div>;
}

type Stage = HTMLElement | null | undefined;
/** What moves in a flavour: the bottle and each ingredient, or in light mode the whole cast at once. */
const actors = (set: Stage) => Array.from(set?.querySelectorAll<HTMLElement>(set.closest("[data-eco]") ? "[data-cast]" : "[data-depth]") ?? []);
const isPiece = (el: HTMLElement) => !("bottle" in el.dataset) && !("cast" in el.dataset);
const bottle = (set: Stage) => set?.querySelector<HTMLElement>("[data-bottle]") ?? null;
/** Distance from the middle at which everything is fully off screen: the bottle with its shadow and tilted base, or the whole cast. */
const edge = (set: Stage) => {
  if (set?.closest("[data-eco]")) return window.innerWidth * 1.05;
  const box = bottle(set)?.firstElementChild as HTMLElement | null | undefined;
  return window.innerWidth / 2 + (box?.offsetWidth ?? 200) * 0.95 + (box?.offsetHeight ?? 400) * 0.08;
};
/** The distance from the middle right now, also halfway through an animation. */
const position = (set: Stage) => { const el = actors(set).find((x) => !isPiece(x)); return el ? new DOMMatrix(getComputedStyle(el).transform).m41 : 0; };
/** Freezes everything at x, dropping any running animation. */
const place = (stage: Stage, x: number, wide: number) => actors(stage).forEach((el) => {
  el.getAnimations().forEach((a) => a.cancel());
  el.style.transform = pose(el, x, wide);
});

/**
 * Where an actor is when the bottle is x px off centre. Nearer pieces travel further, so the stage has depth.
 * off: the spot out of sight that belongs to x, where slow pieces go further than their depth to clear the screen.
 */
function pose(el: HTMLElement, x: number, edge: number, off = false) {
  if ("cast" in el.dataset) return `translate3d(${x.toFixed(1)}px,0,0)`;
  const depth = Number(el.dataset.depth);
  const move = `translate3d(${(x * (off && !("bottle" in el.dataset) ? (depth > 1.5 ? 2 : 1.3) : depth)).toFixed(1)}px,0,0)`;
  if (!("bottle" in el.dataset)) return move;
  const t = Math.max(-1, Math.min(1, x / edge));
  return `${move} rotate(${(t * 9).toFixed(2)}deg) scale(${(1 - Math.abs(t) * 0.08).toFixed(3)})`;
}

function Cta({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  return /^https?:\/\//.test(href)
    ? <a href={href} target="_blank" rel="noopener" draggable={false} className={className}>{children}</a>
    : <Link href={href} prefetch={false} draggable={false} className={className}>{children}</Link>;
}

/** Latin names roll over letter by letter. Arabic letters are joined, so an Arabic name rolls word by word. */
const BigWord = memo(function BigWord({ text, color, rtl }: { text: string; color: string; rtl: boolean }) {
  const parts = rtl ? text.split(/\s+/) : Array.from(text.toUpperCase());
  const width = (rtl ? 150 : 132) / Math.max(text.length, 4);
  return (
    <div
      className="flex justify-center font-black whitespace-nowrap"
      style={{
        fontSize: `min(${width.toFixed(1)}vw, var(--word-max))`, lineHeight: rtl ? 1.5 : 1, gap: rtl ? "0.25em" : undefined,
        color: `color-mix(in oklab, ${color} 62%, var(--hero-word))`, opacity: 0.42,
      } as CSSProperties}
    >
      {parts.map((p, at) => (
        <span key={at} className="inline-block overflow-hidden">
          <span style={k(at)} className="fh-letter inline-block">{p === " " ? "\u00a0" : p}</span>
        </span>
      ))}
    </div>
  );
});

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
          {/* The glow behind a piece makes it stand out, also dark chocolate on a dark stage */}
          <div className="flavour-drift relative max-md:scale-65" style={drift(index)}>
            <div aria-hidden className="absolute -inset-[18%] bg-[radial-gradient(closest-side,rgba(255,236,205,0.34),rgba(255,236,205,0.12)_55%,transparent)]" />
            <div className={lite ? "relative" : "relative drop-shadow-[0_16px_18px_rgb(var(--shade)/0.35)]"} style={{ rotate: `${p.r}deg`, filter: p.blur && !lite ? `blur(${p.blur}px)` : undefined }}>
              <Fruit kind={kind} size={p.s} eager />
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
