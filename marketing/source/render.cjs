const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1200, height: 1400 }, deviceScaleFactor: 1 });
  await p.goto('file://' + __dirname + '/designs.html'); await p.waitForLoadState('load'); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
  const ids = await p.$$eval('.ab', (l) => l.map((x) => x.id));
  const only = process.argv[2];
  for (const id of ids) { if (only && !id.startsWith(only)) continue; await p.locator(`[id="${id}"]`).screenshot({ path: `${__dirname}/out/posts/${id}.png` }); console.log(id); }
  await b.close();
})();
