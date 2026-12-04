# Adurio website

Marketing + ordering site for **Adurio (أدوريو)** — flavor syrups, fruit pure sauces, dessert toppings and frappé mixes.
Arabic (RTL) first, English second. Ordering is by WhatsApp and phone call.

> **Status:** Phase 1 (setup & design system). Logo and colors are **placeholders**.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in what you have
npm run dev                  # http://localhost:3000 → redirects to /ar
```

`npm run build` and `npm run lint` must pass before every commit.

## Stack

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS 4 · next-intl (`/ar`, `/en`) · Framer Motion.
Coming next: Prisma + Neon Postgres, Vercel Blob, admin dashboard.

## Change the colors, fonts or logo

| What | Where |
|---|---|
| Colors, radii, shadows | `src/theme/tokens.ts` — the only file with color values. Components use Tailwind utilities mapped to these tokens (`bg-primary`, `text-ink`, `rounded-card`…). The admin “Brand” settings will override them at runtime (phase 5). |
| Fonts | `src/theme/fonts.ts` (Arabic: Alexandria, English: Outfit — provisional) |
| Logo files | `public/brand/` — **placeholder** wordmarks (`logo-ar*.svg`, `logo-en*.svg`) and icon mark. Paths live in `src/config/site.ts`; the admin will let you upload replacements. Regenerate placeholders with `node scripts/brand/gen.mjs public/brand`. |
| Brand guide preview | `/ar/styleguide` (not indexed) shows every color with contrast ratios, type, buttons and logos. |

## Text and translations

All visible text is in `messages/ar.json` and `messages/en.json`. Components never hard-code strings.
Use logical Tailwind properties (`ms-`, `me-`, `ps-`, `start-`, `end-`) so layouts mirror in RTL.

## Project map

```
src/app/[locale]/        pages (one root layout per language)
src/components/          layout/, home/, ui/, brand/
src/config/site.ts       brand/contact/social defaults (→ database in phase 3)
src/data/catalog-nav.ts  product lines & taste groups (→ database in phase 3)
src/lib/                 settings, WhatsApp links, order list (localStorage)
src/theme/               tokens, fonts, contrast helper
src/proxy.ts             locale routing (/ → /ar)
```
