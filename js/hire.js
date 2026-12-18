/* pjazzstudios: hire request form */
(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const form = $('[data-hire]');
  let site = {};
  window.pjzLoad().then((d) => (site = d.site || {})).catch(() => {});

  const songLabel = $('[data-song-label]');
  form.addEventListener('change', (e) => {
    if (e.target.name === 'kind') songLabel.textContent = e.target.value === 'track' ? 'Working title or idea' : 'Song title and artist';
  });
  try { $('#h-name').value = localStorage.getItem('pjz-name') || ''; $('#h-email').value = localStorage.getItem('pjz-email') || ''; } catch {}

  const err = (id, msg) => { const p = document.getElementById(id); p.textContent = msg || ''; p.hidden = !msg; };
  const fieldErr = (input, id, msg) => { err(id, msg); msg ? input.setAttribute('aria-invalid', 'true') : input.removeAttribute('aria-invalid'); };
  const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  function check() {
    const f = new FormData(form);
    let first = null;
    const name = $('#h-name'), details = $('#h-details'), email = $('#h-email'), wa = $('#h-wa');
    if (!String(f.get('name')).trim()) { fieldErr(name, 'h-name-err', 'Tell Pjazz your name.'); first ||= name; } else fieldErr(name, 'h-name-err');
    if (String(f.get('details')).trim().length < 10) { fieldErr(details, 'h-details-err', 'Describe the work in a sentence or two.'); first ||= details; } else fieldErr(details, 'h-details-err');
    const e = String(f.get('email')).trim(), w = String(f.get('whatsapp')).trim();
    if (!e && !w) { err('h-email-err', 'Add a WhatsApp number or an email so Pjazz can reach you.'); first ||= wa; }
    else if (e && !validEmail(e)) { fieldErr(email, 'h-email-err', 'That email doesn’t look right. Check it, or use WhatsApp instead.'); first ||= email; }
    else { fieldErr(email, 'h-email-err'); }
    return first;
  }
  // clear errors as the visitor fixes them (re-checking on blur moved the Send button mid-tap)
  form.addEventListener('input', () => { if (form.dataset.tried) check(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    form.dataset.tried = '1';
    const bad = check();
    if (bad) { bad.focus(); return; }
    const body = Object.fromEntries(new FormData(form));
    const btn = $('[data-hire-submit]'), box = $('[data-hire-err]');
    box.hidden = true; btn.disabled = true; btn.classList.add('is-loading');
    try {
      const r = await fetch('/api/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || 'Something went wrong. Try again.');
      try { localStorage.setItem('pjz-name', body.name); if (body.email) localStorage.setItem('pjz-email', body.email); } catch {}
      form.hidden = true;
      const done = $('[data-hire-done]');
      done.hidden = false;
      $('[data-done-title]').textContent = `Thanks, ${String(body.name).split(' ')[0]}. Request sent.`;
      if (site.whatsapp) {
        const lines = [`Hi Pjazz, I just sent a ${body.kind === 'track' ? 'track' : 'stem'} request on pjazzstudios.`, body.song && `Song: ${body.song}`, body.song_key && `Key: ${body.song_key}`, body.deadline && `Needed: ${body.deadline}`, body.details && `Details: ${body.details}`].filter(Boolean);
        const a = $('[data-done-wa]');
        a.href = `https://wa.me/${String(site.whatsapp).replace(/\D/g, '')}?text=${encodeURIComponent(lines.join('\n'))}`;
        a.hidden = false;
      }
      done.focus();
      done.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (ex) {
      box.textContent = ex.message === 'Failed to fetch' ? 'You seem to be offline. Check your connection and try again.' : ex.message;
      box.hidden = false;
    }
    btn.disabled = false; btn.classList.remove('is-loading');
  });
})();
