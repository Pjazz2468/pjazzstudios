/* pjazzstudios: catalogue, playlist strip, stem lanes, checkout */
(() => {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const naira = (n) => window.pjzMoney(n); // visitor's currency (js/data.js)
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const slugify = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const songUrl = (s) => `/song?s=${encodeURIComponent(s.slug || slugify(s.title))}`;

  const state = { bundles: null, songs: [], loops: [], site: {}, saleLive: false };

  /* ---------- data ---------- */
  const load = (p) => fetch(p, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(p); return r.json(); });

  window.pjzLoad()
    .then(({ bundles, stems, loops, site }) => {
      state.bundles = bundles;
      state.loops = (loops || []).filter((l) => l && l.title);
      // arena-only songs (tier 'custom') are listed too when they have a price
      // the play button on each song uses its first preview track (most songs are one full-mix file)
      state.songs = (stems.songs || []).filter((s) => s && s.title && (s.tier !== 'custom' || Number.isInteger(s.price)))
        .map((s) => ({ ...s, preview: s.preview || ((s.tracks || []).find((t) => t && t.url) || {}).url || '' }));
      state.site = site;
      const sale = bundles.sale;
      state.saleLive = !!(sale && sale.active && (!sale.endsAt || new Date() < new Date(sale.endsAt)));
      renderPrices();
      renderPanels();
      renderStrip();
      renderLanes();
      renderTiles();
      wireContact();
      renderQuotes();
      openFromUrl();
    })
    .catch(() => {
      $$('[data-sale-only]').forEach((el) => (el.hidden = false));
    });

  const bundle = (id) => state.bundles.bundles.find((b) => b.id === id);
  const nowPrice = (b) => (state.saleLive && Number.isFinite(b.salePrice) ? b.salePrice : b.price);
  const onSale = (b) => state.saleLive && Number.isFinite(b.salePrice) && b.salePrice < b.price;

  /* ---------- prices + sale ---------- */
  function renderPrices() {
    // the starter pack's link on the landing page follows its Free / paid switch
    const starter = bundle('free');
    $$('[data-free-cta]').forEach((el) => (el.textContent = starter && starter.price > 0 ? 'Get the almost free pack' : 'Get the free pack'));
    $$('[data-price]').forEach((el) => {
      const [id, kind] = el.dataset.price.split(':');
      const b = bundle(id);
      if (!b) return;
      if (kind === 'was') { el.textContent = onSale(b) ? naira(b.price) : ''; el.hidden = !onSale(b); }
      else el.textContent = naira(nowPrice(b));
    });
    const paid = state.bundles.bundles.filter(onSale);
    $$('[data-sale-only]').forEach((el) => { if (el.matches('.stamp')) el.hidden = !paid.length; });
    if (paid.length) {
      const pct = Math.floor(Math.max(...paid.map((b) => (1 - b.salePrice / b.price) * 100)));
      $$('[data-stamp-pct]').forEach((el) => (el.textContent = pct + '%'));
      const word = (state.bundles.sale.name || 'Sale').toUpperCase();
      $$('[data-stamp-text]').forEach((el) => (el.textContent = `${word} · ${word} · `));
      const ends = state.bundles.sale.endsAt ? ` until ${new Date(state.bundles.sale.endsAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'long' })}` : '';
      $('[data-sale-line]').innerHTML = `<b>${esc(state.bundles.sale.name)}</b> prices are on${esc(ends)}. Regular prices are shown crossed out so you can see exactly what you save.`;
    } else {
      $('[data-sale-line]').textContent = 'One payment, instant download.';
    }
  }

  function priceBlock(b) {
    if (b.price === 0) return `<div class="price"><span class="price__now">Free</span></div>`;
    const sale = onSale(b);
    return `<div class="price">
      ${sale ? `<span class="price__was"><span class="sr-only">Regular price </span>${naira(b.price)}</span>` : ''}
      <span class="price__now">${sale ? '<span class="sr-only">Now </span>' : ''}${naira(nowPrice(b))}</span>
      ${sale ? `<span class="price__save">You save ${naira(b.price - b.salePrice)}</span>` : ''}
    </div>`;
  }

  function renderPanels() {
    const host = $('[data-panels]');
    host.innerHTML = state.bundles.bundles.map((b) => `
      <article class="panel panel--${esc(b.id)}" aria-labelledby="p-${esc(b.id)}">
        <h3 class="panel__name" id="p-${esc(b.id)}">${esc(b.name)}</h3>
        <p class="panel__summary">${esc(b.summary)}</p>
        ${priceBlock(b)}
        <ul class="includes">${(b.includes || []).map((i) => `<li>${icon('stitch')}<span>${esc(i)}</span></li>`).join('')}</ul>
        <button class="btn btn--big ${b.id === 'free' ? 'btn--ghost' : ''}" type="button" data-buy="${esc(b.id)}">
          ${b.price === 0 ? 'Get it free' : `Pay ${naira(nowPrice(b))}`}
        </button>
      </article>`).join('');
  }

  /* ---------- thumbnails ---------- */
  const SW_BG = ['#29388f', '#1d2768', '#34479f', '#22307a', '#2f3f96'];
  function swatch(song) {
    const h = hash(song.title + song.artist);
    const long = song.title.split(/\s+/).some((w) => w.length > 10) ? ' data-long' : '';
    return `<div class="swatch"${long} data-motif="${h % 4}" style="--sw-bg:${SW_BG[h % SW_BG.length]}" aria-hidden="true">${esc(song.title)}</div>`;
  }
  // Cloudinary covers are resized and cropped on delivery; `trim` cuts the bottom-right corner
  // where YouTube screenshots carry a duration or "Mix" badge (bottom strip only).
  function coverUrl(song, w) {
    const m = String(song.cover).match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/);
    if (!m) return song.cover;
    const trim = song.trim ? 'c_crop,w_1.0,h_0.88,g_north/' : '';
    return `${m[1]}${trim}c_fill,g_center,ar_16:9,w_${w}/f_auto,q_auto/${m[2]}`;
  }
  function thumb(song, size = 'mqdefault') {
    const big = size === 'hqdefault';
    let img = '';
    if (song.cover) {
      const w = big ? 480 : 320;
      img = `<img src="${esc(coverUrl(song, w))}" srcset="${esc(coverUrl(song, w))} 1x, ${esc(coverUrl(song, w * 2))} 2x" alt="" loading="lazy" decoding="async" data-thumb>`;
    } else if (song.youtubeId) {
      img = `<img src="https://i.ytimg.com/vi/${encodeURIComponent(song.youtubeId)}/${size}.jpg" alt="" loading="lazy" decoding="async" data-thumb>`;
    }
    return `<div class="thumb">${img || swatch(song)}</div>`;
  }
  // When a YouTube thumbnail fails, fall back to the dyed swatch.
  document.addEventListener('error', (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement) || !img.hasAttribute('data-thumb')) return;
    const host = img.closest('[data-song]');
    const song = host && state.songs[Number(host.dataset.song)];
    if (song) img.outerHTML = swatch(song);
  }, true);

  const metaLine = (s) => [s.key && `Key ${s.key}`, s.bpm && `${s.bpm} BPM`, s.stems && `${s.stems} stem${s.stems === 1 ? '' : 's'}`].filter(Boolean).join(' · ');
  // Tier tags and filters only matter once the catalogue mixes Standard and Premium songs.
  const mixedTiers = () => new Set(state.songs.filter((s) => s.tier !== 'custom').map((s) => s.tier === 'premium' ? 'premium' : 'standard')).size > 1;
  const tierTag = (s) => s.tier === 'custom' ? '<span class="tier tier--arena">Arena only</span>' : !mixedTiers() ? '' : `<span class="tier tier--${s.tier === 'premium' ? 'premium' : 'standard'}">${s.tier === 'premium' ? 'Premium' : 'Standard'}</span>`;
  const playBtn = (s, i) => (s.preview ? `<button class="play" type="button" aria-pressed="false" data-preview="${esc(s.preview)}" data-label="${esc(s.title)} · ${esc(s.artist)}" aria-label="Play preview of ${esc(s.title)}">${icon('play')}</button>` : '');

  /* ---------- hero playlist strip ---------- */
  function renderStrip() {
    const track = $('[data-strip-track]');
    const frame = $('.strip__frame');
    if (!track || !state.songs.length) return;
    let list = state.songs.map((s, i) => ({ s, i }));
    while (list.length < 8) list = list.concat(list);
    const rowHtml = ({ s, i }) => `
      <li class="row" data-song="${i}">
        ${thumb(s)}
        <div class="row__text">
          <div class="row__title">${esc(s.title)}</div>
          <div class="row__artist">${esc(s.artist)}</div>
          <div class="row__meta"><span class="row__eq" aria-hidden="true"><i></i><i></i><i></i></span>${tierTag(s)}${metaLine(s) ? `<span>${esc(metaLine(s))}</span>` : ''}</div>
        </div>
        ${playBtn(s, i)}
      </li>`;
    const once = list.map(rowHtml).join('');
    track.innerHTML = once + once + once;
    // only the middle copy is exposed to assistive tech
    const rows = $$('.row', track);
    rows.forEach((r, k) => { if (k < list.length || k >= list.length * 2) { r.setAttribute('aria-hidden', 'true'); $$('button', r).forEach((b) => (b.tabIndex = -1)); } });

    const mq = matchMedia('(max-width: 900px)');
    let axis, setSize = 0, frameSize, centers, offset = 0, vel = 0, nudge = 0, last = performance.now(), running = true, dragging = false, moved = 0;
    const auto = reduced ? 0 : -24;

    // Loop length = distance from a row to its copy one set later (gaps included), so the wrap is seamless.
    let measuredW = 0;
    function measure() {
      const newAxis = mq.matches ? 'x' : 'y';
      const pos = (r) => (newAxis === 'y' ? r.offsetTop : r.offsetLeft);
      const next = pos(rows[list.length]) - pos(rows[0]);
      // keep the strip where it is (same phase in the loop) instead of jumping back to the start
      const phase = setSize && newAxis === axis ? (((-offset - setSize) % setSize) + setSize) % setSize / setSize : 0;
      axis = newAxis; setSize = next;
      frameSize = axis === 'y' ? frame.clientHeight : frame.clientWidth;
      centers = rows.map((r) => (axis === 'y' ? r.offsetTop + r.offsetHeight / 2 : r.offsetLeft + r.offsetWidth / 2));
      offset = -setSize - phase * setSize;
      measuredW = innerWidth;
    }
    measure();
    // Phones fire resize when the address bar hides or shows; only a width change needs a new measure.
    let rT; addEventListener('resize', () => { clearTimeout(rT); rT = setTimeout(() => { if (innerWidth !== measuredW) measure(); else frameSize = axis === 'y' ? frame.clientHeight : frame.clientWidth; }, 120); });
    mq.addEventListener('change', measure);

    let liveIdx = -1;
    function frameStep(now) {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!dragging) {
        offset += (auto + vel) * dt;
        vel *= Math.pow(0.06, dt);
        if (Math.abs(vel) < 1) vel = 0;
        // ease page-scroll nudges in over a few frames, so wheel steps and phone flicks glide instead of jump
        const take = nudge * (1 - Math.exp(-dt * 7));
        offset -= take; nudge -= take;
      }
      if (offset > -setSize * 0.5) offset -= setSize;
      if (offset < -setSize * 2.5) offset += setSize;
      track.style.transform = axis === 'y' ? `translate3d(0, ${offset.toFixed(2)}px, 0)` : `translate3d(${offset.toFixed(2)}px, 0, 0)`;
      // the row nearest the middle is "now playing"
      const mid = frameSize / 2 - offset;
      let best = 0, bd = Infinity;
      for (let k = 0; k < centers.length; k++) { const d = Math.abs(centers[k] - mid); if (d < bd) { bd = d; best = k; } }
      if (best !== liveIdx) { rows[liveIdx]?.classList.remove('is-live'); rows[best].classList.add('is-live'); liveIdx = best; }
      if (running) requestAnimationFrame(frameStep);
    }
    requestAnimationFrame(frameStep);

    new IntersectionObserver(([e]) => {
      const was = running; running = e.isIntersecting && !document.hidden;
      if (running && !was) { last = performance.now(); requestAnimationFrame(frameStep); }
    }).observe(frame);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !running) { running = true; last = performance.now(); requestAnimationFrame(frameStep); } });

    // wheel over the playlist scrubs it
    frame.addEventListener('wheel', (e) => {
      if (axis !== 'y') return;
      e.preventDefault();
      vel = Math.max(-2600, Math.min(2600, vel - e.deltaY * 9));
    }, { passive: false });

    // page scroll nudges it (down the page moves it along; on phones the strip runs sideways)
    let lastY = scrollY;
    addEventListener('scroll', () => { const d = scrollY - lastY; lastY = scrollY; if (!reduced && running) nudge += Math.max(-120, Math.min(120, d)) * 0.35; }, { passive: true });

    // drag / swipe
    let p0 = 0, pPrev = 0, tPrev = 0;
    frame.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      dragging = true; moved = 0; vel = 0;
      p0 = pPrev = axis === 'y' ? e.clientY : e.clientX; tPrev = performance.now();
      frame.setPointerCapture(e.pointerId); frame.classList.add('is-dragging');
    });
    frame.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const p = axis === 'y' ? e.clientY : e.clientX;
      const now = performance.now();
      offset += p - pPrev; moved = Math.max(moved, Math.abs(p - p0));
      vel = ((p - pPrev) / Math.max(1, now - tPrev)) * 1000 - auto;
      pPrev = p; tPrev = now;
    });
    const end = () => { dragging = false; frame.classList.remove('is-dragging'); vel = Math.max(-2600, Math.min(2600, vel)); };
    frame.addEventListener('pointerup', end);
    frame.addEventListener('pointercancel', end);

    // tap a row: open that song's page
    frame.addEventListener('click', (e) => {
      if (moved > 6) { e.preventDefault(); e.stopPropagation(); return; }
      if (e.target.closest('.play')) return;
      const row = e.target.closest('.row');
      if (!row) return;
      location.href = songUrl(state.songs[Number(row.dataset.song)]);
    }, true);
  }

  /* ---------- stem lanes ---------- */
  const LANES = [
    ['Keys', 'keys'], ['Bass', 'bass'], ['Drums', 'drums'], ['Percussion', 'perc'], ['Pads', 'pad'],
    ['Guitar', 'gtr'], ['BG vocals', 'vox'], ['Guide', 'guide'], ['Click', 'click'],
  ];
  function wave(kind, seed) {
    let x = seed || 1;
    const rnd = () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296);
    const N = 120, bars = [];
    for (let i = 0; i < N; i++) {
      const t = i / N;
      const swell = 0.55 + 0.45 * Math.sin(t * Math.PI * 1.15 + 0.2);
      let a;
      switch (kind) {
        case 'drums': a = (i % 4 === 0 ? 0.95 : i % 2 === 0 ? 0.55 : 0.25) * (0.75 + rnd() * 0.25); break;
        case 'perc': a = (i % 3 === 1 ? 0.6 : 0.2) * (0.6 + rnd() * 0.4); break;
        case 'pad': a = 0.35 + 0.35 * swell + rnd() * 0.05; break;
        case 'click': a = i % 4 === 0 ? 0.7 : 0.06; break;
        case 'guide': a = (t > 0.08 && t < 0.2) || (t > 0.48 && t < 0.56) || (t > 0.82 && t < 0.9) ? 0.5 + rnd() * 0.3 : 0.04; break;
        case 'vox': a = t > 0.3 ? (0.25 + rnd() * 0.55) * swell : 0.04; break;
        case 'bass': a = (0.45 + rnd() * 0.35) * (i % 2 ? 0.8 : 1); break;
        case 'gtr': a = (0.2 + rnd() * 0.5) * (t > 0.15 ? 1 : 0.2); break;
        default: a = (0.25 + rnd() * 0.6) * swell;
      }
      a = Math.max(0.04, Math.min(1, a));
      const h = a * 34;
      bars.push(`<rect x="${i * 2.5}" y="${(19 - h / 2).toFixed(1)}" width="1.6" height="${h.toFixed(1)}" rx=".8"/>`);
    }
    return `<svg class="lane__wave" viewBox="0 0 300 38" preserveAspectRatio="none" aria-hidden="true" fill="currentColor">${bars.join('')}</svg>`;
  }
  function renderLanes() {
    const host = $('[data-lanes-list]');
    const song = state.songs[0];
    if (song) {
      $('[data-anatomy-song]').innerHTML = `<span data-song="0" style="display:contents">${thumb(song)}</span><span style="min-width:0"><b>${esc(song.title)}</b><small>${esc(song.artist)}</small></span>`;
    }
    host.innerHTML = LANES.map(([label, kind], i) => `
      <li class="lane">
        <button class="lane__btn" type="button" aria-pressed="false"><span>${label}</span><span>SOLO</span></button>
        ${wave(kind, 7 + i * 131)}
      </li>`).join('');
    const box = $('[data-lanes]');
    host.addEventListener('click', (e) => {
      const btn = e.target.closest('.lane__btn');
      if (!btn) return;
      const on = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', String(on));
      btn.closest('.lane').classList.toggle('is-solo', on);
      box.classList.toggle('has-solo', !!$('.lane.is-solo', box));
    });
    const head = $('.lanes__playhead', box);
    const setW = () => {
      const w = $('.lane__wave', box); if (!w) return;
      box.style.setProperty('--lane-w', w.getBoundingClientRect().width + 'px');
      head.style.top = host.offsetTop + 'px';
      head.style.left = w.getBoundingClientRect().left - box.getBoundingClientRect().left + 'px';
    };
    setW(); addEventListener('resize', setW);
  }

  /* ---------- catalogue ---------- */
  // The homepage shows only the first two rows; the full catalogue lives on /stems.
  function renderTiles() {
    const host = $('[data-tiles]');
    host.innerHTML = state.songs.map((s, i) => `
      <li class="tile" data-song="${i}" data-tier="${esc(s.tier)}" data-q="${esc((s.title + ' ' + s.artist).toLowerCase())}">
        <div style="position:relative">${thumb(s, 'hqdefault')}${tierTag(s)}${playBtn(s, i)}</div>
        <div class="tile__body">
          <h3 class="tile__title"><a class="tile__link" href="${songUrl(s)}">${esc(s.title)}</a></h3>
          <p class="tile__artist">${esc(s.artist)}</p>
          ${metaLine(s) ? `<p class="tile__meta">${esc(metaLine(s))}</p>` : ''}
        </div>
      </li>`).join('');
    const total = state.songs.length;
    $('[data-count]').textContent = `${total} songs and counting`;
    limitRows();
  }
  function limitRows() {
    const grid = $('[data-tiles]');
    const tiles = [...grid.querySelectorAll('.tile')];
    tiles.forEach((t) => t.classList.remove('is-hidden'));
    const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
    tiles.forEach((t, i) => t.classList.toggle('is-hidden', i >= cols * 2));
    $('.catalogue__foot .btn').hidden = tiles.length <= cols * 2;
  }
  let rowsT;
  addEventListener('resize', () => { clearTimeout(rowsT); rowsT = setTimeout(() => { if (document.querySelector('.tile')) limitRows(); }, 150); });

  /* ---------- previews ---------- */
  const audio = new Audio();
  audio.preload = 'none';
  const player = $('[data-player]');
  let currentBtn = null;
  function stopAudio() {
    audio.pause();
    $$('.play[aria-pressed="true"]').forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.innerHTML = icon('play'); });
    currentBtn = null; player.hidden = true;
  }
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.play[data-preview]');
    if (!btn) return;
    if (currentBtn && currentBtn.dataset.preview === btn.dataset.preview && !audio.paused) return stopAudio();
    stopAudio();
    audio.src = btn.dataset.preview;
    audio.play().then(() => {
      $$(`.play[data-preview="${CSS.escape(btn.dataset.preview)}"]`).forEach((b) => { b.setAttribute('aria-pressed', 'true'); b.innerHTML = icon('pause'); });
      currentBtn = btn;
      $('[data-player-label]').textContent = 'Preview · ' + btn.dataset.label;
      player.hidden = false;
    }).catch(() => stopAudio());
  });
  audio.addEventListener('ended', stopAudio);
  $('[data-player-stop]').addEventListener('click', stopAudio);

  /* ---------- what buyers say (real quotes added in admin; hidden while there are none) ---------- */
  function renderQuotes() {
    const box = $('[data-quotes]'); if (!box || !window.pjzRest) return;
    window.pjzRest('testimonials?select=name,role,quote,rating&published=is.true&order=sort,created_at').then((rows) => {
      if (!rows || !rows.length) return;
      $('[data-quotes-row]').innerHTML = rows.map((q) => `
        <figure class="quote">
          ${q.rating ? `<span class="quote__stars" aria-label="${q.rating} out of 5">${'★'.repeat(q.rating)}${'☆'.repeat(5 - q.rating)}</span>` : ''}
          <blockquote>“${esc(q.quote)}”</blockquote>
          <figcaption><span class="quote__av" aria-hidden="true">${esc((q.name || '?').trim()[0].toUpperCase())}</span><span><b>${esc(q.name)}</b>${q.role ? `<small>${esc(q.role)}</small>` : ''}</span></figcaption>
        </figure>`).join('');
      box.hidden = false;
    }).catch(() => {});
  }

  /* ---------- contact ---------- */
  // Channels left empty in data/site.json are hidden, never shown as dead links.
  function wireContact() {
    const clean = (v) => String(v || '').trim();
    const whatsapp = clean(state.site.whatsapp).replace(/\D/g, ''), email = clean(state.site.email), tiktok = clean(state.site.tiktok).replace(/^@/, '');
    const wa = whatsapp ? `https://wa.me/${whatsapp}?text=${encodeURIComponent('Hi Pjazz, I have a question about the stem bundles.')}` : '';
    // inline "message us" links fall back to email, then to plain text
    $$('[data-wa-link]').forEach((a) => {
      if (a.closest('.contact')) { a.closest('li').hidden = !wa; if (wa) { a.href = wa; a.target = '_blank'; a.rel = 'noopener'; } return; }
      if (wa) { a.href = wa; a.target = '_blank'; a.rel = 'noopener'; }
      else if (email) { a.href = `mailto:${email}`; a.textContent = 'email'; }
      else a.replaceWith(document.createTextNode('us'));
    });
    $$('[data-mail-link]').forEach((a) => { a.closest('li').hidden = !email; if (email) a.href = `mailto:${email}`; });
    $$('[data-mail-text]').forEach((s) => (s.textContent = email || 'Email'));
    $$('[data-tiktok-link]').forEach((a) => { a.closest('li').hidden = !tiktok; if (tiktok) a.href = `https://www.tiktok.com/@${tiktok}`; });
    $$('[data-tiktok-text]').forEach((s) => (s.textContent = '@' + tiktok));
    const list = $('.contact'); if (list) list.hidden = !wa && !email && !tiktok;
    $$('[data-ask-wa]').forEach((a) => { a.hidden = !whatsapp; if (whatsapp) a.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent('Hi Pjazz, I have a question before I buy a bundle.')}`; });
  }


  /* ---------- what's inside a bundle (in the checkout sheet) ---------- */
  // which song tiers each bundle carries (same rule as the server's lib/store.js)
  const BUNDLE_TIERS = { free: ['free'], standard: ['free', 'standard'], premium: ['free', 'standard', 'premium'] };
  const STRIP_MAX = 12;
  let inside = [], bpOpen = false;

  function contents(id) {
    const tiers = BUNDLE_TIERS[id] || [];
    const songs = state.songs.filter((x) => tiers.includes(x.tier)).map((x) => ({ ...x, kind: 'song' }));
    const loops = state.loops.filter((x) => tiers.includes(x.tier)).map((x) => ({ ...x, kind: 'loop' }));
    return [...songs, ...loops];
  }
  const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
  const packLoops = (x) => (x.loops || []).length;
  // a pack with no loops on the site yet is a Drive download
  const subOf = (x) => x.kind === 'loop' ? (packLoops(x) ? `Loop pack · ${plural(packLoops(x), 'loop')}` : 'Loop pack · Drive download') : (x.artist || '');
  const hasPreview = (x) => (x.tracks || []).some((t) => t && t.url);
  function art(x, w) {
    if (x.cover) return `<img src="${esc(coverUrl(x, w))}" srcset="${esc(coverUrl(x, w))} 1x, ${esc(coverUrl(x, w * 2))} 2x" alt="" loading="lazy" decoding="async">`;
    if (x.youtubeId) return `<img src="https://i.ytimg.com/vi/${encodeURIComponent(x.youtubeId)}/mqdefault.jpg" alt="" loading="lazy" decoding="async">`;
    return swatch(x);
  }

  function renderInside(id) {
    const box = $('[data-bp]');
    bpStop(); bpOpen = false;
    inside = contents(id);
    if (!inside.length) { box.hidden = true; box.innerHTML = ''; return; }
    const songs = inside.filter((x) => x.kind === 'song').length, loops = inside.length - songs;
    const only = id === 'premium' ? inside.filter((x) => x.tier === 'premium').length : 0;
    // the next bundle up: Free pack -> Standard, Standard -> Premium
    const next = { free: 'standard', standard: 'premium' }[id];
    const more = next && bundle(next) ? contents(next).length - inside.length : 0;
    const moreWord = (n) => { const c = contents(next); const ls = c.filter((x) => x.kind === 'loop').length - inside.filter((x) => x.kind === 'loop').length; const ss = n - ls; return [ss > 0 && plural(ss, 'more song'), ls > 0 && plural(ls, 'more loop')].filter(Boolean).join(' and '); };
    const strip = inside.map((x, i) => [x, i]).sort((a, b) => (id === 'premium' ? (b[0].tier === 'premium') - (a[0].tier === 'premium') : 0)).slice(0, STRIP_MAX);
    box.innerHTML = `
      <div class="bp__head">
        <h3 class="bp__title">What’s inside</h3>
        <p class="bp__count">${[songs && plural(songs, 'song'), loops && (() => { const n = inside.filter((x) => x.kind === 'loop').reduce((t, x) => t + packLoops(x), 0); return n ? `${plural(loops, 'loop pack')} (${plural(n, 'loop')})` : plural(loops, 'loop pack'); })()].filter(Boolean).join(' · ')}</p>
      </div>
      ${only ? `<p class="bp__note">${icon('stitch')} ${plural(only, 'song')} you only get in Premium</p>` : ''}
      <ul class="bp__strip" aria-label="Songs and loops in this bundle">${strip.map(([x, i]) => `
        <li>${card(x, i, id)}</li>`).join('')}
        ${inside.length > STRIP_MAX ? `<li><button type="button" class="bp-more" data-bp-all>+${inside.length - STRIP_MAX}<small>more</small></button></li>` : ''}
      </ul>
      <p class="bp__hint">${inside.some(hasPreview) ? 'Tap a cover to hear a preview.' : ''}</p>
      <button type="button" class="bp__all" data-bp-all aria-expanded="false">See everything (${inside.length}) ${icon('arrow')}</button>
      <div class="bp__list" data-bp-list hidden></div>
      ${more > 0 ? `<p class="bp__up">${next === 'premium' ? 'Premium' : 'Standard'} adds ${moreWord(more)}${bundle(next) && nowPrice(bundle(next)) ? ` for ${naira(nowPrice(bundle(next)))}` : ''}. <button type="button" class="link" data-buy="${next}">See ${next === 'premium' ? 'Premium' : 'Standard'}</button></p>` : ''}`;
    box.hidden = false;
  }

  function card(x, i, id) {
    const tag = id === 'premium' && x.tier === 'premium' ? '<em class="bp-card__tag">Premium only</em>' : x.kind === 'loop' ? '<em class="bp-card__tag">Loop pack</em>' : '';
    const inner = `<span class="bp-card__art">${art(x, 320)}${tag}${hasPreview(x) ? `<span class="bp-card__btn">${icon('play')}</span><i class="bp-card__bar"></i>` : ''}</span>
      <b>${esc(x.title)}</b><small>${esc(subOf(x))}</small>`;
    return hasPreview(x)
      ? `<button type="button" class="bp-card" data-bp-play="${i}" aria-label="Play preview of ${esc(x.title)}">${inner}</button>`
      : `<div class="bp-card">${inner}</div>`;
  }

  function renderList(q = '') {
    const list = $('[data-bp-list]');
    const want = q.trim().toLowerCase();
    const id = tier;
    const rows = (kind) => inside.map((x, i) => [x, i]).filter(([x]) => x.kind === kind && (!want || `${x.title} ${x.artist || ''} ${(x.loops || []).map((l) => l.name).join(' ')}`.toLowerCase().includes(want)));
    const group = (kind, label) => {
      const r = rows(kind);
      return r.length ? `<h4 class="bp__group">${label} <span>${r.length}</span></h4><ul class="bp__rows">${r.map(([x, i]) => `
        <li class="bp-row">
          <span class="bp-row__art">${art(x, 160)}</span>
          <span class="bp-row__t"><b>${esc(x.title)}</b><small>${esc(subOf(x))}${id === 'premium' && x.tier === 'premium' ? ' · <em>Premium only</em>' : ''}</small></span>
          ${hasPreview(x) ? `<button type="button" class="bp-row__play" data-bp-play="${i}" aria-label="Play preview of ${esc(x.title)}">${icon('play')}</button>` : ''}
        </li>`).join('')}</ul>` : '';
    };
    const body = group('song', 'Songs') + group('loop', 'Loop packs');
    list.querySelector('[data-bp-rows]').innerHTML = body || `<p class="bp__none">Nothing matches “${esc(q)}”.</p>`;
    bpPaint(true);
  }

  $('[data-bp]').addEventListener('click', (e) => {
    const all = e.target.closest('[data-bp-all]');
    if (all) {
      const list = $('[data-bp-list]'), btn = $('.bp__all');
      bpOpen = !bpOpen || all.classList.contains('bp-more');
      list.hidden = !bpOpen;
      btn.setAttribute('aria-expanded', String(bpOpen));
      btn.innerHTML = bpOpen ? `Show less ${icon('arrow')}` : `See everything (${inside.length}) ${icon('arrow')}`;
      if (bpOpen) {
        list.innerHTML = `${inside.length > 8 ? `<label class="bp__search">${icon('search')}<span class="sr-only">Search this bundle</span><input type="search" placeholder="Search this bundle" data-bp-q autocomplete="off"></label>` : ''}<div data-bp-rows></div>`;
        renderList();
        if (all.classList.contains('bp-more')) list.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
      }
      return;
    }
    const play = e.target.closest('[data-bp-play]');
    if (play) bpToggle(Number(play.dataset.bpPlay));
  });
  $('[data-bp]').addEventListener('input', (e) => { if (e.target.matches('[data-bp-q]')) renderList(e.target.value); });

  /* preview player: a song's preview tracks start together, so the whole arrangement is heard; a loop pack plays its first loop */
  let bpAudio = [], bpIdx = -1, bpRaf = 0;
  function bpStop() {
    bpAudio.forEach((a) => { a.pause(); a.removeAttribute('src'); a.load(); });
    bpAudio = []; bpIdx = -1;
    cancelAnimationFrame(bpRaf);
    bpPaint(true);
  }
  function bpToggle(i) {
    if (bpIdx === i) return bpStop();
    bpStop(); stopAudio();
    const x = inside[i];
    // a song's stems play together; a loop pack plays its first loop (its loops are different grooves)
    const urls = (x.tracks || []).map((t) => t && t.url).filter(Boolean).slice(0, x.kind === 'loop' ? 1 : undefined);
    if (!urls.length) return;
    bpIdx = i;
    bpAudio = urls.map((u) => { const a = new Audio(); a.preload = 'auto'; a.src = u; a.loop = x.kind === 'loop'; return a; });
    bpPaint(true, 'is-loading');
    const lead = bpAudio[0];
    lead.addEventListener('ended', () => { if (bpIdx === i) bpStop(); });
    Promise.all(bpAudio.map((a) => (a.readyState >= 3 ? 1 : new Promise((ok, no) => { a.addEventListener('canplay', ok, { once: true }); a.addEventListener('error', no, { once: true }); }))))
      .then(() => { if (bpIdx !== i) return; return Promise.all(bpAudio.map((a) => a.play())); })
      .then(() => { if (bpIdx !== i) return; bpPaint(true, 'is-playing'); tick(); })
      .catch(() => { if (bpIdx === i) bpStop(); });
    function tick() {
      if (bpIdx !== i) return;
      const t = lead.duration ? lead.currentTime / lead.duration : 0;
      $$(`[data-bp-play="${i}"] .bp-card__bar`).forEach((b) => (b.style.transform = `scaleX(${t})`));
      bpRaf = requestAnimationFrame(tick);
    }
  }
  function bpPaint(all, cls) {
    $$('[data-bp-play]').forEach((b) => {
      const on = Number(b.dataset.bpPlay) === bpIdx;
      b.classList.toggle('is-loading', on && cls === 'is-loading');
      b.classList.toggle('is-playing', on && cls === 'is-playing');
      b.setAttribute('aria-pressed', String(on && !!cls));
      const use = b.querySelector('use'); if (use) use.setAttribute('href', `#i-${on && cls ? 'pause' : 'play'}`);
      const bar = b.querySelector('.bp-card__bar'); if (bar && !on) bar.style.transform = 'scaleX(0)';
    });
  }

  /* ---------- checkout sheet ---------- */
  const sheet = $('[data-sheet]');
  const form = $('[data-sheet-form]');
  const emailIn = $('#f-email');
  const errEmail = $('[data-err-email]');
  const errBox = $('[data-sheet-err]');
  const submit = $('[data-sheet-submit]');
  let tier = 'premium', touched = false, opener = null;

  function openSheet(id, from) {
    if (!state.bundles) return;
    const b = bundle(id);
    if (!b) return;
    tier = id; opener = from || null; touched = false;
    $('[data-sheet-title]').textContent = b.name;
    $('[data-sheet-price]').innerHTML = priceBlock(b);
    $('[data-sheet-includes]').innerHTML = (b.includes || []).map((i) => `<li>${icon('stitch')}<span>${esc(i)}</span></li>`).join('');
    renderInside(id);
    $('[data-phone-field]').hidden = b.price === 0;
    submit.textContent = b.price === 0 ? 'Get the free pack' : `Pay ${naira(nowPrice(b))} with ${window.pjzPayWith()}`;
    $('[data-sheet-fine]').hidden = b.price === 0;
    $$('.field', form).forEach((f) => (f.hidden = f.matches('[data-phone-field]') ? b.price === 0 : false));
    errBox.hidden = true; errEmail.hidden = true; emailIn.removeAttribute('aria-invalid');
    try { emailIn.value = emailIn.value || localStorage.getItem('pjz-email') || ''; $('#f-name').value = $('#f-name').value || localStorage.getItem('pjz-name') || ''; } catch {}
    if (!sheet.open) sheet.showModal();
    window.pjzTrack && window.pjzTrack('InitiateCheckout', { value: nowPrice(b), currency: window.pjzCur(), content_ids: [b.id], content_name: b.name, content_type: 'product' });
    setTimeout(() => (emailIn.value ? submit : $('#f-name')).focus({ preventScroll: true }), 60);
  }
  function closeSheet() { sheet.close(); }
  sheet.addEventListener('close', () => { bpStop(); opener && opener.focus({ preventScroll: true }); });
  sheet.addEventListener('click', (e) => { if (e.target === sheet) closeSheet(); });
  $('[data-sheet-close]').addEventListener('click', closeSheet);

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-buy]');
    // "See Premium" inside the sheet switches bundles but keeps focus returning to the original button
    if (b) { e.preventDefault(); const within = sheet.contains(b); openSheet(b.dataset.buy, within ? opener : b); if (within) sheet.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); }
  });

  const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
  function checkEmail() {
    const ok = validEmail(emailIn.value);
    errEmail.hidden = ok; errEmail.textContent = ok ? '' : 'Enter an email like name@gmail.com. Your receipt and link go there.';
    ok ? emailIn.removeAttribute('aria-invalid') : emailIn.setAttribute('aria-invalid', 'true');
    return ok;
  }
  emailIn.addEventListener('blur', () => { if (emailIn.value) { touched = true; checkEmail(); } });
  emailIn.addEventListener('input', () => { if (touched && validEmail(emailIn.value)) checkEmail(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    touched = true;
    if (!checkEmail()) { emailIn.focus(); return; }
    errBox.hidden = true;
    submit.disabled = true; submit.classList.add('is-loading');
    const payload = { kind: 'bundle', bundle: tier, currency: window.pjzCur(), email: emailIn.value.trim(), name: $('#f-name').value.trim(), phone: $('#f-phone').value.trim() };
    try { localStorage.setItem('pjz-email', payload.email); localStorage.setItem('pjz-name', payload.name); } catch {}
    try {
      const free = bundle(tier).price === 0;
      const r = await fetch(free ? '/api/free' : '/api/checkout', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || 'Something went wrong. Try again.');
      if (free) {
        window.pjzTrack && window.pjzTrack('Lead', { content_name: bundle(tier).name, value: 0, currency: window.pjzCur() });
        // same as a paid bundle: the free songs and loops are waiting in the buyer's library
        try { localStorage.setItem('pjz-library', data.library); } catch {}
        location.href = data.library;
        return;
      } else {
        location.href = data.url;
        return;
      }
    } catch (err) {
      errBox.textContent = err.message === 'Failed to fetch' ? 'You seem to be offline. Check your connection and try again.' : err.message;
      errBox.hidden = false;
    }
    submit.disabled = false; submit.classList.remove('is-loading');
  });

  // Ad links can open a bundle directly: /?buy=premium
  function openFromUrl() {
    const id = new URLSearchParams(location.search).get('buy');
    if (id && bundle(id)) openSheet(id);
  }

  /* ---------- scroll choreography ---------- */
  const nav = $('[data-nav]');
  const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  $$('.nav__brand .wm-strokes path').forEach((p, i) => p.style.setProperty('--i', i));

  if ('IntersectionObserver' in window && !reduced) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    $$('[data-reveal]').forEach((el) => io.observe(el));
    // never leave content hidden (in-app browsers, crawlers, print)
    addEventListener('load', () => setTimeout(() => $$('[data-reveal]').forEach((el) => el.classList.add('is-in')), 4000));
    addEventListener('beforeprint', () => $$('[data-reveal]').forEach((el) => el.classList.add('is-in')));
  } else {
    $$('[data-reveal]').forEach((el) => el.classList.add('is-in'));
  }

  // the extras words stretch as they pass the middle of the screen
  const words = $$('[data-stretch] .stretch__word');
  let maxW = [];
  function measureWords() {
    maxW = words.map((w) => {
      w.style.setProperty('--w', 100);
      const li = w.parentElement, meta = li.querySelector('.stretch__meta');
      const sideBySide = meta && meta.offsetTop < w.offsetTop + w.offsetHeight / 2;
      const room = li.clientWidth - (sideBySide ? meta.offsetWidth + 32 : 0);
      const natural = w.getBoundingClientRect().width;
      return Math.max(60, Math.min(150, (room / natural) * 100 * 0.94));
    });
    stretch();
  }
  function stretch() {
    const vh = innerHeight;
    words.forEach((w, i) => {
      const r = w.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - vh / 2) / (vh * 0.55);
      const t = reduced ? 1 : Math.max(0, 1 - d);
      const eased = 1 - Math.pow(1 - t, 3);
      w.style.setProperty('--w', (62 + eased * (maxW[i] - 62)).toFixed(1));
    });
  }
  if (words.length) {
    document.fonts.ready.then(measureWords);
    let ticking = false;
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { stretch(); ticking = false; }); } }, { passive: true });
    addEventListener('resize', measureWords);
  }

  $$('[data-year]').forEach((y) => (y.textContent = new Date().getFullYear()));
})();
