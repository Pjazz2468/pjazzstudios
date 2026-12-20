/* pjazzstudios: the installed-app shell.
 * When the site runs as an installed app (home screen / dock), <html> gets .is-app and:
 *  - phones: a bottom tab bar (Library · Stage · Shop) on every page
 *  - laptops: a sidebar on the app pages (library, stage); shop pages get a "My library" button
 *  - app pages (body[data-app-page]) drop the website header and footer
 * In a normal browser tab none of this runs, so the site looks exactly as before.
 * Loaded in <head> (not deferred) so the class is set before the first paint.
 */
(() => {
  'use strict';
  const q = new URLSearchParams(location.search);
  try { if (q.get('source') === 'app') sessionStorage.setItem('pjz-app', '1'); } catch {}
  let flag = false;
  try { flag = sessionStorage.getItem('pjz-app') === '1'; } catch {}
  const on = flag || navigator.standalone === true
    || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  window.pjzApp = { on };
  if (!on) return;
  document.documentElement.classList.add('is-app');

  const I = {
    lib: '<path d="M4 5.5h4v13H4zM10 5.5h4v13h-4zM16.2 6.2l3.6-1 3 12.6-3.6 1z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    stage: '<path d="M9 6.5h11M9 12h11M9 17.5h11" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="4.5" cy="6.5" r="1.4" fill="currentColor"/><circle cx="4.5" cy="12" r="1.4" fill="currentColor"/><circle cx="4.5" cy="17.5" r="1.4" fill="currentColor"/>',
    shop: '<path d="M5 8h14l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8" fill="none" stroke="currentColor" stroke-width="1.8"/>',
    wa: '<path d="M4.2 19.8l1.1-3.9A8.2 8.2 0 1 1 8.4 19z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>',
    ext: '<path d="M14 5h5v5M19 5l-8 8M17 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 4 18.5v-10A1.5 1.5 0 0 1 5.5 7H10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  };
  const svg = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || '') ?? d; } catch { return d; } };

  let waHref = '';
  const path = location.pathname.replace(/\/$/, '') || '/';
  const tab = path === '/library' ? 'lib' : path === '/stage' ? 'stage' : 'shop';
  // the library link keeps the buyer's private token
  const libHref = () => { const saved = read('pjz-library-path', ''); return typeof saved === 'string' && saved.startsWith('/library') ? saved : '/library'; };
  try { const l = localStorage.getItem('pjz-library'); if (l) localStorage.setItem('pjz-library-path', JSON.stringify(new URL(l).pathname + new URL(l).search)); } catch {}

  function tabs() {
    const items = [['lib', 'Library', libHref()], ['stage', 'Stage', '/stage'], ['shop', 'Shop', '/']];
    return `<nav class="apptabs" aria-label="App">${items.map(([k, label, href]) =>
      `<a href="${esc(href)}"${k === tab ? ' aria-current="page"' : ''}>${svg(k === 'lib' ? 'lib' : k)}<span>${label}</span></a>`).join('')}</nav>`;
  }

  function side() {
    const sets = read('pjz-setlists', []).filter((s) => s && s.id).slice(0, 8);
    const me = read('pjz-me', {});
    const here = location.hash.replace(/^#/, '');
    return `<aside class="appside" aria-label="App">
      <a class="appside__brand" href="${esc(libHref())}"><img src="/assets/app/icon-192.png" alt="" width="32" height="32"><b>pjazzstudios</b></a>
      <a class="appside__link" href="${esc(libHref())}"${tab === 'lib' ? ' aria-current="page"' : ''}>${svg('lib')}Library</a>
      <a class="appside__link" href="/stage"${tab === 'stage' && !here ? ' aria-current="page"' : ''}>${svg('stage')}Stage mode</a>
      ${sets.length ? `<p class="appside__h">Set lists</p>${sets.map((s) => `<a class="appside__sub" href="/stage#set/${esc(s.id)}"${here === `set/${s.id}` ? ' aria-current="page"' : ''}>${esc(s.name)}</a>`).join('')}` : ''}
      <div class="appside__foot">
        <a class="appside__link" href="/">${svg('shop')}Shop stems${svg('ext', 'appside__ext')}</a>
        ${waHref ? `<a class="appside__link" href="${esc(waHref)}" target="_blank" rel="noopener">${svg('wa')}Help on WhatsApp</a>` : ''}
        ${me.email ? `<div class="appside__me"><span class="appavatar">${esc((me.name || me.email)[0].toUpperCase())}</span><div><b>${esc((me.name || '').split(' ')[0] || 'My library')}</b><small>${esc(me.email)}</small></div></div>` : ''}
      </div>
    </aside>`;
  }

  function mount() {
    const page = document.body.hasAttribute('data-app-page');
    document.body.insertAdjacentHTML('beforeend', tabs());
    if (page) {
      document.body.insertAdjacentHTML('afterbegin', side());
    } else {
      // shop pages on a laptop: a way back into the app
      document.body.insertAdjacentHTML('beforeend', `<a class="appback" href="${esc(libHref())}">${svg('lib')}My library</a>`);
    }
    if (window.pjzLoad) window.pjzLoad().then(({ site }) => {
      if (site && site.whatsapp) { waHref = `https://wa.me/${String(site.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent('Hi Pjazz, a question about my library.')}`; window.pjzApp.refresh(); }
    }).catch(() => {});
  }
  // set lists change inside the app: keep the sidebar in step
  window.pjzApp.refresh = () => {
    const old = document.querySelector('.appside');
    if (old) { old.insertAdjacentHTML('afterend', side()); old.remove(); }
  };
  addEventListener('hashchange', () => window.pjzApp.refresh());
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
