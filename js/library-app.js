/* pjazzstudios: the library inside the installed app.
 * library.js hands over the buyer's data when .is-app is set; the browser view is untouched.
 * Routes (hash): ''  the library  ·  '#song/<slug>'  one song  ·  '#downloads'  bundles, extras, services
 */
(() => {
  'use strict';
  const st = window.pjzStage;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const CAT = { vst: 'VST', plugin: 'Plugin', overture: 'Overture', loops: 'Loops', stems: 'Stems', engine: 'Engine', other: 'Extra' };
  const DEV = window.pjzDevice || 'phone';

  let root, d, ctx, saved = {}, filter = 'all', query = '', listY = 0, listSeen = false;

  const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
  const first = () => (d.name || '').split(' ')[0];
  const playable = (s) => st.playable(s).length > 0;
  const mbOf = (s) => (s.tracks || []).reduce((n, t) => n + (t.bytes || 0), 0);
  const downloads = () => [
    // a bundle's songs and loops are listed below; only an extra download link (e.g. a zip) shows here
      ...d.bundles.filter((b) => b.download).map((b) => ({ title: b.name, sub: (b.includes || []).slice(0, 3).join(' · '), url: b.download })),
    ...d.items.map((i) => ({ title: i.title, sub: CAT[i.category] || 'Extra', url: i.download })),
    ...d.songs.filter((s) => s.download).map((s) => ({ title: `${s.title} stems`, sub: s.artist, url: s.download })),
  ];

  async function refreshSaved() {
    for (const s of d.songs) saved[s.slug] = playable(s) ? await st.isSaved(s) : false;
  }

  /* ---------- entry ---------- */
  window.pjzLibApp = {
    async render(el, data, helpers) {
      root = el; d = data; ctx = helpers;
      try { localStorage.setItem('pjz-me', JSON.stringify({ name: d.name || '', email: d.email || '' })); } catch {}
      window.pjzApp.refresh && window.pjzApp.refresh();
      document.documentElement.classList.add('app-lib-on');
      await refreshSaved();
      addEventListener('hashchange', route);
      route();
    },
  };

  function route() {
    const [view, slug] = location.hash.replace(/^#/, '').split('/');
    if (view === 'song') {
      const s = d.songs.find((x) => x.slug === decodeURIComponent(slug || ''));
      if (s) return songView(s);
    }
    if (view === 'downloads') { filter = 'downloads'; }
    listView();
  }

  /* ---------- the library ---------- */
  function listView() {
    listSeen = true;
    document.title = 'Library · pjazzstudios';
    const dl = downloads();
    const savedCount = d.songs.filter((s) => saved[s.slug]).length;
    const sets = st.sets();
    const next = sets[0];
    const nextKnown = next ? next.songs.filter((e) => d.songs.some((s) => s.slug === e.slug)) : [];
    const nextNeed = nextKnown.filter((e) => !saved[e.slug]).length;
    const hasStems = d.songs.some(playable);
    const loops = d.loops || [];
    const hire = d.hire || [];
    if (filter === 'all' && !d.songs.length && loops.length) filter = 'loops'; // a library of only loops opens on them
    if (filter === 'all' && !d.songs.length && !loops.length && hire.length) filter = 'hire';
    const empty = !d.songs.length && !loops.length && !dl.length && !d.install && !hire.length;

    root.innerHTML = `
      <div class="al">
        <header class="al-bar">
          <img class="al-bar__mark" src="/assets/app/icon-192.png" alt="" width="40" height="40">
          <div class="al-bar__t"><small>${esc(greet())}${first() ? `, ${esc(first())}` : ''}</small><h1>Library</h1></div>
          <button type="button" class="appavatar al-bar__me" data-account aria-label="Account and help">${esc((d.name || d.email || '?')[0].toUpperCase())}</button>
        </header>
        ${d.offline ? `<p class="al-note">${icon('cloud')} You’re offline. Songs saved for stage still play.</p>` : ''}
        ${d.downloadsPaused ? `<p class="al-note">${icon('lock')} Downloads are paused for now. Everything here still plays${(d.songs || []).concat(d.loops || []).some((x) => x.tier === 'free') ? `; ${(window.pjzPackName && window.pjzPackName('free')) || 'Free Pack'} songs and loops can still be downloaded` : ''}.</p>` : ''}
        ${empty ? `<div class="al-empty"><h2>Nothing here yet</h2><p>Purchases show up here as soon as the payment clears.</p><a class="btn" href="/#bundles">See the bundles</a></div>` : `
        ${d.songs.length > 3 ? `<label class="al-search">${icon('search')}<input type="search" placeholder="Search your songs" value="${esc(query)}" data-q aria-label="Search your songs" autocomplete="off"></label>` : ''}
        <div class="al-seg" role="tablist" aria-label="Show">
          ${d.songs.length || !loops.length ? `<button type="button" role="tab" data-filter="all" aria-selected="${filter === 'all'}">${loops.length ? 'Songs' : 'All'} <span>${d.songs.length}</span></button>` : ''}
          ${loops.length ? `<button type="button" role="tab" data-filter="loops" aria-selected="${filter === 'loops'}">Loop packs <span>${loops.length}</span></button>` : ''}
          ${hire.length ? `<button type="button" role="tab" data-filter="hire" aria-selected="${filter === 'hire'}">Custom work <span>${hire.length}</span></button>` : ''}
          ${hasStems ? `<button type="button" role="tab" data-filter="saved" aria-selected="${filter === 'saved'}">Saved for stage <span>${savedCount}</span></button>` : ''}
          ${dl.length || d.install ? `<button type="button" role="tab" data-filter="downloads" aria-selected="${filter === 'downloads'}">Downloads <span>${dl.length + (d.install ? 1 : 0)}</span></button>` : ''}
        </div>
        ${filter !== 'downloads' && filter !== 'loops' && filter !== 'hire' && hasStems ? (next && nextKnown.length
          ? `<a class="al-set" href="/stage#play/${esc(next.id)}/0">
              <span class="al-set__t"><small>Next set</small><b>${esc(next.name)}</b><span>${nextKnown.length} song${nextKnown.length === 1 ? '' : 's'} · ${nextNeed ? `${nextNeed} need${nextNeed === 1 ? 's' : ''} internet` : 'all saved'}</span></span>
              <span class="al-set__play" aria-label="Play set">${icon('play')}</span></a>`
          : `<a class="al-set al-set--new" href="/stage"><span class="al-set__t"><small>Stage mode</small><b>Make your first set list</b><span>Songs in order, each in its own key and speed.</span></span><span class="al-set__play">${icon('plus')}</span></a>`) : ''}
        <div data-al-body></div>`}
      </div>`;
    drawBody();
    if (listY) requestAnimationFrame(() => scrollTo(0, listY));

    root.querySelector('[data-account]').addEventListener('click', accountSheet);
    root.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => {
      filter = b.dataset.filter;
      root.querySelectorAll('[data-filter]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      if (location.hash === '#downloads' && filter !== 'downloads') history.replaceState(null, '', location.pathname + location.search);
      drawBody();
    }));
    root.querySelector('[data-q]')?.addEventListener('input', (e) => { query = e.target.value; if (filter === 'downloads') filter = 'all'; drawBody(); });
  }

  function drawBody() {
    const body = root.querySelector('[data-al-body]');
    if (!body) return;
    if (filter === 'downloads') {
      const dl = downloads();
      body.innerHTML = `
        ${dl.length ? `<ul class="al-dl">${dl.map((x) => `<li><div><b>${esc(x.title)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</div>
          ${x.url ? `<a class="al-ibtn al-ibtn--light" href="${esc(x.url)}" target="_blank" rel="noopener" aria-label="Download ${esc(x.title)}">${icon('download')}</a>` : `<small class="al-wait">Link coming soon</small>`}</li>`).join('')}</ul>` : ''}
        ${d.install ? `<div class="al-card"><b>Installation help</b><p>You’ve booked a one-on-one session with Pjazz. Message him with your reference <code>${esc(d.install.reference)}</code> to pick a time.</p>
          ${ctx.wa(`Hi Pjazz, I paid for installation help (reference ${d.install.reference}). When can we do it?`) ? `<a class="btn" href="${esc(ctx.wa(`Hi Pjazz, I paid for installation help (reference ${d.install.reference}). When can we do it?`))}" target="_blank" rel="noopener">${icon('whatsapp')} Book on WhatsApp</a>` : ''}</div>` : ''}`;
      return;
    }
    window.pjzHire && window.pjzHire.stop();
    if (filter === 'hire') {
      body.innerHTML = `<div class="hl-jobs al-hire">${window.pjzHire ? window.pjzHire.html(d.hire || []) : ''}</div>`;
      window.pjzHire && window.pjzHire.wire(body.querySelector('.al-hire'));
      return;
    }
    const q = query.trim().toLowerCase();
    if (filter === 'loops') {
      const loops = (d.loops || []).filter((l) => !q || `${l.title} ${l.notes || ''} ${(l.tracks || []).map((t) => t.name).join(' ')}`.toLowerCase().includes(q));
      body.innerHTML = loops.length ? `<div class="lp-libs al-loops">${loops.map((l) => window.pjzLoops.libPack(l)).join('')}</div>` : `<p class="al-none">No loop packs match that search.</p>`;
      const box = body.querySelector('.al-loops');
      if (box) window.pjzLoops.wire(box, (el) => (loops[[...box.children].indexOf(el)] || {}).tracks || []);
      return;
    }
    window.pjzLoops && window.pjzLoops.stop();
    const list = d.songs.filter((s) => (filter !== 'saved' || saved[s.slug]) && (!q || `${s.title} ${s.artist}`.toLowerCase().includes(q)));
    body.innerHTML = list.length ? `<ul class="al-list">${list.map((s) => {
      const n = (s.tracks || []).length;
      const state = saved[s.slug] ? ['ok', 'stitch', 'Saved for stage'] : n ? ['', 'cloud', 'Needs internet'] : s.download ? ['', 'download', 'Download pack'] : ['', 'cloud', 'Files coming soon'];
      return `<li><a class="al-row" href="#song/${encodeURIComponent(s.slug)}">
        <span class="al-row__art">${s.cover ? `<img src="${esc(ctx.cover(s, 400))}" alt="" loading="lazy">` : ''}</span>
        <span class="al-row__t"><b>${esc(s.title)}</b><small>${esc(s.artist || '')}${n ? ` · ${n} track${n === 1 ? '' : 's'}` : ''}</small>
          <span class="al-badge ${state[0]}">${icon(state[1])}${state[2]}</span></span>
        <span class="al-row__go" aria-hidden="true">${icon('chev')}</span></a></li>`;
    }).join('')}</ul>`
      : `<p class="al-none">${filter === 'saved' && !q ? `No songs saved for stage yet. Open a song and tap <b>Save for stage</b> to play it without internet.` : 'No songs match that search.'}</p>`;
  }

  /* ---------- one song ---------- */
  function songView(s) {
    listY = location.hash.startsWith('#song') && root.querySelector('.al') ? scrollY : listY;
    document.title = `${s.title} · pjazzstudios`;
    const tracks = s.tracks || [];
    const facts = [s.artist, s.song_key && `Key ${s.song_key}`, s.bpm && `${s.bpm} BPM`].filter(Boolean).join(' · ');
    const size = mbOf(s);
    root.innerHTML = `
      <div class="as">
        <header class="as-bar">
          <a class="al-ibtn" href="#" data-back aria-label="Back to library">${icon('back')}</a>
          <span>Library</span>
          <button type="button" class="al-ibtn" data-more aria-label="More for ${esc(s.title)}">${icon('more')}</button>
        </header>
        <div class="as-hero">${s.cover ? `<img src="${esc(ctx.cover(s, 960))}" alt="">` : ''}<span class="as-hero__fade"></span>
          <div class="as-hero__t"><h1>${esc(s.title)}</h1>${facts ? `<p>${esc(facts)}</p>` : ''}</div></div>
        <div class="as-body">
          ${tracks.length ? `
          <div class="as-acts">
            <a class="btn btn--big as-play" href="/stage#song/${encodeURIComponent(s.slug)}">${icon('play')} Play stems</a>
            ${st.supported ? `<button type="button" class="as-save${saved[s.slug] ? ' is-saved' : ''}" data-save>${saved[s.slug] ? `${icon('stitch')} Saved` : `${icon('download')} Save for stage`}</button>` : ''}
          </div>
          <p class="as-hint" data-save-note>${saved[s.slug] ? `On this ${DEV}. Plays without internet.` : 'Save it to play without internet.'}</p>
          <button type="button" class="as-add" data-add-set>${icon('plus')} Add to a set list</button>
          <h2 class="as-h">Tracks <small>${tracks.length}${size ? ` · ${st.mb(size)}` : ''}</small></h2>
          <ul class="as-tracks">${tracks.map((t) => `<li><span>${esc(t.name)}</span>${t.bytes ? `<small>${st.mb(t.bytes)}</small>` : ''}
            ${t.download ? `<a class="al-ibtn" href="${esc(t.download)}" download data-dl aria-label="Download ${esc(t.name)}">${icon('download')}</a>` : ''}</li>`).join('')}</ul>
          ${d.downloadsPaused && s.tier !== 'free' ? `<p class="as-hint">${icon('lock')} Downloads are paused for now. Play the stems here, or save them for stage.</p>` : ''}`
          : s.download ? `<a class="btn btn--big" href="${esc(s.download)}" target="_blank" rel="noopener">${icon('download')} Download the stems</a>`
          : `<p class="as-hint">The files for this song are being uploaded. Check back soon.</p>`}
        </div>
      </div>`;
    scrollTo(0, 0);
    root.querySelector('[data-back]').addEventListener('click', (e) => { e.preventDefault(); if (listSeen) history.back(); else location.hash = ''; });
    root.querySelector('[data-more]').addEventListener('click', () => moreSheet(s));
    root.querySelector('[data-add-set]')?.addEventListener('click', () => setSheet(s));
    root.querySelector('[data-save]')?.addEventListener('click', async (e) => {
      const b = e.currentTarget;
      if (saved[s.slug]) return moreSheet(s);
      b.disabled = true;
      try {
        await st.save(s, (f) => { b.innerHTML = `${icon('download')} Saving ${Math.round(f * 100)}%`; });
        saved[s.slug] = true;
        b.classList.add('is-saved'); b.innerHTML = `${icon('stitch')} Saved`;
        root.querySelector('[data-save-note]').textContent = `On this ${DEV}. Plays without internet.`;
      } catch (err) {
        b.innerHTML = `${icon('download')} ${esc(st.errorText(err))}`;
      }
      b.disabled = false;
    });
  }

  /* ---------- sheets ---------- */
  function sheet(html, onOpen) {
    const dlg = document.createElement('dialog');
    dlg.className = 'al-sheet';
    dlg.innerHTML = `<div class="al-sheet__in"><span class="al-sheet__grip" aria-hidden="true"></span>${html}</div>`;
    document.body.append(dlg);
    const close = () => { dlg.classList.add('is-closing'); setTimeout(() => dlg.remove(), 220); };
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) close(); });
    dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
    dlg.showModal();
    onOpen && onOpen(dlg, close);
    return { dlg, close };
  }

  function accountSheet() {
    const lib = (() => { try { return localStorage.getItem('pjz-library') || ''; } catch { return ''; } })();
    const help = ctx.wa(`Hi Pjazz, a question about my library (${d.email}).`);
    sheet(`
      <div class="al-me"><span class="appavatar">${esc((d.name || d.email || '?')[0].toUpperCase())}</span><div><b>${esc(d.name || 'My library')}</b><small>${esc(d.email)}</small></div></div>
      <div class="al-menu">
        <a href="/stage">${icon('list')} Stage mode and set lists</a>
        <a href="/">${icon('bag')} Shop stems and bundles</a>
        ${lib && navigator.clipboard ? `<button type="button" data-copy>${icon('link')} <span>Copy my private library link</span></button>` : ''}
        ${help ? `<a href="${esc(help)}" target="_blank" rel="noopener">${icon('whatsapp')} Message Pjazz on WhatsApp</a>` : ''}
      </div>
      ${(d.devices || []).length ? `<p class="al-sheet__h">Devices</p><div class="al-devices" data-devices>${window.pjzDevices.list(d)}</div>` : ''}
      <p class="al-sheet__note">Your library link is private. Anyone with it can open your stems, so share it only with your own devices.</p>
      <button type="button" class="btn btn--ghost al-sheet__done" data-close>Done</button>`, (dlg) => {
      const box = dlg.querySelector('[data-devices]');
      if (box) window.pjzDevices.wire(box, ctx.token, (id) => { d.devices = d.devices.filter((x) => x.id !== id); box.innerHTML = window.pjzDevices.list(d); });
      dlg.querySelector('[data-copy]')?.addEventListener('click', async (e) => {
        try { await navigator.clipboard.writeText(lib); e.currentTarget.querySelector('span').textContent = 'Copied'; } catch {}
      });
    });
  }

  function moreSheet(s) {
    const tracks = s.tracks || [];
    sheet(`
      <p class="al-sheet__h">${esc(s.title)}</p>
      <div class="al-menu">
        ${tracks.filter((t) => t.download).length > 1 ? `<button type="button" data-all>${icon('download')} <span>Download all ${tracks.length} tracks</span></button>` : ''}
        ${saved[s.slug] ? `<button type="button" data-remove class="is-danger">${icon('trash')} Remove from this ${DEV}</button>` : ''}
        <a href="/song?s=${encodeURIComponent(s.slug)}">${icon('arrow')} Open the song page</a>
      </div>
      <button type="button" class="btn btn--ghost al-sheet__done" data-close>Cancel</button>`, (dlg, close) => {
      dlg.querySelector('[data-all]')?.addEventListener('click', async (e) => {
        const label = e.currentTarget.querySelector('span');
        const files = tracks.filter((t) => t.download);
        for (const [i, t] of files.entries()) {
          label.textContent = `Downloading ${i + 1} of ${files.length}…`;
          const a = document.createElement('a'); a.href = t.download; a.download = ''; document.body.append(a); a.click(); a.remove();
          await new Promise((r) => setTimeout(r, 1200));
        }
        label.textContent = 'All downloads started';
      });
      dlg.querySelector('[data-remove]')?.addEventListener('click', async () => {
        await st.remove(s); saved[s.slug] = false; close();
        if (location.hash.startsWith('#song/')) songView(s);
      });
    });
  }

  function setSheet(s) {
    const sets = st.sets();
    sheet(`
      <p class="al-sheet__h">Add “${esc(s.title)}” to a set list</p>
      <div class="al-menu">
        ${sets.map((x) => `<button type="button" data-set="${esc(x.id)}">${icon('list')} <span>${esc(x.name)}</span><small>${x.songs.length} song${x.songs.length === 1 ? '' : 's'}</small></button>`).join('')}
        <button type="button" data-new>${icon('plus')} <span>New set list</span></button>
      </div>
      <button type="button" class="btn btn--ghost al-sheet__done" data-close>Cancel</button>`, (dlg, close) => {
      const done = (set) => {
        close(); window.pjzApp.refresh && window.pjzApp.refresh();
        toast(`Added to ${set.name}`, `/stage#set/${set.id}`);
      };
      dlg.querySelectorAll('[data-set]').forEach((b) => b.addEventListener('click', () => {
        const set = st.getSet(b.dataset.set); set.songs.push(st.entry(s.slug)); st.saveSet(set); done(set);
      }));
      dlg.querySelector('[data-new]').addEventListener('click', () => {
        const set = st.newSet(`Set list ${sets.length + 1}`); set.songs.push(st.entry(s.slug)); st.saveSet(set); done(set);
      });
    });
  }

  function toast(text, href) {
    document.querySelector('.al-toast')?.remove();
    const t = document.createElement('div');
    t.className = 'al-toast'; t.setAttribute('role', 'status');
    t.innerHTML = `<span>${esc(text)}</span>${href ? `<a href="${esc(href)}">Open</a>` : ''}`;
    document.body.append(t);
    setTimeout(() => t.classList.add('is-gone'), 3600);
    setTimeout(() => t.remove(), 4000);
  }
})();
