import { writeFileSync } from 'node:fs';
const out = process.argv[2];
const SW = 9.5;
const ring = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="5.2" class="wm-dot"/><circle cx="${cx}" cy="${cy}" r="9.5" fill="none" stroke-width="2" class="wm-ring"/>`;
const R = 17;
const bowl = (x, gapDeg = null, half = 30) => {
  const cx = x + R, cy = 42;
  if (gapDeg === null) return `M${x},42 a17,17 0 1,0 34,0 a17,17 0 1,0 -34,0`;
  const rad = (d) => d * Math.PI / 180;
  const a0 = rad(gapDeg + half), a1 = rad(gapDeg - half + 360);
  const p = (a) => `${(cx + R * Math.cos(a)).toFixed(2)},${(cy + R * Math.sin(a)).toFixed(2)}`;
  return `M${p(a0)} A${R},${R} 0 1,1 ${p(a1)}`;
};
const G = {
  p: { w: 38, d: `M4,24 V86 M4,89 V89 ${bowl(5, 180, 52)}`.replace(' M4,89 V89','') },
  j: { w: 12, d: `M6,24 V74 Q6,86 -6,86`, x: () => ring(6, 7) },
  a: { w: 34, d: `${bowl(-2, 0, 52)} M34,24 V60` },
  z: { w: 30, d: `M1,24 H29 L1,60 H30` },
  s: { w: 28, d: `M27,30 C24,25.5 19,24 14,24 C7,24 2.5,27.5 2.5,33 C2.5,39.5 9,41 15,42 C22,43 27.5,45.5 27.5,51 C27.5,57 21.5,60 14.5,60 C8.5,60 3.5,57.5 1,53.5` },
  t: { w: 24, d: `M6,8 V50 Q6,60 16,60 H22 M15,24 H24` },
  u: { w: 34, d: `M0,24 V43 a16,16 0 0,0 25,13 M35,24 V60` },
  d: { w: 34, d: `${bowl(-2, 0, 52)} M34,2 V60` },
  i: { w: 8, d: `M4,24 V60`, x: () => ring(4, 7) },
  o: { w: 34, d: bowl(0), x: () => `<circle cx="17" cy="42" r="4.2" class="wm-dot"/>` },
};
const word = 'pjazzstudios';
const gap = { 'zz': 9, 'pj': 16, 'ja': 16 };
let x = 4, parts = [], extras = [];
for (let i = 0; i < word.length; i++) {
  const c = word[i], g = G[c];
  parts.push(`<path pathLength="1" transform="translate(${x} 0)" d="${g.d}"/>`);
  if (g.x) extras.push(`<g transform="translate(${x} 0)">${g.x()}</g>`);
  x += g.w + (gap[c + (word[i + 1] || '')] ?? 12);
}
const W = Math.round(x - 12 + 4), H = 92;
const inner = `<g class="wm-strokes" fill="none" stroke="currentColor" stroke-width="${SW}" stroke-linecap="round" stroke-linejoin="round">${parts.join('')}</g><g class="wm-extras" fill="currentColor" stroke="currentColor">${extras.join('')}</g>`;
const svg = (cls, title) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -4 ${W + 4} ${H + 6}" class="${cls}" role="img" aria-label="${title}"><title>${title}</title>${inner}</svg>`;
writeFileSync(`${out}/wordmark.svg`, svg('wordmark', 'pjazzstudios').replace('<svg ', '<svg style="color:#e9eefa" '));
writeFileSync(`${out}/wordmark.inline.html`, svg('wordmark', 'pjazzstudios'));
// Mark: oniko (tied circle) with the p inside, running-stitch ring
const mark = (bg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="pjazzstudios">${bg ? `<rect width="64" height="64" rx="14" fill="#141a4a"/>` : ''}<circle cx="32" cy="32" r="27" fill="none" stroke="#e9eefa" stroke-width="2.4" stroke-dasharray="4.2 3.4" stroke-linecap="round"/><g fill="none" stroke="#e9eefa" stroke-width="5.2" stroke-linecap="round"><path d="M21.5,19 V50"/><path d="M26.2,22.9 A10.5,10.5 0 1,1 26.2,36.1"/></g><circle cx="33" cy="29.5" r="2.6" fill="#c9372b"/></svg>`;
writeFileSync(`${out}/mark.svg`, mark(false));
writeFileSync(`${out}/favicon.svg`, mark(true));
console.log('width', W);
