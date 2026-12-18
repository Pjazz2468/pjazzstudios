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
    fetch(`/api/library?t=${encodeURIComponent(token)}`, { cache: 'no-store' }).then(async (r) => ({ ok: r.ok, data: await r.json().catch(() => ({})) })),
    window.pjzLoad().then((d) => (site = d.site || {})).catch(() => {}),
  ]).then(([{ ok, data }]) => {
    if (!ok) return empty('We couldn’t open this library', data.error || 'Check the link and try again.');
    try { localStorage.setItem('pjz-library', `${location.origin}/library?t=${token}`); } catch {}
    render(data);
  }).catch(() => empty('We couldn’t reach the server', 'Check your connection and refresh this page.'));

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
          <p class="lib-tip">${icon('lock')} This is your private link. Bookmark it or save it to your home screen; it works on any device.</p>
        </div>
      </section>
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
        <h2 class="sp-h">Your stems · play them in full</h2>
        <p class="sp-notes">Open a song to play every track in full with speed and key control.</p>
        <ul class="sp-more__list">${d.songs.map((s) => `
          <li><a href="/song?s=${esc(s.slug)}"><span class="thumb">${s.cover ? `<img src="${esc(cover(s, 400))}" alt="" loading="lazy">` : ''}</span><b>${esc(s.title)}</b><small>${esc(s.artist || '')}${s.tracks && s.tracks.length ? ` · ${s.tracks.length} tracks` : ''}</small></a></li>`).join('')}
        </ul>
      </div></section>` : ''}
      ${help ? `<p class="wrap lib-help">Something missing? <a class="link" href="${esc(help)}" target="_blank" rel="noopener">Message Pjazz on WhatsApp</a>.</p>` : ''}`;
  }
})();
