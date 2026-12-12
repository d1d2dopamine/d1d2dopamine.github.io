'use strict';

const CACHE = 'd1d2dopamine-site-v22';
const PREFIX = 'd1d2dopamine-site-';
const SKYLINE = 'assets/skyline-lines.png';
const VERSIONED = [
  'styles.css?v=v22',
  'site.js?v=v20',
  'assets/avatar-d1d2.png?v=v18',
];
const PAGES = [
  './',
  'index.html',
  'ru.html',
  'projects.html',
  'projects-ru.html',
  'about.html',
  'about-ru.html',
];
const SHELL = [...PAGES, ...VERSIONED, SKYLINE];

function isDocument(response) {
  return response?.status === 200 && !response.redirected &&
    response.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase() === 'text/html';
}

// A new page can arrive before its matching worker has finished installing.
async function matchesShell(response) {
  const page = await response.clone().text();
  return page.includes('</html>') && VERSIONED.every(path => page.includes('"' + path + '"'));
}

async function updatePage(cache, request, response) {
  if (await matchesShell(response)) await cache.put(request, response);
}

async function savedPage(cache, request, url) {
  const scope = self.registration.scope;
  if (url.search || !PAGES.some(path => new URL(path, scope).pathname === url.pathname)) return;
  const saved = await cache.match(request);
  if (isDocument(saved) && await matchesShell(saved)) return saved;
}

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
        // Temporary hosting errors resolve fetch instead of rejecting it.
        if (!fresh.redirected && [500, 502, 503, 504].includes(fresh.status)) {
          const saved = await savedPage(cache, req, url).catch(() => null);
          return saved || fresh;
        }
        if (isDocument(fresh)) {
          event.waitUntil(updatePage(cache, req, fresh.clone()).catch(() => {}));
        }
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
