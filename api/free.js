// POST /api/free { email, name? } -> { library, url? }
// Records the free pack in the visitor's library (free songs and loops play and download there,
// like any paid bundle) and returns the library link. url = the optional extra download link.
import { metric } from '@vercel/functions';
import { randomBytes } from 'node:crypto';
import { db, dbReady, eq } from '../lib/db.js';
import { ensureCustomer, isEmail, clean, readJson, send, siteOrigin, fail } from '../lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' });
  const body = await readJson(req);
  if (body.website) return send(res, 200, { ok: true }); // honeypot
  const email = clean(body.email, 254).toLowerCase();
  if (!isEmail(email)) return send(res, 400, { error: 'Enter a valid email to get the free pack.', field: 'email' });
  if (!dbReady()) return send(res, 503, { error: 'The free pack is being set up. Check back soon or message us on WhatsApp.' });

  try {
    // when the pack has a price (the Almost Free Pack), it goes through Paystack like any bundle
    const pack = await db.one('bundles', 'select=name,price&id=eq.free');
    if (!pack || pack.price > 0) return send(res, 402, { error: `${pack ? pack.name : 'This pack'} is a paid pack now. Refresh the page and pay with Paystack to get it.` });
    const link = await db.one('deliverables', `select=download_url&kind=eq.bundle&ref=eq.free`);
    const customer = await ensureCustomer({ email, name: clean(body.name) });
    const had = await db.one('orders', `select=id&email=${eq(email)}&kind=eq.bundle&amount=eq.0`);
    if (!had) {
      await db.insert('orders', {
        reference: `pjz_free_${Date.now().toString(36)}${randomBytes(3).toString('hex')}`,
        kind: 'bundle', email, name: clean(body.name), lines: [{ type: 'bundle', id: 'free', title: pack.name || 'Free Pack', price: 0 }],
        amount: 0, status: 'paid', paid_at: new Date().toISOString(),
      }, { returning: false });
    }
    metric('free.signup', 1, { returning: had ? 'yes' : 'no' });
    return send(res, 200, { ok: true, url: (link && link.download_url) || '', library: `${siteOrigin(req)}/library?t=${customer.library_token}` });
  } catch (err) { return fail(res, err); }
}
