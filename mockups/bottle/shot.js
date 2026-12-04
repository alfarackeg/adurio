const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const root = __dirname;
const types = { '.html':'text/html', '.js':'text/javascript', '.png':'image/png', '.jpg':'image/jpeg' };
(async () => {
  const b = await chromium.launch();
  for (const s of process.argv.slice(2)) {
    const [name, qs, w, h] = s.split('|');
    const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 2 });
    await p.route('http://mock.local/**', r => {
      const f = path.join(root, decodeURIComponent(new URL(r.request().url()).pathname));
      if (!f.startsWith(root) || !fs.existsSync(f)) return r.fulfill({ status: 404 });
      r.fulfill({ body: fs.readFileSync(f), contentType: types[path.extname(f)] || 'application/octet-stream' });
    });
    p.on('pageerror', e => console.log(name, 'ERR', e.message));
    await p.goto('http://mock.local/index.html?' + qs);
    await p.waitForFunction(() => window.__ready, null, { timeout: 180000 });
    await p.screenshot({ path: `out/${name}.png`, timeout: 180000, omitBackground: qs.includes('bg=none') });
    await p.close();
  }
  await b.close();
})();
