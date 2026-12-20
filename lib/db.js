// Minimal Supabase REST client for the Vercel functions (server-side only).
// Uses the project's secret key, which bypasses row level security, so it must never reach a browser.

const URL_ = () => (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const KEY = () => process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';

export const dbReady = () => Boolean(URL_() && KEY());

function headers(extra = {}) {
  const key = KEY();
  const h = { apikey: key, 'Content-Type': 'application/json', ...extra };
  // legacy service_role keys are JWTs and also go in Authorization; new sb_secret_ keys go in apikey only
  if (key.startsWith('eyJ')) h.Authorization = `Bearer ${key}`;
  return h;
}

async function call(path, { method = 'GET', body, prefer } = {}) {
  const r = await fetch(`${URL_()}/rest/v1/${path}`, {
    method,
    headers: headers(prefer ? { Prefer: prefer } : {}),
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  const data = text ? JSON.parse(text) : null;
  if (!r.ok) {
    const err = new Error(`db ${method} ${path.split('?')[0]} ${r.status}: ${data && (data.message || data.error) || text}`);
    err.status = r.status;
    throw err;
  }
  return data;
}

export const db = {
  select: (table, query = '') => call(`${table}?${query}`),
  one: async (table, query) => (await call(`${table}?${query}&limit=1`))[0] || null,
  insert: (table, row, { returning = true, upsert = false } = {}) =>
    call(table, { method: 'POST', body: row, prefer: `${returning ? 'return=representation' : 'return=minimal'}${upsert ? ',resolution=merge-duplicates' : ''}` }),
  update: (table, query, patch) => call(`${table}?${query}`, { method: 'PATCH', body: patch, prefer: 'return=representation' }),
  remove: (table, query) => call(`${table}?${query}`, { method: 'DELETE', prefer: 'return=representation' }),
};

/** Short-lived signed URLs for private storage objects (full stems). */
export async function signUrls(bucket, paths, expiresIn = 60 * 60 * 6) {
  if (!paths.length) return {};
  const r = await fetch(`${URL_()}/storage/v1/object/sign/${bucket}`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ expiresIn, paths }),
  });
  if (!r.ok) throw new Error(`sign ${r.status}`);
  const list = await r.json();
  const out = {};
  for (const x of list) if (x.signedURL && !x.error) out[x.path] = `${URL_()}/storage/v1${x.signedURL}`;
  return out;
}

export const eq = (v) => `eq.${encodeURIComponent(v)}`;
export const inList = (vals) => `in.(${vals.map((v) => `"${String(v).replace(/"/g, '')}"`).join(',')})`;
