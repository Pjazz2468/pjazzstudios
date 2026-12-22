/* pjazzstudios: loop cards and their player, shared by the /loops page and the buyer's library.
 * A loop is a drum or percussion groove: cover, title, description, BPM, time signature, package.
 * window.pjzLoops.card(loop, { tracks, buy, label }) -> html
 *   tracks: [{ name, url, download?, bytes? }]  (preview links on /loops, full files in the library)
 *   buy:    { href, text } button under the card (the /loops page), or nothing
 * window.pjzLoops.wire(root) -> play, pause and progress for every card inside root
 */
window.pjzLoops = (() => {
  'use strict';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const PACK = { free: 'Free pack', standard: 'Standard', premium: 'Premium' };
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const SW_BG = ['#29388f', '#1d2768', '#34479f', '#22307a', '#2f3f96'];

  // covers keep a 3:2 frame so text printed on the artwork is not cut off
  function cover(l, w) {
    const m = String(l.cover || '').match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/);
    return m ? `${m[1]}c_fill,g_center,ar_3:2,w_${w}/f_auto,q_auto/${m[2]}` : (l.cover || '');
  }
  const desc = (l) => String(l.notes || l.description || '').trim();
  const sig = (l) => l.timeSignature || l.time_signature || '';

  function card(l, { tracks = [], buy = null, label = 'preview' } = {}) {
    const src = cover(l, 640);
    const h = hash(l.title || '');
    const art = src
      ? `<img src="${esc(src)}" srcset="${esc(src)} 1x, ${esc(cover(l, 1200))} 2x" alt="" loading="lazy" decoding="async">`
      : `<div class="swatch" data-motif="${h % 4}" style="--sw-bg:${SW_BG[h % SW_BG.length]}" aria-hidden="true">${esc(l.title)}</div>`;
    const facts = [l.bpm && ['BPM', l.bpm], sig(l) && ['Time', sig(l)]].filter(Boolean);
    const many = tracks.length > 1;
    const what = label === 'preview' ? 'preview of ' : '';
    return `
      <article class="loop" data-loop data-q="${esc(`${l.title} ${desc(l)}`.toLowerCase())}" data-tier="${esc(l.tier || '')}">
        <div class="loop__art">
          ${art}
          ${tracks.length ? `<button type="button" class="loop__play" data-play="0" aria-label="Play ${what}${esc(l.title)}">${icon('play')}</button>` : ''}
          <span class="loop__bar" aria-hidden="true"><i></i></span>
        </div>
        <div class="loop__body">
          <div class="loop__top">
            <h2 class="loop__title">${esc(l.title)}</h2>
            ${PACK[l.tier] ? `<span class="loop__pack loop__pack--${esc(l.tier)}">${PACK[l.tier]}</span>` : ''}
          </div>
          ${facts.length ? `<dl class="loop__facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : ''}
          ${desc(l) ? `<p class="loop__desc">${esc(desc(l))}</p>` : ''}
          ${many || tracks.some((t) => t.download) ? `<ol class="loop__parts">${tracks.map((t, i) => `
            <li>
              ${many ? `<button type="button" class="loop__part" data-play="${i}" aria-label="Play ${esc(t.name)}">${icon('play')}<span>${esc(t.name)}</span></button>` : `<span class="loop__file">${esc(t.name)}</span>`}
              ${t.bytes ? `<small>${(t.bytes / 1048576).toFixed(1)} MB</small>` : ''}
              ${t.download ? `<a class="btn btn--small" href="${esc(t.download)}" download>${icon('download')} Download</a>` : ''}
            </li>`).join('')}</ol>` : ''}
          ${!tracks.length ? `<p class="loop__wait">${label === 'preview' ? 'Preview coming soon.' : 'The audio for this loop is being uploaded. Check back soon.'}</p>` : ''}
          ${buy ? `<a class="btn ${buy.ghost ? 'btn--ghost' : ''} loop__buy" href="${esc(buy.href)}">${esc(buy.text)}</a>` : ''}
        </div>
      </article>`;
  }

  /* one player for the whole page: a loop plays round and round until paused */
  const audio = new Audio();
  audio.loop = true;
  audio.preload = 'none';
  let current = null; // { el, btn }
  let raf = 0;

  function paint() {
    if (!current) return;
    const bar = current.el.querySelector('.loop__bar i');
    if (bar && audio.duration) bar.style.transform = `scaleX(${audio.currentTime / audio.duration})`;
    raf = requestAnimationFrame(paint);
  }
  function setIcon(btn, playing) {
    const use = btn && btn.querySelector('use');
    if (use) use.setAttribute('href', `#i-${playing ? 'pause' : 'play'}`);
    if (btn) btn.setAttribute('aria-label', (btn.getAttribute('aria-label') || '').replace(/^(Play|Pause)/, playing ? 'Pause' : 'Play'));
  }
  function stop() {
    if (!current) return;
    current.el.classList.remove('is-playing', 'is-loading');
    current.el.querySelectorAll('[data-play]').forEach((b) => setIcon(b, false));
    const bar = current.el.querySelector('.loop__bar i');
    if (bar) bar.style.transform = 'scaleX(0)';
    cancelAnimationFrame(raf);
    current = null;
  }
  audio.addEventListener('playing', () => { if (current) { current.el.classList.remove('is-loading'); current.el.classList.add('is-playing'); cancelAnimationFrame(raf); paint(); } });
  audio.addEventListener('waiting', () => current && current.el.classList.add('is-loading'));
  audio.addEventListener('error', () => { if (current) { current.el.classList.add('is-error'); stop(); } });

  function wire(root, tracksFor) {
    root.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-play]');
      if (!btn) return;
      const el = btn.closest('[data-loop]');
      const t = tracksFor(el)[Number(btn.dataset.play)];
      if (!t) return;
      const same = current && current.el === el && current.url === t.url;
      if (same && !audio.paused) { audio.pause(); el.classList.remove('is-playing'); el.querySelectorAll('[data-play]').forEach((b) => setIcon(b, false)); cancelAnimationFrame(raf); return; }
      if (!same) { stop(); audio.src = t.url; }
      current = { el, btn, url: t.url };
      el.classList.remove('is-error');
      el.classList.add('is-loading');
      // the cover button and the part button both show the state
      setIcon(btn, true);
      if (btn.dataset.play === '0') el.querySelectorAll('[data-play="0"]').forEach((b) => setIcon(b, true));
      audio.play().catch(() => stop());
    });
  }

  return { card, wire, cover, stop };
})();
