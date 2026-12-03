/* Ergenekon — service worker. Claude, 18 Kasım 2026; 1 Aralık 2026 yenilendi.
   1.12: eski sürüm "önbellekten anında aç" yaptığı için telefonlar yayından sonra da eski oyunu (3D harita) açıyordu.
   Artık: sayfa önce ağdan (en çok 4 sn beklenir; ağ yoksa önbellekten). Sürüm etiketli (?v=) dosyalar önbellekten (sürüm değişince yeni adres).
   Diğer dosyalar önbellekten verilip arka planda tazelenir. Eski önbellekten gelen istemciler bir kez yenilenir. Kayıt verisine dokunmaz. */
var CACHE = 'ergenekon-v2';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    var old = ks.filter(function (k) { return k !== CACHE && k.indexOf('ek-zemin') !== 0; }); // 2.12: ek-zemin = oba zemini resmi (oyunun kendi önbelleği), silinmez
    return Promise.all(old.map(function (k) { return caches.delete(k); })).then(function () { return self.clients.claim(); }).then(function () {
      if (!old.length) return;
      // eski sürümle açık kalmış sekmeler yeni sürüme bir kez yenilenir (oyun her saniye kaydeder)
      return self.clients.matchAll({ type: 'window' }).then(function (cs) { cs.forEach(function (c) { try { c.postMessage({ type: 'ek-reload' }); c.navigate(c.url); } catch (x) {} }); });
    });
  }));
});
function notifyUpdate() { self.clients.matchAll({ type: 'window' }).then(function (cs) { cs.forEach(function (c) { c.postMessage({ type: 'ek-update' }); }); }); }
function timeout(ms) { return new Promise(function (res) { setTimeout(res, ms); }); }
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.pathname.indexOf('/kurtyolu/') >= 0) return; // 3.12: Kurt Yolu ayrı oyun, kendi service worker'ı var
  if (url.pathname.indexOf('/kutluk/') >= 0) return; // 3.12: Kutluk (Ötüken) ayrı oyun, kendi service worker'ı var
  if (url.pathname.indexOf('/api/') >= 0 || req.cache === 'no-store' || !/^https?:/.test(url.protocol)) return;
  if (url.origin !== location.origin && !/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return;
  var isPage = req.mode === 'navigate' || (url.origin === location.origin && /\/(index\.html)?$/.test(url.pathname));
  if (isPage) {
    e.respondWith(caches.open(CACHE).then(function (c) {
      var net = fetch(req, { cache: 'no-cache' }).then(function (res) {
        if (res && res.ok) c.put('page', res.clone());
        return res;
      });
      // ağ önce; 4 sn içinde gelmezse ya da hata olursa önbellekteki sayfa
      return Promise.race([net, timeout(4000).then(function () { return c.match('page').then(function (hit) { return hit || net; }); })])
        .catch(function () { return c.match('page'); });
    }));
    return;
  }
  var versioned = /[?&]v=/.test(url.search);
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(req).then(function (hit) {
      if (versioned && hit) return hit;
      var net = fetch(req).then(function (res) { if (res && (res.ok || res.type === 'opaque')) c.put(req, res.clone()); return res; }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(function (cs) { if (cs.length) return cs[0].focus(); return self.clients.openWindow('./'); }));
});
