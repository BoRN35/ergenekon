/* Kurt Yolu: service worker (kapsamı yalnız /kurtyolu/). Sayfa önce ağdan, yoksa önbellekten; diğer dosyalar önbellekten + arka planda tazelenir. Kayda dokunmaz. */
var CACHE = 'kurtyolu-v33';
var CORE = ['./', './stil.css?v=17', './cekirdek.js?v=29', './oyun.js?v=27', './manifest.webmanifest', './ikon-192.png'];
self.addEventListener('install', function (e) { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE).catch(function () {}); })); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('kurtyolu-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var url = new URL(req.url); if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(caches.open(CACHE).then(function (c) {
      return fetch(req, { cache: 'no-cache' }).then(function (res) { if (res && res.ok) c.put('./', res.clone()); return res; }).catch(function () { return c.match('./'); });
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) { if (res && res.ok) c.put(req, res.clone()); return res; }).catch(function () { return hit; });
      if (hit && /[?&]v=/.test(url.search)) return hit;
      return hit || net;
    });
  }));
});
