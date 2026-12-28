import { getTranslations } from "next-intl/server";
import { getPosts, postLinks } from "@/lib/blog";
import { L } from "@/lib/format";
import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Adurio";
export const size = OG_SIZE;
export const contentType = "image/png";

/** Article social image: its own cover, or its first product. */
export default async function OgImage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const [posts, t] = await Promise.all([getPosts(), getTranslations({ locale, namespace: "blog" })]);
  const p = posts.find((x) => x.slug === slug);
  const main = p && (await postLinks(p)).products[0];
  return renderOg({ locale, name: p ? L(p.title, locale) : "Adurio", lineName: t("title"), color: main?.color ?? "#EB5435", img: p?.cover ?? main?.image?.url });
}
