import { ImageResponse } from "next/og";
import sharp from "sharp";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getProduct } from "@/lib/catalog";
import { getSiteSettings } from "@/lib/settings";
import { siteUrl } from "@/config/site";

export const alt = "Adurio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The image renderer draws WebP photos as an empty box, so they are handed over as PNG. Null when the photo can't be read. */
async function webpAsPng(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const png = await sharp(Buffer.from(await res.arrayBuffer())).resize({ height: 720, withoutEnlargement: true }).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

/** Per-product social image: flavor color, product photo (if uploaded) and name. */
export default async function OgImage({ params }: { params: Promise<{ locale: string; line: string; slug: string }> }) {
  const { locale, line, slug } = await params;
  const [p, settings, alexandria, outfit] = await Promise.all([
    getProduct(line, slug), getSiteSettings(),
    readFile(join(process.cwd(), "assets/fonts/Alexandria.ttf")), readFile(join(process.cwd(), "assets/fonts/Outfit.ttf")),
  ]);
  const name = p ? (locale === "ar" ? p.name.ar : p.name.en) : settings.brand.name.en;
  const lineName = p ? (locale === "ar" ? p.lineName.ar : p.lineName.en) : "";
  const color = p?.color ?? "#EB5435";
  const img = p?.images[0]?.url;
  const photoUrl = img && !img.endsWith(".svg") ? (img.startsWith("http") ? img : `${siteUrl()}${img}`) : null;
  const imgSrc = photoUrl?.endsWith(".webp") ? await webpAsPng(photoUrl) : photoUrl;
  const brand = locale === "ar" ? settings.brand.name.ar : settings.brand.name.en;
  // The image renderer shapes Arabic letters but lays words out left-to-right, so Arabic word order is reversed here.
  const rtl = (s: string) => (locale === "ar" ? s.split(/\s+/).reverse().join(" ") : s);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: 70,
        background: `linear-gradient(135deg, ${color} 0%, #1F1A17 140%)`, color: "white", fontFamily: locale === "ar" ? "Alexandria" : "Outfit",
        flexDirection: locale === "ar" ? "row-reverse" : "row" }}>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 620, flex: 1, marginInlineStart: 40, alignItems: locale === "ar" ? "flex-end" : "flex-start", textAlign: locale === "ar" ? "right" : "left" }}>
          <div style={{ fontSize: 34, opacity: 0.85 }}>{rtl(lineName)}</div>
          <div style={{ fontSize: name.length > 16 ? 60 : 76, fontWeight: 900, lineHeight: 1.2, marginTop: 12, display: "flex", flexWrap: "wrap", justifyContent: locale === "ar" ? "flex-end" : "flex-start" }}>{rtl(name)}</div>
          <div style={{ fontSize: 40, marginTop: 40, padding: "10px 28px", borderRadius: 999, background: "rgba(255,255,255,0.18)" }}>{rtl(brand)}</div>
        </div>
        <div style={{ width: 420, height: 420, borderRadius: 48, background: "rgba(255,255,255,0.92)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {imgSrc ? (
            // eslint-disable-next-line jsx-a11y/alt-text
            <img src={imgSrc} width={360} height={360} style={{ objectFit: "contain" }} />
          ) : (
            <div style={{ width: 150, height: 300, borderRadius: 40, background: color, display: "flex" }} />
          )}
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Alexandria", data: alexandria, weight: 700 }, { name: "Outfit", data: outfit, weight: 700 }] },
  );
}
