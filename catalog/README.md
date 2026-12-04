# Adurio syrup catalog

`Adurio-Syrup-Catalog.pdf`: 10-page A4 catalog (cover, range overview, one page per flavour, contact).

Rebuild: `python3 build.py && node pdf.js` (add `--preview` for page PNGs in `out/`).
Product copy, ingredients and colours are in the `P` list in `build.py`; images in `img/`
come from `mockups/bottle/renders/`.
