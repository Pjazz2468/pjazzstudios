/* pjazzstudios: stage mode. Set lists of the buyer's own songs, each with its own key, speed and
 * muted stems, played full screen with big controls. Set lists live on this phone (js/stage-store.js);
 * songs saved for stage play without internet through the service worker.
 *
 * Routes (hash): ''  all set lists · '#set/<id>'  edit one · '#play/<id>/<n>'  perform it from song n
 */
import { StemPlayer, transposeKey, keepAwake } from './player.js';

const st = window.pjzStage;
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
const fmt = (t) => { t = Math.max(0, t || 0); return `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`; };
const root = $('[data-stage-root]');

let songs = [];          // the buyer's songs that have playable stems
let bySlug = new Map();
let token = '';
let offline = false;
let live = null;         // the performance view while it is open
let seq = 0;             // newest render wins if two overlap

function cover(s, w) {
  const m = String(s.cover || '').match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/);
  if (!m) return s.cover || '';
  return `${m[1]}${s.cover_trim ? 'c_crop,w_1.0,h_0.88,g_north/' : ''}c_fill,g_center,ar_16:9,w_${w}/f_auto,q_auto/${m[2]}`;
}
const keyLabel = (song, n) => {
  const k = song && song.song_key;
  if (!n) return k ? `Key ${k}` : 'Original key';
  const name = k ? transposeKey(k, n) : '';
  return `${name ? `Key ${name} ` : 'Key '}(${n > 0 ? '+' : ''}${n})`;
};
const speedLabel = (song, tempo) => {
  const pct = Math.round(tempo * 100);
  return song && song.bpm ? `${Math.round(song.bpm * tempo)} BPM${pct !== 100 ? ` · ${pct}%` : ''}` : `${pct}% speed`;
};

/* ---------- boot ---------- */
let routing = false, libData = null, libProblem = null;
const startRouting = () => { if (!routing) { routing = true; addEventListener('hashchange', route); } };
(async function boot() {
  token = new URLSearchParams(location.search).get('t') || '';
  if (!token) { try { token = new URL(localStorage.getItem('pjz-library') || '', location.origin).searchParams.get('t') || ''; } catch {} }
  const joining = location.hash.startsWith('#join=');
  const plan = joining ? st.decodePlan(location.hash.slice(6)) : null;
  if (joining && !plan) return message('This set list link is incomplete', 'Ask your bandmate to share it again, and open the whole link.', '/', 'Back to pjazzstudios');

  let lib = null, problem = null;
  if (/^[a-f0-9]{24,64}$/.test(token)) {
    try {
      const r = await window.pjzLibraryFetch(token);
      const data = await r.json().catch(() => ({}));
      if (r.ok) { lib = data; offline = r.headers.get('x-pjz-offline') === '1' || !navigator.onLine; } else problem = data.code === 'device_limit' ? data : { error: data.error || 'Check your library link and try again.' };
    } catch { problem = { network: true }; }
  }
  libData = lib; libProblem = problem;
  if (lib) {
    songs = (lib.songs || []).filter((s) => st.playable(s).length);
    bySlug = new Map(songs.map((s) => [s.slug, s]));
  }
  if (plan) return joinView(plan, lib, problem);
  if (!token || !/^[a-f0-9]{24,64}$/.test(token)) {
    return message('Stage mode plays the songs you own', `Open your library with the link from your purchase once on this ${window.pjzDevice}, then come back here.`, '/', 'Back to pjazzstudios');
  }
  if (problem && problem.code === 'device_limit') return message(`This library is already open on ${problem.limit || 2} devices`, 'Open your library to see which devices use it and how to free one.', '/library', 'See my devices');
  if (problem && problem.network) return message(navigator.onLine ? 'We couldn’t reach the server' : 'You’re offline',
    navigator.onLine ? 'Check your connection and refresh this page.' : `Open stage mode once while online on this ${window.pjzDevice}; after that it opens offline too.`, '/library', 'Open my library');
  if (problem) return message('We couldn’t open your library', problem.error, '/library', 'Open my library');
  startRouting();
  route();
})();

function message(title, msg, href, label) {
  root.innerHTML = `<section class="wrap songpage__missing"><h1 class="h2">${esc(title)}</h1><p>${esc(msg)}</p><a class="btn btn--big" href="${esc(href)}">${icon('back')} ${esc(label)}</a></section>`;
}

function route() {
  // a shared set list opened while stage mode is already open
  if (location.hash.startsWith('#join=')) {
    closeLive();
    const plan = st.decodePlan(location.hash.slice(6));
    return plan ? joinView(plan, libData, libProblem) : message('This set list link is incomplete', 'Ask your bandmate to share it again, and open the whole link.', '/', 'Back to pjazzstudios');
  }
  const [view, id, n] = location.hash.replace(/^#/, '').replace(/\?.*$/, '').split('/');
  if (view !== 'play' && view !== 'song') closeLive();
  if (view === 'set' && st.getSet(id)) return editView(st.getSet(id));
  // one song on its own (from the app's song screen): practice mode, remembers its own settings
  if (view === 'song' && bySlug.has(decodeURIComponent(id || ''))) {
    const slug = decodeURIComponent(id);
    return openLive({ id: `_practice-${slug}`, temp: true, slug, name: 'Practice', songs: [{ id: 'p', slug, ...st.practice(slug) }] }, 0);
  }
  if (view === 'play' && st.getSet(id)) return openLive(st.getSet(id), Number(n) || 0);
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  homeView();
}
const go = (hash) => { location.hash = hash; };

async function savedMap(slugs) {
  const out = {};
  for (const slug of new Set(slugs)) out[slug] = bySlug.has(slug) ? await st.isSaved(bySlug.get(slug)) : false;
  return out;
}

/* ---------- all set lists ---------- */
async function homeView() {
  document.title = 'Stage mode · pjazzstudios';
  const my = ++seq;
  const sets = st.sets();
  const saved = await savedMap(sets.flatMap((s) => s.songs.map((e) => e.slug)));
  if (my !== seq) return;
  root.innerHTML = `
    <section class="sp-hero cloth cloth--oniko-sparse stg-hero">
      <div class="wrap">
        <a class="sp-back" href="/library">${icon('back')} My library</a>
        <h1 class="sp-title">Stage mode</h1>
        <p class="stg-lede">Line up your songs in the order you’ll play them, each in its own key and speed. Set lists stay on this ${window.pjzDevice}, and songs saved for stage play without internet.</p>
        <button type="button" class="btn btn--big" data-new>${icon('plus')} New set list</button>
      </div>
    </section>
    <div class="seam" aria-hidden="true"></div>
    ${offline ? `<p class="wrap lib-offline">You’re offline. Songs saved for stage still play.</p>` : ''}
    <section class="wrap stg-sec">
      ${sets.length ? `<h2 class="sp-h">Your set lists</h2>
      <ul class="stg-sets">${sets.map((s) => {
        const known = s.songs.filter((e) => bySlug.has(e.slug));
        const need = known.filter((e) => !saved[e.slug]).length;
        return `<li class="stg-set">
          <a class="stg-set__main" href="#set/${esc(s.id)}">
            <b>${esc(s.name)}</b>
            <small>${s.from ? `From ${esc(s.from)} · ` : ''}${s.songs.length} song${s.songs.length === 1 ? '' : 's'}${s.songs.length > known.length ? ` · ${s.songs.length - known.length} not in your library` : ''}${known.length ? ` · ${need ? `${need} need${need === 1 ? 's' : ''} internet` : 'all saved for stage'}` : ''}</small>
            ${known.length ? `<span class="stg-set__songs">${known.slice(0, 4).map((e) => esc(bySlug.get(e.slug).title)).join(' · ')}${known.length > 4 ? ' …' : ''}</span>` : ''}
          </a>
          <div class="stg-set__acts">
            <a class="btn btn--small btn--ghost" href="#set/${esc(s.id)}">Edit</a>
            ${known.length ? `<a class="btn btn--small" href="#play/${esc(s.id)}/0">${icon('play')} Play set</a>` : ''}
          </div>
        </li>`;
      }).join('')}</ul>`
      : `<div class="stg-empty">
          <h2 class="sp-h">No set lists yet</h2>
          <p>Make one for Sunday service, a concert or rehearsal. ${songs.length ? `You have ${songs.length} song${songs.length === 1 ? '' : 's'} ready to add.` : 'Songs you buy with stems show up here.'}</p>
          ${songs.length ? `<button type="button" class="btn" data-new>${icon('plus')} New set list</button>` : `<a class="btn" href="/stems">Browse stems</a>`}
        </div>`}
    </section>`;
  root.querySelectorAll('[data-new]').forEach((b) => b.addEventListener('click', () => {
    const set = st.newSet(`Set list ${st.sets().length + 1}`);
    go(`set/${set.id}?new`);
  }));
}

/* ---------- edit one set list ---------- */
async function editView(set) {
  document.title = `${set.name} · Stage mode · pjazzstudios`;
  const fresh = location.hash.endsWith('?new');
  const my = ++seq;
  const saved = await savedMap([...set.songs.map((e) => e.slug), ...songs.map((s) => s.slug)]);
  if (my !== seq) return;
  const known = set.songs.filter((e) => bySlug.has(e.slug));
  const need = [...new Set(known.filter((e) => !saved[e.slug]).map((e) => e.slug))];
  root.innerHTML = `
    <section class="wrap stg-edit">
      <a class="sp-back" href="#">${icon('back')} All set lists</a>
      <div class="stg-edit__head">
        <label class="stg-name"><span>Set list name</span>
          <input type="text" value="${esc(set.name)}" maxlength="60" autocomplete="off" data-name></label>
        ${known.length ? `<a class="btn btn--big" href="#play/${esc(set.id)}/0">${icon('play')} Play set</a>` : ''}
      </div>
      ${set.songs.length ? `<div class="stg-share">
        <button type="button" class="btn btn--ghost" data-share>${icon('share')} Share with the band</button>
        <p>Bandmates get the running order, keys and speeds. The stems play only for people who own them; the others see where to get them.</p>
      </div>` : ''}
      ${known.length ? `<div class="stg-offline">
        ${need.length
          ? `<p>${icon('cloud')} <span>${need.length} song${need.length === 1 ? '' : 's'} in this set need${need.length === 1 ? 's' : ''} internet to play.</span></p>
             <button type="button" class="btn btn--small" data-save-set ${st.supported ? '' : 'disabled'}>${icon('download')} Save whole set for stage</button>`
          : `<p class="is-ok">${icon('stitch')} <span>Every song is saved on this ${window.pjzDevice}. This set plays without internet.</span></p>`}
      </div>` : ''}

      <h2 class="sp-h stg-h">Running order</h2>
      ${set.songs.length ? `<ol class="stg-order">${set.songs.map((e, i) => {
        const s = bySlug.get(e.slug);
        if (!s) return `<li class="stg-row is-missing" data-i="${i}"><span class="stg-row__n">${i + 1}</span><div class="stg-row__main"><b>${esc(e.title || 'A song you don’t own yet')}</b><small>${e.artist ? `${esc(e.artist)} · ` : ''}Not in your library yet · <a class="link" href="/song?s=${encodeURIComponent(e.slug)}">Get it</a></small></div>
          <div class="stg-row__acts"><button type="button" class="stg-ibtn" data-remove aria-label="Remove from set">${icon('trash')}</button></div></li>`;
        const tweaks = [e.semitones ? keyLabel(s, e.semitones) : '', Math.round(e.tempo * 100) !== 100 ? speedLabel(s, e.tempo) : '', e.muted.length ? `${e.muted.length} muted` : ''].filter(Boolean);
        return `<li class="stg-row" data-i="${i}">
          <span class="stg-row__n">${i + 1}</span>
          <div class="stg-row__main">
            <b>${esc(s.title)}</b>
            <small>${esc(s.artist || '')}${tweaks.length ? ` · <span class="stg-tweak">${esc(tweaks.join(' · '))}</span>` : s.song_key ? ` · Key ${esc(s.song_key)}` : ''}</small>
            <small class="stg-row__saved${saved[e.slug] ? ' is-ok' : ''}">${saved[e.slug] ? `${icon('stitch')} Saved for stage` : `${icon('cloud')} Needs internet`}</small>
          </div>
          <div class="stg-row__acts">
            <button type="button" class="stg-ibtn" data-move="-1" aria-label="Move ${esc(s.title)} up" ${i === 0 ? 'disabled' : ''}>${icon('up')}</button>
            <button type="button" class="stg-ibtn" data-move="1" aria-label="Move ${esc(s.title)} down" ${i === set.songs.length - 1 ? 'disabled' : ''}>${icon('down')}</button>
            <a class="stg-ibtn" href="#play/${esc(set.id)}/${known.indexOf(e)}" aria-label="Play from ${esc(s.title)}">${icon('play')}</a>
            <button type="button" class="stg-ibtn" data-remove aria-label="Remove ${esc(s.title)} from set">${icon('trash')}</button>
          </div>
        </li>`;
      }).join('')}</ol>
      <p class="stg-hint">Change a song’s key, speed or muted stems while you play the set. This set remembers them.</p>`
      : `<p class="stg-hint">Nothing in this set yet. Add songs from your library below.</p>`}

      <h2 class="sp-h stg-h">Add songs</h2>
      ${songs.length ? `<ul class="stg-add">${songs.map((s) => {
        const n = set.songs.filter((e) => e.slug === s.slug).length;
        return `<li>
          ${s.cover ? `<img src="${esc(cover(s, 160))}" alt="" loading="lazy">` : '<span class="stg-add__ph"></span>'}
          <div><b>${esc(s.title)}</b><small>${esc(s.artist || '')}${s.song_key ? ` · Key ${esc(s.song_key)}` : ''}${saved[s.slug] ? ' · Saved for stage' : ''}</small></div>
          <button type="button" class="btn btn--small ${n ? 'btn--ghost' : ''}" data-add="${esc(s.slug)}">${icon('plus')} ${n ? 'Add again' : 'Add'}</button>
        </li>`;
      }).join('')}</ul>`
      : `<p class="stg-hint">Songs you own with stems show up here. <a class="link" href="/library">Open your library</a>.</p>`}

      <div class="stg-danger" data-danger>
        <button type="button" class="btn btn--ghost btn--small" data-delete>${icon('trash')} Delete this set list</button>
      </div>
    </section>`;

  const name = $('[data-name]', root);
  if (fresh) { history.replaceState(null, '', `#set/${set.id}`); name.focus(); name.select(); }
  name.addEventListener('input', () => { set.name = name.value.trim() || 'Untitled set'; st.saveSet(set); document.title = `${set.name} · Stage mode · pjazzstudios`; });

  root.querySelector('.stg-order')?.addEventListener('click', (e) => {
    const row = e.target.closest('.stg-row'); if (!row) return;
    const i = Number(row.dataset.i);
    const mv = e.target.closest('[data-move]');
    if (mv) {
      const j = i + Number(mv.dataset.move);
      if (j < 0 || j >= set.songs.length) return;
      [set.songs[i], set.songs[j]] = [set.songs[j], set.songs[i]];
      st.saveSet(set);
      return editView(set).then(() => {
        const row = root.querySelector(`.stg-row[data-i="${j}"]`);
        (row?.querySelector(`[data-move="${mv.dataset.move}"]:not(:disabled)`) || row?.querySelector('[data-move]:not(:disabled)'))?.focus();
      });
    }
    if (e.target.closest('[data-remove]')) { set.songs.splice(i, 1); st.saveSet(set); editView(set); }
  });

  root.querySelector('.stg-add')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    set.songs.push(st.entry(b.dataset.add)); st.saveSet(set);
    const y = scrollY; editView(set).then(() => { scrollTo(0, y); root.querySelector(`[data-add="${CSS.escape(b.dataset.add)}"]`)?.focus(); });
  });

  $('[data-save-set]', root)?.addEventListener('click', async (e) => {
    const btn = e.currentTarget; btn.disabled = true;
    try {
      for (const [n, slug] of need.entries()) {
        await st.save(bySlug.get(slug), (f) => { btn.lastChild.textContent = ` Saving ${n + 1} of ${need.length} · ${Math.round(f * 100)}%`; });
      }
      editView(set);
    } catch (err) {
      btn.lastChild.textContent = ` ${st.errorText(err)}`; btn.disabled = false;
    }
  });

  $('[data-share]', root)?.addEventListener('click', async (e) => {
    const b = e.currentTarget;
    let me = {};
    try { me = JSON.parse(localStorage.getItem('pjz-me') || '{}'); } catch {}
    const url = `${location.origin}/stage#join=${st.encodePlan(set, (me.name || '').split(' ')[0])}`;
    const text = `${set.name}: ${set.songs.length} song${set.songs.length === 1 ? '' : 's'} with keys and speeds. Open it in pjazzstudios stage mode.`;
    if (navigator.share) {
      try { await navigator.share({ title: set.name, text, url }); return; } catch (err) { if (err && err.name === 'AbortError') return; }
    }
    try { await navigator.clipboard.writeText(url); b.lastChild.textContent = ' Link copied'; }
    catch { prompt('Copy this link and send it to your band:', url); }
  });

  $('[data-delete]', root).addEventListener('click', () => {
    const box = $('[data-danger]', root);
    box.innerHTML = `<p>Delete “${esc(set.name)}”? The songs stay in your library and on this ${window.pjzDevice}.</p>
      <div class="stg-danger__acts"><button type="button" class="btn btn--small stg-btn-danger" data-confirm>${icon('trash')} Delete set list</button>
      <button type="button" class="btn btn--small btn--ghost" data-keep>Keep it</button></div>`;
    $('[data-keep]', box).focus();
    $('[data-keep]', box).addEventListener('click', () => editView(set));
    $('[data-confirm]', box).addEventListener('click', () => { st.deleteSet(set.id); go(''); });
  });
}

/* ---------- a set list shared by a bandmate ---------- */
async function joinView(plan, lib, problem) {
  document.title = `${plan.name} · shared set list · pjazzstudios`;
  root.innerHTML = `<div class="songpage__loading wrap"><span class="done__spinner" aria-hidden="true"></span><p>Opening the set list…</p></div>`;
  // the public catalogue tells us titles, prices and bundles for songs this person doesn't own
  let cat = [], settings = {};
  try { const d = await window.pjzLoad(); cat = (d.stems.songs || []); settings = d.settings || {}; } catch {}
  const bySlugCat = new Map(cat.map((c) => [c.slug, c]));
  const naira = (n) => `₦${Number(n).toLocaleString('en-NG')}`;
  const rows = plan.songs.map((x) => {
    const own = bySlug.get(x.slug), c = bySlugCat.get(x.slug);
    const info = own || (c ? { title: c.title, artist: c.artist, song_key: c.key, bpm: c.bpm } : null);
    const price = c ? window.pjzAlonePrice(c, settings) : null;
    const bundle = c && c.tier !== 'custom' ? window.pjzBundleName(c.tier) : '';
    return { x, own: !!own, info, c, price, bundle };
  });
  const owned = rows.filter((r) => r.own).length;
  const buyable = rows.filter((r) => !r.own && r.c && r.price != null);
  const total = buyable.reduce((t, r) => t + r.price, 0);
  const own = st.getSet(plan.origin);      // this device made the set
  const copy = st.fromOrigin(plan.origin);  // a copy saved from the same shared set
  const tweaks = (r) => [r.x.semitones ? keyLabel(r.info, r.x.semitones) : (r.info && r.info.song_key ? `Key ${r.info.song_key}` : ''),
    Math.round(r.x.tempo * 100) !== 100 ? speedLabel(r.info, r.x.tempo) : '', r.x.muted.length ? `${r.x.muted.length} muted` : ''].filter(Boolean).join(' · ');

  root.innerHTML = `
    <section class="wrap stg-edit stg-join">
      <p class="stg-join__from">${icon('share')} ${plan.from ? `${esc(plan.from)} shared a set list` : 'A shared set list'}</p>
      <h1 class="sp-title stg-join__name">${esc(plan.name)}</h1>
      <p class="stg-join__sum">${plan.songs.length} song${plan.songs.length === 1 ? '' : 's'}${lib ? ` · ${owned ? `${owned} in your library` : 'none in your library yet'}` : ''}</p>

      ${own ? `<div class="stg-offline"><p class="is-ok">${icon('stitch')} <span>This is your own set list.</span></p><a class="btn btn--small" href="#set/${esc(own.id)}">Open it</a></div>` : ''}
      ${problem && problem.code === 'device_limit' ? `<div class="stg-offline"><p>${icon('lock')} <span>Your library is open on ${problem.limit || 2} other devices, so this one can’t play your songs.</span></p><a class="btn btn--small" href="/library">See my devices</a></div>` : ''}

      <ol class="stg-order">${rows.map((r, i) => `
        <li class="stg-row${r.own ? '' : ' is-missing'}">
          <span class="stg-row__n">${i + 1}</span>
          <div class="stg-row__main">
            <b>${esc(r.info ? r.info.title : 'A song no longer on sale')}</b>
            <small>${esc(r.info && r.info.artist || '')}${tweaks(r) ? ` · <span class="stg-tweak">${esc(tweaks(r))}</span>` : ''}</small>
            <small class="stg-row__saved${r.own ? ' is-ok' : ''}">${r.own ? `${icon('stitch')} In your library` : r.c ? (r.price != null ? `Not in your library · ${naira(r.price)} on its own${r.bundle ? ` or in the ${esc(r.bundle)} bundle` : ''}` : `In the ${esc(r.bundle)} bundle`) : 'Not available any more'}</small>
          </div>
          ${!r.own && r.c ? `<div class="stg-row__acts"><a class="btn btn--small btn--ghost" href="/song?s=${encodeURIComponent(r.x.slug)}">See it</a></div>` : ''}
        </li>`).join('')}</ol>

      <div class="stg-join__acts">
        ${!own && lib && owned ? `<button type="button" class="btn btn--big" data-save-join>${icon('plus')} ${copy ? 'Update my copy' : 'Save to my set lists'}</button>` : ''}
        ${buyable.length ? `<a class="btn ${!own && lib && owned ? 'btn--ghost' : 'btn--big'}" href="/custom?add=${encodeURIComponent(buyable.map((r) => `song:${r.c.id}`).join(','))}">Get the ${buyable.length === 1 ? 'missing song' : `${buyable.length} missing songs`} · ${naira(total)}</a>` : ''}
      </div>
      <p class="stg-hint">${lib
        ? (owned < plan.songs.length ? 'Songs you don’t own stay in the set, ready to play once you get them.' : copy ? 'Updating replaces your copy with this version of the set.' : 'Every song is in your library. Save the set and play it in stage mode.')
        : `The stems play only for people who own them. Already bought from pjazzstudios? Open your library link on this ${window.pjzDevice} first, then open this set list again.`}</p>
    </section>`;

  $('[data-save-join]', root)?.addEventListener('click', () => {
    const info = {};
    rows.forEach((r) => { if (r.info) info[r.x.slug] = { title: r.info.title, artist: r.info.artist || '' }; });
    const set = st.importPlan(plan, info);
    startRouting();
    location.hash = `set/${set.id}`;
  });
  startRouting();
}

/* ---------- perform ---------- */
function openLive(set, start) {
  seq++;
  const list = set.songs.filter((e) => bySlug.has(e.slug));
  if (!list.length) return go(`set/${set.id}`);
  if (live && live.set.id === set.id) { if (start !== live.i) live.cue(start); return; }
  closeLive();

  document.body.classList.add('is-live');
  const el = document.createElement('div');
  el.className = 'live';
  el.setAttribute('role', 'region');
  el.setAttribute('aria-label', `Stage mode: ${set.name}`);
  el.innerHTML = `
    <header class="live__top">
      <a class="live__exit" href="${set.temp ? `/library#song/${encodeURIComponent(set.slug)}` : `#set/${esc(set.id)}`}" aria-label="${set.temp ? 'Back to the song' : 'Leave stage mode'}">${icon('close')}</a>
      <div class="live__set"><b>${esc(set.name)}</b><span data-pos></span></div>
      <div class="live__right">
        <span class="live__clock" data-clock aria-hidden="true"></span>
        ${document.fullscreenEnabled ? `<button type="button" class="live__fs" data-fs aria-label="Full screen" title="Full screen (F)">${icon('expand')}</button>` : ''}
      </div>
    </header>
    <div class="live__body">
      <div class="live__now">
        <h1 class="live__title" data-title></h1>
        <p class="live__artist" data-artist></p>
        <p class="live__facts"><span class="live__fact" data-key-fact></span><span class="live__fact" data-speed-fact></span></p>
        <p class="live__status" data-status hidden></p>
        <div class="live__transport">
          <button type="button" class="live__skip" data-prev aria-label="Previous song">${icon('prev')}</button>
          <button type="button" class="live__play" data-play aria-label="Play">${icon('play')}</button>
          <button type="button" class="live__skip" data-next aria-label="Next song">${icon('next')}</button>
        </div>
        <div class="live__time"><span data-now>0:00</span><input type="range" min="0" max="1000" value="0" step="1" data-seek aria-label="Position in song"><span data-dur>0:00</span></div>
        ${window.pjzDevice === 'computer' ? `<p class="live__keys" aria-hidden="true"><span><kbd>Space</kbd> play</span><span><kbd>←</kbd><kbd>→</kbd> songs</span><span><kbd>1</kbd>–<kbd>9</kbd> mute a stem</span>${document.fullscreenEnabled ? '<span><kbd>F</kbd> full screen</span>' : ''}</p>` : ''}
      </div>
      <div class="live__tools">
        <div class="live__dials">
          <div class="live__dial" role="group" aria-label="Key">
            <span class="live__dial-l">Key</span>
            <button type="button" class="live__dbtn" data-key="-1" aria-label="Key down a semitone">${icon('minus')}</button>
            <output class="live__dval" data-key-out></output>
            <button type="button" class="live__dbtn" data-key="1" aria-label="Key up a semitone">${icon('plus')}</button>
          </div>
          <div class="live__dial" role="group" aria-label="Speed">
            <span class="live__dial-l">Speed</span>
            <button type="button" class="live__dbtn" data-speed="-0.01" aria-label="Slower">${icon('minus')}</button>
            <output class="live__dval" data-speed-out></output>
            <button type="button" class="live__dbtn" data-speed="0.01" aria-label="Faster">${icon('plus')}</button>
          </div>
          <button type="button" class="live__reset" data-reset>${icon('reset')} Original key and speed</button>
          <p class="live__note" data-key-note hidden>Key change isn’t supported in this browser. Speed still works.</p>
        </div>
        <div class="live__stems-h"><span>Stems</span><small>${window.pjzDevice === 'computer' ? 'Click or press its number to mute' : 'Tap to mute'}</small></div>
        <ul class="live__stems" data-stems></ul>
      </div>
    </div>
    <button type="button" class="live__next" data-upnext></button>`;
  document.body.append(el);

  const player = new StemPlayer();
  keepAwake(player);
  const ui = (s) => $(s, el);
  const seek = ui('[data-seek]');
  let i = Math.min(Math.max(0, start), list.length - 1);
  let scrubbing = false, saveTimer = 0, ended = false;
  const entry = () => list[i];
  const song = () => bySlug.get(entry().slug);

  // write this song's key, speed and muted stems into the set (debounced; flushed before a song change)
  let cueing = false;
  const commit = () => {
    clearTimeout(saveTimer); saveTimer = 0;
    const e = entry();
    e.semitones = player.semitones; e.tempo = player.tempo;
    e.muted = player.tracks.filter((t) => t.muted).map((t) => t.name);
    if (set.temp) st.setPractice(set.slug, e); else st.saveSet(set);
  };
  const remember = () => { if (cueing) return; clearTimeout(saveTimer); saveTimer = setTimeout(commit, 250); };
  const flush = () => { if (saveTimer) commit(); };

  function drawStems() {
    ui('[data-stems]').innerHTML = player.tracks.map((t, n) => `
      <li><button type="button" class="live__stem${t.muted ? ' is-muted' : ''}${t.error ? ' is-error' : ''}" data-stem="${n}" aria-pressed="${!t.muted}">
        ${window.pjzDevice === 'computer' && n < 9 ? `<kbd class="live__stem-n">${n + 1}</kbd>` : ''}<b>${esc(t.name)}</b><small>${t.error ? 'Couldn’t load' : t.muted ? 'Muted' : 'On'}</small></button></li>`).join('');
  }
  function drawSettings() {
    const s = song();
    ui('[data-key-out]').textContent = player.semitones ? `${player.semitones > 0 ? '+' : ''}${player.semitones}` : '0';
    ui('[data-speed-out]').textContent = `${Math.round(player.tempo * 100)}%`;
    ui('[data-key-fact]').textContent = keyLabel(s, player.semitones);
    ui('[data-speed-fact]').textContent = speedLabel(s, player.tempo);
    ui('[data-reset]').disabled = !player.semitones && Math.round(player.tempo * 100) === 100;
  }
  function drawNext() {
    const nx = list[i + 1] && bySlug.get(list[i + 1].slug);
    const b = ui('[data-upnext]');
    b.hidden = !!set.temp;
    b.disabled = !nx;
    b.classList.toggle('is-cued', ended && !!nx);
    b.innerHTML = nx
      ? `<span class="live__next-l">${ended ? 'Ready? Up next' : 'Up next'}</span><b>${esc(nx.title)}</b><small>${esc(keyLabel(nx, list[i + 1].semitones))}</small>${icon('arrow')}`
      : `<span class="live__next-l">Last song</span><b>End of the set</b>`;
  }
  async function status() {
    const s = song(), box = ui('[data-status]');
    const saved = await st.isSaved(s);
    if (s !== song()) return;
    // only speak up when it matters: offline and this song isn't on the device, so it can't play
    const blocked = !saved && !navigator.onLine;
    box.hidden = !blocked;
    box.classList.toggle('is-warn', blocked);
    box.innerHTML = blocked ? `${icon('cloud')} Not saved for stage. This song needs internet.` : '';
  }

  function cue(n) {
    flush();
    cueing = true;
    player.pause();
    i = Math.min(Math.max(0, n), list.length - 1);
    ended = false;
    const e = entry(), s = song();
    if (!set.temp) history.replaceState(null, '', `#play/${set.id}/${i}`);
    document.title = `${s.title} · ${set.name}`;
    player.load(st.playable(s).map((t) => ({ name: t.name, url: t.url })));
    player.setTempo(e.tempo || 1);
    player.setSemitones(e.semitones || 0);
    player.tracks.forEach((t, n2) => { if ((e.muted || []).includes(t.name)) player.setMuted(n2, true); });
    cueing = false;
    ui('[data-title]').textContent = s.title;
    ui('[data-artist]').textContent = s.artist || '';
    ui('[data-pos]').textContent = set.temp ? s.artist || 'On its own' : `Song ${i + 1} of ${list.length}`;
    ui('[data-next]').disabled = i === list.length - 1;
    seek.value = 0;
    drawStems(); drawSettings(); drawNext(); status();
    if ('mediaSession' in navigator) {
      try { navigator.mediaSession.metadata = new MediaMetadata({ title: s.title, artist: s.artist || '', album: set.name, artwork: s.cover ? [{ src: cover(s, 512), sizes: '512x288' }] : [] }); } catch {}
    }
  }

  // events from the player
  player.addEventListener('state', () => {
    const p = ui('[data-play]');
    p.innerHTML = icon(player.playing ? 'pause' : 'play');
    p.setAttribute('aria-label', player.playing ? 'Pause' : 'Play');
    el.classList.toggle('is-playing', player.playing);
    if (player.playing && ended) { ended = false; drawNext(); }
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = player.playing ? 'playing' : 'paused';
  });
  player.addEventListener('time', () => {
    const d = player.duration;
    ui('[data-dur]').textContent = fmt(d);
    ui('[data-now]').textContent = fmt(player.currentTime);
    if (!scrubbing && d) seek.value = Math.round((player.currentTime / d) * 1000);
  });
  player.addEventListener('tracks', () => {
    player.tracks.forEach((t, n) => {
      const b = el.querySelector(`[data-stem="${n}"]`); if (!b) return;
      b.classList.toggle('is-muted', t.muted); b.classList.toggle('is-error', t.error);
      b.setAttribute('aria-pressed', String(!t.muted));
      b.querySelector('small').textContent = t.error ? 'Couldn’t load' : t.muted ? 'Muted' : 'On';
    });
  });
  player.addEventListener('settings', () => { drawSettings(); remember(); });
  player.addEventListener('engine', () => {
    ui('[data-key-note]').hidden = player.keyShift;
    el.querySelectorAll('[data-key]').forEach((b) => (b.disabled = !player.keyShift));
  });
  // a song ended: stop there and offer the next one; never start it on its own
  player.addEventListener('ended', () => { ended = true; drawNext(); ui('[data-upnext]').focus({ preventScroll: true }); });

  // controls
  const toggle = () => player.toggle();
  const next = () => { if (i < list.length - 1) cue(i + 1); };
  const prev = () => { if (player.currentTime > 4 || i === 0) return player.seek(0); cue(i - 1); }; // like a music player: first back restarts the song
  ui('[data-play]').addEventListener('click', toggle);
  ui('[data-next]').addEventListener('click', next);
  ui('[data-prev]').addEventListener('click', prev);
  ui('[data-upnext]').addEventListener('click', next);
  seek.addEventListener('input', () => { scrubbing = true; ui('[data-now]').textContent = fmt((seek.value / 1000) * player.duration); });
  seek.addEventListener('change', () => { player.seek((seek.value / 1000) * player.duration); scrubbing = false; });
  el.querySelectorAll('[data-key]').forEach((b) => b.addEventListener('click', () => player.setSemitones(player.semitones + Number(b.dataset.key))));
  el.querySelectorAll('[data-speed]').forEach((b) => b.addEventListener('click', () => player.setTempo(Math.round((player.tempo + Number(b.dataset.speed)) * 100) / 100)));
  ui('[data-reset]').addEventListener('click', () => { player.setTempo(1); player.setSemitones(0); });
  ui('[data-stems]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-stem]'); if (!b) return;
    const n = Number(b.dataset.stem);
    player.setMuted(n, !player.tracks[n].muted); remember();
  });

  // Bluetooth page turners and keyboards: Space plays/pauses, arrows or Page Up/Down change songs
  // laptops: hide the browser's tabs and address bar during the set
  const fullscreen = () => {
    if (!document.fullscreenEnabled) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {});
  };
  const fsBtn = ui('[data-fs]');
  const fsState = () => { if (fsBtn) { const on = !!document.fullscreenElement; fsBtn.innerHTML = icon(on ? 'shrink' : 'expand'); fsBtn.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen'); } };
  fsBtn?.addEventListener('click', fullscreen);
  document.addEventListener('fullscreenchange', fsState);

  const onKey = (e) => {
    if (e.target.closest('input[type="text"], textarea, [contenteditable]')) return;
    const onRange = e.target.matches('input[type="range"]');
    if (e.code === 'Space' || e.key === ' ') { e.preventDefault(); if (e.type === 'keydown' && !e.repeat) toggle(); return; }
    if (e.type !== 'keydown') return;
    if (['PageDown', 'MediaTrackNext'].includes(e.key) || (!onRange && e.key === 'ArrowRight') || (!onRange && e.key === 'ArrowDown')) { e.preventDefault(); next(); }
    else if (['PageUp', 'MediaTrackPrevious'].includes(e.key) || (!onRange && e.key === 'ArrowLeft') || (!onRange && e.key === 'ArrowUp')) { e.preventDefault(); prev(); }
    else if (e.key === 'MediaPlayPause') { e.preventDefault(); toggle(); }
    else if (/^[1-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const n = Number(e.key) - 1;
      if (player.tracks[n]) { e.preventDefault(); player.setMuted(n, !player.tracks[n].muted); remember(); }
    } else if ((e.key === 'f' || e.key === 'F') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); fullscreen(); }
  };
  document.addEventListener('keydown', onKey);
  document.addEventListener('keyup', onKey);
  if ('mediaSession' in navigator) {
    const ms = navigator.mediaSession;
    try {
      ms.setActionHandler('play', () => player.play());
      ms.setActionHandler('pause', () => player.pause());
      ms.setActionHandler('nexttrack', next);
      ms.setActionHandler('previoustrack', prev);
    } catch {}
  }
  const clock = () => { ui('[data-clock]').textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
  clock();
  const clockTimer = setInterval(clock, 15000);
  const net = () => status();
  addEventListener('online', net); addEventListener('offline', net);
  addEventListener('pagehide', flush);

  live = {
    set, cue, get i() { return i; },
    close() {
      flush();
      player.load([]); clearInterval(clockTimer);
      document.removeEventListener('fullscreenchange', fsState);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onKey);
      removeEventListener('online', net); removeEventListener('offline', net); removeEventListener('pagehide', flush);
      if ('mediaSession' in navigator) { try { ['play', 'pause', 'nexttrack', 'previoustrack'].forEach((a) => navigator.mediaSession.setActionHandler(a, null)); navigator.mediaSession.metadata = null; } catch {} }
      el.remove(); document.body.classList.remove('is-live');
    },
  };
  cue(i);
}

function closeLive() { if (live) { live.close(); live = null; } }
