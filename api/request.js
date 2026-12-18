// POST /api/request -> saves a "hire me" request for Pjazz to follow up.
import { metric } from '@vercel/functions';
import { db, dbReady } from '../lib/db.js';
import { isEmail, clean, readJson, send, fail } from '../lib/store.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' });
  const b = await readJson(req);
  if (b.website) return send(res, 200, { ok: true }); // honeypot
  const kind = b.kind === 'track' ? 'track' : 'stem';
  const name = clean(b.name, 120), email = clean(b.email, 254).toLowerCase(), whatsapp = clean(b.whatsapp, 30).replace(/[^\d+]/g, '');
  const details = clean(b.details, 4000);
  if (!name) return send(res, 400, { error: 'Tell us your name.', field: 'name' });
  if (!email && !whatsapp) return send(res, 400, { error: 'Add an email or a WhatsApp number so Pjazz can reach you.', field: 'email' });
  if (email && !isEmail(email)) return send(res, 400, { error: 'That email doesn’t look right. Check it, or leave it empty and use WhatsApp.', field: 'email' });
  if (details.length < 10) return send(res, 400, { error: 'Describe the work in a sentence or two so Pjazz knows what you need.', field: 'details' });
  if (!dbReady()) return send(res, 503, { error: 'Requests are not switched on yet. Message us on WhatsApp instead.' });
  try {
    await db.insert('requests', {
      kind, name, email, whatsapp, details,
      song: clean(b.song, 200), reference_link: clean(b.reference_link, 500), song_key: clean(b.song_key, 20),
      tempo: clean(b.tempo, 30), deadline: clean(b.deadline, 60), budget: clean(b.budget, 60),
    }, { returning: false });
    metric('hire.request', 1, { kind });
    return send(res, 200, { ok: true });
  } catch (err) { return fail(res, err); }
}
