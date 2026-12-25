/* pjazzstudios service worker
 * - keeps the app's pages, styles and scripts so the library and song pages open offline
 * - keeps the latest catalogue and each buyer's library (network first, saved copy when offline)
 * - plays stems saved with "Save for stage" straight from the phone, with byte-range support
 */
const VERSION = 'v21';
const SHELL = `pjz-shell-${VERSION}`;
const DATA = 'pjz-data';
const IMAGES = 'pjz-img';
const STAGE = 'pjz-stage'; // saved stems; never cleared on update, only by the buyer

const SHELL_FILES = [
  '/library', '/stage', '/song', '/stems', '/loops', '/',
  '/css/site.css', '/css/app.css', '/css/library-app.css', '/css/song.css', '/css/library.css', '/css/stage.css', '/css/stems.css', '/css/loops.css',
  '/js/data.js', '/js/app-shell.js', '/js/library-app.js', '/js/devices-ui.js', '/js/install.js', '/js/library.js', '/js/stage.js', '/js/stage-store.js', '/js/song.js', '/js/player.js', '/js/stems.js', '/js/site.js', '/js/loops.js', '/js/loops-ui.js',
  '/js/vendor/soundtouch-node.js', '/js/vendor/soundtouch-processor.js',
  '/assets/fonts/anybody-latin.woff2', '/assets/fonts/albert-sans-latin.woff2',
  '/assets/brand/favicon.svg', '/assets/brand/mark.svg',
  '/assets/app/icon-192.png', '/assets/app/apple-touch-icon.png',
  '/assets/cloth/oniko.svg', '/assets/cloth/oniko-soft.svg', '/assets/cloth/ladder.svg', '/assets/cloth/stitch.svg',
  '/assets/cloth/mottle.svg', '/assets/cloth/mottle-soft.svg', '/assets/cloth/weave.svg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('pjz-shell-') && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});

// a saved stem is stored under its address without the query (signed links change their token)
const stageKey = (url) => url.split('?')[0];

async function fromStage(request) {
  const cache = await caches.open(STAGE);
  const hit = await cache.match(stageKey(request.url));
  if (!hit) return null;
  const range = request.headers.get('range');
  if (!range) return hit;
  const blob = await hit.blob();
  const m = /bytes=(\d*)-(\d*)/.exec(range);
  const size = blob.size;
  let start = m && m[1] ? Number(m[1]) : 0;
  let end = m && m[2] ? Number(m[2]) : size - 1;
  if (m && !m[1] && m[2]) { start = Math.max(0, size - Number(m[2])); end = size - 1; } // suffix range
  if (start >= size) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  end = Math.min(end, size - 1);
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': hit.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

// Mark a cached fallback so the page can tell the buyer they're offline
function fromCache(hit) {
  const headers = new Headers(hit.headers);
  headers.set('x-pjz-offline', '1');
  return new Response(hit.body, { status: hit.status, statusText: hit.statusText, headers });
}

async function networkFirst(request, cacheName, { ignoreSearch = false } = {}) {
  const cache = await caches.open(cacheName);
  try {
    const res = await fetch(request);
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch (err) {
    const hit = await cache.match(request, { ignoreSearch });
    if (hit) return fromCache(hit);
    throw err;
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // the admin always talks to the live site
  if (url.origin === location.origin && /^\/(admin|js\/admin|css\/admin|api\/(media|checkout|verify|free|request))/.test(url.pathname)) return;

  // audio: saved stems first, then the network
  if (req.destination === 'audio' || /\/(video|raw)\/(authenticated|upload)\//.test(url.pathname) || url.pathname.includes('/storage/v1/object/')) {
    e.respondWith(fromStage(req).then((hit) => hit || fetch(req)));
    return;
  }

  // the buyer's library and the catalogue: fresh when online, saved copy offline
  if (url.origin === location.origin && url.pathname === '/api/library') {
    e.respondWith(networkFirst(req, DATA));
    return;
  }
  if (url.hostname.endsWith('.supabase.co') && url.pathname.startsWith('/rest/v1/')) {
    e.respondWith(networkFirst(req, DATA));
    return;
  }

  // pages: fresh when online; offline, the saved page (song pages share one file, so match without the query)
  if (req.mode === 'navigate' && url.origin === location.origin) {
    e.respondWith((async () => {
      try {
        const res = await fetch(req);
        if (res.ok) (await caches.open(SHELL)).put(url.pathname, res.clone());
        return res;
      } catch {
        const cache = await caches.open(SHELL);
        return (await cache.match(url.pathname)) || (await cache.match(url.pathname, { ignoreSearch: true })) || (await cache.match('/library'));
      }
    })());
    return;
  }

  // covers: saved after the first view
  if (url.hostname === 'res.cloudinary.com' && url.pathname.includes('/image/')) {
    e.respondWith((async () => {
      const cache = await caches.open(IMAGES);
      const hit = await cache.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') cache.put(req, res.clone());
      return res;
    })());
    return;
  }

  // fonts, icons and cloth textures never change: saved copy first
  if (url.origin === location.origin && url.pathname.startsWith('/assets/')) {
    e.respondWith(caches.open(SHELL).then(async (cache) => (await cache.match(req)) || fetch(req).then((res) => { if (res.ok) cache.put(req, res.clone()); return res; })));
    return;
  }
  // scripts, styles and data files: fresh when online, so updates arrive at once; saved copy offline
  if (url.origin === location.origin && !url.pathname.startsWith('/api/')) {
    e.respondWith(networkFirst(req, SHELL, { ignoreSearch: true }));
  }
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'skip-waiting') self.skipWaiting();
});
