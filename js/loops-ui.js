/* pjazzstudios: loop packs, shared by the /loops page and the buyer's library.
 * A pack (Worship, Praise, Ariaria…) has one cover, a description and a package (Free, Standard, Premium).
 * Each of its loops has its own name, BPM and time signature, and plays round and round until paused.
 *
 * window.pjzLoops.card(pack, loops, href)       -> a pack card for the grid
 * window.pjzLoops.rows(loops, { download })      -> the list of loops in a pack (play, details, download)
 * window.pjzLoops.libPack(pack)                  -> a whole pack for the library (header + rows + Download all)
 * window.pjzLoops.wire(root, loopsFor)           -> play / pause / progress; loopsFor(packEl) returns that pack's loops
 * loops: [{ name, bpm, timeSignature|time_signature, url, download?, bytes? }]
 */
window.pjzLoops = (() => {
  'use strict';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const PACK = { free: 'Free Pack', standard: 'Standard', premium: 'Premium' };
  const packName = (t) => (t === 'free' && window.pjzPackName && window.pjzPackName('free')) || PACK[t];
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const SW_BG = ['#29388f', '#1d2768', '#34479f', '#22307a', '#2f3f96'];

  // covers keep a 3:2 frame so text printed on the artwork is not cut off
  function cover(p, w) {
    const m = String(p.cover || '').match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/);
    return m ? `${m[1]}c_fill,g_center,ar_3:2,w_${w}/f_auto,q_auto/${m[2]}` : (p.cover || '');
  }
  function art(p, w) {
    const src = cover(p, w);
    if (src) return `<img src="${esc(src)}" srcset="${esc(src)} 1x, ${esc(cover(p, w * 2))} 2x" alt="" loading="lazy" decoding="async">`;
    const h = hash(p.title || '');
    return `<div class="swatch" data-motif="${h % 4}" style="--sw-bg:${SW_BG[h % SW_BG.length]}" aria-hidden="true">${esc(p.title)}</div>`;
  }
  const desc = (p) => String(p.notes || p.description || '').trim();
  const sig = (l) => l.timeSignature || l.time_signature || '';
  const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
  function range(loops) {
    const b = loops.map((l) => Number(l.bpm)).filter((n) => n > 0);
    if (!b.length) return '';
    const lo = Math.min(...b), hi = Math.max(...b);
    return lo === hi ? `BPM - ${lo}` : `BPM - ${lo}–${hi}`;
  }
  const summary = (loops) => (loops.length ? [plural(loops.length, 'loop'), range(loops)].filter(Boolean).join(' · ') : 'Drive download');
  const tag = (p) => (PACK[p.tier] ? `<span class="lp-pack-tag lp-pack-tag--${esc(p.tier)}">${esc(packName(p.tier))}</span>` : '');

  function card(p, loops, href) {
    return `
      <a class="lp-card" href="${esc(href)}" data-pack data-q="${esc(`${p.title} ${desc(p)} ${loops.map((l) => l.name).join(' ')}`.toLowerCase())}" data-tier="${esc(p.tier || '')}">
        <span class="lp-card__art">${art(p, 640)}</span>
        <span class="lp-card__body">
          <span class="lp-card__top"><b class="lp-card__title">${esc(p.title)}</b>${tag(p)}</span>
          <span class="lp-card__sum">${esc(summary(loops))}</span>
          ${desc(p) ? `<span class="lp-card__desc">${esc(desc(p))}</span>` : ''}
          <span class="lp-card__open">Open pack ${icon('arrow')}</span>
        </span>
      </a>`;
  }

  function rows(loops, { download = false, label = 'preview' } = {}) {
    if (!loops.length) return `<p class="lp-wait">${label === 'preview' ? 'This pack is a Drive download: you get the whole pack in your library after you buy. Playing loops right here is coming soon.' : 'The audio for this pack is being uploaded. Check back soon.'}</p>`;
    return `<ol class="lp-rows">${loops.map((l, i) => {
      const facts = [l.bpm && `BPM - ${l.bpm}`, sig(l)].filter(Boolean).join(' · ');
      return `
      <li class="lp-row" data-row="${i}">
        ${l.url ? `<button type="button" class="lp-row__play" data-play="${i}" aria-label="Play ${label === 'preview' ? 'preview of ' : ''}${esc(l.name)}">${icon('play')}</button>` : `<span class="lp-row__play is-off" aria-hidden="true">${icon('play')}</span>`}
        <span class="lp-row__t"><b>${esc(l.name)}</b>${facts ? `<small>${esc(facts)}</small>` : ''}</span>
        ${download && l.download ? `<a class="btn btn--small lp-row__dl" href="${esc(l.download)}" download data-dl aria-label="Download ${esc(l.name)}">${icon('download')}<span>${l.bytes ? `${(l.bytes / 1048576).toFixed(1)} MB` : 'Download'}</span></a>` : ''}
        <span class="lp-row__bar" aria-hidden="true"><i></i></span>
      </li>`;
    }).join('')}</ol>`;
  }

  function libPack(p) {
    const loops = p.tracks || [];
    const many = loops.filter((l) => l.download).length > 1;
    const drive = /^https:\/\//.test(p.download || '') ? p.download : '';
    return `
      <article class="lp-lib" data-loop>
        <header class="lp-lib__head">
          <span class="lp-lib__art">${art(p, 320)}</span>
          <span class="lp-lib__t"><b>${esc(p.title)}</b><small>${esc(loops.length || !drive ? summary(loops) : 'Whole pack on Drive')}</small>${tag(p)}</span>
          ${many || drive ? `<span class="lp-lib__acts">
            ${drive ? `<a class="btn btn--small lp-lib__drive" href="${esc(drive)}" target="_blank" rel="noopener">${icon('download')}<span>Download from Drive</span></a>` : ''}
            ${many ? `<button type="button" class="btn btn--small ${drive ? 'btn--ghost' : ''} lp-lib__all" data-pack-dl>${icon('download')}<span>Download all</span></button>` : ''}
          </span>` : ''}
        </header>
        ${desc(p) ? `<p class="lp-lib__desc">${esc(desc(p))}</p>` : ''}
        ${loops.length || !drive ? rows(loops, { download: true, label: 'full' }) : ''}
      </article>`;
  }

  /* one player for the whole page: a loop plays round and round until paused */
  const audio = new Audio();
  audio.loop = true;
  audio.preload = 'none';
  let current = null; // { row, btn, url }
  let raf = 0;
  const setIcon = (btn, playing) => {
    const use = btn && btn.querySelector('use');
    if (use) use.setAttribute('href', `#i-${playing ? 'pause' : 'play'}`);
    if (btn) btn.setAttribute('aria-label', (btn.getAttribute('aria-label') || '').replace(/^(Play|Pause)/, playing ? 'Pause' : 'Play'));
  };
  function paint() {
    if (!current) return;
    const bar = current.row.querySelector('.lp-row__bar i');
    if (bar && audio.duration) bar.style.transform = `scaleX(${audio.currentTime / audio.duration})`;
    raf = requestAnimationFrame(paint);
  }
  function stop() {
    if (!current) return;
    audio.pause();
    current.row.classList.remove('is-playing', 'is-loading');
    setIcon(current.btn, false);
    const bar = current.row.querySelector('.lp-row__bar i');
    if (bar) bar.style.transform = 'scaleX(0)';
    cancelAnimationFrame(raf);
    current = null;
  }
  audio.addEventListener('playing', () => { if (current) { current.row.classList.remove('is-loading'); current.row.classList.add('is-playing'); cancelAnimationFrame(raf); paint(); } });
  audio.addEventListener('waiting', () => current && current.row.classList.add('is-loading'));
  audio.addEventListener('error', () => { if (current) { current.row.classList.add('is-error'); stop(); } });

  function wire(root, loopsFor) {
    root.addEventListener('click', async (e) => {
      const dl = e.target.closest('[data-pack-dl]');
      if (dl) {
        // download every loop of the pack, one after another (the browser may ask to allow several downloads)
        const links = [...dl.closest('[data-loop]').querySelectorAll('[data-dl]')];
        const label = dl.querySelector('span');
        dl.disabled = true;
        for (const [i, a] of links.entries()) { label.textContent = `Downloading ${i + 1} of ${links.length}…`; a.click(); await new Promise((r) => setTimeout(r, 1200)); }
        label.textContent = 'Download all'; dl.disabled = false;
        return;
      }
      const btn = e.target.closest('[data-play]');
      if (!btn) return;
      const pack = btn.closest('[data-loop]');
      const row = btn.closest('.lp-row');
      const l = (loopsFor(pack) || [])[Number(btn.dataset.play)];
      if (!l || !l.url) return;
      const same = current && current.row === row;
      if (same && !audio.paused) { audio.pause(); row.classList.remove('is-playing'); setIcon(btn, false); cancelAnimationFrame(raf); return; }
      if (!same) { stop(); audio.src = l.url; }
      current = { row, btn, url: l.url };
      row.classList.remove('is-error');
      row.classList.add('is-loading');
      setIcon(btn, true);
      audio.play().catch(() => stop());
    });
  }

  return { card, rows, libPack, wire, stop, art, cover, summary, range, tag, desc, PACK, packName };
})();
