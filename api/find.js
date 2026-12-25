// POST /api/find { email, reference } -> { library }
// Find my library: a buyer on a new phone, or one who lost their link, enters their email and the
// payment reference from their Paystack receipt. Both must match the same order; an order that was
// never confirmed is checked with Paystack first (lib/payments.js).
import { metric } from '@vercel/functions';
import { db, dbReady, eq } from '../lib/db.js';
import { ensureCustomer, isEmail, clean, readJson, send, siteOrigin, fail } from '../lib/store.js';
import { confirmPayment } from '../lib/payments.js';

const NOT_FOUND = 'We couldn’t find a purchase with that email and reference. Check both against your Paystack receipt, or message us on WhatsApp.';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' });
  const body = await readJson(req);
  if (body.website) return send(res, 200, { ok: true }); // honeypot
  const email = clean(body.email, 254).toLowerCase();
  const reference = clean(body.reference, 100).replace(/\s+/g, '');
  if (!isEmail(email)) return send(res, 400, { error: 'Enter the email you used when you paid.', field: 'email' });
  if (!/^pjz_[A-Za-z0-9_]{4,90}$/i.test(reference)) return send(res, 400, { error: 'Enter the payment reference from your Paystack receipt. It starts with pjz_.', field: 'reference' });
  if (!dbReady()) return send(res, 503, { error: 'Libraries are not switched on yet.' });
  try {
    const order = await db.one('orders', `select=reference,email,status&reference=${eq(reference)}`);
    if (!order || order.email.toLowerCase() !== email) { metric('library.find', 1, { outcome: 'no_match' }); return send(res, 404, { error: NOT_FOUND }); }
    if (order.status === 'failed') { metric('library.find', 1, { outcome: 'closed' }); return send(res, 404, { error: 'This order wasn’t completed. If you were charged, message us on WhatsApp with this reference.' }); }
    let o = order;
    if (order.status !== 'paid') {
      const r = await confirmPayment(reference, 'find');
      if (!r.ok) { metric('library.find', 1, { outcome: 'unpaid' }); return send(res, r.http === 404 ? 404 : 402, { error: r.http === 402 ? 'Paystack says this payment hasn’t gone through. If you were charged, message us on WhatsApp with this reference.' : r.error }); }
      o = r.order;
    }
    const customer = await db.one('customers', `select=library_token&email=${eq(o.email)}`) || await ensureCustomer({ email: o.email });
    metric('library.find', 1, { outcome: 'found' });
    return send(res, 200, { ok: true, library: `${siteOrigin(req)}/library?t=${customer.library_token}` });
  } catch (err) { return fail(res, err); }
}
