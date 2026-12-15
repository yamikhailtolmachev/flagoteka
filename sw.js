// Bump VERSION on each release that changes the HTML, icons or manifest.
const VERSION = '1.4.10';
const PREFIX = 'flagoteka:' + self.registration.scope + ':';
const CACHE = PREFIX + VERSION;
const URLS = ['index.html', 'styles.css', 'app.js', 'pwa.js', 'countries.js', 'flags.js', 'sw.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'CountryInfo-LICENSE.txt', 'Unicode-LICENSE.txt', 'Babel-LICENSE.txt', 'Pycountry-LICENSE.txt', 'Pycountry-COPYRIGHT.txt', 'ISO-CODES-NOTICE.txt', 'Apache-2.0.txt', 'THIRD-PARTY-NOTICES.md', 'CREDITS.md', 'README.md'].map(path => new URL(path, self.registration.scope).href);
const HOME = URLS[0];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(URLS.map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (!url.href.startsWith(self.registration.scope)) return;
  const root = new URL(self.registration.scope);
  if (req.mode === 'navigate' && (url.pathname === root.pathname || url.pathname === new URL(HOME).pathname)) {
    // Prefer the current online release and fall back to the installed copy offline.
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(req, {cache: 'no-cache'});
        if (response.ok) { await cache.put(HOME, response.clone()); return response; }
        return (await cache.match(HOME)) || response;
      } catch (_) { return (await cache.match(HOME)) || Response.error(); }
    })());
  } else if (URLS.includes(url.href)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(req, {cache: 'no-cache'});
        if (response.ok) { await cache.put(req, response.clone()); return response; }
        return (await cache.match(req)) || response;
      } catch (_) { return (await cache.match(req)) || Response.error(); }
    })());
  }
});
