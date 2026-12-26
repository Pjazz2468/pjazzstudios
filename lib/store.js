// Store rules shared by the API routes: what things cost, what an order contains,
// and what a buyer's library unlocks. Prices always come from the database, never the browser.
import { db, eq, inList } from './db.js';
import { hireState, PART_LABEL } from './hire.js';
import { CURRENCIES, amt, allPrice } from './fx.js';

export const PAID_BUNDLES = ['standard', 'premium'];
// which song tiers each bundle carries
export const BUNDLE_TIERS = { free: ['free'], standard: ['free', 'standard'], premium: ['free', 'standard', 'premium'] };

export function saleIsLive(settings, now = new Date()) {
  if (!settings || !settings.sale_active) return false;
  if (settings.sale_ends_at && now >= new Date(settings.sale_ends_at)) return false;
  return true;
}

export function bundlePrice(bundle, settings, now = new Date()) {
  if (saleIsLive(settings, now) && Number.isInteger(bundle.sale_price)) return bundle.sale_price;
  return bundle.price;
}

/** Price of one song bought on its own: its own price, else the default single-song price for bundle songs. Null = not sold alone. */
export function songAlonePrice(song, settings) {
  if (Number.isInteger(song.price)) return song.price;
  if (song.tier !== 'custom' && Number.isInteger(settings?.default_song_price)) return settings.default_song_price;
  return null;
}

// ---- the same prices in $, £ or € (null = no price set for that currency) ----
export function bundlePriceIn(bundle, settings, cur, now = new Date()) {
  const ngn = bundlePrice(bundle, settings, now);
  if (cur === 'NGN' || !(ngn > 0)) return ngn;
  const x = (bundle.intl || {})[cur] || {};
  return saleIsLive(settings, now) && Number.isInteger(bundle.sale_price) ? amt(x.sale) : amt(x.price);
}
export function songAlonePriceIn(song, settings, cur) {
  const ngn = songAlonePrice(song, settings);
  if (ngn == null || cur === 'NGN') return ngn;
  return amt((song.intl || {})[cur]) ?? amt(((settings.intl || {})[cur] || {}).song);
}
export function itemPriceIn(item, settings, cur) {
  if (cur === 'NGN') return item.price;
  return amt((item.intl || {})[cur]) ?? amt(((settings.intl || {})[cur] || {}).item);
}
export function installPriceIn(settings, cur) {
  return cur === 'NGN' ? settings.install_price ?? 1500 : amt(((settings.intl || {})[cur] || {}).install);
}
/** A currency is offered only when the defaults and every paid bundle have a price in it. */
export function intlReady(cur, bundles, settings) {
  if (cur === 'NGN') return true;
  const d = (settings.intl || {})[cur] || {};
  if (!amt(d.song) || !amt(d.install) || !amt(d.item)) return false;
  return bundles.every((b) => !(bundlePrice(b, settings) > 0) || (bundlePriceIn(b, settings, cur) && amt(((b.intl || {})[cur] || {}).price)));
}

export async function getSettings() {
  return (await db.one('settings', 'select=*')) || { sale_active: false, install_price: 1500, preview_seconds: 45 };
}

/**
 * Turn what the buyer asked for into priced order lines.
 * request: { currency?: 'NGN'|'USD'|'GBP'|'EUR', kind: 'bundle', bundle } | { kind: 'custom', items: [ids], songs: [ids], all } | { kind: 'install' }
 */
export async function quote(request) {
  const settings = await getSettings();
  const cur = request.currency || 'NGN';
  if (!CURRENCIES.includes(cur)) throw userError('Pick a currency.');
  if (cur !== 'NGN' && request.kind !== 'hire') {
    const all = await db.select('bundles', 'select=*');
    if (!intlReady(cur, all, settings)) throw userError('Prices have just changed. Refresh the page and try again.');
  }
  const done = (q) => ({ currency: cur, ...q });
  if (request.kind === 'bundle') {
    if (!['free', ...PAID_BUNDLES].includes(request.bundle)) throw userError('Pick a bundle.');
    const b = await db.one('bundles', `select=*&id=${eq(request.bundle)}`);
    if (!b) throw userError('That bundle is not available.');
    if (!(bundlePrice(b, settings) > 0)) throw userError('This pack is free. Enter your email to get it.');
    const price = bundlePriceIn(b, settings, cur);
    return done({ kind: 'bundle', lines: [{ type: 'bundle', id: b.id, title: b.name, price }], amount: price });
  }
  if (request.kind === 'hire') {
    if (!/^[a-f0-9]{24,64}$/.test(request.token || '')) throw userError('This payment link is incomplete. Open the full link Pjazz sent you.');
    const r = await db.one('requests', `select=id,job_title,price,currency,allow_deposit,paid_amount,delivered_at&pay_token=${eq(request.token)}`);
    if (!r || !r.price) throw userError('This payment link isn’t ready yet. Message Pjazz on WhatsApp.');
    const s = hireState(r);
    if (s.balance <= 0) throw userError('This job is already paid in full.');
    let part, price;
    if (request.plan === 'deposit') {
      if (!s.canDeposit) throw userError('A deposit isn’t available for this job. Pay the full amount instead.');
      part = 'deposit'; price = s.deposit;
    } else { part = s.paid > 0 ? 'balance' : 'full'; price = s.balance; }
    return { currency: r.currency || 'NGN', kind: 'hire', lines: [{ type: 'hire', id: r.id, title: `${r.job_title || 'Custom work'} (${PART_LABEL[part]})`, price, part }], amount: price };
  }
  if (request.kind === 'install') {
    const price = installPriceIn(settings, cur);
    return done({ kind: 'install', lines: [{ type: 'install', id: 'install', title: 'Installation help with Pjazz', price }], amount: price });
  }
  if (request.kind === 'custom') {
    const [items, songs] = await Promise.all([
      db.select('items', 'select=id,title,price,intl&published=is.true&order=sort,created_at'),
      db.select('songs', 'select=id,title,artist,price,intl,tier&published=is.true&kind=eq.stem&order=sort,created_at'), // loops come only in the packages
    ]);
    const lineFor = (s) => {
      const ngn = songAlonePrice(s, settings);
      return ngn == null ? null : { type: 'song', id: s.id, title: `${s.title}${s.artist ? ' · ' + s.artist : ''} (stems)`, price: songAlonePriceIn(s, settings, cur), ngn, arenaOnly: s.tier === 'custom' };
    };
    const itemLines = items.map((i) => ({ type: 'item', id: i.id, title: i.title, price: itemPriceIn(i, settings, cur), ngn: i.price }));
    const songLines = songs.map(lineFor).filter(Boolean);
    if (request.all) {
      // "the whole arena" = arena items + arena-only songs; bundle songs are better bought as a bundle
      const picked = [...itemLines, ...songLines.filter((l) => l.arenaOnly)];
      if (!picked.length) throw userError('The custom arena is empty right now.');
      const sum = picked.reduce((t, l) => t + l.price, 0), sumNgn = picked.reduce((t, l) => t + l.ngn, 0);
      const price = cur === 'NGN' ? (Number.isInteger(settings.custom_all_price) ? settings.custom_all_price : sum) : allPrice(sum, sumNgn, settings.custom_all_price);
      return done({ kind: 'custom', all: true, lines: picked.map(({ arenaOnly, ngn, ...l }) => l), amount: price });
    }
    const want = new Set([...(request.items || []), ...(request.songs || [])].map(String));
    const lines = [...itemLines, ...songLines].filter((l) => want.has(String(l.id))).map(({ arenaOnly, ngn, ...l }) => l);
    if (!lines.length) throw userError('Pick at least one thing from the custom arena.');
    if (lines.length !== want.size) throw userError('Something in your selection is no longer available. Refresh and try again.');
    return done({ kind: 'custom', lines, amount: Math.round(lines.reduce((t, l) => t + l.price, 0) * 100) / 100 });
  }
  throw userError('Unknown purchase.');
}

export function userError(message, field) {
  const e = new Error(message); e.user = true; e.field = field; return e;
}

/** Create the customer on first purchase and return their row (with library token). */
export async function ensureCustomer({ email, name = '', phone = '' }) {
  const existing = await db.one('customers', `select=*&email=${eq(email)}`);
  if (existing) {
    const patch = {};
    if (name && !existing.name) patch.name = name;
    if (phone && !existing.phone) patch.phone = phone;
    if (Object.keys(patch).length) await db.update('customers', `email=${eq(email)}`, patch);
    return existing;
  }
  const [row] = await db.insert('customers', { email, name, phone }, { upsert: true });
  return row;
}

/** Everything a customer has paid for, resolved into songs, loops, downloads and services. */
export async function libraryFor(email) {
  const orders = await db.select('orders', `select=kind,lines,amount,paid_at,reference&email=${eq(email)}&status=eq.paid&order=paid_at.desc`);
  const bundleIds = new Set(), songIds = new Set(), itemIds = new Set();
  let install = null;
  const hireIds = new Set();
  for (const o of orders) {
    for (const l of o.lines || []) {
      if (l.type === 'bundle') bundleIds.add(l.id);
      if (l.type === 'song') songIds.add(String(l.id));
      if (l.type === 'item') itemIds.add(String(l.id));
      if (l.type === 'install' && !install) install = { reference: o.reference, paid_at: o.paid_at };
      if (l.type === 'hire') hireIds.add(String(l.id));
    }
  }
  const tiers = new Set([...bundleIds].flatMap((b) => BUNDLE_TIERS[b] || []));
  const songFilter = [
    tiers.size ? `tier.${inList([...tiers])}` : '',
    songIds.size ? `id.${inList([...songIds])}` : '',
  ].filter(Boolean).join(',');
  const [bundles, songs, items, deliverables] = await Promise.all([
    bundleIds.size ? db.select('bundles', `select=id,name,includes&id=${inList([...bundleIds])}&order=sort`) : [],
    songFilter ? db.select('songs', `select=id,slug,title,artist,cover,cover_trim,song_key,bpm,time_signature,notes,kind,tier&published=is.true&or=(${songFilter})&order=sort,created_at`) : [],
    itemIds.size ? db.select('items', `select=id,slug,title,category,cover,description&id=${inList([...itemIds])}`) : [],
    db.select('deliverables', 'select=kind,ref,download_url'),
  ]);
  const [hireJobs, hireFiles] = hireIds.size ? await Promise.all([
    db.select('requests', `select=id,job_title,job_desc,due_text,price,currency,paid_amount,allow_deposit,pay_token,delivered_at,drive_link,created_at&id=${inList([...hireIds])}&order=created_at.desc`),
    db.select('hire_files', `select=request_id,name,sort,file_path,storage,bytes&request_id=${inList([...hireIds])}&order=sort`),
  ]) : [[], []];
  const link = (kind, ref) => deliverables.find((d) => d.kind === kind && d.ref === String(ref))?.download_url || '';
  return {
    orders: orders.length,
    bundles: bundles.map((b) => ({ id: b.id, name: b.name, includes: b.includes, download: link('bundle', b.id) })),
    songs: songs.filter((s) => s.kind !== 'loop').map((s) => ({ ...s, download: songIds.has(s.id) ? link('song', s.id) : '' })),
    // a loop pack's Drive link goes to everyone who owns the pack (through a package or otherwise)
    loops: songs.filter((s) => s.kind === 'loop').map((s) => ({ ...s, download: link('song', s.id) })),
    items: items.map((i) => ({ ...i, download: link('item', i.id) })),
    install,
    hire: hireJobs.map((j) => ({ ...j, files: hireFiles.filter((f) => f.request_id === j.id) })),
  };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export function isEmail(value) {
  return typeof value === 'string' && value.length <= 254 && EMAIL.test(value.trim());
}

export function clean(value, max = 120) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export function siteOrigin(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host || '');
  const proto = (req.headers['x-forwarded-proto'] || (local ? 'http' : 'https')).split(',')[0];
  return `${proto}://${host}`;
}

export async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  const chunks = [];
  for await (const c of req) chunks.push(c);
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { return {}; }
}

export function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

export function fail(res, err, fallback = 'Something went wrong on our side. Please try again.') {
  if (err && err.user) return send(res, 400, { error: err.message, field: err.field });
  console.error(err);
  return send(res, 500, { error: fallback });
}
