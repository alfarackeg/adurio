"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import type { FruitKind } from "@/components/luxe/Fruit";

/** Where a piece sits in the picture: centre and width in % of the picture, turn in degrees. `front` pieces pass before the bottle. */
type Spot = { x: number; y: number; w: number; r: number; front?: boolean };

/**
 * Three scatters, so neighbouring cards don't repeat. Pieces are taken in order, and each scatter puts
 * the first, third and fifth on both sides, so a flavour with two ingredients is mixed all around.
 */
const SCATTERS: Spot[][] = [
  [{ x: 15, y: 20, w: 34, r: -14 }, { x: 84, y: 13, w: 23, r: 18 }, { x: 88, y: 46, w: 36, r: 10 }, { x: 11, y: 52, w: 22, r: 24 }, { x: 20, y: 85, w: 38, r: -8, front: true }, { x: 80, y: 82, w: 27, r: -20, front: true }],
  [{ x: 83, y: 19, w: 36, r: 12 }, { x: 20, y: 12, w: 22, r: -22 }, { x: 10, y: 43, w: 33, r: -10 }, { x: 90, y: 54, w: 23, r: 26 }, { x: 79, y: 86, w: 38, r: 8, front: true }, { x: 19, y: 78, w: 27, r: 16, front: true }],
  [{ x: 13, y: 31, w: 37, r: 10 }, { x: 33, y: 8, w: 19, r: -16 }, { x: 85, y: 24, w: 30, r: -12 }, { x: 89, y: 57, w: 25, r: 20 }, { x: 74, y: 88, w: 34, r: 14, front: true }, { x: 17, y: 77, w: 30, r: -18, front: true }],
];

/** One observer for every card on the page: a card's background opens as it scrolls in and is ready to open again once it has left. */
let observer: IntersectionObserver | undefined;
function watch(el: HTMLElement) {
  observer ??= new IntersectionObserver((entries) => {
    for (const e of entries) {
      const target = e.target as HTMLElement;
      if (e.intersectionRatio >= 0.3) target.dataset.open = "";
      else if (!e.isIntersecting) delete target.dataset.open;
    }
  }, { threshold: [0, 0.3] });
  observer.observe(el);
  return () => observer?.unobserve(el);
}

/** The flavour's colour and its ingredients behind (and a little in front of) the bottle on a product card. `children` is the bottle. */
export function CardFruit({ kinds, color, seed, children }: { kinds: FruitKind[]; color: string; seed: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? watch(ref.current) : undefined), []);
  const spots = SCATTERS[seed % SCATTERS.length];
  const pieces = (front: boolean) => kinds.slice(0, spots.length).map((kind, i) => {
    const s = spots[i];
    if (!!s.front !== front) return null;
    return (
      <span
        key={i} aria-hidden className="card-piece"
        style={{
          left: `${s.x}%`, top: `${s.y}%`, width: `${s.w}%`,
          "--dx": `${50 - s.x}cqw`, "--dy": `${(62 - s.y) * 1.25}cqw`, "--r": `${s.r}deg`, "--d": `${i * 50}ms`,
        } as CSSProperties}
      >
        <Image src={`/ingredients/fresh/${kind}.webp`} alt="" width={96} height={96} draggable={false} className="h-auto w-full" />
      </span>
    );
  });
  return (
    <div ref={ref} className="card-stage relative aspect-[4/5] overflow-hidden rounded-[1.2rem] bg-[#0F0A07]" style={{ "--c": color } as CSSProperties}>
      <span aria-hidden className="card-colour absolute inset-0" />
      {pieces(false)}
      {children}
      {pieces(true)}
    </div>
  );
}
