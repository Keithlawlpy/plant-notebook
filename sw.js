/* Keeps the notebook opening without internet. The newest files always win when there is a connection;
   the saved ones are used when there is none or it takes too long. Plants and photos are kept by index.html itself. */
const CACHE = 'plant-page', FONTS = 'plant-fonts';
const FILES = ['./', 'hang.js', 'sound.js', 'supabase.js', 'icons/plant-48.png', 'icons/plant-180.png', 'icons/plant.svg'];
const WAIT = 3500;

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

async function newest(e, key) {
  const cache = await caches.open(CACHE);
  const net = fetch(e.request).then(async r => { if (r.ok) await cache.put(key, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  const saved = await cache.match(key);
  if (!saved) return net;
  return Promise.race([net.catch(() => saved), new Promise(r => setTimeout(r, WAIT, saved))]);
}
async function font(e) {
  const cache = await caches.open(FONTS), hit = await cache.match(e.request);
  const net = fetch(e.request).then(async r => { if (r.ok || r.type === 'opaque') await cache.put(e.request, r.clone()); return r; });
  if (!hit) return net;
  e.waitUntil(net.catch(() => {}));
  return hit;
}

self.addEventListener('fetch', e => {
  const {request} = e, url = new URL(request.url), home = new URL('./', self.location).href;
  if (request.method !== 'GET') return;
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') return e.respondWith(font(e));
  if (!url.href.startsWith(home)) return;
  e.respondWith(newest(e, request.mode === 'navigate' ? home : url.origin + url.pathname));
});
