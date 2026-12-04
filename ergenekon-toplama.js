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

  /* ---------- Hız payı (1.12, ekonomi kararı A: emekle kazanılan zaman kısaltma, satılmaz) ----------
     Günlük toplam (bütün kaynaklar dolunca) = max(1, 0,5·Ocak − 2,5) saat: Sv10 2,5 sa · Sv20 7,5 sa · Sv25 10 sa · Sv30 12,5 sa.
     Dağılım: günün ilk girişi %15 · 3 günlük görevin her biri %12 + üçü bitince %14 · av (günde 20'ye kadar) %20 · dönen kafile (günde 15'e kadar) %15.
     Kum saati olarak verilir (8 sa/1 sa/30 dk/5 dk/1 dk); yapı, araştırma, eğitim, iyileştirmede "Kullan" ile harcanır. Kayıt: s.ek.hzp {d,g,q,k,r}. */
  function dayKey() { try { if (W.X6 && W.X6.dayTR) return 'tr' + W.X6.dayTR(); } catch (e) {} try { return W.dayk(); } catch (e) { return new Date().toISOString().slice(0, 10); } } // günlük görevlerle aynı gün (Türkiye saati)
  function dailyHours() { var L = (S().l && S().l.ocak) || 1; return Math.max(1, .5 * L - 2.5); }
  function grant(frac, why) {
    var sec = Math.round(dailyHours() * 3600 * frac); if (sec < 60 || !W.ekHourglass || !W.ekHourglass.addT) return;
    var got = {}, U = [['h8', 28800], ['h1', 3600], ['m30', 1800], ['m5', 300], ['m1', 60]];
    U.forEach(function (u) { var n = Math.floor(sec / u[1]); if (n) { got[u[0]] = n; sec -= n * u[1]; } });
    W.ekHourglass.addT(got);
    var txt = []; U.forEach(function (u) { if (got[u[0]]) txt.push(got[u[0]] + '×' + ({ h8: '8sa', h1: '1sa', m30: '30dk', m5: '5dk', m1: '1dk' })[u[0]]); });
    try { W.add('⏳ Hız payı (' + why + '): ' + txt.join(' · ')); } catch (e) {}
  }
  var hzPrev = null;
  function hzTick() {
    var s = S(), e = ek(), d = dayKey(); if (!s || !s.stat) return;
    if (!e.hzp || e.hzp.d !== d) { e.hzp = { d: d, g: 0, q: 0, k: 0, r: 0 }; hzPrev = null; }
    var p = e.hzp, now = { q: 0, k: s.stat.kills || 0 };
    try { now.q = W.X6 ? W.X6.dqDone() : 0; } catch (x) {}
    if (!p.g) { p.g = 1; grant(.15, 'günün ilk girişi'); save(); }
    if (hzPrev) {
      if (now.q > p.q) { for (var i = p.q; i < Math.min(3, now.q); i++) grant(.12, 'günlük görev'); if (now.q >= 3 && p.q < 3) grant(.14, 'üç görev tamam'); p.q = now.q; save(); }
      var dk = Math.max(0, now.k - hzPrev.k); if (dk && p.k < 20) { var n = Math.min(dk, 20 - p.k); p.k += n; hzBuf.k += n; }
    } else p.q = Math.max(p.q, now.q);
    hzPrev = now;
    // av ve kafile payları biriktirilip topluca verilir (her av için ayrı ileti olmasın)
    if (hzBuf.k >= 5 || (hzBuf.k && Date.now() - hzBuf.t > 60000)) { grant(.20 * hzBuf.k / 20, hzBuf.k + ' av'); hzBuf.k = 0; hzBuf.t = Date.now(); save(); }
    if (hzBuf.r >= 5 || (hzBuf.r && Date.now() - hzBuf.t2 > 60000)) { grant(.15 * hzBuf.r / 15, hzBuf.r + ' kafile'); hzBuf.r = 0; hzBuf.t2 = Date.now(); save(); }
  }
  var hzBuf = { k: 0, r: 0, t: Date.now(), t2: Date.now() };
  function hzReturn() { var p = ek().hzp; if (p && p.r < 15) { p.r++; hzBuf.r++; } }
  W.ekHiz = { daily: dailyHours, tick: hzTick };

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
        var n = s.nodes[memo[j]]; if (n) { e.sqt[j] = { t: n.t, lv: n.lv }; hzReturn(); notify('Kafile döndü', (NAME[n.t] || 'Kaynak') + ' Sv ' + n.lv + ' · yük obaya geldi', 'sq' + j); }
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
    try { hzTick(); } catch (x) {}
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
  /* 03.12 av akışı (kullanıcı: "çok tuşlamalı"): zaferden sonra aynı türden (yoksa en yakın) yenilebilir canavar kendiliğinden seçilir,
     harita ona kayar; sıradaki av tek dokunuş ("Saldır"). Seri av (×10) sırasında çalışmaz. */
  function nextMon(m) {
    var s = S(), M = W.M || [], oc = (s.l && s.l.ocak) || 1, d0 = M[m]; if (!d0) return -1;
    var b0 = d0[5] !== undefined ? d0[5] : m, best = -1, bs = 1e9;
    M.forEach(function (d, i) {
      if (i === m || (s.mk && s.mk[i] > 0)) return; var lv = d[2]; try { if (W.X6 && W.X6.isAz(i)) lv += 2; } catch (e) {} if (lv > oc) return;
      try { if (W.fog && W.fog(d[3], d[4])) return; } catch (e) {}
      var b = d[5] !== undefined ? d[5] : i, dd = Math.hypot(d[3] - d0[3], d[4] - d0[4]) + (b === b0 ? 0 : 6); if (dd < bs) { bs = dd; best = i; }
    });
    return best;
  }
  function hookHunt() {
    if (typeof W.fight !== 'function' || W.fight.__ekNx) return;
    var o = W.fight, f = function (m) {
      var s = S(), c0 = (s.mk && s.mk[m]) || 0, r = o.apply(this, arguments);
      try { if (!W.__ekSeries && W.tab === 'm' && typeof m === 'number' && m < (W.RIFT_OFFSET || 1000) && !(c0 > 0) && s.mk && s.mk[m] > 0 && W.ekMap) { /* zafer: canavar yeniden doğma süresine girdi */
        var nx = nextMon(m); if (nx >= 0) setTimeout(function () { if (W.tab === 'm' && !(W.selM >= 0 && W.selM !== m)) W.ekMap.focus('monster', nx); }, 60); } } catch (e) {}
      return r;
    };
    for (var p in o) f[p] = o[p]; f.__ekNx = true; W.fight = f;
  }
  W.ekNextMon = nextMon;
  /* 03.12 "AVLA" (haritada ARA'nın yanında): canavar aramadan, ekranın ortasına en yakın yenilebilir ava tek dokunuşla saldırır.
     Enerji ve seviye kuralları aynı (oyunun fight işlevi). Zaferden sonra sıradaki av hookHunt ile seçilir. */
  function nearMon() {
    var s = S(), M = W.M || [], oc = (s.l && s.l.ocak) || 1, c = { x: 50, z: 50 }; try { c = W.ekMap.view().controls.target; } catch (e) {}
    var best = -1, bs = 1e9;
    M.forEach(function (d, i) {
      if (s.mk && s.mk[i] > 0) return; var lv = d[2]; try { if (W.X6 && W.X6.isAz(i)) lv += 2; } catch (e) {} if (lv > oc) return;
      try { if (W.fog && W.fog(d[3], d[4])) return; } catch (e) {}
      var p = [d[3], d[4]]; try { p = W.ekMap.at('m' + i, d[3], d[4]); } catch (e) {}
      var dd = Math.hypot(p[0] - c.x, p[1] - c.z); if (dd < bs) { bs = dd; best = i; }
    });
    return best;
  }
  function huntGo() {
    var s = S(), m = nearMon(), en = (s.en && s.en.v) || 0, need = W.EN_C || 10;
    if (m < 0) { tst('Yakında yenilebilir av yok'); return; }
    if (en < need) { tst('⚡ Enerji yetmiyor (' + Math.floor(en) + '/' + need + ')'); try { W.ekMap.focus('monster', m); } catch (e) {} return; }
    try { navigator.vibrate && navigator.vibrate(10); } catch (e) {}
    try { W.ekMap.focus('monster', m); } catch (e) {}
    setTimeout(function () { try { W.selM = m; W.fight(m); W.save(); } catch (e) {} }, 480); // harita hedefe kaysın, sonra savaş
  }
  /* 04.12 seri av ×10 (kullanıcı onayı): en yakın avdan başlayıp çevredeki 10 ava art arda (konfor.js ekSeries). Enerji biterse ya da Alp yorulursa durur; tek özet rapor. */
  function huntSeries() {
    var s = S(), m = nearMon(), en = (s.en && s.en.v) || 0, need = W.EN_C || 10;
    if (m < 0) { tst('Yakında yenilebilir av yok'); return; }
    if (en < need) { tst('⚡ Enerji yetmiyor (' + Math.floor(en) + '/' + need + ')'); return; }
    if (typeof W.ekSeries !== 'function') { huntGo(); return; }
    try { navigator.vibrate && navigator.vibrate(10); } catch (e) {}
    try { W.ekMap.focus('monster', m); } catch (e) {}
    setTimeout(function () { try { W.ekSeries(m, 10); } catch (e) {} }, 420);
  }
  W.ekHuntSeries = huntSeries;
  var HB10 = null;
  function tst(t) { try { if (W.ekToast) W.ekToast(t); else W.add(t); } catch (e) {} }
  var HB = null;
  function huntBtn() {
    var mapv = document.getElementById('mapv'), on = W.tab === 'm' && !!mapv && !(W.ekMap && W.ekMap.state && W.ekMap.state.pick >= 0);
    if (!HB && on) { HB = document.createElement('button'); HB.id = 'ek-hunt'; HB.type = 'button'; HB.setAttribute('aria-label', 'En yakın ava saldır');
      HB.innerHTML = '<svg viewBox="0 0 48 48" width="26" height="26" aria-hidden="true"><path d="M8 40L34 12M30 8l10 10M40 40L14 12M18 8L8 18" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" fill="none"/></svg><span>AVLA</span>';
      HB.addEventListener('click', function (e) { e.stopPropagation(); huntGo(); }); }
    if (!HB10 && on) { HB10 = document.createElement('button'); HB10.id = 'ek-hunt10'; HB10.type = 'button'; HB10.setAttribute('aria-label', 'Yakındaki 10 ava art arda saldır'); HB10.innerHTML = '<b>×10</b>';
      HB10.addEventListener('click', function (e) { e.stopPropagation(); huntSeries(); }); }
    if (!HB) return; if (on && HB.parentNode !== mapv) mapv.appendChild(HB); if (on && HB10 && HB10.parentNode !== mapv) mapv.appendChild(HB10);
    var hide = !on || D2().body.classList.contains('hm-info'); if (HB.hidden !== hide) HB.hidden = hide; if (HB10 && HB10.hidden !== hide) HB10.hidden = hide;
  }
  function D2() { return document; }
  W.ekHuntNear = huntGo;
  setInterval(function () { try { huntBtn(); } catch (e) {} }, 300);
  (function start() { if (!S() || typeof W.send !== 'function') { setTimeout(start, 400); return; } setInterval(function () { try { watch(); hookHunt(); } catch (e) {} }, 1000); })();
})();
