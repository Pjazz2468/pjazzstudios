// Each library link works on at most DEVICE_LIMIT devices.
// The browser sends three headers with every library request:
//   X-Pjz-Device  a random id kept on that phone or computer
//   X-Pjz-Sig     a rough device signature (OS from the user agent, screen size, pixel ratio, time zone)
//   X-Pjz-Kind    'app' when it runs as the installed app, otherwise 'browser'
// Safari and the installed app on the same iPhone keep separate storage, so they send different ids.
// A new id with the same signature and the *other* kind is folded into that device (alt_key) once,
// instead of taking the second slot.
import { db, eq } from './db.js';

export const DEVICE_LIMIT = 2;
const KEY = /^[a-z0-9-]{16,64}$/;
const SIG = /^[a-z0-9]{1,32}$/;

export function readDevice(req) {
  const h = (n) => String(req.headers[n] || '').trim().toLowerCase();
  const key = h('x-pjz-device'), sig = h('x-pjz-sig'), kind = h('x-pjz-kind') === 'app' ? 'app' : 'browser';
  if (!KEY.test(key)) return null;
  return { key, sig: SIG.test(sig) ? sig : '', kind, label: labelFor(String(req.headers['user-agent'] || ''), kind) };
}

// "iPhone · Safari", "Android phone · Chrome", "Windows computer · Edge", "Mac · app" …
export function labelFor(ua, kind) {
  const device = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) ? 'iPad'
    : /Android/.test(ua) ? (/Mobile/.test(ua) ? 'Android phone' : 'Android tablet')
    : /Macintosh|Mac OS X/.test(ua) ? 'Mac' : /Windows/.test(ua) ? 'Windows computer'
    : /CrOS/.test(ua) ? 'Chromebook' : /Linux/.test(ua) ? 'Linux computer' : 'Device';
  if (kind === 'app') return `${device} · app`;
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet'
    : /CriOS|Chrome\//.test(ua) ? 'Chrome' : /FxiOS|Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'browser';
  return `${device} · ${browser}`;
}

const pub = (r, me) => ({ id: r.id, label: r.label, last_seen: r.last_seen, here: r.id === me });

/** -> { ok: true, device, devices } or { ok: false, devices } when the limit is reached */
export async function admitDevice(email, d) {
  const rows = await db.select('library_devices', `select=*&email=${eq(email)}&order=created_at`);
  let row = rows.find((r) => r.device_key === d.key || r.alt_key === d.key);
  if (!row && d.sig) {
    // the same phone seen through the other door (Safari vs installed app)
    const twin = rows.find((r) => r.signature === d.sig && r.kind !== d.kind && !r.alt_key);
    if (twin) {
      [row] = await db.update('library_devices', `id=${eq(twin.id)}`, { alt_key: d.key, last_seen: new Date().toISOString(), ...(d.kind === 'app' ? { label: d.label } : {}) });
    }
  } else if (row) {
    const stale = Date.now() - new Date(row.last_seen).getTime() > 6 * 3600e3;
    if (stale) [row] = await db.update('library_devices', `id=${eq(row.id)}`, { last_seen: new Date().toISOString() });
  }
  if (!row) {
    if (rows.length >= DEVICE_LIMIT) return { ok: false, devices: rows.map((r) => pub(r)) };
    [row] = await db.insert('library_devices', { email, device_key: d.key, kind: d.kind, signature: d.sig, label: d.label });
    rows.push(row);
  }
  const all = rows.map((r) => (r.id === row.id ? row : r));
  return { ok: true, device: row, devices: all.map((r) => pub(r, row.id)) };
}

/** Remove another device from this library (only a device that is already admitted may do this). */
export async function removeDevice(email, me, id) {
  if (id === me) return false;
  const gone = await db.remove('library_devices', `id=${eq(id)}&email=${eq(email)}`);
  return gone.length > 0;
}
