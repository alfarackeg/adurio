import fs from 'fs';
import * as hb from 'harfbuzzjs';
const cache = {};
function load(file) { if (cache[file]) return cache[file];
  const blob = new hb.Blob(fs.readFileSync(file)); const face = new hb.Face(blob); const font = new hb.Font(face);
  return cache[file] = { face, font, upem: face.upem }; }
export function shape(file, text, size) {
  const { font, upem } = load(file); const s = size / upem;
  const buf = new hb.Buffer(); buf.addText(text); buf.guessSegmentProperties(); hb.shape(font, buf);
  const infos = buf.getGlyphInfos(), pos = buf.getGlyphPositions();
  let x = 0, d = ''; const clusters = [];
  infos.forEach((g, i) => { const p = pos[i]; const path = font.glyphToPath(g.codepoint);
    const ox = (x + p.xOffset) * s, oy = -p.yOffset * s;
    clusters.push({ cl: g.cluster, x: ox, w: p.xAdvance * s });
    d += path.replace(/([MLQCZ])([^MLQCZ]*)/g, (m, cmd, args) => { if (cmd === 'Z') return 'Z';
      const n = args.trim().split(/[\s,]+/).map(Number); const o = [];
      for (let k = 0; k < n.length; k += 2) o.push((ox + n[k] * s).toFixed(1), (oy - n[k + 1] * s).toFixed(1));
      return cmd + o.join(' '); });
    x += p.xAdvance; });
  return { d, width: x * s, clusters };
}
