// GET /api/verify?reference=...  ->  { ok, kind, lines, name, email, library }
// Confirms the payment with Paystack or Flutterwave (lib/payments.js), marks it paid and returns the buyer's library link.
import { dbReady } from '../lib/db.js';
import { ensureCustomer, siteOrigin, send, fail } from '../lib/store.js';
import { confirmPayment } from '../lib/payments.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Use GET.' });
  const url = new URL(req.url, 'http://local');
  // Paystack sends ?reference= (or trxref), Flutterwave sends ?tx_ref=
  const reference = (url.searchParams.get('reference') || url.searchParams.get('trxref') || url.searchParams.get('tx_ref') || '').trim();
  if (!/^[A-Za-z0-9_.=-]{6,100}$/.test(reference)) return send(res, 400, { error: 'This link is missing a payment reference.' });
  if (!(process.env.PAYSTACK_SECRET_KEY || process.env.FLUTTERWAVE_SECRET_KEY) || !dbReady()) return send(res, 503, { error: 'Payments are not switched on yet.' });

  try {
    const r = await confirmPayment(reference, 'verify');
    if (!r.ok) return send(res, r.http, { error: r.error, status: r.status, retry: r.retry });
    const o = r.order;
    const c = await ensureCustomer({ email: o.email, name: o.name, phone: o.phone });
    return send(res, 200, {
      ok: true, kind: o.kind, lines: o.lines, name: o.name, email: o.email, reference, currency: o.currency || 'NGN', amount: Number(o.amount),
      library: `${siteOrigin(req)}/library?t=${c.library_token}`,
    });
  } catch (err) {
    return fail(res, err, 'We could not confirm the payment just now. Refresh this page in a moment.');
  }
}
