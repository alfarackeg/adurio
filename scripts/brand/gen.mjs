import fs from 'fs';
import sharp from 'sharp';
import { shape } from './shape.mjs';
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const PRIMARY = '#0E7C4A', ACCENT = '#F2622E', INK = '#0A3D2A', LEAF = '#5DB65A', LEAF_LIGHT = '#9BE08F';
const bbox = d => { const n = d.match(/-?\d+(\.\d+)?/g).map(Number); let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
  for (let i = 0; i < n.length; i += 2) { x1 = Math.min(x1, n[i]); x2 = Math.max(x2, n[i]); y1 = Math.min(y1, n[i + 1]); y2 = Math.max(y2, n[i + 1]); } return { x1, y1, x2, y2 }; };
const drop = (cx, cy, h) => { const r = h * 0.36, top = cy - h / 2, cyc = cy + h / 2 - r;
  return `M${cx} ${top} C${cx + r * 0.35} ${top + h * 0.28} ${cx + r} ${cyc - r * 0.55} ${cx + r} ${cyc} A${r} ${r} 0 1 1 ${cx - r} ${cyc} C${cx - r} ${cyc - r * 0.55} ${cx - r * 0.35} ${top + h * 0.28} ${cx} ${top}Z`; };
const leaf = (x, y, s, rot, fill) => `<path fill="${fill}" transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 0C10 -14 30 -16 44 -6C32 8 12 10 0 0Z"/>`;
const svg = (vb, label, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(v => v.toFixed(1)).join(' ')}" role="img" aria-label="${label}"><title>${label}</title>${body}</svg>`;
function wordEN(color, leafFill) {
  const t = shape(new URL('./fonts/Outfit.ttf', import.meta.url).pathname, 'adurıo', 200); const b = bbox(t.d); const i = t.clusters[4];
  const cx = i.x + i.w / 2, dh = 62, top = b.y1 - dh - 8, pad = 10;
  return svg([b.x1 - pad, top - pad, b.x2 - b.x1 + pad * 2 + 20, b.y2 - top + pad * 2], 'Adurio',
    `<path fill="${color}" d="${t.d}"/><path fill="${ACCENT}" d="${drop(cx, top + dh / 2, dh)}"/>${leaf(cx + 6, top + 14, 0.55, -30, leafFill)}`);
}
function wordAR(color, leafFill) {
  const t = shape(new URL('./fonts/Alexandria.ttf', import.meta.url).pathname, 'أدوريو', 200); const b = bbox(t.d); const pad = 10, dh = 76;
  const cx = b.x1 - dh * 0.42 - 10, cy = b.y1 + dh / 2 + 18; // drop at the visual end (left) of the RTL word
  const x1 = cx - dh * 0.42 - pad;
  return svg([x1, b.y1 - pad, b.x2 + pad - x1, b.y2 - b.y1 + pad * 2], 'أدوريو',
    `<path fill="${color}" d="${t.d}"/><path fill="${ACCENT}" d="${drop(cx, cy, dh)}"/>${leaf(cx + 4, cy - dh / 2 + 10, 0.5, -30, leafFill)}`);
}
const mark = (bg, fg, acc) => svg([0, 0, 512, 512], 'Adurio', `<rect width="512" height="512" rx="120" fill="${bg}"/><path fill="${fg}" d="${drop(256, 270, 320)}"/>${leaf(266, 160, 2.4, -36, acc)}`);
const files = {
  'logo-en.svg': wordEN(PRIMARY, LEAF), 'logo-en-dark.svg': wordEN('#FFFFFF', LEAF_LIGHT),
  'logo-ar.svg': wordAR(PRIMARY, LEAF), 'logo-ar-dark.svg': wordAR('#FFFFFF', LEAF_LIGHT),
  'logo-mark.svg': mark(PRIMARY, '#FFFFFF', LEAF_LIGHT), 'logo-mark-dark.svg': mark('#FFFFFF', PRIMARY, LEAF),
};
for (const [n, s] of Object.entries(files)) fs.writeFileSync(`${out}/${n}`, s);
const png = (n, o) => sharp(Buffer.from(files[n]), { density: 300 }).resize(o).png().toBuffer();
fs.writeFileSync(`${out}/apple-touch-icon.png`, await png('logo-mark.svg', { width: 180 }));
fs.writeFileSync(`${out}/icon-192.png`, await png('logo-mark.svg', { width: 192 }));
fs.writeFileSync(`${out}/icon-512.png`, await png('logo-mark.svg', { width: 512 }));
fs.writeFileSync(`${out}/favicon-48.png`, await png('logo-mark.svg', { width: 48 }));
// OG
const enL = await png('logo-en-dark.svg', { width: 540 }), arL = await png('logo-ar-dark.svg', { height: 130 });
const [me, ma] = [await sharp(enL).metadata(), await sharp(arL).metadata()];
const tg = shape(new URL('./fonts/Outfit.ttf', import.meta.url).pathname, 'Moments of Nature', 46);
const tag = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><path fill="#fff" fill-opacity=".85" transform="translate(${600 - tg.width / 2} 560)" d="${tg.d}"/></svg>`)).png().toBuffer();
const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><radialGradient id="g" cx=".3" cy=".2" r="1"><stop offset="0" stop-color="#16955A"/><stop offset="1" stop-color="${INK}"/></radialGradient></defs><rect width="1200" height="630" fill="url(#g)"/><circle cx="1090" cy="80" r="170" fill="${ACCENT}" opacity=".9"/><circle cx="110" cy="590" r="130" fill="#E9B824" opacity=".85"/><circle cx="1020" cy="570" r="64" fill="#C2185B" opacity=".85"/></svg>`;
await sharp(Buffer.from(bg)).composite([{ input: enL, left: Math.round(600 - me.width / 2), top: 110 }, { input: arL, left: Math.round(600 - ma.width / 2), top: 130 + me.height }, { input: tag, left: 0, top: 0 }]).png().toFile(`${out}/og-default.png`);
// review sheet
const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="560"><rect width="600" height="560" fill="#FFFBF5"/><rect x="600" width="600" height="560" fill="${INK}"/></svg>`;
await sharp(Buffer.from(sheet)).composite([
  { input: await png('logo-en.svg', { width: 400 }), left: 100, top: 40 }, { input: await png('logo-ar.svg', { height: 120 }), left: 140, top: 230 }, { input: await png('logo-mark.svg', { width: 120 }), left: 240, top: 400 },
  { input: await png('logo-en-dark.svg', { width: 400 }), left: 700, top: 40 }, { input: await png('logo-ar-dark.svg', { height: 120 }), left: 740, top: 230 }, { input: await png('logo-mark-dark.svg', { width: 120 }), left: 840, top: 400 },
]).png().toFile(`${out}/_sheet.png`);
console.log('ok');
