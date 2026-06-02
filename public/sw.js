const CACHE = 'kiwigua-v1';

self.addEventListener('install', e => {
  // Pre-cache the shell pages
  e.waitUntil(
    caches.open(CACHE).then(c =>
      c.addAll(['/', '/find-friend']).catch(() => {})
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  // Clear old cache versions
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const { request: req } = e;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Don't intercept Supabase or external API calls
  if (url.hostname !== self.location.hostname) return;

  // Cache-first for Next.js static chunks (long-lived, content-hashed)
  if (url.pathname.startsWith('/_next/static/')) {
    e.respondWith(
      caches.match(req).then(hit => {
        if (hit) return hit;
        return fetch(req).then(res => {
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE).then(c => c.put(req, clone));
          }
          return res;
        });
      })
    );
    return;
  }

  // Network-first for page navigations; fall back to cached homepage when offline
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).catch(() =>
        caches.match('/').then(r => r || new Response('离线中，请检查网络连接', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        }))
      )
    );
  }
});
