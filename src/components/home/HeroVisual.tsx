"use client";

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import Image from "next/image";
import { useEffect } from "react";

/**
 * Floating products + drifting fruit with mouse and scroll parallax.
 * Shows the real cut-out photos when given (centre, left, right); drawn bottles otherwise.
 */
export type HeroPhoto = { url: string; width: number; height: number };
const bottles = [
  { color: "#1E88E5", label: "#0D47A1", x: "50%", y: "50%", h: 300, depth: 1, rot: -4, delay: 0 },
  { color: "#E53935", label: "#8E0000", x: "22%", y: "60%", h: 240, depth: 0.6, rot: -10, delay: 0.4 },
  { color: "#FFA000", label: "#8D5A00", x: "78%", y: "62%", h: 250, depth: 0.7, rot: 8, delay: 0.8 },
];
const fruits = [
  { kind: "berry", x: "14%", y: "22%", s: 46, depth: 1.6, delay: 0.2 },
  { kind: "kiwi", x: "84%", y: "18%", s: 58, depth: 1.3, delay: 0.6 },
  { kind: "bean", x: "8%", y: "82%", s: 30, depth: 1.8, delay: 1 },
  { kind: "mint", x: "64%", y: "12%", s: 40, depth: 1.5, delay: 1.2 },
  { kind: "bean", x: "92%", y: "84%", s: 26, depth: 2, delay: 0.3 },
  { kind: "berry", x: "36%", y: "88%", s: 34, depth: 1.4, delay: 0.9 },
] as const;

export function HeroVisual({ photos = [] }: { photos?: HeroPhoto[] }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const { scrollY } = useScroll();
  const scrollShift = useTransform(scrollY, [0, 600], [0, -60]);

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my, reduce]);

  return (
    <div className="@container relative aspect-square w-full max-w-[34rem]" aria-hidden>
      <div className="absolute inset-[8%] rounded-full bg-on-primary/10" />
      <div className="absolute inset-[22%] rounded-full bg-on-primary/10" />
      {fruits.map((f, i) => (
        <Parallax key={i} x={sx} y={sy} depth={f.depth * 40} scroll={scrollShift} style={{ left: f.x, top: f.y }} reduce={reduce}>
          <motion.div
            animate={reduce ? undefined : { y: [0, -10, 0], rotate: [0, 8, 0] }}
            transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut", delay: f.delay }}
          >
            <Fruit kind={f.kind} size={f.s} />
          </motion.div>
        </Parallax>
      ))}
      {bottles.map((b, i) => (
        <Parallax key={i} x={sx} y={sy} depth={b.depth * 24} scroll={scrollShift} style={{ left: b.x, top: b.y, zIndex: b.depth === 1 ? 2 : 1 }} reduce={reduce}>
          <motion.div
            initial={reduce ? false : { y: 60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.2 + i * 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              animate={reduce ? undefined : { y: [0, -14, 0] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: b.delay }}
              style={{ rotate: b.rot }}
            >
              {photos[i] ? <Photo photo={photos[i]} height={b.h * 1.12} /> : <Bottle color={b.color} label={b.label} height={b.h} />}
            </motion.div>
          </motion.div>
        </Parallax>
      ))}
    </div>
  );
}

type MV = ReturnType<typeof useSpring>;
function Parallax({ x, y, depth, scroll, style, children, reduce }: { x: MV; y: MV; depth: number; scroll: MV | ReturnType<typeof useTransform<number, number>>; style: React.CSSProperties; children: React.ReactNode; reduce: boolean | null }) {
  const tx = useTransform(x, (v) => v * depth);
  const ty = useTransform([y, scroll] as const, ([v, s]: number[]) => v * depth + s * (depth / 40));
  return (
    <motion.div className="absolute -translate-x-1/2 -translate-y-1/2" style={{ ...style, x: reduce ? 0 : tx, y: reduce ? 0 : ty }}>
      {children}
    </motion.div>
  );
}

/** Sized in container units, so the line-up shrinks with the visual on small screens (544px = full size). */
function Photo({ photo, height }: { photo: HeroPhoto; height: number }) {
  const w = Math.round((height * photo.width) / photo.height);
  return (
    <Image
      src={photo.url} alt="" width={w} height={Math.round(height)} sizes={`${w}px`} priority
      className="max-w-none drop-shadow-[0_24px_24px_rgba(0,0,0,0.3)]"
      style={{ width: "auto", height: `${((height / 544) * 100).toFixed(2)}cqw` }}
    />
  );
}

function Bottle({ color, label, height }: { color: string; label: string; height: number }) {
  const w = height * 0.36;
  return (
    <svg width={w} height={height} viewBox="0 0 72 200" className="drop-shadow-[0_24px_24px_rgba(0,0,0,0.25)]">
      <rect x="27" y="0" width="18" height="22" rx="3" fill="#1F1A17" />
      <path d="M28 22h16v18c0 6 20 14 20 34v112a10 10 0 0 1-10 10H18a10 10 0 0 1-10-10V74c0-20 20-28 20-34Z" fill={color} />
      <path d="M14 96h44v62H14z" fill="#FFFBF5" opacity="0.95" />
      <rect x="20" y="108" width="32" height="8" rx="4" fill={label} />
      <rect x="24" y="122" width="24" height="4" rx="2" fill={label} opacity="0.5" />
      <path d="M16 80c2-6 6-10 10-12" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.45" fill="none" />
    </svg>
  );
}

function Fruit({ kind, size }: { kind: "berry" | "kiwi" | "bean" | "mint"; size: number }) {
  if (kind === "berry")
    return (
      <svg width={size} height={size} viewBox="0 0 40 40">
        <path d="M20 38C9 32 4 22 6 14c2-6 8-7 14-5 6-2 12-1 14 5 2 8-3 18-14 24Z" fill="#E53935" />
        <path d="M12 6c4 2 6 3 8 3s4-1 8-3l-3 6h-10Z" fill="#43A047" />
        {[[14, 18], [22, 16], [18, 25], [26, 23], [12, 26], [21, 31]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.2" fill="#FFE082" />)}
      </svg>
    );
  if (kind === "kiwi")
    return (
      <svg width={size} height={size} viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="18" fill="#8D6E63" />
        <circle cx="20" cy="20" r="15.5" fill="#9CCC65" />
        <circle cx="20" cy="20" r="5" fill="#F1F8E9" />
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <ellipse key={i} cx={20 + Math.cos(a) * 8} cy={20 + Math.sin(a) * 8} rx="0.9" ry="1.8" transform={`rotate(${(a * 180) / Math.PI + 90} ${20 + Math.cos(a) * 8} ${20 + Math.sin(a) * 8})`} fill="#33691E" />;
        })}
      </svg>
    );
  if (kind === "bean")
    return (
      <svg width={size} height={size} viewBox="0 0 40 40">
        <ellipse cx="20" cy="20" rx="12" ry="17" fill="#5D4037" transform="rotate(25 20 20)" />
        <path d="M14 8c6 6 6 18 12 24" stroke="#3E2723" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </svg>
    );
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <path d="M6 34C6 16 18 6 34 6c0 16-10 28-28 28Z" fill="#43A047" />
      <path d="M8 32 30 10" stroke="#1B5E20" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
