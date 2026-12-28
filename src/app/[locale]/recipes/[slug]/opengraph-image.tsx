import { getTranslations } from "next-intl/server";
import { getRecipe } from "@/lib/catalog";
import { L } from "@/lib/format";
import { OG_SIZE, renderOg } from "@/lib/og";

export const alt = "Adurio";
export const size = OG_SIZE;
export const contentType = "image/png";

/** Recipe social image: its own photo, or its main product. */
export default async function OgImage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const [r, t] = await Promise.all([getRecipe(slug), getTranslations({ locale, namespace: "recipes" })]);
  const main = r?.products[0];
  return renderOg({ locale, name: r ? L(r.title, locale) : "Adurio", lineName: t("title"), color: main?.color ?? "#EB5435", img: r?.image ?? main?.image?.url });
}
