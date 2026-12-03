/* Ötüken – Kut ve Kağanlık · oyun motoru (arayüzsüz, Node'da test edilir: tests/kutluk.mjs).
   Bölümler: kayıt · karakter · eşya/envanter · savaş · ganimet · görevler · çevrim dışı. Bütün sayılar veri.js'ten (KV). Claude, 3 Aralık 2026. */
(function (G) {
  'use strict';
  var KM = G.KM = {};
  function V() { return G.KV; }
  function num(x) { x = +x; return isFinite(x) ? x : 0; }
  function rng(seed) { var a = seed >>> 0 || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  KM.rng = rng;

  /* ================= KAYIT ================= */
  function yeni(sinif, now) {
    if (now == null) now = Date.now();
    return {
      v: V().surum, sinif: V().siniflar[sinif] ? sinif : 'alp', lv: 1, xp: 0, puan: 0, dag: { guc: 0, dayaniklilik: 0, ceviklik: 0, bilgelik: 0 },
      k: { akce: 50, odun: 0, tas: 0, demir: 0, komur: 0, deri: 0, kemik: 0, bitki: 6, celik: 0, degerliTas: 0, kut: 0 },
      iksir: { can: 3, mana: 2 }, giy: {}, env: [], eid: 1,
      acik: 1, sec: { b: 0, d: 0 }, sv: null,
      ayar: { otoSavas: true, otoYetenek: true, otoIksirCan: 40, otoIksirMana: 25, cekil: 20, otoTekrar: true, durKalite: 9, parcalaAlti: 0, animasyon: true, ses: false, iksirYap: true, otoGeri: true },
      say: {}, hk: 0, gun: null, ist: { oldur: 0, sure: 0, cevrimdisi: 0, hasarMax: 0, hasarTop: 0, vurus: 0, iksir: 0, nadir: 0, olum: 0, akceTop: 0, xpTop: 0 },
      kesif: { 0: 1 }, ans: {}, t: now, t0: now, sonCD: 0
    };
  }
  // eski/eksik kayıt: bilinmeyen alanlar korunur, eksikler yeni değerle tamamlanır (silme yok)
  function normalize(st, now) {
    if (!st || typeof st !== 'object' || !st.sinif) return null;
    var f = yeni(st.sinif, now);
    Object.keys(f).forEach(function (k) { if (st[k] === undefined || st[k] === null && f[k] !== null) st[k] = f[k]; });
    ['k', 'iksir', 'dag', 'ayar', 'ist'].forEach(function (g) { if (typeof st[g] !== 'object') st[g] = f[g]; Object.keys(f[g]).forEach(function (k) { if (st[g][k] === undefined) st[g][k] = f[g][k]; }); });
    if (!Array.isArray(st.env)) st.env = [];
    st.lv = Math.max(1, Math.min(V().maksSeviye, Math.floor(st.lv) || 1));
    if ((st.v || 0) < V().surum) st.v = V().surum; // ileride: sürüm göçleri burada sırayla
    return st;
  }
  // dışa aktarma kodu: sürüm + sağlama (bozuk kod reddedilir)
  function sag(t) { var h = 2166136261; for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  KM.kod = function (st) { var j = JSON.stringify(st), b = typeof btoa === 'function' ? btoa(unescape(encodeURIComponent(j))) : Buffer.from(j).toString('base64'); return 'OTK1.' + sag(j) + '.' + b; };
  KM.kodOku = function (t) {
    try {
      var p = String(t).trim().split('.'); if (p[0] !== 'OTK1' || p.length !== 3) return null;
      var j = typeof atob === 'function' ? decodeURIComponent(escape(atob(p[2]))) : Buffer.from(p[2], 'base64').toString();
      if (sag(j) !== p[1]) return null; return normalize(JSON.parse(j));
    } catch (e) { return null; }
  };
  KM.yeni = yeni; KM.normalize = normalize;

  /* ================= KARAKTER ================= */
  function xpGerek(L) { return V().denge.xpGerek(L); }
  function tecrubeVer(st, x) {
    var up = 0; st.xp += x; st.ist.xpTop += x;
    while (st.lv < V().maksSeviye && st.xp >= xpGerek(st.lv)) { st.xp -= xpGerek(st.lv); st.lv++; st.puan += V().puanSeviyeBasi; up++; }
    if (st.lv >= V().maksSeviye) st.xp = Math.min(st.xp, xpGerek(st.lv));
    return up;
  }
  function puanVer(st, k, n) { n = Math.min(n || 1, st.puan); if (!V().puanlar[k] || n <= 0) return false; st.dag[k] += n; st.puan -= n; return true; }
  function puanSifirla(st) { var b = Math.floor(10 * Math.pow(1.12, st.lv)); if (st.k.akce < b) return false; st.k.akce -= b; var t = 0; for (var k in st.dag) { t += st.dag[k]; st.dag[k] = 0; } st.puan += t; return true; }
  KM.puanSifirlaBedel = function (st) { return Math.floor(10 * Math.pow(1.12, st.lv)); };

  // eşyanın verdiği değerler (güçlendirme dahil)
  function esyaDeger(it) {
    var Y = V().yuvalar[it.y], g = V().denge.esyaGuc(it.ilv) * V().kaliteler[it.q].c * (1 + V().denge.guclendirmeOran * (it.g || 0)), o = {};
    o[Y.ana] = (o[Y.ana] || 0) + (V().yuzdeOzellik[Y.ana] ? Y.v * (1 + it.q * .35) * (1 + .05 * (it.g || 0)) : Y.v * g);
    (it.ek || []).forEach(function (e) { var E = V().ekler.filter(function (x) { return x.k === e.k; })[0]; if (!E) return; o[e.k] = (o[e.k] || 0) + (E.y ? E.v * e.r * (1 + it.q * .3) : E.v * e.r * g); });
    return o;
  }
  KM.esyaDeger = esyaDeger;
  // bütün özellikler
  function ozellik(st, buf) {
    var C = V().siniflar[st.sinif], T = C.taban, B = V().denge.oyuncuBuyume(st.lv), o = {};
    Object.keys(V().ozellikler).forEach(function (k) { o[k] = 0; });
    o.saldiri = T.saldiri * B; o.savunma = T.savunma * B; o.can = T.can * B; o.mana = T.mana * Math.pow(1.03, st.lv - 1);
    o.isabet = T.isabet * Math.pow(1.07, st.lv - 1); o.kacinma = T.kacinma * Math.pow(1.07, st.lv - 1);
    ['kritik', 'kritikHasar', 'hiz', 'direnc', 'canCalma'].forEach(function (k) { o[k] = T[k] || 0; });
    // eşyalar
    var ek = {};
    Object.keys(st.giy).forEach(function (y) { var it = st.giy[y]; if (!it) return; var d = esyaDeger(it); for (var k in d) ek[k] = (ek[k] || 0) + d[k]; });
    for (var k in ek) o[k] = (o[k] || 0) + ek[k];
    // özellik puanları
    var Y = { saldiriY: 0, canY: 0, savunmaY: 0, manaY: 0, yetenekY: 0 };
    Object.keys(st.dag).forEach(function (p) { var P = V().puanlar[p]; if (!P) return; for (var e in P.e) { if (Y[e] !== undefined) Y[e] += P.e[e] * st.dag[p]; else o[e] = (o[e] || 0) + P.e[e] * st.dag[p]; } });
    o.saldiri *= 1 + Y.saldiriY; o.can *= 1 + Y.canY; o.savunma *= 1 + Y.savunmaY; o.mana *= 1 + Y.manaY; o.yetenek = Y.yetenekY;
    // geçici güçlendirmeler (savaş içi)
    if (buf) { o.kritik += buf.kritik || 0; o.hiz += buf.hiz || 0; o.saldiri *= 1 + (buf.saldiri || 0); }
    o.kritik = Math.min(.75, o.kritik); o.direnc = Math.min(.6, o.direnc); o.canCalma = Math.min(.3, o.canCalma); o.hiz = Math.max(-.5, Math.min(2, o.hiz));
    o.aralik = C.aralik / (1 + o.hiz);
    return o;
  }
  function guc(st) { var o = ozellik(st), dps = o.saldiri * (1 + o.kritik * o.kritikHasar) / o.aralik; return Math.round(dps * 10 + o.can * .6 + o.savunma * 4); }
  KM.xpGerek = xpGerek; KM.tecrubeVer = tecrubeVer; KM.puanVer = puanVer; KM.puanSifirla = puanSifirla; KM.ozellik = ozellik; KM.guc = guc;

  /* ================= EŞYA VE ENVANTER ================= */
  function kaliteSec(R, kaydir) {
    var W = V().kaliteAgirlik.map(function (w, i) { return w * Math.pow(kaydir, i); }), t = W.reduce(function (a, b) { return a + b; }, 0), x = R() * t;
    for (var i = 0; i < W.length; i++) { x -= W[i]; if (x <= 0) return i; } return 0;
  }
  function esyaUret(st, R, ilv, q, yuva) {
    var ys = Object.keys(V().yuvalar), y = yuva || ys[Math.floor(R() * ys.length)], n = V().kaliteler[q].ek, havuz = V().ekler.slice(), ek = [];
    for (var i = 0; i < n && havuz.length; i++) { var j = Math.floor(R() * havuz.length), E = havuz.splice(j, 1)[0]; ek.push({ k: E.k, r: +(0.7 + R() * 0.6).toFixed(2) }); }
    return { id: st.eid++, y: y, ilv: Math.max(1, ilv), q: q, g: 0, ek: ek, n: V().yuvalar[y].n };
  }
  function parcalaVerim(it) { var k = V().parcalama[it.y] || 'demir', v = Math.ceil((1 + it.ilv / 6) * (1 + it.q) * (1 + .3 * (it.g || 0))); var o = { akce: Math.ceil(2 * Math.pow(1.08, it.ilv) * (1 + it.q)) }; o[k] = v; if (it.q >= 3) o.degerliTas = it.q - 2; return o; }
  function parcala(st, id) {
    var i = st.env.map(function (x) { return x.id; }).indexOf(id); if (i < 0) return null;
    var it = st.env.splice(i, 1)[0], o = parcalaVerim(it); for (var k in o) st.k[k] = num(st.k[k]) + o[k];
    sayac(st, 'parcala', 1); return o;
  }
  // envantere ekle: otomatik parçalama eşiğinin altındaysa ya da çanta doluysa parçalanır (emek boşa gitmez)
  function envEkle(st, it) {
    if (it.q < st.ayar.parcalaAlti || st.env.length >= V().envanterBoyu) { st.env.push(it); var o = parcala(st, it.id); return { parca: o }; }
    st.env.push(it); return { ok: true };
  }
  function giy(st, id) {
    var i = st.env.map(function (x) { return x.id; }).indexOf(id); if (i < 0) return false;
    var it = st.env[i], y = it.y;
    if (y === 'yuzuk1' || y === 'yuzuk2') y = !st.giy.yuzuk1 ? 'yuzuk1' : !st.giy.yuzuk2 ? 'yuzuk2' : (esyaPuan(st.giy.yuzuk1) <= esyaPuan(st.giy.yuzuk2) ? 'yuzuk1' : 'yuzuk2');
    st.env.splice(i, 1); if (st.giy[y]) st.env.push(st.giy[y]); it.y = y; st.giy[y] = it; return true;
  }
  function cikar(st, y) { if (!st.giy[y] || st.env.length >= V().envanterBoyu) return false; st.env.push(st.giy[y]); delete st.giy[y]; return true; }
  function esyaPuan(it) { if (!it) return 0; var d = esyaDeger(it), p = 0; for (var k in d) p += V().yuzdeOzellik[k] ? d[k] * 400 * V().denge.esyaGuc(it.ilv) / 10 : d[k]; return p; }
  // güçlendirme: başarısızlıkta eşya bozulmaz, seviye düşmez; yalnız bedel gider. Her başarısızlık sonraki denemeye +%5 şans (emek birikir)
  function gBedel(it) { var g = it.g || 0, b = { akce: Math.ceil(15 * Math.pow(1.11, it.ilv) * (1 + g) * (1 + it.q * .25)), demir: Math.ceil((2 + it.ilv / 5) * (1 + g * .6)) }; if (g >= 5) b.tas = Math.ceil((g - 4) * (1 + it.ilv / 20)); if (g >= 10) b.celik = Math.ceil((g - 9) * (1 + it.ilv / 25)); return b; }
  function gSans(it) { var s = V().denge.guclendirmeSans[it.g || 0] || 0; return Math.min(1, s + .05 * (it.gb || 0)); }
  function guclendir(st, it, R) {
    if (!it || (it.g || 0) >= V().denge.guclendirmeMaks) return { ok: false, neden: 'En yüksek seviye' };
    var b = gBedel(it); for (var k in b) if (num(st.k[k]) < b[k]) return { ok: false, neden: (V().kaynaklar[k] || {}).n + ' yetmiyor' };
    for (var k2 in b) st.k[k2] -= b[k2];
    sayac(st, 'guclendir', 1);
    if ((R || Math.random)() < gSans(it)) { it.g = (it.g || 0) + 1; it.gb = 0; return { ok: true, basari: true }; }
    it.gb = (it.gb || 0) + 1; return { ok: true, basari: false };
  }
  KM.esyaUret = esyaUret; KM.parcala = parcala; KM.parcalaVerim = parcalaVerim; KM.envEkle = envEkle; KM.giy = giy; KM.cikar = cikar; KM.esyaPuan = esyaPuan;
  KM.gBedel = gBedel; KM.gSans = gSans; KM.guclendir = guclendir;
  KM.iksirYap = function (st, t, n) { var I = V().iksirler[t]; n = n || 1; for (var k in I.bedel) if (num(st.k[k]) < I.bedel[k] * n) return false; for (var k2 in I.bedel) st.k[k2] -= I.bedel[k2] * n; st.iksir[t] += n; return true; };

  /* ================= DÜŞMAN ================= */
  function dusman(b, d, R) {
    var Bo = V().bolgeler[b], sv = Bo.sv[d], s = V().denge.dusman(sv), tip = d === 4 ? 'boss' : d === 3 ? 'elit' : 'normal';
    if (tip === 'normal' && R && R() < V().elit.sans) { tip = 'elit'; d = 3; sv = Bo.sv[3]; s = V().denge.dusman(sv); }
    var m = tip === 'boss' ? V().boss : tip === 'elit' ? V().elit : { can: 1, saldiri: 1 };
    return { b: b, d: d, tip: tip, n: Bo.dusman[d][0], img: Bo.dusman[d][1], sv: sv, can: s.can * m.can, max: s.can * m.can, saldiri: s.saldiri * m.saldiri, savunma: s.savunma, isabet: s.isabet, kacinma: s.kacinma, direnc: s.direnc, aralik: s.hiz, ofke: false };
  }
  KM.dusman = dusman;

  /* ================= SAVAŞ (olay sıralı; çevrim içi ve dışı aynı hesap) ================= */
  // st.sv = { e: düşman, hp, mp, tP, tE, cd:{}, buf:[], kalkan, dinlen, bossT, ilk }
  function savasBasla(st, b, d) {
    if (b >= st.acik) return false;
    st.sec = { b: b, d: d }; var o = ozellik(st);
    st.sv = { e: null, hp: st.sv ? Math.min(st.sv.hp, o.can) : o.can, mp: st.sv ? Math.min(st.sv.mp, o.mana) : o.mana, tP: 0, tE: 0, cd: {}, buf: [], kalkan: 0, dinlen: 0, bossT: 0, durdu: '' };
    st.ayar.otoSavas = true; return true;
  }
  function bufDeger(sv) { var b = { kritik: 0, hiz: 0, saldiri: 0 }; sv.buf.forEach(function (x) { b[x.k] += x.v; }); return b; }
  function yeniDusman(st, R) { var sv = st.sv, e = dusman(st.sec.b, st.sec.d, R); sv.e = e; sv.tE = e.aralik * (0.6 + R() * 0.4); sv.ilk = true; sv.bossT = 0; }
  function vur(st, sv, o, e, R, carp, buyu, calma, rap) {
    if (!buyu && R() > V().denge.isabetSansi(o.isabet, e.kacinma)) { if (rap.ev) rap.ev.push({ t: 'iska' }); return 0; }
    var kr = R() < o.kritik, a = o.saldiri * carp, d = buyu ? a * (1 - e.direnc) * (1 + o.yetenek) : V().denge.hasar(a, e.savunma) * (carp > 1 ? 1 + o.yetenek : 1);
    if (kr) d *= 1 + o.kritikHasar; d *= 0.92 + R() * 0.16; d = Math.max(1, d);
    e.can -= d; st.ist.vurus++; st.ist.hasarTop += d; if (d > st.ist.hasarMax) st.ist.hasarMax = d;
    var cc = o.canCalma + (calma || 0); if (cc > 0) sv.hp = Math.min(o.can, sv.hp + d * cc);
    if (rap.ev) rap.ev.push({ t: 'vur', v: d, k: kr });
    return d;
  }
  function yetenekKullan(st, sv, o, e, R, rap) {
    if (!st.ayar.otoYetenek) return false;
    var C = V().siniflar[st.sinif];
    for (var i = C.yetenekler.length - 1; i >= 0; i--) {
      var Y = C.yetenekler[i]; if (st.lv < Y.sv || (sv.cd[Y.k] || 0) > 1e-6 || sv.mp + 1e-6 < Y.mana) continue; // 1e-6: kayan nokta payı (parça parça hesap aynı kalsın)
      if (Y.iyiles && sv.hp > o.can * .6) continue; // iyileşmeyi yalnız gerektiğinde
      if (Y.kalkan && sv.kalkan > 0) continue;
      sv.mp -= Y.mana; sv.cd[Y.k] = Y.bekleme;
      if (rap.ev) rap.ev.push({ t: 'yet', n: Y.n });
      if (Y.carpan) { var n = Y.vurus || 1, c = Y.carpan * (Y.ilkVurus && sv.ilk ? Y.ilkVurus : 1); for (var j = 0; j < n && e.can > 0; j++) vur(st, sv, o, e, R, c, Y.buyu, Y.calma, rap); }
      if (Y.kalkan) sv.kalkan = o.can * Y.kalkan;
      if (Y.iyiles) sv.hp = Math.min(o.can, sv.hp + o.can * Y.iyiles);
      if (Y.kritikArtis) sv.buf.push({ k: 'kritik', v: Y.kritikArtis, t: Y.sure });
      if (Y.hizArtis) sv.buf.push({ k: 'hiz', v: Y.hizArtis, t: Y.sure });
      if (Y.saldiriArtis) sv.buf.push({ k: 'saldiri', v: Y.saldiriArtis, t: Y.sure });
      return true;
    }
    return false;
  }
  function iksirDene(st, sv, o, rap) {
    var A = st.ayar, n = 0;
    if (A.iksirYap) { if (st.iksir.can <= 0) KM.iksirYap(st, 'can', 1); if (st.iksir.mana <= 0 && sv.mp < o.mana * A.otoIksirMana / 100) KM.iksirYap(st, 'mana', 1); }
    if (A.otoIksirCan > 0 && sv.hp < o.can * A.otoIksirCan / 100 && st.iksir.can > 0) { st.iksir.can--; sv.hp = Math.min(o.can, sv.hp + o.can * V().iksirler.can.oran); n++; }
    if (A.otoIksirMana > 0 && sv.mp < o.mana * A.otoIksirMana / 100 && st.iksir.mana > 0) { st.iksir.mana--; sv.mp = Math.min(o.mana, sv.mp + o.mana * V().iksirler.mana.oran); n++; }
    if (n) { st.ist.iksir += n; rap.iksir += n; sayac(st, 'iksir', n); if (rap.ev) rap.ev.push({ t: 'iksir' }); }
  }
  // sec saniye savaş. R: rastgele. rap: {sure, oldur, xp, akce, k:{}, esya:[], parca:{}, iksir, olum, lvUp, ev?}
  function savasIlerle(st, sec, R, rap) {
    rap = rap || bosRapor();
    if (!st.sv || !st.ayar.otoSavas) return rap;
    var sv = st.sv, guard = 0, t = 0, o = null, oA = '';
    while (t < sec && guard++ < 2000000) {
      var oK = st.lv + '|' + sv.buf.length; if (oK !== oA) { o = ozellik(st, bufDeger(sv)); oA = oK; } // özellikler yalnız seviye/etki değişince yeniden hesaplanır
      // dinlenme (geri çekilme ya da ölüm sonrası)
      if (sv.dinlen > 0) {
        var dt0 = Math.min(sec - t, sv.dinlen); sv.dinlen -= dt0; t += dt0; sv.hp = Math.min(o.can, sv.hp + o.can * V().denge.dinlenmeHizi * dt0); sv.mp = Math.min(o.mana, sv.mp + o.mana * .03 * dt0);
        if (sv.dinlen <= 0 && sv.hp < o.can * .999) sv.dinlen = (o.can - sv.hp) / (o.can * V().denge.dinlenmeHizi); // can dolana dek (parça parça ya da tek seferde aynı)
        continue;
      }
      if (!sv.e) yeniDusman(st, R);
      var e = sv.e, dt = Math.max(0, Math.min(sv.tP, sv.tE, sec - t));
      t += dt; sv.tP -= dt; sv.tE -= dt; st.ist.sure += dt;
      for (var k in sv.cd) if (sv.cd[k] > 0) sv.cd[k] -= dt;
      sv.buf = sv.buf.filter(function (x) { x.t -= dt; return x.t > 0; });
      sv.mp = Math.min(o.mana, sv.mp + o.mana * .01 * dt);
      if (e.tip === 'boss') { sv.bossT += dt; if (sv.bossT > V().boss.sure) { sv.e = null; sv.durdu = 'Boss süresi doldu: güçlen ve tekrar dene'; st.sec.d = Math.min(st.sec.d, 2); continue; } }
      if (t >= sec && sv.tP > 0 && sv.tE > 0) break;
      if (sv.tP <= 0) {
        if (!yetenekKullan(st, sv, o, e, R, rap)) vur(st, sv, o, e, R, 1, false, 0, rap);
        sv.ilk = false; sv.tP += o.aralik;
        if (e.tip === 'boss' && !e.ofke && e.can < e.max * V().boss.ofke) { e.ofke = true; e.saldiri *= V().boss.ofkeCarpan; if (rap.ev) rap.ev.push({ t: 'ofke' }); }
        if (e.can <= 0) { oldur(st, e, R, rap); sv.e = null; if (rap.dur) { st.ayar.otoSavas = false; break; } continue; }
      }
      if (sv.tE <= 0) {
        sv.tE += e.aralik;
        if (R() < V().denge.isabetSansi(e.isabet, o.kacinma)) {
          var d = V().denge.hasar(e.saldiri, o.savunma) * (1 - o.direnc) * (0.9 + R() * 0.2);
          if (sv.kalkan > 0) { var ab = Math.min(sv.kalkan, d); sv.kalkan -= ab; d -= ab; }
          sv.hp -= d; if (rap.ev) rap.ev.push({ t: 'yara', v: d });
        } else if (rap.ev) rap.ev.push({ t: 'kac' });
        iksirDene(st, sv, o, rap);
        if (sv.hp <= 0) { sv.hp = 0; st.ist.olum++; rap.olum++; sv.e = null; sv.dinlen = V().denge.yenidenDogma; sv.buf = []; sv.kalkan = 0; if (rap.ev) rap.ev.push({ t: 'olum' }); if (!st.ayar.otoTekrar) { st.ayar.otoSavas = false; sv.durdu = 'Düştün. Otomatik yeniden savaş kapalı.'; break; } yenilgi(st, sv, rap); continue; }
        if (st.ayar.cekil > 0 && sv.hp < o.can * st.ayar.cekil / 100 && st.iksir.can <= 0) { sv.e = null; sv.dinlen = 1; if (rap.ev) rap.ev.push({ t: 'cekil' }); yenilgi(st, sv, rap); }
      }
    }
    rap.sure += t; return rap;
  }
  // akıllı geri dönüş: üst üste 3 yenilgi/geri çekilmede bir önceki (daha zayıf) düşmana geçilir; sonsuz takılma olmaz
  function yenilgi(st, sv, rap) {
    sv.bas = (sv.bas || 0) + 1; if (!st.ayar.otoGeri || sv.bas < 3) return;
    sv.bas = 0; var b = st.sec.b, d = st.sec.d;
    if (d > 0) d = Math.min(d - 1, 2); else if (b > 0) { b--; d = 2; } else return;
    st.sec = { b: b, d: d }; sv.durdu = 'Düşman çok güçlü: ' + V().bolgeler[b].dusman[d][0] + ' düşmanına dönüldü'; rap.geri = (rap.geri || 0) + 1;
  }
  function bosRapor() { return { sure: 0, oldur: 0, xp: 0, akce: 0, k: {}, esya: [], parca: {}, iksir: 0, olum: 0, lvUp: 0, elit: 0, boss: 0 }; }
  KM.bosRapor = bosRapor; KM.savasBasla = savasBasla; KM.savasIlerle = savasIlerle;

  /* ================= GANİMET ================= */
  function oldur(st, e, R, rap) {
    var o = ozellik(st), D = V().denge, m = e.tip === 'boss' ? V().boss : e.tip === 'elit' ? V().elit : { xp: 1, akce: 1 };
    var xp = Math.floor(D.xpDusman(e.sv) * m.xp * (1 + o.tecrube)), ak = Math.floor(D.akceDusman(e.sv) * m.akce * (1 + o.ganimet * .5));
    if (st.sv) st.sv.bas = 0;
    rap.lvUp += tecrubeVer(st, xp); st.k.akce += ak; st.ist.akceTop += ak; rap.xp += xp; rap.akce += ak; rap.oldur++; st.ist.oldur++;
    // bölge malzemesi
    var Bo = V().bolgeler[e.b], ms = V().dusmanMalzeme, n = e.tip === 'normal' ? (R() < ms.sans * (1 + o.ganimet) ? 1 : 0) : e.tip === 'elit' ? 2 : 4;
    for (var i = 0; i < n; i++) { var mk = Bo.mat[Math.floor(R() * Bo.mat.length)], a = ms.adet[0] + Math.floor(R() * (ms.adet[1] - ms.adet[0] + 1)) * (e.tip === 'boss' ? 3 : 1); st.k[mk] = num(st.k[mk]) + a; rap.k[mk] = (rap.k[mk] || 0) + a; }
    // eşya
    var es = V().esyaDusme;
    if (R() < es[e.tip] * (1 + o.ganimet)) {
      var q = kaliteSec(R, e.tip === 'boss' ? 1.9 : e.tip === 'elit' ? 1.45 : 1), it = esyaUret(st, R, Math.min(e.sv, st.lv), q); // eşya seviyesi kahraman seviyesini aşamaz (kartopu büyümeyi önler)
      var r = envEkle(st, it); sayac(st, 'esya', 1); if (q >= 2) st.ist.nadir++;
      if (r.parca) { for (var pk in r.parca) rap.parca[pk] = (rap.parca[pk] || 0) + r.parca[pk]; } else rap.esya.push(it);
      if (rap.ev) rap.ev.push({ t: 'esya', q: q, n: it.n });
      if (q >= st.ayar.durKalite) rap.dur = true;
    }
    // sayaçlar ve keşif
    sayac(st, 'oldur', 1); sayac(st, 'oldurB' + e.b, 1); st.ans[e.n] = (st.ans[e.n] || 0) + 1;
    if (e.tip === 'elit') { sayac(st, 'elit', 1); sayac(st, 'elitB' + e.b, 1); rap.elit++; }
    if (e.tip === 'boss') {
      sayac(st, 'boss', 1); sayac(st, 'bossB' + e.b, 1); rap.boss++;
      if (st.acik === e.b + 1 && e.b + 1 < V().bolgeler.length) { st.acik = e.b + 2; st.kesif[e.b + 1] = 1; rap.yeniBolge = e.b + 1; }
      st.sec.d = 2; // boss sonrası bölgenin en güçlü normal düşmanına döner
    }
    if (rap.ev) rap.ev.push({ t: 'oldu', xp: xp, akce: ak, tip: e.tip });
  }
  KM.oldur = oldur;

  /* ================= GÖREVLER ================= */
  function sayac(st, k, n) { st.say[k] = num(st.say[k]) + n; if (st.gun && st.gun.g) st.gun.g.forEach(function (g) { if (g.ol === k) g.v = Math.min(g.n, g.v + n); }); }
  KM.sayac = sayac;
  // bölgeye özgü sayaçlar (oldurB0, elitB0, bossB0 …) baştan sayılır: önceden yapılan da geçerli
  function hikaye(st) { var H = V().hikaye[st.hk]; if (!H) return null; return { i: st.hk, t: H.t, n: H.n, v: Math.min(H.n, num(st.say[H.ol])), od: H.od, b: H.b }; }
  function hikayeAl(st) {
    var h = hikaye(st); if (!h || h.v < h.n) return null; var o = h.od, xp = Math.floor(xpGerek(st.lv) * (o.xpCarpan || 0));
    st.k.akce += Math.floor(o.akce); if (o.kut) st.k.kut += o.kut; tecrubeVer(st, xp); st.hk++; return { akce: Math.floor(o.akce), xp: xp, kut: o.kut || 0 };
  }
  // günlük görevler: UTC gününe göre 3 görev; birikmez
  function gunNo(now) { return Math.floor((now || Date.now()) / 864e5); }
  function gunluk(st, now) {
    var d = gunNo(now); if (st.gun && st.gun.d === d) return st.gun;
    var R = rng(d * 7 + 3), havuz = V().gunluk.slice(), g = [];
    for (var i = 0; i < 3; i++) { var j = Math.floor(R() * havuz.length), x = havuz.splice(j, 1)[0], kd = Math.min(2, Math.floor(st.lv / 30)); g.push({ k: x.k, t: x.t.replace('{n}', x.n[kd]), ol: x.ol, n: x.n[kd], v: 0, al: false }); }
    st.gun = { d: d, g: g, hepsi: false }; return st.gun;
  }
  function gunlukAl(st, i) {
    var G0 = gunluk(st), g = G0.g[i]; if (!g || g.al || g.v < g.n) return null; g.al = true;
    var ak = Math.floor(30 * Math.pow(1.1, st.lv)), xp = Math.floor(xpGerek(st.lv) * .1); st.k.akce += ak; tecrubeVer(st, xp);
    if (G0.g.every(function (x) { return x.al; }) && !G0.hepsi) { G0.hepsi = true; st.iksir.can += 3; st.iksir.mana += 2; st.k.degerliTas += 1; }
    return { akce: ak, xp: xp };
  }
  KM.hikaye = hikaye; KM.hikayeAl = hikayeAl; KM.gunluk = gunluk; KM.gunlukAl = gunlukAl; KM.gunNo = gunNo;

  /* ================= ÇEVRİM DIŞI ================= */
  function cdSinir(st) { var H = V().cevrimdisiSaat; return H[Math.min(H.length - 1, num(st.cdY))] * 3600; }
  // son kayıt anından bu yana (en çok sınır kadar) savaşı aynı hesapla yürütür. Saat geri alınmışsa kazanç yok; aynı süre iki kez sayılmaz.
  function cevrimdisi(st, now, R) {
    if (now == null) now = Date.now(); var d = (now - num(st.t)) / 1000, rap = bosRapor(); rap.gercek = Math.max(0, d);
    if (!(d > 0)) { st.t = Math.max(num(st.t), now); return rap; }
    d = Math.min(d, cdSinir(st)); st.t = now; rap.sinir = cdSinir(st);
    if (d < 5) return rap;
    R = R || rng(now & 0xffffffff);
    savasIlerle(st, d, R, rap); st.ist.cevrimdisi += d; return rap;
  }
  KM.cdSinir = cdSinir; KM.cevrimdisi = cevrimdisi;
})(typeof window !== 'undefined' ? window : globalThis);
