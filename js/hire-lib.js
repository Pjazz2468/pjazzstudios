/* pjazzstudios: "Your custom work" (hire jobs) in the library page and the installed app.
 * window.pjzHire.html(jobs) -> markup; window.pjzHire.wire(el) -> play buttons (one file at a time). */
(() => {
  'use strict';
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let jobCur = 'NGN'; // set per job while drawing it
  const naira = (n) => (window.pjzMoney ? window.pjzMoney(n || 0, jobCur) : '₦' + Number(n || 0).toLocaleString('en-NG'));
  const svg = (d) => `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">${d}</svg>`;
  const I = {
    play: svg('<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'),
    pause: svg('<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/>'),
    down: svg('<path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'),
    lock: svg('<rect x="5" y="10.5" width="14" height="9.5" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke="currentColor" stroke-width="1.8"/>'),
    drive: svg('<path d="M8.5 4h7l5.5 9.5-3.5 6h-11L3 13.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 4l5.5 9.5H21M3 13.5h11l-3.5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>'),
  };
  const PILL = { delivered: ['Delivered', 'done'], ready: ['Ready', 'ready'], in_progress: ['In progress', 'prog'], unpaid: ['Waiting for payment', 'prog'] };

  function job(j) {
    jobCur = j.currency || 'NGN';
    const [label, tone] = PILL[j.status] || PILL.in_progress;
    const note = {
      ready: 'Pjazz has delivered your work. Pay the balance to unlock your files.',
      in_progress: j.balance > 0 ? `Deposit paid. Pjazz is working on it; pay the balance of ${naira(j.balance)} when it’s ready.` : 'Paid in full. Pjazz is working on it; your files will appear here.',
      unpaid: 'Not paid yet.',
    }[j.status];
    const files = (j.files || []).map((f, i) => f.locked
      ? `<li class="hl-file is-locked"><span class="hl-ic">${I.lock}</span><span class="hl-name"><b>${esc(f.name)}</b><small>Unlocks after the balance</small></span></li>`
      : `<li class="hl-file"><button type="button" class="hl-ic hl-play" data-hl-play="${i}" aria-label="Play ${esc(f.name)}">${I.play}</button><span class="hl-name"><b>${esc(f.name)}</b>${f.bytes ? `<small>${(f.bytes / 1048576).toFixed(1)} MB</small>` : ''}</span>${f.download ? `<a class="hl-dl" href="${esc(f.download)}" download aria-label="Download ${esc(f.name)}">${I.down}</a>` : ''}</li>`).join('');
    return `
      <article class="hl-job" data-hl-job="${esc(j.id)}">
        <div class="hl-top"><h3>${esc(j.title)}</h3><span class="hl-pill hl-pill--${tone}">${label}</span></div>
        ${j.description ? `<p class="hl-desc">${esc(j.description)}</p>` : ''}
        ${note ? `<p class="hl-note">${esc(note)}${j.status !== 'ready' && j.due ? ` Expected by ${esc(j.due)}.` : ''}</p>` : ''}
        ${j.balance > 0 && j.payLink && (j.status === 'ready' || j.status === 'in_progress') ? `<div class="hl-bal"><span><small>Balance</small><b>${naira(j.balance)}</b></span><a class="btn" href="${esc(j.payLink)}">Pay balance</a></div>` : ''}
        ${files ? `<ul class="hl-files" data-urls='${esc(JSON.stringify((j.files || []).map((f) => f.url || '')))}'>${files}</ul>` : ''}
        ${j.drive ? `<a class="btn btn--ghost hl-drive" href="${esc(j.drive)}" target="_blank" rel="noopener">${I.drive} Open in Google Drive</a>` : j.hasDrive && j.status === 'ready' ? `<p class="hl-note">${I.lock} A Google Drive folder unlocks with the files.</p>` : ''}
      </article>`;
  }

  let audio = null, current = null;
  function stop() { if (audio) audio.pause(); if (current) { current.innerHTML = I.play; current.setAttribute('aria-pressed', 'false'); } current = null; }
  function wire(el) {
    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-hl-play]'); if (!b) return;
      const urls = JSON.parse(b.closest('[data-urls]').dataset.urls || '[]'), url = urls[+b.dataset.hlPlay];
      if (!url) return;
      if (current === b) { stop(); return; }
      stop();
      window.pjzLoops && window.pjzLoops.stop && window.pjzLoops.stop();
      audio = audio || new Audio(); audio.src = url; audio.play().catch(() => stop());
      audio.onended = stop;
      current = b; b.innerHTML = I.pause; b.setAttribute('aria-pressed', 'true');
    });
  }
  window.pjzHire = { html: (jobs) => (jobs || []).map(job).join(''), wire, stop };
})();
