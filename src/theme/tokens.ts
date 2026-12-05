/**
 * Adurio design tokens — the ONE place to repaint the site.
 *
 * Every component uses these through CSS variables (e.g. `--brand-primary`)
 * which Tailwind exposes as utilities (`bg-primary`, `text-ink`, `rounded-card`…).
 * The admin "Brand" settings (phase 5) can override any color at runtime;
 * the values below are the defaults.
 *
 * Primary is the Adurio orange (#EB5435) from the brand roundel; the other
 * colors are still provisional. Change them here (or later in the admin) — no
 * component needs editing.
 */

export const colors = {
  /** Main brand color: buttons, links, logo */
  primary: "#EB5435",
  /** Darker shade for hover states, dark sections, footer */
  primaryInk: "#8E2E17",
  /** Very light tint of primary for soft backgrounds */
  primarySoft: "#FDE9E3",
  /** Second brand color (espresso): highlights, drops, badges */
  secondary: "#3B2418",
  secondarySoft: "#F1E6DE",
  /** Warm accent (mango) */
  accent: "#E9B824",
  accentSoft: "#FBF1D3",
  /** Berry accent for variety in tiles and decorations */
  berry: "#C2185B",
  /** Page background */
  background: "#FFFBF5",
  /** Cards and panels */
  surface: "#FFFFFF",
  /** Muted section background */
  muted: "#F5EFE6",
  /** Main text */
  ink: "#1F1A17",
  /** Secondary text */
  inkMuted: "#6B625B",
  /** Borders and dividers */
  line: "#E8DFD3",
  /** Text placed on primary/dark backgrounds */
  onPrimary: "#FFFFFF",
  /** WhatsApp brand green (used only on WhatsApp buttons) */
  whatsapp: "#25D366",
  whatsappInk: "#075E54",
  danger: "#C62828",
  success: "#2E7D32",
} as const;

export type ColorTokens = { [K in keyof typeof colors]: string };

/**
 * Dark "luxury" palette for the public site (espresso black, cream text, orange glow, champagne gold).
 * The admin panel keeps the light palette above.
 */
export const luxeColors: ColorTokens = {
  ...colors,
  primary: "#EB5435",
  primaryInk: "#B83A1F",
  primarySoft: "#3A1A10",
  secondary: "#D4A35A",
  secondarySoft: "#2A1E13",
  accent: "#D4A35A",
  accentSoft: "#2A1E13",
  background: "#0D0907",
  surface: "#171009",
  muted: "#1F160F",
  ink: "#F6ECDF",
  inkMuted: "#B5A391",
  line: "#3A2B1F",
  onPrimary: "#FFFFFF",
};

export const radius = {
  sm: "0.5rem",
  md: "0.875rem",
  card: "1.25rem",
  lg: "1.75rem",
  pill: "999px",
} as const;

export const shadow = {
  card: "0 1px 2px rgb(31 26 23 / 0.04), 0 8px 24px -12px rgb(31 26 23 / 0.18)",
  pop: "0 2px 6px rgb(31 26 23 / 0.06), 0 24px 48px -20px rgb(31 26 23 / 0.35)",
  header: "0 6px 24px -12px rgb(31 26 23 / 0.25)",
} as const;

/** Fonts are loaded with next/font in src/theme/fonts.ts; names here are for docs/admin. */
export const fonts = {
  arabic: "Alexandria",
  latin: "Outfit",
} as const;

export const layout = {
  maxWidth: "80rem",
  headerHeight: "4.5rem",
  headerHeightCompact: "3.75rem",
} as const;

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

/** Builds the `:root { --brand-…: … }` block. `overrides` come from admin settings. */
export function tokensToCss(overrides: Partial<ColorTokens> = {}, mode: "light" | "luxe" = "light"): string {
  const merged: Record<string, string> = { ...(mode === "luxe" ? luxeColors : colors) };
  // On the dark site only the brand hues can be overridden; surfaces and text stay readable.
  const allowed = mode === "luxe" ? ["primary", "primaryInk", "whatsapp", "whatsappInk"] : Object.keys(colors);
  for (const [key, value] of Object.entries(overrides)) {
    if (typeof value === "string" && /^#[0-9a-fA-F]{3,8}$/.test(value) && allowed.includes(key)) {
      merged[key] = value;
    }
  }
  const vars = [
    ...Object.entries(merged).map(([k, v]) => `--brand-${kebab(k)}:${v}`),
    ...Object.entries(radius).map(([k, v]) => `--brand-radius-${k}:${v}`),
    ...Object.entries(shadow).map(([k, v]) => `--brand-shadow-${k}:${v}`),
    `--layout-max:${layout.maxWidth}`,
    `--header-h:${layout.headerHeight}`,
    `--header-h-compact:${layout.headerHeightCompact}`,
    ...(mode === "luxe" ? ["--brand-shadow-card:0 1px 0 rgb(255 255 255 / .04) inset, 0 24px 48px -24px rgb(0 0 0 / .8)", "--brand-shadow-pop:0 30px 60px -20px rgb(0 0 0 / .85)", "--brand-shadow-header:0 10px 30px -12px rgb(0 0 0 / .8)", "color-scheme:dark"] : []),
  ];
  return `:root{${vars.join(";")}}`;
}
