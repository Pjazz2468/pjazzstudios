// POST /api/flutterwave  (Flutterwave webhook; set it in Flutterwave → Settings → Webhooks, with a secret hash)
// Flutterwave calls this when a payment completes, so an order is confirmed even if the buyer never came
// back to the site. The verif-hash header must match FLUTTERWAVE_WEBHOOK_HASH, and the payment is still
// re-checked with Flutterwave before anything is unlocked.
import { timingSafeEqual } from 'node:crypto';
import { metric } from '@vercel/functions';
import { dbReady } from '../lib/db.js';
import { send, readJson } from '../lib/store.js';
import { confirmPayment } from '../lib/payments.js';

const same = (a, b) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' });
  const hash = process.env.FLUTTERWAVE_WEBHOOK_HASH;
  if (!hash || !process.env.FLUTTERWAVE_SECRET_KEY || !dbReady()) return send(res, 503, { error: 'Payments are not switched on yet.' });
  if (!same(String(req.headers['verif-hash'] || ''), hash)) { metric('flutterwave.webhook', 1, { outcome: 'bad_signature' }); return send(res, 401, { error: 'Bad signature.' }); }

  const event = await readJson(req);
  const data = (event && event.data) || {};
  const reference = String(data.tx_ref || data.txRef || '');
  if (!/^pjz_[A-Za-z0-9_]{4,90}$/.test(reference) || !['successful', 'completed'].includes(String(data.status || '').toLowerCase())) {
    metric('flutterwave.webhook', 1, { outcome: 'ignored' });
    return send(res, 200, { ok: true, ignored: true });
  }
  try {
    const r = await confirmPayment(reference, 'webhook');
    metric('flutterwave.webhook', 1, { outcome: r.ok ? 'confirmed' : 'not_confirmed' });
    // answer 200 either way so Flutterwave does not retry a payment that can never be confirmed
    return send(res, 200, { ok: true, confirmed: r.ok });
  } catch (err) {
    console.error('flutterwave webhook', err);
    return send(res, 500, { error: 'Try again.' }); // Flutterwave retries
  }
}
