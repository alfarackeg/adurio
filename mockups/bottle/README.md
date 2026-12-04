# Adurio syrup bottle mockups (1 L)

3D mockups built with three.js. Each body label (`labels/<flavour>.jpg`, 2576×1416)
wraps the full circumference of a 1 L bottle (Ø85 mm, label ≈147 mm tall); the neck
label (`neck.png`, rasterised from `NECK BOTTLE 2.pdf`, 100×35 mm) wraps the neck.

Flavours: bubblegum, chocolate, mango, strawberry, kiwi, coconut, pineapple.
Syrup colour (`liquid`, rendered as a deep translucent liquid; `dist` controls how dark it gets), cap-ring accent,
studio backdrop and drink colour per flavour live in the `FLAVORS` table in `index.html`.

## Renders (`renders/`)
- `lineup.png` – all seven flavours
- `<flavour>-front.png` – single bottle, front
- `<flavour>-hero.png` – three bottles: ingredients side, front, nutrition side
- `bubblegum-side-*.png` – single bottle side panels
- `<flavour>-studio.png` – catalog-style studio shot (seamless backdrop, podiums, mixed drink)
- `<flavour>-neck.png` – close-up of cap and neck label
- `studio-lineup.png` – all seven on a studio set

## Scene parameters (`index.html`)
- `?flavor=<name>` – flavour (default bubblegum)
- `?rot=<deg>` – rotate a single bottle
- `?scene=hero` – three-bottle composition
- `?scene=lineup&flavors=a,b,c` – row of flavours
- `?scene=studio` (+ `&shot=neck` for the neck close-up), `?scene=studio-lineup&flavors=...` – studio set
- `?orbit` – drag to rotate (interactive)

## Re-rendering
`npm i three playwright && node shot.js "name|flavor=mango|800|1100"` → `out/name.png`.
`shot.js` serves the files to headless Chromium itself, no web server needed.

New flavour: add `labels/<name>.jpg` (same layout) and a line in `FLAVORS`.
