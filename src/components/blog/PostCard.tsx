import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { L } from "@/lib/format";
import { postDate, postLinks, readMinutes, type PostDTO } from "@/lib/blog";
import { ArrowIcon } from "@/components/ui/icons";
import { BlogCover } from "./BlogCover";

/** `wide`: picture beside the text on large screens, for the newest article. */
export async function PostCard({ post, locale, wide, priority }: { post: PostDTO; locale: string; wide?: boolean; priority?: boolean }) {
  const [t, { products }] = await Promise.all([getTranslations("blog"), postLinks(post)]);
  const title = L(post.title, locale);
  return (
    <article className={`group relative overflow-hidden rounded-[1.6rem] border border-gold/20 bg-surface transition-[border-color] duration-500 hover:border-gold/50 ${wide ? "lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-center" : "flex h-full flex-col"}`}>
      <div className={`relative overflow-hidden ${wide ? "aspect-[16/10] lg:h-full lg:min-h-[24rem] lg:aspect-auto" : "aspect-[16/10]"}`}>
        <BlogCover cover={post.cover} title={title} products={products} priority={priority} sizes={wide ? "(min-width: 1024px) 55vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"} />
      </div>
      <div className={`flex flex-1 flex-col p-6 ${wide ? "lg:p-10" : ""}`}>
        <p className="text-sm text-ink-muted"><time dateTime={post.publishedAt}>{postDate(post.publishedAt, locale)}</time> · {t("minutes", { n: readMinutes(L(post.body, locale)) })}</p>
        <h2 className={`mt-3 font-display leading-snug font-bold text-balance ${wide ? "text-3xl lg:text-4xl lg:leading-snug" : "text-2xl leading-snug"}`}>
          <Link href={`/blog/${post.slug}`} className="transition-colors after:absolute after:inset-0 group-hover:text-gold">{title}</Link>
        </h2>
        {L(post.excerpt, locale) && <p className="mt-3 line-clamp-3 leading-relaxed text-ink-muted">{L(post.excerpt, locale)}</p>}
        <p aria-hidden className="mt-auto inline-flex items-center gap-2 pt-5 font-semibold text-gold">{t("read")}<ArrowIcon className="size-4 transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" /></p>
      </div>
    </article>
  );
}
