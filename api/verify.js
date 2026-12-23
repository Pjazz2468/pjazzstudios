// GET /api/verify?reference=...  ->  { ok, kind, lines, name, email, library }
// Confirms the payment with Paystack, checks it against the saved order, marks it paid
// and returns the buyer's personal library link.
import { metric } from '@vercel/functions';
import { db, dbReady, eq } from '../lib/db.js';
import { ensureCustomer, siteOrigin, send, fail } from '../lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Use GET.' });
  const url = new URL(req.url, 'http://local');
  const reference = (url.searchParams.get('reference') || url.searchParams.get('trxref') || '').trim();
  if (!/^[A-Za-z0-9_.=-]{6,100}$/.test(reference)) return send(res, 400, { error: 'This link is missing a payment reference.' });

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !dbReady()) return send(res, 503, { error: 'Payments are not switched on yet.' });

  try {
    const order = await db.one('orders', `select=*&reference=${eq(reference)}`);
    if (!order) {
      metric('checkout.verify', 1, { outcome: 'unknown_order' });
      return send(res, 404, { error: 'We could not find this payment. If you were charged, send us the reference on WhatsApp.' });
    }
    const done = async (o) => {
      const c = await ensureCustomer({ email: o.email, name: o.name, phone: o.phone });
      return send(res, 200, {
        ok: true, kind: o.kind, lines: o.lines, name: o.name, email: o.email, reference,
        library: `${siteOrigin(req)}/library?t=${c.library_token}`,
      });
    };
    if (order.status === 'paid') return done(order);

    const r = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${secret}` },
    });
    const data = await r.json();
    const tx = data && data.data;
    if (!r.ok || !tx) {
      metric('checkout.verify', 1, { outcome: 'not_found' });
      return send(res, 404, { error: 'Paystack has no record of this payment yet. If you were charged, send us the reference on WhatsApp.', retry: true });
    }
    if (tx.status !== 'success') {
      metric('checkout.verify', 1, { outcome: tx.status || 'unpaid' });
      if (['failed', 'abandoned', 'reversed'].includes(tx.status)) await db.update('orders', `reference=${eq(reference)}`, { status: 'failed' });
      return send(res, 402, { error: 'This payment has not gone through yet.', status: tx.status, retry: tx.status === 'ongoing' || tx.status === 'pending' });
    }
    // a Paystack test payment never unlocks anything on the live site
    if (tx.domain === 'test' && secret.startsWith('sk_live_')) {
      metric('checkout.verify', 1, { outcome: 'test_payment' });
      return send(res, 402, { error: 'This was a test payment, so nothing was charged. Please buy again to get your purchase.' });
    }
    if (tx.currency !== 'NGN' || tx.amount < order.amount * 100) {
      metric('checkout.verify', 1, { outcome: 'mismatch' });
      return send(res, 409, { error: 'This payment does not match the order amount. Send us the reference on WhatsApp and we will sort it out.' });
    }
    // only a pending order can become paid: a cancelled or revoked order stays closed
    const [paid] = await db.update('orders', `reference=${eq(reference)}&status=eq.pending`, { status: 'paid', paid_at: tx.paid_at || new Date().toISOString() });
    if (!paid) {
      // the success page may check twice at once: if the other check just marked it paid, that's fine
      const now = await db.one('orders', `select=*&reference=${eq(reference)}`);
      if (now && now.status === 'paid') return done(now);
      metric('checkout.verify', 1, { outcome: 'closed_order' });
      return send(res, 409, { error: 'This order is closed. Please buy again, or message us on WhatsApp with this reference if you were charged.' });
    }
    metric('checkout.verify', 1, { outcome: 'paid', kind: order.kind });
    metric('checkout.revenue_ngn', order.amount, { kind: order.kind });
    return done(paid);
  } catch (err) {
    metric('checkout.verify', 1, { outcome: 'error' });
    return fail(res, err, 'We could not confirm the payment just now. Refresh this page in a moment.');
  }
}
