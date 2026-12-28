import Image from "next/image";
import type { ProductCardDTO } from "@/lib/catalog";

/** An article's picture: its own cover, or the products it is about on a stage lit in their colours, so an article never needs a designed image. */
export function BlogCover({ cover, title, products, priority, sizes }: { cover: string | null; title: string; products: ProductCardDTO[]; priority?: boolean; sizes: string }) {
  const list = products.filter((p) => p.image?.width && p.image.height).slice(0, 3);
  const c1 = list[0]?.color ?? "#EB5435", c2 = list[1]?.color ?? "#D4A35A";
  // The first product stands in the middle.
  const at = list.length === 3 ? [0, -1, 1] : list.length === 2 ? [-0.5, 0.5] : [0];
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: `radial-gradient(55% 75% at 28% 90%, color-mix(in oklab, ${c1} var(--pool-60), transparent), transparent 72%), radial-gradient(50% 70% at 82% 15%, color-mix(in oklab, ${c2} var(--pool-45), transparent), transparent 72%), linear-gradient(160deg, color-mix(in oklab, ${c1} var(--pool-30), var(--c-mix)), var(--color-background))` }}>
      {cover ? (
        <Image src={cover} alt={title} fill priority={priority} sizes={sizes} className="object-cover" unoptimized={!/^\/|\.public\.blob\.vercel-storage\.com\//.test(cover)} />
      ) : (
        <>
          <span aria-hidden className="absolute top-1/2 left-1/2 aspect-square h-[88%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-gold/20" />
          <span aria-hidden className="absolute inset-x-[24%] bottom-[5%] h-6 rounded-[100%] bg-[radial-gradient(closest-side,rgb(var(--shade)/.5),transparent)]" />
          {list.map((p, k) => (
            <span key={p.id} className="absolute bottom-[7%]" style={{ left: `${50 + at[k] * 17}%`, height: at[k] === 0 ? "82%" : "68%", aspectRatio: String(p.image!.width! / p.image!.height!), zIndex: at[k] === 0 ? 2 : 1, transform: `translateX(-50%) rotate(${at[k] * 7}deg)` }}>
              <Image src={p.image!.url} alt="" fill priority={priority} sizes="(min-width: 1024px) 160px, 100px" className="object-contain drop-shadow-[0_20px_18px_rgb(var(--shade)/.5)]" />
            </span>
          ))}
        </>
      )}
    </div>
  );
}
