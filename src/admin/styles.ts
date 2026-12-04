/** Class helpers shared by server and client admin components. */
import { clsx } from "clsx";

export const inputCls =
  "w-full rounded-md border border-line bg-surface px-3 py-2 text-sm text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60";

export function btn(variant: "primary" | "danger" | "ghost" | "outline" = "primary", className?: string) {
  return clsx(
    "inline-flex h-10 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition disabled:opacity-50",
    variant === "primary" && "bg-primary text-on-primary hover:bg-primary-ink",
    variant === "danger" && "bg-danger/10 text-danger hover:bg-danger hover:text-white",
    variant === "ghost" && "text-ink hover:bg-muted",
    variant === "outline" && "border border-line bg-surface hover:bg-muted",
    className,
  );
}
