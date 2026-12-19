// Confirms a request comes from a signed-in admin.
// The admin's Supabase session token (a JWT) is checked here against the project's
// published signing keys, then the email in it must be on the admins list.
// (Asking Supabase's /auth/v1/user with the secret key does not work: with a secret
// key Supabase treats the call as the server and ignores the user's token.)
import { createPublicKey, createVerify } from 'node:crypto';
import { db, eq } from './db.js';

const base = () => (process.env.SUPABASE_URL || '').replace(/\/$/, '');
let jwks = { at: 0, keys: [] };

async function keyFor(kid) {
  const fresh = Date.now() - jwks.at < 10 * 60 * 1000;
  const cached = fresh && jwks.keys.find((x) => x.kid === kid);
  if (cached) return cached;
  const r = await fetch(`${base()}/auth/v1/.well-known/jwks.json`);
  if (!r.ok) return null;
  jwks = { at: Date.now(), keys: (await r.json()).keys || [] };
  return jwks.keys.find((x) => x.kid === kid) || null;
}

const b64url = (s) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');

export async function verifySupabaseJwt(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  let header, claims;
  try { header = JSON.parse(b64url(parts[0])); claims = JSON.parse(b64url(parts[1])); } catch { return null; }
  if (header.alg !== 'ES256' && header.alg !== 'RS256') return null;
  const jwk = await keyFor(header.kid);
  if (!jwk) return null;
  const key = createPublicKey({ key: jwk, format: 'jwk' });
  const verifier = createVerify('SHA256');
  verifier.update(`${parts[0]}.${parts[1]}`);
  const ok = verifier.verify(header.alg === 'ES256' ? { key, dsaEncoding: 'ieee-p1363' } : key, b64url(parts[2]));
  if (!ok) return null;
  const now = Math.floor(Date.now() / 1000);
  if (!claims.exp || claims.exp < now) return null;
  if (claims.iss !== `${base()}/auth/v1`) return null;
  if (claims.aud !== 'authenticated' || claims.role !== 'authenticated' || !claims.sub) return null;
  return claims;
}

export async function requireAdmin(req) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const claims = await verifySupabaseJwt(token);
  const email = String(claims?.email || '').toLowerCase();
  if (!email) return null;
  const row = await db.one('admins', `select=email&email=${eq(email)}`);
  return row ? { email } : null;
}
