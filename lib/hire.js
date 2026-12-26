// Hire jobs: a hire request with an agreed price, paid on the site (in full, or a 50% deposit then the
// balance) and delivered as files or a Drive link in the client's library. Files unlock once the job is
// delivered and fully paid.
import { db, eq } from './db.js';

export const depositOf = (price) => Math.round(price / 2);
export const PART_LABEL = { full: 'paid in full', deposit: '50% deposit', balance: 'balance' };

/** Where a job stands, from its request row. */
export function hireState(r) {
  const price = r.price || 0, paid = r.paid_amount || 0;
  const balance = Math.max(0, price - paid);
  const delivered = !!r.delivered_at;
  const unlocked = delivered && price > 0 && balance === 0;
  return {
    price, paid, balance, delivered, unlocked,
    canDeposit: !!r.allow_deposit && paid === 0 && price > 0,
    deposit: depositOf(price),
    status: unlocked ? 'delivered' : delivered ? 'ready' : paid > 0 ? 'in_progress' : 'unpaid',
  };
}

/** Recount what has been paid on a job from its paid orders (safe to call again and again). */
export async function syncHire(requestId) {
  const lines = encodeURIComponent(JSON.stringify([{ type: 'hire', id: requestId }]));
  const orders = await db.select('orders', `select=email,amount,lines,paid_at&kind=eq.hire&status=eq.paid&lines=cs.${lines}&order=paid_at.asc`);
  const paid = orders.reduce((t, o) => t + (o.amount || 0), 0);
  const parts = orders.flatMap((o) => (o.lines || []).filter((l) => l.type === 'hire' && l.id === requestId).map((l) => l.part));
  const patch = { paid_amount: paid };
  if (parts.length) patch.pay_plan = parts.includes('deposit') ? 'deposit' : 'full';
  if (orders[0]) patch.buyer_email = orders[0].email;
  await db.update('requests', `id=${eq(requestId)}`, patch, { returning: false });
  return paid;
}
