// Pricing and payment rules shared by the API routes.
// Prices come from data/bundles.json so the page and the server never disagree.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const catalog = require('../data/bundles.json');

export const PAID_TIERS = ['standard', 'premium'];

export function saleIsLive(now = new Date(), sale = catalog.sale) {
  if (!sale || !sale.active) return false;
  if (sale.endsAt && now >= new Date(sale.endsAt)) return false;
  return true;
}

export function findBundle(id) {
  return catalog.bundles.find((b) => b.id === id) || null;
}

/** Price in naira a buyer should be charged right now. */
export function currentPrice(bundle, now = new Date()) {
  if (saleIsLive(now) && Number.isFinite(bundle.salePrice)) return bundle.salePrice;
  return bundle.price;
}

/**
 * Whether a verified Paystack charge legitimately pays for a bundle.
 * A sale-price charge only counts if it was paid while the sale was live.
 */
export function chargeCoversBundle({ amountKobo, currency, paidAt }, bundle) {
  if (currency !== 'NGN') return false;
  const naira = amountKobo / 100;
  if (naira >= bundle.price) return true;
  if (Number.isFinite(bundle.salePrice) && naira >= bundle.salePrice) {
    return saleIsLive(paidAt ? new Date(paidAt) : new Date());
  }
  return false;
}

export function downloadUrlFor(id) {
  return process.env[`DOWNLOAD_URL_${id.toUpperCase()}`] || '';
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export function isEmail(value) {
  return typeof value === 'string' && value.length <= 254 && EMAIL.test(value.trim());
}

export function clean(value, max = 120) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export function siteOrigin(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host || '');
  const proto = (req.headers['x-forwarded-proto'] || (local ? 'http' : 'https')).split(',')[0];
  return `${proto}://${host}`;
}

export async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  const chunks = [];
  for await (const c of req) chunks.push(c);
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); } catch { return {}; }
}

export function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}
