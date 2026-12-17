(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const params = new URLSearchParams(location.search);
  const ref = params.get('reference') || params.get('trxref') || '';
  let site = {};

  const show = (name) => document.querySelectorAll('[data-state]').forEach((el) => (el.hidden = el.dataset.state !== name));
  const wa = (text) => (site.whatsapp ? `https://wa.me/${String(site.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(text)}` : '#');

  fetch('/data/site.json').then((r) => r.json()).then((s) => (site = s)).catch(() => {}).finally(verify);

  let tries = 0;
  async function verify() {
    show('checking');
    if (!ref) return fail('This page needs a payment reference. If you just paid, open the link from your Paystack receipt or message us.');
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
    show('paid');
    const first = (d.name || '').split(' ')[0];
    $('[data-paid-title]').textContent = first ? `You’re in, ${first}.` : 'You’re in.';
    $('[data-paid-lede]').textContent = `Your ${d.bundleName} is ready to download.`;
    if (d.email) $('[data-paid-email]').textContent = d.email;
    $('[data-ref]').textContent = d.reference;
    if (d.url) { $('[data-download]').href = d.url; }
    else { $('[data-download]').hidden = true; $('[data-nolink]').hidden = false; }
    try { localStorage.setItem('pjz-last-download', JSON.stringify({ ref: d.reference, bundle: d.bundle, at: Date.now() })); } catch {}
  }

  function fail(msg) {
    show('error');
    $('[data-error-msg]').textContent = msg;
    $('[data-wa]').href = wa(`Hi Pjazz, I paid for a bundle but couldn't get my download. Reference: ${ref || '(none)'}`);
  }
  $('[data-retry]').addEventListener('click', () => { tries = 0; verify(); });
})();
