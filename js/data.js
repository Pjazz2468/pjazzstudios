/* pjazzstudios: catalogue loader (classic script, shared by every public page).
 * Reads the live catalogue from Supabase with the publishable key; if that fails,
 * falls back to the JSON snapshot in /data so the shop never shows an empty page.
 * window.pjzLoad() -> Promise<{ bundles, stems, loops, site, settings, source }>
 * stems.songs holds songs only; loop packs (drum and percussion loops) come separately in `loops`,
 * each with its loops in `loops[i].loops` ({ name, bpm, timeSignature, url }).
 */
/* What to call the buyer's device in copy: phone, tablet or computer */
window.pjzDevice = (() => {
  const coarse = matchMedia('(pointer: coarse)').matches;
  if (!coarse) return 'computer';
  return Math.min(screen.width, screen.height) < 600 ? 'phone' : 'tablet';
})();

/* Library requests carry this device's id, so each library link opens on at most two devices.
 * kind uses only the browser's own report of an installed app (not the ?source=app hint). */
window.pjzLibraryFetch = (token, init = {}) => {
  let key = '';
  try { key = localStorage.getItem('pjz-device') || ''; } catch {}
  if (!/^[a-z0-9-]{16,64}$/.test(key)) {
    key = (crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')).toLowerCase();
    try { localStorage.setItem('pjz-device', key); } catch {}
  }
  // rough signature: same phone through Safari and through the installed app looks the same
  const os = (navigator.userAgent.match(/\(([^)]*)\)/) || [])[1] || '';
  const dims = [screen.width, screen.height].sort((a, b) => a - b).join('x');
  const raw = `${os}|${dims}|${devicePixelRatio}|${Intl.DateTimeFormat().resolvedOptions().timeZone || ''}`;
  let h = 2166136261;
  for (let i = 0; i < raw.length; i++) { h ^= raw.charCodeAt(i); h = Math.imul(h, 16777619); }
  const kind = (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) ? 'app' : 'browser';
  const headers = { ...(init.headers || {}), 'X-Pjz-Device': key, 'X-Pjz-Sig': (h >>> 0).toString(36), 'X-Pjz-Kind': kind };
  return fetch(`/api/library?t=${encodeURIComponent(token)}`, { cache: 'no-store', ...init, headers });
};

(() => {
  'use strict';
  const URL_ = 'https://loomjymonmulrxueaqkk.supabase.co';
  const KEY = 'sb_publishable_QVHezk1rCcaUghf0n7y0Ow_PekCW7fU';
  const rest = (path) => fetch(`${URL_}/rest/v1/${path}`, { headers: { apikey: KEY }, cache: 'no-store' })
    .then((r) => { if (!r.ok) throw new Error(path); return r.json(); });
  const json = (p) => fetch(p, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(p); return r.json(); });
  // Cloudinary previews are stored as full signed links; site-storage previews as a path in the previews bucket
  const previewUrl = (path) => (!path ? '' : /^https:\/\//.test(path) ? path : `${URL_}/storage/v1/object/public/previews/${path.split('/').map(encodeURIComponent).join('/')}`);

  /* ---- international prices (rules mirror lib/fx.js and lib/store.js; the server decides what is charged) ----
   * Nigerian visitors see naira and pay with Paystack; others see the $, £ or € prices set in admin and pay with
   * Flutterwave. A currency is offered only when all its prices are filled in. Visitors can switch (pjzSetCurrency). */
  const SYM = { NGN: '₦', USD: '$', GBP: '£', EUR: '€' };
  let CUR = 'NGN', S0 = {}, OFFERED = ['NGN'];
  const amt = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null; };
  const fx = (cur) => (S0.intl || {})[cur] || {};
  window.pjzCur = () => CUR;
  window.pjzCurrencies = () => OFFERED.slice();
  window.pjzPayWith = () => (CUR === 'NGN' ? 'Paystack' : 'Flutterwave');
  window.pjzMoney = (n, cur = CUR) => {
    const v = Number(n) || 0;
    if (cur === 'NGN') return '₦' + Math.round(v).toLocaleString('en-NG');
    return (SYM[cur] || '') + (Number.isInteger(v) ? v.toLocaleString('en-US') : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  };
  window.pjzSetCurrency = (c) => { try { localStorage.setItem('pjz-cur', c); } catch {} location.reload(); };
  const geo = () => {
    try { const g = sessionStorage.getItem('pjz-geo'); if (g) return Promise.resolve(g); } catch {}
    const ask = fetch('/api/geo', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : {})).then((d) => { const c = d.currency || 'NGN'; try { sessionStorage.setItem('pjz-geo', c); } catch {} return c; });
    return Promise.race([ask, new Promise((r) => setTimeout(() => r('NGN'), 2500))]).catch(() => 'NGN');
  };
  const saleLive = (s) => !!s.sale_active && (!s.sale_ends_at || new Date() < new Date(s.sale_ends_at));
  const ngnNow = (b, s) => (saleLive(s) && Number.isInteger(b.sale_price) ? b.sale_price : b.price);
  const ready = (cur, bundles, s) => {
    if (cur === 'NGN') return true;
    const d = (s.intl || {})[cur] || {};
    if (!amt(d.song) || !amt(d.install) || !amt(d.item)) return false;
    return bundles.every((b) => { const x = (b.intl || {})[cur] || {}; return !(ngnNow(b, s) > 0) || (amt(x.price) && (!(saleLive(s) && Number.isInteger(b.sale_price)) || amt(x.sale))); });
  };
  const aloneNgn = (song) => (Number.isInteger(song.price) ? song.price : song.tier !== 'custom' && Number.isInteger(S0.default_song_price) ? S0.default_song_price : null);
  // A song's price on its own in the custom arena: its own price, else the default single-song price
  // for bundle songs. Arena-only songs (tier 'custom') need their own price. null = not sold alone.
  window.pjzAlonePrice = (song) => { const n = aloneNgn(song); return n == null || CUR === 'NGN' ? n : amt((song.intl || {})[CUR]) ?? amt(fx(CUR).song); };
  window.pjzAlonePriceNgn = aloneNgn;
  window.pjzItemPrice = (item) => (CUR === 'NGN' ? item.price : amt((item.intl || {})[CUR]) ?? amt(fx(CUR).item));
  // "the whole arena": the naira price set in admin, or the same discount on the $/£/€ total
  window.pjzAllPrice = (all) => {
    const sum = Math.round(all.reduce((t, i) => t + i.price, 0) * 100) / 100, ngnAll = S0.custom_all_price;
    if (!Number.isInteger(ngnAll)) return sum;
    if (CUR === 'NGN') return ngnAll;
    const sumNgn = all.reduce((t, i) => t + (i.ngn || 0), 0);
    return sumNgn > 0 ? Math.max(1, Math.round((sum * ngnAll) / sumNgn)) : sum;
  };
  // wording that names Paystack or naira swaps to its international version (data-intl="…")
  const swapWords = () => { if (CUR !== 'NGN') document.querySelectorAll('[data-intl]').forEach((el) => { el.textContent = el.dataset.intl; }); };

  // currency switch: in every shop page's footer, and in [data-fx-switch] slots (data-fx-switch="intl": only abroad)
  const SHOP = ['/', '/index.html', '/stems', '/loops', '/song', '/custom'].includes(location.pathname);
  const drawSwitch = () => {
    if (OFFERED.length < 2 || document.documentElement.classList.contains('is-app')) return;
    const LABEL = { NGN: '₦ NGN', USD: '$ USD', GBP: '£ GBP', EUR: '€ EUR' };
    const slots = [...document.querySelectorAll('[data-fx-switch]')].filter((el) => el.dataset.fxSwitch !== 'intl' || CUR !== 'NGN');
    const foot = document.querySelector('footer.foot .foot__inner') || document.querySelector('footer.foot');
    if (SHOP && foot) { const d = document.createElement('div'); d.className = 'fx--foot'; foot.prepend(d); slots.push(d); }
    slots.forEach((el) => {
      el.classList.add('fx'); el.hidden = false;
      el.innerHTML = `<button type="button" class="fx__pill" aria-expanded="false">Prices in <b>${LABEL[CUR]}</b> <span>Change</span></button>
        <div class="fx__menu" role="group" aria-label="Show prices in" hidden>${OFFERED.map((c) => `<button type="button" data-cur="${c}" aria-pressed="${c === CUR}">${LABEL[c]}</button>`).join('')}</div>`;
      const pill = el.querySelector('.fx__pill'), menu = el.querySelector('.fx__menu');
      pill.addEventListener('click', () => { menu.hidden = !menu.hidden; pill.setAttribute('aria-expanded', String(!menu.hidden)); });
      menu.addEventListener('click', (e) => { const b = e.target.closest('[data-cur]'); if (b && b.dataset.cur !== CUR) window.pjzSetCurrency(b.dataset.cur); else if (b) { menu.hidden = true; pill.setAttribute('aria-expanded', 'false'); } });
    });
  };

  async function fromDb() {
    const [settingsRows, bundles, songs, tracks, where] = await Promise.all([
      rest('settings?select=*'),
      rest('bundles?select=*&order=sort'),
      rest('songs?select=*&published=is.true&order=sort,created_at'),
      rest('tracks?select=id,song_id,name,sort,preview_path,bpm,time_signature&order=sort'),
      geo(),
    ]);
    const s0 = settingsRows[0] || {};
    S0 = s0;
    OFFERED = ['NGN', 'USD', 'GBP', 'EUR'].filter((c) => ready(c, bundles, s0));
    let want = where; try { want = localStorage.getItem('pjz-cur') || where; } catch {}
    CUR = OFFERED.includes(want) ? want : 'NGN';
    const s = CUR === 'NGN' ? s0 : { ...s0, install_price: amt(fx(CUR).install) };
    const onDom = () => { swapWords(); drawSwitch(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onDom); else onDom();
    const bPrice = (b) => { if (CUR === 'NGN' || !(b.price > 0)) return b.price; return amt(((b.intl || {})[CUR] || {}).price); };
    const bSale = (b) => { if (!Number.isInteger(b.sale_price)) return undefined; if (CUR === 'NGN') return b.sale_price; return amt(((b.intl || {})[CUR] || {}).sale) ?? undefined; };
    packNames = Object.fromEntries(bundles.map((b) => [b.id, b.name]));
    const entry = (x) => {
      const t = tracks.filter((tr) => tr.song_id === x.id);
      return {
        id: x.id, slug: x.slug, title: x.title, artist: x.artist, cover: x.cover, trim: x.cover_trim,
        youtubeId: x.youtube_id, youtubeStart: x.youtube_start, referenceAudio: x.reference_audio,
        key: x.song_key, bpm: x.bpm, timeSignature: x.time_signature, lineup: x.lineup || [], notes: x.notes,
        kind: x.kind || 'stem', tier: x.tier, price: x.price, intl: x.intl || {}, stems: t.length || null,
        tracks: t.filter((tr) => tr.preview_path).map((tr) => ({ name: tr.name, url: previewUrl(tr.preview_path) })),
        // a loop pack lists every loop in it, with or without a preview
        loops: x.kind === 'loop' ? t.map((tr) => ({ name: tr.name, bpm: tr.bpm, timeSignature: tr.time_signature || '', url: previewUrl(tr.preview_path) })) : undefined,
        preview: '',
      };
    };
    return {
      source: 'db',
      settings: s,
      site: { whatsapp: s.whatsapp || '', email: s.email || '', tiktok: s.tiktok || '' },
      bundles: {
        currency: CUR,
        sale: { active: !!s.sale_active, name: s.sale_name || 'Sale', endsAt: s.sale_ends_at || null },
        bundles: bundles.map((b) => ({ id: b.id, name: b.name, summary: b.summary, price: bPrice(b), salePrice: bSale(b), includes: b.includes || [] })),
      },
      stems: { songs: songs.filter((x) => (x.kind || 'stem') !== 'loop').map(entry) },
      loops: songs.filter((x) => x.kind === 'loop').map(entry),
    };
  }

  async function fromJson() {
    const [bundles, stems, site] = await Promise.all([json('/data/bundles.json'), json('/data/stems.json'), json('/data/site.json').catch(() => ({}))]);
    S0 = { preview_seconds: 45, install_price: 1500 }; CUR = 'NGN';
    return { source: 'json', bundles, stems, loops: [], site, settings: S0 };
  }

  // the starter pack's name follows its Free / paid switch in admin (Free Pack, Almost Free Pack…)
  const BUNDLE_NAME = { free: 'the Free Pack', standard: 'Standard', premium: 'Premium' };
  let packNames = {};
  window.pjzPackName = (tier) => packNames[tier] || '';
  window.pjzBundleName = (tier) => (tier === 'free' && packNames.free ? `the ${packNames.free}` : BUNDLE_NAME[tier] || '');

  /* Meta Pixel (for Facebook / Instagram ads): loads only when admin → Settings has a Pixel ID.
   * window.pjzTrack(event, params, eventID) sends a standard event (PageView, ViewContent, InitiateCheckout, Lead, Purchase). */
  let pixelReady;
  const pixel = new Promise((ok) => (pixelReady = ok));
  function startPixel(id) {
    if (!/^[0-9]{5,20}$/.test(id || '')) return pixelReady(false);
    !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', id);
    window.fbq('track', 'PageView');
    pixelReady(true);
  }
  window.pjzTrack = (event, params = {}, eventID) => pixel.then((on) => { if (on && window.fbq) window.fbq('track', event, params, eventID ? { eventID } : undefined); });

  let cached = null;
  window.pjzLoad = () => (cached ||= fromDb().catch((err) => { console.warn('Catalogue database unreachable, using snapshot.', err); return fromJson(); }));
  window.pjzLoad().then((d) => startPixel(d.settings && d.settings.meta_pixel_id)).catch(() => pixelReady(false));
  window.pjzRest = rest;
  window.pjzSupabase = { url: URL_, key: KEY, previewUrl };
})();

/* Returning buyers: once this phone or computer has opened a library, the top button becomes "My library"
 * (instead of Buy Premium), so nobody has to hunt for their link again. */
document.addEventListener('DOMContentLoaded', () => {
  let lib = '';
  try { const u = new URL(localStorage.getItem('pjz-library') || '', location.origin); if (u.pathname === '/library' && /^[a-f0-9]{24,64}$/.test(u.searchParams.get('t') || '')) lib = u.pathname + u.search; } catch {}
  if (!lib || location.pathname === '/library') return;
  const btn = document.querySelector('.nav > .btn');
  if (btn) {
    const a = document.createElement('a');
    a.className = 'btn btn--small nav__lib'; a.href = lib; a.textContent = 'My library';
    btn.replaceWith(a);
  }
});

/* WhatsApp button on the shop pages: appears once the visitor scrolls past the first screen,
 * so it never covers the hero prices. Not in the library, stage mode or the installed app. */
document.addEventListener('DOMContentLoaded', () => {
  const shop = ['/', '/index.html', '/stems', '/loops', '/song', '/custom'].includes(location.pathname);
  if (!shop || document.documentElement.classList.contains('is-app')) return;
  window.pjzLoad().then((d) => {
    const n = String((d.site || {}).whatsapp || '').replace(/\D/g, '');
    if (!n) return;
    const a = document.createElement('a');
    a.className = 'pjz-wa'; a.target = '_blank'; a.rel = 'noopener';
    a.href = `https://wa.me/${n}?text=${encodeURIComponent('Hi Pjazz, I have a question before I buy on pjazzstudios.')}`;
    a.setAttribute('aria-label', 'Chat with Pjazz on WhatsApp');
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 19.8l1.1-3.9A8.2 8.2 0 1 1 8.4 19z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.2 8.6c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.1.3 0 .5.6 1.1 1.4 1.9 2.5 2.5.2.1.4.1.5 0l.6-.6c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.5.8-.6.4-1.5.6-2.6.2a8.7 8.7 0 0 1-4.6-4.6c-.4-1-.2-2 .1-2.6z" fill="currentColor"/></svg>';
    document.body.append(a);
    // hidden while the "Questions before you buy?" line is on screen, so there are never two WhatsApp buttons at once
    const ask = document.querySelector('[data-ask-wa]');
    const show = () => {
      a.classList.toggle('is-on', scrollY > innerHeight * 0.8);
      const r = ask && !ask.hidden ? ask.getBoundingClientRect() : null;
      a.classList.toggle('is-near', !!r && r.bottom > 0 && r.top < innerHeight);
    };
    addEventListener('scroll', show, { passive: true }); addEventListener('resize', show); show();
  }).catch(() => {});
});

/* phone menu: close after choosing a link or tapping elsewhere */
document.addEventListener('click', (e) => {
  document.querySelectorAll('.nav__more[open]').forEach((d) => {
    if (!d.contains(e.target) || e.target.closest('a')) d.removeAttribute('open');
  });
});

/* app install + offline: register the service worker (it keeps pages and saved stems on the phone) */
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
