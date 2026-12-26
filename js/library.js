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
  if (!token) return findForm();

  let site = {};
  Promise.all([
    window.pjzLibraryFetch(token).then(async (r) => ({ ok: r.ok, cached: r.headers.get('x-pjz-offline') === '1', data: await r.json().catch(() => ({})) })),
    window.pjzLoad().then((d) => (site = d.site || {})).catch(() => {}),
  ]).then(([{ ok, cached, data }]) => {
    if (cached) data.offline = true;
    if (!ok && data.code === 'device_limit') { root.innerHTML = window.pjzDevices.blocked(data, wa); return; }
    if (!ok && r404(data)) return findForm();
    if (!ok) return empty('We couldn’t open this library', data.error || 'Check the link and try again.');
    try { localStorage.setItem('pjz-library', `${location.origin}/library?t=${token}`); } catch {}
    render(data);
  }).catch(() => empty(navigator.onLine ? 'We couldn’t reach the server' : 'You’re offline', navigator.onLine ? 'Check your connection and refresh this page.' : `Open your library once while online on this ${window.pjzDevice}; after that it opens offline too, with every song you saved for stage.`));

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

  const r404 = (data) => /could not find this library/i.test(data.error || '');
  function wa(text) { return site.whatsapp ? `https://wa.me/${String(site.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(text)}` : ''; }

  /* Find my library: email + the payment reference from the Paystack receipt (api/find.js) */
  function findForm() {
    document.title = 'Find my library · pjazzstudios';
    let email = '';
    try { email = localStorage.getItem('pjz-email') || ''; } catch {}
    root.innerHTML = `
      <section class="wrap lib-find">
        <span class="lib-find__ic">${icon('lock')}</span>
        <h1 class="h2">Find my library</h1>
        <p>Bought something on pjazzstudios? Enter the email you paid with and the <b>payment reference</b> from your Paystack receipt email (it starts with <code>pjz_</code>).</p>
        <form class="lib-find__form" data-find novalidate>
          <label class="lib-find__field"><span>Email</span><input name="email" type="email" inputmode="email" autocomplete="email" required maxlength="254" value="${esc(email)}"></label>
          <label class="lib-find__field"><span>Payment reference</span><input name="reference" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="pjz_bundle_…" required maxlength="100"></label>
          <input name="website" tabindex="-1" autocomplete="off" class="sr-only" aria-hidden="true">
          <p class="lib-find__err" role="alert" data-find-err hidden></p>
          <button class="btn btn--big" type="submit">Open my library</button>
        </form>
        <p class="lib-find__help">Can’t find your receipt? Search your email for “Paystack”, or <a class="link" data-find-wa href="#" target="_blank" rel="noopener">message Pjazz on WhatsApp</a>.</p>
      </section>`;
    window.pjzLoad().then((d) => { const n = String((d.site || {}).whatsapp || '').replace(/\D/g, ''); const a = root.querySelector('[data-find-wa]'); if (a && n) a.href = `https://wa.me/${n}?text=${encodeURIComponent('Hi Pjazz, I can’t find my pjazzstudios library.')}`; }).catch(() => {});
    const form = root.querySelector('[data-find]'), err = root.querySelector('[data-find-err]'), btn = form.querySelector('button');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(form);
      err.hidden = true; btn.disabled = true; btn.classList.add('is-loading');
      try {
        const r = await fetch('/api/find', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: String(f.get('email')).trim(), reference: String(f.get('reference')).trim(), website: f.get('website') }) });
        const data = await r.json().catch(() => ({}));
        if (!r.ok || !data.library) throw new Error(data.error || 'Something went wrong. Try again.');
        try { localStorage.setItem('pjz-library', data.library); localStorage.setItem('pjz-email', String(f.get('email')).trim()); } catch {}
        location.href = data.library;
        return;
      } catch (ex) {
        err.textContent = ex.message === 'Failed to fetch' ? 'You seem to be offline. Check your connection and try again.' : ex.message;
        err.hidden = false;
      }
      btn.disabled = false; btn.classList.remove('is-loading');
    });
  }

  function empty(title, msg) {
    root.innerHTML = `<section class="wrap songpage__missing"><h1 class="h2">${esc(title)}</h1><p>${esc(msg)}</p><a class="btn btn--big" href="/">${icon('back')} Back to pjazzstudios</a></section>`;
  }

  function render(d) {
    // inside the installed app the library has its own app layout (js/library-app.js)
    if (window.pjzApp && window.pjzApp.on && window.pjzLibApp) return window.pjzLibApp.render(root, d, { cover, wa, token });
    const first = (d.name || '').split(' ')[0];
    const downloads = [
      // a bundle's songs and loops are listed below; only an extra download link (e.g. a zip) shows here
      ...d.bundles.filter((b) => b.download).map((b) => ({ title: b.name, sub: (b.includes || []).slice(0, 3).join(' · '), url: b.download })),
      ...d.items.map((i) => ({ title: i.title, sub: CAT[i.category] || 'Extra', url: i.download })),
      ...d.songs.filter((s) => s.download).map((s) => ({ title: `${s.title} stems`, sub: s.artist, url: s.download })),
    ];
    const loops = d.loops || [];
    const hire = d.hire || [];
    const nothing = !downloads.length && !d.songs.length && !loops.length && !d.install && !hire.length;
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
      ${d.downloadsPaused ? `<p class="wrap lib-offline">${icon('lock')} Downloads are paused for now. Everything in your library still plays here, and you can save songs for stage to play without internet.${(d.songs || []).concat(d.loops || []).some((x) => x.tier === 'free') ? ` ${(window.pjzPackName && window.pjzPackName('free')) || 'Free Pack'} songs and loops can still be downloaded.` : ''}</p>` : ''}
      ${navigator.onLine && !d.offline ? '' : `<p class="wrap lib-offline">You’re offline. Songs you saved for stage still play.</p>`}
      <div class="seam" aria-hidden="true"></div>
      ${nothing ? `<section class="wrap songpage__missing"><h2 class="sp-h">Nothing here yet</h2><p>Purchases show up here as soon as the payment clears.</p><a class="btn btn--big" href="/#bundles">See the bundles</a></section>` : ''}
      ${hire.length && window.pjzHire ? `
      <section class="lib-sec"><div class="wrap">
        <h2 class="sp-h">Your custom work</h2>
        <div class="hl-jobs" data-lib-hire>${window.pjzHire.html(hire)}</div>
      </div></section>` : ''}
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
        <p class="sp-notes">Download each track, or open a song to play the full stems with speed and key control. <b>Save for stage</b> keeps a song on this ${window.pjzDevice} so it plays without internet.</p>
        <p class="lib-stage-sum" data-stage-sum hidden></p>
        ${d.songs.some((s) => s.tracks && s.tracks.length) ? `<a class="lib-stagemode" href="/stage">
          <span class="lib-stagemode__icon">${icon('list')}</span>
          <span><b>Stage mode</b><small>Build set lists with each song’s key and speed, then play them with big controls. Works with a page-turner pedal.</small></span>
          ${icon('arrow')}</a>` : ''}
        <ul class="lib-songs">${d.songs.map((s, i) => `
          <li class="lib-song" data-song="${i}">
            <a class="lib-song__art" href="/song?s=${esc(s.slug)}" aria-hidden="true" tabindex="-1">${s.cover ? `<img src="${esc(cover(s, 320))}" alt="" loading="lazy">` : ''}</a>
            <div class="lib-song__main">
              <div class="lib-song__head">
                <div><b>${esc(s.title)}</b><small>${esc(s.artist || '')}${s.tracks && s.tracks.length ? ` · ${s.tracks.length} track${s.tracks.length > 1 ? 's' : ''}` : ''}</small></div>
                <div class="lib-song__acts">
                  <a class="btn btn--small btn--ghost" href="/song?s=${esc(s.slug)}">${icon('play')} Play</a>
                  ${s.tracks && s.tracks.length && 'caches' in window ? `<button type="button" class="btn btn--small btn--ghost" data-stage-save>Save for stage</button>` : ''}
                  ${(s.tracks || []).filter((t) => t.download).length > 1 ? `<button type="button" class="btn btn--small" data-dl-all>${icon('download')} Download all</button>` : ''}
                </div>
              </div>
              <p class="lib-stage" data-stage-line hidden></p>
              ${s.tracks && s.tracks.length ? `<ul class="lib-tracks">${s.tracks.map((t) => `
                <li><span>${esc(t.name)}${t.bytes ? ` <small>${(t.bytes / 1048576).toFixed(1)} MB</small>` : ''}</span>${t.download ? `<a class="btn btn--small" href="${esc(t.download)}" download data-dl>${icon('download')} Download</a>` : ''}</li>`).join('')}</ul>`
              : s.download ? `<p class="lib-song__note"><a class="btn btn--small" href="${esc(s.download)}" target="_blank" rel="noopener">${icon('download')} Download</a></p>`
              : `<p class="lib-song__note">The files for this song are being uploaded. Check back soon.</p>`}
            </div>
          </li>`).join('')}
        </ul>
      </div></section>` : ''}
      ${loops.length ? `
      <section class="lib-sec"><div class="wrap">
        <h2 class="sp-h">Your loop packs</h2>
        <p class="sp-notes">Press play to hear a loop go round, or download it for your session.</p>
        <div class="lp-libs" data-lib-loops>${loops.map((l) => window.pjzLoops.libPack(l)).join('')}</div>
      </div></section>` : ''}
      ${(d.devices || []).length ? `<section class="lib-sec lib-devices"><div class="wrap"><h2 class="sp-h">Devices</h2><div data-devices>${window.pjzDevices.list(d)}</div></div></section>` : ''}
      ${help ? `<p class="wrap lib-help">Something missing? <a class="link" href="${esc(help)}" target="_blank" rel="noopener">Message Pjazz on WhatsApp</a>.</p>` : ''}`;
    songs = d.songs;
    const hireBox = root.querySelector('[data-lib-hire]');
    if (hireBox) window.pjzHire.wire(hireBox);
    const loopBox = root.querySelector('[data-lib-loops]');
    if (loopBox) window.pjzLoops.wire(loopBox, (el) => (loops[[...loopBox.children].indexOf(el)] || {}).tracks || []);
    const devBox = root.querySelector('[data-devices]');
    if (devBox) window.pjzDevices.wire(devBox, token, (id) => { d.devices = d.devices.filter((x) => x.id !== id); devBox.innerHTML = window.pjzDevices.list(d); });
    if (window.pjzInstall) window.pjzInstall.render();
    refreshStage();
  }

  /* ---------- Save for stage: keep a song's stems on this phone (js/stage-store.js) ---------- */
  const st = window.pjzStage;
  let songs = [];

  async function refreshStage() {
    if (!st.supported) return;
    let count = 0, bytes = 0;
    for (const [i, s] of songs.entries()) {
      const li = root.querySelector(`.lib-song[data-song="${i}"]`);
      const btn = li && li.querySelector('[data-stage-save]');
      const line = li && li.querySelector('[data-stage-line]');
      if (!btn) continue;
      const saved = await st.isSaved(s);
      const size = st.savedBytes(s.slug);
      if (saved) { count++; bytes += size; }
      btn.hidden = saved;
      line.hidden = !saved;
      if (saved) line.innerHTML = `${icon('stitch')} Saved for stage${size ? ` · ${st.mb(size)}` : ''}. Plays without internet. <button type="button" class="link" data-stage-remove>Remove</button>`;
    }
    const sum = root.querySelector('[data-stage-sum]');
    if (sum) {
      sum.hidden = !count;
      if (count) {
        const free = await st.freeSpace();
        sum.textContent = `${count} song${count > 1 ? 's' : ''} saved for stage (${st.mb(bytes)})${free != null ? ` · ${st.mb(free)} free on this ${window.pjzDevice}` : ''}.`;
      }
    }
  }

  root.addEventListener('click', async (e) => {
    const save = e.target.closest('[data-stage-save]');
    const remove = e.target.closest('[data-stage-remove]');
    if (!save && !remove) return;
    const s = songs[Number(e.target.closest('.lib-song').dataset.song)];
    if (remove) { await st.remove(s); return refreshStage(); }
    save.disabled = true;
    try {
      await st.save(s, (f) => (save.textContent = `Saving… ${Math.round(f * 100)}%`));
      save.textContent = 'Save for stage';
    } catch (err) {
      save.textContent = st.errorText(err);
    }
    save.disabled = false;
    refreshStage();
  });

  addEventListener('online', () => root.querySelector('.lib-offline')?.remove());
})();
