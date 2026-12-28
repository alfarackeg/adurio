"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { clsx } from "clsx";
import { useAT } from "./client-i18n";

const icons: Record<string, string> = {
  pen: "M4 20h4L19 9l-4-4L4 16v4ZM13 7l4 4M13 20h7",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2", inbox: "M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6Z",
  box: "M21 8 12 3 3 8v8l9 5 9-5V8ZM3 8l9 5 9-5M12 13v8", tag: "M20 12 12 20 4 12V4h8l8 8ZM8 8h.01", grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  home: "M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z", cup: "M5 8h12l-1.5 12h-9ZM4 8h14M12 8l2-6", star: "m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z",
  file: "M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8ZM14 3v5h5M8 13h8M8 17h6", users: "M16 20v-2a4 4 0 0 0-8 0v2M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM20 20v-2a3 3 0 0 0-2-2.8M4 20v-2a3 3 0 0 1 2-2.8",
  brush: "M9 15a3 3 0 0 0-3 3c0 1.3-1 2-2 2 1 1 2.5 1.5 4 1.5A4.5 4.5 0 0 0 12.5 17M20 3 10 13l1 1L21 4Z", shield: "M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6Z", list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
};

export function Sidebar({ items, footer, locked }: { items: { href: string; label: string; icon: string; badge?: number }[]; footer: ReactNode; locked?: boolean }) {
  const t = useAT();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || (pathname.startsWith(href + "/") && !items.some((i) => i.href !== href && i.href.startsWith(href) && pathname.startsWith(i.href))));
  return (
    <>
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-surface px-4 lg:hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-mark.svg" alt="Adurio" className="size-8" />
        <button type="button" onClick={() => setOpen((v) => !v)} className="h-9 rounded-md border border-line px-3 text-sm font-semibold" aria-expanded={open}>
          {t("Menu")}
        </button>
      </div>
      <aside className={clsx("fixed inset-y-0 start-0 z-40 flex w-64 flex-col border-e border-line bg-surface transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0", open ? "translate-x-0" : "max-lg:ltr:-translate-x-full max-lg:rtl:translate-x-full")}>
        <div className="flex h-16 items-center gap-2 border-b border-line px-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-mark.svg" alt="" className="size-8" />
          <span className="font-black">{t("Dashboard")}</span>
        </div>
        <nav className={clsx("flex-1 overflow-y-auto p-2", locked && "pointer-events-none opacity-40")}>
          {items.map((i) => (
            <Link key={i.href} href={i.href} onClick={() => setOpen(false)} className={clsx("flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-semibold transition", active(i.href) ? "bg-primary-soft text-primary-ink" : "text-ink hover:bg-muted")}>
              <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={icons[i.icon]} /></svg>
              <span className="flex-1">{i.label}</span>
              {!!i.badge && <span className="rounded-pill bg-secondary px-2 text-xs leading-5 font-bold text-white">{i.badge}</span>}
            </Link>
          ))}
        </nav>
        {footer}
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-ink/30 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}
    </>
  );
}
