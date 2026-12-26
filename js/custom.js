/* pjazzstudios: the custom arena (pick and pay per item) */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const naira = (n) => window.pjzMoney(n); // visitor's currency (js/data.js)
  const icon = (id) => `<svg aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CATS = [['all', 'Everything'], ['vst', 'VSTs'], ['plugin', 'Plugins'], ['overture', 'Overtures'], ['loops', 'Loops'], ['stems', 'Stems'], ['engine', 'Engines'], ['other', 'Extras']];
  const CAT_ONE = { vst: 'VST', plugin: 'Plugin', overture: 'Overture', loops: 'Loops', stems: 'Stems', engine: 'Engine', other: 'Extra' };

  /* ---------- entrance: a drop into the dye vat ---------- */
  const gate = $('[data-gate]');
  const seen = (() => { try { return sessionStorage.getItem('pjz-gate') === '1'; } catch { return false; } })();
  // "Get installation help" links straight to the booking window: no entrance animation in the way
  const forInstall = new URLSearchParams(location.search).get('help') === 'install';
  function openGate() {
    if (!gate || gate.classList.contains('is-open')) return;
    gate.classList.add('is-open');
    document.body.classList.remove('is-gated');
    setTimeout(() => gate.remove(), 1400);
    try { sessionStorage.setItem('pjz-gate', '1'); } catch {}
  }
  if (gate) {
    if (reduced || forInstall) gate.remove();
    else {
      document.body.classList.add('is-gated');
      if (seen) gate.classList.add('is-quick');
      $('[data-gate-skip]').tabIndex = 0;
      $('[data-gate-skip]').addEventListener('click', openGate);
      addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Enter') openGate(); }, { once: true });
      setTimeout(openGate, seen ? 900 : 3200);
    }
  }

  /* ---------- data ---------- */
  const state = { items: [], picked: new Set(), cat: 'all', settings: {}, site: {} };
  try { JSON.parse(localStorage.getItem('pjz-cart') || '[]').forEach((k) => state.picked.add(k)); } catch {}
  const saveCart = () => { try { localStorage.setItem('pjz-cart', JSON.stringify([...state.picked])); } catch {} };

  function cover(x, w) {
    const m = String(x.cover || '').match(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(.+)$/);
    if (!m) return x.cover || '';
    return `${m[1]}${x.trim ? 'c_crop,w_1.0,h_0.88,g_north/' : ''}c_fill,g_center,ar_4:3,w_${w}/f_auto,q_auto/${m[2]}`;
  }

  Promise.all([window.pjzLoad(), window.pjzRest('items?select=*&published=is.true&order=sort,created_at').catch(() => [])])
    .then(([d, items]) => {
      state.settings = d.settings || {};
      state.site = d.site || {};
      state.items = [
        ...items.map((i) => ({ key: `item:${i.id}`, type: 'item', id: i.id, title: i.title, category: i.category, description: i.description, cover: i.cover, preview: i.preview_url, price: window.pjzItemPrice(i), ngn: i.price })),
        ...(d.stems.songs || []).map((s) => ({ s, price: window.pjzAlonePrice(s, d.settings), ngn: window.pjzAlonePriceNgn(s) })).filter((x) => x.price != null).map(({ s, price, ngn }) => ({ ngn,
          key: `song:${s.id}`, type: 'song', id: s.id, slug: s.slug, title: s.title, category: 'stems', cover: s.cover, trim: s.trim, price,
          arenaOnly: s.tier === 'custom',
          description: s.artist || '',
          bundle: s.tier === 'custom' ? '' : window.pjzBundleName(s.tier),
        })),
      ];
      // ?add=song:<id> (from a song page) picks that song straight away
      const add = new URLSearchParams(location.search).get('add');
      const adds = (add || '').split(',').filter((k) => state.items.some((i) => i.key === k));
      if (adds.length) { adds.forEach((k) => state.picked.add(k)); saveCart(); state.focus = adds[0]; }
      // forget picks that are no longer on sale
      const live = new Set(state.items.map((i) => i.key));
      [...state.picked].forEach((k) => { if (!live.has(k)) state.picked.delete(k); });
      $('[data-install-price]').textContent = naira(state.settings.install_price ?? 1500);
      render();
    })
    .catch(() => { $('[data-empty]').hidden = false; });

  function render() {
    const present = new Set(state.items.map((i) => i.category));
    const cats = CATS.filter(([id]) => id === 'all' || present.has(id));
    $('[data-cats]').innerHTML = cats.length > 2 ? cats.map(([id, label]) => `<button type="button" role="radio" aria-checked="${state.cat === id}" data-cat="${id}">${label}</button>`).join('') : '';
    const list = state.items.filter((i) => state.cat === 'all' || i.category === state.cat);
    $('[data-empty]').hidden = state.items.length > 0;
    $('[data-grid]').innerHTML = list.map((i, n) => `
      <li class="piece${state.picked.has(i.key) ? ' is-picked' : ''}" style="--n:${n}" data-key="${esc(i.key)}">
        <div class="piece__art">${i.cover ? `<img src="${esc(cover(i, 640))}" alt="" loading="lazy">` : `<span class="piece__swatch" aria-hidden="true">${esc(CAT_ONE[i.category] || 'Extra')}</span>`}</div>
        <div class="piece__body">
          <p class="piece__cat">${esc(CAT_ONE[i.category] || 'Extra')}${i.arenaOnly ? ' · <b>Arena only</b>' : ''}</p>
          <h3 class="piece__title">${i.slug ? `<a href="/song?s=${esc(i.slug)}">${esc(i.title)}</a>` : esc(i.title)}</h3>
          ${i.description ? `<p class="piece__desc">${esc(i.description)}</p>` : ''}
          ${i.bundle ? `<p class="piece__also">Also in the <a class="link" href="/#bundles">${esc(i.bundle)} bundle</a>, cheaper with every other song.</p>` : ''}
          ${i.preview ? `<audio class="piece__audio" controls preload="none" src="${esc(i.preview)}"></audio>` : ''}
          <div class="piece__foot">
            <b class="piece__price">${naira(i.price)}</b>
            <button type="button" class="pick-toggle" data-pick aria-pressed="${state.picked.has(i.key)}">
              <span class="pick-toggle__on">${icon('stitch')} Picked</span><span class="pick-toggle__off">Pick</span>
            </button>
          </div>
        </div>
      </li>`).join('');
    renderAll();
    renderCart();
    if (state.focus) {
      const el = document.querySelector(`[data-key="${CSS.escape(state.focus)}"]`);
      state.focus = null;
      if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'center' }), document.body.classList.contains('is-gated') ? 3400 : 300);
    }
  }

  // "the whole arena" covers arena items and arena-only songs; bundle songs are better value in a bundle
  const wholeArena = () => state.items.filter((i) => i.type === 'item' || i.arenaOnly);
  function renderAll() {
    const box = $('[data-all]');
    const all = wholeArena();
    if (all.length < 2) { box.hidden = true; return; }
    const sum = all.reduce((t, i) => t + i.price, 0);
    const price = window.pjzAllPrice(all);
    box.hidden = false;
    box.innerHTML = `<p>Want everything exclusive to the arena? <b>${all.length} pieces</b> for ${price < sum ? `<s>${naira(sum)}</s> ` : ''}<b>${naira(price)}</b></p><button class="btn btn--ghost" type="button" data-buy-all>Get the whole arena</button>`;
  }

  function total() { return state.items.filter((i) => state.picked.has(i.key)).reduce((t, i) => t + i.price, 0); }
  function renderCart() {
    const n = state.items.filter((i) => state.picked.has(i.key)).length;
    const bar = $('[data-cartbar]');
    bar.hidden = n === 0;
    $('[data-cart-count]').textContent = `${n} picked`;
    $('[data-cart-total]').textContent = naira(total());
    document.body.classList.toggle('has-cart', n > 0);
  }

  document.addEventListener('click', (e) => {
    const cat = e.target.closest('[data-cat]');
    if (cat) { state.cat = cat.dataset.cat; render(); return; }
    const pick = e.target.closest('[data-pick]');
    if (pick) {
      const li = pick.closest('[data-key]'), key = li.dataset.key;
      state.picked.has(key) ? state.picked.delete(key) : state.picked.add(key);
      saveCart();
      li.classList.toggle('is-picked', state.picked.has(key));
      pick.setAttribute('aria-pressed', String(state.picked.has(key)));
      renderCart();
      return;
    }
    if (e.target.closest('[data-cart-open]')) return openSheet('picked', e.target.closest('button'));
    if (e.target.closest('[data-buy-all]')) return openSheet('all', e.target.closest('button'));
    if (e.target.closest('[data-install]')) return openSheet('install', e.target.closest('button'));
  });

  /* ---------- checkout sheet ---------- */
  const sheet = $('[data-sheet]'), form = $('[data-sheet-form]'), emailIn = $('#f-email');
  const submit = $('[data-sheet-submit]'), errBox = $('[data-sheet-err]'), errEmail = $('[data-err-email]');
  let mode = 'picked', opener = null;

  function openSheet(m, from) {
    mode = m; opener = from || null;
    let lines, amount, title;
    if (m === 'install') {
      amount = state.settings.install_price ?? 1500;
      lines = [{ title: 'One-on-one installation help with Pjazz (WhatsApp)', price: amount }];
      title = 'Installation help';
    } else if (m === 'all') {
      const all = wholeArena();
      const sum = all.reduce((t, i) => t + i.price, 0);
      amount = window.pjzAllPrice(all);
      lines = all.map((i) => ({ title: i.title, price: i.price }));
      title = 'The whole arena';
    } else {
      lines = state.items.filter((i) => state.picked.has(i.key)).map((i) => ({ title: i.title, price: i.price }));
      amount = total();
      title = 'Your picks';
    }
    $('[data-sheet-title]').textContent = title;
    $('[data-sheet-lines]').innerHTML = lines.map((l) => `<li><span>${esc(l.title)}</span><b>${naira(l.price)}</b></li>`).join('');
    $('[data-sheet-total]').textContent = naira(amount);
    $('[data-phone-hint]').textContent = m === 'install' ? '(so Pjazz can reach you)' : '(optional, for support)';
    submit.textContent = `Pay ${naira(amount)} with ${window.pjzPayWith()}`;
    errBox.hidden = true; errEmail.hidden = true; emailIn.removeAttribute('aria-invalid');
    try { emailIn.value ||= localStorage.getItem('pjz-email') || ''; $('#f-name').value ||= localStorage.getItem('pjz-name') || ''; } catch {}
    sheet.showModal();
    window.pjzTrack && window.pjzTrack('InitiateCheckout', { value: amount, currency: window.pjzCur(), content_name: title, num_items: lines.length, content_type: 'product' });
    setTimeout(() => (emailIn.value ? submit : $('#f-name')).focus({ preventScroll: true }), 60);
  }
  $('[data-sheet-close]').addEventListener('click', () => sheet.close());
  sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
  sheet.addEventListener('close', () => opener && opener.focus({ preventScroll: true }));

  const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
  function checkEmail() {
    const ok = validEmail(emailIn.value);
    errEmail.hidden = ok; errEmail.textContent = ok ? '' : 'Enter an email like name@gmail.com. Your receipt and library link go there.';
    ok ? emailIn.removeAttribute('aria-invalid') : emailIn.setAttribute('aria-invalid', 'true');
    return ok;
  }
  emailIn.addEventListener('blur', () => { if (emailIn.value) checkEmail(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!checkEmail()) { emailIn.focus(); return; }
    const base = { email: emailIn.value.trim(), name: $('#f-name').value.trim(), phone: $('#f-phone').value.trim() };
    try { localStorage.setItem('pjz-email', base.email); localStorage.setItem('pjz-name', base.name); } catch {}
    let payload;
    base.currency = window.pjzCur();
    if (mode === 'install') payload = { ...base, kind: 'install' };
    else if (mode === 'all') payload = { ...base, kind: 'custom', all: true };
    else {
      const picked = state.items.filter((i) => state.picked.has(i.key));
      payload = { ...base, kind: 'custom', items: picked.filter((i) => i.type === 'item').map((i) => i.id), songs: picked.filter((i) => i.type === 'song').map((i) => i.id) };
    }
    errBox.hidden = true;
    submit.disabled = true; submit.classList.add('is-loading');
    try {
      const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || 'Something went wrong. Try again.');
      if (mode !== 'install') { try { localStorage.removeItem('pjz-cart'); } catch {} }
      location.href = data.url;
      return;
    } catch (err) {
      errBox.textContent = err.message === 'Failed to fetch' ? 'You seem to be offline. Check your connection and try again.' : err.message;
      errBox.hidden = false;
    }
    submit.disabled = false; submit.classList.remove('is-loading');
  });

  if (forInstall) {
    // scroll to the "Stuck installing?" section behind the window, then open the booking window
    const go = () => { document.querySelector('[data-install]')?.closest('section')?.scrollIntoView({ block: 'center' }); openSheet('install'); };
    // after the catalogue has loaded, so the window shows the price set in admin
    window.pjzLoad().catch(() => {}).then(() => setTimeout(go, 150));
  }
})();
