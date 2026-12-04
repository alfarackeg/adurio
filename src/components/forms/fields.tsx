"use client";

import { clsx } from "clsx";
import type { ReactNode } from "react";

export const fieldCls = (invalid?: boolean) =>
  clsx("w-full rounded-md border bg-surface px-4 py-3 text-ink outline-none transition focus:ring-2 focus:ring-primary/20",
    invalid ? "border-danger focus:border-danger" : "border-line focus:border-primary");

export function FormField({ label, hint, error, required, children }: { label: string; hint?: string; error?: string; required?: boolean; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}{required && <span className="text-danger"> *</span>}</span>
      {children}
      {error ? <span className="mt-1 block text-sm text-danger" role="alert">{error}</span> : hint && <span className="mt-1 block text-xs text-ink-muted">{hint}</span>}
    </label>
  );
}

/** Hidden field bots fill in and people never see. */
export const Honeypot = () => (
  <div className="hidden" aria-hidden>
    <input type="text" name="website" tabIndex={-1} autoComplete="off" />
  </div>
);
