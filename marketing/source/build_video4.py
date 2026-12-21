"""Video 4: the main promo, final. The original story (stems for the songs you play on Sunday, all in one place),
cut to the upbeat advert voice-over (take 1 word timings), keeping the best moves from video 3."""
import pathlib
import build_designs as D
import build_videos as V
import build_video3 as V3

HERE = pathlib.Path(__file__).parent
W = V3.W
ARROW, PLANE = V.ARROW, V.PLANE

body = f'''
<div class="abs logo" id="logo" style="left:50%;top:150px;margin-left:-150px">{D.WM.replace('class="wm"', 'class="wm" style="width:300px;height:auto;display:block"')}</div>

<h1 class="cap" id="h1" style="top:560px;font-size:124px">{W('Stems for the songs you play on Sunday.')}</h1>

<h2 class="cap cap--sm" id="c2" style="top:280px">{W('Get the stems for your favourite gospel songs,')}</h2>
<div class="abs" id="shelf" style="left:0;top:0;width:1080px;height:1920px"><div class="shelf" style="top:700px;left:-260px;right:-260px">{V3.shelf_rows(3, 6)}</div></div>
<div class="abs" id="allon" style="left:0;top:1560px;width:1080px;display:grid;justify-items:center;gap:10px">
  <p class="sub" style="position:relative;left:auto;right:auto;font-size:44px;font-weight:700;color:var(--r)">all on</p>
  <div class="endlogo">{D.WM.replace('class="wm"', 'class="wm" style="width:460px"')}</div>
</div>

<h2 class="cap cap--sm" id="c3a" style="top:250px">{W('Change the key in one tap.')}</h2>
<h2 class="cap cap--sm" id="c3b" style="top:250px">{W('Adjust the speed.')}</h2>
<h2 class="cap cap--sm" id="c3c" style="top:250px">{W('Run your whole set on stage,')}</h2>
<h2 class="cap cap--sm" id="c3d" style="top:250px">{W('right from your phone…')}</h2>
<h2 class="cap cap--sm" id="c3e" style="top:250px">{W('even offline!')}</h2>

<div class="vphone abs" id="ph" style="left:255px;top:430px">{V.phone_stack(['lib', 'live-orig', 'live-up', 'setlist'], 570)}</div>
<div class="tap abs" id="tap"></div>
<div class="chips abs" id="kchips" style="left:250px;top:1690px"><span class="kchip" style="font-size:52px">Key Ab</span>{ARROW}<span class="kchip kchip--on" style="font-size:52px">Key A</span></div>
<div class="chips abs" id="schips" style="left:205px;top:1690px"><span class="kchip" style="font-size:52px">Speed 100%</span>{ARROW}<span class="kchip kchip--on" style="font-size:52px">96%</span></div>
<div class="badge abs" id="plane" style="left:600px;top:420px">{PLANE}Airplane mode</div>

<p class="cap" id="x1" style="top:560px;font-size:70px;color:var(--r3)">{W('And this')}</p>
<h2 class="cap" id="x2" style="top:660px;font-size:128px">{W('Christmas,')}</h2>
<p class="cap cap--sm" id="x3" style="top:880px">{W("it's a special offer!")}</p>
<div class="abs" id="xstamp" style="left:415px;top:1090px">{D.STAMP.replace('class="stamp"', 'class="stamp" style="position:relative;width:250px;height:250px;rotate:0deg"')}</div>

<div class="vprice abs" id="p1" style="left:140px;top:520px;width:800px"><small>Standard bundle</small><s>₦15,000</s><b style="font-size:150px">₦2,000</b></div>
<div class="vprice vprice--hi abs" id="p2" style="left:140px;top:930px;width:800px"><small>Premium bundle · everything</small><s>₦40,000</s><b style="font-size:150px">₦5,000</b></div>

<div class="abs" id="end" style="left:0;top:0;width:1080px;height:1920px;display:grid;justify-items:center;align-content:center;gap:50px">
  <img class="endmark" id="emark" src="icon-512.png" alt="">
  <div class="endlogo" id="elogo">{D.WM}</div>
  <p class="cap" id="eline" style="position:relative;left:auto;right:auto;font-size:78px;max-width:920px">{W('Your stems, your set, all in one place.')}</p>
  <div class="cta" id="ecta" style="margin:0"><span>Get the stems</span>{ARROW}</div>
  <p class="vurl" id="eurl">pjazzstudios.vercel.app</p>
</div>
'''

css = r'''
#shelf .shelf{rotate:-6deg}
#allon .wm{color:var(--r);height:auto;display:block}
'''

script = r'''
const H1 = words('#h1', 0.14, 0.17, 2.55);
const C2 = words('#c2', 2.75, 0.13, 6.1);
const C3a = words('#c3a', 7.25, 0.12, 9.2), C3b = words('#c3b', 9.3, 0.1, 10.22), C3c = words('#c3c', 10.27, 0.1, 12.0), C3d = words('#c3d', 12.05, 0.1, 13.22), C3e = words('#c3e', 13.26, 0.15, 14.35);
const X1 = words('#x1', 14.38, 0.12, 16.75), X2 = words('#x2', 15.0, 0.1, 16.75), X3 = words('#x3', 15.35, 0.12, 16.75);
const EL = words('#eline', 23.0, 0.17, 99);
window.render = (t) => {
  H1(t); C2(t); C3a(t); C3b(t); C3c(t); C3d(t); C3e(t); X1(t); X2(t); X3(t); EL(t);
  anim('#logo', [[0, { o: 0, y: -20 }], [0.35, { o: 1, y: 0 }], [2.5, { o: 1 }], [2.7, { o: 0 }], [7.0, { o: 0 }], [7.3, { o: 1 }], [14.25, { o: 1 }], [14.45, { o: 0 }], [16.75, { o: 0 }], [17.0, { o: 1 }], [21.5, { o: 1 }], [21.7, { o: 0 }]], t);
  // the real song covers slide across as a shelf of cards
  anim('#shelf', [[2.6, { o: 0, x: 420 }], [3.4, { o: 1, x: 120 }, 'out'], [6.2, { o: 1, x: -140 }, 'lin'], [6.9, { o: 0, x: -260 }]], t);
  anim('#allon', [[5.2, { o: 0, y: 40, s: 0.92 }], [5.7, { o: 1, y: 0, s: 1 }, 'back'], [6.6, { o: 1 }], [6.95, { o: 0, y: -20 }]], t);
  // phone: library, key change, speed, the set list, offline
  anim('#ph', [[6.4, { o: 0, y: 900, r: 8 }], [7.15, { o: 1, y: 0, r: 0 }], [7.6, { y: 0, s: 1 }], [7.95, { y: 40, s: 1.04 }, 'io'], [10.1, { y: 40, s: 1.04 }], [10.45, { y: 0, s: 1 }, 'io'], [14.15, { o: 1, y: 0, r: 0 }], [14.65, { o: 0, y: 900, r: -6 }, 'io']], t);
  const scr = (i, a, b) => anim('#ph .scr-' + i, [[a - 0.18, { o: i ? 0 : 1 }], [a, { o: 1 }, 'io'], [b + 0.2, { o: 1 }], [b + 0.21, { o: 0 }, 'lin']], t);
  scr(0, 6.4, 7.5); scr(1, 7.65, 8.55); scr(2, 8.72, 10.35); scr(3, 10.5, 99);
  const px = 255 + 570 * 0.03 + 570 * 0.94 * 0.405, py = 430 + 40 + 570 * 0.03 + 570 * 0.1115 + 570 * 0.94 * (844 / 390 - 0.1115) * 0.671;
  const tap = document.querySelector('#tap'); tap.style.left = px + 'px'; tap.style.top = py + 'px';
  anim('#tap', [[8.15, { o: 0, s: 1.6 }], [8.4, { o: 1, s: 1 }], [8.62, { o: 1, s: 0.85 }], [8.9, { o: 0, s: 1.3 }]], t);
  anim('#kchips', [[7.6, { o: 0, y: 40 }], [7.95, { o: 1, y: 0 }], [9.15, { o: 1 }], [9.3, { o: 0 }]], t);
  document.querySelectorAll('#kchips .kchip')[1].style.opacity = t < 8.6 ? 0.25 : 1;
  anim('#schips', [[9.3, { o: 0, y: 40 }], [9.55, { o: 1, y: 0 }], [10.25, { o: 1 }], [10.4, { o: 0 }]], t);
  document.querySelectorAll('#schips .kchip')[1].style.opacity = t < 9.75 ? 0.25 : 1;
  anim('#plane', [[13.25, { o: 0, s: 0.6, r: -20 }], [13.6, { o: 1, s: 1, r: -6 }, 'back'], [14.1, { o: 1 }], [14.35, { o: 0 }]], t);
  anim('#xstamp', [[15.9, { o: 0, s: 0.3, r: -40 }], [16.3, { o: 1, s: 1, r: 12 }, 'back'], [16.6, { o: 1 }], [16.8, { o: 0, s: 0.9 }]], t);
  // prices land as they are spoken, and pulse on the amount
  anim('#p1', [[16.75, { o: 0, x: -260 }], [17.2, { o: 1, x: 0 }], [21.4, { o: 1 }], [21.65, { o: 0 }]], t);
  anim('#p1 b', [[18.1, { s: 1 }], [18.35, { s: 1.08 }, 'out'], [18.75, { s: 1 }, 'io']], t);
  anim('#p2', [[19.2, { o: 0, x: 260 }], [19.65, { o: 1, x: 0 }], [21.4, { o: 1 }], [21.65, { o: 0 }]], t);
  anim('#p2 b', [[20.6, { s: 1 }], [20.85, { s: 1.08 }, 'out'], [21.25, { s: 1 }, 'io']], t);
  // end card on "P-Jazz Studios", the line word by word, then the call to action
  anim('#end', [[21.55, { o: 0 }], [21.75, { o: 1 }]], t);
  anim('#emark', [[21.6, { o: 0, s: 0.6 }], [22.1, { o: 1, s: 1 }, 'back']], t);
  anim('#elogo', [[21.75, { o: 0, y: 30 }], [22.25, { o: 1, y: 0 }]], t);
  anim('#ecta', [[25.6, { o: 0, y: 30 }], [26.1, { o: 1, y: 0 }]], t);
  anim('#eurl', [[25.9, { o: 0 }], [26.4, { o: 1 }]], t);
};
'''

html = V.page(body, script, 28.5).replace('</style>', css + '</style>', 1)
(HERE / 'video4.html').write_text(html)
print('ok')
