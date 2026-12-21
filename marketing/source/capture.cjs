// Real screens of the site for the ad mockups (real catalogue, covers, keys and prices; a demo buyer's library).
const { chromium, devices } = require('playwright');
const fs = require('fs');
const OUT = '/tmp/claude-0/s/240376932588/scratchpad/ads/cap/';
const cat = JSON.parse(fs.readFileSync('/home/user/pjazzstudios/data/stems.json', 'utf8')).songs;
const FWD = ['authorization','content-type','prefer','range','accept','accept-profile','x-client-info'];
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  // the real catalogue from the database
  const probe = await b.newPage();
  await probe.route('https://loomjymonmulrxueaqkk.supabase.co/**', async (route) => { const req = route.request(); const h = { apikey: 'x' }; for (const [k, v] of Object.entries(req.headers())) if (FWD.includes(k)) h[k] = v; const r = await fetch(req.url(), { method: req.method(), headers: h }); route.fulfill({ status: r.status, headers: { 'access-control-allow-origin': '*', 'content-type': r.headers.get('content-type') || 'application/json' }, body: Buffer.from(await r.arrayBuffer()) }); });
  await probe.goto('http://localhost:4173/stems', { waitUntil: 'load' }); await probe.waitForTimeout(1500);
  const songs = await probe.evaluate(async () => (await window.pjzLoad()).stems.songs.map((s) => ({ slug: s.slug, title: s.title, artist: s.artist, cover: s.cover, trim: s.trim, key: s.key, bpm: s.bpm, tracks: (s.tracks || []).map((t) => t.name) })));
  await probe.close();
  const by = (slug) => songs.find((s) => s.slug === slug);
  const order = ['high-praise-medley', 'the-name-of-jesus', 'goodness-of-god-reimagined', 'praise-medley', 'i-know-he-loves-me-i-know-he-cares', 'alabaster-box', 'your-great-name-medley', 'praise'];
  const lib = { name: 'Tolu Adebayo', email: 'tolu@example.com', items: [], install: null, devices: [], deviceLimit: 2,
    bundles: [{ name: 'Standard Bundle', includes: ['Jeshurun', 'Ariaria', 'Praise Medley'], download: 'https://example.com/x' }],
    songs: order.map(by).filter(Boolean).map((s) => ({ slug: s.slug, title: s.title, artist: s.artist, cover: s.cover, cover_trim: s.trim, song_key: s.key || '', bpm: s.bpm, download: '',
      tracks: (s.tracks.length ? s.tracks : []).map((n) => ({ name: n, url: 'https://media.test/long.wav?sig=1', download: 'https://media.test/long.wav', bytes: 14365000 })) })) };
  const sets = [{ id: 'sun', name: 'Sunday service', updated: Date.now(), songs: [
    { id: 'a', slug: 'the-name-of-jesus', semitones: 0, tempo: 1, muted: [] }, { id: 'b', slug: 'high-praise-medley', semitones: 1, tempo: 1, muted: [] },
    { id: 'c', slug: 'goodness-of-god-reimagined', semitones: -2, tempo: 0.96, muted: [] }, { id: 'd', slug: 'praise-medley', semitones: 0, tempo: 1, muted: [] }] },
    { id: 'yn', name: 'Youth night', updated: Date.now() - 1, songs: [{ id: 'e', slug: 'i-know-he-loves-me-i-know-he-cares', semitones: 0, tempo: 1, muted: [] }] }];
  async function ctxFor(dev, opts = {}) {
    const ctx = await b.newContext({ ...dev, serviceWorkers: 'block' });
    await ctx.addInitScript(([s, app]) => { localStorage.setItem('pjz-library', location.origin + '/library?t=' + 'c'.repeat(32)); localStorage.setItem('pjz-me', JSON.stringify({ name: 'Tolu Adebayo', email: 'tolu@example.com' })); if (!localStorage.getItem('pjz-setlists')) localStorage.setItem('pjz-setlists', s); sessionStorage.setItem('pjz-gate', '1'); if (app) sessionStorage.setItem('pjz-app', '1'); }, [JSON.stringify(sets), !!opts.app]);
    await ctx.route('**/api/library**', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(lib) }));
    await ctx.route('https://media.test/**', (r) => r.fulfill({ status: 200, headers: { 'content-type': 'audio/wav', 'access-control-allow-origin': '*' }, body: fs.readFileSync('lap/long.wav') }));
    await ctx.route('https://loomjymonmulrxueaqkk.supabase.co/**', async (route) => { const req = route.request(); const h = { apikey: 'x' }; for (const [k, v] of Object.entries(req.headers())) if (FWD.includes(k)) h[k] = v; const r = await fetch(req.url(), { method: req.method(), headers: h }); route.fulfill({ status: r.status, headers: { 'access-control-allow-origin': '*', 'content-type': r.headers.get('content-type') || 'application/json' }, body: Buffer.from(await r.arrayBuffer()) }); });
    // a real iPhone has no element full screen, so no full-screen button
    await ctx.addInitScript(() => Object.defineProperty(Document.prototype, 'fullscreenEnabled', { get: () => false }));
    return ctx;
  }
  const phone = { ...devices['iPhone 13'], viewport: { width: 390, height: 797 }, deviceScaleFactor: 3 };
  const shot = async (p, name) => { await p.waitForTimeout(900); await p.screenshot({ path: OUT + name + '.png' }); console.log('captured', name); };

  let ctx = await ctxFor(phone, { app: true }); let p = await ctx.newPage();
  await p.goto('http://localhost:4173/library?source=app', { waitUntil: 'load' }); await p.waitForSelector('.al-row'); await p.waitForLoadState('networkidle').catch(() => {});
  await shot(p, 'lib');
  await p.locator('.al-row', { hasText: 'High Praise Medley' }).click(); await p.waitForSelector('.as-hero'); await shot(p, 'song');
  await p.goto('http://localhost:4173/stage?source=app#set/sun', { waitUntil: 'load' }); await p.waitForSelector('.stg-row'); await shot(p, 'setlist');
  await p.goto('http://localhost:4173/stage?source=app', { waitUntil: 'load' }); await p.waitForSelector('.stg-set'); await shot(p, 'stagehome');
  // live view: High Praise Medley at Key Ab, then +1
  await p.goto('http://localhost:4173/stage?source=app#play/sun/1', { waitUntil: 'load' }); await p.waitForSelector('.live [data-title]:not(:empty)'); await p.waitForTimeout(1200);
  await p.evaluate(() => { const s = document.querySelector('[data-seek]'); s.value = 70; s.dispatchEvent(new Event('change')); });
  await p.click('[data-key="-1"]'); await p.waitForTimeout(300); await shot(p, 'live-orig');
  await p.click('[data-play]'); await p.waitForTimeout(1500); await p.click('[data-key="1"]'); await p.waitForTimeout(300); await shot(p, 'live-up');
  await p.click('[data-key="1"]'); await p.waitForTimeout(300); await shot(p, 'live-up2');
  await ctx.close();
  // bandmate opening a shared set (owns two of four songs)
  const allSongs = lib.songs;
  lib.songs = lib.songs.filter((s) => ['high-praise-medley', 'praise-medley'].includes(s.slug));
  ctx = await ctxFor(phone); p = await ctx.newPage();
  await p.goto('http://localhost:4173/stage', { waitUntil: 'load' }); await p.waitForTimeout(800);
  const code = await p.evaluate(() => window.pjzStage.encodePlan(window.pjzStage.getSet('sun'), 'Tolu'));
  await p.evaluate(() => localStorage.removeItem('pjz-setlists'));
  await p.goto('http://localhost:4173/stage?x=1#join=' + code, { waitUntil: 'load' }); await p.waitForSelector('.stg-join .stg-row'); await shot(p, 'shared');
  await ctx.close();
  lib.songs = allSongs;
  // website on a phone: home and the custom arena
  ctx = await ctxFor(phone); p = await ctx.newPage();
  await p.goto('http://localhost:4173/', { waitUntil: 'load' }); await p.waitForTimeout(3500); await shot(p, 'home');
  await p.goto('http://localhost:4173/custom', { waitUntil: 'load' }); await p.waitForTimeout(1800);
  await p.evaluate(() => scrollTo(0, 520)); await p.locator('.pick-toggle').nth(0).click(); await p.waitForTimeout(300); await p.locator('.pick-toggle').nth(1).click(); await shot(p, 'arena');
  await ctx.close();
  ctx = await ctxFor(phone); p = await ctx.newPage();
  await p.goto('http://localhost:4173/stems', { waitUntil: 'load' }); await p.waitForTimeout(2500);
  await p.evaluate(() => scrollTo(0, 300)); await shot(p, 'stems-grid');
  await p.evaluate(() => scrollTo(0, 0)); await shot(p, 'stems-top');
  await ctx.close();
  // laptop: stage mode
  ctx = await ctxFor({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 }); p = await ctx.newPage();
  await p.goto('http://localhost:4173/stage#play/sun/1', { waitUntil: 'load' }); await p.waitForSelector('.live [data-title]:not(:empty)'); await p.waitForTimeout(1200);
  await p.evaluate(() => { const s = document.querySelector('[data-seek]'); s.value = 220; s.dispatchEvent(new Event('change')); });
  await shot(p, 'laptop-live');
  await p.goto('http://localhost:4173/', { waitUntil: 'load' }); await p.waitForTimeout(3500); await shot(p, 'laptop-home');
  await ctx.close();
  fs.writeFileSync(OUT + 'songs.json', JSON.stringify(songs));
  await b.close();
})();
