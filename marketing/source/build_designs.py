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



# ---------- 13. MILESTONE: 50 sales, Christmas edition (post it only once it's true) ----------
board('13-milestone-50-feed', 1080, 1350, f"""
  <div class="ms2__bg"></div><div class="snow"><span style="left:703px;top:98px;width:26px;opacity:0.48"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:579px;top:494px;width:18px;opacity:0.41"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:63px;top:685px;width:22px;opacity:0.29"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:40px;top:585px;width:19px;opacity:0.52"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:75px;top:122px;width:21px;opacity:0.34"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:134px;top:301px;width:27px;opacity:0.55"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:623px;top:536px;width:20px;opacity:0.41"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:1054px;top:63px;width:30px;opacity:0.56"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:927px;top:391px;width:36px;opacity:0.55"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:690px;top:503px;width:24px;opacity:0.40"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:592px;top:85px;width:26px;opacity:0.56"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:64px;top:278px;width:39px;opacity:0.30"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:735px;top:577px;width:22px;opacity:0.33"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:489px;top:405px;width:23px;opacity:0.42"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:788px;top:389px;width:31px;opacity:0.34"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:1059px;top:159px;width:18px;opacity:0.40"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:164px;top:660px;width:26px;opacity:0.45"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:42px;top:902px;width:39px;opacity:0.49"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:946px;top:424px;width:29px;opacity:0.47"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:626px;top:616px;width:33px;opacity:0.27"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:66px;top:947px;width:38px;opacity:0.52"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:888px;top:384px;width:37px;opacity:0.53"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span></div><div class="cfs"><i class="cf" style="left:112px;top:495px;width:12px;height:26px;background:#ffd977;transform:rotate(34deg)"></i><i class="cf cf--s" style="left:476px;top:86px;width:14px;height:5px;border-top:4px solid #f5c451;transform:rotate(52deg)"></i><i class="cf" style="left:163px;top:79px;width:5px;height:11px;background:#e9eefa;transform:rotate(13deg)"></i><i class="cf" style="left:225px;top:293px;width:7px;height:16px;background:#e2483c;transform:rotate(308deg)"></i><i class="cf" style="left:133px;top:662px;width:9px;height:9px;border-radius:50%;background:#ff8b78"></i><i class="cf" style="left:156px;top:585px;width:6px;height:13px;background:#ff8b78;transform:rotate(354deg)"></i><i class="cf cf--s" style="left:25px;top:742px;width:29px;height:11px;border-top:4px solid #e2483c;transform:rotate(75deg)"></i><i class="cf" style="left:987px;top:591px;width:10px;height:21px;background:#7fd1a8;transform:rotate(46deg)"></i><i class="cf cf--s" style="left:180px;top:602px;width:21px;height:8px;border-top:4px solid #e9eefa;transform:rotate(257deg)"></i><i class="cf" style="left:1064px;top:665px;width:6px;height:13px;background:#ff8b78;transform:rotate(116deg)"></i><i class="cf" style="left:1069px;top:616px;width:13px;height:13px;border-radius:50%;background:#e2483c"></i><i class="cf" style="left:1033px;top:349px;width:6px;height:14px;background:#e2483c;transform:rotate(41deg)"></i><i class="cf cf--s" style="left:221px;top:487px;width:34px;height:12px;border-top:4px solid #f5c451;transform:rotate(245deg)"></i><i class="cf" style="left:901px;top:94px;width:11px;height:11px;border-radius:50%;background:#7fd1a8"></i><i class="cf" style="left:193px;top:616px;width:8px;height:17px;background:#f5c451;transform:rotate(202deg)"></i><i class="cf" style="left:803px;top:66px;width:5px;height:10px;background:#ffd977;transform:rotate(65deg)"></i><i class="cf cf--s" style="left:1012px;top:122px;width:14px;height:5px;border-top:4px solid #ffd977;transform:rotate(10deg)"></i><i class="cf cf--s" style="left:1049px;top:507px;width:24px;height:8px;border-top:4px solid #7fd1a8;transform:rotate(71deg)"></i><i class="cf" style="left:941px;top:644px;width:6px;height:13px;background:#f5c451;transform:rotate(128deg)"></i><i class="cf" style="left:901px;top:48px;width:9px;height:19px;background:#ff8b78;transform:rotate(339deg)"></i><i class="cf cf--s" style="left:977px;top:328px;width:17px;height:6px;border-top:4px solid #ffd977;transform:rotate(272deg)"></i><i class="cf" style="left:153px;top:483px;width:7px;height:15px;background:#e9eefa;transform:rotate(31deg)"></i><i class="cf cf--s" style="left:847px;top:83px;width:18px;height:7px;border-top:4px solid #f5c451;transform:rotate(127deg)"></i><i class="cf" style="left:46px;top:76px;width:13px;height:13px;border-radius:50%;background:#e9eefa"></i><i class="cf cf--s" style="left:985px;top:346px;width:25px;height:9px;border-top:4px solid #e9eefa;transform:rotate(310deg)"></i><i class="cf" style="left:1017px;top:545px;width:11px;height:23px;background:#e9eefa;transform:rotate(103deg)"></i><i class="cf" style="left:148px;top:95px;width:12px;height:12px;border-radius:50%;background:#e2483c"></i><i class="cf" style="left:327px;top:95px;width:9px;height:21px;background:#7fd1a8;transform:rotate(329deg)"></i><i class="cf" style="left:154px;top:689px;width:10px;height:10px;border-radius:50%;background:#ffd977"></i><i class="cf" style="left:899px;top:126px;width:9px;height:9px;border-radius:50%;background:#e9eefa"></i><i class="cf cf--s" style="left:780px;top:15px;width:30px;height:11px;border-top:4px solid #ff8b78;transform:rotate(225deg)"></i><i class="cf" style="left:122px;top:716px;width:6px;height:14px;background:#f5c451;transform:rotate(43deg)"></i><i class="cf" style="left:43px;top:608px;width:11px;height:24px;background:#ffd977;transform:rotate(216deg)"></i><i class="cf" style="left:864px;top:143px;width:9px;height:20px;background:#e2483c;transform:rotate(8deg)"></i><i class="cf" style="left:866px;top:65px;width:11px;height:24px;background:#f5c451;transform:rotate(135deg)"></i><i class="cf" style="left:118px;top:126px;width:11px;height:25px;background:#ffd977;transform:rotate(103deg)"></i><i class="cf" style="left:222px;top:348px;width:10px;height:23px;background:#e2483c;transform:rotate(177deg)"></i><i class="cf" style="left:1074px;top:29px;width:8px;height:19px;background:#7fd1a8;transform:rotate(258deg)"></i><i class="cf" style="left:205px;top:370px;width:14px;height:14px;border-radius:50%;background:#f5c451"></i><i class="cf cf--s" style="left:901px;top:307px;width:19px;height:7px;border-top:4px solid #e2483c;transform:rotate(352deg)"></i><i class="cf" style="left:952px;top:568px;width:12px;height:26px;background:#ff8b78;transform:rotate(177deg)"></i><i class="cf" style="left:904px;top:11px;width:5px;height:11px;background:#ff8b78;transform:rotate(83deg)"></i><i class="cf" style="left:49px;top:145px;width:6px;height:14px;background:#ff8b78;transform:rotate(1deg)"></i><i class="cf cf--s" style="left:1039px;top:759px;width:15px;height:5px;border-top:4px solid #e2483c;transform:rotate(125deg)"></i><i class="cf" style="left:953px;top:170px;width:7px;height:16px;background:#f5c451;transform:rotate(171deg)"></i><i class="cf" style="left:217px;top:394px;width:10px;height:23px;background:#f5c451;transform:rotate(135deg)"></i><i class="cf" style="left:155px;top:458px;width:9px;height:9px;border-radius:50%;background:#f5c451"></i><i class="cf" style="left:949px;top:304px;width:6px;height:12px;background:#7fd1a8;transform:rotate(253deg)"></i><i class="cf cf--s" style="left:47px;top:652px;width:30px;height:11px;border-top:4px solid #7fd1a8;transform:rotate(219deg)"></i></div><svg class="lights" viewBox="0 0 1080 110" width="1080" height="110"><path d="M-20,30 Q25,70 70,30 Q115,70 160,30 Q205,70 250,30 Q295,70 340,30 Q385,70 430,30 Q475,70 520,30 Q565,70 610,30 Q655,70 700,30 Q745,70 790,30 Q835,70 880,30 Q925,70 970,30 Q1015,70 1060,30 Q1105,70 1150,30 Q1195,70 1240,30" fill="none" stroke="#0b173f" stroke-width="4"/><g transform="translate(25,50) rotate(11)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e2483c"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(115,50) rotate(2)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#f5c451"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(205,50) rotate(-10)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#7fd1a8"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(295,50) rotate(2)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e9eefa"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(385,50) rotate(10)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#ff8b78"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(475,50) rotate(2)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e2483c"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(565,50) rotate(4)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#f5c451"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(655,50) rotate(12)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#7fd1a8"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(745,50) rotate(12)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e9eefa"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(835,50) rotate(11)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#ff8b78"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(925,50) rotate(-14)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e2483c"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(1015,50) rotate(12)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#f5c451"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(1105,50) rotate(7)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#7fd1a8"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(1195,50) rotate(4)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e9eefa"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g></svg>
  {logo('logo--tc ms2__logo')}
  <p class="ms2__kick">Thank you, family!</p>
  <div class="ms2__badge "><div class="ms2__rays"></div><div class="ms2__disc"><b>50</b></div><div class="ms2__ribbon"><span>sales crossed</span></div></div>
  <h1 class="ms2__h">on pjazzstudios</h1>
  <div class="ms2__panel">
    <p class="ms2__push"><b>Hurry!</b> Grab the stem bundles at ridiculous Christmas prices before they go back up.</p>
    {PRICES}
    <div class="ms2__foot"><div class="cta"><span>Get the stems</span>{ARROW}</div>{url()}</div>
  </div>
""", 'ab--ms2')
board('13-milestone-50-story', 1080, 1920, f"""
  <div class="ms2__bg"></div><div class="snow"><span style="left:1033px;top:1234px;width:37px;opacity:0.28"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:92px;top:80px;width:38px;opacity:0.51"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:407px;top:867px;width:37px;opacity:0.35"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:55px;top:36px;width:19px;opacity:0.48"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:574px;top:470px;width:32px;opacity:0.30"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:285px;top:877px;width:39px;opacity:0.40"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:76px;top:1790px;width:25px;opacity:0.52"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:970px;top:177px;width:35px;opacity:0.40"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:914px;top:451px;width:19px;opacity:0.52"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:817px;top:443px;width:27px;opacity:0.56"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:702px;top:884px;width:30px;opacity:0.32"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:983px;top:552px;width:20px;opacity:0.58"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:50px;top:1215px;width:27px;opacity:0.47"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:144px;top:926px;width:21px;opacity:0.55"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:107px;top:418px;width:29px;opacity:0.57"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:308px;top:895px;width:30px;opacity:0.31"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:593px;top:598px;width:27px;opacity:0.35"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:93px;top:908px;width:24px;opacity:0.51"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:1073px;top:743px;width:32px;opacity:0.39"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:81px;top:173px;width:23px;opacity:0.42"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:807px;top:503px;width:33px;opacity:0.29"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:682px;top:537px;width:32px;opacity:0.28"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:122px;top:701px;width:29px;opacity:0.53"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:1026px;top:1309px;width:30px;opacity:0.41"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:449px;top:722px;width:25px;opacity:0.52"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:131px;top:636px;width:27px;opacity:0.44"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:351px;top:649px;width:23px;opacity:0.31"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:211px;top:23px;width:30px;opacity:0.36"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:799px;top:486px;width:26px;opacity:0.53"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:70px;top:749px;width:22px;opacity:0.26"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span></div><div class="cfs"><i class="cf cf--s" style="left:940px;top:475px;width:20px;height:7px;border-top:4px solid #ffd977;transform:rotate(192deg)"></i><i class="cf" style="left:137px;top:527px;width:6px;height:6px;border-radius:50%;background:#e9eefa"></i><i class="cf" style="left:1050px;top:308px;width:6px;height:12px;background:#ffd977;transform:rotate(79deg)"></i><i class="cf" style="left:1050px;top:135px;width:13px;height:13px;border-radius:50%;background:#f5c451"></i><i class="cf cf--s" style="left:1px;top:156px;width:30px;height:11px;border-top:4px solid #f5c451;transform:rotate(330deg)"></i><i class="cf cf--s" style="left:1039px;top:777px;width:30px;height:11px;border-top:4px solid #7fd1a8;transform:rotate(223deg)"></i><i class="cf cf--s" style="left:121px;top:87px;width:23px;height:8px;border-top:4px solid #e9eefa;transform:rotate(98deg)"></i><i class="cf" style="left:11px;top:374px;width:12px;height:12px;border-radius:50%;background:#e2483c"></i><i class="cf" style="left:954px;top:589px;width:5px;height:10px;background:#e9eefa;transform:rotate(126deg)"></i><i class="cf" style="left:60px;top:241px;width:8px;height:8px;border-radius:50%;background:#f5c451"></i><i class="cf" style="left:428px;top:8px;width:5px;height:11px;background:#7fd1a8;transform:rotate(258deg)"></i><i class="cf cf--s" style="left:960px;top:135px;width:18px;height:6px;border-top:4px solid #ff8b78;transform:rotate(312deg)"></i><i class="cf" style="left:158px;top:488px;width:6px;height:12px;background:#f5c451;transform:rotate(305deg)"></i><i class="cf" style="left:56px;top:75px;width:13px;height:13px;border-radius:50%;background:#ff8b78"></i><i class="cf" style="left:1077px;top:1155px;width:9px;height:20px;background:#ffd977;transform:rotate(94deg)"></i><i class="cf" style="left:85px;top:100px;width:15px;height:15px;border-radius:50%;background:#f5c451"></i><i class="cf" style="left:467px;top:61px;width:11px;height:11px;border-radius:50%;background:#ffd977"></i><i class="cf" style="left:868px;top:77px;width:11px;height:24px;background:#7fd1a8;transform:rotate(32deg)"></i><i class="cf" style="left:1034px;top:765px;width:7px;height:15px;background:#7fd1a8;transform:rotate(353deg)"></i><i class="cf cf--s" style="left:298px;top:5px;width:15px;height:5px;border-top:4px solid #7fd1a8;transform:rotate(33deg)"></i><i class="cf" style="left:1033px;top:1183px;width:14px;height:14px;border-radius:50%;background:#e2483c"></i><i class="cf" style="left:143px;top:616px;width:10px;height:23px;background:#7fd1a8;transform:rotate(155deg)"></i><i class="cf" style="left:85px;top:245px;width:5px;height:11px;background:#ffd977;transform:rotate(208deg)"></i><i class="cf" style="left:37px;top:685px;width:11px;height:24px;background:#ffd977;transform:rotate(218deg)"></i><i class="cf" style="left:1067px;top:328px;width:8px;height:17px;background:#ffd977;transform:rotate(49deg)"></i><i class="cf" style="left:1068px;top:1205px;width:8px;height:17px;background:#ffd977;transform:rotate(68deg)"></i><i class="cf" style="left:1070px;top:127px;width:15px;height:15px;border-radius:50%;background:#ffd977"></i><i class="cf" style="left:44px;top:364px;width:9px;height:20px;background:#f5c451;transform:rotate(97deg)"></i><i class="cf" style="left:81px;top:636px;width:6px;height:14px;background:#ff8b78;transform:rotate(308deg)"></i><i class="cf cf--s" style="left:114px;top:739px;width:15px;height:5px;border-top:4px solid #e2483c;transform:rotate(111deg)"></i><i class="cf" style="left:367px;top:55px;width:10px;height:22px;background:#f5c451;transform:rotate(306deg)"></i><i class="cf" style="left:987px;top:1010px;width:7px;height:16px;background:#ff8b78;transform:rotate(347deg)"></i><i class="cf" style="left:671px;top:97px;width:8px;height:18px;background:#ff8b78;transform:rotate(280deg)"></i><i class="cf" style="left:1067px;top:828px;width:13px;height:13px;border-radius:50%;background:#f5c451"></i><i class="cf" style="left:954px;top:513px;width:6px;height:13px;background:#e2483c;transform:rotate(329deg)"></i><i class="cf" style="left:6px;top:1118px;width:10px;height:10px;border-radius:50%;background:#f5c451"></i><i class="cf" style="left:953px;top:572px;width:5px;height:11px;background:#ffd977;transform:rotate(7deg)"></i><i class="cf" style="left:154px;top:1000px;width:12px;height:12px;border-radius:50%;background:#f5c451"></i><i class="cf" style="left:117px;top:608px;width:11px;height:23px;background:#e2483c;transform:rotate(64deg)"></i><i class="cf" style="left:47px;top:1132px;width:11px;height:25px;background:#f5c451;transform:rotate(311deg)"></i><i class="cf" style="left:173px;top:974px;width:9px;height:20px;background:#e9eefa;transform:rotate(207deg)"></i><i class="cf cf--s" style="left:611px;top:52px;width:22px;height:8px;border-top:4px solid #ffd977;transform:rotate(196deg)"></i><i class="cf" style="left:4px;top:1223px;width:13px;height:13px;border-radius:50%;background:#ffd977"></i><i class="cf" style="left:116px;top:159px;width:14px;height:14px;border-radius:50%;background:#e2483c"></i><i class="cf" style="left:44px;top:162px;width:5px;height:11px;background:#7fd1a8;transform:rotate(261deg)"></i></div><svg class="lights" viewBox="0 0 1080 110" width="1080" height="110"><path d="M-20,30 Q25,70 70,30 Q115,70 160,30 Q205,70 250,30 Q295,70 340,30 Q385,70 430,30 Q475,70 520,30 Q565,70 610,30 Q655,70 700,30 Q745,70 790,30 Q835,70 880,30 Q925,70 970,30 Q1015,70 1060,30 Q1105,70 1150,30 Q1195,70 1240,30" fill="none" stroke="#0b173f" stroke-width="4"/><g transform="translate(25,50) rotate(6)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e2483c"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(115,50) rotate(11)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#f5c451"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(205,50) rotate(-10)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#7fd1a8"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(295,50) rotate(-14)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e9eefa"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(385,50) rotate(13)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#ff8b78"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(475,50) rotate(-12)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e2483c"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(565,50) rotate(5)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#f5c451"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(655,50) rotate(9)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#7fd1a8"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(745,50) rotate(8)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e9eefa"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(835,50) rotate(12)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#ff8b78"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(925,50) rotate(-11)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e2483c"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(1015,50) rotate(-8)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#f5c451"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(1105,50) rotate(-10)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#7fd1a8"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(1195,50) rotate(14)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e9eefa"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g></svg>
  {logo('logo--tc ms2__logo')}
  <p class="ms2__kick ms2__kick--story">Thank you, family!</p>
  <div class="ms2__badge ms2__badge--story"><div class="ms2__rays"></div><div class="ms2__disc"><b>50</b></div><div class="ms2__ribbon"><span>sales crossed</span></div></div>
  <h1 class="ms2__h ms2__h--story">on pjazzstudios</h1>
  <div class="ms2__panel ms2__panel--story">
    <p class="ms2__push"><b>Hurry!</b> Grab the stem bundles at ridiculous Christmas prices before they go back up.</p>
    {PRICES}
    <div class="cta"><span>Get the stems</span>{ARROW}</div>{url('url--c')}
  </div>
""", 'ab--ms2')
board('13-milestone-50-square', 1080, 1080, f"""
  <div class="ms2__bg"></div><div class="snow"><span style="left:40px;top:197px;width:25px;opacity:0.51"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:943px;top:600px;width:33px;opacity:0.55"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:1070px;top:624px;width:34px;opacity:0.34"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:389px;top:826px;width:30px;opacity:0.40"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:803px;top:52px;width:35px;opacity:0.43"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:338px;top:2px;width:24px;opacity:0.47"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:36px;top:161px;width:39px;opacity:0.33"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:705px;top:24px;width:37px;opacity:0.26"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:3px;top:383px;width:24px;opacity:0.33"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:12px;top:697px;width:34px;opacity:0.58"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:1012px;top:792px;width:34px;opacity:0.36"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:48px;top:574px;width:37px;opacity:0.36"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:13px;top:595px;width:23px;opacity:0.57"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:846px;top:773px;width:32px;opacity:0.49"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:7px;top:912px;width:33px;opacity:0.59"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span><span style="left:251px;top:42px;width:28px;opacity:0.54"><svg viewBox="0 0 24 24"><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round" fill="none"><path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7"/><path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2"/></g></svg></span></div><div class="cfs"><i class="cf" style="left:753px;top:703px;width:11px;height:11px;border-radius:50%;background:#7fd1a8"></i><i class="cf" style="left:672px;top:64px;width:5px;height:10px;background:#ffd977;transform:rotate(16deg)"></i><i class="cf" style="left:115px;top:762px;width:5px;height:10px;background:#ffd977;transform:rotate(358deg)"></i><i class="cf" style="left:45px;top:568px;width:10px;height:22px;background:#7fd1a8;transform:rotate(34deg)"></i><i class="cf" style="left:885px;top:731px;width:5px;height:12px;background:#7fd1a8;transform:rotate(196deg)"></i><i class="cf" style="left:37px;top:695px;width:7px;height:15px;background:#7fd1a8;transform:rotate(323deg)"></i><i class="cf" style="left:108px;top:80px;width:7px;height:15px;background:#e2483c;transform:rotate(163deg)"></i><i class="cf" style="left:1005px;top:40px;width:8px;height:18px;background:#e2483c;transform:rotate(308deg)"></i><i class="cf" style="left:33px;top:339px;width:9px;height:9px;border-radius:50%;background:#e9eefa"></i><i class="cf" style="left:184px;top:1px;width:5px;height:10px;background:#e2483c;transform:rotate(27deg)"></i><i class="cf cf--s" style="left:687px;top:66px;width:21px;height:8px;border-top:4px solid #f5c451;transform:rotate(321deg)"></i><i class="cf" style="left:103px;top:761px;width:5px;height:10px;background:#ff8b78;transform:rotate(330deg)"></i><i class="cf" style="left:410px;top:725px;width:8px;height:19px;background:#ff8b78;transform:rotate(64deg)"></i><i class="cf" style="left:815px;top:617px;width:7px;height:15px;background:#e2483c;transform:rotate(297deg)"></i><i class="cf" style="left:715px;top:608px;width:9px;height:21px;background:#ff8b78;transform:rotate(224deg)"></i><i class="cf" style="left:781px;top:799px;width:7px;height:16px;background:#e9eefa;transform:rotate(267deg)"></i><i class="cf" style="left:255px;top:784px;width:6px;height:13px;background:#7fd1a8;transform:rotate(52deg)"></i><i class="cf" style="left:296px;top:90px;width:11px;height:24px;background:#e2483c;transform:rotate(105deg)"></i><i class="cf" style="left:501px;top:10px;width:11px;height:11px;border-radius:50%;background:#7fd1a8"></i><i class="cf cf--s" style="left:780px;top:722px;width:18px;height:6px;border-top:4px solid #ffd977;transform:rotate(347deg)"></i><i class="cf" style="left:521px;top:16px;width:12px;height:12px;border-radius:50%;background:#e9eefa"></i><i class="cf" style="left:943px;top:733px;width:10px;height:23px;background:#f5c451;transform:rotate(199deg)"></i><i class="cf" style="left:981px;top:87px;width:6px;height:13px;background:#e9eefa;transform:rotate(111deg)"></i><i class="cf cf--s" style="left:844px;top:771px;width:33px;height:12px;border-top:4px solid #e2483c;transform:rotate(51deg)"></i><i class="cf" style="left:514px;top:13px;width:7px;height:17px;background:#e9eefa;transform:rotate(175deg)"></i><i class="cf" style="left:1063px;top:291px;width:7px;height:16px;background:#e2483c;transform:rotate(140deg)"></i><i class="cf" style="left:66px;top:62px;width:12px;height:12px;border-radius:50%;background:#7fd1a8"></i><i class="cf" style="left:627px;top:90px;width:11px;height:25px;background:#7fd1a8;transform:rotate(205deg)"></i></div><svg class="lights" viewBox="0 0 1080 110" width="1080" height="110"><path d="M-20,30 Q25,70 70,30 Q115,70 160,30 Q205,70 250,30 Q295,70 340,30 Q385,70 430,30 Q475,70 520,30 Q565,70 610,30 Q655,70 700,30 Q745,70 790,30 Q835,70 880,30 Q925,70 970,30 Q1015,70 1060,30 Q1105,70 1150,30 Q1195,70 1240,30" fill="none" stroke="#0b173f" stroke-width="4"/><g transform="translate(25,50) rotate(2)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e2483c"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(115,50) rotate(-7)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#f5c451"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(205,50) rotate(11)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#7fd1a8"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(295,50) rotate(-2)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e9eefa"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(385,50) rotate(0)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#ff8b78"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(475,50) rotate(-8)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e2483c"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(565,50) rotate(-9)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#f5c451"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(655,50) rotate(-10)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#7fd1a8"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(745,50) rotate(10)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e9eefa"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(835,50) rotate(-12)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#ff8b78"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(925,50) rotate(11)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e2483c"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(1015,50) rotate(11)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#f5c451"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(1105,50) rotate(6)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#7fd1a8"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g><g transform="translate(1195,50) rotate(-8)"><rect x="-5" y="-4" width="10" height="9" rx="2" fill="#2d4ea6"/><ellipse cx="0" cy="16" rx="9" ry="13" fill="#e9eefa"/><ellipse cx="-3" cy="12" rx="2.6" ry="4" fill="#fff" opacity=".55"/></g></svg>
  {logo('logo--tl ms2__logo')}
  <div class="ms2__badge ms2__badge--sq"><div class="ms2__rays"></div><div class="ms2__disc"><b>50</b></div><div class="ms2__ribbon"><span>milestone</span></div></div>
  <p class="ms2__kick ms2__kick--sq">Thank you, family!</p>
  <h1 class="ms2__h ms2__h--sq">50 sales crossed on pjazzstudios</h1>
  <p class="ms2__push ms2__push--sq"><b>Hurry!</b> Grab the stem bundles at ridiculous Christmas prices before they go back up.</p>
  <div class="ms2__panel ms2__panel--sq">{PRICES}<div class="cta"><span>Get the stems</span>{ARROW}</div></div>
""", 'ab--ms2')





# ---------- 14. HOW-TO CAROUSEL: from buying to playing (Instagram carousel, 4:5) ----------
HOW = [
  ('1', 'Choose your bundle', 'On pjazzstudios.vercel.app, scroll to the bundles and tap the one you want.', 'how-bundles'),
  ('2', 'Pay with Paystack', 'Enter your name and email, then pay. Use an email you can open: your receipt goes there.', 'how-checkout'),
  ('3', 'Tap “Open my library”', 'After paying you come straight back. Tap the button to open your private library.', 'how-success'),
  ('4', 'Save your library', 'Add it to your home screen (Share, then Add to Home Screen) or bookmark it. It works on two devices.', 'how-library'),
  ('5', 'Play or download', 'Every song you bought is here. Tap Play, or download the files for your session.', 'how-library-songs'),
  ('6', 'Coming back later?', 'Open pjazzstudios on the same phone and tap “My library” at the top.', 'how-mylibrary'),
]
N = len(HOW) + 2
def dots(i):
    return '<div class="hw__dots">' + ''.join(f'<i class="{"on" if k == i else ""}"></i>' for k in range(N)) + '</div>'
board('14-howto-01-cover', 1080, 1350, f"""
  <div class="cloth"></div>
  {logo('logo--tl')}
  <p class="kicker hw__kick">Step-by-step guide</p>
  <h1 class="h-xl hw__cover-h">How to get your stems on pjazzstudios</h1>
  <p class="hw__cover-sub">From paying to playing in under two minutes. Save this post for later.</p>
  <div class="hw__fan">{phone('how-success', 330, 'hw__p1')}{phone('how-library-songs', 360, 'hw__p2')}</div>
  <div class="hw__swipe">Swipe {ARROW}</div>
  {dots(0)}
""", 'ab--hw')
for i, (n, h, t, img) in enumerate(HOW):
    board(f'14-howto-{i + 2:02d}-step{n}', 1080, 1350, f"""
  <div class="cloth"></div>
  {logo('logo--tl hw__logo')}
  <div class="hw__step"><b>{n}</b><span>of {len(HOW)}</span></div>
  <div class="hw__copy"><h1 class="h-xl hw__h">{h}</h1><p class="hw__t">{t}</p></div>
  {phone(img, 470, 'hw__phone')}
  {dots(i + 1)}
""", 'ab--hw')
board(f'14-howto-{N:02d}-help', 1080, 1350, f"""
  <div class="cloth"></div>
  {logo('logo--tl')}
  <p class="kicker hw__kick">Still stuck?</p>
  <h1 class="h-xl hw__cover-h">We’ll sort it out.</h1>
  <div class="hw__help">
    <div><b>1</b><p>Find your <strong>Paystack receipt</strong> in your email. Copy the payment reference (it starts with <code>pjz_</code>).</p></div>
    <div><b>2</b><p>Go to <strong>pjazzstudios.vercel.app/library</strong>, enter your email and that reference, and tap <strong>Open my library</strong>.</p></div>
    <div><b>3</b><p>Still stuck? Send the reference to Pjazz on <strong>WhatsApp: 0810 334 7802</strong>.</p></div>
  </div>
  <div class="hw__end"><div class="cta"><span>Get the stems</span>{ARROW}</div>{url()}</div>
  {dots(N - 1)}
""", 'ab--hw')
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
.ab--ms2{background:var(--v950)}
.ms2__bg{position:absolute;inset:0;background:radial-gradient(70% 45% at 50% 34%,rgba(245,196,81,.32),transparent 70%),radial-gradient(90% 60% at 50% 40%,#2a3f9e 0%,#16276c 45%,#0b173f 100%)}
.cfs,.snow{position:absolute;inset:0;pointer-events:none}.cf{position:absolute;border-radius:3px;box-shadow:0 4px 10px rgba(0,0,0,.25)}.cf--s{background:none!important;border-radius:50%;box-shadow:none}
.snow span{position:absolute;color:#fff;display:block}.snow svg{width:100%;height:100%;display:block}
.lights{position:absolute;left:0;top:0;filter:drop-shadow(0 6px 10px rgba(0,0,0,.4))}
.ab--ms2 .ms2__logo{top:118px}
.ms2__kick{position:absolute;left:0;right:0;top:196px;margin:0;text-align:center;font-family:Anybody;font-weight:880;font-stretch:112%;font-size:54px;letter-spacing:-.01em;color:#ffd977;text-shadow:0 4px 0 rgba(0,0,0,.25)}
.ms2__badge{position:absolute;left:50%;top:270px;width:560px;height:500px;margin-left:-280px}
.ms2__rays{position:absolute;left:50%;top:50%;width:860px;height:860px;margin:-470px 0 0 -430px;border-radius:50%;background:repeating-conic-gradient(rgba(255,217,119,.30) 0 7deg,transparent 7deg 18deg);-webkit-mask:radial-gradient(circle,#000 22%,transparent 68%);mask:radial-gradient(circle,#000 22%,transparent 68%)}
.ms2__disc{position:absolute;left:50%;top:0;width:430px;height:430px;margin-left:-215px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 50% 30%,#ffe9a6,#f5c451 45%,#d9982a 100%);box-shadow:0 0 0 12px rgba(255,217,119,.25),0 0 0 26px rgba(255,217,119,.12),0 40px 80px -20px rgba(0,0,0,.7),inset 0 -14px 0 rgba(0,0,0,.12)}
.ms2__disc::after{content:"";position:absolute;inset:22px;border-radius:50%;border:4px dashed rgba(17,34,90,.35)}
.ms2__disc b{font-family:Anybody;font-weight:900;font-stretch:115%;font-size:250px;line-height:1;letter-spacing:-.06em;color:var(--v900);margin-top:-18px;text-shadow:0 6px 0 rgba(255,255,255,.35)}
.ms2__ribbon{position:absolute;left:50%;bottom:28px;transform:translateX(-50%) rotate(-4deg);padding:20px 58px;background:linear-gradient(#ea5a4e,#c9372b);color:#fff;font-weight:900;font-size:44px;letter-spacing:.12em;text-transform:uppercase;white-space:nowrap;border-radius:10px;box-shadow:0 18px 30px -10px rgba(0,0,0,.6)}
.ms2__ribbon::before,.ms2__ribbon::after{content:"";position:absolute;top:18px;width:46px;height:100%;background:#9e2a21;z-index:-1}
.ms2__ribbon::before{left:-30px;clip-path:polygon(0 0,100% 0,100% 100%,0 100%,22px 50%)}.ms2__ribbon::after{right:-30px;clip-path:polygon(0 0,100% 0,78px 50%,100% 100%,0 100%);clip-path:polygon(0 0,100% 0,calc(100% - 22px) 50%,100% 100%,0 100%)}
.ms2__h{position:absolute;left:40px;right:40px;top:792px;margin:0;text-align:center;font-family:Anybody;font-weight:900;font-stretch:112%;font-size:76px;line-height:1;letter-spacing:-.03em;color:#fff;text-shadow:0 6px 0 rgba(0,0,0,.25)}
.ms2__panel{position:absolute;left:56px;right:56px;bottom:56px;display:grid;gap:20px;padding:28px 30px;border-radius:34px;background:rgba(11,23,63,.92);box-shadow:inset 0 0 0 3px rgba(245,196,81,.55),0 -20px 70px rgba(0,0,0,.45)}
.ms2__push{margin:0;font-size:30px;font-weight:700;line-height:1.3;text-wrap:balance}.ms2__push b{color:#ffd977;font-weight:900}
.ms2__panel .prices{margin:0}.ms2__panel .price{flex:1;min-width:0}.ms2__panel .price--hi{background:linear-gradient(#ffe9a6,#f5c451);box-shadow:none}
.ms2__foot{display:flex;align-items:center;justify-content:space-between;gap:20px}.ms2__panel .cta{margin:0;background:linear-gradient(#ea5a4e,#c9372b);color:#fff}.ms2__foot .url{margin:0;font-size:23px}
.ms2__kick--story{top:300px;font-size:64px}
.ms2__badge--story{top:400px;width:680px;height:620px;margin-left:-340px}.ms2__badge--story .ms2__disc{width:540px;height:540px;margin-left:-270px}.ms2__badge--story .ms2__disc b{font-size:310px}.ms2__badge--story .ms2__ribbon{font-size:54px;padding:24px 70px}.ms2__badge--story .ms2__rays{width:1060px;height:1060px;margin:-560px 0 0 -530px}
.ms2__h--story{top:1068px;font-size:86px}
.ms2__panel--story{left:64px;right:64px;bottom:90px;padding:36px;gap:26px}.ms2__panel--story .ms2__push{font-size:36px;text-align:center}.ms2__panel--story .price b{font-size:66px}.ms2__panel--story .cta{width:100%;justify-content:center;font-size:36px;padding:26px}.ms2__panel--story .url{margin:0;text-align:center}
.ms2__badge--sq{left:auto;right:40px;top:110px;margin:0;width:470px;height:430px}.ms2__badge--sq .ms2__disc{width:360px;height:360px;margin-left:-180px}.ms2__badge--sq .ms2__disc b{font-size:200px}.ms2__badge--sq .ms2__ribbon{font-size:34px;padding:16px 40px;bottom:30px}.ms2__badge--sq .ms2__rays{width:700px;height:700px;margin:-380px 0 0 -350px}
.ms2__kick--sq{left:72px;right:auto;top:200px;text-align:left;font-size:44px}
.ms2__h--sq{left:72px;right:auto;top:264px;width:520px;text-align:left;font-size:66px}
.ms2__push--sq{position:absolute;left:72px;top:560px;width:600px;font-size:31px}
.ms2__panel--sq{left:56px;right:56px;bottom:52px;grid-template-columns:1fr auto;align-items:center;padding:22px}.ms2__panel--sq .price{padding:14px 18px}.ms2__panel--sq .price b{font-size:46px}.ms2__panel--sq .cta{font-size:26px;padding:20px 26px}
'''
CSS_HOW = r'''
.ab--hw{background:radial-gradient(90% 60% at 50% 30%,#22378f 0%,var(--v900) 55%,var(--v950) 100%)}
.hw__kick{position:absolute;left:72px;top:210px;margin:0;color:#ffd977}
.ab .hw__cover-h{position:absolute;left:72px;right:72px;top:262px;font-size:84px;line-height:1}
.hw__cover-sub{position:absolute;left:72px;right:200px;top:560px;margin:0;font-size:32px;line-height:1.35;color:var(--r2)}
.hw__fan{position:absolute;left:0;right:0;bottom:-150px;height:720px}
.hw__fan .phone{position:absolute}.hw__p1{left:150px;bottom:-40px;transform:rotate(-8deg)}.hw__p2{right:140px;bottom:10px;transform:rotate(6deg)}
.hw__swipe{position:absolute;right:56px;top:640px;display:inline-flex;align-items:center;gap:12px;padding:16px 26px;border-radius:999px;background:#f5c451;color:var(--v900);font-weight:900;font-size:28px;box-shadow:0 18px 40px -16px rgba(0,0,0,.7)}.hw__swipe svg{width:28px;height:28px}
.hw__dots{position:absolute;left:50%;bottom:30px;transform:translateX(-50%);display:flex;justify-content:center;gap:12px;padding:12px 18px;border-radius:999px;background:rgba(11,23,63,.85);z-index:5}.hw__dots i{width:12px;height:12px;border-radius:50%;background:rgba(233,238,250,.3)}.hw__dots i.on{width:34px;border-radius:999px;background:#f5c451}
.ab--hw .hw__logo{transform:scale(.85);transform-origin:left top}
.hw__step{position:absolute;right:64px;top:56px;display:flex;align-items:baseline;gap:8px;padding:10px 24px 12px;border-radius:999px;background:rgba(11,23,63,.7);box-shadow:inset 0 0 0 2px var(--line)}
.hw__step b{font-family:Anybody;font-weight:900;font-size:44px;color:#ffd977;line-height:1}.hw__step span{font-size:24px;font-weight:700;color:var(--r3)}
.hw__copy{position:absolute;left:72px;right:72px;top:150px;display:grid;gap:22px}.ab .hw__h{margin:0;font-size:76px;line-height:1}
.hw__t{margin:0;font-size:32px;line-height:1.35;color:var(--r2);text-wrap:balance}
.hw__phone{position:absolute;left:50%;bottom:-70px;margin-left:-235px;box-shadow:0 40px 90px -30px rgba(0,0,0,.9)}
.hw__help{position:absolute;left:72px;right:72px;top:440px;display:grid;gap:22px}
.hw__help div{display:flex;gap:26px;align-items:flex-start;padding:28px 32px;border-radius:28px;background:rgba(11,23,63,.75);box-shadow:inset 0 0 0 2px var(--line)}
.hw__help b{flex:none;display:grid;place-items:center;width:62px;height:62px;border-radius:50%;background:#f5c451;color:var(--v900);font-family:Anybody;font-weight:900;font-size:34px}
.hw__help p{margin:6px 0 0;font-size:33px;line-height:1.35;color:var(--r2)}.hw__help strong{color:var(--r)}.hw__help code{font-size:.9em;padding:2px 10px;border-radius:8px;background:var(--v800);color:var(--r)}
.hw__end{position:absolute;left:72px;right:72px;bottom:96px;display:flex;align-items:center;justify-content:space-between}.hw__end .cta{margin:0}.hw__end .url{margin:0}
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
html = f'''<!doctype html><html><head><meta charset="utf-8"><style>{CSS}{CSS_FIX}{CSS_VST}{CSS_MS}{CSS_HOW}</style></head><body>{''.join(boards)}</body></html>'''
(HERE / 'designs.html').write_text(html)
print('boards:', len(boards))
