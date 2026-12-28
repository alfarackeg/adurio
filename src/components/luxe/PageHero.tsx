import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

const at = (seconds: number) => ({ "--at": `${seconds}s` }) as CSSProperties;

/**
 * Cinematic header for inner pages: a glow in the page's colour, a slowly turning gold ring,
 * a giant outlined word behind, rising gold dust, and a title that reveals word by word.
 * `aside` (e.g. a fan of bottles) sits on the end side on large screens.
 * All motion is CSS (".in-*" in globals.css), so it starts with the first paint and never competes with scrolling.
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
  const words = title.split(/\s+/).filter(Boolean);
  const last = words.length > 1 ? words.length - 1 : -1;
  const after = words.length * 0.08;

  return (
    <section className="relative isolate -mt-[var(--header-h)] overflow-hidden pt-[var(--header-h)]">
      <div
        aria-hidden className="in-fade absolute inset-0 -z-20"
        style={{ background: `radial-gradient(60% 90% at 75% 30%, color-mix(in oklab, ${color} 38%, transparent), transparent 70%), radial-gradient(40% 60% at 10% 0%, rgb(212 163 90 / .10), transparent 70%)` }}
      />
      <div aria-hidden className="absolute -end-40 -top-40 -z-10 aspect-square w-[44rem] rounded-full border border-gold/15 motion-safe:animate-[spin_80s_linear_infinite]">
        <span className="absolute top-1/2 -left-1 size-2 rounded-full bg-gold shadow-[0_0_20px_4px_rgb(212_163_90/.6)]" />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {Array.from({ length: 14 }, (_, k) => (
          <span key={k} className="gold-dust" style={{
            left: `${(k * 41) % 100}%`, animationDelay: `${-(k * 1.9) % 14}s`, animationDuration: `${11 + (k % 6) * 2}s`,
            width: `${2 + (k % 3)}px`, height: `${2 + (k % 3)}px`, opacity: 0.2 + (k % 5) * 0.1,
          }} />
        ))}
      </div>
      {/* Sized by its length so the whole word fits beside the text instead of running through it. */}
      {ghost && (
        <p aria-hidden style={{ fontSize: `min(15rem, 17vw, ${Math.round(110 / ghost.length)}vw)` }}
          className="text-outline pointer-events-none absolute end-6 bottom-2 -z-10 hidden font-display leading-none whitespace-nowrap italic opacity-50 select-none md:block">
          <span dir="ltr" className="inline-block">{ghost}</span>
        </p>
      )}

      <div className="container-page relative pt-8 pb-14 sm:pb-20">
        {crumbs}
        <div className={`grid items-center gap-10 ${aside ? "lg:grid-cols-[1.1fr_1fr]" : ""}`}>
          <div className="pt-10 sm:pt-14">
            {eyebrow && (
              <p className="in-up eyebrow flex items-center gap-4" style={at(0.05)}>
                <span className="h-px w-10 bg-gold/70" />{eyebrow}
              </p>
            )}
            <h1 className="mt-5 text-[clamp(2.8rem,7vw,6rem)] leading-[1.02] text-balance rtl:mt-1 rtl:leading-[1.45]" aria-label={title}>
              {words.map((w, k) => (
                <span key={k} aria-hidden className="-mx-[0.12em] -my-[0.4em] inline-block overflow-hidden px-[0.12em] pt-[0.4em] pb-[0.52em] align-bottom [&:not(:last-child)]:me-[0.12em]">
                  <span className={`in-word inline-block ${k === last ? "gold-text italic" : ""}`} style={at(0.1 + k * 0.08)}>{w}</span>
                </span>
              ))}
            </h1>
            {subtitle && <p className="in-up mt-5 max-w-xl text-lg text-ink-muted" style={at(0.25 + after)}>{subtitle}</p>}
            {children && <div className="in-up mt-8" style={at(0.35 + after)}>{children}</div>}
          </div>
          {aside && <div className="relative hidden lg:block">{aside}</div>}
        </div>
      </div>
      <div className="hairline absolute inset-x-0 bottom-0" />
    </section>
  );
}

/** A fan of up to three product photos for a page header: the centre one floats, the sides tilt out. */
export function BottleFan({ images, color }: { images: { url: string; width: number; height: number; alt: string }[]; color: string }) {
  const pos = images.length >= 3 ? [-1, 0, 1] : images.length === 2 ? [-0.6, 0.6] : [0];
  return (
    <div className="relative mx-auto h-[26rem] max-w-[30rem]">
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-40" style={{ background: `radial-gradient(closest-side, color-mix(in oklab, ${color} 55%, transparent), transparent)` }} />
      {images.slice(0, 3).map((im, k) => {
        const p = pos[k];
        const centre = p === 0 || images.length === 1;
        return (
          <div key={im.url} className="absolute bottom-6 -translate-x-1/2" style={{ left: `${50 + p * 26}%`, height: centre ? "92%" : "70%", aspectRatio: String(im.width / im.height), zIndex: centre ? 2 : 1 }}>
            <div className="in-up size-full" style={{ ...at(0.15 + k * 0.1), "--rise": "4rem" } as CSSProperties}>
              <div className="size-full" style={{ transform: `rotate(${p * 9}deg)` }}>
                <div className="float-y relative size-full" style={{ "--float": centre ? "-14px" : "-8px", "--float-t": `${4 + k}s` } as CSSProperties}>
                  <Image src={im.url} alt={im.alt} fill priority={centre} sizes="(min-width: 1024px) 18vw, 1px" className="object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,0.6)]" />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
