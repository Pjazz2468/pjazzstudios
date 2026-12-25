// POST /api/paystack  (Paystack webhook; set it in Paystack → Settings → API Keys & Webhooks)
// Paystack calls this when a payment succeeds, so an order is confirmed even if the buyer closed the
// page or lost network before coming back to the site. The request is checked against Paystack's
// signature, and the payment itself is still re-checked with Paystack before anything is unlocked.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { metric } from '@vercel/functions';
import { dbReady } from '../lib/db.js';
import { send } from '../lib/store.js';
import { confirmPayment } from '../lib/payments.js';

async function rawBody(req) {
  const chunks = [];
  for await (const c of req) chunks.push(typeof c === 'string' ? Buffer.from(c) : c);
  if (chunks.length) return Buffer.concat(chunks);
  // some runtimes hand over the body already read
  if (typeof req.body === 'string') return Buffer.from(req.body);
  if (Buffer.isBuffer(req.body)) return req.body;
  return Buffer.from(req.body ? JSON.stringify(req.body) : '');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' });
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret || !dbReady()) return send(res, 503, { error: 'Payments are not switched on yet.' });

  const body = await rawBody(req);
  const given = String(req.headers['x-paystack-signature'] || '');
  const expected = createHmac('sha512', secret).update(body).digest('hex');
  const ok = given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected));
  if (!ok) { metric('paystack.webhook', 1, { outcome: 'bad_signature' }); return send(res, 401, { error: 'Bad signature.' }); }

  let event = {};
  try { event = JSON.parse(body.toString('utf8')); } catch { return send(res, 400, { error: 'Bad JSON.' }); }
  const reference = event && event.data && String(event.data.reference || '');
  // only our own checkout's payments, only successful charges
  if (event.event !== 'charge.success' || !/^pjz_[A-Za-z0-9_]{4,90}$/.test(reference)) {
    metric('paystack.webhook', 1, { outcome: 'ignored' });
    return send(res, 200, { ok: true, ignored: true });
  }
  try {
    const r = await confirmPayment(reference, 'webhook');
    metric('paystack.webhook', 1, { outcome: r.ok ? 'paid' : 'not_paid' });
    // 200 either way, so Paystack doesn't keep retrying an order that can't be paid (test payment, closed order)
    return send(res, 200, { ok: r.ok });
  } catch (err) {
    console.error(err);
    metric('paystack.webhook', 1, { outcome: 'error' });
    return send(res, 500, { error: 'Try again.' }); // Paystack retries
  }
}
