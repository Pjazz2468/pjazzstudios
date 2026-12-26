// POST /api/media  (admins only; send the Supabase session token as Authorization: Bearer)
//   { action: 'status' }                         -> where new uploads go, and whether Cloudinary answers
//   { action: 'sign', songId }                   -> signed parameters for a direct browser upload to Cloudinary
//   { action: 'finalize', songId, name, public_id, format, bytes, duration } -> records the track with its preview
//   { action: 'delete', trackId }                -> removes the audio file and the track
//   { action: 'hire-sign', requestId } / { action: 'hire-finalize', requestId, name, public_id, format, bytes }
//   { action: 'hire-delete', fileId }            -> delivered files of a hire job (private, no preview)
//   { action: 'repreview' }                      -> rebuilds Cloudinary previews after the preview length changes
import { metric } from '@vercel/functions';
import { db, dbReady, eq } from '../lib/db.js';
import { requireAdmin } from '../lib/admin-auth.js';
import { cldReady, cloudName, signUpload, previewUrl, destroy, ping, diagnose } from '../lib/cloudinary.js';
import { readJson, send, fail, clean } from '../lib/store.js';

const UUID = /^[0-9a-f-]{36}$/;

// delete a site-storage track's full file and preview with the server key
async function removeStored(t) {
  const base = process.env.SUPABASE_URL.replace(/\/$/, ''), key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  const del = (bucket, path) => path && !/^https:/.test(path) && fetch(`${base}/storage/v1/object/${bucket}`, {
    method: 'DELETE', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ prefixes: [path] }),
  });
  await Promise.all([del('stems', t.file_path), del('previews', t.preview_path)]);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'Use POST.' });
  if (!dbReady()) return send(res, 503, { error: 'The database is not connected.' });
  let admin;
  try { admin = await requireAdmin(req); } catch (err) { return fail(res, err); }
  if (!admin) return send(res, 401, { error: 'Sign in as an admin first.' });

  const b = await readJson(req);
  try {
    switch (b.action) {
      case 'status': {
        if (!process.env.CLOUDINARY_URL) return send(res, 200, { storage: 'supabase', cloudinary: false });
        if (!cldReady()) return send(res, 200, { storage: 'supabase', cloudinary: false, cloudinaryError: diagnose() });
        try { await ping(); return send(res, 200, { storage: 'cloudinary', cloudinary: true, cloudName: cloudName() }); }
        catch (e) { return send(res, 200, { storage: 'supabase', cloudinary: false, cloudinaryError: diagnose(e) }); }
      }
      case 'sign': {
        if (!cldReady()) return send(res, 409, { error: 'Cloudinary is not connected.' });
        if (!UUID.test(b.songId || '')) return send(res, 400, { error: 'Missing song.' });
        return send(res, 200, signUpload(`pjazzstudios/stems/${b.songId}`));
      }
      case 'finalize': {
        if (!UUID.test(b.songId || '')) return send(res, 400, { error: 'Missing song.' });
        const publicId = clean(b.public_id, 300), format = clean(b.format, 10).toLowerCase() || 'mp3';
        if (!publicId.startsWith(`pjazzstudios/stems/${b.songId}/`)) return send(res, 400, { error: 'That upload does not belong to this song.' });
        const settings = await db.one('settings', 'select=preview_seconds');
        const filePath = `${publicId}.${format}`;
        const existing = await db.select('tracks', `select=sort&song_id=${eq(b.songId)}&order=sort.desc&limit=1`);
        const [track] = await db.insert('tracks', {
          song_id: b.songId, name: clean(b.name, 120) || 'Track', sort: existing.length ? existing[0].sort + 1 : 0,
          storage: 'cloudinary', file_path: filePath, preview_path: previewUrl(filePath, settings?.preview_seconds || 45),
          bytes: Number.isFinite(b.bytes) ? Math.round(b.bytes) : null, duration: Number.isFinite(b.duration) ? b.duration : null,
        });
        metric('media.upload', 1, { storage: 'cloudinary' });
        return send(res, 200, { ok: true, track });
      }
      case 'delete': {
        if (!UUID.test(b.trackId || '')) return send(res, 400, { error: 'Missing track.' });
        const t = await db.one('tracks', `select=*&id=${eq(b.trackId)}`);
        if (!t) return send(res, 404, { error: 'That track is already gone.' });
        if (t.storage === 'cloudinary' && t.file_path && cldReady()) await destroy(t.file_path).catch(() => {});
        if (t.storage !== 'cloudinary') await removeStored(t).catch(() => {});
        await fetch(`${process.env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/tracks?id=${eq(t.id)}`, {
          method: 'DELETE', headers: { apikey: process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY },
        });
        return send(res, 200, { ok: true, storage: t.storage, file_path: t.file_path, preview_path: t.preview_path });
      }
      case 'hire-sign': {
        if (!cldReady()) return send(res, 409, { error: 'Cloudinary is not connected. Paste a Drive link instead.' });
        if (!UUID.test(b.requestId || '')) return send(res, 400, { error: 'Missing request.' });
        return send(res, 200, signUpload(`pjazzstudios/hire/${b.requestId}`));
      }
      case 'hire-finalize': {
        if (!UUID.test(b.requestId || '')) return send(res, 400, { error: 'Missing request.' });
        const publicId = clean(b.public_id, 300), format = clean(b.format, 10).toLowerCase() || 'mp3';
        if (!publicId.startsWith(`pjazzstudios/hire/${b.requestId}/`)) return send(res, 400, { error: 'That upload does not belong to this request.' });
        const existing = await db.select('hire_files', `select=sort&request_id=${eq(b.requestId)}&order=sort.desc&limit=1`);
        const [file] = await db.insert('hire_files', {
          request_id: b.requestId, name: clean(b.name, 120) || 'File', sort: existing.length ? existing[0].sort + 1 : 0,
          storage: 'cloudinary', file_path: `${publicId}.${format}`, bytes: Number.isFinite(b.bytes) ? Math.round(b.bytes) : null,
        });
        metric('media.upload', 1, { storage: 'cloudinary', kind: 'hire' });
        return send(res, 200, { ok: true, file });
      }
      case 'hire-delete': {
        if (!UUID.test(b.fileId || '')) return send(res, 400, { error: 'Missing file.' });
        const f = await db.one('hire_files', `select=*&id=${eq(b.fileId)}`);
        if (!f) return send(res, 404, { error: 'That file is already gone.' });
        if (f.storage === 'cloudinary' && cldReady()) await destroy(f.file_path).catch(() => {});
        await fetch(`${process.env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/hire_files?id=${eq(f.id)}`, {
          method: 'DELETE', headers: { apikey: process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY },
        });
        return send(res, 200, { ok: true });
      }
      case 'repreview': {
        if (!cldReady()) return send(res, 200, { ok: true, updated: 0 });
        const settings = await db.one('settings', 'select=preview_seconds');
        const tracks = await db.select('tracks', 'select=id,file_path&storage=eq.cloudinary');
        for (const t of tracks) await db.update('tracks', `id=${eq(t.id)}`, { preview_path: previewUrl(t.file_path, settings?.preview_seconds || 45) });
        return send(res, 200, { ok: true, updated: tracks.length });
      }
      default:
        return send(res, 400, { error: 'Unknown action.' });
    }
  } catch (err) { return fail(res, err); }
}
