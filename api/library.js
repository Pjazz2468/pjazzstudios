// GET /api/library?t=<token> -> the buyer's purchases, download links and full-stem streams.
import { db, dbReady, eq, inList, signUrls } from '../lib/db.js';
import { libraryFor, send, fail } from '../lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return send(res, 405, { error: 'Use GET.' });
  const token = new URL(req.url, 'http://local').searchParams.get('t') || '';
  if (!/^[a-f0-9]{24,64}$/.test(token)) return send(res, 400, { error: 'This library link is incomplete. Open the full link from your purchase.' });
  if (!dbReady()) return send(res, 503, { error: 'Libraries are not switched on yet.' });
  try {
    const customer = await db.one('customers', `select=email,name&library_token=${eq(token)}`);
    if (!customer) return send(res, 404, { error: 'We could not find this library. Check the link, or message us with your payment reference.' });
    const lib = await libraryFor(customer.email);
    // full stems: signed, short-lived links to the private files of every song the buyer owns
    const songIds = lib.songs.map((s) => s.id);
    const tracks = songIds.length ? await db.select('tracks', `select=song_id,name,sort,file_path&song_id=${inList(songIds)}&file_path=neq.&order=sort`) : [];
    const signed = await signUrls('stems', tracks.map((t) => t.file_path));
    for (const s of lib.songs) {
      s.tracks = tracks.filter((t) => t.song_id === s.id && signed[t.file_path]).map((t) => ({ name: t.name, url: signed[t.file_path] }));
    }
    res.setHeader('X-Robots-Tag', 'noindex');
    return send(res, 200, { name: customer.name, email: customer.email, ...lib });
  } catch (err) { return fail(res, err); }
}
