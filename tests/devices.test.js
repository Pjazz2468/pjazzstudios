import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// a tiny in-memory stand-in for the library_devices table behind the REST API
process.env.SUPABASE_URL = 'https://db.test';
process.env.SUPABASE_SECRET_KEY = 'sb_secret_test';
let rows = [], n = 0;
const param = (url, k) => { const v = url.searchParams.get(k); return v && decodeURIComponent(v.replace(/^eq\./, '')); };
globalThis.fetch = async (input, init = {}) => {
  const url = new URL(input);
  const method = init.method || 'GET';
  const email = param(url, 'email'), id = param(url, 'id');
  let out;
  if (method === 'GET') out = rows.filter((r) => r.email === email);
  if (method === 'POST') { const r = { id: `d${++n}`, alt_key: null, created_at: new Date(Date.now() + n).toISOString(), last_seen: new Date().toISOString(), ...JSON.parse(init.body) }; rows.push(r); out = [r]; }
  if (method === 'PATCH') { out = rows.filter((r) => r.id === id); out.forEach((r) => Object.assign(r, JSON.parse(init.body))); }
  if (method === 'DELETE') { out = rows.filter((r) => r.id === id && r.email === email); rows = rows.filter((r) => !out.includes(r)); }
  return new Response(JSON.stringify(out), { status: 200 });
};
const { admitDevice, removeDevice, readDevice, labelFor, DEVICE_LIMIT } = await import('../lib/devices.js');

const dev = (key, sig = 'abc', kind = 'browser') => ({ key, sig, kind, label: 'iPhone · Safari' });
const K = (c) => c.repeat(32);
beforeEach(() => { rows = []; });

test('a library link opens on two devices and turns the third away', async () => {
  assert.equal(DEVICE_LIMIT, 2);
  assert.equal((await admitDevice('a@x.com', dev(K('a'), 'phone1'))).ok, true);
  assert.equal((await admitDevice('a@x.com', dev(K('b'), 'laptop1'))).ok, true);
  const third = await admitDevice('a@x.com', dev(K('c'), 'phone2'));
  assert.equal(third.ok, false);
  assert.equal(third.devices.length, 2);
  // the first two keep working
  assert.equal((await admitDevice('a@x.com', dev(K('a'), 'phone1'))).ok, true);
});

test('Safari and the installed app on the same phone count as one device', async () => {
  await admitDevice('a@x.com', dev(K('a'), 'phone1', 'browser'));
  const app = await admitDevice('a@x.com', dev(K('b'), 'phone1', 'app'));
  assert.equal(app.ok, true);
  assert.equal(rows.length, 1);
  assert.equal((await admitDevice('a@x.com', dev(K('c'), 'laptop1'))).ok, true); // second slot still free
  assert.equal((await admitDevice('a@x.com', dev(K('b'), 'phone1', 'app'))).ok, true); // app keeps working
});

test('an identical phone opened in a browser does not ride on the owner’s slot', async () => {
  await admitDevice('a@x.com', dev(K('a'), 'phone1', 'browser'));
  await admitDevice('a@x.com', dev(K('b'), 'laptop1'));
  // same model, same OS, same time zone, but also a browser: needs its own slot
  assert.equal((await admitDevice('a@x.com', dev(K('c'), 'phone1', 'browser'))).ok, false);
});

test('a device can free a slot by removing another, but not itself', async () => {
  const a = await admitDevice('a@x.com', dev(K('a'), 'p1'));
  const b = await admitDevice('a@x.com', dev(K('b'), 'p2'));
  assert.equal(await removeDevice('a@x.com', a.device.id, a.device.id), false);
  assert.equal(await removeDevice('a@x.com', a.device.id, b.device.id), true);
  assert.equal((await admitDevice('a@x.com', dev(K('c'), 'p3'))).ok, true);
});

test('another buyer’s devices are separate', async () => {
  await admitDevice('a@x.com', dev(K('a'), 'p1'));
  await admitDevice('a@x.com', dev(K('b'), 'p2'));
  assert.equal((await admitDevice('b@x.com', dev(K('c'), 'p3'))).ok, true);
});

test('requests without a proper device id are refused, labels are readable', () => {
  assert.equal(readDevice({ headers: {} }), null);
  assert.equal(readDevice({ headers: { 'x-pjz-device': 'short' } }), null);
  const d = readDevice({ headers: { 'x-pjz-device': K('a'), 'x-pjz-sig': 'zz9', 'x-pjz-kind': 'app', 'user-agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X)' } });
  assert.equal(d.kind, 'app');
  assert.equal(d.label, 'iPhone · app');
  assert.equal(labelFor('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36', 'browser'), 'Windows computer · Chrome');
  assert.equal(labelFor('Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36', 'browser'), 'Android phone · Chrome');
});
