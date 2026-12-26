/* pjazzstudios: the loops page (/loops): drum and percussion loop packs, kept apart from the stems.
 * /loops             the packs
 * /loops#pack/<slug> one pack: cover, description and every loop in it
 */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const naira = (n) => window.pjzMoney(n); // visitor's currency (js/data.js)
  const L = window.pjzLoops;
  const ORDER = ['free', 'standard', 'premium'];
  let packs = [], filter = 'all', price = () => null, listY = 0, fromList = false, booted = false;

  const loopsOf = (p) => p.loops || [];
  const priceText = (id) => (price(id) ? ` · ${naira(price(id))}` : '');
  // Almost Free Pack loops are in every package; otherwise the cheapest package that carries the pack
  const buy = (p) => p.tier === 'free'
    ? { href: '/?buy=free', text: price('free') ? `Get it for ${naira(price('free'))}` : 'Get it free' }
    : { href: `/?buy=${p.tier}`, text: `Get it in ${L.packName(p.tier)}${priceText(p.tier)}` };

  window.pjzLoad().then(({ loops, bundles }) => {
    packs = (loops || []).filter((p) => p && p.title);
    const sale = bundles.sale && bundles.sale.active && (!bundles.sale.endsAt || new Date() < new Date(bundles.sale.endsAt));
    price = (id) => { const b = bundles.bundles.find((x) => x.id === id); return b ? (sale && b.salePrice ? b.salePrice : b.price) : null; };
    if (!packs.length) {
      $('[data-empty-msg]').textContent = 'Loop packs are on the way. Check back soon.';
      $('[data-empty]').hidden = false;
      return;
    }
    $('[data-packs]').innerHTML = packs.map((p) => L.card(p, loopsOf(p), `#pack/${encodeURIComponent(p.slug)}`)).join('');
    const tiers = ORDER.filter((t) => packs.some((p) => p.tier === t));
    $('[data-tools]').hidden = packs.length < 5 && tiers.length < 2;
    if (tiers.length > 1) {
      $('[data-filters]').innerHTML = [['all', 'All'], ...tiers.map((t) => [t, L.packName(t)])]
        .map(([id, label]) => `<button type="button" role="radio" aria-checked="${id === 'all'}" data-filter="${id}">${label}</button>`).join('');
      $('[data-filters]').hidden = false;
    }
    const packages = ORDER.filter((t) => t !== 'free' || tiers.includes('free'));
    $('[data-foot-buy]').innerHTML = packages.map((t, i) => `<a class="btn ${i === packages.length - 1 ? 'btn--big' : 'btn--ghost'}" href="/?buy=${t}">${L.packName(t)}${priceText(t)}</a>`).join('');
    $('[data-foot]').hidden = false;
    const q = new URLSearchParams(location.search).get('q');
    if (q) $('[data-search]').value = q;
    apply();
    route();
    booted = true;
  }).catch(() => {
    $('[data-empty-msg]').textContent = 'The loops could not load. Check your connection and try again.';
    $('[data-empty]').hidden = false;
  });

  /* ---------- one pack ---------- */
  function route() {
    const m = location.hash.match(/^#pack\/(.+)$/);
    const p = m && packs.find((x) => x.slug === decodeURIComponent(m[1]));
    const view = $('[data-pack-view]'), list = $('[data-list-view]');
    L.stop();
    if (!p) {
      view.hidden = true; view.innerHTML = ''; list.hidden = false;
      document.title = 'Loops · pjazzstudios';
      requestAnimationFrame(() => scrollTo(0, listY));
      return;
    }
    fromList = booted && !list.hidden; // opened from the grid on this page, so Back returns to it
    if (!list.hidden) listY = scrollY;
    const loops = loopsOf(p), b = buy(p);
    document.title = `${p.title} · Loops · pjazzstudios`;
    window.pjzTrack && window.pjzTrack('ViewContent', { content_name: p.title, content_ids: [p.slug], content_type: 'product' });
    view.innerHTML = `
      <section class="sp-hero cloth cloth--oniko-sparse lp-pack">
        <div class="wrap">
          <a class="link lp-back" href="#">${icon('back')} All loop packs</a>
          <div class="lp-pack__head">
            <div class="lp-pack__art">${L.art(p, 960)}</div>
            <div class="lp-pack__info">
              ${L.tag(p)}
              <h1 class="sp-title lp-pack__title">${esc(p.title)}</h1>
              <p class="lp-pack__sum">${esc(L.summary(loops))}</p>
              ${L.desc(p) ? `<p class="lp-pack__desc">${esc(L.desc(p))}</p>` : ''}
              <a class="btn btn--big lp-pack__buy" href="${esc(b.href)}">${esc(b.text)}</a>
            </div>
          </div>
        </div>
      </section>
      <div class="seam" aria-hidden="true"></div>
      <section class="stems-list lp-pack__list">
        <div class="wrap" data-loop>
          <h2 class="sp-h">Loops in this pack</h2>
          ${loops.some((l) => l.url) ? '<p class="lp-hint">Press play to hear a loop go round. Previews are short; the full loops come with the package.</p>' : ''}
          ${L.rows(loops)}
        </div>
      </section>`;
    list.hidden = true; view.hidden = false;
    scrollTo(0, 0);
    $('.lp-back', view).addEventListener('click', (e) => { e.preventDefault(); fromList ? history.back() : (location.hash = ''); });
  }
  addEventListener('hashchange', route);
  L.wire(document.querySelector('[data-pack-view]'), () => {
    const m = location.hash.match(/^#pack\/(.+)$/);
    const p = m && packs.find((x) => x.slug === decodeURIComponent(m[1]));
    return p ? loopsOf(p) : [];
  });

  /* ---------- search and package filter ---------- */
  function apply() {
    const q = $('[data-search]').value.trim().toLowerCase();
    let shown = 0;
    $$('[data-pack]').forEach((el) => {
      const ok = (filter === 'all' || el.dataset.tier === filter) && (!q || el.dataset.q.includes(q));
      el.hidden = !ok;
      if (ok) shown++;
    });
    const n = packs.length, loops = packs.reduce((t, p) => t + loopsOf(p).length, 0);
    $('[data-count]').textContent = shown === n
      ? `${n} loop pack${n === 1 ? '' : 's'} · ${loops} loop${loops === 1 ? '' : 's'}`
      : `${shown} of ${n} loop packs`;
    $('[data-empty]').hidden = shown > 0;
    $('[data-empty-msg]').innerHTML = `No pack or loop matches “${esc(q)}”.`;
    const url = new URL(location.href);
    q ? url.searchParams.set('q', q) : url.searchParams.delete('q');
    history.replaceState(null, '', url);
  }
  $('[data-search]').addEventListener('input', apply);
  $('[data-filters]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    filter = b.dataset.filter;
    $$('[data-filter]').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    apply();
  });
})();
