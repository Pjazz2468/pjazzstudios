"""Two vertical videos (1080x1920). Each is an HTML scene with render(t) driven frame by frame."""
import pathlib
import build_designs as D

HERE = pathlib.Path(__file__).parent

ENGINE = r'''
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = { out: (x) => 1 - Math.pow(1 - x, 3), io: (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, back: (x) => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }, lin: (x) => x };
// keyframes: [[time, {o, x, y, s, r, blur}, easing], ...]
function anim(sel, kfs, t) {
  const els = document.querySelectorAll(sel); if (!els.length) return;
  let a = kfs[0], b = kfs[kfs.length - 1];
  for (let i = 0; i < kfs.length - 1; i++) if (t >= kfs[i][0] && t <= kfs[i + 1][0]) { a = kfs[i]; b = kfs[i + 1]; break; }
  if (t < kfs[0][0]) b = a; if (t > kfs[kfs.length - 1][0]) a = b;
  const f = a === b ? 0 : (ease[b[2] || 'out'])(clamp((t - a[0]) / (b[0] - a[0])));
  const v = (k, d) => { const x = a[1][k] ?? d, y = b[1][k] ?? x; return x + (y - x) * f; };
  const o = v('o', 1), x = v('x', 0), y = v('y', 0), s = v('s', 1), r = v('r', 0), bl = v('blur', 0);
  els.forEach((el) => { el.style.opacity = o; el.style.transform = `translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`; el.style.filter = bl ? `blur(${bl}px)` : 'none'; });
}
const show = (sel, on) => document.querySelectorAll(sel).forEach((e) => (e.style.visibility = on ? 'visible' : 'hidden'));
// a word-by-word reveal: words of `sel` rise in from `start`, `gap` seconds apart, and leave at `end`
function words(sel, start, gap, end, out = 0.35) {
  return (t) => document.querySelectorAll(sel + ' .w').forEach((w, i) => {
    const s = start + i * gap;
    const inn = ease.out(clamp((t - s) / 0.45)), go = clamp((t - end) / out);
    w.style.opacity = inn * (1 - go);
    w.style.transform = `translateY(${(1 - inn) * 60 - go * 30}px)`;
    w.style.filter = `blur(${(1 - inn) * 12 + go * 6}px)`;
  });
}
const split = (html) => html.split(' ').map((w) => `<span class="w">${w}</span>`).join(' ');
'''

VCSS = D.CSS + r'''
body{padding:0;background:#000;display:block}
.v{position:relative;width:1080px;height:1920px;overflow:hidden;background:radial-gradient(120% 70% at 30% 0%,#1d3a92 0%,var(--v900) 55%,var(--v950) 100%)}
.v .cloth{opacity:.32}
.abs{position:absolute;left:0;top:0;will-change:transform,opacity}
.w{display:inline-block;will-change:transform,opacity,filter}
.cap{position:absolute;left:70px;right:70px;text-align:center;font-family:Anybody;font-weight:880;font-stretch:112%;font-size:92px;line-height:1;letter-spacing:-.03em;text-wrap:balance}
.cap--sm{font-size:68px}
.sub{position:absolute;left:110px;right:110px;text-align:center;font-size:38px;line-height:1.35;color:var(--r2)}
.vphone{position:absolute}
.vphone .phone{position:relative;left:auto;top:auto}
.layer{position:absolute;inset:0}
.screenstack{position:relative;flex:1;display:block}
.screenstack img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top}
.tap{position:absolute;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;background:rgba(233,238,250,.35);box-shadow:0 0 0 6px rgba(233,238,250,.55);z-index:6}
.chips{position:absolute;display:flex;align-items:center;gap:22px}
.chips svg{width:64px;height:64px;color:var(--r3)}
.vprice{position:absolute;display:grid;padding:34px 40px;border-radius:34px;width:440px;background:rgba(11,23,63,.85);box-shadow:inset 0 0 0 2px var(--line),0 30px 70px -20px rgba(0,0,0,.8)}
.vprice small{font-size:30px;font-weight:700;color:var(--r3)}.vprice s{font-size:36px;color:var(--r3);margin-top:10px}.vprice b{font-family:Anybody;font-weight:900;font-size:104px;line-height:1;letter-spacing:-.03em}
.vprice--hi{background:var(--r);color:var(--v900)}.vprice--hi small,.vprice--hi s{color:var(--v600)}
.endlogo .wm{width:560px;height:auto;display:block;color:var(--r)}
.endmark{width:200px;height:200px;border-radius:46px;box-shadow:0 30px 70px -20px rgba(0,0,0,.8)}
.v .cta{font-size:44px;padding:30px 54px}
.v .cta svg{width:46px;height:46px}
.vurl{font-weight:700;font-size:38px;color:var(--r2);text-align:center}
.badge{display:flex;align-items:center;gap:14px;padding:20px 32px;border-radius:999px;background:#f5a524;color:#241500;font-weight:850;font-size:36px;box-shadow:0 20px 40px -14px rgba(0,0,0,.7)}
.badge svg{width:40px;height:40px}
.v .bubble{font-size:36px;max-width:640px;padding:26px 32px}.v .bubble b{font-size:28px}
.v .bubble--link b{font-size:36px}.v .bubble--link small{font-size:28px}.v .bl__ic img{width:96px;height:96px;border-radius:24px}
'''


def phone_stack(imgs, w):
    """A phone whose screen holds several stacked captures, cross-faded by id."""
    layers = ''.join(f'<img class="scr-{i}" src="cap/{img}.png" alt="">' for i, img in enumerate(imgs))
    return f'''<div class="phone" style="--w:{w}px"><div class="phone__scr">{D.STATUS}<div class="screenstack">{layers}</div></div><i class="phone__island"></i><i class="phone__home"></i></div>'''


ARROW = '<svg viewBox="0 0 24 24"><path d="M5 12h13M13 6.5 18.5 12 13 17.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
PLANE = '<svg viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" fill="currentColor"/></svg>'


def page(body, script, duration):
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>{VCSS}</style></head>
<body><div class="v"><div class="cloth"></div>{body}</div>
<script>{ENGINE}
window.DURATION = {duration};
{script}
</script></body></html>'''


# ---------------- Video 1: the main promo (23 s) ----------------
v1_body = f'''
<div class="abs logo" id="logo" style="left:50%;top:90px;margin-left:-160px">{D.WM.replace('class="wm"', 'class="wm" style="width:320px;height:auto;display:block"')}</div>
<h1 class="cap" id="h1" style="top:640px;font-size:124px">{'<span class="w">Stems</span> <span class="w">for</span> <span class="w">the</span> <span class="w">songs</span> <span class="w">you</span> <span class="w">play</span> <span class="w">on</span> <span class="w">Sunday.</span>'}</h1>
<p class="sub abs" id="h1sub" style="top:1200px">Gospel multitrack stems by Pjazz.</p>

<h2 class="cap cap--sm" id="c1" style="top:230px">{'<span class="w">Your</span> <span class="w">library,</span> <span class="w">in</span> <span class="w">your</span> <span class="w">pocket.</span>'}</h2>
<h2 class="cap cap--sm" id="c2" style="top:230px">{'<span class="w">Change</span> <span class="w">the</span> <span class="w">key</span> <span class="w">in</span> <span class="w">one</span> <span class="w">tap.</span>'}</h2>
<h2 class="cap cap--sm" id="c3" style="top:230px">{'<span class="w">Run</span> <span class="w">your</span> <span class="w">whole</span> <span class="w">set.</span> <span class="w">Even</span> <span class="w">offline.</span>'}</h2>

<div class="vphone abs" id="ph" style="left:255px;top:430px">{phone_stack(['lib', 'live-orig', 'live-up', 'setlist'], 570)}</div>
<div class="tap abs" id="tap"></div>
<div class="chips abs" id="chips" style="left:250px;top:1690px"><span class="kchip" style="font-size:52px">Key Ab</span>{ARROW}<span class="kchip kchip--on" style="font-size:52px">Key A</span></div>
<div class="badge abs" id="plane" style="left:600px;top:420px">{PLANE}Airplane mode</div>

<h2 class="cap" id="c4" style="top:300px">{'<span class="w">Christmas</span> <span class="w">sale.</span>'}</h2>
<div class="vprice abs" id="p1" style="left:80px;top:620px"><small>Standard bundle</small><s>₦15,000</s><b>₦2,000</b></div>
<div class="vprice vprice--hi abs" id="p2" style="left:560px;top:620px"><small>Premium · everything</small><s>₦40,000</s><b>₦5,000</b></div>
<div class="abs" id="stamp1" style="left:420px;top:1050px">{D.STAMP.replace('class="stamp"', 'class="stamp" style="position:relative;width:250px;height:250px;rotate:0deg"')}</div>
<p class="sub abs" id="psub" style="top:1380px">Up to 87% off. Or pick single songs from ₦1,500.</p>

<div class="abs" id="end" style="left:0;right:0;top:0;width:1080px;height:1920px;display:grid;justify-items:center;align-content:center;gap:56px">
  <img class="endmark" src="icon-512.png" alt="">
  <div class="endlogo">{D.WM}</div>
  <p class="sub" style="position:relative;left:auto;right:auto">Stems for the songs you play on Sunday.</p>
  <div class="cta" style="margin:0"><span>Get the stems</span>{ARROW}</div>
  <p class="vurl">pjazzstudios.vercel.app</p>
</div>
'''

v1_script = r'''
const W1 = words('#h1', 0.25, 0.16, 3.1), C1 = words('#c1', 3.6, 0.1, 7.2), C2 = words('#c2', 7.6, 0.1, 12.0), C3 = words('#c3', 12.4, 0.1, 16.0), C4 = words('#c4', 16.4, 0.12, 20.3);
window.render = (t) => {
  W1(t); C1(t); C2(t); C3(t); C4(t);
  anim('#logo', [[0, { o: 0, y: -20 }], [0.4, { o: 1, y: 0 }], [20.2, { o: 1 }], [20.5, { o: 0 }]], t);
  anim('#h1sub', [[1.6, { o: 0, y: 20 }], [2.2, { o: 1, y: 0 }], [3.0, { o: 1 }], [3.3, { o: 0 }]], t);
  // the phone: rises in, tilts, moves through screens, leaves before the prices
  anim('#ph', [[3.1, { o: 0, y: 900, r: 8 }], [3.9, { o: 1, y: 0, r: 0 }, 'out'], [7.4, { y: 0, s: 1 }], [7.9, { y: 40, s: 1.04 }, 'io'], [12.1, { y: 40, s: 1.04 }], [12.6, { y: 0, s: 1 }, 'io'],
    [15.9, { o: 1, y: 0, r: 0 }], [16.5, { o: 0, y: 900, r: -6 }, 'io']], t);
  const scr = (i, a, b) => anim('#ph .scr-' + i, [[a - 0.18, { o: i ? 0 : 1 }], [a, { o: 1 }, 'io'], [b + 0.2, { o: 1 }], [b + 0.21, { o: 0 }, 'lin']], t); // the next screen fades in on top, then this one steps away
  scr(0, 3.1, 7.6); scr(1, 7.95, 9.9); scr(2, 10.25, 12.6); scr(3, 12.95, 99);
  // a finger tap on the key "+" button, then the key chips
  const px = 255 + 570 * 0.03 + 570 * 0.94 * 0.405, py = 430 + 40 + 570 * 0.03 + 570 * 0.1115 + 570 * 0.94 * (844 / 390 - 0.1115) * 0.671;
  document.querySelector('#tap').style.left = px + 'px'; document.querySelector('#tap').style.top = py + 'px';
  anim('#tap', [[9.3, { o: 0, s: 1.6 }], [9.6, { o: 1, s: 1 }], [9.95, { o: 1, s: 0.85 }], [10.3, { o: 0, s: 1.3 }]], t);
  anim('#chips', [[8.4, { o: 0, y: 40 }], [8.9, { o: 1, y: 0 }], [11.8, { o: 1 }], [12.1, { o: 0 }]], t);
  document.querySelectorAll('#chips .kchip')[1].style.opacity = t < 10.1 ? 0.25 : 1;
  anim('#plane', [[13.8, { o: 0, s: 0.6, r: -20 }], [14.3, { o: 1, s: 1, r: -6 }, 'back'], [15.8, { o: 1 }], [16.1, { o: 0 }]], t);
  // prices
  anim('#p1', [[16.8, { o: 0, x: -200 }], [17.4, { o: 1, x: 0 }], [20.1, { o: 1 }], [20.4, { o: 0 }]], t);
  anim('#p2', [[17.0, { o: 0, x: 200 }], [17.6, { o: 1, x: 0 }], [20.1, { o: 1 }], [20.4, { o: 0 }]], t);
  anim('#stamp1', [[17.9, { o: 0, s: 0.3, r: -40 }], [18.4, { o: 1, s: 1, r: 12 }, 'back'], [20.1, { o: 1 }], [20.4, { o: 0 }]], t);
  anim('#psub', [[18.4, { o: 0, y: 20 }], [18.9, { o: 1, y: 0 }], [20.1, { o: 1 }], [20.4, { o: 0 }]], t);
  // end card
  anim('#end', [[20.4, { o: 0, s: 0.94 }], [21.0, { o: 1, s: 1 }], [23, { o: 1 }]], t);
};
'''

# ---------------- Video 2: stage mode in action (21 s) ----------------
v2_body = f'''
<div class="abs logo" id="logo" style="left:50%;top:90px;margin-left:-130px">{D.WM.replace('class="wm"', 'class="wm" style="width:260px;height:auto;display:block"')}</div>
<p class="sub abs" id="hookk" style="top:560px;font-size:44px;font-weight:700;color:var(--r3);letter-spacing:.12em;text-transform:uppercase">Sunday morning. Mid-song.</p>
<h1 class="cap" id="hook" style="top:680px;font-size:118px">{'<span class="w">“Take</span> <span class="w">it</span> <span class="w">up</span> <span class="w">one.”</span>'}</h1>

<h2 class="cap cap--sm" id="c1" style="top:230px">{'<span class="w">One</span> <span class="w">tap.</span> <span class="w">Done.</span>'}</h2>
<h2 class="cap cap--sm" id="c2" style="top:230px">{'<span class="w">Your</span> <span class="w">set,</span> <span class="w">in</span> <span class="w">order.</span>'}</h2>
<h2 class="cap cap--sm" id="c3" style="top:230px">{'<span class="w">No</span> <span class="w">network?</span> <span class="w">Still</span> <span class="w">plays.</span>'}</h2>
<h2 class="cap cap--sm" id="c4" style="top:230px">{'<span class="w">Send</span> <span class="w">the</span> <span class="w">set</span> <span class="w">to</span> <span class="w">the</span> <span class="w">band.</span>'}</h2>

<div class="vphone abs" id="ph" style="left:255px;top:430px">{phone_stack(['live-orig', 'live-up', 'setlist', 'song', 'shared'], 570)}</div>
<div class="tap abs" id="tap"></div>
<div class="chips abs" id="chips" style="left:250px;top:1690px"><span class="kchip" style="font-size:52px">Key Ab</span>{ARROW}<span class="kchip kchip--on" style="font-size:52px">Key A</span></div>
<div class="badge abs" id="plane" style="left:600px;top:420px">{PLANE}Airplane mode</div>
<div class="abs" id="chat" style="left:70px;top:1400px;display:grid;gap:18px;z-index:7">
  <div class="bubble"><b>Tolu</b>Sunday set is ready. Keys are in there 🙏</div>
  <div class="bubble bubble--link"><span class="bl__ic"><img src="icon-512.png" alt=""></span><span><b>Sunday service</b><small>4 songs with keys and speeds</small></span></div>
</div>

<div class="abs" id="end" style="left:0;right:0;top:0;width:1080px;height:1920px;display:grid;justify-items:center;align-content:center;gap:50px">
  <h2 class="cap" style="position:relative;left:auto;right:auto;font-size:96px;max-width:900px">Stage mode, free with your stems.</h2>
  <div style="display:flex;gap:24px">
    <div class="vprice" style="position:relative;width:420px;padding:28px 34px"><small>Standard bundle</small><s>₦15,000</s><b style="font-size:88px">₦2,000</b></div>
    <div class="vprice vprice--hi" style="position:relative;width:420px;padding:28px 34px"><small>Premium · everything</small><s>₦40,000</s><b style="font-size:88px">₦5,000</b></div>
  </div>
  <div class="cta" style="margin:0"><span>Get the stems</span>{ARROW}</div>
  <div class="endlogo">{D.WM.replace('class="wm"', 'class="wm" style="width:360px"')}</div>
  <p class="vurl" style="margin-top:-24px">pjazzstudios.vercel.app</p>
</div>
'''

v2_script = r'''
const H = words('#hook', 0.5, 0.2, 3.0), C1 = words('#c1', 3.4, 0.12, 7.1), C2 = words('#c2', 7.5, 0.1, 10.6), C3 = words('#c3', 11.0, 0.1, 14.1), C4 = words('#c4', 14.5, 0.09, 17.8);
window.render = (t) => {
  H(t); C1(t); C2(t); C3(t); C4(t);
  anim('#logo', [[0, { o: 0 }], [0.4, { o: 1 }], [17.8, { o: 1 }], [18.1, { o: 0 }]], t);
  anim('#hookk', [[0.1, { o: 0, y: 20 }], [0.5, { o: 1, y: 0 }], [2.9, { o: 1 }], [3.2, { o: 0 }]], t);
  anim('#ph', [[3.0, { o: 0, y: 900, r: -8 }], [3.8, { o: 1, y: 0, r: 0 }], [14.2, { o: 1, x: 0, s: 1 }], [14.7, { x: 60, s: 0.92 }, 'io'], [17.7, { o: 1, x: 60, y: 0, s: 0.92 }], [18.2, { o: 0, y: 900 }, 'io']], t);
  const scr = (i, a, b) => anim('#ph .scr-' + i, [[a - 0.18, { o: i ? 0 : 1 }], [a, { o: 1 }, 'io'], [b + 0.2, { o: 1 }], [b + 0.21, { o: 0 }, 'lin']], t); // the next screen fades in on top, then this one steps away
  scr(0, 3.0, 5.0); scr(1, 5.35, 7.4); scr(2, 7.75, 10.8); scr(3, 11.15, 14.3); scr(4, 14.65, 99);
  const px = 255 + 570 * 0.03 + 570 * 0.94 * 0.405, py = 430 + 570 * 0.03 + 570 * 0.1115 + 570 * 0.94 * (844 / 390 - 0.1115) * 0.671;
  document.querySelector('#tap').style.left = px + 'px'; document.querySelector('#tap').style.top = py + 'px';
  anim('#tap', [[4.4, { o: 0, s: 1.6 }], [4.7, { o: 1, s: 1 }], [5.05, { o: 1, s: 0.85 }], [5.4, { o: 0, s: 1.3 }]], t);
  anim('#chips', [[3.9, { o: 0, y: 40 }], [4.3, { o: 1, y: 0 }], [7.0, { o: 1 }], [7.3, { o: 0 }]], t);
  document.querySelectorAll('#chips .kchip')[1].style.opacity = t < 5.2 ? 0.25 : 1;
  anim('#plane', [[11.6, { o: 0, s: 0.6, r: -20 }], [12.1, { o: 1, s: 1, r: -6 }, 'back'], [14.0, { o: 1 }], [14.3, { o: 0 }]], t);
  anim('#chat', [[15.0, { o: 0, y: 60 }], [15.5, { o: 1, y: 0 }], [17.6, { o: 1 }], [17.9, { o: 0 }]], t);
  document.querySelectorAll('#chat .bubble').forEach((b, i) => { const k = clamp((t - 15.0 - i * 0.5) / 0.4); b.style.opacity = ease.out(k); b.style.transform = `translateY(${(1 - ease.out(k)) * 30}px)`; });
  anim('#end', [[18.2, { o: 0, s: 0.94 }], [18.8, { o: 1, s: 1 }], [21, { o: 1 }]], t);
};
'''

(HERE / 'video1.html').write_text(page(v1_body, v1_script, 23))
(HERE / 'video2.html').write_text(page(v2_body, v2_script, 21))
print('ok')
