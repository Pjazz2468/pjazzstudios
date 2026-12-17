// POST /api/checkout { bundle, email, name?, phone? } -> { url }
// Starts a Paystack transaction at the server-side price and returns the hosted checkout URL.
import { randomBytes } from 'node:crypto';
import { metric } from '@vercel/functions';
import { PAID_TIERS, findBundle, currentPrice, isEmail, clean, siteOrigin, readJson, send } from '../lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' });
  const started = Date.now();
  const body = await readJson(req);
  const bundleId = clean(body.bundle, 20);
  const email = clean(body.email, 254).toLowerCase();

  if (!PAID_TIERS.includes(bundleId)) return send(res, 400, { error: 'Pick the Standard or Premium bundle.' });
  if (!isEmail(email)) return send(res, 400, { error: 'Enter a valid email so Paystack can send your receipt.', field: 'email' });

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return send(res, 503, { error: 'Payments are not switched on yet. Message us on WhatsApp to buy.' });

  const bundle = findBundle(bundleId);
  const naira = currentPrice(bundle);
  const reference = `pjz_${bundleId}_${Date.now().toString(36)}${randomBytes(4).toString('hex')}`;

  try {
    const r = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        amount: naira * 100,
        currency: 'NGN',
        reference,
        callback_url: `${siteOrigin(req)}/success?bundle=${bundleId}`,
        metadata: {
          bundle: bundleId,
          name: clean(body.name),
          phone: clean(body.phone, 30),
          custom_fields: [
            { display_name: 'Bundle', variable_name: 'bundle', value: bundle.name },
            { display_name: 'Name', variable_name: 'name', value: clean(body.name) || '-' },
          ],
        },
      }),
    });
    const data = await r.json();
    if (!r.ok || !data.status) {
      metric('checkout.init', 1, { outcome: 'paystack_error', bundle: bundleId });
      return send(res, 502, { error: 'Paystack could not start the payment. Try again in a moment.' });
    }
    metric('checkout.init', 1, { outcome: 'ok', bundle: bundleId });
    metric('checkout.init.latency_ms', Date.now() - started, { bundle: bundleId });
    return send(res, 200, { url: data.data.authorization_url, reference });
  } catch {
    metric('checkout.init', 1, { outcome: 'network_error', bundle: bundleId });
    return send(res, 502, { error: 'We could not reach Paystack. Check your connection and try again.' });
  }
}
