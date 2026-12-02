// يُرفع الرقم مع كل نشر لتحديث الكاش
const VERSION = 'v3';
const CACHE = `elements-${VERSION}`;
const ASSETS = [
  './',
  "./css/style.css",
  "./data/elements.json",
  "./data/everyday.json",
  "./data/reactions.json",
  "./data/visuals.json",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon.svg",
  "./icons/maskable-512.png",
  "./index.html",
  "./js/card.js",
  "./js/combine.js",
  "./js/explore.js",
  "./js/main.js",
  "./js/pwa.js",
  "./js/scenes/Balloon.js",
  "./js/scenes/Containers.js",
  "./js/scenes/Gases.js",
  "./js/scenes/Glass.js",
  "./js/scenes/Nail.js",
  "./js/scenes/Piles.js",
  "./js/scenes/Placeholder.js",
  "./js/scenes/Scene.js",
  "./js/scenes/Solid.js",
  "./js/scenes/Solids.js",
  "./js/scenes/Stage.js",
  "./js/scenes/Vessels.js",
  "./js/scenes/index.js",
  "./js/scenes/utils.js",
  "./js/sensors.js",
  "./js/state.js",
  "./js/table.js",
  "./manifest.webmanifest",
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => { if (e.data === 'skip-waiting') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  // الصفحة: الشبكة أولاً ثم الكاش (يعمل أوفلاين)
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => { caches.open(CACHE).then((c) => c.put('./', res.clone())); return res; })
        .catch(() => caches.match('./'))
    );
    return;
  }
  // البيانات: stale-while-revalidate
  // بقية الملفات: الكاش أولاً
  const isData = req.url.includes('/data/');
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      const net = fetch(req).then((res) => {
        if (res.ok) caches.open(CACHE).then((c) => c.put(req, res.clone()));
        return res;
      });
      if (hit) { if (isData) net.catch(() => {}); return hit; }
      return net;
    })
  );
});
