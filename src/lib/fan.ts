import type { ProductCardDTO } from "@/lib/catalog";

/** Up to `n` product cut-outs (with known sizes) for a header bottle fan, in a stable order. */
export function fanImages(products: Pick<ProductCardDTO, "name" | "image">[], locale: string, n = 3) {
  return products
    .filter((p) => p.image && p.image.kind === "CUTOUT" && p.image.width && p.image.height)
    .slice(0, n)
    .map((p) => ({ url: p.image!.url, width: p.image!.width!, height: p.image!.height!, alt: (locale === "ar" ? p.name.ar : p.name.en) || p.name.ar }));
}
