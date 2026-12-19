// GET /api/library?t=<token> -> the buyer's purchases, download links, and full stems
// (a play link and an expiring download link for every track of every song they own).
import { db, dbReady, eq, inList, signUrls } from '../lib/db.js';
import { libraryFor, send, fail } from '../lib/store.js';
import { cldReady, playUrl, downloadUrl } from '../lib/cloudinary.js';

const fileName = (song, track, format) => `${song.title} - ${track.name}.${format}`.replace(/[\\/:*?"<>|]+/g, ' ').trim();

export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Use GET.' });
  const token = new URL(req.url, 'http://local').searchParams.get('t') || '';
  if (!/^[a-f0-9]{24,64}$/.test(token)) return send(res, 400, { error: 'This library link is incomplete. Open the full link from your purchase.' });
  if (!dbReady()) return send(res, 503, { error: 'Libraries are not switched on yet.' });
  try {
    const customer = await db.one('customers', `select=email,name&library_token=${eq(token)}`);
    if (!customer) return send(res, 404, { error: 'We could not find this library. Check the link, or message us with your payment reference.' });
    const lib = await libraryFor(customer.email);
    const songIds = lib.songs.map((s) => s.id);
    const tracks = songIds.length
      ? await db.select('tracks', `select=song_id,name,sort,file_path,storage,bytes&song_id=${inList(songIds)}&file_path=neq.&order=sort`)
      : [];
    // site-storage tracks: one batch of signed links (6 hours)
    const local = tracks.filter((t) => t.storage !== 'cloudinary');
    const signed = await signUrls('stems', local.map((t) => t.file_path));
    for (const s of lib.songs) {
      s.tracks = tracks.filter((t) => t.song_id === s.id).map((t) => {
        const format = (t.file_path.split('.').pop() || 'mp3').toLowerCase();
        if (t.storage === 'cloudinary') {
          if (!cldReady()) return null;
          return { name: t.name, url: playUrl(t.file_path), download: downloadUrl(t.file_path), bytes: t.bytes };
        }
        const url = signed[t.file_path];
        if (!url) return null;
        return { name: t.name, url, download: `${url}&download=${encodeURIComponent(fileName(s, t, format))}`, bytes: t.bytes };
      }).filter(Boolean);
    }
    res.setHeader('X-Robots-Tag', 'noindex');
    return send(res, 200, { name: customer.name, email: customer.email, ...lib });
  } catch (err) { return fail(res, err); }
}
