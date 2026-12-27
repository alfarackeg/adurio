# Adurio website

Marketing + ordering site for **Adurio (أدوريو)** — flavor syrups, fruit pure sauces, dessert toppings and frappé mixes.
Arabic (RTL) first at `/ar`, English at `/en`. Ordering is by **WhatsApp and phone** — there is no online payment.

Everything a non-developer needs to change (products, prices, photos, homepage, texts, logo, colors, contact
details, WhatsApp messages, pixels) is edited in the **admin dashboard at `/admin`**.

## How ordering works

1. Visitors add products to an **order list** (kept in their browser).
2. On `/order` they fill in name, mobile, governorate (all 27), address and customer type.
3. The order is **saved to the database first** (it shows up in Admin → Inbox with a reference like `AD-261204-K7QX`),
   then WhatsApp opens with the full order already written. A thank-you screen shows the reference number.
4. Product pages also have a direct “Order on WhatsApp” button and a call button.

Wholesale requests (`/wholesale`), contact messages (`/contact`) and newsletter signups are saved the same way.

## Run locally

```bash
npm install
cp .env.example .env.local      # fill in DATABASE_URL, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npx prisma migrate deploy       # create the tables
npm run db:seed                 # categories, 49 products, recipes, FAQ, pages, owner account
npm run dev                     # http://localhost:3000 → /ar
```

Admin: http://localhost:3000/admin — sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`, then choose a new password.

`npm run build` and `npm run lint` must pass before every commit.

## Environment variables

| Variable | Required | What it is |
|---|---|---|
| `DATABASE_URL` | yes | Postgres connection string (Neon on Vercel). |
| `DATABASE_URL_UNPOOLED` | no | Direct connection used for migrations (Neon sets it automatically). Falls back to `DATABASE_URL`. |
| `AUTH_SECRET` | yes | 32+ random characters for signing admin sessions (`openssl rand -base64 48`). |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | yes | First owner account. Must change the password at first login. |
| `BLOB_READ_WRITE_TOKEN` | for uploads | Vercel Blob token. Without it, uploads only work in local development. |
| `NEXT_PUBLIC_SITE_URL` | recommended | Public URL, e.g. `https://adurio.vercel.app`. Defaults to the Vercel production domain. |
| `CONTACT_WHATSAPP`, `CONTACT_PHONE`, `CONTACT_EMAIL` | optional | First-run defaults; afterwards edit them in Admin → Brand & settings. |

## Deploy to Vercel

1. Import the GitHub repo in Vercel (framework: Next.js).
2. Add a **Neon Postgres** database from the Vercel Marketplace (Storage tab) — this sets `DATABASE_URL`.
3. Add a **Blob** store (Storage tab) — this sets `BLOB_READ_WRITE_TOKEN`.
4. Add `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (and optionally `NEXT_PUBLIC_SITE_URL`) in Settings → Environment Variables.
5. Deploy. The `vercel-build` script runs `prisma migrate deploy` and the idempotent seed before `next build`,
   so the first deploy creates the tables and starter content; later deploys never overwrite your edits.

**Custom domain:** Vercel → Project → Settings → Domains → add the domain and follow the DNS steps.
Then set `NEXT_PUBLIC_SITE_URL` to the new domain and redeploy.

## Admin dashboard (`/admin`)

Bilingual (Arabic/English switch), works on mobile. Roles: **Owner** (everything) and **Editor** (content and products).

| Section | What you can do |
|---|---|
| Overview | Visitors today / week / month, active now, daily chart, page views, WhatsApp & call clicks, orders, top products & recipes, traffic sources, devices, top governorates. |
| Inbox | Orders, wholesale requests, messages — status (New → Contacted → Confirmed → Delivered / Cancelled), internal notes, WhatsApp/call buttons, search, CSV export. New items show a badge. |
| Products | Add / edit / duplicate / hide / feature / reorder; sizes & prices, photos (cut-out or lifestyle), tastes, “pairs well with”, Amazon link, SEO. |
| Bulk prices | Every size of every product in one table — type the prices and save once. Empty = “Ask for price”. |
| Categories | Product lines: names, blurbs, SEO intro, tile image, color, order. |
| Homepage | Turn sections on/off and reorder them; hero slides, value cards, café-kit tiers, videos, Instagram images, section titles. |
| Recipes, Reviews, Pages & FAQ, Subscribers | Content editors. Reviews only appear when you approve them — the site never shows invented reviews. |
| Brand & settings (Owner) | Logo upload (light/dark, Arabic/English, icon), colors with live preview, contact details, map, social links, WhatsApp message templates, promo bar, order note, SEO title/description, Meta / TikTok / GA4 IDs, Search Console verification. |
| Admins & Activity log (Owner) | Add admins, roles, deactivate, reset passwords, last login, full change history. |

Security: bcrypt passwords, httpOnly signed session cookie, login rate limit (5 tries per email / 10 per IP per 15 min),
sessions end when a password changes, every change is written to the activity log.

## Change the logo and colors

* **From the admin (recommended):** Brand & settings → Logo / Colors. Changes apply to the whole site immediately.
* **In code (defaults):** colors live only in `src/theme/tokens.ts`; logo paths in `src/config/site.ts`; placeholder
  logo files in `public/brand/`. Components use token utilities (`bg-primary`, `text-ink`, `rounded-card`…), never raw colors.
* Brand preview page: `/ar/styleguide` (not indexed).

## Add prices

Admin → **Bulk prices**. Each product starts with one size; add sizes in the product editor. A product without any
price shows “Ask for price”, and structured data only includes an offer when a real price exists.

## Analytics & tracking

* First-party analytics (Admin → Overview): page views, WhatsApp/call clicks, add-to-order, form submits, with UTM
  source kept for the session and attached to orders. Bots are ignored. No cookies; an anonymous id in localStorage.
* Vercel Web Analytics loads automatically on Vercel.
* Meta Pixel, TikTok Pixel and GA4 load **only** when their IDs are set in Admin → Brand & settings → Tracking.

## SEO

hreflang (`ar-EG`, `en`, `x-default`) and canonical URLs on every page, `/sitemap.xml` (both languages),
`/robots.txt` (blocks `/admin` and `/api`), JSON-LD (Organization, WebSite, Product, BreadcrumbList, Recipe, FAQPage),
per-product Open Graph images, Search Console verification from the admin. Filtered listing URLs point to the full list as canonical.

## Project map

```
prisma/                  schema, migrations, seed (idempotent) and seed data
src/app/[locale]/        public pages (/ar, /en)
src/app/admin/           admin dashboard (+ _actions/ server actions)
src/app/api/             admin upload & CSV export, first-party tracking
src/admin/               admin UI kit, translations (English → Arabic), collection configs
src/components/          layout/, home/, product/, recipe/, forms/, seo/, analytics/, ui/, brand/
src/config/site.ts       settings shape + defaults (overridden by Admin → Brand & settings)
src/lib/                 catalog queries (cached), settings, auth, public form actions, order list, tracking
src/theme/               color tokens, fonts, contrast helper
messages/                ar.json, en.json — all public site text
src/proxy.ts             locale routing (/ → /ar)
```

Content caching: public pages read cached data; every admin save refreshes the site immediately.
