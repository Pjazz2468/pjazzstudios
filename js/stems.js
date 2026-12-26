/* pjazzstudios: the full stems catalogue (/stems) */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const naira = (n) => window.pjzMoney(n); // visitor's currency (js/data.js)
  const slugify = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const hash = (s) => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const SW_BG = ['#29388f', '#1d2768', '#34479f', '#22307a', '#2f3f96'];
  let songs = [], filter = 'all';

  function cover(s, w) {
    const m = String(s.cover || '').match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/);
    if (m) return `${m[1]}${s.trim ? 'c_crop,w_1.0,h_0.88,g_north/' : ''}c_fill,g_center,ar_16:9,w_${w}/f_auto,q_auto/${m[2]}`;
    return s.cover || (s.youtubeId ? `https://i.ytimg.com/vi/${encodeURIComponent(s.youtubeId)}/hqdefault.jpg` : '');
  }
  function thumb(s) {
    const src = cover(s, 480);
    if (src) return `<div class="thumb"><img src="${esc(src)}" srcset="${esc(src)} 1x, ${esc(cover(s, 960))} 2x" alt="" loading="lazy" decoding="async"></div>`;
    const h = hash(s.title + s.artist);
    return `<div class="thumb"><div class="swatch" data-motif="${h % 4}" style="--sw-bg:${SW_BG[h % SW_BG.length]}" aria-hidden="true">${esc(s.title)}</div></div>`;
  }
  const meta = (s) => [s.key && `Key ${s.key}`, s.bpm && `${s.bpm} BPM`, s.stems && `${s.stems} track${s.stems > 1 ? 's' : ''}`].filter(Boolean).join(' · ');

  window.pjzLoad().then(({ stems, bundles }) => {
    // arena-only songs are listed too (tagged), as long as they have a price
    songs = (stems.songs || []).filter((s) => s && s.title && (s.tier !== 'custom' || Number.isInteger(s.price))).map((s) => ({ ...s, slug: s.slug || slugify(s.title) }));
    const mixed = new Set(songs.filter((s) => s.tier !== 'custom').map((s) => (s.tier === 'premium' ? 'premium' : 'standard'))).size > 1;
    const tag = (s) => s.tier === 'custom' ? '<span class="tier tier--arena">Arena only</span>'
      : mixed ? `<span class="tier tier--${s.tier === 'premium' ? 'premium' : 'standard'}">${s.tier === 'premium' ? 'Premium' : 'Standard'}</span>` : '';
    $('[data-filters]').hidden = !mixed;
    $('[data-tiles]').innerHTML = songs.map((s) => `
      <li class="tile" data-tier="${esc(s.tier)}" data-q="${esc((s.title + ' ' + s.artist).toLowerCase())}">
        <div style="position:relative">${thumb(s)}${tag(s)}</div>
        <div class="tile__body">
          <h2 class="tile__title"><a class="tile__link" href="/song?s=${encodeURIComponent(s.slug)}">${esc(s.title)}</a></h2>
          <p class="tile__artist">${esc(s.artist)}</p>
          ${meta(s) ? `<p class="tile__meta">${esc(meta(s))}</p>` : ''}
        </div>
      </li>`).join('');
    // bundle prices on the buttons
    const sale = bundles.sale && bundles.sale.active && (!bundles.sale.endsAt || new Date() < new Date(bundles.sale.endsAt));
    const price = (id) => { const b = bundles.bundles.find((x) => x.id === id); return b ? (sale && b.salePrice ? b.salePrice : b.price) : null; };
    if (price('standard') != null) $('[data-buy-std]').textContent = `Standard bundle · ${naira(price('standard'))}`;
    if (price('premium') != null) $('[data-buy-prem]').textContent = `Premium bundle · ${naira(price('premium'))}`;
    const q = new URLSearchParams(location.search).get('q');
    if (q) $('[data-search]').value = q;
    apply();
  });

  function apply() {
    const q = $('[data-search]').value.trim().toLowerCase();
    let shown = 0;
    $$('.tile').forEach((t) => {
      const ok = (filter === 'all' || t.dataset.tier === filter) && (!q || t.dataset.q.includes(q));
      t.classList.toggle('is-hidden', !ok);
      if (ok) shown++;
    });
    $('[data-count]').textContent = shown === songs.length ? `${songs.length} songs` : `${shown} of ${songs.length} songs`;
    $('[data-empty]').hidden = shown > 0;
    $('[data-empty-q]').textContent = q;
    const url = new URL(location.href);
    q ? url.searchParams.set('q', q) : url.searchParams.delete('q');
    history.replaceState(null, '', url);
  }
  $('[data-search]').addEventListener('input', apply);
  $$('[data-filter]').forEach((b) => b.addEventListener('click', () => {
    filter = b.dataset.filter;
    $$('[data-filter]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    apply();
  }));
})();
