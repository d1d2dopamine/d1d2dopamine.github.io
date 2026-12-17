'use strict';

const CACHE = 'd1d2dopamine-site-v36';
const PREFIX = 'd1d2dopamine-site-';
const SHELL = [
  './',
  'assets/flags/ca.svg',
  'assets/flags/th.svg',
  'assets/flags/vn.svg',
  'assets/flags/is.svg',
  'assets/leaf.svg',
  'index.html',
  'ru.html',
  'projects.html',
  'projects-ru.html',
  'about.html',
  'about-ru.html',
  'site.webmanifest?v=v21',
  'frame.css?v=v36',
  'frame.js?v=v36',
  'assets/frame.png',
  'assets/contact/github.svg',
  'assets/contact/x.svg',
  'assets/contact/gmail.png',
  'assets/contact/translate.svg',
  'assets/covers/manchester.jpg',
  'assets/covers/end-of-the-world.jpg',
  'assets/covers/the-hunt.jpg',
  'assets/covers/kids.jpg',
  'assets/covers/bleeder.jpg',
  'assets/covers/500-days.jpg',
  'assets/covers/mysterious-skin.jpg',
  'assets/covers/chronicle.jpg',
  'assets/covers/lie.jpg',
  'assets/covers/blimeydog.jpg',
  'assets/covers/osk.jpg',
  'assets/covers/fakemink.jpg',
  'assets/covers/crucify-april.png',
  'assets/covers/xaviersobased.png',
  'assets/covers/feng.png',
  'assets/covers/cranes.jpg',
  'assets/covers/kanye-west.jpg',
  'assets/covers/nettspend.jpg',
  'assets/covers/llondon-actress.jpg',
  'assets/covers/albert-kabuu.jpg',
  'assets/covers/yung-lean.jpg',
  'assets/covers/kid-cudi.jpg',
  'assets/fonts/poiret-one-latin-400-normal.woff2',
  'assets/fonts/poiret-one-cyrillic-400-normal.woff2',
  'assets/fonts/manrope-latin-400-normal.woff2',
  'assets/fonts/manrope-cyrillic-400-normal.woff2',
  'assets/fonts/manrope-latin-600-normal.woff2',
  'assets/fonts/manrope-cyrillic-600-normal.woff2',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.allSettled(
        SHELL.map(path => cache.add(new Request(new URL(path, self.registration.scope), { cache: 'reload' })))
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
    const update = fetch(new Request(req, { cache: 'no-cache' }))
      .then(fresh => {
        if (fresh.ok) {
          event.waitUntil(cache.put(req, fresh.clone()));
        }
        return fresh;
      })
      .catch(() => cached);
    return cached || update;
  })());
});
