"use client";

import { useLayoutEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { MoonIcon, SunIcon } from "@/components/ui/icons";
import { LOOK_BAR, LOOK_KEY } from "@/theme/look";

function show(light: boolean) {
  const { dataset } = document.documentElement;
  if (light) dataset.theme = "light";
  else delete dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", light ? LOOK_BAR.light : LOOK_BAR.dark);
}

/** Switches between the dark look (what everyone starts with) and the light one, and remembers the choice on this device. */
export function ThemeToggle() {
  const t = useTranslations("common");
  // React renders <html> anew on a language switch and drops the choice with it.
  const locale = useLocale();
  useLayoutEffect(() => { try { show(localStorage.getItem(LOOK_KEY) === "light"); } catch { /* storage blocked: stay dark */ } }, [locale]);
  const flip = () => {
    const light = document.documentElement.dataset.theme !== "light";
    try { localStorage.setItem(LOOK_KEY, light ? "light" : "dark"); } catch { /* the choice lasts until the page is left */ }
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(() => show(light));
    else show(light);
  };
  return (
    <button type="button" onClick={flip} className="grid size-10 place-items-center rounded-pill hover:bg-white/[0.06]" aria-label={t("theme")} title={t("theme")}>
      <SunIcon className="theme-sun size-5" />
      <MoonIcon className="theme-moon size-5" />
    </button>
  );
}
