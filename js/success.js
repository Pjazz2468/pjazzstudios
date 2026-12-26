(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  const ref = params.get('reference') || params.get('trxref') || params.get('tx_ref') || ''; // Paystack or Flutterwave
  let cur = 'NGN';
  const naira = (n) => (window.pjzMoney ? window.pjzMoney(n, cur) : '₦' + Number(n).toLocaleString('en-NG'));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let site = {};

  const show = (name) => document.querySelectorAll('[data-state]').forEach((el) => (el.hidden = el.dataset.state !== name));
  const wa = (text) => (site.whatsapp ? `https://wa.me/${String(site.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(text)}` : '');

  (window.pjzLoad ? window.pjzLoad().then((d) => (site = d.site || {})) : Promise.resolve()).catch(() => {}).finally(verify);

  let tries = 0;
  async function verify() {
    show('checking');
    if (!ref) return fail('This page needs a payment reference. If you just paid, open the link from your payment receipt or message us.');
    try {
      const r = await fetch(`/api/verify?reference=${encodeURIComponent(ref)}`, { cache: 'no-store' });
      const data = await r.json().catch(() => ({}));
      if (r.ok && data.ok) return paid(data);
      if (data.retry && tries < 5) { tries++; return setTimeout(verify, 2500); }
      fail(data.error || 'Something went wrong while checking your payment.');
    } catch {
      if (tries < 3) { tries++; return setTimeout(verify, 2500); }
      fail('We could not reach the server. Check your connection and try again.');
    }
  }

  function paid(d) {
    cur = d.currency || 'NGN';
    show('paid');
    const first = (d.name || '').split(' ')[0];
    $('[data-paid-title]').textContent = first ? `You’re in, ${first}.` : 'You’re in.';
    const install = d.kind === 'install';
    const hirePart = d.kind === 'hire' && ((d.lines || []).find((l) => l.type === 'hire') || {}).part;
    $('[data-paid-lede]').textContent = install
      ? 'Your installation session is paid for. Message Pjazz on WhatsApp to book a time.'
      : hirePart === 'deposit' ? 'Your deposit is in, so Pjazz can start. Follow your job in your library; you’ll pay the balance there when it’s ready.'
      : hirePart ? 'You’re all paid up. Your files appear in your library as soon as Pjazz delivers (straight away if he already has).'
      : 'Here’s what you bought. Everything is waiting in your library.';
    $('[data-lines]').innerHTML = (d.lines || []).map((l) => `<li><span>${esc(l.title)}</span><b>${l.price ? naira(l.price) : 'Free'}</b></li>`).join('');
    if (d.email) $('[data-paid-email]').textContent = d.email;
    $('[data-ref]').textContent = d.reference;
    const lib = $('[data-library]');
    lib.href = d.library;
    if (install) {
      const link = wa(`Hi Pjazz, I paid for installation help. My payment reference is ${d.reference}. When can we do it?`);
      const btn = $('[data-install-wa]');
      if (link) { btn.href = link; btn.hidden = false; btn.classList.replace('btn--ghost', 'btn--big'); lib.classList.replace('btn--big', 'btn--ghost'); }
    }
    const slot = document.querySelector('[data-install-slot]');
    if (slot) slot.dataset.ready = '1';
    if (window.pjzInstall) window.pjzInstall.render();
    // Meta Pixel: one Purchase per payment reference (refreshing this page doesn't count it twice)
    try {
      if (!localStorage.getItem(`pjz-px-${d.reference}`) && window.pjzTrack) {
        const value = (d.lines || []).reduce((t, l) => t + (Number(l.price) || 0), 0);
        window.pjzTrack('Purchase', { value, currency: cur, content_ids: (d.lines || []).map((l) => String(l.id || l.title)), content_type: 'product', num_items: (d.lines || []).length }, d.reference);
        localStorage.setItem(`pjz-px-${d.reference}`, '1');
      }
    } catch {}
    try {
      localStorage.setItem('pjz-library', d.library);
      localStorage.setItem('pjz-last-purchase', JSON.stringify({ ref: d.reference, kind: d.kind, at: Date.now() }));
    } catch {}
  }

  function fail(msg) {
    show('error');
    $('[data-error-msg]').textContent = msg;
    const link = wa(`Hi Pjazz, I paid on pjazzstudios but couldn't get my purchase. Reference: ${ref || '(none)'}`);
    const btn = $('[data-wa]');
    if (link) btn.href = link; else btn.hidden = true;
  }
  $('[data-retry]').addEventListener('click', () => { tries = 0; verify(); });
})();
