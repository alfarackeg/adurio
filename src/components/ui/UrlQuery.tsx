"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useLayoutEffect } from "react";

function Reader({ onChange }: { onChange: (params: URLSearchParams) => void }) {
  const params = useSearchParams();
  useLayoutEffect(() => {
    // The router catches up a moment after replaceQuery(); a value the address bar has already left behind is ignored.
    if (params.toString() === new URLSearchParams(window.location.search).toString()) onChange(new URLSearchParams(params));
  }, [params, onChange]);
  return null;
}

/** Reports the URL's query on load and on every navigation, while the page around it stays static. `onChange` must be stable. */
export function UrlQuery({ onChange }: { onChange: (params: URLSearchParams) => void }) {
  return <Suspense fallback={null}><Reader onChange={onChange} /></Suspense>;
}

/** Puts filters in the address bar (shareable, kept on Back) without a navigation. */
export function replaceQuery(patch: Record<string, string | undefined>) {
  const sp = new URLSearchParams(window.location.search);
  for (const [k, v] of Object.entries(patch)) {
    if (v) sp.set(k, v);
    else sp.delete(k);
  }
  const s = sp.toString();
  window.history.replaceState(null, "", `${window.location.pathname}${s ? `?${s}` : ""}`);
}

export const chipClass = (active: boolean) =>
  `inline-flex h-10 shrink-0 cursor-pointer items-center rounded-pill border px-4 text-sm font-semibold transition-colors ${active
    ? "border-gold bg-gold/15 text-gold-soft shadow-[0_0_24px_-6px_rgb(var(--gleam)/.6)]"
    : "border-white/10 bg-white/[0.03] text-ink-muted hover:border-gold/60 hover:text-ink"}`;
