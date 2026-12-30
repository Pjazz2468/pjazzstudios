/* pjazzstudios: the waitlist for the new pjazzstudios (/sell). Each friend who joins through
 * someone's link moves them up 3 places. The total shows only once 50 people have joined. */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const form = $('[data-wl-form]'), box = $('[data-wl-box]');
  const COUNTRIES = ['Nigeria', 'Ghana', 'United Kingdom', 'United States', 'Canada', 'Ireland', 'Germany', 'Netherlands', 'Italy', 'France', 'Belgium', 'Spain', 'South Africa', 'Kenya', 'Uganda', 'Cameroon', 'Benin', 'Togo', 'United Arab Emirates', 'Australia', 'Other'];
  const BY_CODE = { NG: 'Nigeria', GH: 'Ghana', GB: 'United Kingdom', US: 'United States', CA: 'Canada', IE: 'Ireland', DE: 'Germany', NL: 'Netherlands', IT: 'Italy', FR: 'France', BE: 'Belgium', ES: 'Spain', ZA: 'South Africa', KE: 'Kenya', UG: 'Uganda', CM: 'Cameroon', BJ: 'Benin', TG: 'Togo', AE: 'United Arab Emirates', AU: 'Australia' };
  const ref = (new URLSearchParams(location.search).get('r') || '').toLowerCase();
  if (/^[a-z0-9]{6,12}$/.test(ref)) try { localStorage.setItem('pjz-wl-ref', ref); } catch {}
  const state = { role: '', sells: new Set(), ready: '', fee: '', hire: false };

  // the total, once it is worth showing
  fetch('/api/waitlist', { cache: 'no-store' }).then((r) => r.json()).then((d) => {
    if (d && d.count) { const el = $('[data-count]'); el.innerHTML = `<b>${Number(d.count).toLocaleString('en-NG')}</b> musicians have joined so far`; el.hidden = false; }
  }).catch(() => {});

  // already on the list on this device: show their place
  let mine = null; try { mine = JSON.parse(localStorage.getItem('pjz-wl') || 'null'); } catch {}
  if (mine && mine.code) {
    fetch(`/api/waitlist?code=${encodeURIComponent(mine.code)}`, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((d) => { if (d && d.position) done({ ...d, code: mine.code }); }).catch(() => {});
  }

  // country list, preselected from where the visitor is
  const sel = $('[data-country]');
  sel.innerHTML = COUNTRIES.map((c) => `<option>${c}</option>`).join('');
  fetch('/api/geo', { cache: 'no-store' }).then((r) => r.json()).then((d) => { if (BY_CODE[d.country]) sel.value = BY_CODE[d.country]; else if (d.country) sel.value = 'Other'; }).catch(() => {});
  try { form.name.value = localStorage.getItem('pjz-name') || ''; form.email.value = localStorage.getItem('pjz-email') || ''; } catch {}

  // chips
  form.querySelectorAll('[data-one]').forEach((g) => g.addEventListener('click', (e) => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    state[g.dataset.one] = b.dataset.v;
    g.querySelectorAll('[data-v]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    if (g.dataset.one === 'role') $('[data-seller]').hidden = b.dataset.v === 'buy';
  }));
  form.querySelectorAll('[data-many]').forEach((g) => g.addEventListener('click', (e) => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    const set = state[g.dataset.many]; set.has(b.dataset.v) ? set.delete(b.dataset.v) : set.add(b.dataset.v);
    b.setAttribute('aria-pressed', String(set.has(b.dataset.v)));
  }));
  form.querySelector('[data-toggle="hire"] button').addEventListener('click', (e) => { state.hire = !state.hire; e.currentTarget.setAttribute('aria-pressed', String(state.hire)); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('[data-err]'), go = $('[data-go]');
    const say = (m) => { err.textContent = m; err.hidden = false; };
    const name = form.name.value.trim(), email = form.email.value.trim();
    if (!name) return say('Tell us your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return say('Enter an email like name@gmail.com.');
    if (!state.role) return say('Choose whether you want to sell, buy or both.');
    if (state.role !== 'buy' && !state.sells.size) return say('Pick what you’d sell.');
    err.hidden = true; go.disabled = true; go.textContent = 'Saving your place…';
    let savedRef = ''; try { savedRef = localStorage.getItem('pjz-wl-ref') || ''; } catch {}
    try {
      const r = await fetch('/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        name, email, whatsapp: form.whatsapp.value.trim(), role: state.role, sells: [...state.sells], ready: state.ready, fee: state.fee, hire: state.hire,
        country: sel.value, ref: savedRef, website: form.website.value,
      }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.code) throw new Error(d.error || 'Something went wrong. Try again.');
      try { localStorage.setItem('pjz-wl', JSON.stringify({ code: d.code })); localStorage.setItem('pjz-name', name); localStorage.setItem('pjz-email', email); } catch {}
      if (!d.again) window.pjzTrack && window.pjzTrack('Lead', { content_name: 'Seller waitlist', content_category: state.role });
      done(d);
    } catch (ex) {
      say(ex.message === 'Failed to fetch' ? 'You seem to be offline. Check your connection and try again.' : ex.message);
      go.disabled = false; go.textContent = 'Join the waitlist';
    }
  });

  function done(d) {
    const link = `${location.origin}/sell?r=${d.code}`;
    const share = `I just joined the waitlist for the new pjazzstudios, where musicians can open their own store and sell stems, beats and loops. Join with my link: ${link}`;
    box.innerHTML = `
      <section class="wl-done">
        <p class="wl-done__hi">You’re on the list${d.first ? `, ${esc(d.first)}` : ''}!</p>
        <div class="wl-pos">#${Number(d.position).toLocaleString('en-NG')}</div>
        <p class="wl-done__p">Invite other musicians to move up. Every friend who joins through your link moves you up 3 places, and the first sellers get first access.</p>
        <div class="wl-link"><code>${esc(link.replace(/^https?:\/\//, ''))}</code><button class="btn btn--small" type="button" data-copy>Copy</button></div>
        <a class="btn btn--big wl-wa" href="https://wa.me/?text=${encodeURIComponent(share)}" target="_blank" rel="noopener">Share on WhatsApp</a>
        <div class="wl-steps"><div><span>Friends who joined through you</span><b>${Number(d.referrals || 0)}</b></div><div><span>Your place</span><b>#${Number(d.position).toLocaleString('en-NG')}</b></div></div>
      </section>`;
    box.querySelector('[data-copy]').addEventListener('click', async (e) => {
      try { await navigator.clipboard.writeText(link); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Select and copy'; }
    });
    box.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
})();
