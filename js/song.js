/* pjazzstudios: one song's page: details, lineup, reference, stem player */
import { StemPlayer, transposeKey } from './player.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const naira = (n) => '₦' + Number(n).toLocaleString('en-NG');
const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
let PREVIEW = 45;

export const slugify = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function coverUrl(song, w) {
  const m = String(song.cover || '').match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/);
  if (!m) return song.cover || (song.youtubeId ? `https://i.ytimg.com/vi/${song.youtubeId}/hqdefault.jpg` : '');
  const trim = song.trim ? 'c_crop,w_1.0,h_0.88,g_north/' : '';
  return `${m[1]}${trim}c_fill,g_center,ar_16:9,w_${w}/f_auto,q_auto/${m[2]}`;
}
const fmt = (t) => { t = Math.max(0, t || 0); const m = Math.floor(t / 60), s = Math.floor(t % 60); return `${m}:${String(s).padStart(2, '0')}`; };


window.pjzLoad()
  .then(({ stems, bundles, site, settings }) => {
    PREVIEW = Number(settings && settings.preview_seconds) || 45;
    const songs = (stems.songs || []).filter((s) => s && s.title).map((s) => ({ ...s, slug: s.slug || slugify(s.title) }));
    const want = new URLSearchParams(location.search).get('s') || location.pathname.split('/stems/')[1] || '';
    const song = songs.find((s) => s.slug === want);
    if (!song) return notFound(songs);
    render(song, songs, bundles, site, settings);
  })
  .catch(() => notFound([]));

function notFound(songs) {
  $('[data-song-root]').innerHTML = `
    <section class="wrap songpage__missing">
      <h1 class="h2">That song isn’t here yet</h1>
      <p>It may have been renamed or not added yet. Browse the full catalogue instead.</p>
      <a class="btn btn--big" href="/stems">${icon('back')} All stems</a>
    </section>`;
}

function render(song, songs, bundles, site, settings) {
  document.title = `${song.title}${song.artist ? ' · ' + song.artist : ''} stems · pjazzstudios`;
  const sale = bundles.sale && bundles.sale.active && (!bundles.sale.endsAt || new Date() < new Date(bundles.sale.endsAt));
  const price = (id) => { const b = bundles.bundles.find((x) => x.id === id); return b ? (sale && b.salePrice ? b.salePrice : b.price) : 0; };
  const inStandard = song.tier !== 'premium';
  const tracks = (song.tracks || []).filter((t) => t && t.url);
  // compact pills on the artist line: track count first, then key, tempo, time signature
  const nTracks = song.stems || tracks.length;
  const facts = [
    nTracks && `${nTracks} track${nTracks > 1 ? 's' : ''}`,
    song.key && `Key ${song.key}`,
    song.bpm && `${song.bpm} BPM`,
    song.timeSignature && song.timeSignature,
  ].filter(Boolean);
  const lineup = (song.lineup || []).filter(Boolean);
  const wa = site.whatsapp ? `https://wa.me/${String(site.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(`Hi Pjazz, a question about the "${song.title}" stems.`)}` : '';

  $('[data-song-root]').innerHTML = `
    <section class="sp-hero cloth cloth--oniko-sparse">
      <div class="wrap sp-hero__grid">
        <a class="sp-back" href="/stems">${icon('back')} All stems</a>
        <div class="sp-cover"><img src="${esc(coverUrl(song, 960))}" alt="" width="960" height="540"></div>
        <div class="sp-head">
          <h1 class="sp-title">${esc(song.title)}</h1>
          ${song.artist || facts.length ? `<p class="sp-artist">${song.artist ? `<span>${esc(song.artist)}</span>` : ''}${facts.length ? `${song.artist ? '<span class="sp-sep" aria-hidden="true">·</span>' : ''}${facts.map((f) => `<span class="sp-pill">${esc(f)}</span>`).join('')}` : ''}</p>` : ''}
          ${buyBlock(song, price, window.pjzAlonePrice(song, settings))}
        </div>
      </div>
    </section>

    <div class="seam" aria-hidden="true"></div>

    <section class="sp-body">
      <div class="wrap sp-body__grid">
        <div class="sp-ref">
          <h2 class="sp-h">Reference</h2>
          ${referenceBlock(song)}
        </div>
        <div class="sp-info">
          ${lineup.length ? `<h2 class="sp-h">Song lineup</h2><ol class="sp-lineup">${lineup.map((l) => `<li>${esc(l)}</li>`).join('')}</ol>` : ''}
          ${song.notes ? `<h2 class="sp-h">${lineup.length ? 'Notes' : 'About these stems'}</h2><p class="sp-notes">${esc(song.notes)}</p>` : ''}
          ${!lineup.length && !song.notes ? `<h2 class="sp-h">About these stems</h2><p class="sp-notes">Multitrack stems built by Pjazz for playing, rehearsing and arranging this song. Questions about this pack? ${wa ? `<a class="link" href="${esc(wa)}" target="_blank" rel="noopener">Ask on WhatsApp</a>.` : ''}</p>` : ''}
        </div>
      </div>
    </section>

    <section class="sp-player cloth cloth--ladder" aria-labelledby="player-title">
      <div class="wrap">
        <div class="sp-player__top">
          <h2 id="player-title" class="h2">Play the stems</h2>
          <p class="sp-player__lede">${tracks.length
            ? `Change the speed or the key, mute or solo any track. Previews play the first ${PREVIEW} seconds.`
            : 'Stem previews for this song are on the way. Already downloaded the pack? Open the files from your phone and play them here with speed and key control.'}</p>
        </div>
        <div class="deck" data-deck>
          <div class="deck__transport">
            <button class="deck__play" type="button" data-play aria-label="Play" disabled>${icon('play')}</button>
            <div class="deck__time"><span data-now>0:00</span><input type="range" min="0" max="1000" value="0" step="1" data-seek aria-label="Position" disabled><span data-dur>0:00</span></div>
          </div>
          <div class="deck__controls">
            <div class="dial" role="group" aria-labelledby="speed-l">
              <span class="dial__label" id="speed-l">Speed</span>
              <button type="button" class="dial__btn" data-speed="-0.05" aria-label="Slower">${icon('minus')}</button>
              <output class="dial__value" data-speed-out>100%</output>
              <button type="button" class="dial__btn" data-speed="0.05" aria-label="Faster">${icon('plus')}</button>
              <input type="range" class="dial__range" min="50" max="150" step="1" value="100" data-speed-range aria-label="Speed percent">
            </div>
            <div class="dial" role="group" aria-labelledby="key-l">
              <span class="dial__label" id="key-l">Key</span>
              <button type="button" class="dial__btn" data-key="-1" aria-label="Key down a semitone">${icon('minus')}</button>
              <output class="dial__value" data-key-out>Original</output>
              <button type="button" class="dial__btn" data-key="1" aria-label="Key up a semitone">${icon('plus')}</button>
              <p class="dial__note" data-key-note hidden>Key change isn’t supported in this browser. Speed still works.</p>
            </div>
            <button type="button" class="deck__reset" data-reset>${icon('reset')} Reset</button>
          </div>
          <ul class="mixer" data-mixer></ul>
          <p class="deck__preview" data-preview-note hidden>That was the ${PREVIEW}-second preview. <a class="link" href="/?buy=${inStandard ? 'standard' : 'premium'}">Get the full stems</a>.</p>
          <div class="deck__local">
            <label class="btn btn--ghost deck__file">${icon('phone')} Open stems from my phone
              <input type="file" accept="audio/*,.wav,.mp3,.m4a,.aac,.flac,.ogg" multiple data-local hidden>
            </label>
            <p>Pick one or more audio files you’ve downloaded. They play right here on your device and aren’t uploaded anywhere.</p>
          </div>
        </div>
      </div>
    </section>

    ${moreSongs(song, songs)}
  `;

  wireReference();
  const deck = wirePlayer(song, tracks);
  unlockOwned(song, deck);
}

async function isSavedForStage(tracks) {
  if (!('caches' in window)) return false;
  const c = await caches.open('pjz-stage');
  for (const t of tracks) if (!(await c.match(t.url.split('?')[0]))) return false;
  return true;
}

// Keep the screen on while stems play, so the phone doesn't lock mid-song on stage.
function keepAwake(player) {
  if (!('wakeLock' in navigator)) return;
  let lock = null;
  const take = async () => { try { if (!lock && player.playing && document.visibilityState === 'visible') { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => (lock = null)); } } catch {} };
  const drop = () => { if (lock) { lock.release().catch(() => {}); lock = null; } };
  player.addEventListener('state', () => (player.playing ? take() : drop()));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') take(); });
}

// Buyers who own this song (their library link is saved on this device) get the full stems.
async function unlockOwned(song, deck) {
  let token = new URLSearchParams(location.search).get('lib') || '';
  if (!token) { try { token = new URL(localStorage.getItem('pjz-library') || '', location.origin).searchParams.get('t') || ''; } catch {} }
  if (!/^[a-f0-9]{24,64}$/.test(token)) return;
  try {
    const r = await fetch(`/api/library?t=${encodeURIComponent(token)}`, { cache: 'no-store' });
    if (!r.ok) return;
    const lib = await r.json();
    const owned = (lib.songs || []).find((x) => x.slug === song.slug);
    if (!owned) return;
    const full = (owned.tracks || []).filter((t) => t.url);
    const lede = $('.sp-player__lede');
    if (full.length) {
      deck.setTracks(full, true);
      const saved = await isSavedForStage(full);
      lede.innerHTML = saved
        ? `<b>Saved for stage:</b> these stems play from this phone, even without internet. Change the speed or the key, mute or solo any track.`
        : `<b>From your library:</b> the full stems. Change the speed or the key, mute or solo any track. <a class="link" href="/library?t=${esc(token)}">Save for stage</a> to play it without internet.`;
    } else {
      lede.innerHTML = `<b>You own this song.</b> Full stems for the player are being uploaded; download the pack from <a class="link" href="/library?t=${esc(token)}">your library</a> and open the files below meanwhile.`;
    }
    $('.sp-buy').innerHTML = `<a class="btn btn--big" href="/library?t=${esc(token)}">${icon('download')} In your library</a>`;
    $('.sp-buy__note').textContent = 'You own these stems.';
  } catch { /* stay on previews */ }
}

// Bundle buttons for bundle songs, plus "buy it alone" when the song has a single price.
function buyBlock(song, price, alone) {
  const aloneHref = `/custom?add=${encodeURIComponent(`song:${song.id}`)}`;
  if (song.tier === 'custom') {
    return alone != null
      ? `<div class="sp-buy"><a class="btn btn--big" href="${aloneHref}">Buy these stems · ${naira(alone)}</a></div>
         <p class="sp-buy__note">Sold on its own in the Custom Arena. Not part of a bundle.</p>`
      : `<p class="sp-buy__note">Coming soon to the Custom Arena.</p>`;
  }
  const btns = [];
  if (song.tier === 'free') btns.push(`<a class="btn btn--big" href="/?buy=free">Get it free</a>`);
  if (song.tier === 'free' || song.tier === 'standard') btns.push(`<a class="btn ${btns.length ? 'btn--ghost' : 'btn--big'}" href="/?buy=standard">${btns.length ? 'Or' : 'Get it in'} Standard · ${naira(price('standard'))}</a>`);
  btns.push(`<a class="btn ${btns.length ? 'btn--ghost' : 'btn--big'}" href="/?buy=premium">${btns.length ? 'Or' : 'Get it in'} Premium · ${naira(price('premium'))}</a>`);
  const note = song.tier === 'premium' ? 'Included in the Premium bundle.' : song.tier === 'free' ? 'Free with your email, and in every bundle.' : 'Included in the Standard and Premium bundles.';
  return `<div class="sp-buy">${btns.join('')}</div>
    <p class="sp-buy__note">${note}${alone != null ? ` Just this song? <a class="link" href="${aloneHref}">Buy it alone · ${naira(alone)}</a>` : ''}</p>`;
}

function referenceBlock(song) {
  if (song.youtubeId) {
    const start = Number(song.youtubeStart) || 0;
    return `
      <div class="yt" data-yt="${esc(song.youtubeId)}" data-start="${start}">
        <img src="https://i.ytimg.com/vi/${esc(song.youtubeId)}/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">
        <button type="button" class="yt__play" aria-label="Play the reference video of ${esc(song.title)}">${icon('play')}<span>Watch the original</span></button>
      </div>
      <p class="sp-ref__src"><a class="link" href="https://www.youtube.com/watch?v=${esc(song.youtubeId)}${start ? `&t=${start}s` : ''}" target="_blank" rel="noopener">Open on YouTube</a></p>`;
  }
  if (song.referenceAudio) {
    return `<audio class="sp-ref__audio" controls preload="none" src="${esc(song.referenceAudio)}"></audio>`;
  }
  return `<p class="sp-notes">No reference recording is linked for this song yet.</p>`;
}

function wireReference() {
  const box = $('[data-yt]');
  if (!box) return;
  box.addEventListener('click', () => {
    const id = box.dataset.yt, start = Number(box.dataset.start) || 0;
    box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0&playsinline=1${start ? `&start=${start}` : ''}" title="Reference video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    box.classList.add('is-live');
  }, { once: true });
}

function moreSongs(song, songs) {
  const others = songs.filter((s) => s.slug !== song.slug).slice(0, 8);
  if (!others.length) return '';
  return `
    <section class="sp-more">
      <div class="wrap">
        <h2 class="sp-h">More stems</h2>
        <ul class="sp-more__list">
          ${others.map((s) => `<li><a href="/song?s=${esc(s.slug)}"><span class="thumb"><img src="${esc(coverUrl(s, 400))}" alt="" loading="lazy"></span><b>${esc(s.title)}</b><small>${esc(s.artist || '')}</small></a></li>`).join('')}
        </ul>
      </div>
    </section>`;
}

function wirePlayer(song, tracks) {
  const deck = $('[data-deck]');
  const player = new StemPlayer({ previewSeconds: PREVIEW });
  keepAwake(player);
  const playBtn = $('[data-play]', deck), seek = $('[data-seek]', deck);
  const mixer = $('[data-mixer]', deck);
  let local = false, scrubbing = false;

  const setTracks = (list, isLocal) => {
    local = isLocal;
    player.previewSeconds = isLocal ? 0 : PREVIEW;
    player.load(list);
    $('[data-preview-note]', deck).hidden = true;
    playBtn.disabled = seek.disabled = !list.length;
    drawMixer();
  };

  function drawMixer() {
    if (!player.tracks.length) {
      mixer.innerHTML = `<li class="mixer__empty">No tracks loaded yet.</li>`;
      return;
    }
    mixer.innerHTML = player.tracks.map((t, i) => `
      <li class="mtrack${t.error ? ' is-error' : ''}" data-i="${i}">
        <span class="mtrack__name">${esc(t.name)}${t.error ? ' <em>couldn’t load</em>' : ''}</span>
        <button type="button" class="mtrack__btn" data-mute aria-pressed="${t.muted}" aria-label="Mute ${esc(t.name)}">M</button>
        <button type="button" class="mtrack__btn" data-solo aria-pressed="${t.solo}" aria-label="Solo ${esc(t.name)}">S</button>
        <input type="range" min="0" max="100" value="${Math.round(t.volume * 100)}" data-vol aria-label="${esc(t.name)} volume">
      </li>`).join('');
  }
  mixer.addEventListener('click', (e) => {
    const li = e.target.closest('.mtrack'); if (!li) return;
    const i = Number(li.dataset.i), t = player.tracks[i];
    if (e.target.closest('[data-mute]')) player.setMuted(i, !t.muted);
    if (e.target.closest('[data-solo]')) player.setSolo(i, !t.solo);
  });
  mixer.addEventListener('input', (e) => {
    if (!e.target.matches('[data-vol]')) return;
    player.setVolume(Number(e.target.closest('.mtrack').dataset.i), e.target.value / 100);
  });
  player.addEventListener('tracks', () => {
    // keep sliders where they are; only refresh labels and states
    player.tracks.forEach((t, i) => {
      const li = mixer.querySelector(`[data-i="${i}"]`); if (!li) return;
      li.classList.toggle('is-error', t.error);
      li.querySelector('[data-mute]').setAttribute('aria-pressed', t.muted);
      li.querySelector('[data-solo]').setAttribute('aria-pressed', t.solo);
      li.classList.toggle('is-silent', t.muted || (player.tracks.some((x) => x.solo) && !t.solo));
    });
  });

  playBtn.addEventListener('click', () => player.toggle());
  player.addEventListener('state', () => {
    playBtn.innerHTML = icon(player.playing ? 'pause' : 'play');
    playBtn.setAttribute('aria-label', player.playing ? 'Pause' : 'Play');
    deck.classList.toggle('is-playing', player.playing);
  });
  player.addEventListener('time', () => {
    const d = player.duration;
    $('[data-dur]', deck).textContent = fmt(d);
    $('[data-now]', deck).textContent = fmt(player.currentTime);
    if (!scrubbing && d) seek.value = Math.round((player.currentTime / d) * 1000);
  });
  player.addEventListener('preview-end', () => { $('[data-preview-note]', deck).hidden = false; });
  seek.addEventListener('input', () => { scrubbing = true; $('[data-now]', deck).textContent = fmt((seek.value / 1000) * player.duration); });
  seek.addEventListener('change', () => { player.seek((seek.value / 1000) * player.duration); scrubbing = false; });

  const speedOut = $('[data-speed-out]', deck), speedRange = $('[data-speed-range]', deck), keyOut = $('[data-key-out]', deck);
  const showSettings = () => {
    const pct = Math.round(player.tempo * 100);
    speedOut.textContent = `${pct}%`;
    speedRange.value = pct;
    const n = player.semitones;
    const name = song.key ? transposeKey(song.key, n) : '';
    keyOut.textContent = n === 0 ? (song.key ? `${song.key} (original)` : 'Original') : `${n > 0 ? '+' : ''}${n}${name ? ` · ${name}` : ''}`;
  };
  player.addEventListener('settings', showSettings);
  player.addEventListener('engine', () => {
    const off = !player.keyShift;
    $('[data-key-note]', deck).hidden = !off;
    $$('[data-key]', deck).forEach((b) => (b.disabled = off));
  });
  $$('[data-speed]', deck).forEach((b) => b.addEventListener('click', () => player.setTempo(Math.round((player.tempo + Number(b.dataset.speed)) * 100) / 100)));
  speedRange.addEventListener('input', () => player.setTempo(speedRange.value / 100));
  $$('[data-key]', deck).forEach((b) => b.addEventListener('click', () => player.setSemitones(player.semitones + Number(b.dataset.key))));
  $('[data-reset]', deck).addEventListener('click', () => { player.setTempo(1); player.setSemitones(0); });
  showSettings();

  $('[data-local]', deck).addEventListener('change', (e) => {
    const files = [...e.target.files].filter((f) => f.type.startsWith('audio/') || /\.(wav|mp3|m4a|aac|flac|ogg)$/i.test(f.name));
    if (!files.length) return;
    files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    setTracks(files.map((f) => ({ name: f.name.replace(/\.[^.]+$/, ''), url: URL.createObjectURL(f) })), true);
    $('.sp-player__lede').textContent = `Playing ${files.length} file${files.length > 1 ? 's' : ''} from your device. Change the speed or the key, mute or solo any track.`;
  });

  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || e.target.closest('input, textarea, button, a, select, [contenteditable]') || !player.tracks.length) return;
    e.preventDefault(); player.toggle();
  });

  setTracks(tracks.map((t) => ({ name: t.name, url: t.url })), false);
  return { setTracks };
}
