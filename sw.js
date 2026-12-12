'use strict';

const CACHE = 'd1d2dopamine-site-v21';
const PREFIX = 'd1d2dopamine-site-';
const SKYLINE = 'assets/skyline-lines.png';
const SHELL = [
  './',
  'index.html',
  'ru.html',
  'projects.html',
  'projects-ru.html',
  'about.html',
  'about-ru.html',
  'styles.css?v=v21',
  'site.js?v=v19',
  'assets/avatar-d1d2.png?v=v18',
  SKYLINE,
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      // Never retire a working offline shell after a partial download.
      .then(cache => cache.addAll(
        SHELL.map(path => new Request(new URL(path, self.registration.scope), {
          cache: path === SKYLINE ? 'default' : 'reload',
        }))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith(PREFIX) && key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const fresh = await fetch(new Request(req, { cache: 'no-cache' }));
        if (fresh.ok) event.waitUntil(cache.put(req, fresh.clone()));
        return fresh;
      } catch (err) {
        const cached = await cache.match(req);
        if (cached) return cached;
        throw err;
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req);
    // Reuse fresh images and fonts; still revalidate versioned assets.
    const media = req.destination === 'image' || req.destination === 'font';
    const update = fetch(media && !url.search ? req : new Request(req, { cache: 'no-cache' }));
    // A hit can finish respondWith before the network response arrives.
    event.waitUntil(update.then(fresh => {
      if (fresh.ok) return cache.put(req, cached ? fresh : fresh.clone());
    }).catch(() => {}));
    return cached || update;
  })());
});
