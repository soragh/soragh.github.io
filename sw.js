/* ==========================================================================
   Service Worker — PWA & Offline Fallback to Mi-Zynyx (/minigames/)
   Only registered after the visitor accepts cookies.
   ========================================================================== */

var CACHE_NAME = 'soragh-pwa-v1';
var OFFLINE_GAME_URL = '/minigames/';
var PRECACHE_URLS = [
  '/',
  OFFLINE_GAME_URL,
  '/assets/css/main.css',
  '/assets/css/school-fps.css',
  '/assets/js/main.js',
  '/assets/js/loader.js',
  '/assets/js/school-fps.js',
  '/assets/images/logo.svg',
  '/assets/images/favicon-32x32.png',
  '/assets/images/apple-touch-icon.png',
  '/assets/images/everest-poster.svg',
  '/manifest.webmanifest'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(PRECACHE_URLS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) {
          return caches.delete(k);
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;

  // Navigation requests: network first; fall back to Mi-Zynyx game when offline
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(function () {
        return caches.match(OFFLINE_GAME_URL).then(function (gameRes) {
          return gameRes || caches.match('/');
        });
      })
    );
    return;
  }

  // Same-origin static assets: cache-first, fall back to network
  var url = new URL(req.url);
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(req).then(function (cached) {
        if (cached) return cached;
        return fetch(req).then(function (res) {
          if (res && res.status === 200) {
            var copy = res.clone();
            caches.open(CACHE_NAME).then(function (cache) {
              cache.put(req, copy);
            });
          }
          return res;
        });
      })
    );
  }
});
