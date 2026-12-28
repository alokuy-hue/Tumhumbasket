/* TUM HUM basket service worker v8
   Caches the storefront app shell + images for fast repeat visits.
   NEVER caches: admin.html, Supabase API/auth, WhatsApp, or non-GET. */
const CACHE = 'thb-v9-7';
const SHELL = [
  './',
  'index.html',
  'supabase-config.js',
  'manifest.json',
  'icon.svg',
  'assets.js?v=9.7'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.allSettled(SHELL.map(url =>
        fetch(url, {cache: 'reload'}).then(res => { if (res.ok) return cache.put(url, res); })
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isExcluded(url) {
  return url.pathname.endsWith('/admin.html') ||
    url.pathname.endsWith('/version.json') ||
    url.hostname.endsWith('.supabase.co') ||
    url.hostname === 'wa.me' ||
    url.hostname.endsWith('.whatsapp.com');
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (!/^https?:$/.test(url.protocol)) return;
  if (isExcluded(url)) return; // network only, never cached

  // Page navigations: network first, fall back to cached storefront.
  if (req.mode === 'navigate') {
    if (url.pathname.endsWith('/admin.html')) return;
    event.respondWith(
      fetch(req.url, {cache: 'no-cache'})
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(cache => cache.put('index.html', copy));
          }
          return res;
        })
        .catch(() => caches.match('index.html'))
    );
    return;
  }

  const sameOrigin = url.origin === self.location.origin;

  // assets.js (product photos): network first so new photos/version
  // kabhi purane cache se na atke; offline par cached copy.
  if (sameOrigin && url.pathname.endsWith('/assets.js')) {
    event.respondWith(
      fetch(req.url, {cache: 'no-cache'})
        .then(res => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(cache => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req, {ignoreSearch: true}))
    );
    return;
  }
  const isImage = req.destination === 'image' || /\.(webp|png|jpg|jpeg|gif|svg)$/i.test(url.pathname);
  const isShellAsset = sameOrigin && /\.(js|css|json)$/i.test(url.pathname);

  if (isImage || isShellAsset) {
    // Stale-while-revalidate
    event.respondWith(
      caches.open(CACHE).then(cache =>
        cache.match(req).then(cached => {
          const network = fetch(req, {cache: 'no-cache'}).then(res => {
            if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
            return res;
          }).catch(() => cached);
          return cached || network;
        })
      )
    );
  }
});
