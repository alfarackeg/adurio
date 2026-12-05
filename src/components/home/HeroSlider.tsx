"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useTranslations } from "next-intl";
import { clsx } from "clsx";
import { Link } from "@/i18n/navigation";
import { buttonClass } from "@/components/ui/Button";
import { ArrowIcon } from "@/components/ui/icons";
import { HeroVisual, type HeroPhoto } from "./HeroVisual";

export type Slide = { id: string; image: string | null; title: string; subtitle: string; buttonText: string; buttonHref: string; animated: boolean; bgColor: string; photos?: HeroPhoto[] };

const isExternal = (h: string) => /^https?:\/\//.test(h);

/** Every slide gets the same lit-from-the-corner gradient, built from its own color (the brand orange by default). */
function heroBackground(color: string) {
  const c = /^#[0-9a-fA-F]{3,8}$/.test(color) ? color : "var(--color-primary)";
  const deep = color ? `color-mix(in oklab, ${c} 62%, black)` : "var(--color-primary-ink)";
  return `radial-gradient(120% 120% at 20% 10%, color-mix(in oklab, ${c} 82%, white) 0%, ${c} 38%, ${deep} 100%)`;
}

/** Admin-managed hero slider. Autoplays every 7s (paused on hover/focus or reduced motion); swipe on touch. */
export function HeroSlider({ slides, rtl, secondary }: { slides: Slide[]; rtl: boolean; secondary: { label: string; href: string } }) {
  const t = useTranslations("home");
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const n = slides.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    if (n < 2 || paused || reduce) return;
    const id = setInterval(() => go(1), 7000);
    return () => clearInterval(id);
  }, [n, paused, reduce, go]);

  const s = slides[i];
  return (
    <section className="container-page pt-2 sm:pt-4" aria-roledescription="carousel" aria-label={s.title}>
      <div
        className="relative overflow-hidden rounded-lg text-on-primary"
        style={{ background: heroBackground(s.bgColor), transition: "background 0.6s ease" }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current == null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 50) go((dx < 0 ? 1 : -1) * (rtl ? -1 : 1));
          touchX.current = null;
        }}
      >
        {/* Soft glows in the brand colors, on every slide */}
        <div className={clsx("pointer-events-none absolute -end-24 -top-24 size-72 rounded-full blur-2xl", s.bgColor ? "bg-primary/70" : "bg-secondary/80")} aria-hidden />
        <div className="pointer-events-none absolute -start-16 -bottom-20 size-64 rounded-full bg-accent/55 blur-2xl" aria-hidden />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={s.id}
            initial={reduce ? false : { opacity: 0, x: rtl ? -30 : 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: rtl ? 30 : -30 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative grid min-h-[30rem] items-center gap-6 px-6 py-12 sm:px-10 md:grid-cols-2 md:py-16 lg:px-16"
            role="group"
            aria-roledescription="slide"
            aria-label={t("slide", { n: i + 1 })}
          >
            {s.image && !s.animated && (
              <>
                <Image src={s.image} alt="" fill priority={i === 0} sizes="100vw" className="object-cover md:hidden" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-black/10 md:hidden" aria-hidden />
              </>
            )}
            <div className="relative text-center md:text-start">
              <h1 className="text-4xl leading-tight font-black text-balance sm:text-5xl lg:text-6xl">{s.title}</h1>
              {s.subtitle && <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-on-primary/85 md:mx-0">{s.subtitle}</p>}
              <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
                {s.buttonText && s.buttonHref && (isExternal(s.buttonHref) ? (
                  <a href={s.buttonHref} target="_blank" rel="noopener" className={buttonClass("light", "lg")}>{s.buttonText}<ArrowIcon className="size-5 rtl:-scale-x-100" /></a>
                ) : (
                  <Link href={s.buttonHref} className={buttonClass("light", "lg")}>{s.buttonText}<ArrowIcon className="size-5 rtl:-scale-x-100" /></Link>
                ))}
                <Link href={secondary.href} className={buttonClass("outlineLight", "lg")}>{secondary.label}</Link>
              </div>
            </div>
            <div className="relative hidden justify-center md:flex">
              {s.image && !s.animated ? (
                <div className="relative aspect-square w-full max-w-md overflow-hidden rounded-card">
                  <Image src={s.image} alt="" fill priority={i === 0} sizes="(min-width: 768px) 40vw, 1px" className="object-cover" />
                </div>
              ) : (
                <HeroVisual photos={s.photos} />
              )}
            </div>
            {s.animated && <div className="relative flex justify-center md:hidden"><HeroVisual photos={s.photos} /></div>}
          </motion.div>
        </AnimatePresence>

        {n > 1 && (
          <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-3">
            <button type="button" onClick={() => go(-1)} aria-label={t("prev")} className="grid size-9 place-items-center rounded-pill bg-on-primary/15 hover:bg-on-primary/30">
              <ArrowIcon className="size-4 -scale-x-100 rtl:scale-x-100" />
            </button>
            {slides.map((x, k) => (
              <button key={x.id} type="button" onClick={() => setI(k)} aria-label={t("slide", { n: k + 1 })} aria-current={k === i}
                className={clsx("h-2.5 rounded-pill transition-all", k === i ? "w-7 bg-on-primary" : "w-2.5 bg-on-primary/40 hover:bg-on-primary/70")} />
            ))}
            <button type="button" onClick={() => go(1)} aria-label={t("next")} className="grid size-9 place-items-center rounded-pill bg-on-primary/15 hover:bg-on-primary/30">
              <ArrowIcon className="size-4 rtl:-scale-x-100" />
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
