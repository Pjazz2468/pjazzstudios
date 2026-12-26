/* pjazzstudios: paying for custom work (/pay?j=<link token>), the link Pjazz sends on WhatsApp.
 * The client pays in full, or a 50% deposit now and the balance when the work is ready. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const naira = (n) => window.pjzMoney(n, (job && job.currency) || 'NGN'); // the job's own currency
  const box = $('[data-pay]');
  const token = new URLSearchParams(location.search).get('j') || '';
  var job = null; let plan = 'full';

  const problem = (msg) => { box.innerHTML = `<h1 class="sp-title">Payment link</h1><p class="pay__msg">${esc(msg)}</p><a class="btn btn--big" href="/hire">Hire Pjazz</a>`; };
  if (!/^[a-f0-9]{24,64}$/.test(token)) return problem('This payment link is incomplete. Open the full link Pjazz sent you on WhatsApp.');

  fetch(`/api/hire?j=${encodeURIComponent(token)}`, { cache: 'no-store' }).then(async (r) => {
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return problem(d.error || 'We couldn’t open this payment link.');
    job = d; render();
  }).catch(() => problem('We couldn’t reach the server. Check your connection and refresh this page.'));

  function render() {
    const j = job;
    const head = `
      <p class="pay__kick">Custom work${j.firstName ? ` for ${esc(j.firstName)}` : ''}</p>
      <div class="pay__job">
        <h1 class="pay__title">${esc(j.title)}</h1>
        ${j.description ? `<p>${esc(j.description)}</p>` : ''}
        ${j.due ? `<p class="pay__due">Ready by ${esc(j.due)}</p>` : ''}
        <span class="pay__price">${naira(j.price)}</span>
      </div>`;
    if (j.balance <= 0) {
      box.innerHTML = head + `<p class="pay__msg"><b>Paid in full.</b> Your files appear in your library as soon as Pjazz delivers.</p><a class="btn btn--big" href="/library">Open my library</a>`;
      return;
    }
    const balanceOnly = j.paid > 0;
    if (balanceOnly) plan = 'balance'; else if (!j.canDeposit) plan = 'full';
    const choice = balanceOnly ? `
      <div class="pay__bal"><span>Paid so far <b>${naira(j.paid)}</b></span><span>Balance <b>${naira(j.balance)}</b></span></div>
      <p class="pay__msg">${j.delivered ? 'Your work is ready. Pay the balance to unlock your files.' : 'Pay the balance now or when your work is ready. Your files unlock once it’s paid.'}</p>`
      : j.canDeposit ? `
      <h2 class="pay__h">How would you like to pay?</h2>
      <div class="pay__choice" role="radiogroup" aria-label="How to pay">
        <button type="button" role="radio" class="pay__opt" data-plan="full" aria-checked="${plan === 'full'}"><i></i><span><b>Pay in full</b><small>Pay once now. Your files unlock as soon as Pjazz delivers.</small><em>${naira(j.price)} now</em></span></button>
        <button type="button" role="radio" class="pay__opt" data-plan="deposit" aria-checked="${plan === 'deposit'}"><i></i><span><b>50% deposit</b><small>Pay half to start. Pay the rest when your work is ready; your files unlock then.</small><em>${naira(j.deposit)} now · ${naira(j.price - j.deposit)} later</em></span></button>
      </div>` : '';
    box.innerHTML = head + choice + `
      <form class="pay__form" data-form novalidate>
        <label class="pay__field"><span>Your name</span><input name="name" autocomplete="name" maxlength="120"></label>
        <label class="pay__field"><span>Email <small>(your receipt and library link go here)</small></span><input name="email" type="email" inputmode="email" autocomplete="email" required maxlength="254" value="${esc(j.email || '')}"></label>
        <p class="pay__err" role="alert" data-err hidden></p>
        <button class="btn btn--big pay__go" type="submit" data-go></button>
        <p class="pay__fine">🔒 Payments go through ${via()}. Hire jobs are non-refundable once work has started.</p>
      </form>`;
    try { const f = box.querySelector('[name=name]'); f.value = localStorage.getItem('pjz-name') || (j.firstName || ''); } catch {}
    label();
    box.querySelectorAll('[data-plan]').forEach((b) => b.addEventListener('click', () => { plan = b.dataset.plan; box.querySelectorAll('[data-plan]').forEach((x) => x.setAttribute('aria-checked', String(x === b))); label(); }));
    box.querySelector('[data-form]').addEventListener('submit', pay);
  }

  const via = () => (job.currency && job.currency !== 'NGN' ? 'Flutterwave' : 'Paystack');
  function amount() { return plan === 'deposit' ? job.deposit : job.balance; }
  function label() {
    const go = box.querySelector('[data-go]'); if (!go) return;
    go.textContent = plan === 'deposit' ? `Pay ${naira(job.deposit)} deposit with ${via()}` : plan === 'balance' ? `Pay ${naira(job.balance)} balance with ${via()}` : `Pay ${naira(job.balance)} with ${via()}`;
  }

  async function pay(e) {
    e.preventDefault();
    const f = new FormData(e.target), err = box.querySelector('[data-err]'), go = box.querySelector('[data-go]');
    const email = String(f.get('email') || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = 'Enter an email like name@gmail.com. Your receipt and library link go there.'; err.hidden = false; return; }
    err.hidden = true; go.disabled = true; go.classList.add('is-loading');
    try { localStorage.setItem('pjz-email', email); localStorage.setItem('pjz-name', String(f.get('name') || '').trim()); } catch {}
    window.pjzTrack && window.pjzTrack('InitiateCheckout', { value: amount(), currency: job.currency || 'NGN', content_name: job.title, content_type: 'product' });
    try {
      const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'hire', token, plan, email, name: String(f.get('name') || '').trim() }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.url) throw new Error(d.error || 'Something went wrong. Try again.');
      location.href = d.url;
    } catch (ex) {
      err.textContent = ex.message === 'Failed to fetch' ? 'You seem to be offline. Check your connection and try again.' : ex.message;
      err.hidden = false; go.disabled = false; go.classList.remove('is-loading');
    }
  }
})();
