// International prices. Nigerian visitors pay in naira through Paystack; everyone else sees the $, £ or €
// prices Pjazz sets in admin and pays through Flutterwave. A currency is only offered once every price it
// needs is filled in (see intlReady); until then those visitors see naira. js/data.js mirrors these rules
// for display; the server (lib/store.js quote) is what decides the amount charged.
export const FX = { USD: '$', GBP: '£', EUR: '€' };
export const CURRENCIES = ['NGN', ...Object.keys(FX)];
const EURO = new Set(['AT', 'BE', 'HR', 'CY', 'EE', 'FI', 'FR', 'DE', 'GR', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PT', 'SK', 'SI', 'ES', 'AD', 'MC', 'SM', 'VA', 'ME', 'XK']);
const POUND = new Set(['GB', 'GG', 'JE', 'IM']);

/** Which currency a visitor from this country sees (two-letter country code; unknown = naira). */
export function currencyFor(country) {
  const c = String(country || '').toUpperCase();
  if (!c || c === 'NG') return 'NGN';
  if (POUND.has(c)) return 'GBP';
  if (EURO.has(c)) return 'EUR';
  return 'USD';
}

/** A positive amount with at most 2 decimals, or null. */
export function amt(v) {
  const n = typeof v === 'string' ? Number(v.replace(/[^\d.]/g, '')) : Number(v);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}

export function money(n, cur = 'NGN') {
  const v = Number(n) || 0;
  if (cur === 'NGN') return '₦' + Math.round(v).toLocaleString('en-NG');
  return (FX[cur] || '') + (Number.isInteger(v) ? v.toLocaleString('en-US') : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
}

/** Smallest charge each provider accepts. */
export const minCharge = (cur) => (cur === 'NGN' ? 100 : 1);

/** Half a hire job's price: whole naira, or cents for other currencies. */
export function half(price, cur = 'NGN') {
  return cur === 'NGN' ? Math.round(price / 2) : Math.round(price * 50) / 100;
}

/** The "whole arena" price in another currency keeps the same discount as the naira one. */
export function allPrice(sumFx, sumNgn, ngnAll) {
  if (!Number.isInteger(ngnAll) || !(sumNgn > 0)) return sumFx;
  return Math.max(1, Math.round((sumFx * ngnAll) / sumNgn));
}
