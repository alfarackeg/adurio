"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Fruit, type FruitKind } from "@/components/luxe/Fruit";

type Shot = { url: string; width: number; height: number };
const SPOTS = [{ x: 16, y: 20, s: 64 }, { x: 84, y: 16, s: 56 }, { x: 10, y: 66, s: 44 }, { x: 90, y: 62, s: 50 }, { x: 50, y: 10, s: 34 }];

/**
 * Recipe visual built from the Adurio products it uses: their cut-outs rise onto a stage lit in
 * their flavour colours, with the recipe's fruit drifting around. A real recipe photo wins when present.
 */
export function RecipeStage({ image, title, shots, colors, fruits }: { image: string | null; title: string; shots: Shot[]; colors: string[]; fruits: FruitKind[] }) {
  const reduce = useReducedMotion();
  const c1 = colors[0] ?? "#EB5435";
  const c2 = colors[1] ?? c1;
  const list = shots.slice(0, 3);
  const pos = list.length >= 3 ? [-1, 0, 1] : list.length === 2 ? [-0.55, 0.55] : [0];
  return (
    <div className="relative aspect-[4/3.6] overflow-hidden rounded-[2rem] shadow-[0_0_0_1px_rgb(212_163_90/.18)_inset]"
      style={{ background: `radial-gradient(60% 60% at 30% 80%, color-mix(in oklab, ${c1} 70%, transparent), transparent 70%), radial-gradient(55% 60% at 80% 20%, color-mix(in oklab, ${c2} 50%, transparent), transparent 70%), linear-gradient(160deg, color-mix(in oklab, ${c1} 30%, #120C08), #0D0907)` }}>
      {image ? (
        <Image src={image} alt={title} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
      ) : (
        <>
          <motion.div aria-hidden className="absolute top-1/2 left-1/2 aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/20"
            animate={reduce ? undefined : { rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: "linear" }}>
            <span className="absolute top-1/2 -left-1 size-2 rounded-full bg-gold shadow-[0_0_18px_4px_rgb(212_163_90/.6)]" />
          </motion.div>
          <span aria-hidden className="absolute inset-x-[18%] bottom-[7%] h-8 rounded-[100%] bg-black/55 blur-xl" />
          {list.map((s, k) => {
            const p = pos[k];
            const centre = Math.abs(p) < 0.6 && list.length !== 2;
            return (
              <div key={s.url} className="absolute bottom-[8%] -translate-x-1/2" style={{ left: `${50 + p * 26}%`, height: centre || list.length === 1 ? "80%" : "64%", aspectRatio: String(s.width / s.height), zIndex: centre ? 2 : 1 }}>
                <motion.div className="relative size-full"
                  initial={reduce ? false : { opacity: 0, y: 90, rotate: p * 25, filter: "blur(10px)" }}
                  animate={{ opacity: 1, y: 0, rotate: p * 8, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
                  transition={{ delay: 0.2 + k * 0.14, type: "spring", stiffness: 70, damping: 13 }}>
                  <motion.div className="relative size-full" animate={reduce ? undefined : { y: [0, -10, 0] }} transition={{ duration: 4.2 + k, repeat: Infinity, ease: "easeInOut" }}>
                    <Image src={s.url} alt="" fill priority={k === 0} sizes="(min-width: 1024px) 18vw, 40vw" className="object-contain drop-shadow-[0_26px_24px_rgba(0,0,0,0.6)]" />
                  </motion.div>
                </motion.div>
              </div>
            );
          })}
          {fruits.slice(0, list.length ? 4 : 5).map((f, k) => {
            const s = list.length ? SPOTS[k] : [{ x: 50, y: 50, s: 140 }, { x: 24, y: 64, s: 70 }, { x: 76, y: 60, s: 80 }, { x: 54, y: 18, s: 46 }, { x: 30, y: 24, s: 36 }][k];
            return (
              <motion.div key={k} aria-hidden className="absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: `${s.x}%`, top: `${s.y}%` }}
                initial={reduce ? false : { scale: 0, opacity: 0, rotate: -120 }} animate={{ scale: 1, opacity: 1, rotate: k % 2 ? 14 : -14 }}
                transition={{ delay: 0.55 + k * 0.1, type: "spring", stiffness: 110, damping: 11 }}>
                <motion.div className="drop-shadow-[0_14px_14px_rgba(0,0,0,0.5)]" animate={reduce ? undefined : { y: [0, -10, 0], rotate: [0, 10, 0] }} transition={{ duration: 3.4 + k * 0.6, repeat: Infinity, ease: "easeInOut" }}>
                  <Fruit kind={f} size={s.s} color={c1} />
                </motion.div>
              </motion.div>
            );
          })}
        </>
      )}
    </div>
  );
}
