// Flutterwave (international payments in $, £ and €), used next to Paystack (naira).
// Needs FLUTTERWAVE_SECRET_KEY; the webhook also needs FLUTTERWAVE_WEBHOOK_HASH (the "secret hash" set in
// the Flutterwave dashboard, sent back on every webhook as the verif-hash header).
const API = 'https://api.flutterwave.com/v3';
export const flwReady = () => Boolean(process.env.FLUTTERWAVE_SECRET_KEY);
const auth = () => ({ Authorization: `Bearer ${process.env.FLUTTERWAVE_SECRET_KEY}`, 'Content-Type': 'application/json' });

/** Start a hosted payment. -> { ok, url } | { ok: false, error } */
export async function startFlutterwave({ reference, amount, currency, email, name, phone, redirect, description }) {
  const r = await fetch(`${API}/payments`, {
    method: 'POST', headers: auth(),
    body: JSON.stringify({
      tx_ref: reference, amount, currency, redirect_url: redirect,
      customer: { email, name: name || undefined, phonenumber: phone || undefined },
      customizations: { title: 'pjazzstudios', description: String(description || '').slice(0, 200), logo: 'https://pjazzstudios.vercel.app/assets/app/icon-192.png' },
      meta: { source: 'pjazzstudios' },
    }),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.status !== 'success' || !data.data || !data.data.link) return { ok: false, error: data.message || `Flutterwave said ${r.status}` };
  return { ok: true, url: data.data.link };
}

/** Look a payment up by our reference. -> { found, status, amount, currency, paidAt, id } */
export async function checkFlutterwave(reference) {
  const r = await fetch(`${API}/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`, { headers: auth() });
  const data = await r.json().catch(() => ({}));
  const tx = data && data.data;
  if (!r.ok || data.status !== 'success' || !tx) return { found: false };
  return { found: true, status: tx.status, amount: Number(tx.amount), currency: tx.currency, paidAt: tx.created_at, id: tx.id, ref: tx.tx_ref };
}
