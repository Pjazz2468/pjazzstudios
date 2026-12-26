// GET /api/library?t=<token> -> the buyer's purchases, download links, and full stems
// (a play link and an expiring download link for every track of every song and loop they own).
// Each library link opens on at most two devices (lib/devices.js); a third gets 403 { code: 'device_limit' }.
// POST /api/library?t=<token> { action: 'remove-device', id } -> frees a slot (only from an admitted device).
import { db, dbReady, eq, inList, signUrls } from '../lib/db.js';
import { libraryFor, getSettings, send, fail, readJson, siteOrigin } from '../lib/store.js';
import { readDevice, admitDevice, removeDevice, DEVICE_LIMIT } from '../lib/devices.js';
import { cldReady, playUrl, downloadUrl } from '../lib/cloudinary.js';
import { hireState } from '../lib/hire.js';

const fileName = (song, track, format) => `${song.title} - ${track.name}.${format}`.replace(/[\\/:*?"<>|]+/g, ' ').trim();

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'POST') return send(res, 405, { error: 'Use GET.' });
  const token = new URL(req.url, 'http://local').searchParams.get('t') || '';
  if (!/^[a-f0-9]{24,64}$/.test(token)) return send(res, 400, { error: 'This library link is incomplete. Open the full link from your purchase.' });
  if (!dbReady()) return send(res, 503, { error: 'Libraries are not switched on yet.' });
  try {
    const customer = await db.one('customers', `select=email,name&library_token=${eq(token)}`);
    if (!customer) return send(res, 404, { error: 'We could not find this library. Check the link, or message us with your payment reference.' });
    res.setHeader('Cache-Control', 'no-store');
    const device = readDevice(req);
    if (!device) return send(res, 400, { code: 'device_required', error: 'Refresh this page to open your library.' });
    const seat = await admitDevice(customer.email, device);
    if (!seat.ok) return send(res, 403, { code: 'device_limit', limit: DEVICE_LIMIT, devices: seat.devices, error: `This library is already open on ${DEVICE_LIMIT} devices.` });
    if (req.method === 'POST') {
      const b = await readJson(req);
      if (b.action !== 'remove-device' || typeof b.id !== 'string') return send(res, 400, { error: 'Unknown action.' });
      const done = await removeDevice(customer.email, seat.device.id, b.id);
      return send(res, done ? 200 : 404, done ? { ok: true } : { error: 'That device is already gone.' });
    }
    const lib = await libraryFor(customer.email);
    const owned = [...lib.songs, ...lib.loops];
    const songIds = owned.map((s) => s.id);
    const tracks = songIds.length
      ? await db.select('tracks', `select=song_id,name,sort,file_path,storage,bytes,bpm,time_signature&song_id=${inList(songIds)}&file_path=neq.&order=sort`)
      : [];
    // site-storage tracks: one batch of signed links (6 hours)
    const local = tracks.filter((t) => t.storage !== 'cloudinary');
    const signed = await signUrls('stems', local.map((t) => t.file_path));
    for (const s of owned) {
      s.tracks = tracks.filter((t) => t.song_id === s.id).map((t) => {
        const format = (t.file_path.split('.').pop() || 'mp3').toLowerCase();
        if (t.storage === 'cloudinary') {
          if (!cldReady()) return null;
          return { name: t.name, url: playUrl(t.file_path), download: downloadUrl(t.file_path), bytes: t.bytes, bpm: t.bpm, time_signature: t.time_signature };
        }
        const url = signed[t.file_path];
        if (!url) return null;
        return { name: t.name, url, download: `${url}&download=${encodeURIComponent(fileName(s, t, format))}`, bytes: t.bytes, bpm: t.bpm, time_signature: t.time_signature };
      }).filter(Boolean);
    }
    // Custom work (hire jobs): the files and Drive link only once the job is delivered and fully paid.
    // Commissioned work is never affected by the Downloads switch.
    const hireLocal = lib.hire.flatMap((j) => (hireState(j).unlocked ? j.files.filter((f) => f.storage !== 'cloudinary').map((f) => f.file_path) : []));
    const hireSigned = hireLocal.length ? await signUrls('stems', hireLocal) : {};
    lib.hire = lib.hire.map((j) => {
      const s = hireState(j);
      const files = s.unlocked ? j.files.map((f) => {
        if (f.storage === 'cloudinary') return cldReady() ? { name: f.name, url: playUrl(f.file_path), download: downloadUrl(f.file_path), bytes: f.bytes } : null;
        const u = hireSigned[f.file_path]; return u ? { name: f.name, url: u, download: `${u}&download=${encodeURIComponent(f.name)}`, bytes: f.bytes } : null;
      }).filter(Boolean) : j.files.map((f) => ({ name: f.name, locked: true }));
      return {
        id: j.id, title: j.job_title || 'Custom work', description: j.job_desc, due: j.due_text, status: s.status,
        currency: s.currency, price: s.price, paid: s.paid, balance: s.balance, files, drive: s.unlocked && /^https:\/\//.test(j.drive_link || '') ? j.drive_link : '',
        hasDrive: !!j.drive_link, payLink: s.balance > 0 && j.pay_token ? `${siteOrigin(req)}/pay?j=${j.pay_token}` : '',
      };
    });

    // Downloads switch (admin → Settings): when off, paid content plays here but has no download or Drive links.
    // Free pack songs and loops, and custom-arena items (VSTs, plugins), always keep theirs.
    const settings = await getSettings();
    const downloadsPaused = settings.downloads_enabled === false;
    if (downloadsPaused) {
      for (const s of owned) {
        if (s.tier === 'free') continue;
        s.download = '';
        s.tracks = (s.tracks || []).map((t) => ({ ...t, download: '' }));
      }
      lib.bundles = lib.bundles.map((b) => (b.id === 'free' ? b : { ...b, download: '' }));
    }
    res.setHeader('X-Robots-Tag', 'noindex');
    return send(res, 200, { name: customer.name, email: customer.email, devices: seat.devices, deviceLimit: DEVICE_LIMIT, downloadsPaused, ...lib });
  } catch (err) { return fail(res, err); }
}
