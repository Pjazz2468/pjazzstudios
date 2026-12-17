// POST /api/free { email, name? } -> { url }
import { metric } from '@vercel/functions';
import { isEmail, clean, downloadUrlFor, readJson, send } from '../lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' });
  const body = await readJson(req);
  const email = clean(body.email, 254).toLowerCase();
  if (!isEmail(email)) return send(res, 400, { error: 'Enter a valid email to get the free pack.', field: 'email' });

  const url = downloadUrlFor('free');
  if (!url) return send(res, 503, { error: 'The free pack is being uploaded. Check back soon or message us on WhatsApp.' });

  const signup = { email, name: clean(body.name), at: new Date().toISOString() };
  console.log('free-signup', JSON.stringify(signup));
  const hook = process.env.FREE_SIGNUP_WEBHOOK_URL;
  if (hook) {
    try {
      await fetch(hook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(signup), signal: AbortSignal.timeout(4000) });
    } catch { /* never block the download on the list */ }
  }
  metric('free.signup', 1);
  return send(res, 200, { ok: true, url });
}
