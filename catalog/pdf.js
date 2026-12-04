// node pdf.js            -> Adurio-Syrup-Catalog.pdf
// node pdf.js --preview  -> also page PNGs in out/
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1 });
  await p.goto('file://' + path.join(__dirname, 'catalog.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForLoadState('networkidle');
  await p.pdf({ path: path.join(__dirname, 'Adurio-Syrup-Catalog.pdf'), preferCSSPageSize: true, printBackground: true });
  if (process.argv.includes('--preview')) {
    await p.emulateMedia({ media: 'print' });
    const pages = await p.$$('.page');
    for (let i = 0; i < pages.length; i++) await pages[i].screenshot({ path: path.join(__dirname, `out/p${i + 1}.png`) });
  }
  await b.close();
})();
