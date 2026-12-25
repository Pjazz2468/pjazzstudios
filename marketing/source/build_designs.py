"""Builds designs.html: every social post as an artboard, rendered to PNG by render.cjs."""
import pathlib

HERE = pathlib.Path(__file__).parent
WM = (HERE / 'wordmark.svg.html').read_text().strip()

STATUS = '''<div class="sb"><b>9:41</b><span class="sb__ic"><svg viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg viewBox="0 0 16 12"><path d="M8 11.5 10.6 8.4a3.6 3.6 0 0 0-5.2 0zM3.7 6.6a6.1 6.1 0 0 1 8.6 0l1.5-1.6a8.3 8.3 0 0 0-11.6 0zM.6 3.4a10.6 10.6 0 0 1 14.8 0L16 2.6a11.6 11.6 0 0 0-16 0z"/></svg><svg viewBox="0 0 26 12"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity=".5"/><rect x="2.5" y="2.5" width="15" height="7" rx="1.5"/><rect x="23.5" y="4" width="1.5" height="4" rx=".7" opacity=".5"/></svg></span></div>'''


def phone(img, w=420, cls='', style=''):
    return f'''<div class="phone {cls}" style="--w:{w}px;{style}"><div class="phone__scr">{STATUS}<img src="cap/{img}.png" alt=""></div><i class="phone__island"></i><i class="phone__home"></i></div>'''


def laptop(img, w=900, cls='', style=''):
    return f'''<div class="laptop {cls}" style="--w:{w}px;{style}"><div class="laptop__lid"><div class="laptop__scr"><img src="cap/{img}.png" alt=""></div></div><div class="laptop__base"></div></div>'''


def logo(cls=''):
    return f'<div class="logo {cls}">{WM}</div>'


def url(cls=''):
    return f'<p class="url {cls}">pjazzstudios.vercel.app</p>'


STAMP = '''<div class="stamp"><svg viewBox="0 0 200 200"><defs><path id="c" d="M100,100 m-74,0 a74,74 0 1,1 148,0 a74,74 0 1,1 -148,0"/></defs><text><textPath href="#c" startOffset="0">CHRISTMAS SALE · CHRISTMAS SALE ·</textPath></text></svg><b>87%</b><span>OFF</span></div>'''

PRICES = '''<div class="prices">
  <div class="price"><small>Standard bundle</small><s>₦15,000</s><b>₦2,000</b></div>
  <div class="price price--hi"><small>Premium · everything</small><s>₦40,000</s><b>₦5,000</b></div>
</div>'''

boards = []


def board(name, w, h, inner, cls=''):
    boards.append(f'<section class="ab {cls}" id="{name}" style="width:{w}px;height:{h}px">{inner}</section>')


# ---------- 1. MAIN AD (feed 4:5, story 9:16, square 1:1) ----------
board('01-main-ad-feed', 1080, 1350, f'''
  <div class="cloth"></div>
  {logo('logo--tl')}
  <div class="main__copy">
    <h1 class="h-xl">Stems for the songs you play on Sunday.</h1>
    <p class="lede">Gospel multitrack stems by Pjazz. Change the key, change the speed, and run your whole set from your phone.</p>
    {PRICES}
    <div class="cta"><span>Get the stems</span><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6.5 18.5 12 13 17.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
    {url()}
  </div>
  {phone('live-up', 400, 'phone--main')}
  {STAMP.replace('class="stamp"', 'class="stamp stamp--main"')}
''', 'ab--main')

board('01-main-ad-story', 1080, 1920, f'''
  <div class="cloth"></div>
  {logo('logo--tc')}
  <h1 class="h-xl story__h">Stems for the songs you play on Sunday.</h1>
  <p class="lede story__lede">Change the key. Change the speed. Run your whole set from your phone.</p>
  {phone('live-up', 560, 'phone--story')}
  {STAMP.replace('class="stamp"', 'class="stamp stamp--story"')}
  <div class="story__bottom">
    {PRICES}
    <div class="cta cta--wide"><span>Get the stems</span><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6.5 18.5 12 13 17.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
    {url('url--c')}
  </div>
''', 'ab--story')

board('01-main-ad-square', 1080, 1080, f'''
  <div class="cloth"></div>
  {logo('logo--tl')}
  <div class="sq__copy">
    <h1 class="h-xl sq__h">Stems for the songs you play on Sunday.</h1>
    {PRICES}
    <div class="cta"><span>Get the stems</span><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6.5 18.5 12 13 17.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
    {url()}
  </div>
  {phone('live-up', 360, 'phone--sq')}
  {STAMP.replace('class="stamp"', 'class="stamp stamp--sq"')}
''', 'ab--sq')


# ---------- 1b. MAIN AD with the Stems page in the phone ----------
for size, w, h, src in [('feed', 1080, 1350, '01-main-ad-feed'), ('story', 1080, 1920, '01-main-ad-story'), ('square', 1080, 1080, '01-main-ad-square')]:
    base = next(b for b in boards if f'id="{src}"' in b)
    boards.append(base.replace(f'id="{src}"', f'id="01b-main-ad-stems-{size}"').replace('cap/live-up.png', 'cap/stems-grid.png'))

# ---------- 10. STANDARD BUNDLE with a shelf of song cards ----------
ARROW = '<svg viewBox="0 0 24 24"><path d="M5 12h13M13 6.5 18.5 12 13 17.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
board('10-standard-bundle-feed', 1080, 1350, f"""
  <div class="cloth"></div>
  {logo('logo--tl')}
  {STAMP.replace('class="stamp"', 'class="stamp stamp--std"')}
  <p class="kicker std__kick">Standard bundle · Christmas sale</p>
  <h1 class="h-xl std__h">Every Standard song.<br>One price.</h1>
  <div class="shelf shelf--feed">SHELF2</div>
  <div class="std__panel">
    <div class="std__price"><s>₦15,000</s><b>₦2,000</b><small>for every song in the bundle</small></div>
    <div class="std__right"><div class="cta"><span>Get the Standard bundle</span>{ARROW}</div><p class="std__note">Songs added to Standard later land in your library too.</p></div>
  </div>
""", 'ab--std')

board('10-standard-bundle-story', 1080, 1920, f"""
  <div class="cloth"></div>
  {logo('logo--tc')}
  <p class="kicker kicker--c std__kick--story">Standard bundle · Christmas sale</p>
  <h1 class="h-xl c std__h--story">Every Standard song.<br>One price.</h1>
  <div class="shelf shelf--story">SHELF2</div>
  {STAMP.replace('class="stamp"', 'class="stamp stamp--std-story"')}
  <div class="std__panel std__panel--story">
    <div class="std__price std__price--c"><s>₦15,000</s><b>₦2,000</b><small>for every song in the bundle</small></div>
    <div class="cta cta--wide"><span>Get the Standard bundle</span>{ARROW}</div>
    <p class="std__note c">Songs added to Standard later land in your library too.</p>
    {url('url--c')}
  </div>
""", 'ab--std ab--std-story')

board('10-standard-bundle-square', 1080, 1080, f"""
  <div class="cloth"></div>
  {logo('logo--tl')}
  {STAMP.replace('class="stamp"', 'class="stamp stamp--std-sq"')}
  <h1 class="h-xl std__h--sq">Every Standard song. One price.</h1>
  <div class="shelf shelf--sq">SHELF2</div>
  <div class="std__panel std__panel--sq">
    <div class="std__price"><s>₦15,000</s><b>₦2,000</b></div>
    <div class="cta"><span>Get the Standard bundle</span>{ARROW}</div>
  </div>
""", 'ab--std')


# ---------- 10b. STANDARD BUNDLE: "Every Standard Stem. One Price." with a subtext ----------
SUB = 'Get amazing stems and loops, and play them all in one place.'
for size in ('feed', 'story', 'square'):
    base = next(b for b in boards if f'id="10-standard-bundle-{size}"' in b)
    v = base.replace(f'id="10-standard-bundle-{size}"', f'id="10b-standard-stem-{size}"')
    v = v.replace('Every Standard song.<br>One price.', 'Stems for Your<br>Favourite Songs.').replace('Every Standard song. One price.', 'Stems for Your<br>Favourite Songs.')
    v = v.replace('</h1>', f'</h1><p class="std__sub std__sub--{size}">{SUB}</p>', 1)
    v = v.replace('class="ab ', 'class="ab ab--stem ', 1)
    boards.append(v)

# ---------- 11. BOTH BUNDLES: Standard and Premium on one ad ----------
SUB = 'Get amazing stems and loops, and play them all in one place.'
DUO = """<div class="duo2">
  <div class="dp"><small>Standard bundle</small><s>₦15,000</s><b>₦2,000</b><span>The Standard catalogue</span></div>
  <div class="dp dp--hi"><small>Premium bundle</small><s>₦40,000</s><b>₦5,000</b><span>Everything, including Premium</span></div>
</div>"""
board('11-both-bundles-feed', 1080, 1350, f"""
  <div class="cloth"></div>
  {logo('logo--tl')}
  {STAMP.replace('class="stamp"', 'class="stamp stamp--std"')}
  <p class="kicker std__kick">Christmas sale · two bundles</p>
  <h1 class="h-xl bb__h">Stems for Your<br>Favourite Songs.</h1>
  <p class="std__sub std__sub--feed">{SUB}</p>
  <div class="shelf shelf--feed bb__shelf">SHELF2</div>
  <div class="bb__panel">{DUO}<div class="bb__foot"><div class="cta"><span>Choose your bundle</span>{ARROW}</div>{url()}</div></div>
""", 'ab--std ab--bb')
board('11-both-bundles-story', 1080, 1920, f"""
  <div class="cloth"></div>
  {logo('logo--tc')}
  <p class="kicker kicker--c std__kick--story">Christmas sale · two bundles</p>
  <h1 class="h-xl c bb__h--story">Stems for Your<br>Favourite Songs.</h1>
  <p class="std__sub std__sub--story">{SUB}</p>
  <div class="shelf shelf--story bb__shelf--story">SHELF2</div>
  {STAMP.replace('class="stamp"', 'class="stamp stamp--std-story"')}
  <div class="bb__panel bb__panel--story">{DUO}<div class="cta cta--wide"><span>Choose your bundle</span>{ARROW}</div>{url('url--c')}</div>
""", 'ab--std ab--bb')
board('11-both-bundles-square', 1080, 1080, f"""
  <div class="cloth"></div>
  {logo('logo--tl')}
  {STAMP.replace('class="stamp"', 'class="stamp stamp--std-sq"')}
  <h1 class="h-xl bb__h--sq">Stems for Your<br>Favourite Songs.</h1>
  <div class="shelf shelf--sq bb__shelf--sq">SHELF2</div>
  <div class="bb__panel bb__panel--sq">{DUO}<div class="cta"><span>Choose your bundle</span>{ARROW}</div></div>
""", 'ab--std ab--bb')

# ---------- 12. VST SETUP HELP (ESP for Montage M, Synthage) with both bundles ----------
CHECK = '<svg viewBox="0 0 24 24"><path d="M4.5 12.5l4.5 4.5 10.5-10.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
WA = '<svg viewBox="0 0 24 24"><path d="M4.2 19.8l1.1-3.9A8.2 8.2 0 1 1 8.4 19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9.2 8.6c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.1.3 0 .5.6 1.1 1.4 1.9 2.5 2.5.2.1.4.1.5 0l.6-.6c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.5.8-.6.4-1.5.6-2.6.2a8.7 8.7 0 0 1-4.6-4.6c-.4-1-.2-2 .1-2.6z" fill="currentColor"/></svg>'
def rig(cls):
    steps = [('Plugin installed', 'ESP for Montage M'), ('Library loaded', 'Synthage in Kontakt'), ('Keyboard mapped', 'Your controller, every knob'), ('Ready for Sunday', 'Low latency, sounds saved')]
    rows = ''.join(f'<li style="--k:{i}"><i>{CHECK}</i><span><b>{a}</b><small>{b}</small></span></li>' for i, (a, b) in enumerate(steps))
    return f"""<div class="rig {cls}">
      <div class="rig__screen"><div class="rig__bar"><i></i><i></i><i></i><span>Setup with Pjazz</span></div><ul>{rows}</ul></div>
      <div class="rig__synth"><div class="rig__panel"><span class="rig__knob"></span><span class="rig__knob"></span><span class="rig__knob"></span><span class="rig__knob"></span><span class="rig__lcd">READY</span><span class="rig__knob rig__knob--big"></span></div><div class="rig__keys"></div></div>
    </div>"""
VSTDUO = """<div class="vst__bundles"><p>Also on sale: gospel stem bundles</p><div class="duo2">
  <div class="dp"><small>Standard bundle</small><s>₦15,000</s><b>₦2,000</b></div>
  <div class="dp dp--hi"><small>Premium bundle</small><s>₦40,000</s><b>₦5,000</b></div></div></div>"""
FINE = '<p class="vst__fine">You need your own licence for each plugin. pjazzstudios is not affiliated with Yamaha or the Synthage developer.</p>'
board('12-vst-setup-feed', 1080, 1350, f"""
  <div class="cloth"></div>
  {logo('logo--tl')}
  <p class="kicker std__kick">Install and setup help</p>
  <h1 class="h-xl vst__h">Advanced VST instruments,<br>set up right.</h1>
  <p class="std__sub vst__sub">ESP for Montage M, Synthage and more. Pjazz installs and sets them up on your computer, so they just work on Sunday.</p>
  {rig('rig--feed')}
  <div class="vst__panel">{VSTDUO}<div class="cta vst__cta">{WA}<span>Book setup on WhatsApp</span></div></div>
  {FINE}
""", 'ab--vst')
board('12-vst-setup-story', 1080, 1920, f"""
  <div class="cloth"></div>
  {logo('logo--tc')}
  <p class="kicker kicker--c std__kick--story">Install and setup help</p>
  <h1 class="h-xl c vst__h--story">Advanced VST<br>instruments,<br>set up right.</h1>
  <p class="std__sub vst__sub--story">ESP for Montage M, Synthage and more. Pjazz installs and sets them up on your computer, so they just work on Sunday.</p>
  {rig('rig--story')}
  <div class="vst__panel vst__panel--story">{VSTDUO}<div class="cta cta--wide vst__cta">{WA}<span>Book setup on WhatsApp</span></div><p class="vst__wa">WhatsApp 0810 334 7802</p></div>
  {FINE.replace('vst__fine', 'vst__fine vst__fine--story')}
""", 'ab--vst')
board('12-vst-setup-square', 1080, 1080, f"""
  <div class="cloth"></div>
  {logo('logo--tl')}
  <h1 class="h-xl vst__h--sq">Advanced VST instruments,<br>set up right.</h1>
  <p class="std__sub vst__sub--sq">ESP for Montage M, Synthage and more, installed and ready for Sunday.</p>
  {rig('rig--sq')}
  <div class="vst__panel vst__panel--sq">{VSTDUO}<div class="cta vst__cta">{WA}<span>Book setup</span></div></div>
  {FINE.replace('vst__fine', 'vst__fine vst__fine--sq')}
""", 'ab--vst')

# ---------- 13. MILESTONE: 50 sales (post it only once it's true) ----------
MS_N = '50'
MS_RING = """<svg class="ms__ring" viewBox="0 0 200 200"><circle cx="100" cy="100" r="92" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="7 6" stroke-linecap="round"/></svg>"""
MS_COVERS = '<div class="ms__wall">COVERS COVERS</div>'
board('13-milestone-50-feed', 1080, 1350, f"""
  <div class="cloth"></div>{MS_COVERS}<div class="ms__fade"></div>
  {logo('logo--tc')}
  <p class="kicker kicker--c ms__kick">Thank you, family</p>
  <div class="ms__badge">{MS_RING}<b>{MS_N}</b><span>sales</span></div>
  <h1 class="h-xl c ms__h">crossed on pjazzstudios</h1>
  <p class="ms__sub">Thank you for trusting Pjazz with your Sunday sound.</p>
  <div class="ms__panel">
    <p class="ms__push">Christmas prices won’t last. Get your stem bundle before prices go back up.</p>
    {PRICES}
    <div class="ms__foot"><div class="cta"><span>Get the stems</span>{ARROW}</div>{url()}</div>
  </div>
""", 'ab--ms')
board('13-milestone-50-story', 1080, 1920, f"""
  <div class="cloth"></div>{MS_COVERS}<div class="ms__fade"></div>
  {logo('logo--tc')}
  <p class="kicker kicker--c ms__kick ms__kick--story">Thank you, family</p>
  <div class="ms__badge ms__badge--story">{MS_RING}<b>{MS_N}</b><span>sales</span></div>
  <h1 class="h-xl c ms__h ms__h--story">crossed on pjazzstudios</h1>
  <p class="ms__sub ms__sub--story">Thank you for trusting Pjazz with your Sunday sound.</p>
  <div class="ms__panel ms__panel--story">
    <p class="ms__push">Christmas prices won’t last. Get your stem bundle before prices go back up.</p>
    {PRICES}
    <div class="cta cta--wide"><span>Get the stems</span>{ARROW}</div>{url('url--c')}
  </div>
""", 'ab--ms')
board('13-milestone-50-square', 1080, 1080, f"""
  <div class="cloth"></div>{MS_COVERS}<div class="ms__fade"></div>
  {logo('logo--tl')}
  <div class="ms__badge ms__badge--sq">{MS_RING}<b>{MS_N}</b><span>sales</span></div>
  <p class="kicker ms__kick--sq">Thank you, family</p>
  <h1 class="h-xl ms__h--sq">crossed on pjazzstudios</h1>
  <p class="ms__sub ms__sub--sq">Thank you for trusting Pjazz with your Sunday sound.</p>
  <p class="ms__push ms__push--sq">Christmas prices won’t last. Get your bundle before prices go back up.</p>
  <div class="ms__panel ms__panel--sq">{PRICES}<div class="cta"><span>Get the stems</span>{ARROW}</div></div>
""", 'ab--ms')
# ---------- 2. Christmas sale ----------
board('02-christmas-sale', 1080, 1350, f'''
  <div class="cloth cloth--strong"></div>
  {logo('logo--tc')}
  <p class="kicker kicker--c">Christmas sale</p>
  <h1 class="h-xxl sale__h">Up to<br>87% off.</h1>
  <div class="sale__cards">
    <div class="sc"><small>Standard bundle</small><s>₦15,000</s><b>₦2,000</b><p>The Standard catalogue of gospel stems.</p></div>
    <div class="sc sc--hi"><small>Premium bundle</small><s>₦40,000</s><b>₦5,000</b><p>Everything, including every Premium song.</p></div>
  </div>
  <div class="covers">COVERS</div><p class="sale__note">Gospel stems by Pjazz. Pay with Paystack, download in minutes.</p>
  {url('url--c')}
''', 'ab--sale')

# ---------- 3. Key change ----------
board('03-change-the-key', 1080, 1350, f'''
  <div class="cloth"></div>
  {logo('logo--tl')}
  <div class="key__copy">
    <p class="kicker">Change the key</p>
    <h1 class="h-xl">“Take it up one.”<br>One tap.</h1>
    <p class="lede">Move any song up or down, and speed it up or slow it down, without changing the other. Right there on the stage.</p>
  </div>
  <div class="keyflip"><span class="kchip">Key Ab</span><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6.5 18.5 12 13 17.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="kchip kchip--on">Key A</span></div>
  {phone('live-up', 440, 'phone--key')}
  {url('url--bl')}
''', 'ab--key')

# ---------- 4. Stage mode / set lists ----------
board('04-stage-mode', 1080, 1350, f'''
  <div class="cloth"></div>
  {logo('logo--tc')}
  <p class="kicker kicker--c">Stage mode</p>
  <h1 class="h-xl c">Your whole Sunday set.<br>One screen.</h1>
  <p class="lede c narrow">Line up the songs, each in its own key and speed. Big buttons, screen stays awake, next song one tap away.</p>
  <div class="duo">{phone('setlist', 360, 'phone--l')}{phone('live-orig', 360, 'phone--r')}</div>
''', 'ab--stage')

# ---------- 5. Offline ----------
board('05-no-network', 1080, 1350, f'''
  <div class="cloth"></div>
  {logo('logo--tl')}
  <div class="off__copy">
    <p class="kicker">Save for stage</p>
    <h1 class="h-xl">No network in the church? It still plays.</h1>
    <p class="lede">Save your songs to your phone once. After that they play without data or Wi‑Fi.</p>
    <div class="ticks"><p><i></i>Works with no internet</p><p><i></i>Install it like an app</p><p><i></i>Screen stays on while you play</p></div>
  </div>
  <div class="off__badge"><svg viewBox="0 0 24 24"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" fill="currentColor"/></svg>Airplane mode</div>
  {phone('song', 430, 'phone--off')}
  {url('url--bl')}
''', 'ab--off')

# ---------- 6. Band sharing ----------
board('06-share-with-the-band', 1080, 1350, f'''
  <div class="cloth"></div>
  {logo('logo--tl')}
  <div class="band__copy">
    <p class="kicker">Band sharing</p>
    <h1 class="h-xl">Send the set to the band.</h1>
    <p class="lede">One link with the running order, keys and speeds. Everyone opens it on their own phone.</p>
  </div>
  <div class="chat">
    <div class="bubble"><b>Tolu</b>Sunday set is ready. Keys are in there 🙏</div>
    <div class="bubble bubble--link"><span class="bl__ic"><img src="icon-512.png" alt=""></span><span><b>Sunday service</b><small>4 songs with keys and speeds · pjazzstudios</small></span></div>
  </div>
  {phone('shared', 420, 'phone--band')}
  {url('url--bl')}
''', 'ab--band')

# ---------- 7. One song ----------
board('07-just-one-song', 1080, 1350, f'''
  <div class="cloth"></div>
  {logo('logo--tl')}
  <div class="one__copy">
    <p class="kicker">The Custom Arena</p>
    <h1 class="h-xl">Need just one song?</h1>
    <p class="big-price">from <b>₦1,500</b></p>
    <p class="lede">Pick only the songs you need and pay for those. No bundle required.</p>
  </div>
  {phone('arena', 440, 'phone--one')}
  {url('url--bl')}
''', 'ab--one')

# ---------- 8. Laptop ----------
board('08-laptop', 1080, 1350, f'''
  <div class="cloth"></div>
  {logo('logo--tc')}
  <p class="kicker kicker--c">On a laptop too</p>
  <h1 class="h-xl c">Run the set from your keyboard stand.</h1>
  <p class="lede c narrow">Full screen, big controls, and shortcuts: Space to play, arrows to change songs, numbers to mute a track.</p>
  {laptop('laptop-live', 780, 'laptop--main')}
  <div class="keys"><kbd>Space</kbd><span>play</span><kbd>←</kbd><kbd>→</kbd><span>songs</span><kbd>F</kbd><span>full screen</span></div>
''', 'ab--lap')

# ---------- 9. Hire Pjazz ----------
board('09-hire-pjazz', 1080, 1350, f'''
  <div class="cloth cloth--strong"></div>
  {logo('logo--tc')}
  <div class="hire">
    <p class="kicker kicker--c">Not in the catalogue?</p>
    <h1 class="h-xxl c">Hire Pjazz<br>for your song.</h1>
    <p class="lede c narrow">Send the song, the key and the tempo. Get stems built for your team, or a full production.</p>
    <div class="hire__steps"><div><b>1</b><span>Tell us the song</span></div><div><b>2</b><span>Agree the key, tempo and price</span></div><div><b>3</b><span>Get your stems</span></div></div>
    <div class="cta cta--c"><span>Hire Pjazz</span><svg viewBox="0 0 24 24"><path d="M5 12h13M13 6.5 18.5 12 13 17.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
    <p class="url url--c">pjazzstudios.vercel.app/hire</p>
  </div>
''', 'ab--hire')

CSS_VST = r"""
/* 12 VST setup */
.ab .vst__h{position:absolute;left:72px;right:72px;top:240px;font-size:56px;white-space:nowrap}
.ab .vst__h--story{position:absolute;left:60px;right:60px;top:290px;font-size:92px}
.ab .vst__h--sq{position:absolute;left:72px;right:72px;top:150px;font-size:50px;white-space:nowrap}
.vst__sub{position:absolute;left:72px;top:400px;max-width:860px;margin:0;font-size:29px;line-height:1.38;color:var(--r2)}
.vst__sub--story{position:absolute;left:100px;right:100px;top:640px;margin:0;text-align:center;font-size:36px;line-height:1.38;color:var(--r2)}
.vst__sub--sq{position:absolute;left:72px;top:282px;max-width:800px;margin:0;font-size:26px;color:var(--r2)}
.rig{position:absolute;left:50%;translate:-50% 0;width:900px}
.rig--feed{top:500px;scale:.7;transform-origin:top center}
.rig--story{top:790px;scale:.76;transform-origin:top center}
.rig--sq{top:372px;scale:.52;transform-origin:top center}
.rig__screen{position:relative;z-index:2;width:620px;margin:0 auto -34px;border-radius:24px;overflow:hidden;background:#0a1438;box-shadow:0 0 0 3px #3b4878,0 40px 80px -30px rgba(0,0,0,.9)}
.rig__bar{display:flex;align-items:center;gap:9px;padding:16px 22px;background:#121f52;color:var(--r3);font-weight:700;font-size:21px}
.rig__bar i{width:13px;height:13px;border-radius:50%;background:#3b4878}.rig__bar span{margin-left:10px}
.rig__screen ul{list-style:none;margin:0;padding:18px 22px 26px;display:grid;gap:12px}
.rig__screen li{display:flex;align-items:center;gap:18px;padding:14px 18px;border-radius:16px;background:var(--v800)}
.rig__screen li i{display:grid;place-items:center;flex:none;width:46px;height:46px;border-radius:50%;background:var(--r);color:var(--v900)}
.rig__screen li i svg{width:26px;height:26px}
.rig__screen li b{display:block;font-size:26px;font-weight:800}.rig__screen li small{display:block;font-size:20px;color:var(--r3)}
.rig__synth{position:relative;z-index:1;border-radius:22px 22px 14px 14px;padding:56px 26px 22px;background:linear-gradient(#272c3f,#0c0f1b);box-shadow:0 0 0 3px #3d4560,0 50px 90px -30px rgba(0,0,0,.95)}
.rig__panel{display:flex;align-items:center;gap:18px;margin-bottom:18px;padding:0 10px}
.rig__knob{width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#59607a,#161a28);box-shadow:0 0 0 3px #0a0c14}
.rig__knob--big{width:70px;height:70px;margin-left:auto}
.rig__lcd{flex:1;margin:0 14px;padding:10px 16px;border-radius:8px;background:#0b2a5e;color:#8fd0ff;font:800 22px/1 monospace;letter-spacing:.2em;box-shadow:inset 0 0 0 2px #163f86}
.rig__keys{height:150px;border-radius:6px;background:
  linear-gradient(#0d0f18 0 0) 0 0/100% 62% no-repeat,
  repeating-linear-gradient(90deg,#f3f4f8 0 40px,#c9ccd8 40px 42px);
  -webkit-mask:none;position:relative;overflow:hidden}
.rig__keys::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,#f3f4f8 0 40px,#c9ccd8 40px 42px)}
.rig__keys::after{content:"";position:absolute;left:0;right:0;top:0;height:62%;background:
  repeating-linear-gradient(90deg,transparent 0 28px,#111 28px 54px,transparent 54px 70px,#111 70px 96px,transparent 96px 126px,transparent 126px 154px,#111 154px 180px,transparent 180px 196px,#111 196px 222px,transparent 222px 238px,#111 238px 264px,transparent 264px 294px)}
.vst__panel{position:absolute;left:56px;right:56px;bottom:96px;display:grid;grid-template-columns:1fr auto;align-items:end;gap:20px;padding:24px;border-radius:32px;background:rgba(11,23,63,.92);box-shadow:inset 0 0 0 2px var(--line),0 -20px 70px rgba(0,0,0,.45)}
.vst__bundles p{margin:0 0 10px 4px;font-size:21px;font-weight:700;color:var(--r3);letter-spacing:.04em}
.vst__bundles .dp{padding:14px 18px}.vst__bundles .dp b{font-size:50px}.vst__bundles .dp small{font-size:19px}.vst__bundles .dp s{font-size:19px}
.ab--vst .cta{margin:0;font-size:28px;padding:22px 30px}.ab--vst .cta svg{width:34px;height:34px}
.vst__cta{background:#25d366;color:#05301a}
.vst__fine{position:absolute;left:72px;right:72px;bottom:40px;margin:0;font-size:19px;color:var(--r3);text-align:center}
.vst__panel--story{left:64px;right:64px;bottom:140px;grid-template-columns:1fr;gap:22px;padding:32px}
.vst__panel--story .vst__bundles .dp b{font-size:70px}.vst__panel--story .cta{width:100%;font-size:34px;padding:26px}
.vst__wa{margin:0;text-align:center;font-size:30px;font-weight:700;color:var(--r2)}
.vst__fine--story{bottom:64px;font-size:22px;left:100px;right:100px}
.vst__panel--sq{bottom:78px;padding:18px}.vst__panel--sq .vst__bundles p{display:none}.vst__panel--sq .dp b{font-size:42px}.vst__panel--sq .cta{font-size:24px;padding:18px 24px}
.vst__fine--sq{bottom:28px;font-size:16px}
"""
CSS_MS = r'''
.ab--ms{background:radial-gradient(120% 70% at 50% 30%,#22378f 0%,var(--v900) 55%,var(--v950) 100%)}
.ms__wall{position:absolute;inset:-40px;display:grid;grid-template-columns:repeat(4,1fr);gap:18px;transform:rotate(-8deg) scale(1.15);opacity:.22;filter:saturate(.8)}
.ms__wall img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:16px}
.ms__fade{position:absolute;inset:0;background:radial-gradient(60% 45% at 50% 38%,rgba(17,34,90,.2),rgba(11,23,63,.92) 75%)}
.ms__kick{position:absolute;left:0;right:0;top:190px;justify-content:center;display:flex;color:var(--r2)}
.ms__badge{position:absolute;left:50%;top:250px;width:440px;height:440px;margin-left:-220px;display:grid;place-items:center;align-content:center;color:var(--r)}
.ms__ring{position:absolute;inset:0;width:100%;height:100%;color:var(--r2)}
.ms__badge::before{content:"";position:absolute;inset:30px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#2a429c,#15277010 0%,#182e72 70%);box-shadow:inset 0 0 0 2px var(--line),0 30px 80px -20px rgba(0,0,0,.6)}
.ms__badge b{position:relative;font-family:Anybody;font-weight:900;font-stretch:110%;font-size:230px;line-height:.85;letter-spacing:-.05em}
.ms__badge span{position:relative;font-weight:800;font-size:38px;letter-spacing:.3em;text-transform:uppercase;color:var(--r2);margin-top:10px}
.ab.ab--ms .ms__h{position:absolute;left:40px;right:40px;top:722px;font-size:58px;white-space:nowrap}
.ms__sub{position:absolute;left:100px;right:100px;top:812px;margin:0;text-align:center;font-size:30px;color:var(--r2)}
.ms__panel{position:absolute;left:56px;right:56px;bottom:56px;display:grid;gap:20px;padding:28px 30px;border-radius:34px;background:rgba(11,23,63,.9);box-shadow:inset 0 0 0 2px var(--line),0 -20px 70px rgba(0,0,0,.45)}
.ms__push{margin:0;font-size:29px;font-weight:700;line-height:1.3;text-wrap:balance}
.ms__panel .prices{margin:0}.ms__panel .price{flex:1;min-width:0}
.ms__foot{display:flex;align-items:center;justify-content:space-between;gap:20px}.ms__foot .cta,.ms__panel .cta{margin:0}.ms__foot .url{margin:0;font-size:23px}
.ms__kick--story{top:300px}.ms__badge--story{top:380px;width:560px;height:560px;margin-left:-280px}.ms__badge--story b{font-size:290px}.ms__badge--story span{font-size:46px}
.ab.ab--ms .ms__h--story{top:990px;font-size:62px}.ms__sub--story{top:1092px;font-size:34px}
.ms__panel--story{left:64px;right:64px;bottom:90px;padding:36px;gap:26px}.ms__panel--story .ms__push{font-size:34px;text-align:center}.ms__panel--story .price b{font-size:66px}.ms__panel--story .cta{width:100%;justify-content:center;font-size:34px;padding:24px}.ms__panel--story .url{margin:0;text-align:center}
.ms__badge--sq{left:auto;right:60px;top:110px;margin:0;width:360px;height:360px}.ms__badge--sq b{font-size:180px}.ms__badge--sq span{font-size:30px}
.ms__kick--sq{position:absolute;left:72px;top:190px;margin:0}
.ab.ab--ms .ms__h--sq{position:absolute;left:72px;top:240px;width:560px;font-size:60px}
.ms__sub--sq{left:72px;right:auto;top:430px;width:560px;text-align:left;font-size:28px}.ms__push--sq{position:absolute;left:72px;top:600px;width:620px;font-size:32px;color:var(--r)}
.ms__panel--sq{left:56px;right:56px;bottom:52px;grid-template-columns:1fr auto;align-items:center;padding:22px}.ms__panel--sq .price{padding:14px 18px}.ms__panel--sq .price b{font-size:46px}.ms__panel--sq .cta{font-size:26px;padding:20px 26px}
'''
CSS_FIX = '.ab.ab--bb .bb__h{font-size:80px}.ab.ab--bb .bb__h--story{font-size:86px}.ab.ab--bb .bb__h--sq{font-size:62px}.ab--bb .std__sub--story{top:500px}.ab--stem .std__sub--story{top:500px}.ab.ab--stem .std__h{font-size:80px}.ab.ab--stem .std__h--story{font-size:86px}.ab.ab--stem .std__h--sq{font-size:66px;white-space:nowrap}.ab--stem .std__sub--square{top:318px}.ab--stem .shelf--sq{top:420px}.ab .bb__h{position:absolute;left:72px;top:240px;font-size:66px;white-space:nowrap}.ab--bb .stamp--std-sq{top:300px;right:50px}.ab .bb__h--story{position:absolute;left:40px;right:40px;top:290px;font-size:72px;white-space:nowrap}.ab .bb__h--sq{position:absolute;left:72px;top:160px;font-size:58px;white-space:nowrap}.ab--bb .bb__shelf{top:520px}.ab--bb .bb__shelf--story{top:640px}.ab--bb .bb__shelf--sq{top:330px}.bb__panel{position:absolute;left:56px;right:56px;bottom:56px;display:grid;gap:22px;padding:26px;border-radius:34px;background:rgba(11,23,63,.92);box-shadow:inset 0 0 0 2px var(--line),0 -20px 70px rgba(0,0,0,.45)}.duo2{display:grid;grid-template-columns:1fr 1fr;gap:16px}.dp{display:grid;padding:20px 24px;border-radius:24px;background:rgba(24,46,114,.8);box-shadow:inset 0 0 0 2px var(--line)}.dp small{font-size:22px;font-weight:700;color:var(--r3)}.dp s{font-size:23px;color:var(--r3);margin-top:4px}.dp b{font-family:Anybody;font-weight:900;font-size:76px;line-height:1;letter-spacing:-.03em}.dp span{font-size:20px;color:var(--r2);margin-top:6px}.dp--hi{background:var(--r);color:var(--v900)}.dp--hi small,.dp--hi s,.dp--hi span{color:var(--v600)}.bb__foot{display:flex;align-items:center;justify-content:space-between;gap:20px}.bb__foot .url{margin:0;font-size:23px}.bb__panel--story{left:64px;right:64px;bottom:76px;gap:26px;padding:34px}.bb__panel--story .dp b{font-size:92px}.bb__panel--story .dp small{font-size:25px}.bb__panel--story .dp span{font-size:22px}.bb__panel--story .cta{width:100%;font-size:34px;padding:24px 40px}.bb__panel--story .url{margin:0}.bb__panel--sq{bottom:44px;padding:20px;gap:16px;grid-template-columns:1fr auto;align-items:center}.bb__panel--sq .dp{padding:14px 18px}.bb__panel--sq .dp b{font-size:54px}.bb__panel--sq .dp span{display:none}.bb__panel--sq .dp small{font-size:18px}.bb__panel--sq .dp s{font-size:19px}.bb__panel--sq .cta{font-size:24px;padding:18px 24px}.std__sub{position:absolute;margin:0;font-size:31px;line-height:1.35;color:var(--r2);text-wrap:balance}.std__sub--feed{left:72px;top:415px;max-width:700px}.std__sub--story{left:120px;right:120px;top:465px;text-align:center;font-size:36px}.std__sub--square{left:72px;top:300px;max-width:640px;font-size:25px}.ab--stem .shelf--sq{top:410px}.ab--stem .shelf--feed{top:540px}.ab--stem .shelf--story{top:650px}.ab .std__h{font-size:70px;white-space:nowrap}.ab .std__h--story{font-size:72px;white-space:nowrap;left:40px;right:40px}.ab .std__h--sq{font-size:60px}'
CSS = r'''
/* 10 standard bundle: a shelf of song cards */
.shelf{position:absolute;left:-260px;right:-260px;display:grid;gap:26px;rotate:-6deg}
.shelf__row{display:flex;gap:22px;translate:calc(var(--i) * -170px + 40px) 0}
.cc{flex:none;width:300px;padding:10px 10px 16px;border-radius:22px;background:var(--v800);box-shadow:0 0 0 1.5px var(--line),0 26px 50px -18px rgba(0,0,0,.85)}
.cc img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:13px;margin-bottom:12px}
.cc b{display:block;padding:0 6px;font-family:Anybody;font-weight:820;font-size:23px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cc small{display:block;padding:2px 6px 0;font-size:18px;color:var(--r3);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.shelf__row:nth-child(2) .cc:nth-child(3){background:var(--r);color:var(--v900)}.shelf__row:nth-child(2) .cc:nth-child(3) small{color:var(--v600)}
.std__kick{position:absolute;left:72px;top:190px;margin:0}
.std__h{position:absolute;left:72px;right:72px;top:240px;font-size:90px}
.shelf--feed{top:520px}
.stamp--std{right:60px;top:440px;width:190px;height:190px}.stamp--std b{font-size:56px}.stamp--std span{font-size:22px}
.std__panel{position:absolute;left:72px;right:72px;bottom:70px;display:flex;align-items:center;justify-content:space-between;gap:30px;padding:30px 34px;border-radius:34px;background:rgba(11,23,63,.9);box-shadow:inset 0 0 0 2px var(--line),0 -20px 70px rgba(0,0,0,.45)}
.std__price{display:grid}
.std__price s{font-size:28px;color:var(--r3)}.std__price b{font-family:Anybody;font-weight:900;font-size:112px;line-height:.95;letter-spacing:-.04em}
.std__price small{font-size:23px;font-weight:650;color:var(--r2);margin-top:4px}
.std__right{display:grid;justify-items:end;gap:14px;max-width:470px}
.ab--std .cta{margin:0;font-size:29px;padding:20px 30px 20px 34px}.ab--std .cta svg{width:30px;height:30px}
.std__note{font-size:22px;line-height:1.35;color:var(--r2);text-align:right}
/* story */
.std__kick--story{position:absolute;left:0;right:0;top:230px;margin:0}
.std__h--story{position:absolute;left:60px;right:60px;top:290px;font-size:104px}
.shelf--story{top:640px;gap:34px}.shelf--story .cc{width:400px}.shelf--story .cc b{font-size:27px}.shelf--story .cc small{font-size:21px}
.stamp--std-story{right:56px;top:570px;width:200px;height:200px}.stamp--std-story b{font-size:58px}
.std__panel--story{left:72px;right:72px;bottom:80px;display:grid;justify-items:center;gap:22px;padding:40px 40px 30px}
.std__price--c{justify-items:center;text-align:center}.std__panel--story .std__price b{font-size:140px}
.std__panel--story .cta{font-size:34px;padding:24px 40px;margin:0;width:100%}.std__panel--story .std__note{text-align:center;font-size:25px}
.std__panel--story .url{margin-top:0}
/* square */
.std__h--sq{position:absolute;left:72px;right:280px;top:160px;font-size:62px}
.shelf--sq{top:380px;gap:20px}.shelf--sq .cc{width:236px}.shelf--sq .cc small{font-size:16px}.shelf--sq .cc b{font-size:21px}
.stamp--std-sq{right:64px;top:120px;width:170px;height:170px}.stamp--std-sq b{font-size:50px}.stamp--std-sq span{font-size:20px}
.std__panel--sq{bottom:50px;padding:20px 28px}.std__panel--sq .std__price b{font-size:84px}

@font-face{font-family:Anybody;src:url(anybody-latin.woff2) format("woff2");font-weight:100 900;font-stretch:50% 150%}
@font-face{font-family:Albert;src:url(albert-sans-latin.woff2) format("woff2");font-weight:100 900}
:root{--v950:#0b173f;--v900:#11225a;--v800:#182e72;--v700:#213d8c;--v600:#2d4ea6;--r:#e9eefa;--r2:#c8d1f2;--r3:#a3b1e4;--osun:#c9372b;--line:rgba(174,189,240,.26)}
*{box-sizing:border-box;margin:0}
body{background:#222;padding:40px;display:flex;flex-wrap:wrap;gap:40px;font-family:Albert,sans-serif;color:var(--r)}
.ab{position:relative;overflow:hidden;flex:none;background:radial-gradient(120% 80% at 30% 0%,#1d3a92 0%,var(--v900) 55%,var(--v950) 100%)}
.cloth{position:absolute;inset:0;background:url(oniko.svg) 0 0/300px;opacity:.38;pointer-events:none}
.cloth::after{content:"";position:absolute;inset:0;background:url(mottle-soft.svg) 0 0/420px;opacity:.9;mix-blend-mode:soft-light}
.cloth--strong{opacity:.6}
.logo{position:absolute;color:var(--r);z-index:3}.logo .wm{width:250px;height:auto;display:block}
.logo--tl{left:72px;top:64px}.logo--tc{left:50%;top:64px;translate:-50% 0}
.kicker{display:inline-flex;font-weight:750;font-size:26px;letter-spacing:.14em;text-transform:uppercase;color:var(--r3);margin-bottom:18px}
.kicker--c{position:relative;display:block;text-align:center}
.h-xl{font-family:Anybody;font-weight:880;font-stretch:112%;font-size:86px;line-height:.98;letter-spacing:-.03em;text-wrap:balance}
.h-xxl{font-family:Anybody;font-weight:900;font-stretch:118%;font-size:118px;line-height:.92;letter-spacing:-.035em}
.c{text-align:center}.narrow{max-width:820px;margin-left:auto;margin-right:auto}
.lede{font-size:31px;line-height:1.38;color:var(--r2);margin-top:26px;max-width:600px;text-wrap:pretty}
.url{font-weight:650;font-size:25px;color:var(--r3);letter-spacing:.01em;margin-top:22px}
.url--c{text-align:center}.url--bl{position:absolute;left:72px;bottom:60px;margin:0}
.cta{display:inline-flex;align-items:center;gap:16px;margin-top:34px;padding:22px 36px 22px 40px;border-radius:999px;background:var(--r);color:var(--v900);font-weight:850;font-size:32px;box-shadow:0 24px 50px -18px rgba(0,0,0,.8)}
.cta svg{width:34px;height:34px}.cta--wide{display:flex;justify-content:center}.cta--c{display:flex;width:max-content;margin-left:auto;margin-right:auto}
/* prices */
.prices{display:flex;gap:16px;margin-top:38px}
.price{display:grid;padding:20px 26px;border-radius:22px;background:rgba(11,23,63,.6);box-shadow:inset 0 0 0 2px var(--line);min-width:236px}
.price small{font-size:21px;font-weight:650;color:var(--r3)}.price s{font-size:24px;color:var(--r3);margin-top:6px}.price b{font-family:Anybody;font-weight:880;font-size:58px;line-height:1;letter-spacing:-.02em}
.price--hi{background:var(--r);color:var(--v900)}.price--hi small,.price--hi s{color:var(--v600)}
/* phone */
.phone{--w:420px;position:absolute;width:var(--w);aspect-ratio:390/844;border-radius:calc(var(--w)*.14);padding:calc(var(--w)*.03);background:linear-gradient(145deg,#3a4466,#0d1124 40%,#262d48);box-shadow:0 0 0 2px #5a6488,0 60px 120px -30px rgba(0,0,0,.85),0 0 0 calc(var(--w)*.012) #0a0d18 inset}
.phone__scr{position:relative;width:100%;height:100%;border-radius:calc(var(--w)*.115);overflow:hidden;background:var(--v950);display:flex;flex-direction:column}
.phone__scr img{width:100%;display:block;flex:1;object-fit:cover;object-position:top}
.sb{flex:none;display:flex;align-items:center;justify-content:space-between;height:calc(var(--w)*.1115);padding:calc(var(--w)*.03) calc(var(--w)*.085) 0;font-size:calc(var(--w)*.04);color:#fff;background:#0f1f55}
.sb b{font-weight:700}.sb__ic{display:flex;gap:calc(var(--w)*.014);align-items:center}.sb__ic svg{height:calc(var(--w)*.028);fill:#fff;color:#fff}
.phone__island{position:absolute;left:50%;top:calc(var(--w)*.055);translate:-50% 0;width:calc(var(--w)*.3);height:calc(var(--w)*.085);border-radius:999px;background:#000}
.phone__home{position:absolute;left:50%;bottom:calc(var(--w)*.045);translate:-50% 0;width:calc(var(--w)*.34);height:calc(var(--w)*.012);border-radius:9px;background:rgba(233,238,250,.85)}
/* laptop */
.laptop{position:absolute;width:var(--w)}
.laptop__lid{border-radius:22px 22px 6px 6px;padding:18px 18px 22px;background:linear-gradient(#2c3352,#0e1226);box-shadow:0 0 0 2px #4b5578,0 50px 100px -30px rgba(0,0,0,.85)}
.laptop__scr{border-radius:6px;overflow:hidden;aspect-ratio:16/10;background:#000}.laptop__scr img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.laptop__base{height:24px;margin:0 -60px;border-radius:0 0 26px 26px;background:linear-gradient(#a8b0c8,#5d6684);box-shadow:0 30px 60px -20px rgba(0,0,0,.8)}
/* stamp */
.stamp{position:absolute;z-index:4;width:210px;height:210px;border-radius:50%;background:var(--osun);color:#fff;display:grid;place-items:center;align-content:center;box-shadow:0 20px 50px -14px rgba(0,0,0,.7);rotate:12deg}
.stamp svg{position:absolute;inset:0;width:100%;height:100%;fill:#fff;font:800 14.5px Albert;letter-spacing:.12em;animation:none}
.stamp b{font-family:Anybody;font-weight:900;font-size:62px;line-height:.9;letter-spacing:-.03em}.stamp span{font-weight:850;font-size:24px;letter-spacing:.2em}
/* 1 main */
.ab--main .main__copy{position:absolute;left:72px;top:250px;width:600px}
.ab--main .h-xl{font-size:82px;max-width:540px}
.ab--main .lede{font-size:29px;max-width:560px}
.ab--main .prices{width:600px}.ab--main .price{flex:1;min-width:0}.ab--main .price b{font-size:52px}
.phone--main{right:-6px;top:330px;rotate:6deg}
.stamp--main{right:34px;top:150px;width:190px;height:190px}.stamp--main b{font-size:56px}.stamp--main span{font-size:22px}
.ab--story .logo .wm{width:320px}
.ab--story .story__h{position:absolute;left:72px;right:72px;top:200px;text-align:center;font-size:96px}
.story__lede{position:absolute;left:110px;right:110px;top:530px;text-align:center;max-width:none;font-size:38px}
.phone--story{left:50%;top:700px;translate:-50% 0;rotate:-3deg}
.stamp--story{right:90px;top:690px}
.story__bottom{position:absolute;left:72px;right:72px;bottom:80px;padding:34px;border-radius:36px;background:rgba(11,23,63,.88);box-shadow:inset 0 0 0 2px var(--line),0 -30px 80px rgba(0,0,0,.5)}
.story__bottom .prices{margin-top:0;justify-content:center}.story__bottom .price{flex:1}
.ab--sq .sq__copy{position:absolute;left:72px;top:170px;width:560px}.ab .sq__h{font-size:66px;max-width:520px}
.ab--sq .prices{flex-direction:column;width:320px;margin-top:30px}.ab--sq .price b{font-size:50px}
.ab--sq .cta{margin-top:26px;font-size:28px;padding:18px 30px}
.phone--sq{right:40px;top:150px;rotate:6deg}.stamp--sq{right:330px;top:100px;width:170px;height:170px}.stamp--sq b{font-size:50px}.stamp--sq span{font-size:20px}
/* 2 sale */
.ab--sale .kicker{position:absolute;left:0;right:0;top:220px}
.sale__h{position:absolute;left:0;right:0;top:280px;text-align:center;font-size:124px}
.sale__cards{position:absolute;left:72px;right:72px;top:560px;display:grid;grid-template-columns:1fr 1fr;gap:26px}
.sc{display:grid;align-content:start;gap:6px;padding:40px 38px;border-radius:34px;background:rgba(11,23,63,.75);box-shadow:inset 0 0 0 2px var(--line)}
.sc small{font-size:26px;font-weight:700;color:var(--r3)}.sc s{font-size:32px;color:var(--r3);margin-top:16px}.sc b{font-family:Anybody;font-weight:900;font-size:110px;line-height:.95;letter-spacing:-.03em}
.sc p{font-size:25px;line-height:1.35;color:var(--r2);margin-top:16px}
.sc--hi{background:var(--r);color:var(--v900);box-shadow:0 30px 70px -20px rgba(0,0,0,.7)}.sc--hi small,.sc--hi s,.sc--hi p{color:var(--v600)}
.covers{position:absolute;left:72px;right:72px;bottom:190px;display:grid;grid-template-columns:repeat(5,1fr);gap:12px}.covers img{width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:14px;box-shadow:0 14px 30px -12px rgba(0,0,0,.8)}
.sale__note{position:absolute;left:0;right:0;bottom:128px;font-size:27px!important;text-align:center;font-size:30px;color:var(--r2)}.ab--sale .url{position:absolute;left:0;right:0;bottom:70px}
/* 3 key */
.key__copy{position:absolute;left:72px;top:200px;width:560px}.ab--key .h-xl{font-size:90px}
.phone--key{right:-30px;top:300px;rotate:-5deg}
.keyflip{position:absolute;left:72px;top:900px;display:flex;align-items:center;gap:20px;z-index:3}
.keyflip svg{width:54px;height:54px;color:var(--r3)}
.kchip{padding:18px 32px;border-radius:999px;font-weight:850;font-size:44px;box-shadow:inset 0 0 0 3px var(--r3)}
.kchip--on{background:var(--r);color:var(--v900);box-shadow:0 20px 40px -14px rgba(0,0,0,.7)}
/* 4 stage */
.ab--stage .kicker{position:absolute;left:0;right:0;top:200px}
.ab--stage .h-xl{position:absolute;left:60px;right:60px;top:255px;font-size:84px}
.ab--stage .lede{position:absolute;left:0;right:0;top:530px;font-size:29px}
.duo .phone--l{left:110px;top:720px;rotate:-6deg;z-index:1}.duo .phone--r{right:110px;top:680px;rotate:5deg;z-index:2}
/* 5 offline */
.off__copy{position:absolute;left:72px;top:200px;width:560px}.ab--off .h-xl{font-size:84px}
.ticks{display:grid;gap:16px;margin-top:34px}.ticks p{display:flex;align-items:center;gap:16px;font-size:29px;font-weight:650}
.ticks i{width:40px;height:40px;border-radius:50%;background:var(--r);flex:none;position:relative}.ticks i::after{content:"";position:absolute;left:12px;top:9px;width:11px;height:18px;border:solid var(--v900);border-width:0 4px 4px 0;rotate:40deg}
.phone--off{right:-20px;top:290px;rotate:5deg}
.off__badge{position:absolute;right:300px;top:200px;z-index:4;display:flex;align-items:center;gap:12px;padding:16px 26px;border-radius:999px;background:#f5a524;color:#241500;font-weight:850;font-size:26px;rotate:-6deg;box-shadow:0 20px 40px -14px rgba(0,0,0,.7)}
.off__badge svg{width:30px;height:30px}
/* 6 band */
.band__copy{position:absolute;left:72px;top:200px;width:540px}.ab--band .h-xl{font-size:88px}
.phone--band{right:-10px;top:300px;rotate:5deg}
.chat{position:absolute;left:72px;top:820px;width:520px;display:grid;gap:14px;z-index:4}
.bubble{justify-self:start;max-width:470px;padding:20px 24px;border-radius:28px 28px 28px 8px;background:#f2f4fb;color:#13204c;font-size:26px;line-height:1.35;box-shadow:0 20px 40px -16px rgba(0,0,0,.7)}
.bubble b{display:block;font-size:20px;color:#2d4ea6;margin-bottom:2px}
.bubble--link{display:flex;gap:16px;align-items:center}.bl__ic img{width:72px;height:72px;border-radius:18px;display:block}.bubble--link b{font-size:26px;color:#13204c}.bubble--link small{display:block;font-size:20px;color:#4a5683}
/* 7 one song */
.one__copy{position:absolute;left:72px;top:200px;width:540px}
.big-price{font-size:36px;color:var(--r2);margin-top:20px}.big-price b{display:block;font-family:Anybody;font-weight:900;font-size:150px;line-height:.95;letter-spacing:-.04em;color:var(--r)}
.phone--one{right:-24px;top:280px;rotate:5deg}
/* 8 laptop */
.ab--lap .kicker{position:absolute;left:0;right:0;top:200px}
.ab--lap .h-xl{position:absolute;left:80px;right:80px;top:255px;font-size:80px}
.ab--lap .lede{position:absolute;left:0;right:0;top:520px;font-size:29px}
.laptop--main{left:150px;top:690px}
.keys{position:absolute;left:0;right:0;bottom:40px;display:flex;justify-content:center;align-items:center;gap:12px;font-size:26px;color:var(--r2)}
.keys kbd{display:inline-grid;place-items:center;min-width:56px;height:52px;padding:0 16px;border-radius:12px;font:800 24px Albert;color:var(--r);background:var(--v800);box-shadow:inset 0 -4px 0 rgba(0,0,0,.35),inset 0 0 0 2px var(--line)}
.keys span{margin-right:16px}
/* 9 hire */
.hire{position:absolute;left:72px;right:72px;top:230px}
.hire .h-xxl{margin-top:6px}
.hire__steps{display:grid;gap:16px;margin:56px auto 0;max-width:720px}
.hire__steps div{display:flex;align-items:center;gap:22px;padding:22px 28px;border-radius:24px;background:rgba(11,23,63,.72);box-shadow:inset 0 0 0 2px var(--line);font-size:31px;font-weight:650}
.hire__steps b{display:grid;place-items:center;flex:none;width:58px;height:58px;border-radius:50%;background:var(--r);color:var(--v900);font-family:Anybody;font-size:30px}
'''

import json
songs = json.loads((HERE / 'cap' / 'songs.json').read_text())
def cov(s, ar='16:10', w=400):
    import re
    m = re.match(r'^(https://res\.cloudinary\.com/[^/]+/image/upload/)(.+)$', s.get('cover') or '')
    return f"{m.group(1)}{'c_crop,w_1.0,h_0.88,g_north/' if s.get('trim') else ''}c_fill,g_center,ar_{ar},w_{w}/f_auto,q_auto/{m.group(2)}" if m else ''
# songs.json holds only the songs that are live on the site; The Name of Jesus is sold on its own (arena only)
std = [x for x in songs if x['slug'] != 'the-name-of-jesus' and x.get('cover')]
picks = [x for x in songs if x.get('cover')][:5]
def card(x):
    return f'<div class="cc"><img src="{cov(x, "16:9", 480)}" alt=""><b>{x["title"]}</b><small>{x["artist"] or "&nbsp;"}</small></div>'
def shelf(rows):
    out, n, per = [], len(std), 7
    for i in range(rows):
        seq = [std[(i * 5 + k) % n] for k in range(per)]  # each row starts further along, so rows don't repeat each other
        out.append(f'<div class="shelf__row" style="--i:{i}">{"".join(card(x) for x in seq)}</div>')
    return ''.join(out)
boards[:] = [b.replace('COVERS', ''.join(f'<img src="{cov(x)}" alt="">' for x in picks))
             .replace('SHELF2', shelf(2)).replace('SHELF3', shelf(3))
             .replace('NSTD', str(len(std))).replace('NALL', str(len(songs))) for b in boards]
html = f'''<!doctype html><html><head><meta charset="utf-8"><style>{CSS}{CSS_FIX}{CSS_VST}{CSS_MS}</style></head><body>{''.join(boards)}</body></html>'''
(HERE / 'designs.html').write_text(html)
print('boards:', len(boards))
