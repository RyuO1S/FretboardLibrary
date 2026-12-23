/* Fretboard Theory Library: works offline.
   The page itself is fetched fresh when there is a connection (so updates arrive at once) and kept for when there is none;
   guitar sounds and icons are kept once loaded (they never change); fonts and the sign-in library are refreshed in the background.
   Sign-in and saving (supabase.co) always go to the network. */
const CORE = 'fbl-core-v7', EXT = 'fbl-ext-v1';
const PRECACHE = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'snd/steel.json?v=2', 'snd/steel.mp3?v=2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CORE).then((c) => Promise.all(PRECACHE.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CORE && k !== EXT).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// "Keep all the guitar sounds for offline": the page sends the list of files
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type !== 'cache-all' || !Array.isArray(d.urls)) return;
  e.waitUntil(caches.open(CORE).then((c) => Promise.all(d.urls.map((u) => c.match(u).then((hit) => hit || c.add(u).catch(() => null))))).then(() => {
    if (e.source && e.source.postMessage) e.source.postMessage({ type: 'cache-all-done' });
  }));
});

const fresh = (req, key) => fetch(req).then((res) => {
  if (res && res.ok) { const copy = res.clone(); caches.open(CORE).then((c) => c.put(key || req, copy)); }
  return res;
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (/supabase\.co$/.test(url.hostname)) return;   // accounts and saving: never from a cache
  if (url.origin === location.origin) {
    if (/\/video\//.test(url.pathname)) return;   // the film streams from the network (seeking needs range requests; too big to keep)
    const isPage = req.mode === 'navigate' || /\/$|\.html$/.test(url.pathname) || /config\.js$/.test(url.pathname);
    if (isPage) {
      // the newest page when online; the kept one when offline (or when the network is very slow)
      e.respondWith(new Promise((resolve) => {
        let done = false;
        const fallback = () => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html')).then((hit) => { if (!done && hit) { done = true; resolve(hit); } });
        const t = setTimeout(fallback, 4000);
        fresh(req, req.mode === 'navigate' ? 'index.html' : null).then((res) => { clearTimeout(t); if (!done) { done = true; resolve(res); } }).catch(() => { clearTimeout(t); fallback().then(() => { if (!done) { done = true; resolve(Response.error()); } }); });
      }));
      return;
    }
    if (/\/(snd|icons)\//.test(url.pathname) || /\.webmanifest$/.test(url.pathname)) {
      e.respondWith(caches.match(req).then((hit) => hit || fresh(req)));
      return;
    }
    e.respondWith(caches.match(req).then((hit) => { const net = fresh(req).catch(() => hit); return hit || net; }));
    return;
  }
  // fonts and the sign-in library from their CDNs
  if (/fonts\.(googleapis|gstatic)\.com$|cdn\.jsdelivr\.net$/.test(url.hostname)) {
    e.respondWith(caches.open(EXT).then((c) => c.match(req).then((hit) => {
      const net = fetch(req).then((res) => { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })));
  }
});
