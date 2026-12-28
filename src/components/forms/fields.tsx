"use client";

import { clsx } from "clsx";
import { useEffect, useRef, type ReactNode } from "react";

export const fieldCls = (invalid?: boolean) =>
  clsx("w-full rounded-xl border bg-black/30 px-4 py-3 text-ink outline-none transition placeholder:text-ink-muted/60 focus:shadow-[0_0_0_4px_rgb(var(--gleam)/.12)]",
    invalid ? "border-danger focus:border-danger" : "border-white/10 hover:border-white/20 focus:border-gold");

export function FormField({ label, hint, error, required, children }: { label: string; hint?: string; error?: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-semibold tracking-[0.18em] text-gold-soft/90 uppercase rtl:text-sm rtl:tracking-normal">{label}{required && <span className="text-danger"> *</span>}</span>
      {children}
      {error ? <span className="mt-1 block text-sm text-danger" role="alert">{error}</span> : hint && <span className="mt-1 block text-xs text-ink-muted">{hint}</span>}
    </label>
  );
}

/** Takes the visitor to the first field that needs fixing, which may be off-screen on a phone. */
export function useFocusError(errors: Record<string, string>) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    const names = Object.keys(errors);
    const field = Array.from(form.current?.elements ?? []).find((el) => names.includes((el as HTMLInputElement).name)) as HTMLElement | undefined;
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [errors]);
  return form;
}

/** Hidden field bots fill in and people never see. */
export const Honeypot = () => (
  <div className="hidden" aria-hidden>
    <input type="text" name="website" tabIndex={-1} autoComplete="off" />
  </div>
);
