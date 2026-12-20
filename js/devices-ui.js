/* pjazzstudios: the two-device limit, as the buyer sees it (website library and app library).
 *  pjzDevices.blocked(data, wa)  -> HTML for a device that was turned away
 *  pjzDevices.list(data)         -> HTML list of this library's devices with Remove buttons
 *  pjzDevices.wire(el, token, onChange) -> handles Remove clicks inside el
 */
(() => {
  'use strict';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ago = (iso) => {
    const d = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
    return d <= 0 ? 'used today' : d === 1 ? 'used yesterday' : d < 30 ? `used ${d} days ago` : `used ${new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`;
  };
  const PHONE = '<svg viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M11 17.5h2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const LAPTOP = '<svg viewBox="0 0 24 24"><rect x="4.5" y="5" width="15" height="10.5" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M2.5 19h19" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const LOCK = '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="9.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  const kindIcon = (label) => (/iPhone|iPad|Android/.test(label) ? PHONE : LAPTOP);

  function rows(devices, removable) {
    return devices.map((d) => `<li class="pd-row" data-device="${esc(d.id || '')}">
      <span class="pd-row__ic" aria-hidden="true">${kindIcon(d.label)}</span>
      <span class="pd-row__t"><b>${esc(d.label || 'A device')}${d.here ? ' <em>this one</em>' : ''}</b><small>${esc(ago(d.last_seen))}</small></span>
      ${removable && !d.here ? `<button type="button" class="pd-remove" data-remove-device="${esc(d.id)}">Remove</button>` : ''}
    </li>`).join('');
  }

  window.pjzDevices = {
    blocked(data, wa) {
      const help = wa ? wa('Hi Pjazz, my library says it is already open on 2 devices. Can you reset it?') : '';
      return `<section class="wrap pd-blocked">
        <span class="pd-blocked__ic" aria-hidden="true">${LOCK}</span>
        <h1 class="h2">This library is already open on ${data.limit || 2} devices</h1>
        <p>Each library link works on ${data.limit || 2} devices, so your stems stay yours.</p>
        <ul class="pd-list">${rows(data.devices || [], false)}</ul>
        <div class="pd-steps">
          <p><b>Switching phones?</b> Open your library on one of these devices, go to <b>Devices</b>, and remove the one you don’t use any more. Then come back here.</p>
          <p><b>Lost a phone?</b> Message Pjazz and he’ll free a slot for you.</p>
        </div>
        <div class="pd-acts">
          ${help ? `<a class="btn btn--big" href="${esc(help)}" target="_blank" rel="noopener">Message Pjazz on WhatsApp</a>` : ''}
          <a class="btn btn--ghost" href="/">Back to pjazzstudios</a>
        </div>
      </section>`;
    },
    list(data) {
      const n = (data.devices || []).length, limit = data.deviceLimit || 2;
      return `<p class="pd-sum">Open on ${n} of ${limit} devices. ${n < limit ? `You can open it on ${limit - n === 1 ? 'one more phone or computer' : `${limit - n} more devices`}.` : 'To use your library on a new phone or computer, remove one you don’t use.'}</p>
        <ul class="pd-list">${rows(data.devices || [], true)}</ul>`;
    },
    wire(el, token, onChange) {
      el.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-remove-device]'); if (!b) return;
        const row = b.closest('.pd-row');
        if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Tap again to remove'; b.classList.add('is-sure'); return; }
        b.disabled = true; b.textContent = 'Removing…';
        try {
          const r = await window.pjzLibraryFetch(token, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'remove-device', id: b.dataset.removeDevice }) });
          if (!r.ok) throw new Error();
          row.remove();
          onChange && onChange(b.dataset.removeDevice);
        } catch { b.disabled = false; b.textContent = 'Couldn’t remove. Try again'; }
      });
    },
  };
})();
