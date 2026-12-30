/* pjazzstudios admin: catalogue, custom arena, prices, orders and requests */
import { createClient } from './vendor/supabase.js';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: true, detectSessionInUrl: true } });
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const naira = (n) => '₦' + Number(n || 0).toLocaleString('en-NG');
const SYMS = { NGN: '₦', USD: '$', GBP: '£', EUR: '€' };
const money = (n, cur = 'NGN') => { const v = Number(n) || 0; return cur === 'NGN' ? naira(v) : SYMS[cur] + (Number.isInteger(v) ? v.toLocaleString('en-US') : v.toFixed(2)); };
// totals per currency, never mixed: "₦52,000 + $38 + £7"
const moneyTotals = (orders) => { const t = {}; orders.forEach((o) => { const c = o.currency || 'NGN'; t[c] = (t[c] || 0) + Number(o.amount || 0); }); const parts = Object.entries(t).map(([c, v]) => money(Math.round(v * 100) / 100, c)); return parts.length ? parts.join(' + ') : naira(0); };
const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const slugify = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const when = (d) => (d ? new Date(d).toLocaleString('en-NG', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
const TIERS = [['standard', 'Standard'], ['premium', 'Premium'], ['free', 'Free Pack'], ['custom', 'None (arena only)']];
// loops come only in the packages (no arena-only loops)
const LOOP_TIERS = [['free', 'Free Pack'], ['standard', 'Standard'], ['premium', 'Premium']];
// the starter pack's name (Free Pack / Almost Free Pack) follows its switch in Bundles & sale
let starterName = 'Free Pack';
async function refreshStarterName() {
  const { data } = await sb.from('bundles').select('name').eq('id', 'free').maybeSingle();
  starterName = (data && data.name) || 'Free Pack';
  TIERS.find((t) => t[0] === 'free')[1] = starterName;
  LOOP_TIERS.find((t) => t[0] === 'free')[1] = starterName;
}
const CATS = [['vst', 'VST'], ['plugin', 'Plugin'], ['overture', 'Overture'], ['loops', 'Loops'], ['stems', 'Stems'], ['engine', 'Engine'], ['other', 'Other']];
const view = $('[data-view]');
let tab = 'songs';

/* ---------- toast ---------- */
let toastT;
function toast(msg, bad = false) {
  const t = $('[data-toast]');
  t.textContent = msg; t.classList.toggle('is-bad', bad); t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), bad ? 6000 : 3000);
}
const must = ({ data, error }) => { if (error) throw error; return data; };

/* ---------- sign in ---------- */
let mode = 'signin';
function setMode(m) {
  mode = m;
  $('[data-pass-field]').hidden = m === 'reset';
  $('#a-pass').autocomplete = m === 'signup' ? 'new-password' : 'current-password';
  $('[data-login-submit]').textContent = { signin: 'Sign in', signup: 'Create password', reset: 'Email me a reset link' }[m];
  $('[data-login-lede]').textContent = {
    signin: 'Use the admin email and your password.',
    signup: 'Choose a password of at least 8 characters. Supabase emails you a confirmation link first.',
    reset: 'We’ll email you a link to set a new password.',
  }[m];
  $$('[data-mode]').forEach((b) => (b.hidden = b.dataset.mode === m || (m !== 'signin' && b.dataset.mode !== 'signin')));
  $('[data-login-err]').hidden = true; $('[data-login-ok]').hidden = true;
}
$$('[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));

$('[data-login-form]').addEventListener('submit', async (e) => {
  e.preventDefault();
  const email = $('#a-email').value.trim(), password = $('#a-pass').value;
  const err = $('[data-login-err]'), ok = $('[data-login-ok]'), btn = $('[data-login-submit]');
  err.hidden = true; ok.hidden = true;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'Enter your admin email.'; err.hidden = false; return; }
  if (mode !== 'reset' && password.length < 8) { err.textContent = 'Passwords are at least 8 characters.'; err.hidden = false; return; }
  btn.disabled = true;
  try {
    const redirect = `${location.origin}/admin`;
    if (mode === 'signin') {
      must(await sb.auth.signInWithPassword({ email, password }));
    } else if (mode === 'signup') {
      must(await sb.auth.signUp({ email, password, options: { emailRedirectTo: redirect } }));
      ok.textContent = 'Check your inbox and click the confirmation link, then come back and sign in.'; ok.hidden = false;
    } else {
      must(await sb.auth.resetPasswordForEmail(email, { redirectTo: redirect }));
      ok.textContent = 'If that email has an account, a reset link is on its way.'; ok.hidden = false;
    }
  } catch (ex) {
    err.textContent = /Invalid login/i.test(ex.message) ? 'That email and password don’t match. Try again or reset your password.'
      : /not confirmed/i.test(ex.message) ? 'Confirm your email first: open the link Supabase sent you.'
      : ex.message;
    err.hidden = false;
  }
  btn.disabled = false;
});

sb.auth.onAuthStateChange(async (event, session) => {
  if (event === 'PASSWORD_RECOVERY') {
    const pw = prompt('Choose a new password (at least 8 characters):');
    if (pw && pw.length >= 8) { const { error } = await sb.auth.updateUser({ password: pw }); toast(error ? error.message : 'Password updated.', !!error); }
  }
  route(session);
});

async function route(session) {
  const loggedIn = !!session;
  $('[data-signout]').hidden = !loggedIn;
  if (!loggedIn) { $('[data-login]').hidden = false; view.hidden = true; $('[data-tabs]').hidden = true; return; }
  const { data: isAdmin } = await sb.rpc('is_admin');
  if (!isAdmin) {
    $('[data-login]').hidden = true; $('[data-tabs]').hidden = true; view.hidden = false;
    view.innerHTML = `<div class="adm-card adm-empty"><h1 class="adm-h1">No admin access</h1><p class="adm-muted">${esc(session.user.email)} isn’t on the admin list. Sign in with the admin email.</p></div>`;
    return;
  }
  $('[data-login]').hidden = true; $('[data-tabs]').hidden = false; view.hidden = false;
  if (!view.dataset.ready) { view.dataset.ready = '1'; await refreshStarterName().catch(() => {}); show(location.hash.slice(1) || 'songs'); refreshRequestCount(); }
}
$('[data-signout]').addEventListener('click', async () => { await sb.auth.signOut(); view.dataset.ready = ''; });

/* ---------- tabs ---------- */
$('[data-tabs]').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) show(b.dataset.tab); });
function show(t) {
  if (!SECTIONS[t]) t = 'songs';
  tab = t;
  history.replaceState(null, '', `#${t}`);
  $$('[data-tab]').forEach((b) => (b.getAttribute('data-tab') === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  view.innerHTML = `<div class="adm-loading"><span class="done__spinner"></span></div>`;
  SECTIONS[t]().catch((ex) => { view.innerHTML = `<div class="adm-card adm-empty"><p class="sheet__err">${esc(ex.message)}</p></div>`; });
}
async function refreshRequestCount() {
  const { count } = await sb.from('requests').select('id', { count: 'exact', head: true }).eq('status', 'new');
  const b = $('[data-req-count]'); b.textContent = count || ''; b.hidden = !count;
}

/* ---------- server API (admin-only routes) ---------- */
async function api(action, body = {}) {
  const { data: { session } } = await sb.auth.getSession();
  const r = await fetch('/api/media', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token || ''}` }, body: JSON.stringify({ action, ...body }) });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `Server error (${r.status})`);
  return data;
}
let storageStatus = null;
const getStorage = async (fresh = false) => (storageStatus && !fresh ? storageStatus : (storageStatus = await api('status').catch(() => ({ storage: 'supabase', cloudinary: false }))));
// remove one track: its audio file (wherever it lives) and its row
async function deleteTrack(t) {
  await api('delete', { trackId: t.id }); // the server removes the audio (Cloudinary or site storage) and the row
}
// upload straight from this browser to Cloudinary, with progress
function uploadToCloudinary(file, signed, onProgress) {
  return new Promise((resolve, reject) => {
    const fd = new FormData();
    fd.append('file', file);
    fd.append('api_key', signed.apiKey);
    fd.append('signature', signed.signature);
    for (const [k, v] of Object.entries(signed.params)) fd.append(k, v);
    const x = new XMLHttpRequest();
    x.open('POST', signed.uploadUrl);
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    x.onload = () => { let d = {}; try { d = JSON.parse(x.responseText); } catch {} x.status < 300 ? resolve(d) : reject(new Error(d.error?.message || `Cloudinary said ${x.status}`)); };
    x.onerror = () => reject(new Error('the connection dropped. Try again'));
    x.send(fd);
  });
}

/* ---------- shared helpers ---------- */
async function deliverable(kind, ref) {
  const { data } = await sb.from('deliverables').select('download_url').eq('kind', kind).eq('ref', String(ref)).maybeSingle();
  return data ? data.download_url : '';
}
async function saveDeliverable(kind, ref, url) {
  must(await sb.from('deliverables').upsert({ kind, ref: String(ref), download_url: url.trim() }));
}
function parseYoutube(v) {
  v = String(v || '').trim();
  if (!v) return { id: '', start: 0 };
  if (/^[\w-]{11}$/.test(v)) return { id: v, start: 0 };
  try {
    const u = new URL(v);
    let id = u.searchParams.get('v') || '';
    if (!id && /youtu\.be$/.test(u.hostname)) id = u.pathname.slice(1);
    if (!id) { const m = u.pathname.match(/\/(?:live|embed|shorts)\/([\w-]{11})/); if (m) id = m[1]; }
    const t = u.searchParams.get('t') || u.searchParams.get('start') || '0';
    const start = /^\d+$/.test(t) ? Number(t) : (Number((t.match(/(\d+)h/) || [])[1] || 0) * 3600 + Number((t.match(/(\d+)m/) || [])[1] || 0) * 60 + Number((t.match(/(\d+)s/) || [])[1] || 0));
    return { id: /^[\w-]{11}$/.test(id) ? id : '', start };
  } catch { return { id: '', start: 0 }; }
}
// small Cloudinary thumbnails for lists (other links are used as they are)
const thumbUrl = (u) => { const m = String(u || '').match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/); return m ? `${m[1]}c_fill,ar_16:9,w_160/f_auto,q_auto/${m[2]}` : u; };
const ytLink = (id, start) => (id ? `https://youtu.be/${id}${start ? `?t=${start}` : ''}` : '');
async function uploadPublic(file, folder) {
  const path = `${folder}/${Date.now().toString(36)}-${slugify(file.name.replace(/\.[^.]+$/, '')) || 'file'}.${(file.name.split('.').pop() || 'bin').toLowerCase()}`;
  must(await sb.storage.from('media').upload(path, file, { contentType: file.type || undefined, upsert: false }));
  return sb.storage.from('media').getPublicUrl(path).data.publicUrl;
}
function field(label, input, hint = '') {
  return `<div class="field">${label ? `<label>${label}${hint ? ` <span class="req">${hint}</span>` : ''}${input}</label>` : input}</div>`;
}

/* ---------- songs and loops (same table; loops are listed on their own page) ---------- */
const loopsSection = () => songsSection('loop');
async function songsSection(kind = 'stem') {
  const loop = kind === 'loop';
  const tiers = loop ? LOOP_TIERS : TIERS;
  const songs = must(await sb.from('songs').select(loop ? 'id,slug,title,cover,tier,published,sort,tracks(bpm)' : 'id,slug,title,artist,cover,tier,price,published,sort,tracks(count)').eq('kind', kind).order('sort').order('created_at'));
  const { data: st } = await sb.from('settings').select('default_song_price').maybeSingle();
  const alone = (s) => Number.isInteger(s.price) ? naira(s.price) : (s.tier !== 'custom' && Number.isInteger(st?.default_song_price)) ? `${naira(st.default_song_price)} (default)` : '';
  view.innerHTML = `
    <div class="adm-head">
      ${loop
        ? `<div><h1 class="adm-h1">Loop packs</h1><p class="adm-muted">${songs.length} pack${songs.length === 1 ? '' : 's'} on the <a class="link" href="/loops" target="_blank" rel="noopener">loops page</a>. Each pack has one cover and holds its loops. <b>Package</b> decides which package includes a pack: ${esc(starterName)} loops are in every package, Standard loops are in Standard and Premium.</p></div>
      <button class="btn" type="button" data-new-song>${icon('plus')} Add a loop pack</button>`
        : `<div><h1 class="adm-h1">Songs</h1><p class="adm-muted">${songs.length} songs. <b>Bundle</b> decides which bundle includes a song. Any song with a price on its own (or the default single-song price) is also sold alone in the Custom Arena.</p></div>
      <button class="btn" type="button" data-new-song>${icon('plus')} Add a song</button>`}
    </div>
    <ul class="adm-list">${songs.map((s, i) => `
      <li class="adm-row" data-id="${s.id}">
        <span class="adm-row__thumb">${s.cover ? `<img src="${esc(thumbUrl(s.cover))}" alt="" loading="lazy">` : ''}</span>
        <span class="adm-row__main"><b>${esc(s.title)}</b><small>${loop
          ? (() => { const b = s.tracks.map((t) => t.bpm).filter(Boolean); const r = b.length ? (Math.min(...b) === Math.max(...b) ? `BPM - ${b[0]}` : `BPM - ${Math.min(...b)}–${Math.max(...b)}`) : ''; return [`${s.tracks.length} loop${s.tracks.length === 1 ? '' : 's'}`, r].filter(Boolean).join(' · '); })()
          : `${esc(s.artist || '—')} · ${s.tracks[0]?.count || 0} tracks · ${alone(s) ? `alone ${alone(s)}` : s.tier === 'custom' ? '<b class="adm-warn">needs a price</b>' : 'bundle only'}`}</small></span>
        <select data-tier aria-label="${loop ? 'Package' : 'Bundle'} for ${esc(s.title)}">${tiers.map(([v, l]) => `<option value="${v}"${s.tier === v ? ' selected' : ''}>${l}</option>`).join('')}</select>
        <label class="adm-switch"><input type="checkbox" data-published ${s.published ? 'checked' : ''}><span>Live</span></label>
        <span class="adm-row__order"><button type="button" class="adm-icon" data-move="-1" aria-label="Move up" ${i === 0 ? 'disabled' : ''}>${icon('up')}</button><button type="button" class="adm-icon" data-move="1" aria-label="Move down" ${i === songs.length - 1 ? 'disabled' : ''}>${icon('down')}</button></span>
        <a class="adm-icon" href="${loop ? `/loops#pack/${esc(s.slug)}` : `/song?s=${esc(s.slug)}`}" target="_blank" rel="noopener" aria-label="View ${esc(s.title)} on the site">${icon('eye')}</a>
        <button type="button" class="btn btn--small" data-edit>${icon('edit')} Edit</button>
      </li>`).join('')}
    </ul>`;
  $('[data-new-song]').addEventListener('click', () => songEditor(null, kind));
  view.querySelector('.adm-list').addEventListener('click', async (e) => {
    const row = e.target.closest('[data-id]'); if (!row) return;
    if (e.target.closest('[data-edit]')) return songEditor(row.dataset.id);
    const mv = e.target.closest('[data-move]');
    if (mv) {
      const idx = songs.findIndex((s) => s.id === row.dataset.id), j = idx + Number(mv.dataset.move);
      [songs[idx], songs[j]] = [songs[j], songs[idx]];
      await Promise.all(songs.map((s, n) => sb.from('songs').update({ sort: n }).eq('id', s.id)));
      songsSection(kind);
    }
  });
  view.querySelector('.adm-list').addEventListener('change', async (e) => {
    const row = e.target.closest('[data-id]'); if (!row) return;
    try {
      if (e.target.matches('[data-tier]')) {
        const tier = e.target.value;
        must(await sb.from('songs').update({ tier }).eq('id', row.dataset.id));
        if (tier === 'custom' && !Number.isInteger(songs.find((s) => s.id === row.dataset.id).price)) toast('Saved. Give this song its own price in its editor so it can sell in the arena.');
        else toast(loop ? 'Package saved.' : 'Bundle saved.');
        songsSection(kind);
      }
      if (e.target.matches('[data-published]')) { must(await sb.from('songs').update({ published: e.target.checked }).eq('id', row.dataset.id)); toast(e.target.checked ? `${loop ? 'Loop' : 'Song'} is live.` : `${loop ? 'Loop' : 'Song'} hidden from the site.`); }
    } catch (ex) { toast(ex.message, true); }
  });
}

async function songEditor(id, newKind = 'stem') {
  const s = id ? must(await sb.from('songs').select('*').eq('id', id).single()) : { kind: newKind, title: '', artist: '', tier: newKind === 'loop' ? 'free' : 'standard', published: true, lineup: [], cover_trim: false, youtube_id: '', youtube_start: 0 };
  const tracks = id ? must(await sb.from('tracks').select('*').eq('song_id', id).order('sort')) : [];
  const dl = id ? await deliverable('song', id) : '';
  if ((s.kind || 'stem') === 'loop') return loopEditor(id, s, tracks, dl);
  view.innerHTML = `
    <div class="adm-head">
      <div><button type="button" class="link adm-back" data-back>${icon('back')} All songs</button><h1 class="adm-h1">${id ? esc(s.title) : 'New song'}</h1></div>
      ${id ? `<a class="btn btn--ghost" href="/song?s=${esc(s.slug)}" target="_blank" rel="noopener">${icon('eye')} View on site</a>` : ''}
    </div>
    <form class="adm-card adm-form" data-song-form novalidate>
      <div class="adm-grid">
        ${field('Title', `<input name="title" required maxlength="200" value="${esc(s.title)}">`)}
        ${field('Artist', `<input name="artist" maxlength="200" value="${esc(s.artist)}">`)}
        ${field('Cover picture', `<input name="cover" type="url" placeholder="https://res.cloudinary.com/…" value="${esc(s.cover)}">`, '(link, or upload below)')}
        <div class="field"><span class="adm-label">Upload a cover</span><input type="file" accept="image/*" data-cover-file></div>
        <label class="adm-check"><input type="checkbox" name="cover_trim" ${s.cover_trim ? 'checked' : ''}> Trim YouTube badge off the bottom of the cover</label>
        ${field('YouTube reference', `<input name="youtube" placeholder="https://youtu.be/…" value="${esc(ytLink(s.youtube_id, s.youtube_start))}">`, '(paste the link; a start time like ?t=965 is kept)')}
        ${field('Reference audio', `<input name="reference_audio" type="url" placeholder="https://…mp3" value="${esc(s.reference_audio || '')}">`, '(only if there’s no YouTube video)')}
        ${field('Key', `<input name="song_key" maxlength="12" placeholder="e.g. Ab" value="${esc(s.song_key || '')}">`)}
        ${field('Tempo (BPM)', `<input name="bpm" type="number" min="20" max="300" value="${s.bpm ?? ''}">`)}
        ${field('Time signature', `<input name="time_signature" maxlength="8" placeholder="e.g. 6/8" value="${esc(s.time_signature || '')}">`)}
        ${field('Bundle', `<select name="tier">${TIERS.map(([v, l]) => `<option value="${v}"${s.tier === v ? ' selected' : ''}>${l}</option>`).join('')}</select>`)}
        ${field('Price on its own (₦)', `<input name="price" type="number" min="0" step="50" placeholder="Default single-song price" value="${s.price ?? ''}">`, '(empty = the default; arena-only songs need one)')}
        ${fxOverride(s.intl, 'Price on its own abroad', '(empty = the default single-song price for that currency)')}
      </div>
      ${field('Song lineup', `<textarea name="lineup" rows="4" placeholder="One song per line, in order">${esc((s.lineup || []).join('\n'))}</textarea>`, '(for medleys)')}
      ${field('Notes', `<textarea name="notes" rows="3" maxlength="2000" placeholder="Anything buyers should know about these stems">${esc(s.notes || '')}</textarea>`)}
      ${field('Extra download link', `<input name="download" type="url" placeholder="https://drive.google.com/…" value="${esc(dl)}">`, '(optional, e.g. a zip; buyers of this song see it in their library)')}
      <label class="adm-check"><input type="checkbox" name="published" ${s.published ? 'checked' : ''}> Live on the site</label>
      <div class="adm-actions">
        <button class="btn btn--big" type="submit">Save song</button>
        ${id ? `<button class="btn btn--ghost adm-danger" type="button" data-delete>${icon('trash')} Delete song</button>` : ''}
      </div>
    </form>
    ${id ? tracksPanel(id, tracks) : `<p class="adm-muted">Save the song first, then add its stem tracks.</p>`}`;

  $('[data-back]').addEventListener('click', () => show('songs'));
  $('[data-cover-file]').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { toast('Uploading cover…'); $('[name=cover]').value = await uploadPublic(f, 'covers'); toast('Cover uploaded. Save the song to keep it.'); } catch (ex) { toast(ex.message, true); }
  });
  const form = $('[data-song-form]');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const title = String(f.get('title')).trim();
    if (!title) return toast('Give the song a title.', true);
    const yt = parseYoutube(f.get('youtube'));
    if (String(f.get('youtube')).trim() && !yt.id) return toast('That doesn’t look like a YouTube link.', true);
    const row = {
      title, artist: String(f.get('artist')).trim(), cover: String(f.get('cover')).trim(), cover_trim: f.get('cover_trim') === 'on',
      youtube_id: yt.id, youtube_start: yt.start, reference_audio: String(f.get('reference_audio')).trim(),
      song_key: String(f.get('song_key')).trim(), bpm: f.get('bpm') ? Number(f.get('bpm')) : null, time_signature: String(f.get('time_signature')).trim(),
      tier: f.get('tier'), price: f.get('price') === '' ? null : Number(f.get('price')), intl: fxRead(f),
      lineup: String(f.get('lineup')).split('\n').map((x) => x.trim()).filter(Boolean), notes: String(f.get('notes')).trim(), published: f.get('published') === 'on',
    };
    if (row.tier === 'custom' && !Number.isInteger(row.price)) return toast('Arena-only songs need their own price.', true);
    try {
      let saved;
      if (id) saved = must(await sb.from('songs').update(row).eq('id', id).select().single());
      else {
        const { count } = await sb.from('songs').select('id', { count: 'exact', head: true });
        saved = must(await sb.from('songs').insert({ ...row, slug: await freeSlug('songs', title), sort: count || 0 }).select().single());
      }
      if (String(f.get('download')).trim() || dl) await saveDeliverable('song', saved.id, String(f.get('download')));
      toast('Song saved.');
      if (!id) songEditor(saved.id);
    } catch (ex) { toast(ex.message, true); }
  });
  if (id) {
    $('[data-delete]').addEventListener('click', async () => {
      if (!confirm(`Delete “${s.title}” and its ${tracks.length} tracks? This can’t be undone.`)) return;
      try {
        for (const t of tracks) await deleteTrack(t);
        must(await sb.from('songs').delete().eq('id', id));
        toast('Song deleted.'); show('songs');
      } catch (ex) { toast(ex.message, true); }
    });
    wireTracks(id, tracks);
  }
}

/* A loop pack: one cover, description and package; each audio file in it is a loop with its own BPM and time signature. */
function loopEditor(id, s, tracks, dl = '') {
  view.innerHTML = `
    <div class="adm-head">
      <div><button type="button" class="link adm-back" data-back>${icon('back')} All loop packs</button><h1 class="adm-h1">${id ? esc(s.title) : 'New loop pack'}</h1></div>
      ${id ? `<a class="btn btn--ghost" href="/loops#pack/${esc(s.slug)}" target="_blank" rel="noopener">${icon('eye')} View on site</a>` : ''}
    </div>
    <form class="adm-card adm-form" data-song-form novalidate>
      <div class="adm-grid">
        ${field('Pack name', `<input name="title" required maxlength="200" placeholder="e.g. Worship Loop Pack" value="${esc(s.title)}">`)}
        ${field('Package', `<select name="tier">${LOOP_TIERS.map(([v, l]) => `<option value="${v}"${s.tier === v ? ' selected' : ''}>${l}</option>`).join('')}</select>`, '(which package includes this pack)')}
        ${field('Cover picture', `<input name="cover" type="url" placeholder="https://res.cloudinary.com/…" value="${esc(s.cover)}">`, '(link, or upload below)')}
        <div class="field"><span class="adm-label">Upload a cover</span><input type="file" accept="image/*" data-cover-file></div>
      </div>
      ${field('Description', `<textarea name="notes" rows="4" maxlength="2000" placeholder="What the pack is and how to use it, e.g. slow 6/8 grooves for worship">${esc(s.notes || '')}</textarea>`)}
      ${field('Drive link', `<input name="download" type="url" placeholder="https://drive.google.com/…" value="${esc(dl)}">`, '(optional: a folder or zip with the whole pack; only buyers see it, as “Download from Drive” in their library)')}
      <label class="adm-check"><input type="checkbox" name="published" ${s.published ? 'checked' : ''}> Live on the site</label>
      <div class="adm-actions">
        <button class="btn btn--big" type="submit">Save pack</button>
        ${id ? `<button class="btn btn--ghost adm-danger" type="button" data-delete>${icon('trash')} Delete pack</button>` : ''}
      </div>
    </form>
    ${id ? tracksPanel(id, tracks, true) : `<p class="adm-muted">Save the pack first, then add its loops.</p>`}`;

  $('[data-back]').addEventListener('click', () => show('loops'));
  $('[data-cover-file]').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { toast('Uploading cover…'); $('[name=cover]').value = await uploadPublic(f, 'covers'); toast('Cover uploaded. Save the pack to keep it.'); } catch (ex) { toast(ex.message, true); }
  });
  const form = $('[data-song-form]');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const title = String(f.get('title')).trim();
    if (!title) return toast('Give the pack a name.', true);
    const row = {
      kind: 'loop', title, cover: String(f.get('cover')).trim(), tier: f.get('tier'),
      notes: String(f.get('notes')).trim(), published: f.get('published') === 'on',
      // a loop has none of these
      artist: '', song_key: '', youtube_id: '', youtube_start: 0, reference_audio: '', lineup: [], price: null, cover_trim: false,
    };
    try {
      let saved;
      if (id) saved = must(await sb.from('songs').update(row).eq('id', id).select().single());
      else {
        const { count } = await sb.from('songs').select('id', { count: 'exact', head: true }).eq('kind', 'loop');
        saved = must(await sb.from('songs').insert({ ...row, slug: await freeSlug('songs', title), sort: count || 0 }).select().single());
      }
      const link = String(f.get('download') || '').trim();
      if (link && !/^https:\/\//.test(link)) return toast('The Drive link should start with https://', true);
      if (link || dl) await saveDeliverable('song', saved.id, link);
      toast('Pack saved.');
      if (!id) songEditor(saved.id);
    } catch (ex) { toast(ex.message, true); }
  });
  if (id) {
    $('[data-delete]').addEventListener('click', async () => {
      if (!confirm(`Delete the “${s.title}” pack and its ${tracks.length} loop${tracks.length === 1 ? '' : 's'}? This can’t be undone.`)) return;
      try {
        for (const t of tracks) await deleteTrack(t);
        must(await sb.from('songs').delete().eq('id', id));
        toast('Pack deleted.'); show('loops');
      } catch (ex) { toast(ex.message, true); }
    });
    wireTracks(id, tracks);
  }
}

/* ---------- buyer quotes ("What buyers say" on the home page) ---------- */
async function quotesSection() {
  const quotes = must(await sb.from('testimonials').select('*').order('sort').order('created_at'));
  const stars = (n) => (n ? '★'.repeat(n) + '☆'.repeat(5 - n) : 'No stars');
  view.innerHTML = `
    <div class="adm-head">
      <div><h1 class="adm-h1">Buyer quotes</h1><p class="adm-muted">Real words from real buyers, used with their permission. Quotes marked <b>Live</b> show in “What buyers say” above the bundles on the home page; with none live, the section stays hidden.</p></div>
    </div>
    <form class="adm-card adm-form" data-quote-form>
      <h2 class="adm-h2">Add a quote</h2>
      <div class="adm-grid">
        ${field('Buyer’s name', `<input name="name" required maxlength="80" placeholder="e.g. Ayodeji F.">`, '(first name and initial is fine)')}
        ${field('Who they are', `<input name="role" maxlength="120" placeholder="e.g. Keyboardist, Lagos">`)}
        ${field('Stars', `<select name="rating"><option value="">No stars</option>${[5, 4, 3, 2, 1].map((n) => `<option value="${n}">${n} ${'★'.repeat(n)}</option>`).join('')}</select>`, '(only if the buyer gave a rating)')}
      </div>
      ${field('What they said', `<textarea name="quote" required maxlength="400" rows="3" placeholder="Their own words, as they wrote them"></textarea>`)}
      <label class="adm-check"><input type="checkbox" name="published" checked> Live on the site</label>
      <label class="adm-check"><input type="checkbox" name="ok" required> The buyer agreed to have this quote on the site</label>
      <div class="adm-actions"><button class="btn" type="submit">${icon('plus')} Add quote</button></div>
    </form>
    <ul class="adm-list">${quotes.map((q, i) => `
      <li class="adm-row adm-quote" data-qid="${q.id}">
        <span class="adm-row__main"><b>“${esc(q.quote)}”</b><small>${esc(q.name)}${q.role ? ` · ${esc(q.role)}` : ''} · ${stars(q.rating)}</small></span>
        <label class="adm-switch"><input type="checkbox" data-qlive ${q.published ? 'checked' : ''}><span>Live</span></label>
        <span class="adm-row__order"><button type="button" class="adm-icon" data-qmove="-1" aria-label="Move up" ${i === 0 ? 'disabled' : ''}>${icon('up')}</button><button type="button" class="adm-icon" data-qmove="1" aria-label="Move down" ${i === quotes.length - 1 ? 'disabled' : ''}>${icon('down')}</button></span>
        <button type="button" class="adm-icon adm-danger" data-qdel aria-label="Delete quote">${icon('trash')}</button>
      </li>`).join('') || '<li class="adm-muted adm-none">No quotes yet. Ask your next buyers for one sentence about the stems.</li>'}
    </ul>`;
  $('[data-quote-form]').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const row = { name: String(f.get('name')).trim(), role: String(f.get('role')).trim(), quote: String(f.get('quote')).trim().replace(/^["“]+|["”]+$/g, ''), rating: f.get('rating') ? Number(f.get('rating')) : null, published: f.get('published') === 'on', sort: quotes.length };
    if (!row.name || !row.quote) return toast('Add the buyer’s name and what they said.', true);
    if (f.get('ok') !== 'on') return toast('Only add quotes the buyer agreed to share.', true);
    try { must(await sb.from('testimonials').insert(row)); toast(row.published ? 'Quote added and live.' : 'Quote added (hidden).'); quotesSection(); } catch (ex) { toast(ex.message, true); }
  });
  const list = view.querySelector('.adm-list');
  list.addEventListener('change', async (e) => {
    const li = e.target.closest('[data-qid]'); if (!li || !e.target.matches('[data-qlive]')) return;
    try { must(await sb.from('testimonials').update({ published: e.target.checked }).eq('id', li.dataset.qid)); toast(e.target.checked ? 'Quote is live.' : 'Quote hidden.'); } catch (ex) { toast(ex.message, true); }
  });
  list.addEventListener('click', async (e) => {
    const li = e.target.closest('[data-qid]'); if (!li) return;
    try {
      if (e.target.closest('[data-qdel]')) {
        if (!confirm('Delete this quote?')) return;
        must(await sb.from('testimonials').delete().eq('id', li.dataset.qid)); toast('Quote deleted.'); return quotesSection();
      }
      const mv = e.target.closest('[data-qmove]');
      if (mv) {
        const i = quotes.findIndex((q) => q.id === li.dataset.qid), j = i + Number(mv.dataset.qmove);
        [quotes[i], quotes[j]] = [quotes[j], quotes[i]];
        await Promise.all(quotes.map((q, n) => sb.from('testimonials').update({ sort: n }).eq('id', q.id)));
        quotesSection();
      }
    } catch (ex) { toast(ex.message, true); }
  });
}

async function freeSlug(table, title) {
  const base = slugify(title) || 'untitled';
  const { data } = await sb.from(table).select('slug').like('slug', `${base}%`);
  const taken = new Set((data || []).map((x) => x.slug));
  if (!taken.has(base)) return base;
  let n = 2; while (taken.has(`${base}-${n}`)) n++;
  return `${base}-${n}`;
}

function tracksPanel(songId, tracks, loop = false) {
  return `
    <section class="adm-card">
      <div class="adm-head adm-head--small">
        <div><h2 class="adm-h2">${loop ? 'Loops in this pack' : 'Stem tracks'}</h2><p class="adm-muted">${loop
          ? 'One audio file per loop; select several at once (name them “01 Groove A.mp3”, “02 Fill.mp3” to set the order). Then give each loop its BPM and time signature; they save as you type.'
          : 'Pick one MP3 per track; select several at once for a multi-track song (name them “01 Keys.mp3”, “02 Bass.mp3” to set the order).'} The full file stays private for buyers; visitors get an automatic preview. <span data-storage-note></span></p></div>
        <label class="btn">${icon('upload')} ${loop ? 'Add loops' : 'Add tracks'}<input type="file" accept="audio/*,.mp3,.m4a,.wav,.aac,.ogg,.flac" multiple data-track-files hidden></label>
      </div>
      <ul class="adm-progress" data-progress></ul>
      <ul class="adm-list adm-list--tracks" data-tracks>${tracks.map((t, i) => `
        <li class="adm-row" data-tid="${t.id}">
          <input class="adm-row__name" value="${esc(t.name)}" aria-label="${loop ? 'Loop' : 'Track'} name" data-tname>
          ${loop ? `<span class="adm-loopfacts"><label class="adm-mini"><span>BPM</span><input class="adm-row__num" type="number" min="20" max="300" inputmode="numeric" placeholder="e.g. 72" value="${t.bpm ?? ''}" aria-label="BPM of ${esc(t.name)}" data-tbpm></label>
          <label class="adm-mini"><span>Time</span><input class="adm-row__sig" maxlength="8" placeholder="4/4" value="${esc(t.time_signature || '')}" aria-label="Time signature of ${esc(t.name)}" data-tts></label></span>` : ''}
          <span class="adm-pill${t.preview_path ? '' : ' is-off'}">${t.preview_path ? 'Preview ready' : 'No preview'}</span>
          <span class="adm-pill is-off">${t.storage === 'cloudinary' ? 'Cloudinary' : 'Site storage'}${t.bytes ? ` · ${(t.bytes / 1048576).toFixed(1)} MB` : ''}</span>
          <span class="adm-row__order"><button type="button" class="adm-icon" data-tmove="-1" aria-label="Move up" ${i === 0 ? 'disabled' : ''}>${icon('up')}</button><button type="button" class="adm-icon" data-tmove="1" aria-label="Move down" ${i === tracks.length - 1 ? 'disabled' : ''}>${icon('down')}</button></span>
          <button type="button" class="adm-icon adm-danger" data-tdel aria-label="Delete ${esc(t.name)}">${icon('trash')}</button>
        </li>`).join('') || `<li class="adm-muted adm-none">${loop ? 'No loops yet.' : 'No tracks yet.'}</li>`}
      </ul>
    </section>`;
}

function wireTracks(songId, tracks) {
  const list = $('[data-tracks]');
  getStorage().then((st) => {
    const n = $('[data-storage-note]'); if (!n) return;
    n.textContent = st.cloudinary ? `New uploads go to Cloudinary (${st.cloudName}).` : st.cloudinaryError ? `${st.cloudinaryError} New uploads go to site storage meanwhile.` : 'New uploads go to the site’s own storage.';
  });
  list.addEventListener('change', async (e) => {
    const li = e.target.closest('[data-tid]'); if (!li) return;
    const id = li.dataset.tid;
    try {
      if (e.target.matches('[data-tname]')) { must(await sb.from('tracks').update({ name: e.target.value.trim() || 'Track' }).eq('id', id)); toast('Name saved.'); }
      if (e.target.matches('[data-tbpm]')) {
        const v = e.target.value === '' ? null : Math.round(Number(e.target.value));
        if (v != null && !(v >= 20 && v <= 300)) return toast('BPM should be between 20 and 300.', true);
        must(await sb.from('tracks').update({ bpm: v }).eq('id', id)); toast('BPM saved.');
      }
      if (e.target.matches('[data-tts]')) { must(await sb.from('tracks').update({ time_signature: e.target.value.trim() }).eq('id', id)); toast('Time signature saved.'); }
    } catch (ex) { toast(ex.message, true); }
  });
  list.addEventListener('click', async (e) => {
    const li = e.target.closest('[data-tid]'); if (!li) return;
    const t = tracks.find((x) => x.id === li.dataset.tid);
    try {
      if (e.target.closest('[data-tdel]')) {
        if (!confirm(`Delete the “${t.name}” track?`)) return;
        await deleteTrack(t);
        return songEditor(songId);
      }
      const mv = e.target.closest('[data-tmove]');
      if (mv) {
        const i = tracks.indexOf(t), j = i + Number(mv.dataset.tmove);
        [tracks[i], tracks[j]] = [tracks[j], tracks[i]];
        await Promise.all(tracks.map((x, n) => sb.from('tracks').update({ sort: n }).eq('id', x.id)));
        songEditor(songId);
      }
    } catch (ex) { toast(ex.message, true); }
  });
  $('[data-track-files]').addEventListener('change', async (e) => {
    const files = [...e.target.files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    if (!files.length) return;
    const { data: settings } = await sb.from('settings').select('preview_seconds').maybeSingle();
    const seconds = settings?.preview_seconds || 45;
    const prog = $('[data-progress]');
    const store = await getStorage();
    let sort = tracks.length, failed = 0;
    for (const file of files) {
      const li = document.createElement('li');
      li.innerHTML = `<b>${esc(file.name)}</b> <span>Preparing…</span>`;
      prog.append(li);
      const say = (m) => (li.querySelector('span').textContent = m);
      if (store.cloudinary) {
        try {
          if (file.size > 100 * 1024 * 1024) throw new Error('over 100 MB, Cloudinary’s free limit. Export it as a smaller MP3');
          const signed = await api('sign', { songId });
          const up = await uploadToCloudinary(file, signed, (f) => say(`Uploading… ${Math.round(f * 100)}%`));
          say('Saving…');
          await api('finalize', { songId, name: prettyName(file.name), public_id: up.public_id, format: up.format || (file.name.split('.').pop() || 'mp3').toLowerCase(), bytes: up.bytes, duration: up.duration });
          say('Done'); li.classList.add('is-done');
        } catch (ex) { failed++; say(`Failed: ${ex.message}`); li.classList.add('is-bad'); }
        continue;
      }
      try {
        if (file.size > 50 * 1024 * 1024) throw new Error('over 50 MB. Export it as MP3 (320 kbps) and try again');
        const base = `${songId}/${Date.now().toString(36)}-${slugify(file.name.replace(/\.[^.]+$/, '')) || 'track'}`;
        const ext = (file.name.split('.').pop() || 'mp3').toLowerCase();
        say('Making the preview…');
        let previewPath = '';
        try {
          const wav = await makePreview(file, seconds);
          previewPath = `${base}.wav`;
          say('Uploading preview…');
          must(await sb.storage.from('previews').upload(previewPath, wav, { contentType: 'audio/wav' }));
        } catch (pe) { console.warn('preview failed', pe); previewPath = ''; }
        say('Uploading full track…');
        const filePath = `${base}.${ext}`;
        must(await sb.storage.from('stems').upload(filePath, file, { contentType: file.type || 'audio/mpeg' }));
        must(await sb.from('tracks').insert({ song_id: songId, name: prettyName(file.name), sort: sort++, file_path: filePath, preview_path: previewPath }));
        say(previewPath ? 'Done' : 'Done (no preview: this format couldn’t be read in the browser)');
        li.classList.add('is-done');
      } catch (ex) { failed++; say(`Failed: ${ex.message}`); li.classList.add('is-bad'); }
    }
    toast(failed ? `${files.length - failed} uploaded, ${failed} failed.` : 'All tracks uploaded.', !!failed);
    setTimeout(() => songEditor(songId), failed ? 4000 : 800);
  });
}
const prettyName = (n) => n.replace(/\.[^.]+$/, '').replace(/^\d+[\s._-]*/, '').replace(/[_]+/g, ' ').trim() || n;

/* Cut the first `seconds` of a track into a small mono WAV for visitors to preview. */
async function makePreview(file, seconds) {
  const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const probe = new (window.AudioContext || window.webkitAudioContext)();
  let decoded;
  try {
    // decode only the start of long MP3/WAV files to keep memory low; fall back to the whole file
    const dur = await new Promise((res) => { const a = new Audio(); a.preload = 'metadata'; a.onloadedmetadata = () => res(a.duration); a.onerror = () => res(0); a.src = URL.createObjectURL(file); });
    const head = dur > seconds * 2 && /mpeg|mp3|wav/.test(file.type) ? file.slice(0, Math.ceil(file.size * ((seconds + 4) / dur)) + 65536) : file;
    try { decoded = await probe.decodeAudioData(await head.arrayBuffer()); } catch { decoded = await probe.decodeAudioData(await file.arrayBuffer()); }
  } finally { probe.close(); }
  const rate = 22050, len = Math.min(decoded.duration, seconds) * rate;
  const ctx = new AC(1, Math.ceil(len), rate);
  const src = ctx.createBufferSource();
  src.buffer = decoded;
  const g = ctx.createGain();
  // short fade out at the end of the preview
  g.gain.setValueAtTime(1, Math.max(0, len / rate - 1.5));
  g.gain.linearRampToValueAtTime(0, len / rate);
  src.connect(g).connect(ctx.destination);
  src.start();
  const out = await ctx.startRendering();
  return encodeWav(out.getChannelData(0), rate);
}
function encodeWav(samples, rate) {
  const buf = new ArrayBuffer(44 + samples.length * 2), v = new DataView(buf);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) { const s = Math.max(-1, Math.min(1, samples[i])); v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
  return new Blob([buf], { type: 'audio/wav' });
}

/* ---------- custom arena items ---------- */
async function itemsSection() {
  const items = must(await sb.from('items').select('*').order('sort').order('created_at'));
  const customSongs = must(await sb.from('songs').select('title,price').eq('tier', 'custom'));
  const { data: st2 } = await sb.from('settings').select('default_song_price').maybeSingle();
  view.innerHTML = `
    <div class="adm-head">
      <div><h1 class="adm-h1">Custom arena</h1><p class="adm-muted">${items.length} items here${customSongs.length ? `, plus ${customSongs.length} arena-only song${customSongs.length > 1 ? 's' : ''}` : ''}. ${Number.isInteger(st2?.default_song_price) ? `Bundle songs are also sold alone at ${naira(st2.default_song_price)} each unless a song has its own price.` : 'Set a single-song price in Bundles &amp; sale to also sell every bundle song on its own.'} Songs are managed in the Songs tab.</p></div>
      <button class="btn" type="button" data-new-item>${icon('plus')} Add an item</button>
    </div>
    <ul class="adm-list">${items.map((it) => `
      <li class="adm-row" data-id="${it.id}">
        <span class="adm-row__thumb">${it.cover ? `<img src="${esc(thumbUrl(it.cover))}" alt="" loading="lazy">` : ''}</span>
        <span class="adm-row__main"><b>${esc(it.title)}</b><small>${esc((CATS.find((c) => c[0] === it.category) || [, 'Other'])[1])} · ${naira(it.price)}</small></span>
        <label class="adm-switch"><input type="checkbox" data-published ${it.published ? 'checked' : ''}><span>Live</span></label>
        <button type="button" class="btn btn--small" data-edit>${icon('edit')} Edit</button>
      </li>`).join('') || '<li class="adm-muted adm-none">Nothing in the arena yet. Add your first VST, plugin, overture or loop pack.</li>'}
    </ul>`;
  $('[data-new-item]').addEventListener('click', () => itemEditor(null));
  view.querySelector('.adm-list').addEventListener('click', (e) => { const r = e.target.closest('[data-id]'); if (r && e.target.closest('[data-edit]')) itemEditor(r.dataset.id); });
  view.querySelector('.adm-list').addEventListener('change', async (e) => {
    const r = e.target.closest('[data-id]');
    if (r && e.target.matches('[data-published]')) {
      try { must(await sb.from('items').update({ published: e.target.checked }).eq('id', r.dataset.id)); toast(e.target.checked ? 'Item is live.' : 'Item hidden.'); } catch (ex) { toast(ex.message, true); }
    }
  });
}

async function itemEditor(id) {
  const it = id ? must(await sb.from('items').select('*').eq('id', id).single()) : { title: '', category: 'plugin', price: 0, published: true };
  const dl = id ? await deliverable('item', id) : '';
  view.innerHTML = `
    <div class="adm-head"><div><button type="button" class="link adm-back" data-back>${icon('back')} Custom arena</button><h1 class="adm-h1">${id ? esc(it.title) : 'New item'}</h1></div></div>
    <form class="adm-card adm-form" data-item-form novalidate>
      <div class="adm-grid">
        ${field('Title', `<input name="title" required maxlength="200" value="${esc(it.title)}">`)}
        ${field('Kind', `<select name="category">${CATS.map(([v, l]) => `<option value="${v}"${it.category === v ? ' selected' : ''}>${l}</option>`).join('')}</select>`)}
        ${field('Price (₦)', `<input name="price" type="number" min="0" step="50" required value="${it.price ?? 0}">`)}
        ${fxOverride(it.intl, 'Price abroad', '(empty = the default arena item price for that currency)')}
        ${field('Cover picture', `<input name="cover" type="url" value="${esc(it.cover || '')}">`, '(link, or upload)')}
        <div class="field"><span class="adm-label">Upload a cover</span><input type="file" accept="image/*" data-cover-file></div>
        ${field('Preview audio', `<input name="preview_url" type="url" value="${esc(it.preview_url || '')}">`, '(optional link, or upload)')}
        <div class="field"><span class="adm-label">Upload a preview (MP3, under 10 MB)</span><input type="file" accept="audio/mpeg,audio/mp4,.mp3,.m4a" data-preview-file></div>
      </div>
      ${field('Description', `<textarea name="description" rows="3" maxlength="1000">${esc(it.description || '')}</textarea>`)}
      ${field('Download link', `<input name="download" type="url" placeholder="https://drive.google.com/…" value="${esc(dl)}">`, '(buyers get this after paying)')}
      <label class="adm-check"><input type="checkbox" name="published" ${it.published ? 'checked' : ''}> Live in the arena</label>
      <div class="adm-actions">
        <button class="btn btn--big" type="submit">Save item</button>
        ${id ? `<button class="btn btn--ghost adm-danger" type="button" data-delete>${icon('trash')} Delete item</button>` : ''}
      </div>
    </form>`;
  $('[data-back]').addEventListener('click', () => show('items'));
  $('[data-cover-file]').addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; try { toast('Uploading…'); $('[name=cover]').value = await uploadPublic(f, 'covers'); toast('Cover uploaded. Save to keep it.'); } catch (ex) { toast(ex.message, true); } });
  $('[data-preview-file]').addEventListener('change', async (e) => { const f = e.target.files[0]; if (!f) return; try { toast('Uploading…'); $('[name=preview_url]').value = await uploadPublic(f, 'item-previews'); toast('Preview uploaded. Save to keep it.'); } catch (ex) { toast(ex.message, true); } });
  const form = $('[data-item-form]');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const title = String(f.get('title')).trim();
    if (!title) return toast('Give the item a title.', true);
    const row = { title, category: f.get('category'), price: Number(f.get('price')) || 0, intl: fxRead(f), cover: String(f.get('cover')).trim(), preview_url: String(f.get('preview_url')).trim(), description: String(f.get('description')).trim(), published: f.get('published') === 'on' };
    try {
      let saved;
      if (id) saved = must(await sb.from('items').update(row).eq('id', id).select().single());
      else {
        const { count } = await sb.from('items').select('id', { count: 'exact', head: true });
        saved = must(await sb.from('items').insert({ ...row, slug: await freeSlug('items', title), sort: count || 0 }).select().single());
      }
      if (String(f.get('download')).trim() || dl) await saveDeliverable('item', saved.id, String(f.get('download')));
      toast('Item saved.');
      if (!id) itemEditor(saved.id);
    } catch (ex) { toast(ex.message, true); }
  });
  if (id) $('[data-delete]').addEventListener('click', async () => {
    if (!confirm(`Delete “${it.title}” from the arena? People who already bought it keep it in their library only if you leave its download link in place, so delete with care.`)) return;
    try { must(await sb.from('items').delete().eq('id', id)); toast('Item deleted.'); show('items'); } catch (ex) { toast(ex.message, true); }
  });
}

/* ---------- bundles, sale and prices ---------- */
async function renameStarterIn(bundles, from, to) {
  if (!from || !to || from === to) return;
  for (const o of bundles.filter((x) => x.id !== 'free' && (x.includes || []).some((i) => i.includes(from)))) {
    must(await sb.from('bundles').update({ includes: o.includes.map((i) => i.split(from).join(to)) }).eq('id', o.id));
  }
}
async function bundlesSection() {
  refreshStarterName().catch(() => {});
  const [bundles, settings, links] = await Promise.all([
    sb.from('bundles').select('*').order('sort').then(must),
    sb.from('settings').select('*').single().then(must),
    sb.from('deliverables').select('*').eq('kind', 'bundle').then(must),
  ]);
  const link = (id) => (links.find((l) => l.ref === id) || {}).download_url || '';
  const local = (d) => (d ? new Date(new Date(d).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');
  view.innerHTML = `
    <div class="adm-head"><div><h1 class="adm-h1">Bundles &amp; sale</h1><p class="adm-muted">Prices are in naira. While the sale is on, buyers pay the sale price.</p></div></div>
    <form class="adm-card adm-form" data-sale-form>
      <h2 class="adm-h2">Sale</h2>
      <div class="adm-grid">
        <label class="adm-check"><input type="checkbox" name="sale_active" ${settings.sale_active ? 'checked' : ''}> Sale is on</label>
        ${field('Sale name', `<input name="sale_name" maxlength="60" value="${esc(settings.sale_name)}">`)}
        ${field('Sale ends', `<input name="sale_ends_at" type="datetime-local" value="${local(settings.sale_ends_at)}">`, '(optional; leave empty to end it yourself)')}
        ${field('Single-song price (₦)', `<input name="default_song_price" type="number" min="0" step="50" value="${settings.default_song_price ?? ''}">`, '(every bundle song sold alone in the arena; empty = bundle only)')}
        ${field('Whole custom arena price (₦)', `<input name="custom_all_price" type="number" min="0" step="50" value="${settings.custom_all_price ?? ''}">`, '(arena items + arena-only songs; empty = their sum)')}
        ${field('Installation help price (₦)', `<input name="install_price" type="number" min="0" step="50" value="${settings.install_price}">`)}
        ${field('Preview length (seconds)', `<input name="preview_seconds" type="number" min="10" max="120" value="${settings.preview_seconds}">`, '(for new uploads)')}
      </div>
      <div class="adm-actions"><button class="btn" type="submit">Save sale &amp; prices</button></div>
    </form>
    ${intlCard(bundles, settings)}
    ${bundles.map((b) => b.id === 'free' ? starterCard(b) : `
    <form class="adm-card adm-form" data-bundle="${b.id}">
      <h2 class="adm-h2">${esc(b.name)}</h2>
      <div class="adm-grid">
        ${field('Name', `<input name="name" maxlength="60" value="${esc(b.name)}">`)}
        ${field('Price (₦)', `<input name="price" type="number" min="0" step="1" value="${b.price}">`)}
        ${field('Sale price (₦)', `<input name="sale_price" type="number" min="0" step="1" value="${b.sale_price ?? ''}">`)}
      </div>
      ${field('Summary', `<input name="summary" maxlength="200" value="${esc(b.summary)}">`)}
      ${field('What’s included', `<textarea name="includes" rows="4">${esc((b.includes || []).join('\n'))}</textarea>`, '(one per line)')}
      ${field('Download link', `<input name="download" type="url" placeholder="https://drive.google.com/…" value="${esc(link(b.id))}">`, '(buyers get this after paying)')}
      <div class="adm-actions"><button class="btn" type="submit">Save ${esc(b.name)}</button></div>
    </form>`).join('')}`;

  /* the starter pack: one switch between Free (email only) and Paid (through Paystack); each mode keeps its own wording */
  function starterCard(b) {
    const paid = b.price > 0;
    const mode = paid ? 'paid' : 'free';
    const name = b[`${mode}_name`] || b.name, summary = b[`${mode}_summary`] ?? b.summary, includes = b[`${mode}_includes`] || b.includes || [];
    return `
    <form class="adm-card adm-form adm-starter" data-bundle="free" data-mode="${mode}">
      <div class="adm-starter__top">
        <div><h2 class="adm-h2">Starter pack</h2>
          <p class="adm-muted">${paid
            ? `Now <b>₦${Number(b.price).toLocaleString('en-NG')}</b> as the <b>${esc(b.name)}</b>, paid through Paystack. The landing page says “Get the almost free pack”.`
            : `Now <b>free</b> as the <b>${esc(b.name)}</b>: people get it with just their email. The landing page says “Get the free pack”.`}
            Switching changes the price and the wording everywhere on the site. Everyone who already has the pack keeps it.</p></div>
        <div class="adm-seg" role="radiogroup" aria-label="Starter pack price">
          <button type="button" role="radio" aria-checked="${!paid}" data-starter-mode="free">Free</button>
          <button type="button" role="radio" aria-checked="${paid}" data-starter-mode="paid">₦${Number(b.paid_price || 299).toLocaleString('en-NG')}</button>
        </div>
      </div>
      <p class="adm-starter__h">Wording while it’s <b>${paid ? 'paid' : 'free'}</b> <span class="adm-muted">(the other mode keeps its own)</span></p>
      <div class="adm-grid">
        ${field('Name', `<input name="name" maxlength="60" value="${esc(name)}">`)}
        ${field('Price when paid (₦)', `<input name="paid_price" type="number" min="1" step="1" value="${b.paid_price || 299}">`, paid ? '' : '(used when you switch to paid)')}
      </div>
      ${field('Summary', `<input name="summary" maxlength="200" value="${esc(summary)}">`)}
      ${field('What’s included', `<textarea name="includes" rows="4">${esc(includes.join('\n'))}</textarea>`, '(one per line)')}
      ${field('Download link', `<input name="download" type="url" placeholder="https://drive.google.com/…" value="${esc(link('free'))}">`, '(optional; everyone who has the pack sees it in their library)')}
      <div class="adm-actions"><button class="btn" type="submit">Save starter pack</button></div>
    </form>`;
  }

  wireIntl(bundles, settings);
  $('[data-sale-form]').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const num = (k) => (f.get(k) === '' ? null : Number(f.get(k)));
    try {
      must(await sb.from('settings').update({
        sale_active: f.get('sale_active') === 'on', sale_name: String(f.get('sale_name')).trim() || 'Sale',
        sale_ends_at: f.get('sale_ends_at') ? new Date(f.get('sale_ends_at')).toISOString() : null,
        custom_all_price: num('custom_all_price'), default_song_price: num('default_song_price'), install_price: num('install_price') ?? 1500, preview_seconds: num('preview_seconds') ?? 45,
      }).eq('id', true));
      if (Number(f.get('preview_seconds')) !== Number(settings.preview_seconds)) {
        const r = await api('repreview').catch(() => null);
        if (r && r.updated) toast(`Saved. ${r.updated} previews now play ${num('preview_seconds')} seconds.`); else toast('Saved.');
      } else toast('Saved.');
    } catch (ex) { toast(ex.message, true); }
  });
  $$('[data-bundle]').forEach((form) => form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = form.dataset.bundle, f = new FormData(form);
    const row = { name: String(f.get('name')).trim(), summary: String(f.get('summary')).trim(), includes: String(f.get('includes')).split('\n').map((x) => x.trim()).filter(Boolean) };
    if (!row.name) return toast('Give the pack a name.', true);
    if (id === 'free') {
      // save the wording into the mode that's on, plus the paid price
      const mode = form.dataset.mode, paidPrice = Math.round(Number(f.get('paid_price')));
      if (!(paidPrice >= 50)) return toast('The paid price should be at least ₦50 (Paystack’s minimum).', true);
      Object.assign(row, { [`${mode}_name`]: row.name, [`${mode}_summary`]: row.summary, [`${mode}_includes`]: row.includes, paid_price: paidPrice });
      if (mode === 'paid') row.price = paidPrice;
    } else {
      row.price = Number(f.get('price')) || 0; row.sale_price = f.get('sale_price') === '' ? null : Number(f.get('sale_price'));
    }
    try {
      const before = bundles.find((x) => x.id === 'free');
      must(await sb.from('bundles').update(row).eq('id', id));
      if (id === 'free' && before.name !== row.name) await renameStarterIn(bundles, before.name, row.name);
      await saveDeliverable('bundle', id, String(f.get('download')));
      toast(`${row.name} saved.`);
      if (id === 'free') bundlesSection();
    } catch (ex) { toast(ex.message, true); }
  }));
  // the Free / paid switch
  view.querySelector('[data-starter-mode]')?.closest('.adm-seg').addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-starter-mode]'); if (!btn) return;
    const b = bundles.find((x) => x.id === 'free');
    const to = btn.dataset.starterMode, now = b.price > 0 ? 'paid' : 'free';
    if (to === now) return;
    const row = {
      price: to === 'paid' ? (b.paid_price || 299) : 0, sale_price: null,
      name: b[`${to}_name`] || (to === 'paid' ? 'Almost Free Pack' : 'Free Pack'),
      summary: b[`${to}_summary`] ?? '', includes: b[`${to}_includes`] || [],
    };
    try {
      must(await sb.from('bundles').update(row).eq('id', 'free'));
      await renameStarterIn(bundles, b.name, row.name);
      toast(to === 'paid' ? `The starter pack is now ₦${Number(row.price).toLocaleString('en-NG')} (${row.name}).` : `The starter pack is now free (${row.name}).`);
      bundlesSection();
    } catch (ex) { toast(ex.message, true); }
  });
}

/* ---------- orders ---------- */
async function ordersSection() {
  const orders = must(await sb.from('orders').select('*').order('created_at', { ascending: false }).limit(300));
  orders.forEach((o) => { o.amount = Number(o.amount) || 0; }); // arrives as text ("2000.00")
  // devices each buyer's library is open on (each library link works on two)
  const devRows = await sb.from('library_devices').select('email,label,last_seen').then((x) => x.data || []).catch(() => []);
  const devices = {};
  devRows.forEach((d) => { (devices[d.email] = devices[d.email] || []).push(d); });
  const paid = orders.filter((o) => o.status === 'paid');
  const revenue = moneyTotals(paid);
  const since = new Date(Date.now() - 7 * 864e5);
  const week = moneyTotals(paid.filter((o) => new Date(o.paid_at) > since));
  let filter = 'paid';
  view.innerHTML = `
    <div class="adm-head"><div><h1 class="adm-h1">Orders</h1><p class="adm-muted">${paid.length} paid · ${revenue} in total · ${week} in the last 7 days</p></div>
      <div class="filters" role="radiogroup" aria-label="Show"><button type="button" role="radio" aria-checked="true" data-of="paid">Paid</button><button type="button" role="radio" aria-checked="false" data-of="pending">Unfinished</button><button type="button" role="radio" aria-checked="false" data-of="all">All</button></div>
    </div>
    <div class="adm-card adm-table-wrap"><table class="adm-table"><thead><tr><th>When</th><th>Buyer</th><th>What</th><th class="num">Amount</th><th>Status</th></tr></thead><tbody data-orows></tbody></table></div>`;
  const draw = () => {
    const rows = orders.filter((o) => filter === 'all' || o.status === filter || (filter === 'pending' && o.status === 'failed'));
    $('[data-orows]').innerHTML = rows.map((o) => `
      <tr><td>${when(o.paid_at || o.created_at)}</td>
      <td><b>${esc(o.name || '—')}</b><small>${esc(o.email)}${o.phone ? ` · ${esc(o.phone)}` : ''}</small>${o.status === 'paid' && devices[o.email] ? `<small class="adm-dev">Library open on ${devices[o.email].length} of 2 devices: ${devices[o.email].map((d) => esc(d.label)).join(', ')} <button type="button" class="adm-linkbtn" data-reset-dev="${esc(o.email)}">Reset devices</button></small>` : ''}</td>
      <td>${(o.lines || []).map((l) => esc(l.title)).join(', ')}<small>${esc(o.reference)}</small></td>
      <td class="num">${Number(o.amount) ? money(o.amount, o.currency) : 'Free'}${o.provider === 'flutterwave' ? '<small class="adm-muted"> Flutterwave</small>' : ''}</td>
      <td><span class="adm-pill${o.status === 'paid' ? '' : ' is-off'}">${o.status === 'paid' ? 'Paid' : o.status === 'failed' ? 'Failed' : 'Not paid'}</span>${o.status === 'pending' && o.amount > 0 ? `<button type="button" class="btn btn--small btn--ghost adm-check" data-check="${esc(o.reference)}">Check payment</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="5" class="adm-muted">No orders here yet.</td></tr>`;
  };
  draw();
  $('[data-orows]').addEventListener('click', async (e) => {
    // ask Paystack whether an unfinished order was actually paid (same check as the payment page)
    const chk = e.target.closest('[data-check]');
    if (chk) {
      chk.disabled = true; chk.textContent = 'Checking…';
      try {
        const r = await fetch(`/api/verify?reference=${encodeURIComponent(chk.dataset.check)}`, { cache: 'no-store' });
        const d = await r.json().catch(() => ({}));
        if (r.ok && d.ok) { toast('Paystack confirmed it. The order is paid and the buyer’s library is open.'); return ordersSection(); }
        toast(d.status ? `Paystack says: ${d.status}. ${d.status === 'abandoned' ? 'The buyer didn’t finish paying.' : ''}` : (d.error || 'Not paid.'), true);
        if (['failed', 'abandoned', 'reversed'].includes(d.status)) return ordersSection();
      } catch (ex) { toast(ex.message, true); }
      chk.disabled = false; chk.textContent = 'Check payment';
      return;
    }
    const b = e.target.closest('[data-reset-dev]'); if (!b) return;
    const email = b.dataset.resetDev;
    if (!confirm(`Reset devices for ${email}? Their library link will open on the next two devices that use it. Songs they saved for stage stay on their phone.`)) return;
    try { must(await sb.from('library_devices').delete().eq('email', email)); delete devices[email]; draw(); toast('Devices reset. Their next two devices can open the library.'); } catch (ex) { toast(ex.message, true); }
  });
  $$('[data-of]').forEach((b) => b.addEventListener('click', () => { filter = b.dataset.of; $$('[data-of]').forEach((x) => x.setAttribute('aria-checked', String(x === b))); draw(); }));
}

/* ---------- requests ---------- */
async function requestsSection() {
  const reqs = must(await sb.from('requests').select('*').order('created_at', { ascending: false }).limit(200));
  // money columns arrive as text ("20000.00"): use numbers
  reqs.forEach((r) => { r.price = r.price == null ? null : Number(r.price); r.paid_amount = Number(r.paid_amount) || 0; });
  const jobFiles = must(await sb.from('hire_files').select('*').order('sort'));
  const owing = reqs.filter((r) => r.price && r.paid_amount > 0 && r.paid_amount < r.price).length;
  view.innerHTML = `
    <div class="adm-head"><div><h1 class="adm-h1">Hire requests</h1><p class="adm-muted">${reqs.filter((r) => r.status === 'new').length} new. Mark a request as contacted once you’ve reached out. Once you agree a price on WhatsApp, open <b>Payment and delivery</b> on the request.${owing ? ` <b>${owing} job${owing > 1 ? 's' : ''} still owe${owing > 1 ? '' : 's'} a balance.</b>` : ''}</p></div></div>
    <ul class="adm-reqs">${reqs.map((r) => {
      const wa = r.whatsapp ? `https://wa.me/${r.whatsapp.replace(/\D/g, '').replace(/^0/, '234')}?text=${encodeURIComponent(`Hi ${r.name.split(' ')[0]}, this is Pjazz from pjazzstudios about your ${r.kind} request${r.song ? ` (${r.song})` : ''}.`)}` : '';
      return `
      <li class="adm-card adm-req${r.status === 'new' ? ' is-new' : ''}" data-id="${r.id}">
        <div class="adm-req__top"><b>${esc(r.name)}</b><span class="adm-pill">${r.kind === 'track' ? 'Track' : 'Stems'}</span><small>${when(r.created_at)}</small>
          <select data-status aria-label="Status">${[['new', 'New'], ['contacted', 'Contacted'], ['done', 'Done']].map(([v, l]) => `<option value="${v}"${r.status === v ? ' selected' : ''}>${l}</option>`).join('')}</select></div>
        <dl class="adm-req__facts">${[['Song', r.song], ['Key', r.song_key], ['Tempo', r.tempo], ['Needed', r.deadline], ['Budget', r.budget]].filter((x) => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        <p class="adm-req__details">${esc(r.details)}</p>
        ${r.reference_link ? `<p><a class="link" href="${esc(r.reference_link)}" target="_blank" rel="noopener">Reference link</a></p>` : ''}
        <div class="adm-actions">${wa ? `<a class="btn btn--small" href="${esc(wa)}" target="_blank" rel="noopener">${icon('whatsapp')} WhatsApp ${esc(r.whatsapp)}</a>` : ''}${r.email ? `<a class="btn btn--small btn--ghost" href="mailto:${esc(r.email)}">${icon('mail')} ${esc(r.email)}</a>` : ''}</div>
        ${hirePanel(r, jobFiles.filter((f) => f.request_id === r.id))}
      </li>`;
    }).join('') || '<li class="adm-card adm-empty adm-muted">No requests yet. They appear here when someone fills in the Hire Pjazz form.</li>'}</ul>`;
  view.querySelector('.adm-reqs').addEventListener('change', async (e) => {
    if (!e.target.matches('[data-status]')) return;
    const li = e.target.closest('[data-id]');
    try { must(await sb.from('requests').update({ status: e.target.value }).eq('id', li.dataset.id)); li.classList.toggle('is-new', e.target.value === 'new'); toast('Status saved.'); refreshRequestCount(); } catch (ex) { toast(ex.message, true); }
  });
  wireHire(reqs, jobFiles);
}

/* ---------- settings ---------- */
async function settingsSection() {
  const s = must(await sb.from('settings').select('*').single());
  const { data: { session: cur } } = await sb.auth.getSession();
  const user = cur?.user;
  view.innerHTML = `
    <div class="adm-head"><div><h1 class="adm-h1">Settings</h1><p class="adm-muted">Contact details shown across the site. Leave one empty to hide it.</p></div></div>
    <form class="adm-card adm-form" data-settings-form>
      <div class="adm-grid">
        ${field('WhatsApp number', `<input name="whatsapp" inputmode="tel" placeholder="2348012345678" value="${esc(s.whatsapp)}">`, '(country code, digits only)')}
        ${field('Support email', `<input name="email" type="email" value="${esc(s.email)}">`)}
        ${field('TikTok handle', `<input name="tiktok" placeholder="yourhandle" value="${esc(s.tiktok)}">`, '(without @)')}
        ${field('Meta Pixel ID', `<input name="meta_pixel_id" inputmode="numeric" placeholder="e.g. 123456789012345" value="${esc(s.meta_pixel_id || '')}">`, '(from Meta Events Manager; empty = no pixel)')}
      </div>
      <div class="adm-actions"><button class="btn" type="submit">Save settings</button></div>
    </form>
    <section class="adm-card adm-dl">
      <div class="adm-dl__row">
        <div><h2 class="adm-h2">Downloads</h2>
          <p class="adm-muted" data-dl-line></p></div>
        <label class="adm-switch adm-switch--big"><input type="checkbox" data-dl-toggle ${s.downloads_enabled !== false ? 'checked' : ''}><span data-dl-state></span></label>
      </div>
    </section>
    <section class="adm-card"><h2 class="adm-h2">Audio storage</h2>
      <p class="adm-muted" data-store-line>Checking…</p>
      <div class="adm-actions" style="margin-top:var(--space-3)"><button class="btn btn--ghost" type="button" data-store-check>Check connection</button></div>
    </section>
    <section class="adm-card"><h2 class="adm-h2">Your account</h2><p class="adm-muted">Signed in as <b>${esc(user?.email || '')}</b>.</p>
      <form class="adm-inline" data-pass-form><div class="field"><label for="np">New password</label><input id="np" type="password" minlength="8" autocomplete="new-password"></div><button class="btn btn--ghost" type="submit">Change password</button></form>
    </section>`;
  const dlLine = (on) => {
    $('[data-dl-state]').textContent = on ? 'On' : 'Off';
    $('[data-dl-line]').innerHTML = on
      ? 'Buyers can download what they bought: track downloads and Drive links. Turn this off to stop downloads of Standard, Premium and stems bought alone; buyers can still play everything in their library.'
      : `<b>Downloads are off.</b> Buyers of Standard, Premium and stems bought alone can only play them in their library (and save them for stage). <b>${esc(starterName)}</b> songs and loops, and custom-arena items like VSTs, stay downloadable. Drive links someone already copied keep working until you turn off link sharing for that folder in Google Drive.`;
  };
  dlLine(s.downloads_enabled !== false);
  $('[data-dl-toggle]').addEventListener('change', async (e) => {
    const on = e.target.checked;
    try {
      must(await sb.from('settings').update({ downloads_enabled: on }).eq('id', true));
      dlLine(on);
      toast(on ? 'Downloads are on.' : 'Downloads are off. Buyers can only play paid content in their library now.');
    } catch (ex) { e.target.checked = !on; toast(ex.message, true); }
  });
  const storeLine = async (fresh) => {
    const st = await getStorage(fresh);
    $('[data-store-line]').innerHTML = st.cloudinary
      ? `<b>Cloudinary connected</b> (account <b>${esc(st.cloudName)}</b>). New stem uploads go there as private files.`
      : st.cloudinaryError ? `<b>Cloudinary isn’t working:</b> ${esc(st.cloudinaryError)} Uploads use the site’s own storage until it’s fixed.`
      : '<b>Using the site’s own storage.</b> To use Cloudinary, add CLOUDINARY_URL in Vercel → Settings → Environment Variables and redeploy.';
  };
  storeLine(false);
  $('[data-store-check]').addEventListener('click', async () => { $('[data-store-line]').textContent = 'Checking…'; await storeLine(true); toast('Checked.'); });
  $('[data-settings-form]').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    try {
      const pixelId = String(f.get('meta_pixel_id') || '').replace(/\D/g, '');
      if (pixelId && !/^[0-9]{5,20}$/.test(pixelId)) return toast('A Meta Pixel ID is a long number, e.g. 123456789012345.', true);
      must(await sb.from('settings').update({ whatsapp: String(f.get('whatsapp')).replace(/\D/g, ''), email: String(f.get('email')).trim(), tiktok: String(f.get('tiktok')).trim().replace(/^@/, ''), meta_pixel_id: pixelId }).eq('id', true));
      toast('Settings saved.');
    } catch (ex) { toast(ex.message, true); }
  });
  $('[data-pass-form]').addEventListener('submit', async (e) => {
    e.preventDefault();
    const pw = $('#np').value;
    if (pw.length < 8) return toast('Use at least 8 characters.', true);
    const { error } = await sb.auth.updateUser({ password: pw });
    toast(error ? error.message : 'Password changed.', !!error);
    if (!error) $('#np').value = '';
  });
}

const SECTIONS = { quotes: quotesSection, songs: songsSection, loops: loopsSection, items: itemsSection, bundles: bundlesSection, orders: ordersSection, requests: requestsSection, settings: settingsSection, waitlist: waitlistSection };

setMode('signin');
sb.auth.getSession().then(({ data }) => route(data.session));


/* ---------- hire jobs: price, payment link, delivery ---------- */
const hireToken = () => [...crypto.getRandomValues(new Uint8Array(24))].map((b) => b.toString(16).padStart(2, '0')).join('');
const hireLink = (r) => `${location.origin}/pay?j=${r.pay_token}`;
const waNumber = (n) => String(n || '').replace(/\D/g, '').replace(/^0/, '234');
function hireStage(r) {
  const price = Number(r.price) || 0, paid = Number(r.paid_amount) || 0, cur = r.currency || 'NGN', m = (n) => money(Math.round(n * 100) / 100, cur);
  if (!price) return ['', 'No price yet'];
  if (r.delivered_at && paid >= price) return ['done', 'Delivered · paid in full'];
  if (r.delivered_at) return ['wait', `Delivered · balance ${m(price - paid)} due`];
  if (paid >= price) return ['paid', 'Paid in full · to deliver'];
  if (paid > 0) return ['wait', `Deposit paid · balance ${m(price - paid)} due`];
  return ['', 'Waiting for payment'];
}
function hirePanel(r, files) {
  const [tone, stage] = hireStage(r), paid = Number(r.paid_amount) || 0, price = Number(r.price) || 0, cur = r.currency || 'NGN', m = (n) => money(n, cur);
  const steps = [
    ['Price set', !!price, price ? m(price) : ''],
    [paid && paid < price ? 'Deposit paid' : 'Paid', paid > 0, paid ? m(paid) : ''],
    ['Delivered', !!r.delivered_at, r.delivered_at ? when(r.delivered_at) : ''],
    ['Paid in full', price > 0 && paid >= price, ''],
  ];
  return `
  <details class="adm-job" data-job${price ? ' open' : ''}>
    <summary><b>Payment and delivery</b><span class="adm-job__stage adm-job__stage--${tone || 'none'}">${esc(stage)}</span></summary>
    <ol class="adm-job__steps">${steps.map(([l, on, v]) => `<li class="${on ? 'is-on' : ''}"><i>${on ? '✓' : ''}</i>${l}${v ? ` <small>${esc(v)}</small>` : ''}</li>`).join('')}</ol>
    <div class="adm-job__grid">
      <section class="adm-job__box"><h3>1 · Price and payment link</h3>
        <label class="adm-field"><span>What you’re making (the client sees this)</span><input data-j="job_title" maxlength="120" value="${esc(r.job_title || [r.song, r.kind === 'track' ? 'track' : 'stems'].filter(Boolean).join(' · '))}" placeholder="Way Maker · stems"></label>
        <label class="adm-field"><span>Details</span><textarea data-j="job_desc" rows="2" maxlength="600" placeholder="Key G, 4 tracks: keys, bass, drums, pad">${esc(r.job_desc || '')}</textarea></label>
        <div class="adm-job__two">
          <div class="adm-field"><span>Agreed price</span><div class="adm-job__price">
            <select data-j="currency" aria-label="Currency" ${paid ? 'disabled' : ''}>${['NGN', 'USD', 'GBP', 'EUR'].map((c) => `<option value="${c}"${c === cur ? ' selected' : ''}>${SYMS[c]} ${c}</option>`).join('')}</select>
            <input data-j="price" inputmode="decimal" value="${price || ''}" placeholder="${cur === 'NGN' ? '20000' : '50'}" aria-label="Agreed price" ${paid ? 'disabled title="Already paid: the price can’t change"' : ''}></div>
            <small class="adm-muted">₦ is paid with Paystack; $, £ and € with Flutterwave</small></div>
          <label class="adm-field"><span>Ready by</span><input data-j="due_text" maxlength="60" value="${esc(r.due_text || r.deadline || '')}" placeholder="3 January"></label>
        </div>
        <label class="adm-check"><input type="checkbox" data-j="allow_deposit" ${r.allow_deposit !== false ? 'checked' : ''} ${paid ? 'disabled' : ''}> <span><b>Let the client choose</b> between paying in full and a 50% deposit (the rest on delivery)</span></label>
        <div class="adm-actions"><button class="btn btn--small" type="button" data-job-save>${r.pay_token ? 'Save' : 'Save and create payment link'}</button></div>
        ${r.pay_token && price && paid < price ? `
        <div class="adm-job__link"><code>${esc(hireLink(r))}</code><button class="btn btn--small btn--ghost" type="button" data-job-copy>Copy</button></div>
        <div class="adm-actions">${r.whatsapp ? `<a class="btn btn--small adm-wa" target="_blank" rel="noopener" data-job-wa="pay">${icon('whatsapp')} Send payment link on WhatsApp</a>` : '<span class="adm-muted">No WhatsApp number on this request: copy the link and send it yourself.</span>'}</div>` : ''}
      </section>
      <section class="adm-job__box"><h3>2 · Deliver the work</h3>
        <p class="adm-muted">Upload the finished files or paste a Drive link. The client sees them in their library once the job is fully paid.</p>
        <ul class="adm-job__files">${files.map((f) => `<li><span>${esc(f.name)}</span><small>${f.bytes ? (f.bytes / 1048576).toFixed(1) + ' MB' : ''}</small><button class="adm-x" type="button" data-file-del="${f.id}" aria-label="Remove ${esc(f.name)}">×</button></li>`).join('') || '<li class="adm-muted">No files yet.</li>'}</ul>
        <label class="adm-drop"><input type="file" accept="audio/*,.zip,.wav,.mp3,.aif,.aiff,.flac,.m4a" multiple data-job-files hidden><b>Add files</b><span>MP3 or WAV, select several at once</span></label>
        <ul class="adm-progress" data-job-progress></ul>
        <label class="adm-field"><span>or a Drive link</span><input data-j="drive_link" type="url" value="${esc(r.drive_link || '')}" placeholder="https://drive.google.com/…"></label>
        <div class="adm-actions">
          ${r.delivered_at ? `<button class="btn btn--small btn--ghost" type="button" data-job-undeliver>Undo delivered</button>` : `<button class="btn btn--small" type="button" data-job-deliver ${price ? '' : 'disabled title="Set a price first"'}>Mark as delivered</button>`}
          ${r.delivered_at && r.whatsapp ? `<a class="btn btn--small adm-wa" target="_blank" rel="noopener" data-job-wa="${paid >= price ? 'ready' : 'balance'}">${icon('whatsapp')} ${paid >= price ? 'Tell them it’s ready' : 'Remind them of the balance'}</a>` : ''}
        </div>
      </section>
    </div>
  </details>`;
}
function wireHire(reqs, jobFiles) {
  const byId = Object.fromEntries(reqs.map((r) => [r.id, r]));
  const reload = () => requestsSection();
  const keepOpen = (id) => { sessionStorage.setItem('pjz-adm-job', id); };
  const libLink = () => `${location.origin}/library`;
  view.querySelectorAll('[data-job]').forEach((box) => {
    const li = box.closest('[data-id]'), r = byId[li.dataset.id];
    if (sessionStorage.getItem('pjz-adm-job') === r.id) { box.open = true; sessionStorage.removeItem('pjz-adm-job'); requestAnimationFrame(() => box.scrollIntoView({ block: 'start' })); }
    const val = (k) => box.querySelector(`[data-j="${k}"]`);
    const first = (r.name || '').trim().split(/\s+/)[0] || '';
    box.querySelectorAll('[data-job-wa]').forEach((a) => {
      const msg = {
        pay: `Hi ${first}, this is Pjazz. Here’s the payment link for your ${r.job_title || 'custom work'}: ${hireLink(r)}\nYou can pay in full${r.allow_deposit !== false ? ' or pay a 50% deposit now and the rest on delivery' : ''}.`,
        balance: `Hi ${first}, your ${r.job_title || 'custom work'} is ready! Pay the balance of ${money(Math.round(((Number(r.price) || 0) - (Number(r.paid_amount) || 0)) * 100) / 100, r.currency || 'NGN')} here to unlock your files: ${hireLink(r)}`,
        ready: `Hi ${first}, your ${r.job_title || 'custom work'} is ready in your pjazzstudios library: ${libLink()}\nOpen it with the email you paid with.`,
      }[a.dataset.jobWa];
      a.href = `https://wa.me/${waNumber(r.whatsapp)}?text=${encodeURIComponent(msg)}`;
    });
    box.querySelector('[data-job-copy]')?.addEventListener('click', async () => { try { await navigator.clipboard.writeText(hireLink(r)); toast('Payment link copied.'); } catch { toast('Copy failed: select the link and copy it.', true); } });
    box.querySelector('[data-job-save]').addEventListener('click', async () => {
      const patch = { job_title: val('job_title').value.trim(), job_desc: val('job_desc').value.trim(), due_text: val('due_text').value.trim(), drive_link: val('drive_link').value.trim() };
      if (!r.paid_amount) {
        const cur = val('currency').value, raw = Number(String(val('price').value).replace(/[^\d.]/g, ''));
        const price = cur === 'NGN' ? Math.round(raw) : Math.round(raw * 100) / 100;
        if (cur === 'NGN' ? !(price >= 100) : !(price >= 1)) return toast(cur === 'NGN' ? 'Enter the agreed price in naira (at least ₦100).' : `Enter the agreed price (at least ${SYMS[cur]}1).`, true);
        patch.price = price; patch.currency = cur; patch.allow_deposit = val('allow_deposit').checked;
      }
      if (!patch.job_title) return toast('Say what you’re making, e.g. “Way Maker · stems”. The client sees it.', true);
      if (patch.drive_link && !/^https:\/\//.test(patch.drive_link)) return toast('The Drive link should start with https://', true);
      if (!r.pay_token) patch.pay_token = hireToken();
      if (r.status === 'new') patch.status = 'contacted';
      try { must(await sb.from('requests').update(patch).eq('id', r.id)); toast(r.pay_token ? 'Saved.' : 'Saved. Your payment link is ready to send.'); keepOpen(r.id); reload(); refreshRequestCount(); } catch (ex) { toast(ex.message, true); }
    });
    box.querySelector('[data-job-deliver]')?.addEventListener('click', async () => {
      const drive = val('drive_link').value.trim();
      const hasFiles = jobFiles.some((f) => f.request_id === r.id);
      if (drive && !/^https:\/\//.test(drive)) return toast('The Drive link should start with https://', true);
      if (!hasFiles && !drive) return toast('Upload the files or paste a Drive link first.', true);
      if (!confirm(`Mark “${r.job_title || 'this job'}” as delivered? ${(r.paid_amount || 0) >= (r.price || 0) ? 'The client can open the files in their library straight away.' : 'The files unlock once they pay the balance.'}`)) return;
      try { must(await sb.from('requests').update({ delivered_at: new Date().toISOString(), drive_link: drive, status: 'done' }).eq('id', r.id)); toast('Marked as delivered. Send them a WhatsApp message.'); keepOpen(r.id); reload(); } catch (ex) { toast(ex.message, true); }
    });
    box.querySelector('[data-job-undeliver]')?.addEventListener('click', async () => {
      if (!confirm('Undo delivered? The files disappear from the client’s library until you mark it delivered again.')) return;
      try { must(await sb.from('requests').update({ delivered_at: null }).eq('id', r.id)); toast('Back to in progress.'); keepOpen(r.id); reload(); } catch (ex) { toast(ex.message, true); }
    });
    box.querySelectorAll('[data-file-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!confirm('Remove this file? It’s deleted for good.')) return;
      const f = jobFiles.find((x) => x.id === b.dataset.fileDel);
      try {
        if (f.storage === 'cloudinary') await api('hire-delete', { fileId: f.id });
        else { await sb.storage.from('stems').remove([f.file_path]); must(await sb.from('hire_files').delete().eq('id', f.id)); }
        toast('File removed.'); keepOpen(r.id); reload();
      } catch (ex) { toast(ex.message, true); }
    }));
    box.querySelector('[data-job-files]').addEventListener('change', async (e) => {
      const files = [...e.target.files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
      if (!files.length) return;
      const prog = box.querySelector('[data-job-progress]'), store = await getStorage();
      let sort = jobFiles.filter((f) => f.request_id === r.id).length, failed = 0;
      for (const file of files) {
        const row = document.createElement('li'); row.innerHTML = `<b>${esc(file.name)}</b> <span>Preparing…</span>`; prog.append(row);
        const say = (m) => (row.querySelector('span').textContent = m);
        const ext = (file.name.split('.').pop() || 'mp3').toLowerCase();
        try {
          if (store.cloudinary) {
            if (file.size > 100 * 1024 * 1024) throw new Error('over 100 MB. Export a smaller MP3, or use a Drive link');
            const signed = await api('hire-sign', { requestId: r.id });
            const up = await uploadToCloudinary(file, signed, (f) => say(`Uploading… ${Math.round(f * 100)}%`));
            say('Saving…');
            await api('hire-finalize', { requestId: r.id, name: prettyName(file.name), public_id: up.public_id, format: up.format || ext, bytes: up.bytes });
          } else {
            if (file.size > 50 * 1024 * 1024) throw new Error('over 50 MB. Export a smaller MP3, or use a Drive link');
            const path = `hire/${r.id}/${Date.now().toString(36)}-${slugify(file.name.replace(/\.[^.]+$/, '')) || 'file'}.${ext}`;
            say('Uploading…');
            must(await sb.storage.from('stems').upload(path, file, { contentType: file.type || 'audio/mpeg' }));
            must(await sb.from('hire_files').insert({ request_id: r.id, name: prettyName(file.name), sort: sort++, file_path: path, storage: 'supabase', bytes: file.size }));
          }
          say('Done'); row.classList.add('is-done');
        } catch (ex) { failed++; say(`Failed: ${ex.message}`); row.classList.add('is-bad'); }
      }
      toast(failed ? `${files.length - failed} uploaded, ${failed} failed.` : 'Files uploaded. Press “Mark as delivered” when everything is in.', !!failed);
      keepOpen(r.id); setTimeout(reload, failed ? 4000 : 800);
    });
  });
}


/* ---------- international prices ($, £, €; Flutterwave) ---------- */
const FXC = [['USD', '$', 'US dollar'], ['GBP', '£', 'British pound'], ['EUR', '€', 'Euro']];
const fxNum = (v) => { const n = Number(String(v ?? '').replace(/[^\d.]/g, '')); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null; };
const fxBox = (name, sym, val, ph = '') => `<label class="adm-fx__in"><i>${sym}</i><input name="${name}" inputmode="decimal" value="${val ?? ''}" placeholder="${ph}" aria-label="${name}"></label>`;
function intlRows(bundles, settings) {
  const b = (id) => bundles.find((x) => x.id === id) || {};
  const starter = b('free');
  const rows = [];
  if (starter.price > 0) rows.push([`${starter.name || 'Starter pack'}`, 'free.price', `₦${Number(starter.price).toLocaleString('en-NG')}`]);
  for (const id of ['standard', 'premium']) {
    const x = b(id); if (!x.id) continue;
    rows.push([x.name, `${id}.price`, `₦${Number(x.price).toLocaleString('en-NG')}`]);
    rows.push([`${x.name} sale`, `${id}.sale`, x.sale_price != null ? `₦${Number(x.sale_price).toLocaleString('en-NG')}` : '—']);
  }
  return rows;
}
function fxValue(bundles, settings, key, cur) {
  const [who, what] = key.split('.');
  if (who === 'set') return ((settings.intl || {})[cur] || {})[what];
  return (((bundles.find((x) => x.id === who) || {}).intl || {})[cur] || {})[what];
}
function fxStatus(bundles, settings, cur) {
  const d = (settings.intl || {})[cur] || {}, miss = [];
  if (!fxNum(d.song)) miss.push('single song'); if (!fxNum(d.install)) miss.push('install help'); if (!fxNum(d.item)) miss.push('arena item');
  const saleOn = settings.sale_active && (!settings.sale_ends_at || new Date() < new Date(settings.sale_ends_at));
  for (const x of bundles) {
    const now = saleOn && Number.isInteger(x.sale_price) ? x.sale_price : x.price;
    if (!(now > 0)) continue;
    const p = (x.intl || {})[cur] || {};
    if (!fxNum(p.price)) miss.push(x.name);
    if (saleOn && Number.isInteger(x.sale_price) && !fxNum(p.sale)) miss.push(`${x.name} sale`);
  }
  return miss;
}
function intlCard(bundles, settings) {
  const rows = intlRows(bundles, settings);
  const defaults = [['Single song', 'set.song', settings.default_song_price != null ? `₦${Number(settings.default_song_price).toLocaleString('en-NG')}` : '—'], ['Install help', 'set.install', `₦${Number(settings.install_price ?? 1500).toLocaleString('en-NG')}`], ['Arena item', 'set.item', 'each item’s own']];
  const table = (list) => `<div class="adm-fx__scroll"><table class="adm-fx"><thead><tr><th></th><th>Naira</th>${FXC.map(([, , l]) => `<th>${l}</th>`).join('')}</tr></thead><tbody>
    ${list.map(([label, key, ngn]) => `<tr><th scope="row">${esc(label)}</th><td class="adm-fx__ngn">${ngn}</td>${FXC.map(([c, sym]) => `<td>${fxBox(`${key}.${c}`, sym, fxValue(bundles, settings, key, c))}</td>`).join('')}</tr>`).join('')}
  </tbody></table></div>`;
  const status = FXC.map(([c, sym, l]) => { const miss = fxStatus(bundles, settings, c); return `<li class="${miss.length ? '' : 'is-on'}"><b>${sym} ${l}</b> ${miss.length ? `not shown yet: fill in ${esc(miss.join(', '))}` : 'live for visitors'}</li>`; }).join('');
  return `
    <form class="adm-card adm-form" data-intl-form>
      <h2 class="adm-h2">Prices around the world</h2>
      <p class="adm-muted">Nigerian visitors see naira and pay with Paystack. Everyone else sees their own currency (UK: £, eurozone: €, everywhere else: $) and pays with Flutterwave; they can also switch currency themselves. A currency appears on the site only once all its boxes for the bundles you sell and the three defaults are filled in. Until then, those visitors see naira. Decimals are fine (4.99).</p>
      <ul class="adm-fx__status">${status}</ul>
      ${table(rows)}
      <h3 class="adm-starter__h">Default prices for single items</h3>
      <p class="adm-muted">Used for every song sold alone, Custom Arena item and installation help, unless the song or item has its own price in that currency (set it when you edit the song or item).</p>
      ${table(defaults)}
      <div class="adm-actions"><button class="btn" type="submit">Save prices</button></div>
    </form>`;
}
function wireIntl(bundles, settings) {
  const form = $('[data-intl-form]'); if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(form), bad = [];
    const read = (name) => { const raw = String(f.get(name) ?? '').trim(); if (!raw) return null; const n = fxNum(raw); if (n == null) bad.push(raw); return n; };
    const bIntl = {}; const sIntl = { ...(settings.intl || {}) };
    for (const [c] of FXC) {
      sIntl[c] = { song: read(`set.song.${c}`), install: read(`set.install.${c}`), item: read(`set.item.${c}`) };
      for (const x of bundles) {
        const prev = ((x.intl || {})[c]) || {};
        const has = (k) => f.has(`${x.id}.${k}.${c}`);
        (bIntl[x.id] ||= { ...(x.intl || {}) })[c] = { price: has('price') ? read(`${x.id}.price.${c}`) : prev.price ?? null, sale: has('sale') ? read(`${x.id}.sale.${c}`) : prev.sale ?? null };
      }
    }
    if (bad.length) return toast(`“${bad[0]}” isn’t a price. Use numbers like 9 or 4.99.`, true);
    try {
      must(await sb.from('settings').update({ intl: sIntl }).eq('id', true));
      for (const x of bundles) must(await sb.from('bundles').update({ intl: bIntl[x.id] }).eq('id', x.id));
      toast('Prices saved.'); bundlesSection();
    } catch (ex) { toast(ex.message, true); }
  });
}

// a song's or item's own price in each currency (optional; empty = the default for that currency)
function fxOverride(intl, label, hint) {
  return `<div class="field"><span class="adm-label">${label} <span class="req">${hint}</span></span><div class="adm-fx__over">${FXC.map(([c, sym]) => fxBox(`intl.${c}`, sym, (intl || {})[c], 'default')).join('')}</div></div>`;
}
function fxRead(f) {
  const out = {};
  for (const [c] of FXC) { const n = fxNum(f.get(`intl.${c}`)); if (n != null) out[c] = n; }
  return out;
}


/* ---------- waitlist for the new pjazzstudios (/sell) ---------- */
async function waitlistSection() {
  const rows = must(await sb.from('waitlist').select('*').order('created_at', { ascending: false }).limit(20000));
  const total = rows.length, since = new Date(Date.now() - 7 * 864e5);
  const sellers = rows.filter((r) => r.role !== 'buy'), buyersOnly = rows.filter((r) => r.role === 'buy');
  const count = (list, f) => { const t = {}; list.forEach((r) => [].concat(f(r) || []).forEach((k) => { if (k) t[k] = (t[k] || 0) + 1; })); return t; };
  const fee = count(sellers, (r) => r.fee_answer), sells = count(sellers, (r) => r.sells), where = count(rows, (r) => r.country || 'Unknown');
  const yesPct = sellers.length ? Math.round(((fee.yes || 0) / sellers.length) * 100) : 0;
  const byCode = Object.fromEntries(rows.map((r) => [r.ref_code, r]));
  const refs = count(rows, (r) => (r.referred_by && r.referred_by !== r.ref_code ? r.referred_by : null));
  const top = Object.entries(refs).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const bars = (obj, order, cls = {}) => {
    const list = (order || Object.keys(obj).sort((a, b) => obj[b] - obj[a])).filter((k) => obj[k]).slice(0, 8);
    const max = Math.max(1, ...list.map((k) => obj[k]));
    return list.length ? `<div class="adm-wl__bars">${list.map((k) => `<div class="${cls[k] || ''}"><span>${esc(k[0].toUpperCase() + k.slice(1))}</span><i style="width:${Math.max(4, (obj[k] / max) * 100)}%"></i><em>${obj[k]}</em></div>`).join('')}</div>` : '<p class="adm-muted">Nothing yet.</p>';
  };
  const pct = Math.min(100, (total / 1000) * 100);
  const ROLE = { sell: 'Seller', buy: 'Buyer', both: 'Both' };
  view.innerHTML = `
    <div class="adm-head"><div><h1 class="adm-h1">Waitlist</h1><p class="adm-muted">People who want the new pjazzstudios, from <a class="link" href="/sell" target="_blank" rel="noopener">/sell</a>. Your goal: 600 to 1,000 before building. The public page shows the total only from 50.</p></div>
      <button class="btn btn--small" type="button" data-wl-export ${total ? '' : 'disabled'}>Export spreadsheet</button></div>
    <div class="adm-wl__stats">
      <div class="adm-card"><small>Total</small><b>${total}</b><span>+${rows.filter((r) => new Date(r.created_at) > since).length} this week</span></div>
      <div class="adm-card"><small>Want to sell</small><b>${sellers.length}</b><span>incl. ${rows.filter((r) => r.role === 'both').length} who also buy</span></div>
      <div class="adm-card"><small>Want to buy only</small><b>${buyersOnly.length}</b><span>music directors and players</span></div>
      <div class="adm-card"><small>Sellers who’d pay ₦3,000</small><b>${yesPct}%</b><span>${fee.yes || 0} yes · ${fee.maybe || 0} maybe · ${fee.no || 0} no</span></div>
    </div>
    <div class="adm-card adm-wl__goal"><div><b>${total} of 1,000</b><span class="adm-muted">Goal starts at 600</span></div><div class="adm-wl__track"><i style="width:${pct}%"></i><u style="left:60%"></u></div><div class="adm-wl__marks"><span>0</span><span style="left:60%">600</span><span>1,000</span></div></div>
    <div class="adm-wl__grid">
      <section class="adm-card"><h2 class="adm-h2">Would sellers pay ₦3,000?</h2>${bars(fee, ['yes', 'maybe', 'no'], { yes: 'is-yes', maybe: 'is-maybe', no: 'is-no' })}</section>
      <section class="adm-card"><h2 class="adm-h2">What they’d sell</h2>${bars(sells)}</section>
      <section class="adm-card"><h2 class="adm-h2">Countries</h2>${bars(where)}</section>
    </div>
    <div class="adm-wl__grid adm-wl__grid--2">
      <section class="adm-card"><h2 class="adm-h2">Top inviters</h2>${top.length ? `<table class="adm-wl__t"><tr><th>Name</th><th>Joined via them</th></tr>${top.map(([c, n]) => `<tr><td>${esc((byCode[c] || {}).name || c)}</td><td>${n}</td></tr>`).join('')}</table>` : '<p class="adm-muted">No invites yet.</p>'}</section>
      <section class="adm-card"><h2 class="adm-h2">Latest sign-ups</h2>${total ? `<div class="adm-wl__scroll"><table class="adm-wl__t"><tr><th>When</th><th>Name</th><th>Email</th><th>Role</th><th>Sells</th><th>Ready</th><th>Fee?</th><th>Hire</th><th>Country</th><th></th></tr>
        ${rows.slice(0, 100).map((r) => `<tr data-id="${r.id}"><td>${when(r.created_at)}</td><td>${esc(r.name)}</td><td>${esc(r.email)}${r.whatsapp ? `<br><small class="adm-muted">${esc(r.whatsapp)}</small>` : ''}</td><td><span class="adm-pill${r.role === 'buy' ? ' is-off' : ''}">${ROLE[r.role]}</span></td><td>${esc((r.sells || []).join(', ') || '—')}</td><td>${esc(r.ready || '—')}</td><td>${esc(r.fee_answer || '—')}</td><td>${r.hire ? 'Yes' : '—'}</td><td>${esc(r.country || '—')}</td><td><button class="adm-x" type="button" data-wl-del aria-label="Remove ${esc(r.name)}">×</button></td></tr>`).join('')}</table></div>${total > 100 ? `<p class="adm-muted">Showing the latest 100. The spreadsheet has everyone.</p>` : ''}` : '<p class="adm-muted">No sign-ups yet. Share pjazzstudios.vercel.app/sell to start.</p>'}</section>
    </div>`;
  view.querySelector('[data-wl-export]')?.addEventListener('click', () => {
    const head = ['joined', 'name', 'email', 'whatsapp', 'role', 'sells', 'ready', 'would_pay_fee', 'hire_jobs', 'country', 'invite_code', 'invited_by', 'friends_invited'];
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const lines = rows.slice().reverse().map((r) => [r.created_at, r.name, r.email, r.whatsapp, r.role, (r.sells || []).join(' '), r.ready, r.fee_answer, r.hire ? 'yes' : 'no', r.country, r.ref_code, r.referred_by ? ((byCode[r.referred_by] || {}).email || r.referred_by) : '', refs[r.ref_code] || 0].map(q).join(','));
    const blob = new Blob(['\ufeff' + [head.join(','), ...lines].join('\n')], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `pjazzstudios-waitlist-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  view.querySelectorAll('[data-wl-del]').forEach((b) => b.addEventListener('click', async () => {
    const tr = b.closest('[data-id]');
    if (!confirm('Remove this person from the waitlist? Use this for spam or test sign-ups.')) return;
    try { must(await sb.from('waitlist').delete().eq('id', tr.dataset.id)); toast('Removed.'); waitlistSection(); } catch (ex) { toast(ex.message, true); }
  }));
}
