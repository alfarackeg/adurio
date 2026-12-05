/**
 * Generates the brand files in public/brand (run: node scripts/brand/gen.mjs public/brand).
 * English: the "Adurio" script lettering taken from the brand artwork (adurio-script.svg).
 * Arabic: "أدوريو" set in Mirza Bold, converted to outlines.
 */
import fs from 'fs';
import sharp from 'sharp';
import { shape } from './shape.mjs';
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const ORANGE = '#EB5435', ORANGE_DEEP = '#B8361D', WHITE = '#FFFFFF';
const here = (f) => new URL(f, import.meta.url).pathname;
const bbox = d => { const n = d.match(/-?\d+(\.\d+)?/g).map(Number); let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
  for (let i = 0; i < n.length; i += 2) { x1 = Math.min(x1, n[i]); x2 = Math.max(x2, n[i]); y1 = Math.min(y1, n[i + 1]); y2 = Math.max(y2, n[i + 1]); } return { x1, y1, x2, y2 }; };
const svg = (vb, label, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(v => +v.toFixed(2)).join(' ')}" role="img" aria-label="${label}"><title>${label}</title>${body}</svg>`;

const script = fs.readFileSync(here('./adurio-script.svg'), 'utf8');
const scriptVB = script.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number);
const scriptBody = (color) => script.replace(/^<svg[^>]*>|<\/svg>\s*$/g, '').replaceAll('currentColor', color);

const wordEN = (color) => svg(scriptVB, 'Adurio', scriptBody(color));
function wordAR(color) {
  const t = shape(here('./fonts/Mirza-Bold.ttf'), 'أدوريو', 200); const b = bbox(t.d); const pad = 6;
  return svg([b.x1 - pad, b.y1 - pad, b.x2 - b.x1 + pad * 2, b.y2 - b.y1 + pad * 2], 'أدوريو', `<path fill="${color}" d="${t.d}"/>`);
}
function mark(bg, fg) {
  const [vx, vy, vw, vh] = scriptVB, w = 420, s = w / vw, h = vh * s;
  return svg([0, 0, 512, 512], 'Adurio', `<circle cx="256" cy="256" r="256" fill="${bg}"/><g transform="translate(${256 - w / 2 - vx * s} ${256 - h / 2 - vy * s + 6}) scale(${s})">${scriptBody(fg)}</g>`);
}
const files = {
  'logo-en.svg': wordEN(ORANGE), 'logo-en-dark.svg': wordEN(WHITE),
  'logo-ar.svg': wordAR(ORANGE), 'logo-ar-dark.svg': wordAR(WHITE),
  'logo-mark.svg': mark(ORANGE, WHITE), 'logo-mark-dark.svg': mark(WHITE, ORANGE),
};
for (const [n, s] of Object.entries(files)) fs.writeFileSync(`${out}/${n}`, s);
const png = (n, o) => sharp(Buffer.from(files[n]), { density: 600 }).resize(o).png().toBuffer();
fs.writeFileSync(`${out}/apple-touch-icon.png`, await png('logo-mark.svg', { width: 180 }));
fs.writeFileSync(`${out}/icon-192.png`, await png('logo-mark.svg', { width: 192 }));
fs.writeFileSync(`${out}/icon-512.png`, await png('logo-mark.svg', { width: 512 }));
fs.writeFileSync(`${out}/favicon-48.png`, await png('logo-mark.svg', { width: 48 }));
// Social sharing image: both wordmarks in white on orange
const enL = await png('logo-en-dark.svg', { width: 620 }), arL = await png('logo-ar-dark.svg', { height: 150 });
const [me, ma] = [await sharp(enL).metadata(), await sharp(arL).metadata()];
const top = Math.round((630 - me.height - ma.height - 40) / 2);
const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><radialGradient id="g" cx=".3" cy=".2" r="1.1"><stop offset="0" stop-color="#F26A48"/><stop offset="1" stop-color="${ORANGE_DEEP}"/></radialGradient></defs><rect width="1200" height="630" fill="url(#g)"/></svg>`;
await sharp(Buffer.from(bg)).composite([{ input: enL, left: Math.round(600 - me.width / 2), top }, { input: arL, left: Math.round(600 - ma.width / 2), top: top + me.height + 40 }]).png().toFile(`${out}/og-default.png`);
// review sheet (not served)
const sheet = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="560"><rect width="600" height="560" fill="#FFFBF5"/><rect x="600" width="600" height="560" fill="#2A1A14"/></svg>`;
await sharp(Buffer.from(sheet)).composite([
  { input: await png('logo-en.svg', { width: 400 }), left: 100, top: 40 }, { input: await png('logo-ar.svg', { height: 120 }), left: 190, top: 230 }, { input: await png('logo-mark.svg', { width: 120 }), left: 240, top: 400 },
  { input: await png('logo-en-dark.svg', { width: 400 }), left: 700, top: 40 }, { input: await png('logo-ar-dark.svg', { height: 120 }), left: 790, top: 230 }, { input: await png('logo-mark-dark.svg', { width: 120 }), left: 840, top: 400 },
]).png().toFile(`${out}/_sheet.png`);
console.log('ok');
