import { ImageResponse } from "next/og";
import sharp from "sharp";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getSiteSettings } from "@/lib/settings";
import { siteUrl } from "@/config/site";

export const OG_SIZE = { width: 1200, height: 630 };

/** Fetched and handed over as a small PNG: the image renderer draws WebP as an empty box, and a photo it cannot load would break the whole picture. */
async function asPng(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const png = await sharp(Buffer.from(await res.arrayBuffer())).resize({ height: 720, withoutEnlargement: true }).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

/** The picture shown when a link is shared: flavour colour, product photo and name. */
export async function renderOg({ locale, name, lineName, color, img }: { locale: string; name: string; lineName: string; color: string; img?: string | null }) {
  const [settings, alexandria, outfit] = await Promise.all([
    getSiteSettings(),
    readFile(join(process.cwd(), "assets/fonts/Alexandria.ttf")), readFile(join(process.cwd(), "assets/fonts/Outfit.ttf")),
  ]);
  const photoUrl = img && !img.endsWith(".svg") ? (img.startsWith("http") ? img : `${siteUrl()}${img}`) : null;
  const imgSrc = photoUrl ? await asPng(photoUrl) : null;
  const ar = locale === "ar";
  const brand = locale === "ar" ? settings.brand.name.ar : settings.brand.name.en;
  // The image renderer shapes Arabic letters but lays words out left-to-right, so Arabic word order is reversed here.
  const rtl = (s: string) => (locale === "ar" ? s.split(/\s+/).reverse().join(" ") : s);
  // It would also start a long reversed name from its end, so the lines are cut here, each reversed on its own.
  const size = name.length > 34 ? 54 : name.length > 16 ? 64 : 84;
  const lines: string[] = [];
  for (const w of name.split(/\s+/)) {
    if (lines.length && `${lines.at(-1)} ${w}`.length * size * 0.75 <= 640) lines[lines.length - 1] += ` ${w}`;
    else lines.push(w);
  }
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 80px",
        background: `radial-gradient(circle at ${ar ? "22%" : "78%"} 55%, ${color}, #0D0907 62%)`, color: "#F7EFE4", fontFamily: ar ? "Alexandria" : "Outfit",
        flexDirection: ar ? "row-reverse" : "row" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 640, alignItems: ar ? "flex-end" : "flex-start", textAlign: ar ? "right" : "left" }}>
          <div style={{ fontSize: 34, color: "#D4A35A" }}>{rtl(lineName)}</div>
          <div style={{ fontSize: size, fontWeight: 900, lineHeight: 1.25, marginTop: 12, display: "flex", flexDirection: "column", alignItems: ar ? "flex-end" : "flex-start" }}>
            {(ar ? lines : [name]).map((l, k) => <div key={k} style={ar ? { whiteSpace: "nowrap" } : {}}>{rtl(l)}</div>)}
          </div>
          <div style={{ width: 160, height: 2, marginTop: 34, background: "#D4A35A", display: "flex" }} />
          <div style={{ fontSize: 40, marginTop: 26, color: "#F3D9A4" }}>{rtl(brand)}</div>
        </div>
        <div style={{ width: 360, height: 630, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {/* eslint-disable-next-line jsx-a11y/alt-text, @next/next/no-img-element */}
          {imgSrc && <img src={imgSrc} width={360} height={570} style={{ objectFit: "contain" }} />}
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Alexandria", data: alexandria, weight: 700 }, { name: "Outfit", data: outfit, weight: 700 }] },
  );
}
