// Generates hand-wobbled adire motif tiles (oniko tied circles, ladder bands, stitches)
// plus a dye-mottle overlay. Run: node assets/cloth/build-cloth.mjs
import { writeFileSync } from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
let seed = 20261225;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const f = (n) => n.toFixed(1);

// a circle drawn by hand: radius drifts, start point varies, ends overlap slightly like a tied thread
function wobbleCircle(cx, cy, r, jitter = 0.09) {
  const steps = 18, a0 = rnd() * Math.PI * 2;
  const pts = [];
  const k = [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1];
  for (let i = 0; i <= steps + 1; i++) {
    const a = a0 + (i / steps) * Math.PI * 2;
    const rr = r * (1 + jitter * (k[0] * Math.sin(a * 2 + k[1]) * 0.6 + (rnd() - 0.5) * 0.8));
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [nx, ny] = pts[i + 1];
    d += ` Q${f(x)},${f(y)} ${f((x + nx) / 2)},${f((y + ny) / 2)}`;
  }
  return d;
}
function wobbleLine(x1, y1, x2, y2, amp = 1.6) {
  const n = 6; let d = `M${f(x1)},${f(y1)}`;
  for (let i = 1; i <= n; i++) {
    const t = i / n, x = x1 + (x2 - x1) * t + (rnd() - 0.5) * amp, y = y1 + (y2 - y1) * t + (rnd() - 0.5) * amp;
    d += ` L${f(x)},${f(y)}`;
  }
  return d;
}
const bleed = (id, scale = 2.2) => `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${Math.floor(rnd() * 99)}"/><feDisplacementMap in="SourceGraphic" scale="${scale}"/></filter>`;
const svg = (w, h, body, defs = '') => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${body}</svg>\n`;

function oniko(color, op, name) {
  const W = 192, cells = 3, c = W / cells; let g = '';
  for (let i = 0; i < cells; i++) for (let j = 0; j < cells; j++) {
    const cx = c * i + c / 2 + (rnd() - 0.5) * 6, cy = c * j + c / 2 + (rnd() - 0.5) * 6;
    const r = 20 + rnd() * 5;
    g += `<path d="${wobbleCircle(cx, cy, r)}"/><path d="${wobbleCircle(cx, cy, r * 0.55, 0.14)}"/>`;
    g += `<circle cx="${f(cx + (rnd() - .5) * 2)}" cy="${f(cy + (rnd() - .5) * 2)}" r="${f(2.6 + rnd() * 1.4)}" fill="${color}" stroke="none"/>`;
    // the thread ties: little radial ticks
    for (let t = 0; t < 4; t++) { const a = rnd() * 6.28; g += `<path d="M${f(cx + Math.cos(a) * r * 1.12)},${f(cy + Math.sin(a) * r * 1.12)} l${f(Math.cos(a) * 4)},${f(Math.sin(a) * 4)}"/>`; }
  }
  writeFileSync(dir + name, svg(W, W, `<g fill="none" stroke="${color}" stroke-opacity="${op}" fill-opacity="${op}" stroke-width="2" stroke-linecap="round" filter="url(#b)">${g}</g>`, bleed('b')));
}
function ladder(color, op, name) {
  const W = 160, H = 96; let g = '';
  for (const x0 of [14, 94]) {
    g += `<path d="${wobbleLine(x0, -2, x0, H + 2)}"/><path d="${wobbleLine(x0 + 30, -2, x0 + 30, H + 2)}"/>`;
    for (let y = 8; y < H; y += 16) g += `<path d="${wobbleLine(x0 + 2, y + (rnd() - .5) * 2, x0 + 28, y + (rnd() - .5) * 2, 1)}"/>`;
  }
  for (let y = 4; y < H; y += 12) g += `<circle cx="${f(66 + (rnd() - .5) * 3)}" cy="${f(y + (rnd() - .5) * 2)}" r="1.8" fill="${color}" stroke="none"/>`;
  for (let y = 0; y < H; y += 24) g += `<path d="${wobbleLine(140, y, 156, y + 12, 1)} ${wobbleLine(156, y + 12, 140, y + 24, 1).replace('M', 'L')}"/>`;
  writeFileSync(dir + name, svg(W, H, `<g fill="none" stroke="${color}" stroke-opacity="${op}" fill-opacity="${op}" stroke-width="2" stroke-linecap="round" filter="url(#b)">${g}</g>`, bleed('b')));
}
function stitch(color, op, name) {
  const W = 120; let g = '';
  for (let k = -1; k < 3; k++) {
    const off = k * 60;
    for (let t = 0; t < 120; t += 11) {
      const x = off + t + (rnd() - .5) * 2, y = 120 - t + (rnd() - .5) * 2;
      g += `<path d="M${f(x)},${f(y)} l${f(5 + rnd() * 2)},${f(-(5 + rnd() * 2))}"/>`;
    }
  }
  writeFileSync(dir + name, svg(W, W, `<g fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="2" stroke-linecap="round" filter="url(#b)">${g}</g>`, bleed('b', 1.6)));
}
// dye mottle: uneven uptake of the vat. Darken-only (never lighter than the ground, so text contrast
// can only improve) and streaked along the weave like dye that ran.
const mottleSvg = (alpha, seedN, freq) => svg(480, 480,
  `<rect width="480" height="480" filter="url(#m)"/>`,
  `<filter id="m" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="4" seed="${seedN}" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .02  0 0 0 0 .05  0 0 0 0 .16  0 0 0 ${alpha}"/></filter>`);
writeFileSync(dir + 'mottle.svg', mottleSvg('2.2 -.95', 7, '.004 .03'));
writeFileSync(dir + 'mottle-soft.svg', mottleSvg('1.4 -.62', 11, '.005 .036'));
const grain = svg(160, 160, `<rect width="160" height="160" filter="url(#g)"/>`,
  `<filter id="g"><feTurbulence type="fractalNoise" baseFrequency=".85 .35" numOctaves="2" seed="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .8  0 0 0 0 .85  0 0 0 0 1  0 0 0 .55 -.18"/></filter>`);
writeFileSync(dir + 'weave.svg', grain);

const R = '#b8c4f2', D = '#1b2c7a';
oniko(R, .2, 'oniko.svg'); oniko(R, .13, 'oniko-soft.svg'); oniko(D, .14, 'oniko-ink.svg');
ladder(R, .17, 'ladder.svg'); ladder(D, .13, 'ladder-ink.svg');
stitch(R, .16, 'stitch.svg');
console.log('cloth tiles written');
