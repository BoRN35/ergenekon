/* Ergenekon — toplama konforu ve bildirimler (1.12.2026, kullanıcı: "hepsini yap").
   • En iyi maden: açık (sis dışı), kilitsiz, dolu, başka kafilenin gitmediği; önce yüksek seviye, aynı seviyede bir sonraki Ocak için
     en çok eksik kalan kaynak, sonra yakınlık. Kolay modülündeki "Tekrar gönder" de bunu kullanır.
   • Hepsini gönder: boştaki bütün kafileler tek dokunuşla. Tekrar gönder: dönen kafile son gittiği türe (şeritte ↻).
   • Otomatik toplama (Ayarlar, s.ek.ag): yalnız oyun açıkken boş kafileleri gönderir; çevrim dışı hesapta çalışmaz.
   • Bildirimler (Ayarlar, s.ek.ntf): oyun arka plandayken kafile döndü / yapı bitti / depo doldu.
   Kayda yalnız yeni alanlar eklenir: s.ek.sqt (kafilelerin son hedef türü; s.ek.lt tarla zamanı, karışmasın), s.ek.ag, s.ek.ntf. */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__ekTop) return; W.__ekTop = 1;
  function S() { return W.s; }
  function ek() { var s = S(); s.ek = s.ek || {}; return s.ek; }
  function save() { try { W.save(); } catch (e) {} }
  function rer() { try { W.render(); } catch (e) {} }
  var RES = ['odun', 'et', 'demir', 'komur'], NAME = { odun: 'Orman', et: 'Av sahası', demir: 'Demir madeni', komur: 'Kömür madeni' }, RN = { odun: 'odun', et: 'et', demir: 'demir', komur: 'kömür' };

  function maxLv() { try { return W.maxLv(); } catch (e) { return 1; } }
  function fogged(i) { try { var p = W.pos(i); return !!(W.fog && W.fog(p[0], p[1])); } catch (e) { return false; } }
  function busy() { var b = {}; (S().sq || []).forEach(function (q) { if (q.st > 0 && q.st < 4 && q.n >= 0) b[q.n] = 1; }); return b; }
  // bir sonraki Ocak yükseltmesi için her kaynakta eksik oranı (0–1)
  function need() { var s = S(), c = {}, o = {}; try { c = W.cost('ocak') || {}; } catch (e) {}
    RES.forEach(function (r) { var w = c[r] || 0, h = (s.r && s.r[r]) || 0; o[r] = w > 0 ? Math.max(0, Math.min(1, (w - h) / w)) : 0; }); return o; }
  function best(type, taken) {
    var s = S(), mx = maxLv(), b = busy(), nd = need(), cap = 1, bi = -1, bs = -1e9;
    try { cap = W.marchCapacity(); } catch (e) {}
    (s.nodes || []).forEach(function (n, i) {
      if (!n || n.lv > mx || n.rg > 0 || n.res <= 0 || b[i] || (taken && taken[i]) || (type && n.t !== type) || fogged(i)) return;
      var t = 0; try { t = W.mt(i); } catch (e) {}
      var sc = n.lv * 100 + (type ? 0 : nd[n.t] * 60) + Math.min(1, n.res / Math.max(1, cap)) * 20 - t / 30;
      if (sc > bs) { bs = sc; bi = i; }
    });
    return bi;
  }
  function idle() { return (S().sq || []).map(function (q, j) { return q.st === 0 ? j : -1; }).filter(function (j) { return j >= 0; }); }
  function sendOne(i) { var s = S(), before = (s.sq || []).filter(function (q) { return q.st === 0; }).length; try { W.send(i); } catch (e) {} return (s.sq || []).filter(function (q) { return q.st === 0; }).length < before; }
  function sendAll() {
    var taken = {}, n = 0, lt = ek().sqt || {};
    idle().forEach(function (j) { var pref = lt[j] && lt[j].t, i = pref ? best(pref, taken) : -1; if (i < 0) i = best(null, taken); if (i >= 0 && sendOne(i)) { taken[i] = 1; n++; } });
    if (n) { save(); rer(); } return n;
  }
  function resend(j) {
    var q = (S().sq || [])[j]; if (!q || q.st !== 0) return false;
    var lt = (ek().sqt || {})[j], i = lt ? best(lt.t) : -1; if (i < 0) i = best(null);
    if (i >= 0 && sendOne(i)) { save(); rer(); return true; } return false;
  }
  W.ekGather = { best: best, sendAll: sendAll, resend: resend, idle: idle, need: need };

  /* ---------- 3 dakikalık oturum: hoş geldin penceresinde hızlı işler ---------- */
  function upgradable() { // şimdi yükseltilebilen yapılardan en kısa süreli
    var s = S(), B = W.B || {}, best = null, bt = 1e15;
    for (var k in B) { var L = (s.l && s.l[k]) || 0; if (!L) continue; var ok = false; try { ok = W.can(k); } catch (e) {} if (!ok) continue; var d = 0; try { d = W.dur(k); } catch (e) {} if (d < bt) { bt = d; best = k; } }
    return best;
  }
  function closeAw() { var x = D.querySelector('#aw .aw-hide') || D.querySelector('#aw .aw-x'); if (x) x.click(); }
  W.ekAwQuick = function (c) {
    if (!c || c.querySelector('.aw-quick')) return;
    var n = idle().length, k = upgradable(), B = W.B || {}, L = k ? ((S().l || {})[k] || 0) : 0;
    if (!n && !k) return;
    var q = D.createElement('div'); q.className = 'aw-quick';
    q.innerHTML = (n ? '<button type="button" data-awq="send"><b>' + n + ' kafile gönder</b><small>en iyi madenlere</small></button>' : '') +
      (k ? '<button type="button" data-awq="build" data-k="' + k + '"><b>' + ((B[k] && B[k].n) || k) + '</b><small>Sv ' + L + ' → ' + (L + 1) + ' yükselt</small></button>' : '');
    q.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-awq]'); if (!b) return; ev.stopPropagation();
      if (b.dataset.awq === 'send') { var m = sendAll(); b.disabled = true; b.innerHTML = '<b>' + (m ? m + ' kafile yolda' : 'Uygun maden yok') + '</b><small>' + (m ? 'haritada şeritte görünür' : 'haritayı keşfet') + '</small>'; }
      else { closeAw(); var kk = b.dataset.k; setTimeout(function () { try { W.BMK = kk; W.selB = kk; W.tab = 'c'; W.render(); } catch (e) {} }, 60); }
    });
    var bs = c.querySelector('.bs'); if (bs) c.insertBefore(q, bs); else c.appendChild(q);
    // diğer modüller sonradan kart eklese de satır hep "Hepsini topla"nın hemen üstünde kalsın (aynı mikro görevde, zıplamadan)
    try { new MutationObserver(function () { var b2 = c.querySelector('.bs'); if (b2 && q.isConnected && q.nextElementSibling !== b2) c.insertBefore(q, b2); }).observe(c, { childList: true }); } catch (e) {}
  };

  /* ---------- izleme: dönen kafilenin son türü, otomatik toplama, bildirimler ---------- */
  var memo = {}, qk = null, full = {}, lastAuto = 0;
  function notify(title, body, tag) {
    if (!ek().ntf || !D.hidden || !('Notification' in W) || Notification.permission !== 'granted') return;
    var o = { body: body, tag: tag || 'ek', icon: 'assets/img/ikon_migfer.webp', badge: 'assets/img/ikon_migfer.webp', renotify: true };
    try { if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(function (r) { return r.showNotification(title, o); }).catch(function () { try { new Notification(title, o); } catch (x) {} }); else new Notification(title, o); } catch (e) {}
  }
  function watch() {
    var s = S(); if (!s || !s.sq) return; var e = ek(); e.sqt = (e.sqt && typeof e.sqt === 'object') ? e.sqt : {};
    s.sq.forEach(function (q, j) {
      if (q.st > 0 && q.st < 4 && q.n >= 0) memo[j] = q.n;
      else if (q.st === 0 && memo[j] != null) {
        var n = s.nodes[memo[j]]; if (n) { e.sqt[j] = { t: n.t, lv: n.lv }; notify('Kafile döndü', (NAME[n.t] || 'Kaynak') + ' Sv ' + n.lv + ' · yük obaya geldi', 'sq' + j); }
        delete memo[j];
      }
    });
    // yapı bitti
    var cur = {}; try { (W.buildQueues() || []).forEach(function (b) { cur[b.k] = 1; }); } catch (x) {}
    if (qk) for (var k in qk) if (!cur[k]) { var B = (W.B || {})[k]; notify('Yapı tamamlandı', (B && B.n || k) + ' Sv ' + ((s.l && s.l[k]) || ''), 'b' + k); }
    qk = cur;
    // depo doldu
    var cp = 0; try { cp = W.cap(); } catch (x) {}
    if (cp) RES.forEach(function (r) { var f = (s.r[r] || 0) >= cp * .99; if (f && !full[r]) notify('Depo doldu', RN[r] + ' deposu dolu: üretim boşa gidiyor', 'f' + r); full[r] = f; });
    // otomatik toplama (yalnız oyun açıkken)
    var now = Date.now(); if (e.ag && !D.hidden && now - lastAuto > 2500 && idle().length) { lastAuto = now; sendAll(); }
  }
  // bildirim izni: Ayarlar'da açılınca istenir; izin verilmezse ayar kapanır
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-kt="ntf"]'); if (!b) return;
    setTimeout(function () { var e = ek(); if (!e.ntf) return;
      if (!('Notification' in W)) { e.ntf = 0; save(); return; }
      if (Notification.permission === 'granted') return;
      try { Notification.requestPermission().then(function (p) { if (p !== 'granted') { ek().ntf = 0; save(); } }); } catch (x) { e.ntf = 0; save(); } }, 0);
  });
  (function start() { if (!S() || typeof W.send !== 'function') { setTimeout(start, 400); return; } setInterval(function () { try { watch(); } catch (e) {} }, 1000); })();
})();
