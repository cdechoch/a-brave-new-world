// Offline support: the network copy wins when it is reachable, the cached copy is used otherwise.
const CACHE = 'abnw-1';
const CORE = ['./', 'index.html', 'css/app.css', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'data/world.json', 'data/sources.json', 'data/scenario.json', 'tests/checks.js',
  'js/core.js', ...['tuning', 'units', 'rules', 'focus'].map(f => `js/data/${f}.js`), ...['country', 'economy', 'land', 'airsea', 'diplo', 'politics', 'ai', 'setup', 'tick'].map(f => `js/sim/${f}.js`), ...['dom', 'map', 'panels1', 'panels2', 'app'].map(f => `js/ui/${f}.js`)];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('abnw-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => { if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || Response.error()))); });
