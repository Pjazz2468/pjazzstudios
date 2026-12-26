// POST /api/checkout
//   { kind: 'bundle', bundle: 'standard'|'premium' }
//   { kind: 'custom', items: [id], songs: [id] } or { kind: 'custom', all: true }
//   { kind: 'install' }
//   { kind: 'hire', token, plan: 'full'|'deposit'|'balance' }   (the private payment link of a hire job)
// plus { email, name?, phone? }  ->  { url, reference }
// Prices are worked out here from the database, saved on a pending order, then charged through Paystack.
import { randomBytes } from 'node:crypto';
import { metric } from '@vercel/functions';
import { db, dbReady } from '../lib/db.js';
import { quote, isEmail, clean, siteOrigin, readJson, send, fail } from '../lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' });
  const started = Date.now();
  const body = await readJson(req);
  const email = clean(body.email, 254).toLowerCase();
  const kind = clean(body.kind, 20) || 'bundle';
  if (!isEmail(email)) return send(res, 400, { error: 'Enter a valid email so Paystack can send your receipt.', field: 'email' });

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !dbReady()) return send(res, 503, { error: 'Payments are not switched on yet. Message us on WhatsApp to buy.' });

  let q;
  try {
    q = await quote({
      kind,
      bundle: clean(body.bundle, 20),
      items: Array.isArray(body.items) ? body.items.slice(0, 200).map((x) => clean(String(x), 60)) : [],
      songs: Array.isArray(body.songs) ? body.songs.slice(0, 200).map((x) => clean(String(x), 60)) : [],
      all: body.all === true,
      token: clean(body.token, 80),
      plan: clean(body.plan, 10),
    });
  } catch (err) { return fail(res, err); }
  if (q.amount < 100) return send(res, 400, { error: 'That selection is free. Nothing to pay.' });

  const reference = `pjz_${q.kind}_${Date.now().toString(36)}${randomBytes(4).toString('hex')}`;
  const name = clean(body.name), phone = clean(body.phone, 30);
  try {
    await db.insert('orders', { reference, kind: q.kind, email, name, phone, lines: q.lines, amount: q.amount }, { returning: false });
  } catch (err) { return fail(res, err); }

  try {
    const r = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        amount: q.amount * 100,
        currency: 'NGN',
        reference,
        callback_url: `${siteOrigin(req)}/success`,
        metadata: {
          kind: q.kind,
          name,
          phone,
          custom_fields: [
            { display_name: 'Purchase', variable_name: 'purchase', value: q.lines.map((l) => l.title).join(', ').slice(0, 280) },
            { display_name: 'Name', variable_name: 'name', value: name || '-' },
          ],
        },
      }),
    });
    const data = await r.json();
    if (!r.ok || !data.status) {
      metric('checkout.init', 1, { outcome: 'paystack_error', kind: q.kind });
      return send(res, 502, { error: 'Paystack could not start the payment. Try again in a moment.' });
    }
    metric('checkout.init', 1, { outcome: 'ok', kind: q.kind });
    metric('checkout.init.latency_ms', Date.now() - started, { kind: q.kind });
    return send(res, 200, { url: data.data.authorization_url, reference });
  } catch {
    metric('checkout.init', 1, { outcome: 'network_error', kind: q.kind });
    return send(res, 502, { error: 'We could not reach Paystack. Check your connection and try again.' });
  }
}
