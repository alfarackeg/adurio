import Image from "next/image";
import type { CSSProperties } from "react";
import { Fruit, type FruitKind } from "@/components/luxe/Fruit";

type Shot = { url: string; width: number; height: number };
const SPOTS = [{ x: 16, y: 20, s: 84 }, { x: 84, y: 16, s: 72 }, { x: 90, y: 62, s: 64 }, { x: 10, y: 66, s: 58 }];
/** With no bottle to show, the ingredients fill the stage themselves. */
const ALONE = [{ x: 50, y: 50, s: 182 }, { x: 24, y: 64, s: 92 }, { x: 76, y: 60, s: 104 }, { x: 54, y: 18, s: 60 }, { x: 30, y: 24, s: 46 }];

/**
 * Recipe visual built from the Adurio products it uses: their cut-outs stand on a stage lit in
 * their flavour colours, with the recipe's fruit around. A real recipe photo wins when present.
 * Everything is in place from the start; the fruit only sways (.sway in globals.css).
 */
export function RecipeStage({ image, title, shots, colors, fruits }: { image: string | null; title: string; shots: Shot[]; colors: string[]; fruits: FruitKind[] }) {
  const c1 = colors[0] ?? "#EB5435";
  const c2 = colors[1] ?? c1;
  const list = shots.slice(0, 3);
  const pos = list.length >= 3 ? [-1, 0, 1] : list.length === 2 ? [-0.55, 0.55] : [0];
  const spots = list.length ? SPOTS : ALONE;
  return (
    <div className="sway-area relative aspect-[4/3.6] overflow-hidden rounded-[2rem] shadow-[0_0_0_1px_rgb(var(--gleam)/.18)_inset]"
      style={{ background: `radial-gradient(60% 60% at 30% 80%, color-mix(in oklab, ${c1} var(--pool-70), transparent), transparent 70%), radial-gradient(55% 60% at 80% 20%, color-mix(in oklab, ${c2} var(--pool-50), transparent), transparent 70%), linear-gradient(160deg, color-mix(in oklab, ${c1} var(--pool-30), var(--c-mix)), var(--color-background))` }}>
      {image ? (
        <Image src={image} alt={title} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
      ) : (
        <>
          <div aria-hidden className="absolute top-1/2 left-1/2 aspect-square w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/20" />
          <span aria-hidden className="absolute inset-x-[18%] bottom-[7%] h-8 rounded-[100%] bg-[radial-gradient(closest-side,rgb(var(--shade)/.7),transparent)]" />
          {list.map((s, k) => {
            const p = pos[k];
            const centre = Math.abs(p) < 0.6 && list.length !== 2;
            return (
              <div key={s.url} className="absolute bottom-[8%]" style={{ left: `${50 + p * 26}%`, height: centre || list.length === 1 ? "80%" : "64%", aspectRatio: String(s.width / s.height), zIndex: centre ? 2 : 1, transform: `translateX(-50%) rotate(${p * 8}deg)` }}>
                <Image src={s.url} alt="" fill priority={k === 0} sizes="(min-width: 1024px) 18vw, 40vw" className="object-contain drop-shadow-[0_26px_24px_rgb(var(--shade)/0.6)]" />
              </div>
            );
          })}
          {fruits.slice(0, spots.length).map((f, k) => (
            <div key={k} aria-hidden className="absolute z-10 -translate-x-1/2 -translate-y-1/2" style={{ left: `${spots[k].x}%`, top: `${spots[k].y}%`, rotate: `${k % 2 ? 14 : -14}deg` }}>
              <div className="sway drop-shadow-[0_14px_14px_rgb(var(--shade)/0.5)]" style={{ "--k": k } as CSSProperties}>
                <Fruit kind={f} size={spots[k].s} />
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
