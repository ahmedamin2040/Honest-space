// Honest Space service worker — lets the app open offline.
// IMPORTANT: it never touches Supabase, so account data is always read fresh and never stored here.
const CACHE_NAME = 'honest-space-cache-v4';
const CORE_ASSETS = [
  './index.html',
  './manifest.json',
  './logo-192.png',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',
  'https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js',
  'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'
];
// Only these outside hosts may be cached (public libraries and fonts)
const CACHEABLE_HOSTS = new Set([
  'cdn.jsdelivr.net',
  'unpkg.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
]);

// 1. INSTALL: store the app shell. One failed file does not block the rest.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

// 2. ACTIVATE: remove old versions of our own cache
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(
        names.filter((n) => n.startsWith('honest-space-cache-') && n !== CACHE_NAME).map((n) => caches.delete(n))
      ))
      .then(() => self.clients.claim())
  );
});

async function openPage(request) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const fresh = await fetch(request);
    if (fresh.ok && new URL(request.url).pathname.replace(/index\.html$/, '') === new URL('./', self.location).pathname) {
      cache.put('./index.html', fresh.clone());
    }
    return fresh;
  } catch {
    return (await cache.match('./index.html')) || Response.error();
  }
}

// Serve the stored copy at once and refresh it in the background
async function openAsset(event, request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  const refresh = fetch(request).then(async (res) => {
    // "opaque" = a public script/font from the hosts listed above
    if (res.ok || res.type === 'opaque') await cache.put(request, res.clone());
    return res;
  });
  if (cached) {
    event.waitUntil(refresh.catch(() => {}));
    return cached;
  }
  return refresh.catch(() => Response.error());
}

// 3. FETCH
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);

  if (request.mode === 'navigate') {
    if (url.origin === self.location.origin) event.respondWith(openPage(request));
    return;
  }
  // Anything else (Supabase, Spotify, live rooms…) goes straight to the network
  if (url.origin !== self.location.origin && !CACHEABLE_HOSTS.has(url.hostname)) return;
  // Vercel's own files (Web Analytics) are never stored here
  if (url.pathname.startsWith('/_vercel/')) return;
  event.respondWith(openAsset(event, request));
});

// 4. A tapped timer notification brings the site back to the front
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((pages) => (pages[0] ? pages[0].focus() : self.clients.openWindow('./')))
  );
});
