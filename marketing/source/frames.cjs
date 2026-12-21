// node frames.cjs video1 [preview]  -> frames/<name>/%04d.jpg (or a few preview stills)
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const name = process.argv[2], preview = process.argv[3] === 'preview';
  const dir = `${__dirname}/frames/${name}`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await p.goto(`file://${__dirname}/${name}.html`); await p.waitForLoadState('load');
  await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.complete ? 1 : new Promise((r) => { i.onload = i.onerror = r; }))); });
  const dur = await p.evaluate(() => window.DURATION), fps = 30;
  const times = preview ? process.argv.slice(4).map(Number) : Array.from({ length: Math.round(dur * fps) }, (_, i) => i / fps);
  for (const [i, t] of times.entries()) {
    await p.evaluate((t) => window.render(t), t);
    await p.screenshot({ path: `${dir}/${String(i).padStart(4, '0')}.jpg`, type: 'jpeg', quality: 92 });
  }
  console.log(name, times.length, 'frames');
  await b.close();
})();
