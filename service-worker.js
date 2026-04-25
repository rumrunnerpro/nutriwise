/* ============================================================
   NutriWise — service-worker.js
   Caches all app files for fully offline use
   ============================================================ */

const CACHE_NAME = 'nutriwise-v2';

const APP_FILES = [
  './',
  './index.html',
  './manifest.json',
  './styles.css',
  './app.js',
  './db.js',
  './log.js',
  './recipes.js',
  './shopping.js',
  './prices.js',
  './stats.js',
  './settings.js',
  'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js',
];

/* ---------------------------------------------------------------- */
/*  Install — cache all app files                                    */
/* ---------------------------------------------------------------- */
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(APP_FILES).catch(err => {
        console.warn('SW: some files failed to cache (possibly offline):', err);
        // Cache local files even if CDN fails
        return cache.addAll(APP_FILES.filter(f => !f.startsWith('http')));
      });
    }).then(() => self.skipWaiting())
  );
});

/* ---------------------------------------------------------------- */
/*  Activate — remove old caches                                     */
/* ---------------------------------------------------------------- */
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(k => k !== CACHE_NAME)
          .map(k => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

/* ---------------------------------------------------------------- */
/*  Fetch — cache-first strategy for app files,                      */
/*           network-first for CDN resources                         */
/* ---------------------------------------------------------------- */
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  // Network-first for CDN (Chart.js)
  if (url.hostname === 'cdnjs.cloudflare.com') {
    event.respondWith(
      fetch(event.request)
        .then(resp => {
          if (resp && resp.status === 200) {
            const clone = resp.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          }
          return resp;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Cache-first for everything else (app shell)
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(resp => {
        if (resp && resp.status === 200 && resp.type !== 'opaque') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return resp;
      });
    })
  );
});
