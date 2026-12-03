/* Ergenekon — kayıt koruması. Claude, 3 Aralık 2026.
   1) Birden fazla sekme: en son açılan sekme oyunu yönetir. Eski sekme durdurulur, kayda (yerel ve bulut) yazamaz; "Burada devam et" ile sayfayı yeniden yükler.
      Böylece iki sekme birbirinin kaydını ezemez, çevrim dışı ödüller iki kez alınamaz.
   2) Bozuk kayıt: yüklenemeyen kayıt silinmeden 'ergenekon_v2_bozuk' anahtarına kopyalanır (ergenekon-oyun.js load()). */
(function () {
  'use strict';
  var W = window, D = document, K = 'ergenekon_sekme', T0 = Date.now(), ID = Math.random().toString(36).slice(2) + Date.now().toString(36), passive = false;
  if (W.__ekKoruma) return; W.__ekKoruma = true;
  var setItem = Storage.prototype.setItem;
  Storage.prototype.setItem = function (k, v) {
    if (passive && this === W.localStorage && typeof k === 'string' && k.indexOf('ergenekon_v2') === 0) return; // durdurulan sekme kayda yazmaz
    return setItem.apply(this, arguments);
  };
  function beat() { if (passive) return; try { setItem.call(localStorage, K, JSON.stringify({ id: ID, st: T0, t: Date.now() })); } catch (e) {} }
  function stop() {
    if (passive) return; passive = true;
    try { W.cloudSave = function () {}; } catch (e) {}
    var o = D.createElement('div'); o.id = 'ek-sekme';
    o.setAttribute('style', 'position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(10,12,20,.92);font-family:Georgia,serif;color:#efe6d2');
    o.innerHTML = '<div style="max-width:340px;padding:24px 20px;text-align:center;background:linear-gradient(180deg,#1d2233,#141826);border:3px solid #9a6b2e;border-radius:10px;box-shadow:inset 0 0 0 2px rgba(232,198,106,.3)"><h2 style="margin:0 0 10px;color:#f2d58e;font-size:22px">Oyun başka sekmede açıldı</h2><p style="margin:0 0 16px;font:14px/1.4 system-ui,sans-serif;color:#c9c6dc">İlerlemen korunsun diye bu sekme durduruldu. Oyun yalnız bir sekmede çalışır.</p><button type="button" style="width:100%;height:48px;border:1px solid #f7dc9f;border-radius:6px;background:linear-gradient(180deg,#e9c47a,#b8863a 50%,#8a5c1e);color:#2b1704;font:800 16px Georgia,serif">Burada devam et</button></div>';
    o.querySelector('button').addEventListener('click', function () { location.reload(); });
    (D.body || D.documentElement).appendChild(o);
  }
  W.addEventListener('storage', function (ev) {
    if (ev.key !== K || !ev.newValue) return;
    try { var x = JSON.parse(ev.newValue); if (x && x.id !== ID && (x.st > T0 || (x.st === T0 && x.id > ID))) stop(); /* daha yeni açılan sekme kazanır */ } catch (e) {}
  });
  beat(); setInterval(beat, 3000);
  W.ekKayitKoruma = { id: ID, passive: function () { return passive; } };
})();
