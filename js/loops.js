/* pjazzstudios: the loops page (/loops): drum and percussion loops, kept apart from the stems */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const naira = (n) => '₦' + Number(n).toLocaleString('en-NG');
  const PACK = { free: 'Free pack', standard: 'Standard', premium: 'Premium' };
  const ORDER = ['free', 'standard', 'premium'];
  let loops = [], filter = 'all';

  window.pjzLoad().then(({ loops: list, bundles }) => {
    loops = (list || []).filter((l) => l && l.title);
    const sale = bundles.sale && bundles.sale.active && (!bundles.sale.endsAt || new Date() < new Date(bundles.sale.endsAt));
    const price = (id) => { const b = bundles.bundles.find((x) => x.id === id); return b ? (sale && b.salePrice ? b.salePrice : b.price) : null; };
    const priceText = (id) => (price(id) ? ` · ${naira(price(id))}` : '');
    // the cheapest package that carries the loop: Free pack loops are in every package
    const buy = (l) => l.tier === 'free'
      ? { href: '/?buy=free', text: 'Get it free' }
      : { href: `/?buy=${l.tier}`, text: `Get it in ${PACK[l.tier]}${priceText(l.tier)}` };

    if (!loops.length) {
      $('[data-empty-msg]').textContent = 'Loops are on the way. Check back soon.';
      $('[data-empty]').hidden = false;
      return;
    }
    $('[data-loops]').innerHTML = loops.map((l) => window.pjzLoops.card(l, { tracks: l.tracks || [], buy: buy(l) })).join('');
    window.pjzLoops.wire($('[data-loops]'), (el) => (loops[$$('[data-loop]').indexOf(el)] || {}).tracks || []);

    const tiers = ORDER.filter((t) => loops.some((l) => l.tier === t));
    $('[data-tools]').hidden = loops.length < 5 && tiers.length < 2;
    if (tiers.length > 1) {
      $('[data-filters]').innerHTML = [['all', 'All'], ...tiers.map((t) => [t, PACK[t]])]
        .map(([id, label]) => `<button type="button" role="radio" aria-checked="${id === 'all'}" data-filter="${id}">${label}</button>`).join('');
      $('[data-filters]').hidden = false;
    }
    // package buttons, cheapest first; Premium carries everything
    const packs = ORDER.filter((t) => t !== 'free' || tiers.includes('free'));
    $('[data-foot-buy]').innerHTML = packs.map((t, i) => `<a class="btn ${i === packs.length - 1 ? 'btn--big' : 'btn--ghost'}" href="/?buy=${t}">${PACK[t]}${t === 'free' ? '' : priceText(t)}</a>`).join('');
    $('[data-foot]').hidden = false;
    const q = new URLSearchParams(location.search).get('q');
    if (q) $('[data-search]').value = q;
    apply();
  }).catch(() => {
    $('[data-empty-msg]').textContent = 'The loops could not load. Check your connection and try again.';
    $('[data-empty]').hidden = false;
  });

  function apply() {
    const q = $('[data-search]').value.trim().toLowerCase();
    let shown = 0;
    $$('[data-loop]').forEach((el) => {
      const ok = (filter === 'all' || el.dataset.tier === filter) && (!q || el.dataset.q.includes(q));
      el.hidden = !ok;
      if (ok) shown++;
    });
    const n = loops.length;
    $('[data-count]').textContent = shown === n ? `${n} loop${n === 1 ? '' : 's'}` : `${shown} of ${n} loops`;
    $('[data-empty]').hidden = shown > 0;
    $('[data-empty-msg]').innerHTML = `No loop matches “${esc(q)}”.`;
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
