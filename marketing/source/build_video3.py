"""Video 3: the main promo, final draft, cut to the voice-over (take 1 word timings)."""
import pathlib, json, re
import build_designs as D
import build_videos as V

HERE = pathlib.Path(__file__).parent
songs = json.loads((HERE / 'cap' / 'songs.json').read_text())


def cov(s):
    m = re.match(r'^(https://res\.cloudinary\.com/[^/]+/image/upload/)(.+)$', s.get('cover') or '')
    return f"{m.group(1)}{'c_crop,w_1.0,h_0.88,g_north/' if s.get('trim') else ''}c_fill,g_center,ar_16:9,w_480/f_auto,q_auto/{m.group(2)}" if m else ''


std = [x for x in songs if x.get('cover')]
def shelf_rows(n=3, per=6):
    out = []
    for i in range(n):
        seq = [std[(i * 4 + k) % len(std)] for k in range(per)]
        out.append(f'<div class="shelf__row" style="--i:{i}">' + ''.join(
            f'<div class="cc"><img src="{cov(x)}" alt=""><b>{x["title"]}</b><small>{x["artist"] or "&nbsp;"}</small></div>' for x in seq) + '</div>')
    return ''.join(out)


W = lambda txt: ' '.join(f'<span class="w">{w}</span>' for w in txt.split(' '))
ARROW = V.ARROW
PLANE = V.PLANE
CHAOS = [('Drive links', -260, -330, -8), ('WhatsApp files', 170, -250, 6), ('Flash drives', -230, -80, 4), ('Zip folders', 230, 30, -7), ('Email attachments', -120, 190, 3), ('Wrong keys', 190, 290, -4)]

body = f'''
<div class="abs" id="bgshelf" style="left:0;top:0;width:1080px;height:1920px"><div class="shelf" style="top:1180px;left:-260px;right:-260px">{shelf_rows()}</div></div>
<div class="abs logo" id="logo" style="left:50%;top:150px;margin-left:-150px">{D.WM.replace('class="wm"', 'class="wm" style="width:300px;height:auto;display:block"')}</div>

<h1 class="cap" id="s1a" style="top:330px;font-size:112px">{W('Sunday is coming.')}</h1>
<p class="cap cap--sm" id="s1b" style="top:610px;color:var(--r2)">{W('The songs are ready…')}</p>
<h2 class="cap" id="s1c" style="top:760px;font-size:112px">{W('but are your stems?')}</h2>

<div class="abs" id="chaos" style="left:600px;top:900px">
  {''.join(f'<div class="chip abs" style="--x:{x}px;--y:{y}px;--r:{r}deg;left:{x}px;top:{y}px"><span>{t}</span><i class="strike"></i></div>' for t, x, y, r in CHAOS)}
</div>
<h2 class="cap cap--sm" id="s2" style="top:300px">{W('No more jumping between platforms.')}</h2>

<h2 class="cap cap--sm" id="c3" style="top:250px">{W('Your music library, right in your pocket.')}</h2>
<h2 class="cap cap--sm" id="c4a" style="top:250px">{W('Change keys.')}</h2>
<h2 class="cap cap--sm" id="c4b" style="top:250px">{W('Adjust the speed.')}</h2>
<h2 class="cap cap--sm" id="c4c" style="top:250px">{W('Run your entire set.')}</h2>
<h2 class="cap cap--sm" id="c4d" style="top:250px">{W('Even offline.')}</h2>

<div class="vphone abs" id="ph" style="left:255px;top:430px">{V.phone_stack(['lib', 'live-orig', 'live-up', 'setlist'], 570)}</div>
<div class="tap abs" id="tap"></div>
<div class="chips abs" id="kchips" style="left:250px;top:1690px"><span class="kchip" style="font-size:52px">Key Ab</span>{ARROW}<span class="kchip kchip--on" style="font-size:52px">Key A</span></div>
<div class="chips abs" id="schips" style="left:205px;top:1690px"><span class="kchip" style="font-size:52px">Speed 100%</span>{ARROW}<span class="kchip kchip--on" style="font-size:52px">96%</span></div>
<div class="badge abs" id="plane" style="left:600px;top:420px">{PLANE}Airplane mode</div>

<p class="cap" id="xmas1" style="top:560px;font-size:70px;color:var(--r3)">{W('And this')}</p>
<h2 class="cap" id="xmas2" style="top:660px;font-size:128px">{W('Christmas,')}</h2>
<p class="cap cap--sm" id="xmas3" style="top:880px">{W('enjoy our special offer!')}</p>
<div class="abs" id="xstamp" style="left:415px;top:1090px">{D.STAMP.replace('class="stamp"', 'class="stamp" style="position:relative;width:250px;height:250px;rotate:0deg"')}</div>

<div class="vprice abs" id="p1" style="left:140px;top:520px;width:800px"><small>Standard bundle</small><s>₦15,000</s><b style="font-size:150px">₦2,000</b></div>
<div class="vprice vprice--hi abs" id="p2" style="left:140px;top:930px;width:800px"><small>Premium bundle · everything</small><s>₦40,000</s><b style="font-size:150px">₦5,000</b></div>

<div class="abs" id="end" style="left:0;top:0;width:1080px;height:1920px;display:grid;justify-items:center;align-content:center;gap:50px">
  <img class="endmark" id="emark" src="icon-512.png" alt="">
  <div class="endlogo" id="elogo">{D.WM}</div>
  <p class="cap" id="eline" style="position:relative;left:auto;right:auto;font-size:76px;max-width:900px">{W('Everything you need, all in one place.')}</p>
  <div class="cta" id="ecta" style="margin:0"><span>Get the stems</span>{ARROW}</div>
  <p class="vurl" id="eurl">pjazzstudios.vercel.app</p>
</div>
'''

css = r'''
.chip{display:flex;align-items:center;justify-content:center;width:max-content;padding:22px 34px;margin-left:-160px;border-radius:22px;background:var(--v800);box-shadow:inset 0 0 0 2px var(--line),0 24px 50px -18px rgba(0,0,0,.8);font-weight:800;font-size:42px;color:var(--r2)}
.chip .strike{position:absolute;left:18px;right:18px;top:50%;height:7px;border-radius:4px;background:var(--osun);transform-origin:left center;transform:scaleX(0)}
#bgshelf .shelf{rotate:-6deg}
'''

script = r'''
const S1a = words('#s1a', 0.12, 0.22, 4.95), S1b = words('#s1b', 1.66, 0.18, 4.95), S1c = words('#s1c', 3.3, 0.2, 5.1);
const S2 = words('#s2', 5.15, 0.12, 9.4);
const C3 = words('#c3', 9.7, 0.1, 13.6), C4a = words('#c4a', 13.75, 0.12, 15.05), C4b = words('#c4b', 15.1, 0.1, 16.3), C4c = words('#c4c', 16.35, 0.1, 17.95), C4d = words('#c4d', 18.0, 0.12, 18.75);
const X1 = words('#xmas1', 18.85, 0.12, 21.3), X2 = words('#xmas2', 19.35, 0.1, 21.3), X3 = words('#xmas3', 19.75, 0.1, 21.3);
const EL = words('#eline', 27.72, 0.12, 99);
window.render = (t) => {
  S1a(t); S1b(t); S1c(t); S2(t); C3(t); C4a(t); C4b(t); C4c(t); C4d(t); X1(t); X2(t); X3(t); EL(t);
  // a faint shelf of the real song covers drifts behind the opening lines
  anim('#bgshelf', [[0, { o: 0, x: 120 }], [1.2, { o: 0.28, x: 60 }, 'out'], [4.9, { o: 0.28, x: -80 }, 'lin'], [5.4, { o: 0, x: -110 }]], t);
  anim('#logo', [[9.6, { o: 0, y: -20 }], [10.1, { o: 1, y: 0 }], [18.5, { o: 1 }], [18.8, { o: 0 }], [21.3, { o: 0 }], [21.6, { o: 1 }], [26.2, { o: 1 }], [26.4, { o: 0 }]], t);
  // chaos of other places stems hide, then struck through and dropped
  document.querySelectorAll('#chaos .chip').forEach((c, i) => {
    const a = 5.3 + i * 0.22, k = ease.back(clamp((t - a) / 0.45));
    const wob = Math.sin(t * 6 + i * 1.7) * 6 * clamp((t - a) / 0.4) * (1 - clamp((t - 7.6) / 0.3));
    const fall = ease.io(clamp((t - 8.7 - i * 0.07) / 0.7));
    c.style.opacity = k * (1 - fall);
    c.style.transform = `translate(${wob}px, ${(1 - k) * 60 + fall * 700}px) rotate(calc(var(--r) + ${fall * 30}deg)) scale(${0.85 + 0.15 * k})`;
    c.querySelector('.strike').style.transform = `scaleX(${ease.out(clamp((t - 7.75 - i * 0.12) / 0.3))})`;
  });
  // phone: library, then key, speed, the set list, offline
  anim('#ph', [[9.5, { o: 0, y: 900, r: 8 }], [10.3, { o: 1, y: 0, r: 0 }], [13.5, { y: 0, s: 1 }], [13.9, { y: 40, s: 1.04 }, 'io'], [16.2, { y: 40, s: 1.04 }], [16.6, { y: 0, s: 1 }, 'io'], [18.55, { o: 1, y: 0, r: 0 }], [19.1, { o: 0, y: 900, r: -6 }, 'io']], t);
  const scr = (i, a, b) => anim('#ph .scr-' + i, [[a - 0.18, { o: i ? 0 : 1 }], [a, { o: 1 }, 'io'], [b + 0.2, { o: 1 }], [b + 0.21, { o: 0 }, 'lin']], t);
  scr(0, 9.5, 13.8); scr(1, 13.95, 14.45); scr(2, 14.62, 16.4); scr(3, 16.58, 99);
  const px = 255 + 570 * 0.03 + 570 * 0.94 * 0.405, py = 430 + 40 + 570 * 0.03 + 570 * 0.1115 + 570 * 0.94 * (844 / 390 - 0.1115) * 0.671;
  const tap = document.querySelector('#tap'); tap.style.left = px + 'px'; tap.style.top = py + 'px';
  anim('#tap', [[14.0, { o: 0, s: 1.6 }], [14.25, { o: 1, s: 1 }], [14.5, { o: 1, s: 0.85 }], [14.8, { o: 0, s: 1.3 }]], t);
  anim('#kchips', [[13.8, { o: 0, y: 40 }], [14.15, { o: 1, y: 0 }], [15.0, { o: 1 }], [15.2, { o: 0 }]], t);
  document.querySelectorAll('#kchips .kchip')[1].style.opacity = t < 14.55 ? 0.25 : 1;
  anim('#schips', [[15.15, { o: 0, y: 40 }], [15.45, { o: 1, y: 0 }], [16.3, { o: 1 }], [16.5, { o: 0 }]], t);
  document.querySelectorAll('#schips .kchip')[1].style.opacity = t < 15.75 ? 0.25 : 1;
  anim('#plane', [[17.9, { o: 0, s: 0.6, r: -20 }], [18.25, { o: 1, s: 1, r: -6 }, 'back'], [18.6, { o: 1 }], [18.9, { o: 0 }]], t);
  anim('#xstamp', [[20.5, { o: 0, s: 0.3, r: -40 }], [20.95, { o: 1, s: 1, r: 12 }, 'back'], [21.2, { o: 1 }], [21.45, { o: 0, s: 0.9 }]], t);
  // prices land as they are spoken
  anim('#p1', [[21.45, { o: 0, x: -260 }], [21.95, { o: 1, x: 0 }], [26.1, { o: 1 }], [26.4, { o: 0 }]], t);
  anim('#p1 b', [[22.85, { s: 1 }], [23.1, { s: 1.08 }, 'out'], [23.5, { s: 1 }, 'io']], t);
  anim('#p2', [[24.05, { o: 0, x: 260 }], [24.55, { o: 1, x: 0 }], [26.1, { o: 1 }], [26.4, { o: 0 }]], t);
  anim('#p2 b', [[25.25, { s: 1 }], [25.5, { s: 1.08 }, 'out'], [25.9, { s: 1 }, 'io']], t);
  // end card: brand on "P-Jazz Studios", the line, then the call to action
  anim('#end', [[26.3, { o: 0 }], [26.5, { o: 1 }]], t);
  anim('#emark', [[26.35, { o: 0, s: 0.6 }], [26.85, { o: 1, s: 1 }, 'back']], t);
  anim('#elogo', [[26.5, { o: 0, y: 30 }], [27.0, { o: 1, y: 0 }]], t);
  anim('#ecta', [[29.2, { o: 0, y: 30 }], [29.7, { o: 1, y: 0 }]], t);
  anim('#eurl', [[29.5, { o: 0 }], [30.0, { o: 1 }]], t);
};
'''

html = V.page(body, script, 32).replace('</style>', css + '</style>', 1)
(HERE / 'video3.html').write_text(html)
print('ok')
