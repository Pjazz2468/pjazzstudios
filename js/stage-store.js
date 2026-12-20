/* pjazzstudios: what a buyer keeps on their phone for stage use.
 * - Saved songs: full stems in Cache Storage ('pjz-stage'), keyed by the file URL without its
 *   signature so the service worker can serve them offline (see sw.js).
 * - Set lists: ordered songs with the key, speed and muted stems for each, in localStorage.
 * Nothing here is sent to the server.
 */
(() => {
  'use strict';
  const CACHE = 'pjz-stage';
  const INDEX = 'pjz-stage';
  const SETS = 'pjz-setlists';
  const key = (u) => String(u).split('?')[0];
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || '') ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const supported = 'caches' in window;

  const index = () => read(INDEX, {});
  const playable = (song) => (song && song.tracks ? song.tracks.filter((t) => t && t.url) : []);

  async function isSaved(song) {
    const tracks = playable(song);
    if (!supported || !tracks.length) return false;
    const c = await caches.open(CACHE);
    for (const t of tracks) if (!(await c.match(key(t.url)))) return false;
    return true;
  }

  // read a response while reporting progress (0..1)
  async function readAll(res, onPart) {
    const total = Number(res.headers.get('content-length')) || 0;
    if (!res.body || !total) return res.blob();
    const reader = res.body.getReader(), chunks = [];
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value); got += value.length; onPart(got / total);
    }
    return new Blob(chunks, { type: res.headers.get('content-type') || 'audio/mpeg' });
  }

  /** Download every stem of a song into the phone. onProgress(0..1). Throws an Error with .reason ('offline' | 'space' | 'failed'). */
  async function save(song, onProgress = () => {}) {
    const tracks = playable(song);
    if (!supported || !tracks.length) throw Object.assign(new Error('nothing to save'), { reason: 'failed' });
    if (!navigator.onLine) throw Object.assign(new Error('offline'), { reason: 'offline' });
    try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch {}
    const c = await caches.open(CACHE);
    let bytes = 0;
    try {
      for (const [n, t] of tracks.entries()) {
        if (await c.match(key(t.url))) { onProgress((n + 1) / tracks.length); continue; }
        const res = await fetch(t.url, { mode: 'cors' });
        if (!res.ok) throw new Error(`track ${n + 1} (${res.status})`);
        const blob = await readAll(res, (f) => onProgress((n + f) / tracks.length));
        await c.put(key(t.url), new Response(blob, { headers: { 'Content-Type': blob.type || res.headers.get('content-type') || 'audio/mpeg', 'Content-Length': String(blob.size) } }));
        bytes += blob.size;
      }
    } catch (err) {
      for (const t of tracks) await c.delete(key(t.url));
      const space = /quota|space/i.test(`${err && err.name} ${err}`);
      throw Object.assign(new Error(String(err)), { reason: space ? 'space' : 'failed' });
    }
    const all = index();
    all[song.slug] = { title: song.title, tracks: tracks.length, bytes: bytes || (all[song.slug] && all[song.slug].bytes) || 0, at: Date.now() };
    write(INDEX, all);
    onProgress(1);
  }

  async function remove(song) {
    if (!supported) return;
    const c = await caches.open(CACHE);
    for (const t of playable(song)) await c.delete(key(t.url));
    const all = index(); delete all[song.slug]; write(INDEX, all);
  }

  const savedBytes = (slug) => (index()[slug] && index()[slug].bytes) || 0;

  async function freeSpace() {
    try { const est = await navigator.storage.estimate(); return est.quota ? Math.max(0, est.quota - est.usage) : null; } catch { return null; }
  }

  const mb = (n) => `${(n / 1048576).toFixed(n > 104857600 ? 0 : 1)} MB`;
  const errorText = (err) => (err && err.reason === 'offline' ? 'Connect to the internet to save'
    : err && err.reason === 'space' ? `Not enough space on this ${window.pjzDevice || 'device'}` : 'Couldn’t save. Try again');

  /* ---------- set lists ---------- */
  const uid = () => Math.random().toString(36).slice(2, 10);
  const sets = () => read(SETS, []).filter((s) => s && s.id && Array.isArray(s.songs));
  let sideT = 0;
  const putSets = (list) => {
    const ok = write(SETS, list);
    // the app sidebar lists set lists: keep it in step (debounced, typing a name calls this often)
    clearTimeout(sideT); sideT = setTimeout(() => window.pjzApp && window.pjzApp.refresh && window.pjzApp.refresh(), 300);
    return ok;
  };
  const getSet = (id) => sets().find((s) => s.id === id) || null;
  function saveSet(set) {
    const list = sets();
    set.updated = Date.now();
    const i = list.findIndex((s) => s.id === set.id);
    if (i < 0) list.unshift(set); else list[i] = set;
    return putSets(list);
  }
  function newSet(name) {
    const set = { id: uid(), name: name || 'New set list', songs: [], updated: Date.now() };
    saveSet(set);
    return set;
  }
  const deleteSet = (id) => putSets(sets().filter((s) => s.id !== id));
  // one song in a set: its own key, speed and muted stems, so the same song can sit in two sets in two keys
  const entry = (slug) => ({ id: uid(), slug, semitones: 0, tempo: 1, muted: [] });

  /* ---------- practice: one song played on its own remembers its own key, speed and mutes ---------- */
  const PRACTICE = 'pjz-practice';
  const practice = (slug) => Object.assign({ semitones: 0, tempo: 1, muted: [] }, read(PRACTICE, {})[slug] || {});
  const setPractice = (slug, x) => { const all = read(PRACTICE, {}); all[slug] = { semitones: x.semitones, tempo: x.tempo, muted: x.muted }; write(PRACTICE, all); };

  window.pjzStage = { supported, isSaved, save, remove, savedBytes, freeSpace, mb, errorText, playable, sets, getSet, saveSet, newSet, deleteSet, entry, practice, setPractice };
})();
