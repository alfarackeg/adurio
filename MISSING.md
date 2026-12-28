# What we still need from you

Everything below can be added from the admin dashboard (`/admin`) once the site is live — no code changes needed.

## Brand
- [x] Logo — English script lettering from the neck-label artwork, Arabic “أدوريو” in Mirza Bold, in Adurio orange (#EB5435), with white versions, a round icon and a share image. Replaceable in Admin → Brand & settings → Logo.
- [x] Main color — Adurio orange #EB5435 (with deep burnt orange #8E2E17 for dark sections). The other accent colors are still provisional; change them in Admin → Brand & settings → Colors.
- [ ] Should “Since 1882” and the ® from the neck label appear anywhere? Left out until confirmed.
- [ ] Confirm fonts (Arabic: Alexandria, English: Outfit — provisional).
- [ ] Social sharing image (1200×630) — Admin → Brand & settings.

## Contact (Admin → Brand & settings → Contact)
- [ ] **WhatsApp number** — until it is set, every WhatsApp button is hidden and orders are only saved to the inbox.
- [ ] Phone number (call buttons are hidden until set) — the price list shows 01101075493; confirm it, and whether it is also the WhatsApp number.
- [ ] Email, address, working hours, Google Maps embed — the price list shows “AL-OBOUR – First Industrial Area”; confirm it.
- [ ] Facebook, Instagram, TikTok, YouTube links

## Catalogue
- [x] Cut-out photos for 24 products (from the photos you sent): syrups — strawberry, almond, cherry, raspberry, blueberry, sugar cane, toasted marshmallow, white mint; pure sauces — blueberry, strawberry, kiwi, peach, watermelon, passion fruit, green apple, mango, cherry, coconut; toppings — chocolate, caramel, cinnamon biscuit; frappé — vanilla, chocolate, coffee.
- [ ] **Photos for the other products** — they still show a drawn bottle in their flavor color. Clear, front-facing photos (one bottle each, plain background) are enough; I cut out the background. Upload per product in Admin → Products, or send them.
  - Syrups: blue curaçao, pomegranate, peach, passion fruit, watermelon, mojito, green mint, triple sec, hazelnut, café coffee, sweet & sour, piña colada, coconut, cola, vanilla, energy, pistachio, mango, pineapple
  - Pure sauces: mixberry
  - Toppings: white chocolate, strawberry, blueberry, pistachio, cookies
- [x] Prices and sizes from the December 2026 price list, and the 18 products it added (caramel syrup included). They live in `prisma/price-list.ts`; previews show them from there and the first production deployment loads them into the database once.
- [x] Prices for the 21 products that are not on that list: 180 for syrups and toppings, 190 for pure sauces (Feras, 2026-12-28).
- [ ] Prices for the frappé pouches (they show "Ask for price").
- [ ] Taste the 68 recipes in `prisma/recipe-list.ts`: the amounts are starting points.
- [x] Confirmed three matches: Red Berry = raspberry syrup, Dark Chocolate = chocolate topping, Lotus Cream = cinnamon biscuit topping.
- [x] Topping size: 1.25 L (Feras, 2026-12-28). The bottle label still says 1 kg.
- [ ] Photos or labels for 12 new products: syrups blue cotton candy, butterscotch, candy, grape, lemon; pure sauces banana, raspberry, blackberry, guava, pink guava, lychee, lemon.
- [ ] Check every product description — they are starter text; correct anything that isn't accurate for your products.
- [x] All flavors are alcohol-free (Feras, 2026-12-28): shown on product and recipe pages and in the FAQ.
- [ ] Amazon links (optional, per product).
- [ ] Category tile images (optional).

## Content
- [ ] Shipping, returns, privacy and terms pages are **drafts** (hidden from visitors, marked “مسودة”). Review and publish them in Admin → Pages & FAQ.
- [ ] Recipe photos, and more recipes if you like.
- [ ] Real customer reviews — the reviews section stays hidden until you add and approve real ones.
- [ ] Homepage video (MP4 upload, or a YouTube / Instagram / TikTok link) and Instagram images — hidden until added.
- [ ] Café-kit discount tiers, if you offer them — hidden until added.

## Accounts & services (need your decision — nothing has been bought)
- [x] Vercel project with a Neon Postgres database and a Blob store (free tiers) — live at https://adurio.vercel.app.
- [x] `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` set in Vercel. Change the temporary admin password after your first login.
- [ ] Custom domain (when you're ready — not connected).
- [ ] Meta Pixel / TikTok Pixel / GA4 IDs and Google Search Console verification code (optional).
