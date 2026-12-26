// GET /api/hire?j=<payment link token> -> the job as the client sees it on the payment page
// (title, description, price, what's been paid, whether a 50% deposit is offered). No personal details.
import { db, dbReady, eq } from '../lib/db.js';
import { send, fail } from '../lib/store.js';
import { hireState } from '../lib/hire.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Use GET.' });
  const token = new URL(req.url, 'http://local').searchParams.get('j') || '';
  if (!/^[a-f0-9]{24,64}$/.test(token)) return send(res, 400, { error: 'This payment link is incomplete. Open the full link Pjazz sent you.' });
  if (!dbReady()) return send(res, 503, { error: 'Payments are not switched on yet.' });
  try {
    const r = await db.one('requests', `select=name,job_title,job_desc,due_text,price,currency,allow_deposit,paid_amount,delivered_at,buyer_email,email&pay_token=${eq(token)}`);
    if (!r || !r.price) return send(res, 404, { error: 'This payment link isn’t ready yet. Message Pjazz on WhatsApp.' });
    const s = hireState(r);
    res.setHeader('X-Robots-Tag', 'noindex');
    return send(res, 200, {
      firstName: String(r.name || '').trim().split(/\s+/)[0] || '',
      title: r.job_title || 'Custom work', description: r.job_desc, due: r.due_text,
      currency: s.currency, price: s.price, paid: s.paid, balance: s.balance, deposit: s.deposit, canDeposit: s.canDeposit, delivered: s.delivered, status: s.status,
      email: r.buyer_email || r.email || '',
    });
  } catch (err) { return fail(res, err); }
}
