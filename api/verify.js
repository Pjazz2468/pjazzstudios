// GET /api/verify?reference=... -> { ok, bundle, name, url }
// Confirms the payment with Paystack before revealing the download link.
import { metric } from '@vercel/functions';
import { PAID_TIERS, findBundle, chargeCoversBundle, downloadUrlFor, send } from '../lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Use GET.' });
  const url = new URL(req.url, 'http://local');
  const reference = (url.searchParams.get('reference') || url.searchParams.get('trxref') || '').trim();
  if (!/^[A-Za-z0-9_.=-]{6,100}$/.test(reference)) return send(res, 400, { error: 'This link is missing a payment reference.' });

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return send(res, 503, { error: 'Payments are not switched on yet.' });

  try {
    const r = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${secret}` },
    });
    const data = await r.json();
    const tx = data && data.data;
    if (!r.ok || !tx) {
      metric('checkout.verify', 1, { outcome: 'not_found' });
      return send(res, 404, { error: 'We could not find this payment. If you were charged, send us the reference on WhatsApp.' });
    }
    if (tx.status !== 'success') {
      metric('checkout.verify', 1, { outcome: tx.status || 'unpaid' });
      return send(res, 402, { error: 'This payment has not gone through yet.', status: tx.status, retry: tx.status === 'ongoing' || tx.status === 'pending' });
    }
    const bundleId = tx.metadata && tx.metadata.bundle;
    const bundle = PAID_TIERS.includes(bundleId) ? findBundle(bundleId) : null;
    if (!bundle || !chargeCoversBundle({ amountKobo: tx.amount, currency: tx.currency, paidAt: tx.paid_at }, bundle)) {
      metric('checkout.verify', 1, { outcome: 'mismatch' });
      return send(res, 409, { error: 'This payment does not match a bundle price. Send us the reference on WhatsApp and we will sort it out.' });
    }
    const link = downloadUrlFor(bundle.id);
    metric('checkout.verify', 1, { outcome: 'paid', bundle: bundle.id });
    return send(res, 200, {
      ok: true,
      bundle: bundle.id,
      bundleName: bundle.name,
      name: (tx.metadata && tx.metadata.name) || '',
      email: tx.customer && tx.customer.email,
      reference,
      url: link,
    });
  } catch {
    metric('checkout.verify', 1, { outcome: 'network_error' });
    return send(res, 502, { error: 'We could not reach Paystack to confirm. Refresh this page in a moment.', retry: true });
  }
}
