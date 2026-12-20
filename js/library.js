/* pjazzstudios: a buyer's library (opened with their private link) */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const root = $('[data-lib-root]');
  const CAT = { vst: 'VST', plugin: 'Plugin', overture: 'Overture', loops: 'Loops', stems: 'Stems', engine: 'Engine', other: 'Extra' };

  function cover(s, w) {
    const m = String(s.cover || '').match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/);
    if (!m) return s.cover || '';
    return `${m[1]}${s.cover_trim ? 'c_crop,w_1.0,h_0.88,g_north/' : ''}c_fill,g_center,ar_16:9,w_${w}/f_auto,q_auto/${m[2]}`;
  }

  let token = new URLSearchParams(location.search).get('t') || '';
  if (!token) { try { token = new URL(localStorage.getItem('pjz-library') || '', location.origin).searchParams.get('t') || ''; } catch {} }
  if (!token) return empty('Open your library with the link from your purchase', 'Every purchase gives you a private library link. Find it on the payment page or ask us on WhatsApp with your payment reference.');

  let site = {};
  Promise.all([
    fetch(`/api/library?t=${encodeURIComponent(token)}`, { cache: 'no-store' }).then(async (r) => ({ ok: r.ok, cached: r.headers.get('x-pjz-offline') === '1', data: await r.json().catch(() => ({})) })),
    window.pjzLoad().then((d) => (site = d.site || {})).catch(() => {}),
  ]).then(([{ ok, cached, data }]) => {
    if (cached) data.offline = true;
    if (!ok) return empty('We couldn’t open this library', data.error || 'Check the link and try again.');
    try { localStorage.setItem('pjz-library', `${location.origin}/library?t=${token}`); } catch {}
    render(data);
  }).catch(() => empty(navigator.onLine ? 'We couldn’t reach the server' : 'You’re offline', navigator.onLine ? 'Check your connection and refresh this page.' : 'Open your library once while online on this phone; after that it opens offline too, with every song you saved for stage.'));

  // Download every track of one song, one after another (the browser may ask to allow several downloads)
  root.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-dl-all]'); if (!btn) return;
    const links = [...btn.closest('.lib-song').querySelectorAll('[data-dl]')];
    btn.disabled = true;
    for (const [i, a] of links.entries()) {
      btn.lastChild.textContent = ` Downloading ${i + 1} of ${links.length}…`;
      a.click();
      await new Promise((r) => setTimeout(r, 1200));
    }
    btn.lastChild.textContent = ' Download all'; btn.disabled = false;
  });

  function wa(text) { return site.whatsapp ? `https://wa.me/${String(site.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(text)}` : ''; }

  function empty(title, msg) {
    root.innerHTML = `<section class="wrap songpage__missing"><h1 class="h2">${esc(title)}</h1><p>${esc(msg)}</p><a class="btn btn--big" href="/">${icon('back')} Back to pjazzstudios</a></section>`;
  }

  function render(d) {
    const first = (d.name || '').split(' ')[0];
    const downloads = [
      ...d.bundles.map((b) => ({ title: b.name, sub: (b.includes || []).slice(0, 3).join(' · '), url: b.download })),
      ...d.items.map((i) => ({ title: i.title, sub: CAT[i.category] || 'Extra', url: i.download })),
      ...d.songs.filter((s) => s.download).map((s) => ({ title: `${s.title} stems`, sub: s.artist, url: s.download })),
    ];
    const nothing = !downloads.length && !d.songs.length && !d.install;
    const help = wa(`Hi Pjazz, a question about my library (${d.email}).`);
    root.innerHTML = `
      <section class="sp-hero cloth cloth--oniko-sparse lib-hero">
        <div class="wrap">
          <h1 class="sp-title">${first ? `${esc(first)}’s library` : 'Your library'}</h1>
          <p class="sp-artist">${esc(d.email)}</p>
          <p class="lib-tip">${icon('lock')} This is your private link. Bookmark it or install the app; it works on any device.</p>
          <div class="lib-install-slot" data-install-slot data-install-always hidden></div>
        </div>
      </section>
      ${navigator.onLine && !d.offline ? '' : `<p class="wrap lib-offline">You’re offline. Songs you saved for stage still play.</p>`}
      <div class="seam" aria-hidden="true"></div>
      ${nothing ? `<section class="wrap songpage__missing"><h2 class="sp-h">Nothing here yet</h2><p>Purchases show up here as soon as the payment clears.</p><a class="btn btn--big" href="/#bundles">See the bundles</a></section>` : ''}
      ${downloads.length ? `
      <section class="lib-sec"><div class="wrap">
        <h2 class="sp-h">Downloads</h2>
        <ul class="lib-dl">${downloads.map((x) => `
          <li><div><b>${esc(x.title)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</div>
          ${x.url ? `<a class="btn" href="${esc(x.url)}" target="_blank" rel="noopener">${icon('download')} Download</a>` : `<span class="lib-dl__wait">Link coming soon</span>`}</li>`).join('')}
        </ul>
      </div></section>` : ''}
      ${d.install ? `
      <section class="lib-sec"><div class="wrap">
        <h2 class="sp-h">Installation help</h2>
        <div class="lib-install"><p>You’ve paid for a one-on-one installation session with Pjazz. Message him on WhatsApp with your reference <code>${esc(d.install.reference)}</code> to book a time.</p>
        ${wa(`Hi Pjazz, I paid for installation help (reference ${d.install.reference}). When can we do it?`) ? `<a class="btn btn--big" href="${esc(wa(`Hi Pjazz, I paid for installation help (reference ${d.install.reference}). When can we do it?`))}" target="_blank" rel="noopener">${icon('whatsapp')} Book on WhatsApp</a>` : ''}</div>
      </div></section>` : ''}
      ${d.songs.length ? `
      <section class="lib-sec"><div class="wrap">
        <h2 class="sp-h">Your stems</h2>
        <p class="sp-notes">Download each track, or open a song to play the full stems with speed and key control. <b>Save for stage</b> keeps a song on this phone so it plays without internet.</p>
        <p class="lib-stage-sum" data-stage-sum hidden></p>
        <ul class="lib-songs">${d.songs.map((s, i) => `
          <li class="lib-song" data-song="${i}">
            <a class="lib-song__art" href="/song?s=${esc(s.slug)}" aria-hidden="true" tabindex="-1">${s.cover ? `<img src="${esc(cover(s, 320))}" alt="" loading="lazy">` : ''}</a>
            <div class="lib-song__main">
              <div class="lib-song__head">
                <div><b>${esc(s.title)}</b><small>${esc(s.artist || '')}${s.tracks && s.tracks.length ? ` · ${s.tracks.length} track${s.tracks.length > 1 ? 's' : ''}` : ''}</small></div>
                <div class="lib-song__acts">
                  <a class="btn btn--small btn--ghost" href="/song?s=${esc(s.slug)}">${icon('play')} Play</a>
                  ${s.tracks && s.tracks.length && 'caches' in window ? `<button type="button" class="btn btn--small btn--ghost" data-stage-save>Save for stage</button>` : ''}
                  ${s.tracks && s.tracks.length > 1 ? `<button type="button" class="btn btn--small" data-dl-all>${icon('download')} Download all</button>` : ''}
                </div>
              </div>
              <p class="lib-stage" data-stage-line hidden></p>
              ${s.tracks && s.tracks.length ? `<ul class="lib-tracks">${s.tracks.map((t) => `
                <li><span>${esc(t.name)}${t.bytes ? ` <small>${(t.bytes / 1048576).toFixed(1)} MB</small>` : ''}</span><a class="btn btn--small" href="${esc(t.download)}" download data-dl>${icon('download')} Download</a></li>`).join('')}</ul>`
              : s.download ? `<p class="lib-song__note"><a class="btn btn--small" href="${esc(s.download)}" target="_blank" rel="noopener">${icon('download')} Download</a></p>`
              : `<p class="lib-song__note">The files for this song are being uploaded. Check back soon.</p>`}
            </div>
          </li>`).join('')}
        </ul>
      </div></section>` : ''}
      ${help ? `<p class="wrap lib-help">Something missing? <a class="link" href="${esc(help)}" target="_blank" rel="noopener">Message Pjazz on WhatsApp</a>.</p>` : ''}`;
    songs = d.songs;
    if (window.pjzInstall) window.pjzInstall.render();
    refreshStage();
  }

  /* ---------- Save for stage: keep a song's stems on this phone ---------- */
  const STAGE = 'pjz-stage';
  const stageKey = (u) => u.split('?')[0]; // same key the service worker uses
  const mb = (n) => `${(n / 1048576).toFixed(n > 104857600 ? 0 : 1)} MB`;
  let songs = [];
  const readIndex = () => { try { return JSON.parse(localStorage.getItem('pjz-stage') || '{}'); } catch { return {}; } };
  const writeIndex = (x) => { try { localStorage.setItem('pjz-stage', JSON.stringify(x)); } catch {} };

  async function savedState(s) {
    if (!('caches' in window) || !s.tracks || !s.tracks.length) return false;
    const c = await caches.open(STAGE);
    for (const t of s.tracks) if (!(await c.match(stageKey(t.url)))) return false;
    return true;
  }

  async function refreshStage() {
    if (!('caches' in window)) return;
    const index = readIndex();
    let count = 0, bytes = 0;
    for (const [i, s] of songs.entries()) {
      const li = root.querySelector(`.lib-song[data-song="${i}"]`);
      const btn = li && li.querySelector('[data-stage-save]');
      const line = li && li.querySelector('[data-stage-line]');
      if (!btn) continue;
      const saved = await savedState(s);
      if (saved) { count++; bytes += index[s.slug]?.bytes || 0; }
      btn.hidden = saved;
      line.hidden = !saved;
      if (saved) line.innerHTML = `${icon('stitch')} Saved for stage${index[s.slug]?.bytes ? ` · ${mb(index[s.slug].bytes)}` : ''}. Plays without internet. <button type="button" class="link" data-stage-remove>Remove</button>`;
    }
    const sum = root.querySelector('[data-stage-sum]');
    if (sum) {
      sum.hidden = !count;
      if (count) {
        let room = '';
        try { const est = await navigator.storage.estimate(); if (est.quota) room = ` · ${mb(Math.max(0, est.quota - est.usage))} free on this phone`; } catch {}
        sum.textContent = `${count} song${count > 1 ? 's' : ''} saved for stage (${mb(bytes)})${room}.`;
      }
    }
  }

  // read a response while reporting progress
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

  root.addEventListener('click', async (e) => {
    const save = e.target.closest('[data-stage-save]');
    const remove = e.target.closest('[data-stage-remove]');
    if (!save && !remove) return;
    const li = e.target.closest('.lib-song');
    const s = songs[Number(li.dataset.song)];
    const c = await caches.open(STAGE);
    const index = readIndex();
    if (remove) {
      for (const t of s.tracks) await c.delete(stageKey(t.url));
      delete index[s.slug]; writeIndex(index);
      return refreshStage();
    }
    if (!navigator.onLine) { save.textContent = 'Connect to the internet to save'; return; }
    try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch {}
    save.disabled = true;
    let bytes = 0;
    try {
      for (const [n, t] of s.tracks.entries()) {
        const res = await fetch(t.url, { mode: 'cors' });
        if (!res.ok) throw new Error(`track ${n + 1} (${res.status})`);
        const blob = await readAll(res, (f) => (save.textContent = `Saving… ${Math.round(((n + f) / s.tracks.length) * 100)}%`));
        await c.put(stageKey(t.url), new Response(blob, { headers: { 'Content-Type': blob.type || res.headers.get('content-type') || 'audio/mpeg', 'Content-Length': String(blob.size) } }));
        bytes += blob.size;
      }
      index[s.slug] = { title: s.title, tracks: s.tracks.length, bytes, at: Date.now() };
      writeIndex(index);
    } catch (err) {
      for (const t of s.tracks) await c.delete(stageKey(t.url));
      save.textContent = /quota|space/i.test(String(err && err.name) + err) ? 'Not enough space on this phone' : 'Couldn’t save. Try again';
      save.disabled = false;
      return;
    }
    save.disabled = false;
    save.textContent = 'Save for stage';
    refreshStage();
  });

  addEventListener('online', () => root.querySelector('.lib-offline')?.remove());
})();
