// GET /api/geo -> { country, currency }: which currency this visitor sees, from Vercel's country header.
import { send } from '../lib/store.js';
import { currencyFor } from '../lib/fx.js';

export default function handler(req, res) {
  const country = String(req.headers['x-vercel-ip-country'] || '').toUpperCase().slice(0, 2);
  res.setHeader('Cache-Control', 'private, no-store');
  return send(res, 200, { country, currency: currencyFor(country) });
}
