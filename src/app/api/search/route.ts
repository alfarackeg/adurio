import { getProducts, getRecipes } from "@/lib/catalog";

export const dynamic = "force-static";
export const revalidate = 3600;

/** Names, links and photos for the instant results in the header search. Fetched once, when a visitor opens the search. */
export async function GET() {
  const [products, recipes] = await Promise.all([getProducts(), getRecipes()]);
  return Response.json({
    products: products.map((p) => ({ line: p.line, slug: p.slug, name: p.name, lineName: p.lineName, color: p.color, image: p.image?.url ?? null })),
    recipes: recipes.map((r) => ({ slug: r.slug, title: r.title })),
  });
}
