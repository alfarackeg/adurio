# Adurio bottle mockup (Bubble Gum Syrup, 1 L)

3D mockup built with three.js. The body label (`label.jpg`) wraps the full
circumference of a 1 L bottle (Ø85 mm, label ≈147 mm tall); the neck label
(`neck.png`, rasterised from `NECK BOTTLE 2.pdf`, 100×35 mm) wraps the neck.

- `renders/` – finished PNG renders (hero, front, both sides)
- `index.html` – the scene. Query params: `?rot=<deg>` single bottle rotation,
  `?scene=hero` three-bottle composition, `?orbit` drag to rotate.
- `shot.js` – re-renders a PNG with Playwright:
  `npm i three && node shot.js "front|rot=0|800|1100"` (writes to `out/`).

To use another flavour, swap `label.jpg` (same 2576×1416 layout) and re-render.
