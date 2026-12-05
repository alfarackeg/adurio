import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ComponentProps, ReactNode } from "react";
import { Link } from "@/i18n/navigation";

export type ButtonVariant = "primary" | "secondary" | "outline" | "outlineLight" | "ghost" | "whatsapp" | "light";
export type ButtonSize = "sm" | "md" | "lg";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-primary text-on-primary hover:brightness-110 shadow-[0_14px_34px_-12px_rgb(235_84_53/.7)]",
  secondary: "bg-secondary text-[#1A120B] hover:brightness-110 shadow-card",
  outline: "border-2 border-primary text-primary hover:bg-primary hover:text-on-primary",
  outlineLight: "border border-gold/60 text-ink hover:bg-gold/15 hover:border-gold",
  ghost: "text-ink hover:bg-muted",
  whatsapp: "bg-whatsapp text-whatsapp-ink hover:brightness-95 shadow-card",
  light: "bg-ink text-background hover:bg-gold-soft shadow-card",
};
const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm gap-1.5",
  md: "h-11 px-5 text-[0.95rem] gap-2",
  lg: "h-13 px-7 text-base gap-2.5",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return twMerge(clsx(
    "inline-flex items-center justify-center rounded-pill font-semibold whitespace-nowrap select-none",
    "transition-[transform,background-color,color,filter,box-shadow] duration-200 active:scale-[0.97]",
    "disabled:opacity-50 disabled:pointer-events-none",
    variants[variant],
    sizes[size],
    className,
  ));
}

type Common = { variant?: ButtonVariant; size?: ButtonSize; className?: string; children: ReactNode };

/** Internal (locale-aware) link styled as a button. */
export function ButtonLink({ variant, size, className, ...props }: Common & ComponentProps<typeof Link>) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}

/** External link (WhatsApp, tel:, mailto:) styled as a button. */
export function ButtonAnchor({ variant, size, className, ...props }: Common & ComponentProps<"a">) {
  return <a className={buttonClass(variant, size, className)} {...props} />;
}

export function Button({ variant, size, className, ...props }: Common & ComponentProps<"button">) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}
