// Waitlist for the new pjazzstudios (musicians open their own stores).
// POST /api/waitlist { name, email, whatsapp?, role, sells[], ready?, country, fee?, hire?, ref? }
//   -> { ok, code, position, referrals, first }   (joining again with the same email returns the same place)
// GET  /api/waitlist?code=xxxx -> { position, referrals, first }   (the visitor's own place)
// GET  /api/waitlist           -> { count }   (null until 50 people have joined)
// Every friend who joins through someone's link moves them up 3 places.
import { randomBytes } from 'node:crypto';
import { metric } from '@vercel/functions';
import { db, dbReady, eq } from '../lib/db.js';
import { readJson, send, fail, clean, isEmail } from '../lib/store.js';

const SHOW_COUNT_FROM = 50;
const MOVE_UP = 3;
const ROLES = ['sell', 'buy', 'both'], SELLS = ['stems', 'beats', 'loops', 'tracks', 'presets'], READY = ['1-10', '11-50', '50+'], FEE = ['yes', 'maybe', 'no'];
const CODE = /^[a-z0-9]{6,12}$/;

/** Everyone's place: join order, minus 3 places per friend they brought in. */
async function places() {
  const rows = await db.select('waitlist', 'select=ref_code,referred_by,name,created_at&order=created_at.asc&limit=20000');
  const refs = {};
  rows.forEach((r) => { if (r.referred_by && r.referred_by !== r.ref_code) refs[r.referred_by] = (refs[r.referred_by] || 0) + 1; });
  const ranked = rows.map((r, i) => ({ code: r.ref_code, name: r.name, i, score: i - MOVE_UP * (refs[r.ref_code] || 0) }))
    .sort((a, b) => a.score - b.score || a.i - b.i);
  const pos = {};
  ranked.forEach((r, k) => { pos[r.code] = { position: k + 1, referrals: refs[r.code] || 0, first: String(r.name || '').trim().split(/\s+/)[0] || '' }; });
  return { pos, total: rows.length };
}

export default async function handler(req, res) {
  if (!dbReady()) return send(res, 503, { error: 'The waitlist is not open yet.' });
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const code = new URL(req.url, 'http://local').searchParams.get('code') || '';
      const { pos, total } = await places();
      if (CODE.test(code)) return pos[code] ? send(res, 200, pos[code]) : send(res, 404, { error: 'Not found.' });
      return send(res, 200, { count: total >= SHOW_COUNT_FROM ? total : null });
    }
    if (req.method !== 'POST') return send(res, 405, { error: 'Use GET or POST.' });

    const b = await readJson(req);
    // spam trap: a hidden box people never see. (It used to be called "website", which browsers auto-fill,
    // so real people were turned away; that old field is now ignored.)
    if (b.hp) return send(res, 400, { error: 'Something went wrong. Refresh the page and try again.' });
    const email = clean(b.email, 254).toLowerCase();
    if (!isEmail(email)) return send(res, 400, { error: 'Enter an email like name@gmail.com.', field: 'email' });
    const name = clean(b.name, 80);
    if (!name) return send(res, 400, { error: 'Tell us your name.', field: 'name' });
    const role = ROLES.includes(b.role) ? b.role : null;
    if (!role) return send(res, 400, { error: 'Choose whether you want to sell, buy or both.', field: 'role' });
    const selling = role !== 'buy';
    const row = {
      name, email, role,
      whatsapp: clean(b.whatsapp, 30),
      country: clean(b.country, 60),
      sells: selling && Array.isArray(b.sells) ? [...new Set(b.sells.filter((x) => SELLS.includes(x)))] : [],
      ready: selling && READY.includes(b.ready) ? b.ready : null,
      fee_answer: selling && FEE.includes(b.fee) ? b.fee : null,
      hire: selling && b.hire === true,
    };
    if (selling && !row.sells.length) return send(res, 400, { error: 'Pick what you’d sell.', field: 'sells' });

    const existing = await db.one('waitlist', `select=ref_code&email=${eq(email)}`);
    let code;
    if (existing) {
      code = existing.ref_code; // same person again: keep their place and code; new answers replace old ones, blanks don't wipe them
      const patch = Object.fromEntries(Object.entries(row).filter(([, v]) => v !== null && v !== '' && v !== false && !(Array.isArray(v) && !v.length)));
      await db.update('waitlist', `email=${eq(email)}`, patch, { returning: false });
    } else {
      const ref = String(b.ref || '').toLowerCase();
      const referrer = CODE.test(ref) ? await db.one('waitlist', `select=ref_code&ref_code=${eq(ref)}`) : null;
      for (let tries = 0; tries < 5 && !code; tries++) {
        const c = randomBytes(5).toString('base64url').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 7);
        if (c.length < 6) continue;
        try { await db.insert('waitlist', { ...row, ref_code: c, referred_by: referrer ? referrer.ref_code : null }, { returning: false }); code = c; }
        catch (err) { if (!/duplicate|unique/i.test(String(err.message))) throw err; if (/email/i.test(String(err.message))) { code = (await db.one('waitlist', `select=ref_code&email=${eq(email)}`)).ref_code; } }
      }
      if (!code) throw new Error('Could not save your place. Try again.');
      metric('waitlist.join', 1, { role, referred: referrer ? 'yes' : 'no' });
    }
    const { pos } = await places();
    return send(res, 200, { ok: true, code, again: !!existing, ...(pos[code] || { position: null, referrals: 0, first: name.split(/\s+/)[0] }) });
  } catch (err) { return fail(res, err); }
}
