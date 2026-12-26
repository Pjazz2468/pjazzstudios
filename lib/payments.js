// Confirming a payment with Paystack, shared by the success page (/api/verify), the Paystack
// webhook (/api/paystack) and Find my library (/api/find). Only Paystack's own answer marks an
// order paid, and only a pending order can become paid (revoked or cancelled orders stay closed).
import { metric } from '@vercel/functions';
import { db, eq } from './db.js';
import { syncHire } from './hire.js';

/**
 * Check one order's payment with Paystack and mark it paid when it went through.
 * -> { ok: true, order }                 paid (now or before)
 * -> { ok: false, http, error, retry? }  not paid, unknown, or not payable any more
 */
export async function confirmPayment(reference, source = 'verify') {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return { ok: false, http: 503, error: 'Payments are not switched on yet.' };
  const order = await db.one('orders', `select=*&reference=${eq(reference)}`);
  if (!order) {
    metric('checkout.verify', 1, { outcome: 'unknown_order', source });
    return { ok: false, http: 404, error: 'We could not find this payment. If you were charged, send us the reference on WhatsApp.' };
  }
  if (order.status === 'paid') return { ok: true, order };

  const r = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secret}` },
  });
  const data = await r.json().catch(() => ({}));
  const tx = data && data.data;
  if (!r.ok || !tx) {
    metric('checkout.verify', 1, { outcome: 'not_found', source });
    return { ok: false, http: 404, retry: true, error: 'Paystack has no record of this payment yet. If you were charged, send us the reference on WhatsApp.' };
  }
  if (tx.status !== 'success') {
    metric('checkout.verify', 1, { outcome: tx.status || 'unpaid', source });
    if (['failed', 'abandoned', 'reversed'].includes(tx.status) && order.status === 'pending') {
      await db.update('orders', `reference=${eq(reference)}&status=eq.pending`, { status: 'failed' });
    }
    return { ok: false, http: 402, status: tx.status, retry: tx.status === 'ongoing' || tx.status === 'pending', error: 'This payment has not gone through yet.' };
  }
  // a Paystack test payment never unlocks anything on the live site
  if (tx.domain === 'test' && secret.startsWith('sk_live_')) {
    metric('checkout.verify', 1, { outcome: 'test_payment', source });
    return { ok: false, http: 402, error: 'This was a test payment, so nothing was charged. Please buy again to get your purchase.' };
  }
  if (tx.currency !== 'NGN' || tx.amount < order.amount * 100) {
    metric('checkout.verify', 1, { outcome: 'mismatch', source });
    return { ok: false, http: 409, error: 'This payment does not match the order amount. Send us the reference on WhatsApp and we will sort it out.' };
  }
  const [paid] = await db.update('orders', `reference=${eq(reference)}&status=eq.pending`, { status: 'paid', paid_at: tx.paid_at || new Date().toISOString() });
  if (!paid) {
    // another check (the success page, the webhook) may have just marked it paid: that's fine
    const now = await db.one('orders', `select=*&reference=${eq(reference)}`);
    if (now && now.status === 'paid') return { ok: true, order: now };
    metric('checkout.verify', 1, { outcome: 'closed_order', source });
    return { ok: false, http: 409, error: 'This order is closed. Please buy again, or message us on WhatsApp with this reference if you were charged.' };
  }
  if (paid.kind === 'hire') for (const l of paid.lines || []) if (l.type === 'hire') await syncHire(l.id);
  metric('checkout.verify', 1, { outcome: 'paid', kind: order.kind, source });
  metric('checkout.revenue_ngn', order.amount, { kind: order.kind });
  return { ok: true, order: paid };
}
