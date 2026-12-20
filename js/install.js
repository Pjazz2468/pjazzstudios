/* pjazzstudios: "Install the app" card (library and success pages).
 * Fills any [data-install-slot] element. Android/Chrome get a one-tap button (the browser's own
 * install prompt); iPhone/iPad Safari get the Share → Add to Home Screen steps; installed apps see nothing.
 */
(() => {
  'use strict';
  const standalone = (window.pjzApp && window.pjzApp.on) || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const iosSafari = ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  let deferred = null;

  const shareIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" style="display:inline-block;vertical-align:-3px"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M6 11v8.5h12V11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function card(inner) {
    return `<div class="install">
      <img class="install__icon" src="/assets/app/icon-192.png" alt="" width="56" height="56">
      <div class="install__body">
        <b>Install the pjazzstudios app</b>
        <p>Keep your stems one tap away on stage, and play songs you’ve saved even without internet.</p>
        ${inner}
      </div>
      <button type="button" class="install__x" data-install-dismiss aria-label="Not now"><svg aria-hidden="true" width="18" height="18"><use href="#i-close"/></svg></button>
    </div>`;
  }

  function render() {
    const slots = document.querySelectorAll('[data-install-slot]');
    if (!slots.length) return;
    let dismissed = false;
    try { dismissed = Date.now() - Number(localStorage.getItem('pjz-install-dismissed') || 0) < 3 * 864e5; } catch {}
    slots.forEach((slot) => {
      if (standalone || (dismissed && !slot.hasAttribute('data-install-always'))) { slot.hidden = true; return; }
      if (slot.closest('.done__main') && !slot.dataset.ready) { slot.hidden = true; return; } // success page: only after payment is confirmed
      let html = '';
      if (deferred) {
        html = card('<button type="button" class="btn install__btn" data-install-go>Install the app</button>');
      } else if (iosSafari) {
        html = card(`<ol class="install__steps"><li>Tap the Share button ${shareIcon} at the bottom of Safari</li><li>Choose <b>Add to Home Screen</b>, then <b>Add</b></li></ol>`);
      } else if (ios) {
        html = card('<p class="install__note">Open this page in <b>Safari</b>, then tap Share → <b>Add to Home Screen</b>.</p>');
      } else if (/Android/.test(ua)) {
        html = card('<p class="install__note">Open your browser menu (⋮) and choose <b>Install app</b> or <b>Add to Home screen</b>.</p>');
      }
      slot.innerHTML = html;
      slot.hidden = !html;
    });
  }

  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; render(); });
  addEventListener('appinstalled', () => { deferred = null; document.querySelectorAll('[data-install-slot]').forEach((s) => (s.hidden = true)); });
  document.addEventListener('click', async (e) => {
    if (e.target.closest('[data-install-go]') && deferred) {
      deferred.prompt();
      const { outcome } = await deferred.userChoice.catch(() => ({}));
      if (outcome === 'accepted') document.querySelectorAll('[data-install-slot]').forEach((s) => (s.hidden = true));
      deferred = null;
    }
    if (e.target.closest('[data-install-dismiss]')) {
      try { localStorage.setItem('pjz-install-dismissed', String(Date.now())); } catch {}
      e.target.closest('[data-install-slot]').hidden = true;
    }
  });

  window.pjzInstall = { render, standalone };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
})();
