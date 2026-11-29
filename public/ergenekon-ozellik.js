/* Ergenekon — Whiteout Survival Wiki'den uyarlanan üç sistem (29.11.2026, kullanıcı "5'i yapabilirsin, sana bırakıyorum").
   Kurallar: PvP yok, satın alma yok, altın yok, haklar birikmez (gün/bekleme dolunca kaçan hak gider), ödüller Ocak seviyesine göre.
   1) Güç Yarışı (WOS "Power Up/City Development" tek kişilik): her gün (UTC) bir konu, puan o günkü emekten; 3 basamak ödül.
   2) Gözcü görevleri (WOS Deniz Feneri istihbaratı): Gözcü Kulesi'nde her gün 2–6 görev; zamanlı görevlerden aynı anda biri.
   3) Kağan Fermanları (WOS Şef Evi fermanları): Boy Obası'nda 5 ferman, her birinin gerçek zamanlı beklemesi var.
   Kayıt: s.ek.gy (yarış), s.ek.gz (gözcü), s.ek.fm (ferman) — eski kodlar bu alanları bilmez, dokunmaz. */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__ekOzellik) return; W.__ekOzellik = true;
  function S() { return W.s; }
  function ek() { var s = S(); s.ek = s.ek || {}; return s.ek; }
  function nf(x) { try { return W.nf(x); } catch (e) { return Math.floor(x); } }
  function ft(x) { try { return W.ft(x); } catch (e) { return Math.ceil(x) + 'sn'; } }
  function save() { try { W.save(); } catch (e) {} }
  function day() { try { return W.dayk(); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function L() { return (S().l && S().l.ocak) || 1; }
  function unit() { var ml = 1; try { ml = W.maxLv(); } catch (e) {} try { return W.nrate(ml) * 3; } catch (e) { return 1000; } } // bir kafilenin saatlik toplaması
  function give(rw) {
    var s = S(), cap = Infinity, out = []; try { cap = W.cap(); } catch (e) {}
    ['odun', 'et', 'demir', 'komur'].forEach(function (r) { var v = Math.floor(rw[r] || 0); if (v > 0) { s.r[r] = Math.min(r === 'komur' ? Infinity : cap, (s.r[r] || 0) + v); out.push(icon(r) + nf(v)); } });
    if (rw.toz) { s.ud = (s.ud || 0) + rw.toz; out.push('✨' + rw.toz); }
    if (rw.it) { s.en = s.en || {}; s.en.it = (s.en.it || 0) + rw.it; out.push('⚡' + rw.it); }
    save(); try { W.render(); } catch (e) {}
    toast('Ödül: ' + out.join(' · '));
  }
  function icon(r) { return { odun: '🪵', et: '🍖', demir: '⛓️', komur: '🪨' }[r] || ''; }
  function toast(t) { var x = D.getElementById('ah-toast'); if (x) { x.textContent = t; x.hidden = false; clearTimeout(x.__oz); x.__oz = setTimeout(function () { x.hidden = true; }, 2400); } else try { W.add(t); } catch (e) {} }
  function win(title, cls) {
    D.querySelectorAll('.ek-ov').forEach(function (o) { o.remove(); });
    var o = D.createElement('div'); o.className = 'ek-ov yk-ov ah-gv ' + (cls || '');
    o.innerHTML = '<div class="yk-card"><div class="yk-head"><h2>' + title + '</h2><button type="button" class="yk-x" aria-label="Kapat">✕</button></div><div class="gv-body"></div></div>';
    o.addEventListener('click', function (ev) { if (ev.target === o || ev.target.closest('.yk-x')) o.remove(); });
    D.body.appendChild(o); return o;
  }
  function row(img, title, sub, pct, right, done) {
    return '<div class="gv-r' + (done ? ' ok' : '') + '"><span class="gv-im"><img src="' + img + '" alt=""></span><span class="gv-t"><b>' + title + '</b>' + (sub ? '<small class="oz-s">' + sub + '</small>' : '') + (pct != null ? '<u><i style="width:' + Math.max(0, Math.min(100, pct)) + '%"></i></u>' : '') + '</span>' + right + '</div>';
  }
  var IMG = './assets/img/', PT = './assets/interface/painted/t/';

  /* ================= 1) Güç Yarışı ================= */
  var GT = [
    { k: 'yapi', n: 'Yapı Günü', d: 'Her yapı seviyesi 100 puan', img: PT + 'anvil.webp', v: function (s) { var n = 0; for (var k in s.l) n += s.l[k] || 0; var f = (s.ek && s.ek.fcs) || {}; for (var j in f) n += (f[j] || 0) * .2; return n * 100; } },
    { k: 'ilim', n: 'İlim Günü', d: 'Her araştırma seviyesi 100 puan', img: PT + 'astrolabe.webp', v: function (s) { var n = 0; for (var k in (s.rs || {})) n += s.rs[k] || 0; return n * 100; } },
    { k: 'av', n: 'Av Günü', d: 'Her avlanan canavar 20 puan', img: IMG + 'ikon_guc.webp', v: function (s) { return ((s.stat && s.stat.kills) || 0) * 20; } },
    { k: 'toplama', n: 'Toplama Günü', d: 'Bir kafilenin 1 saatlik toplaması 50 puan', img: PT + 'wood.webp', v: function (s) { return ((s.stat && s.stat.mined) || 0) / unit() * 50; } },
    { k: 'egitim', n: 'Talim Günü', d: 'Kışlada her eğitim partisi 100 puan', img: PT + 'trainingrack.webp', v: function (s) { var n = 0; (s.tr || []).forEach(function (x) { n += x || 0; }); var b = 10; try { b = W.tb(); } catch (e) {} return n / b * 100; } }];
  var GY_STEP = [100, 300, 600];
  function gyTheme() { var d = Math.floor(Date.now() / 864e5); return GT[d % GT.length]; }
  function gy() {
    var e = ek(), t = gyTheme(), dk = day();
    if (!e.gy || e.gy.d !== dk || e.gy.k !== t.k) e.gy = { d: dk, k: t.k, b: t.v(S()), got: [0, 0, 0] };
    return e.gy;
  }
  function gyPts() { var g = gy(), t = gyTheme(); return Math.max(0, Math.floor(t.v(S()) - g.b)); }
  function gyReward(i) { var u = unit(), m = [2, 4, 8][i]; return { odun: u * m, et: u * m, demir: u * m * .1, toz: [10, 25, 50][i], it: [0, 1, 2][i] }; }
  function gyReady() { if (L() < 2) return false; var g = gy(), p = gyPts(); return GY_STEP.some(function (v, i) { return p >= v && !g.got[i]; }); }
  function gyHtml() {
    var g = gy(), t = gyTheme(), p = gyPts(), sec = Math.floor((864e5 - Date.now() % 864e5) / 1000);
    var h = '<div class="oz-ban"><img src="' + t.img + '" alt=""><span><b>' + t.n + '</b><small>' + t.d + '</small></span><em>' + nf(p) + '<small>puan</small></em></div>';
    h += '<div class="gv-list">' + GY_STEP.map(function (v, i) {
      var rw = gyReward(i), got = g.got[i], ok = p >= v;
      var sub = '🪵' + nf(rw.odun) + ' · 🍖' + nf(rw.et) + ' · ⛓️' + nf(rw.demir) + ' · ✨' + rw.toz + (rw.it ? ' · ⚡' + rw.it : '');
      return row(IMG + 'sandik.webp', v + ' puan', sub, p / v * 100, got ? '<span class="gv-ok">✔</span>' : '<button type="button" class="gv-go' + (ok ? ' up' : '') + '" data-gy="' + i + '"' + (ok ? '' : ' disabled') + '>Al</button>', got);
    }).join('') + '</div>';
    h += '<div class="oz-foot">Yarın konu değişir · ' + ft(sec) + ' · alınmayan ödül biriktirilmez</div>';
    return h;
  }
  function gyOpen() {
    var o = win('Güç Yarışı', 'oz-gy'), b = o.querySelector('.gv-body'), fill = function () { var h = gyHtml(); if (b.__ah !== h) { b.__ah = h; b.innerHTML = h; } };
    fill(); var iv = setInterval(function () { if (!o.isConnected) { clearInterval(iv); return; } fill(); }, 1000);
    o.addEventListener('click', function (ev) { var x = ev.target.closest('[data-gy]'); if (!x || x.disabled) return; var i = +x.dataset.gy, g = gy(); if (g.got[i] || gyPts() < GY_STEP[i]) return; g.got[i] = 1; give(gyReward(i)); fill(); });
  }

  /* ================= 2) Gözcü görevleri ================= */
  var GZ = [
    { k: 'kurtar', n: 'Kayıp avcıları bul', t: 15 * 60, img: IMG + 'ikon_halk.webp' },
    { k: 'kesif', n: 'Vadiyi keşfet', t: 30 * 60, img: IMG + 'ikon_gozcu_kulesi.webp' },
    { k: 'av', n: 'Sürüyü dağıt', kills: 3, img: IMG + 'ikon_guc.webp' },
    { k: 'kurtar', n: 'Kervanı kurtar', t: 45 * 60, img: PT + 'encampment.webp' },
    { k: 'av', n: 'Kurt inini temizle', kills: 6, img: IMG + 'ikon_guc.webp' },
    { k: 'kesif', n: 'Kam mağarasını araştır', t: 60 * 60, img: IMG + 'ikon_kam_magarasi.webp' }];
  function gzN() { var g = (S().l && S().l.gozcu) || 0; return g < 1 ? 0 : Math.min(6, 2 + Math.floor(g / 5)); }
  function gz() {
    var e = ek(), dk = day(), n = gzN();
    if (!e.gz || e.gz.d !== dk) e.gz = { d: dk, L: [] };
    while (e.gz.L.length < n) { var i = e.gz.L.length; e.gz.L.push({ i: i, st: 0 }); }
    return e.gz;
  }
  function gzRw(i) { var u = unit(), m = GZ[i]; var h = m.t ? m.t / 3600 * 2 : (m.kills || 3) / 3; return { odun: u * h, et: u * h, demir: u * h * .15, toz: Math.round(5 + 5 * h) }; }
  function gzActive() { return gz().L.filter(function (x) { return x.st === 1 && GZ[x.i].t; })[0]; }
  function gzReady() { if (!gzN()) return false; var now = Date.now(), k = (S().stat && S().stat.kills) || 0; return gz().L.some(function (x) { var m = GZ[x.i]; return x.st === 1 && (m.t ? now >= x.e : k - x.b >= m.kills); }); }
  function gzHtml() {
    var g = gz(), now = Date.now(), act = gzActive(), k = (S().stat && S().stat.kills) || 0;
    if (!gzN()) return '<div class="oz-foot">Gözcü Kulesi kurulunca görevler açılır.</div>';
    var h = '<div class="gv-list">' + g.L.map(function (x, j) {
      var m = GZ[x.i], rw = gzRw(x.i), sub = '🪵' + nf(rw.odun) + ' · 🍖' + nf(rw.et) + ' · ⛓️' + nf(rw.demir) + ' · ✨' + rw.toz, pct = null, right;
      if (x.st === 2) right = '<span class="gv-ok">✔</span>';
      else if (x.st === 1) {
        if (m.t) { var left = Math.max(0, (x.e - now) / 1000); pct = 100 - left / m.t * 100; right = left > 0 ? '<span class="gv-tm">' + ft(left) + '</span>' : '<button type="button" class="gv-go up" data-gz="' + j + '">Al</button>'; }
        else { var c = Math.min(m.kills, k - x.b); pct = c / m.kills * 100; right = c >= m.kills ? '<button type="button" class="gv-go up" data-gz="' + j + '">Al</button>' : '<span class="gv-tm">' + c + '/' + m.kills + '</span>'; }
      } else right = (m.t && act) ? '<span class="gv-lk">Sırada</span>' : '<button type="button" class="gv-go" data-gz="' + j + '">' + (m.t ? ft(m.t) : 'Başla') + '</button>';
      return row(m.img, m.n, (m.kills && x.st !== 2 ? m.kills + ' canavar avla · ' : '') + sub, pct, right, x.st === 2);
    }).join('') + '</div>';
    var sec = Math.floor((864e5 - Date.now() % 864e5) / 1000);
    return h + '<div class="oz-foot">Zamanlı görevlerden aynı anda biri · yeni görevler ' + ft(sec) + ' sonra</div>';
  }
  function gzOpen() {
    var o = win('Gözcü Görevleri', 'oz-gz'), b = o.querySelector('.gv-body'), fill = function () { var h = gzHtml(); if (b.__ah !== h) { b.__ah = h; b.innerHTML = h; } };
    fill(); var iv = setInterval(function () { if (!o.isConnected) { clearInterval(iv); return; } fill(); }, 1000);
    o.addEventListener('click', function (ev) {
      var x = ev.target.closest('[data-gz]'); if (!x) return; var g = gz(), it = g.L[+x.dataset.gz], m = it && GZ[it.i]; if (!it) return;
      if (it.st === 0) { if (m.t && gzActive()) return; it.st = 1; if (m.t) it.e = Date.now() + m.t * 1000; else it.b = (S().stat && S().stat.kills) || 0; save(); }
      else if (it.st === 1) { var ok = m.t ? Date.now() >= it.e : ((S().stat && S().stat.kills) || 0) - it.b >= m.kills; if (!ok) return; it.st = 2; give(gzRw(it.i)); }
      fill();
    });
  }

  /* ================= 3) Kağan Fermanları ================= */
  var H = 3600e3;
  var FM = [
    { k: 'bereket', n: 'Bereket Fermanı', d: '4 saat üretim +%50 · halkın mutluluğu −10', cd: 24 * H, dur: 4 * H, img: PT + 'food.webp' },
    { k: 'hasat', n: 'Hasat Fermanı', d: 'Anında 2 saatlik üretim · mutluluk −5', cd: 24 * H, img: PT + 'wood.webp' },
    { k: 'usta', n: 'Usta Fermanı', d: '1 saat yapım hızı +%20', cd: 23 * H, dur: H, img: PT + 'anvil.webp' },
    { k: 'sifa', n: 'Şifa Fermanı', d: 'Yaralı askerlerin %30’u anında iyileşir', cd: 8 * H, img: PT + 'bandages.webp' },
    { k: 'toy', n: 'Toy Fermanı', d: 'Halkın mutluluğu +30', cd: 24 * H, img: PT + 'banner.webp' }];
  function fm() { var e = ek(); e.fm = e.fm || {}; return e.fm; }
  function fmOn(k) { var x = fm()[k]; return !!(x && x.u > Date.now()); }
  function fmOpenOk() { return ((S().l && S().l.oba) || 0) >= 1; }
  function fmReady() { if (!fmOpenOk()) return false; var now = Date.now(), f = fm(); return FM.some(function (x) { return !(f[x.k] && f[x.k].c > now); }); }
  function prodH(hours) { // anında N saatlik üretim (oyunun kendi çarpanlarıyla)
    var s = S(), f = 1; try { f = W.factor() * W.pm(); } catch (e) {} var out = {}, map = { odun: 'odunluk', et: 'avci', demir: 'demirci', komur: 'komurluk' };
    for (var r in map) { var lv = s.l[map[r]] || 0; out[r] = (W.WP ? W.WP(r, lv) : 0) * f * 3600 * hours; } return out;
  }
  function fmDo(k) {
    var s = S(), f = fm(), now = Date.now(), x = FM.filter(function (y) { return y.k === k; })[0]; if (!x || !fmOpenOk() || (f[k] && f[k].c > now)) return;
    f[k] = { c: now + x.cd, u: x.dur ? now + x.dur : 0 };
    if (k === 'bereket') { s.mu = Math.max(0, (s.mu || 0) - 10); toast('Bereket Fermanı: 4 saat üretim +%50'); save(); }
    else if (k === 'hasat') { s.mu = Math.max(0, (s.mu || 0) - 5); give(prodH(2)); }
    else if (k === 'usta') { toast('Usta Fermanı: 1 saat yapım hızı +%20'); save(); }
    else if (k === 'sifa') { var n = 0; (s.wd || []).forEach(function (w, i) { var h = Math.floor((w || 0) * .3); s.wd[i] -= h; s.tr[i] = (s.tr[i] || 0) + h; n += h; }); toast('Şifa Fermanı: ' + nf(n) + ' asker iyileşti'); save(); }
    else if (k === 'toy') { s.mu = Math.min(100, (s.mu || 0) + 30); toast('Toy Fermanı: halkın mutluluğu +30'); save(); }
    try { W.render(); } catch (e) {}
  }
  function fmHtml() {
    if (!fmOpenOk()) return '<div class="oz-foot">Boy Obası kurulunca fermanlar açılır.</div>';
    var now = Date.now(), f = fm(), mu = Math.round(S().mu || 0);
    return '<div class="oz-ban"><img src="' + IMG + 'ikon_halk.webp" alt=""><span><b>Halkın mutluluğu</b><small>Mutlu halk daha çok üretir</small></span><em>' + mu + '<small>/100</small></em></div><div class="gv-list">' + FM.map(function (x) {
      var st = f[x.k] || {}, cd = st.c > now ? (st.c - now) / 1000 : 0, on = st.u > now ? (st.u - now) / 1000 : 0;
      var right = on ? '<span class="gv-tm oz-on">' + ft(on) + '</span>' : cd ? '<span class="gv-tm">' + ft(cd) + '</span>' : '<button type="button" class="gv-go up" data-fm="' + x.k + '">Ver</button>';
      return row(x.img, x.n, x.d, null, right, false);
    }).join('') + '</div><div class="oz-foot">Her fermanın kendi bekleme süresi var · bekleme biriktirilmez</div>';
  }
  function fmOpen() {
    var o = win('Kağan Fermanları', 'oz-fm'), b = o.querySelector('.gv-body'), fill = function () { var h = fmHtml(); if (b.__ah !== h) { b.__ah = h; b.innerHTML = h; } };
    fill(); var iv = setInterval(function () { if (!o.isConnected) { clearInterval(iv); return; } fill(); }, 1000);
    o.addEventListener('click', function (ev) { var x = ev.target.closest('[data-fm]'); if (x) { fmDo(x.dataset.fm); fill(); } });
  }
  // ferman etkileri: üretim ve yapım hızı
  function hooks() {
    if (typeof W.pm === 'function' && !W.pm.__oz) { var op = W.pm, np = function () { return op.apply(this, arguments) + (fmOn('bereket') ? .5 : 0); }; for (var a in op) np[a] = op[a]; np.__oz = 1; W.pm = np; }
    if (typeof W.wosBonus === 'function' && !W.wosBonus.__oz) { var ow = W.wosBonus, nw = function (lab) { return ow.apply(this, arguments) + (lab === 'Construction Speed' && fmOn('usta') ? .2 : 0); }; for (var b in ow) nw[b] = ow[b]; nw.__oz = 1; W.wosBonus = nw; }
  }
  W.ekYaris = gyOpen; W.ekGozcu = gzOpen; W.ekFerman = fmOpen;
  W.ekOzellik = { yarisHazir: gyReady, gozcuHazir: gzReady, fermanHazir: fmReady, fermanEtkin: fmOn };
  (function start() { if (!S() || typeof W.render !== 'function') { setTimeout(start, 400); return; } hooks(); setInterval(function () { try { hooks(); if (L() >= 2) gy(); } catch (e) {} }, 2000); })();
})();
