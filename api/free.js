// POST /api/free { email, name? } -> { url, library }
// Records the free pack in the visitor's library and returns its download link.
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
    const link = await db.one('deliverables', `select=download_url&kind=eq.bundle&ref=eq.free`);
    if (!link || !link.download_url) return send(res, 503, { error: 'The free pack is being uploaded. Check back soon or message us on WhatsApp.' });
    const customer = await ensureCustomer({ email, name: clean(body.name) });
    const had = await db.one('orders', `select=id&email=${eq(email)}&kind=eq.bundle&amount=eq.0`);
    if (!had) {
      await db.insert('orders', {
        reference: `pjz_free_${Date.now().toString(36)}${randomBytes(3).toString('hex')}`,
        kind: 'bundle', email, name: clean(body.name), lines: [{ type: 'bundle', id: 'free', title: 'Free Pack', price: 0 }],
        amount: 0, status: 'paid', paid_at: new Date().toISOString(),
      }, { returning: false });
    }
    metric('free.signup', 1, { returning: had ? 'yes' : 'no' });
    return send(res, 200, { ok: true, url: link.download_url, library: `${siteOrigin(req)}/library?t=${customer.library_token}` });
  } catch (err) { return fail(res, err); }
}
