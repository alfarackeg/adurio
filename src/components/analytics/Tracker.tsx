"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { captureAttribution, track } from "@/lib/track";

/** Records a page view on every route change, tagged with the product/recipe being viewed. */
export function Tracker() {
  const pathname = usePathname();
  useEffect(() => {
    captureAttribution();
    const el = document.querySelector<HTMLElement>("[data-track-product],[data-track-recipe]");
    track("page_view", { productId: el?.dataset.trackProduct, recipeId: el?.dataset.trackRecipe });
  }, [pathname]);

  // Clicks on any WhatsApp / phone link anywhere on the site.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a");
      if (!a) return;
      const href = a.getAttribute("href") ?? "";
      const productId = a.closest<HTMLElement>("[data-product-id]")?.dataset.productId ?? document.querySelector<HTMLElement>("[data-track-product]")?.dataset.trackProduct;
      if (href.startsWith("https://wa.me/")) track("whatsapp_click", { productId });
      else if (href.startsWith("tel:")) track("call_click", { productId });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
