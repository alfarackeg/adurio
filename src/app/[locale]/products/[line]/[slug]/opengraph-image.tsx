import { getProduct } from "@/lib/catalog";
import { L } from "@/lib/format";
import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Adurio";
export const size = OG_SIZE;
export const contentType = "image/png";

/** Per-product social image. */
export default async function OgImage({ params }: { params: Promise<{ locale: string; line: string; slug: string }> }) {
  const { locale, line, slug } = await params;
  const p = await getProduct(line, slug);
  return renderOg({ locale, name: p ? L(p.name, locale) : "Adurio", lineName: p ? L(p.lineName, locale) : "", color: p?.color ?? "#EB5435", img: p?.images[0]?.url });
}
