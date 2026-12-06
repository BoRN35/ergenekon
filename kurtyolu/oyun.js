/* Kurt Yolu: arayüz, savaş sahnesi (2.5D tuval), kayıt. Claude, 3 Aralık 2026. */
(function () {
  'use strict';
  var KY = window.KY, D = document, W = window;
  var st, B = null, gap = 0, view = 'akin', hazNew = 0, killT = [], sess0 = Date.now(), lastHidden = 0, curSpd = 1, spdT = 0, simK = 0, simT = 0, meyTab = 'ar', kurTab = 'cagri', etkTab = 'hub', beyTab = 'bey', rsTab = 'sv';

  /* ---------- yardımcılar ---------- */
  var SUF = ['', 'B', 'Mn', 'Mr', 'Tn', 'Ka', 'Kn'];
  function nf(x) {
    x = Math.floor(x || 0); if (x < 1000) return String(x);
    var e = Math.floor(Math.log10(x) / 3), s = e < SUF.length ? SUF[e] : String.fromCharCode(97 + Math.floor((e - SUF.length) / 26)) + String.fromCharCode(97 + (e - SUF.length) % 26);
    var v = x / Math.pow(1000, e); return (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : v.toFixed(0)).replace('.', ',') + s;
  }
  function pt(x) { return Math.round(x).toLocaleString('tr-TR'); }
  function ft(sec) { sec = Math.floor(sec); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60); return h ? h + ' sa ' + m + ' dk' : m ? m + ' dk' : sec + ' sn'; }
  function $(id) { return D.getElementById(id); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function buzz(n) { try { navigator.vibrate && navigator.vibrate(n || 8); } catch (e) {} }
  function imgSrc(k) { return '../assets/img/' + k + '.webp'; }
  var IC = {};
  function img(k) { if (!IC[k]) { var i = new Image(); i.src = k.indexOf('data:') === 0 ? k : imgSrc(k); IC[k] = i; } return IC[k]; }
  // tam boy, gerçekçi kahraman resimleri (ky/h_*): varsa bunlar, yoksa eski resim. Kayıt değişmez, yalnız görünüm.
  var HFULL = {}; 'mete tomris alparslan fatih timur cengiz oguz kubilay bilge tonyukuk kursad kilicarslan attila'.split(' ').forEach(function (k) { HFULL[k] = 1; });
  function hArt(k) { var h = KY.HBY[k]; return HFULL[k] ? 'ky/h_' + k : h ? h.img : 'npc_alper'; }
  function hHue(k) { var h = KY.HBY[k]; return HFULL[k] || !h ? 0 : h.hue || 0; }

  /* ---------- eşya simgeleri (SVG) ---------- */
  var G = '#e8c66a', GD = '#9a6b22', ST = '#c9d1d8', SD = '#6c7680', BR = '#7a4a24', BD = '#3d2410';
  var ISV = {
    kilic: '<path d="M25 3h4v4L14 22l-4-4z" fill="' + ST + '" stroke="' + SD + '"/><path d="M7 17l8 8-2 2-8-8z" fill="' + G + '" stroke="' + GD + '"/><path d="M8 22l2 2-5 5-2-2z" fill="' + BR + '" stroke="' + BD + '"/>',
    kalkan: '<circle cx="16" cy="16" r="13" fill="' + BR + '" stroke="' + BD + '" stroke-width="1.5"/><circle cx="16" cy="16" r="9" fill="none" stroke="' + G + '" stroke-width="1.5"/><circle cx="16" cy="16" r="3.5" fill="' + G + '" stroke="' + GD + '"/>',
    zirh: '<path d="M8 6l5-2 3 3 3-3 5 2 2 8-3 1v11H9V15l-3-1z" fill="' + SD + '" stroke="#3b434b"/><path d="M10 13h12M10 17h12M10 21h12" stroke="' + ST + '" stroke-width="1.4"/><path d="M13 4l3 3 3-3" fill="none" stroke="' + G + '" stroke-width="1.5"/>',
    kurtdisi: '<path d="M9 4c0 10 4 18 12 24-2-9 0-17 2-24z" fill="#f2ead8" stroke="#8a7a60"/><path d="M6 5c6 3 14 3 20-1" fill="none" stroke="' + BR + '" stroke-width="2"/>',
    yay: '<path d="M10 3c12 6 12 20 0 26" fill="none" stroke="' + BR + '" stroke-width="3"/><path d="M10 3v26" stroke="#e9e2cf" stroke-width="1"/><path d="M8 16h18M22 13l4 3-4 3" fill="none" stroke="' + ST + '" stroke-width="1.6"/>',
    mizrak: '<path d="M5 28L24 9" stroke="' + BR + '" stroke-width="2.6"/><path d="M22 4l7-1-1 7-5 2-3-3z" fill="' + ST + '" stroke="' + SD + '"/><path d="M19 11l3 3" stroke="#a33" stroke-width="2"/>',
    migfer: '<path d="M16 2l2 5c6 1 9 6 9 12H5c0-6 3-11 9-12z" fill="' + ST + '" stroke="' + SD + '"/><path d="M5 19h22v3H5z" fill="' + G + '" stroke="' + GD + '"/><path d="M7 22h18l-2 7H9z" fill="#8f979e" stroke="' + SD + '"/>',
    kopuz: '<ellipse cx="13" cy="21" rx="8" ry="8" fill="' + BR + '" stroke="' + BD + '"/><path d="M17 15L27 4" stroke="' + BD + '" stroke-width="3"/><circle cx="13" cy="21" r="2.5" fill="' + BD + '"/><path d="M9 25l16-19" stroke="#e9e2cf" stroke-width=".8"/>',
    tamga: '<circle cx="16" cy="16" r="13" fill="#2d3550" stroke="' + G + '" stroke-width="1.6"/><path d="M10 9l3 4M22 9l-3 4M16 8v16M11 24h10" stroke="' + G + '" stroke-width="2.2" stroke-linecap="round"/>',
    davul: '<ellipse cx="16" cy="16" rx="12" ry="13" fill="#d9c49a" stroke="' + BR + '" stroke-width="2"/><path d="M16 5v22M6 13h20" stroke="#a5482c" stroke-width="1.3"/><circle cx="11" cy="20" r="2" fill="#a5482c"/><circle cx="21" cy="20" r="2" fill="#a5482c"/>',
    eyer: '<path d="M4 14c4-1 6-6 12-6s8 5 12 6l-2 6H6z" fill="' + BR + '" stroke="' + BD + '"/><path d="M8 20v6M24 20v6" stroke="' + SD + '" stroke-width="2"/><path d="M10 12c3 2 9 2 12 0" fill="none" stroke="' + G + '" stroke-width="1.4"/>',
    kemer: '<path d="M2 12h28v8H2z" fill="' + BR + '" stroke="' + BD + '"/><rect x="11" y="9" width="10" height="14" rx="2" fill="' + G + '" stroke="' + GD + '"/><path d="M16 12v8" stroke="' + GD + '" stroke-width="1.6"/><circle cx="5" cy="16" r="1.3" fill="' + G + '"/><circle cx="27" cy="16" r="1.3" fill="' + G + '"/>'
  };
  function isvg(k, s) { return '<svg viewBox="0 0 32 32" width="' + (s || 28) + '" height="' + (s || 28) + '" aria-hidden="true">' + ISV[k] + '</svg>'; }
  function iurl(k) { return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' + ISV[k] + '</svg>'); }

  /* ---------- kayıt ---------- */
  /* st.t = oyunun en son GERÇEKTEN oynandığı (savaşın yürüdüğü) an. Yalnız sayfa görünürken ilerler.
     Çevrim dışı süre hep st.t'den hesaplanır ve verilir verilmez st.t = şimdi yazılıp kaydedilir: aynı süre iki kez sayılmaz. */
  var LOCK = KY.KEY + '_kilit', tabId = Math.random().toString(36).slice(2), passive = false;
  function load() {
    var raw = null; try { raw = JSON.parse(localStorage.getItem(KY.KEY)); } catch (e) {}
    if (!raw) { try { raw = JSON.parse(localStorage.getItem(KY.KEY + '_yedek')); if (raw) setTimeout(function () { toast('Kayıt okunamadı; yedekten açıldı.'); }, 800); } catch (e) {} }
    st = KY.normalize(raw); if (!raw) st.t = Date.now();
    lockTake(); catchUp(); arTick();
  }
  function catchUp() {
    var now = Date.now(), away = (now - (st.t || now)) / 1000;
    if (away > 60) awayReport(away);
    if (!(st.t > now)) st.t = now; // saat geri alındıysa: kazanç yok, st.t ileride kalır ve aynı süre sonra sayılmaz
    persist();
  }
  var lastBak = 0;
  function persist() {
    if (passive || !lockMine()) { goPassive(); return; }
    KY.sane(st);
    try { localStorage.setItem(KY.KEY, JSON.stringify(st)); if (Date.now() - lastBak > 300000) { localStorage.setItem(KY.KEY + '_yedek', JSON.stringify(st)); lastBak = Date.now(); } } catch (e) {}
  }
  function save() {
    var now = Date.now(); killT = killT.filter(function (t) { return now - t < 180000; });
    if (simT > 30) { st.kps = simK / simT; if (simT > 240) { simK /= 2; simT /= 2; } }
    if (!D.hidden && !passive && st.t <= now) st.t = now;
    persist();
  }
  // çoklu sekme: en son açılan sekme oynar; öteki durur (iki sekme aynı kaydı yazıp çift ödül almasın)
  function lockTake() { try { localStorage.setItem(LOCK, JSON.stringify({ id: tabId, t: Date.now() })); } catch (e) {} }
  function lockMine() { try { var k = JSON.parse(localStorage.getItem(LOCK)); return !k || k.id === tabId; } catch (e) { return true; } }
  function goPassive() {
    if (passive) return; passive = true; B = null;
    sheet('<h2>Oyun başka sekmede açık</h2><p class="mut">İlerleme iki kez sayılmasın diye bu sekme durduruldu.</p><button type="button" class="big" data-here>Burada devam et</button>');
  }
  W.addEventListener('storage', function (e) { if (e.key === LOCK && e.newValue) { try { if (JSON.parse(e.newValue).id !== tabId) goPassive(); } catch (x) {} } });
  function awayReport(secs) {
    var r = KY.offline(st, secs, (Date.now() & 0xffffff) + 1); st.t = Date.now(); if (!r) return;
    var it = Object.keys(r.items).map(function (k) { return '<span class="chip">' + isvg(k, 22) + '<b>+' + r.items[k] + '</b></span>'; }).join('');
    sheet('<h2>Sen yokken</h2><p class="mut">' + ft(r.secs) + (secs > KY.offCap(st) ? ' (en fazla ' + KY.offCap(st) / 3600 + ' saat sayılır)' : '') + ' · ' + (r.mode === 'ciftlik' ? 'Çiftlik' : 'Akın') + '</p>' +
      '<div class="away"><div><b>' + nf(r.kills) + '</b><small>canavar kesildi</small></div><div><b><i class="ic-akce"></i>' + nf(r.g) + '</b><small>akçe</small></div>' +
      '<div><b>' + (r.mx1 > r.mx0 ? 'Dalga ' + (r.mx0 - 1) + ' → ' + (r.mx1 - 1) : 'Dalga ' + r.w1) + '</b><small>' + (r.mx1 > r.mx0 ? 'yeni rekor' : 'çiftlik dalgası') + '</small></div>' + (r.tug ? '<div><b>+' + r.tug + '</b><small>tuğ</small></div>' : '') + '</div>' +
      (r.lost ? '<p class="mut sm">' + r.lost + ' dalga kaybedildi; takım güvenli dalgaya çekildi.</p>' : '') +
      (it ? '<div class="chips">' + it + '</div>' : '') + (r.mat ? '<p class="sm">Kut Ağacı: <b>' + r.mat + '</b> malzeme</p>' : '') + (r.hb || r.cards ? '<p class="sm">Kahraman: <b>' + r.hb + '</b> beceri kitabı · <b>' + r.cards + '</b> kart</p>' : '') + (r.bey || r.kit ? '<p class="sm">Bey: <b>' + r.bey + '</b> eşya' + (r.bey ? ' (en iyisi <b style="color:' + BQC[r.beyQ] + '">' + KY.BQ[r.beyQ].n + '</b>)' : '') + (r.kit ? ' · <b class="gold">' + r.kit + ' kitap</b>' : '') + '</p>' : '') + (r.ups ? '<p class="gold">Eşyalar ' + r.ups + ' kez seviye atladı</p>' : '') +
      '<button type="button" class="big" data-close>Topla</button>');
    if (r.ups) hazNew += r.ups;
  }

  /* ---------- bulut kaydı (Claude içindeki sayfada: kişiye özel, cihazlar arası) ----------
     window.claude yoksa (GitHub sürümü) hiçbir şey yapmaz. Açılışta yerel ve bulut kaydından daha ilerisi (kesilen canavar) seçilir. */
  var CL = { ref: null, ok: false, busy: false, last: '', told: false };
  function bodyOf() { return JSON.stringify(st, function (k, v) { return k === 't' ? undefined : v; }); }
  function cloudInit() {
    if (!W.claude || typeof W.claude.use !== 'function') return;
    Promise.all([W.claude.use('db'), W.claude.use('user')]).then(function (r) {
      var db = r[0], us = r[1]; if (!db || !us) return null;
      return us.id().then(function (id) {
        if (!id) return null;
        CL.ref = db.doc('data/users/' + id + '/kayit');
        return CL.ref.get().then(function (snap) {
          var d = snap.exists ? snap.data() : null, cs = null;
          if (d && typeof d.s === 'string') { try { cs = JSON.parse(d.s); } catch (e) {} }
          if (cs && (cs.rs || 0) >= KY.SIFIR && KY.better(cs, st) === cs && KY.better(st, cs) === cs) { adopt(cs, 'Kayıt buluttan yüklendi (daha ileride).'); }
          CL.ok = true; cloudSave();
        });
      });
    }).catch(function () {});
  }
  function adopt(obj, msg) {
    st = KY.normalize(obj); catchUp(); arTick(); startWave(); refresh(); if (msg) toast(msg);
  }
  function cloudSave() {
    if (!CL.ok || CL.busy || !CL.ref) return;
    var body = bodyOf(); if (body === CL.last) return;
    if (passive) return; CL.busy = true;
    CL.ref.set({ s: JSON.stringify(st), kills: st.kills, wave: st.maxWave, t: st.t }).then(function () {
      CL.last = body; CL.busy = false; if (!CL.told) { CL.told = true; toast('Oyunun bulutta kaydediliyor.'); }
    }, function () { CL.busy = false; });
  }
  /* kayıt kodu: iki sürüm arasında taşımak için */
  function saveCode() { save(); return 'KY1.' + btoa(unescape(encodeURIComponent(JSON.stringify(st)))); }
  function readCode(t) {
    t = String(t || '').trim(); if (t.indexOf('KY1.') !== 0) return null;
    try { var o = JSON.parse(decodeURIComponent(escape(atob(t.slice(4))))); return o && typeof o === 'object' && o.heroes ? o : null; } catch (e) { return null; }
  }
  function codeSheet() {
    sheet('<h2>Kayıt kodu</h2><p class="mut">Oyununu başka yere (öteki sürüme ya da cihaza) taşımak için bu kodu kopyala, orada yapıştır.</p>' +
      '<textarea id="kc" class="kc" readonly>' + esc(saveCode()) + '</textarea><button type="button" class="big" data-kcp>Kodu kopyala</button>' +
      '<h3 class="sub">Kod yükle</h3><textarea id="ki" class="kc" placeholder="KY1. ile başlayan kodu buraya yapıştır"></textarea><button type="button" class="big alt" data-kld>Bu kodu yükle</button><p class="mut sm" id="km"></p>');
  }

  function arTick() {
    var r = KY.arenaTick(st);
    if (r) sheet('<h2>Er Meydanı sezonu bitti</h2><p>Sezon sonu sıran: <b class="gold">' + KY.TIERS[r.tier].n + '</b></p><div class="away"><div><b>+' + r.prize.tug + '</b><small>tuğ</small></div></div><p class="mut">Puanın yarı yarıya 1000’e yaklaştırıldı. Yeni sezon başladı.</p><button type="button" class="big" data-close>Al</button>');
  }

  /* ---------- sahne ---------- */
  var cv = $('cv'), cx = cv.getContext('2d'), CW = 0, CH = 0, DPR = 1, bg = null, FX = [], NUM = [];
  function resize() {
    var r = cv.getBoundingClientRect(); DPR = Math.min(2, W.devicePixelRatio || 1);
    CW = r.width; CH = r.height; if (!CW || !CH) return;
    cv.width = Math.round(CW * DPR); cv.height = Math.round(CH * DPR);
    bg = D.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; bgT = '';
    if (B) layout(B);
  }
  /* arka plan: Türk motifli resimler. Normal akında her 50 dalgada bir sonraki yere geçilir; kipler kendi yerini seçer. */
  var BGS = ['kis', 'bozkir', 'orman', 'dag', 'kanyon', 'otag'], BGN = { kis: 'Ötüken Karı', bozkir: 'Altın Bozkır', orman: 'Altay Ormanı', dag: 'Ergenekon Demir Dağı', kanyon: 'Tengri Kanyonu', otag: 'Kağan Otağı' }, bgT = '', bgLast = '';
  function bgKey() { if (B && B.theme && BGN[B.theme]) return B.theme; var w = (B && !B.mode ? B.wave : st && st.wave) || 1; return BGS[Math.floor((w - 1) / 50) % BGS.length]; }
  function drawBg(g, key) {
    var w = bg.width, h = bg.height, im = img('ky/bg_' + key);
    g.fillStyle = '#1c1f2c'; g.fillRect(0, 0, w, h);
    if (im.complete && im.naturalWidth) {
      var s = Math.max(w / im.naturalWidth, h / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s;
      g.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh);
    } else if (!im.__w) { im.__w = 1; im.addEventListener('load', function () { bgT = ''; }); }
    // üstte ve altta koyulaştır (yazılar okunsun), kenarlara hafif gölge
    var t = g.createLinearGradient(0, 0, 0, h); t.addColorStop(0, 'rgba(12,13,20,.6)'); t.addColorStop(.17, 'rgba(12,13,20,.1)'); t.addColorStop(.5, 'rgba(12,13,20,0)'); t.addColorStop(.84, 'rgba(12,13,20,.1)'); t.addColorStop(1, 'rgba(12,13,20,.62)');
    g.fillStyle = t; g.fillRect(0, 0, w, h);
    var v = g.createRadialGradient(w / 2, h * .55, Math.min(w, h) * .38, w / 2, h * .55, Math.max(w, h) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(8,8,14,.42)');
    g.fillStyle = v; g.fillRect(0, 0, w, h);
  }
  /* dikey düzen: düşman üstte, kahramanlar altta; ön sıra ortaya (karşı tarafa) yakın. Aşağısı yakın: figürler büyür.
     Bir sırada en çok 5 figür; kalabalıkta sıralar bölünür ve hafif küçülür. */
  function chunk(a) { if (a.length <= 5) return a.length ? [a] : []; var n = Math.ceil(a.length / 5), m = Math.ceil(a.length / n), o = []; for (var i = 0; i < a.length; i += m) o.push(a.slice(i, i + m)); return o; }
  function layout(Bt) {
    var base = Math.min(CH * .215, CW * .34), bey = [0, 0];
    Bt.u.forEach(function (u) { if (u.bey) bey[u.side] = 1; });
    [0, 1].forEach(function (sd) {
      var my = Bt.u.filter(function (u) { return u.side === sd && !u.bey; });
      var rows = chunk(my.filter(function (u) { return u.front; })).concat(chunk(my.filter(function (u) { return !u.front; }))), k = rows.length; if (!k) return;
      var d = k > 1 ? (sd ? Math.min(.135, .17 / (k - 1)) : .19 / (k - 1)) : 0, shr = k > 2 ? .8 : 1;
      rows.forEach(function (row, j) {
        var n = row.length, fy = sd ? .47 - j * d : .675 + j * d, dep = .62 + .45 * fy;
        var x0 = CW * (sd === 0 && bey[0] ? .16 : .04), x1 = CW * (sd === 1 && bey[1] ? .84 : .96), sp = (x1 - x0) / n, off = k > 2 && j % 2 ? sp * .25 : 0;
        row.forEach(function (u, i) {
          u.h = base * dep * shr * (u.boss ? (u.big ? 1.6 : 1.4) : 1); u.sp = n > 1 ? sp : CW * .5;
          u.x = x0 + sp * (i + .5) + off; u.fy = CH * fy + (n > 3 ? (i % 2 ? -1 : 1) * base * .035 : 0);
          u.y = u.fy - u.h * .5; u.r = u.h * .26;
        });
      });
    });
    Bt.u.forEach(function (u) { if (u.bey) { u.h = base * (u.side ? .5 : .62); u.x = u.side ? CW * .92 : CW * .08; u.fy = CH * (u.side ? .405 : .775); u.y = u.fy - u.h * .5; u.r = u.h * .26; } });
  }
  /* figür resimleri bir kez hazırlanır: boşluk kırpılır, renk döndürülür (Safari tuvalde filter tanımaz),
     yalnız göğüs boyu olan resimler alttan solar, vuruş parıltısı için beyaz siluet çıkarılır */
  var SPR = {}, BUST = { canavar_04: 1, canavar_06: 1, canavar_07: 1, canavar_08: 1, canavar_10: 1, canavar_11: 1, canavar_12: 1 };
  function hueRot(p, deg) {
    var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), m = [.213 + c * .787 - s * .213, .715 - c * .715 - s * .715, .072 - c * .072 + s * .928, .213 - c * .213 + s * .143, .715 + c * .285 + s * .14, .072 - c * .072 - s * .283, .213 - c * .213 - s * .787, .715 - c * .715 + s * .715, .072 + c * .928 + s * .072];
    for (var i = 0; i < p.length; i += 4) { var r = p[i], g = p[i + 1], b = p[i + 2]; p[i] = r * m[0] + g * m[1] + b * m[2]; p[i + 1] = r * m[3] + g * m[4] + b * m[5]; p[i + 2] = r * m[6] + g * m[7] + b * m[8]; }
  }
  function spr(key, hue) {
    var id = key + '|' + (hue || 0), s = SPR[id]; if (s) return s;
    var im = img(key); if (!im.complete || !im.naturalWidth) return null;
    var w = im.naturalWidth, h = im.naturalHeight, c = D.createElement('canvas'), g = c.getContext('2d'), bb = [0, 0, w, h], bust = !!BUST[key] || key.indexOf('kahraman_') === 0;
    c.width = w; c.height = h; g.drawImage(im, 0, 0);
    try {
      var d = g.getImageData(0, 0, w, h), p = d.data, t = h, b = 0, l = w, r = 0;
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (p[(y * w + x) * 4 + 3] > 20) { if (y < t) t = y; if (y > b) b = y; if (x < l) l = x; if (x > r) r = x; }
      if (hue) { hueRot(p, hue); g.putImageData(d, 0, 0); }
      if (b > t && r > l) bb = [l, t, r - l + 1, b - t + 1];
    } catch (e) {}
    var k = D.createElement('canvas'), kg = k.getContext('2d'); k.width = bb[2]; k.height = bb[3]; kg.drawImage(c, bb[0], bb[1], bb[2], bb[3], 0, 0, bb[2], bb[3]);
    if (bust) { kg.globalCompositeOperation = 'destination-in'; var gr = kg.createLinearGradient(0, bb[3] * .45, 0, bb[3]); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)'); kg.fillStyle = gr; kg.fillRect(0, 0, bb[2], bb[3]); }
    var f = D.createElement('canvas'), fg = f.getContext('2d'); f.width = bb[2]; f.height = bb[3]; fg.drawImage(k, 0, 0); fg.globalCompositeOperation = 'source-in'; fg.fillStyle = '#fff6df'; fg.fillRect(0, 0, bb[2], bb[3]);
    return (SPR[id] = { c: k, f: f, a: bb[2] / bb[3], bust: bust });
  }
  function sprOf(u) {
    if (u.k && HFULL[u.k]) { var s = spr('ky/h_' + u.k, 0); if (s) return s; var im = IC['ky/h_' + u.k]; if (!im || !im.complete || im.naturalWidth) return null; }
    return spr(u.img, u.hue);
  }
  // Bey'in tuğu: direk, altın hilal, at kılı püskül
  function tug(x, fy, H) {
    cx.strokeStyle = '#3d2410'; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(x, fy); cx.lineTo(x, fy - H); cx.stroke();
    var cy = fy - H - 5, R = 5.5; cx.fillStyle = '#e8c66a'; cx.beginPath(); cx.arc(x, cy, R, 0, Math.PI, false); cx.arc(x, cy - 2.2, R * .8, Math.PI, 0, true); cx.closePath(); cx.fill();
    cx.fillRect(x - 3, fy - H - 1, 6, 2.5);
    var y0 = fy - H + 2, L = H * .42, tg = cx.createLinearGradient(0, y0, 0, y0 + L); tg.addColorStop(0, '#2e1c10'); tg.addColorStop(1, 'rgba(46,28,16,.1)');
    cx.fillStyle = tg; cx.beginPath(); cx.moveTo(x - 2, y0); cx.quadraticCurveTo(x - H * .13, y0 + L * .5, x - H * .035, y0 + L); cx.lineTo(x + H * .035, y0 + L); cx.quadraticCurveTo(x + H * .13, y0 + L * .5, x + 2, y0); cx.fill();
  }
  var RCOL = { y: '#c9c9d8', n: '#3fb8af', s: '#e0913a', d: '#e8c66a' };
  function fig(u, now) {
    var d0 = u.dt || 0; if (!u.alive && d0 > .6) return;
    var a = u.alive ? 1 : 1 - d0 / .6, S = sprOf(u), h = (u.h || 60) * (S && S.bust && u.k ? .66 : 1), w = h * (S ? S.a : .5), x = u.x, fy = u.fy || u.y;
    if (!u.bey && u.sp && w > u.sp * 1.3) { h *= u.sp * 1.3 / w; w = u.sp * 1.3; }
    if (u.lg > 0) { var k = Math.sin((1 - u.lg / .22) * Math.PI) * h * .2; fy += u.side ? k : -k; }
    if (u.hf > 0) x += Math.sin(now / 18) * 2;
    if (!u.alive) fy += d0 * h * .1;
    cx.globalAlpha = a;
    var gw = Math.max(w * .42, h * .17);
    cx.fillStyle = S && S.bust ? 'rgba(8,8,16,.14)' : 'rgba(8,8,16,.4)'; cx.beginPath(); cx.ellipse(x, fy, gw, h * .05, 0, 0, Math.PI * 2); cx.fill();
    var hr = u.k && !u.side && !u.bey ? KY.HBY[u.k] : null;
    if (hr) { cx.globalAlpha = a * .8; cx.strokeStyle = RCOL[hr.r]; cx.lineWidth = 1.8; cx.beginPath(); cx.ellipse(x, fy, gw * .95, h * .055, 0, 0, Math.PI * 2); cx.stroke(); cx.globalAlpha = a; }
    if (u.sh > 0) { cx.strokeStyle = 'rgba(63,184,175,.75)'; cx.lineWidth = 2.5; cx.beginPath(); cx.ellipse(x, fy, gw * 1.25, h * .075, 0, 0, Math.PI * 2); cx.stroke(); }
    var top = fy - h + (S && S.bust ? h * .05 : 0);
    if (S) {
      cx.drawImage(S.c, x - w / 2, top, w, h);
      if (u.hf > 0) { cx.globalAlpha = a * Math.min(.32, u.hf * 2.4); cx.drawImage(S.f, x - w / 2, top, w, h); cx.globalAlpha = a; }
    }
    if (u.bey) { tug(x + (u.side ? -1 : 1) * (w * .5 + 4), fy, h * 1.2); cx.globalAlpha = 1; return; }
    if (u.alive) {
      var bw = Math.max(30, Math.min(60, w * .8)) * (u.boss ? 1.6 : 1), bx = x - bw / 2, by = top - 9, bh = u.boss ? 5 : 4;
      cx.fillStyle = 'rgba(12,13,20,.75)'; cx.fillRect(bx - 1.5, by - 1.5, bw + 3, bh + 3 + (u.side ? 0 : 3.5));
      cx.fillStyle = u.side ? '#d8843a' : '#3fb8af'; cx.fillRect(bx, by, bw * Math.max(0, Math.min(1, u.hp / u.max)), bh);
      if (!u.side) { cx.fillStyle = '#e8c66a'; cx.fillRect(bx, by + bh + 1, bw * Math.min(100, u.en) / 100, 2.5); }
    }
    cx.globalAlpha = 1;
  }
  function draw(dt) {
    if (!bg) return;
    var bk = bgKey(); if (bk !== bgT) { bgT = bk; drawBg(bg.getContext('2d'), bk); if (bgLast && bgLast !== bk && B && !B.mode) txt(CW / 2, CH * .27, BGN[bk], '#f2d58e', 22, 2.4); bgLast = bk; }
    var now = performance.now();
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(bg, 0, 0); cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (B) {
      B.u.forEach(function (u) { if (u.lg > 0) u.lg -= dt; if (u.hf > 0) u.hf -= dt; if (!u.alive) u.dt = (u.dt || 0) + dt; });
      B.u.slice().sort(function (a, b) { return (a.fy || a.y) - (b.fy || b.y); }).forEach(function (u) { fig(u, now); });
    }
    FX = FX.filter(function (f) {
      f.t += dt; var p = f.t / f.d; if (p >= 1) { if (f.done) f.done(f); return false; }
      if (f.k === 'ok') { var x = f.a.x + (f.b.x - f.a.x) * p, y = f.a.y + (f.b.y - f.a.y) * p - Math.sin(p * Math.PI) * 18, ang = Math.atan2(f.b.y - f.a.y, f.b.x - f.a.x); cx.save(); cx.translate(x, y); cx.rotate(ang); cx.strokeStyle = f.c || '#5a3a1a'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(-9, 0); cx.lineTo(7, 0); cx.stroke(); cx.restore(); }
      else if (f.k === 'heal') { var hh = f.b.h || 60, hx = hh * .22 * (1 + p * .9); cx.strokeStyle = 'rgba(63,184,175,' + (1 - p) + ')'; cx.lineWidth = 2.5; cx.beginPath(); cx.ellipse(f.b.x, f.b.fy || f.b.y, hx, hx * .28, 0, 0, Math.PI * 2); cx.stroke(); }
      else if (f.k === 'loot') {
        var lp = Math.min(1, f.t / .4), lx = f.x0 + (f.x1 - f.x0) * lp, ly = f.y0 + (f.y1 - f.y0) * lp - Math.sin(lp * Math.PI) * 46, sz = [26, 32, 40][f.q], fa = p > .85 ? (1 - p) / .15 : 1;
        cx.globalAlpha = fa;
        var gr = cx.createRadialGradient(lx, ly, 2, lx, ly, sz); gr.addColorStop(0, QC[f.q]); gr.addColorStop(1, 'rgba(0,0,0,0)');
        cx.globalAlpha = fa * (f.q ? .75 : .45); cx.fillStyle = gr; cx.beginPath(); cx.arc(lx, ly, sz, 0, Math.PI * 2); cx.fill(); cx.globalAlpha = fa;
        if (f.im.complete) cx.drawImage(f.im, lx - sz / 2, ly - sz / 2, sz, sz);
        if (lp >= 1) { cx.font = '700 12px system-ui,sans-serif'; cx.textAlign = 'center'; cx.lineWidth = 3; cx.strokeStyle = 'rgba(20,20,30,.85)'; cx.strokeText(f.nm, lx, ly + sz / 2 + 13); cx.fillStyle = QC[f.q]; cx.fillText(f.nm, lx, ly + sz / 2 + 13); }
        cx.globalAlpha = 1;
      }
      else if (f.k === 'ski') {
        var sa = p < .15 ? p / .15 : p > .75 ? (1 - p) / .25 : 1, sr = Math.max(13, (f.u.h || 80) * (f.main ? .17 : .13)), sx = f.u.x, sy = (f.u.fy || f.u.y) - (f.u.h || 0) - sr - 14 - p * 10;
        cx.globalAlpha = sa; cx.save(); cx.beginPath(); cx.arc(sx, sy, sr, 0, Math.PI * 2); cx.fillStyle = '#14161f'; cx.fill(); cx.clip();
        if (f.im.complete && f.im.naturalWidth) cx.drawImage(f.im, sx - sr, sy - sr, sr * 2, sr * 2);
        cx.restore(); cx.globalAlpha = sa;
        cx.lineWidth = 1.5; cx.strokeStyle = 'rgba(12,13,20,.85)'; cx.beginPath(); cx.arc(sx, sy, sr + 2.2, 0, Math.PI * 2); cx.stroke();
        cx.lineWidth = 2.5; cx.strokeStyle = f.main ? '#e8c66a' : '#3fb8af'; cx.beginPath(); cx.arc(sx, sy, sr, 0, Math.PI * 2); cx.stroke();
        cx.globalAlpha = 1;
      }
      else if (f.k === 'aoe') { var y0 = f.side ? CH * .5 : CH * .14, y1 = f.side ? CH * .94 : CH * .52, al = .34 * (1 - p), ag = cx.createLinearGradient(0, y0, 0, y1); ag.addColorStop(0, 'rgba(232,198,106,0)'); ag.addColorStop(.55, 'rgba(232,198,106,' + al.toFixed(3) + ')'); ag.addColorStop(1, 'rgba(232,198,106,0)'); cx.fillStyle = ag; cx.fillRect(0, y0, CW, y1 - y0); }
      else if (f.k === 'txt') { cx.font = '700 ' + f.s + 'px Georgia,serif'; cx.textAlign = 'center'; cx.lineWidth = 3; cx.strokeStyle = 'rgba(30,20,10,' + (1 - p) + ')'; cx.fillStyle = f.c; cx.globalAlpha = 1 - p * p; var ty = f.y - p * 26; cx.strokeText(f.s2, f.x, ty); cx.fillText(f.s2, f.x, ty); cx.globalAlpha = 1; }
      return true;
    });
    if (FX.length > 120) FX.splice(0, FX.length - 120);
  }
  function txt(x, y, s, c, size, d) { FX.push({ k: 'txt', x: x, y: y, s2: s, c: c, s: size || 14, t: 0, d: d || .8 }); }

  /* ---------- savaş döngüsü ---------- */
  function startWave() { if (passive) return; B = KY.newBattle(st); layout(B); renderTop(); }
  function onEvents() {
    B.ev.forEach(function (e) {
      if (e.t === 'hit') {
        var ranged = e.a.ro === 'ok' || e.a.ro === 'kam' || e.a.bey || (e.a.side === 1 && e.a.ro === 'ok');
        if (ranged) FX.push({ k: 'ok', a: e.a, b: e.b, t: 0, d: .25, c: e.a.bey ? '#e8c66a' : e.a.ro === 'kam' ? '#3fb8af' : e.a.side ? '#6e3a33' : '#5a3a1a' }); else e.a.lg = .22;
        e.b.hf = .14;
        if (e.a.side === 0 || e.c) txt(e.b.x + (Math.random() - .5) * 16, e.b.y - e.b.r * .6, nf(e.v), e.c ? '#e0913a' : (e.a.side ? '#f3d0c4' : '#fff'), e.c ? 19 : 14);
      } else if (e.t === 'heal' && e.v >= 1) { FX.push({ k: 'heal', b: e.b, t: 0, d: .5 }); txt(e.b.x, e.b.y - e.b.r * .4, '+' + nf(e.v), '#7fe0d6', 13); }
      else if (e.t === 'sk') { if (e.a.k && e.a.side === 0) { var sh = KY.HBY[e.a.k], skk = e.a.c2 && e.n === e.a.c2.n ? e.a.c2.t : e.a.sk ? e.a.sk.t : null; if (skk) FX.push({ k: 'ski', u: e.a, im: skImg(skk), main: skk === (e.a.sk && e.a.sk.t) && e.n === e.a.sk.n, t: 0, d: .9 }); } txt(Math.max(64, Math.min(CW - 64, e.a.x)), (e.a.fy || e.a.y) - (e.a.h || 0) * .62, e.n, '#f2d58e', 15, 1.2); if ((e.a.sk && e.a.sk.t === 'aoe') || e.n === 'Gök Kurt Oku') FX.push({ k: 'aoe', side: e.a.side, t: 0, d: .45 }); buzz(5); }
      else if (e.t === 'die' && e.b.side === 1 && !B.mode) {
        var L = KY.lootFor(st, B, e.b); killT.push(Date.now()); simK++;
        txt(e.b.x, e.b.y - e.b.r - 4, '+' + nf(L.g), '#e8c66a', e.b.kervan ? 19 : 13, e.b.kervan ? 1.4 : 1);
        if (e.b.kervan) feed('<span class="up"><i class="ic-akce"></i><b>Altın Kervan</b> ×10</span>');
        SES.akce += L.g;
        L.drops.forEach(function (d, i) { SES.log.unshift(d); if (SES.log.length > 60) SES.log.pop(); SES.n++; var o = SES.by[d.k] || (SES.by[d.k] = [0, 0, 0]); o[d.q]++; hazDrops++; ground(d, e.b, i, L.drops.length); feedDrop(d); });
        beyFeed(L);
        L.mat.forEach(function (k) { feed('<span class="up">' + micon(k, 20) + '<b>' + KY.MBY[k].n + '</b></span>', 3000); });
        L.hb.forEach(function (x) { var hh = KY.HBY[x.k]; feed('<span class="up lvup">' + ssvg('kitap', 22) + '<b>' + esc(hh.s[x.i]) + '</b><small>' + esc(hh.n) + ' kitabı</small></span>', 3500); });
        L.cards.forEach(function (x) { var hh = KY.HBY[x.k]; feed('<span class="up q' + (hh.r === 'd' ? 2 : hh.r === 'y' ? 0 : 1) + '">' + hpic(x.k, 22) + '<b>' + esc(hh.n) + '</b><small>' + (x.isNew ? 'katıldı!' : x.parca ? 'kart ' + x.parca + '/' + x.need : '+1 kart') + '</small></span>', x.isNew ? 5000 : 3000); if (x.isNew) toast(esc(hh.n) + ' kartlarını topladın, takıma katıldı!'); });
        L.ups.forEach(function (u) { hazNew++; feed('<span class="up lvup">' + isvg(u.k, 24) + '<b>' + KY.IBY[u.k].n + ' Sv ' + u.lv + '</b><small>seviye atladı</small></span>', 3500); buzz(12); });
      }
    });
    B.ev.length = 0;
  }
  /* yere düşen eşya: canavardan sıçrar, yerde parlar, adı yazar, sonra Hazine'ye uçar */
  var QN = ['Sıradan', 'Nadir', 'Destansı'], QC = ['#d9d9e6', '#3fb8af', '#e8c66a'], SES = { n: 0, by: {}, akce: 0, log: [] }, hazDrops = 0;
  function ground(d, foe, i, n) {
    if (D.hidden || view !== 'akin') return;
    var sp = (i - (n - 1) / 2) * 34 + (Math.random() - .5) * 14;
    FX.push({ k: 'loot', d: 1.25, t: 0, q: d.q, im: img(iurl(d.k)), nm: (d.q ? QN[d.q] + ' ' : '') + KY.IBY[d.k].n, x0: foe.x, y0: foe.y, x1: Math.max(20, Math.min(CW - 20, foe.x + sp - 18)), y1: Math.min(CH - 72, (foe.fy || foe.y) + 4), done: function (f) { fly(d, { x: f.x1, y: f.y1 }); } });
  }
  var FD = {};
  function feedDrop(d) {
    var key = d.k + d.q, e = FD[key], now = Date.now(), h = function (n) { return '<span class="up q' + d.q + '">' + isvg(d.k, 22) + '<b>' + KY.IBY[d.k].n + '</b>' + (n > 1 ? '<em>×' + n + '</em>' : '') + (d.q ? '<small>' + QN[d.q] + '</small>' : '') + '</span>'; };
    if (e && e.el.isConnected && now - e.t < 2500) { e.n++; e.t = now; e.el.innerHTML = h(e.n); clearTimeout(e.to); e.to = fadeLater(e.el, 2600); return; }
    var el = feed(h(1)); FD[key] = { el: el, n: 1, t: now, to: el.__to };
  }
  var flying = 0;
  function fly(d, foe) {
    if (D.hidden || flying > 8 || view !== 'akin' || !$('sheet').hidden) return;
    var r = cv.getBoundingClientRect(), t = D.querySelector('#lootc img').getBoundingClientRect();
    var el = D.createElement('img'); el.className = 'fly q' + d.q; el.src = iurl(d.k); el.alt = '';
    el.style.left = (r.left + foe.x - 14) + 'px'; el.style.top = (r.top + foe.y - 14) + 'px'; D.body.appendChild(el); flying++;
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.style.transform = 'translate(' + (t.left + t.width / 2 - r.left - foe.x) + 'px,' + (t.top + t.height / 2 - r.top - foe.y) + 'px) scale(.6)'; el.style.opacity = '.3'; }); });
    setTimeout(function () { el.remove(); flying--; }, 750);
  }
  function fadeLater(d, ms) { return setTimeout(function () { d.classList.add('out'); setTimeout(function () { d.remove(); }, 400); }, ms); }
  function feed(h, ms) {
    var f = $('feed'), d = D.createElement('div'); d.innerHTML = h; f.insertBefore(d, f.firstChild);
    while (f.children.length > 3) f.lastChild.remove();
    d.__to = fadeLater(d, ms || 2600); return d;
  }
  function effSpd() {
    var cap = KY.speedCap(st), m = st.spd == null ? 'oto' : st.spd;
    if (m === 'oto') return B ? KY.autoSpeed(st, B) : 1;
    return Math.min(+m || 1, cap);
  }
  var SPD = ['oto', 1, 2, 3];
  function nextSpd() { var i = SPD.indexOf(st.spd == null ? 'oto' : st.spd), cap = KY.speedCap(st); do { i = (i + 1) % SPD.length; } while (SPD[i] !== 'oto' && SPD[i] > cap); return SPD[i]; }
  /* meydan okumaları bitince sonuç */
  function modeEnd() {
    var m = B.mode, Bx = B;
    if (m === 'arena') { var ar = KY.arenaEnd(st, Bx); arResult(ar, Bx.opp); }
    else if (m === 'kule') { var k = KY.kuleEnd(st, Bx); resSheet(k.won ? 'Kat ' + k.floor + ' geçildi' : 'Kat ' + k.floor + ' geçilemedi', k.won ? prizeHtml({ akce: k.prize.akce, tug: k.prize.tug, items: k.items }) : '<p class="mut">Güçlen, sonra tekrar dene. Kule hakkı sınırsızdır.</p>', 'kule', k.won); }
    else if (m === 'zd') { var z = KY.zdEnd(st, Bx), zn = KY.ZINDAN.filter(function (x) { return x.k === z.zk; })[0].n; resSheet(z.won ? zn + ' temizlendi' : zn + ' geçilemedi', z.won ? prizeHtml({ akce: z.akce, items: z.items, cards: z.cards }) : '<p class="mut">Anahtar harcanmadı. Güçlenip tekrar dene.</p>', 'zd', z.won); }
    else if (m === 'yurt') { var yr = KY.yurtEnd(st, Bx), yh = KY.HBY[yr.hk]; resSheet(yr.won ? yh.u + ' temizlendi' : yh.u + ' geçilemedi', yr.won ? '<div class="prz">' + yr.books.map(function (x) { return '<span class="chip">' + ssvg('kitap', 20) + '<b>' + esc(yh.s[x.i]) + '</b></span>'; }).join('') + '<span class="chip"><i class="ic-akce"></i><b>+' + nf(yr.akce) + '</b></span>' + (yr.card ? '<span class="chip">' + hpic(yr.hk, 20) + '<b>+1 kart</b></span>' : '') + (yr.mat ? '<span class="chip">' + micon(yr.mat, 20) + '<b>' + KY.MBY[yr.mat].n + '</b></span>' : '') + '</div><p class="mut sm">Kitapları ' + esc(yh.n) + ' › Beceriler’de kullan.</p>' : '<p class="mut">Sefer harcanmadı. Güçlenip tekrar dene.</p>', 'yurt', yr.won); }
    else if (m === 'bol') { var bo = KY.bolEnd(st, Bx), bn = KY.BOLUM[Math.floor((bo.g - 1) / 10)] + ' · Aşama ' + ((bo.g - 1) % 10 + 1); resSheet(bo.won ? bn + ' geçildi' : bn + ' geçilemedi', bo.won ? prizeHtml({ akce: bo.akce, tug: bo.tug }) + '<div class="prz"><span class="chip">' + micon(bo.prize.mat, 20) + '<b>+' + (bo.prize.tas || 1) + ' ' + KY.MBY[bo.prize.mat].n + '</b></span>' + (bo.book ? '<span class="chip">' + ssvg('kitap', 20) + '<b>' + esc(KY.HBY[bo.book.k].s[bo.book.i]) + '</b></span>' : '') + (bo.card ? '<span class="chip">' + hpic(bo.card.k, 20) + '<b>' + (bo.card.isNew ? 'Yeni: ' : '+1 kart ') + esc(KY.HBY[bo.card.k].n) + '</b></span>' : '') + (bo.bk ? '<span class="chip">' + ssvg('kitap', 20) + '<b>Bey: ' + KY.BSKBY[bo.bk].n + '</b></span>' : '') + '</div>' : '<p class="mut">Güçlen, sonra tekrar dene. Hak sınırsız.</p>', 'bol', bo.won); }
    else if (m === 'hr') { var hq = KY.hrEnd(st, Bx); resSheet('Harami Baskını', '<div class="away"><div><b>' + hq.waves + '</b><small>dalga' + (hq.rec ? ' · yeni rekor' : '') + '</small></div><div><b>' + hq.kills + '</b><small>harami</small></div></div><div class="prz">' + rwChips(hq) + '</div>', 'hr', hq.waves > 0); }
    else if (m === 'eb') { var e = KY.ebEnd(st, Bx); resSheet(KY.ebBoss().n + ': ' + nf(e.dmg) + ' hasar', '<div class="away"><div><b>' + nf(e.dmg) + '</b><small>bu saldırı</small></div><div><b>' + nf(e.tot) + '</b><small>haftalık toplam</small></div></div>' + (e.got.length ? '<p class="gold c">' + e.got.length + ' ödül kademesi açıldı: +' + e.got.reduce(function (a, p) { return a + p.tug; }, 0) + ' tuğ, ' + e.got.reduce(function (a, p) { return a + p.epic; }, 0) + ' destansı eşya</p>' : ''), 'eb', true); }
    save(); startWave(); refresh();
  }
  function prizeHtml(p) {
    var h = '<div class="prz">';
    if (p.akce) h += '<span class="chip"><i class="ic-akce"></i><b>+' + nf(p.akce) + '</b></span>';
    if (p.tug) h += '<span class="chip"><img src="../assets/img/dekor_bayrak_kirmizi.webp" alt=""><b>+' + p.tug + '</b></span>';
    if (p.items) Object.keys(p.items).forEach(function (k) { h += '<span class="chip" data-it="' + k + '">' + isvg(k, 22) + '<b>' + KY.IBY[k].n + ' +' + p.items[k] + '</b></span>'; });
    if (p.cards) Object.keys(p.cards).forEach(function (k) { h += '<span class="chip">' + hpic(k, 24) + '<b>' + KY.HBY[k].n + ' +' + p.cards[k] + ' kart</b></span>'; });
    return h + '</div>';
  }
  function resSheet(t, body, tab, won) {
    if (won) buzz([15, 30, 15]);
    sheet('<h2>' + t + '</h2>' + body + '<div class="row2"><button type="button" class="big ghost" data-close>Akın’a dön</button><button type="button" class="big" data-mt="' + tab + '">Tekrar</button></div>');
  }
  /* EK-1: savaşta karşı tarafı ve yüzde farkı göster */
  function vsPill() {
    var el = $('vs'); if (!B) { el.hidden = true; return; } el.hidden = false;
    if (B.mode === 'eb') { setT(el, '<b>Hasar ' + nf(KY.ebDamage(B)) + '</b>'); el.className = 'mid'; return; }
    var v = KY.vs(B, false), p = v.pct;
    el.className = p >= 15 ? 'up' : p > -15 ? 'mid' : 'dn';
    setT(el, '<i>⚔</i><b>' + pctTxt(v.me, v.foe) + '</b><small>' + (p >= 15 ? 'sen güçlüsün' : p > -15 ? 'denk' : 'rakip güçlü') + '</small>');
  }
  function urow(u) {
    var p = KY.power({ hp: u.max > 1e100 ? u.base : u.max, atk: u.atk, def: u.def }), pic = u.k ? hpic(u.k, 40) : '<span class="pic foe" style="width:40px;height:40px"><img src="' + imgSrc(u.img) + '" alt=""></span>';
    var lv = u.k ? 'Sv ' + u.lv + (u.st ? ' · ' + u.st + '★' : '') : (u.big ? 'Büyük Boss' : u.boss ? 'Boss' : u.kervan ? 'Kervan' : 'Dalga ' + B.wave);
    return '<div class="vu' + (u.alive ? '' : ' dead') + '">' + pic + '<div><b>' + esc(u.n) + '</b><small>' + lv + '</small><small class="mut">Can ' + nf(u.max > 1e100 ? u.base : u.max) + ' · Saldırı ' + nf(u.atk) + ' · Savunma ' + nf(u.def) + '</small></div><em>' + nf(gp(p)) + '</em></div>';
  }
  function gp(x) { return Math.round(10 * Math.cbrt(Math.max(0, x || 0))); } // gösterilen güç: abartılı sayıları sıkıştırır (4.12)
  function pctTxt(a, b) { if (!b) return a ? '+∞' : '='; var p = Math.round((Math.cbrt(a / b) - 1) * 100); return (p >= 0 ? '+%' : '−%') + (Math.abs(p) >= 1000 ? nf(Math.abs(p)) : Math.abs(p)); }
  function vsSheet() {
    if (!B) return; var v = KY.vs(B, false), lv = KY.vs(B, true), me = B.u.filter(function (u) { return !u.side; }), fo = B.u.filter(function (u) { return u.side; });
    var title = B.mode === 'arena' ? esc(B.opp.n) : B.mode === 'kule' ? 'Kule Katı ' + B.floor : B.mode === 'zd' ? 'Zindan' : B.mode === 'eb' ? KY.ebBoss().n : (B.big ? 'Büyük Boss · ' : B.boss ? 'Boss · ' : '') + 'Dalga ' + B.wave;
    var h = '<h2>Güç karşılaştırması</h2><p class="mut">' + title + '</p><div class="vsbar"><div><small>Senin takım</small><b>' + nf(gp(v.me)) + '</b></div><div class="' + (v.pct >= 15 ? 'up' : v.pct > -15 ? 'mid' : 'dn') + '"><b>' + pctTxt(v.me, v.foe) + '</b><small>şimdi ' + pctTxt(lv.me, lv.foe) + '</small></div><div><small>Karşı taraf</small><b>' + nf(gp(v.foe)) + '</b></div></div>';
    h += '<div class="vcols"><div><h3 class="sub">Seninkiler</h3>' + me.map(urow).join('') + '</div><div><h3 class="sub">Karşı taraf</h3>' + fo.map(urow).join('') + '</div></div>';
    if (B.mode === 'arena') {
      var oi = B.opp.items || {};
      h += '<h3 class="sub">Eşyalar: sen / rakip</h3><div class="vit">' + KY.ITEMS.filter(function (it) { return st.maxWave >= it.u; }).map(function (it) {
        var a = st.items[it.k] ? st.items[it.k].lv : 0, b = oi[it.k] != null ? oi[it.k] : '?', d = typeof b === 'number' ? pctTxt(a, b) : '';
        return '<span>' + isvg(it.k, 24) + '<b>' + a + ' / ' + b + '</b><small class="' + (typeof b === 'number' && a >= b ? 'pos' : 'neg') + '">' + d + '</small></span>';
      }).join('') + '</div><p class="mut sm">Gölge boy, senin eşyalarının benzerini taşır (gerçek oyuncu değil).</p>';
    } else if (!B.mode) {
      h += '<h3 class="sub">Düşürebilecekleri</h3><div class="vit">' + KY.unlocked(st.maxWave).map(function (it) { var x = st.items[it.k]; return '<span data-it="' + it.k + '">' + isvg(it.k, 24) + '<b>Sv ' + (x ? x.lv : 0) + '</b><small>' + it.t + '</small></span>'; }).join('') + '</div><p class="mut sm">Canavar %' + Math.round(KY.P.drop * 100) + ' · Boss 3 eşya · Büyük Boss 5 eşya (yarısı destansı)</p>';
    }
    sheet(h + '<button type="button" class="big ghost" data-close>Kapat</button>');
  }
  var acc = 0, last = 0, hudT = 0;
  function frame(ts) {
    var dt = Math.min(.1, (ts - (last || ts)) / 1000); last = ts;
    if (B) {
      spdT -= dt; if (spdT <= 0) { spdT = .5; curSpd = effSpd(); }
      acc += dt * (B.mode ? Math.min(curSpd, 2) : curSpd);
      while (acc >= .05) {
        acc -= .05;
        if (B.done === 1 && B.mode === 'hr' && KY.hrNext(B)) { layout(B); txt(CW / 2, CH * .3, 'Dalga ' + (B.hw + 1), '#f2d58e', 22, 1.2); buzz(8); }
        if (B.done && B.mode) { gap += .05; if (gap > .9) { gap = 0; modeEnd(); } }
        else if (B.done) { gap += .05; if (gap > .9) { gap = 0; var won = B.done === 1, w0 = st.wave, r = KY.waveEnd(st, won); if (r.tug) feed('<span class="up"><img src="../assets/img/dekor_bayrak_kirmizi.webp" alt=""><b>+' + r.tug + ' tuğ</b></span>'); if (won && B.big) { toast('Büyük Boss yıkıldı: +' + r.tug + ' tuğ, 5 eşya!'); buzz([30, 50, 30]); } if (!won) toast(B.big ? 'Büyük Boss duvarı: ' + KY.P.bigTime + ' saniyede yıkılmadı. Eşya topla, seviye at, tekrar dene.' : B.boss && B.t >= B.lim ? 'Boss 30 saniyede yenilmedi. Güçlen, sonra İlerle’ye bas.' : 'Dalga ' + w0 + ' çok güçlü. Kahramanlarını güçlendir, sonra İlerle’ye bas.'); save(); startWave(); } }
        else { KY.step(B, .05); if (!B.mode) simT += .05; onEvents(); }
      }
    }
    draw(dt);
    hudT += dt; if (hudT > .25) { hudT = 0; renderTop(); if (view === 'akin') renderSquad(); }
    requestAnimationFrame(frame);
  }

  /* ---------- üst şerit, dalga ---------- */
  function setT(el, v) { if (el.__v !== v) { el.__v = v; el.innerHTML = v; } }
  function renderQuest() {
    var q = KY.quest(st), r = KY.rwVal(st, q.rw), dl = KY.dailies(st), dd = dl.filter(function (x) { return x.got; }).length, dc = dl.filter(function (x) { return x.done && !x.got; }).length;
    var el = $('quest'); el.classList.toggle('done', q.done);
    setT(el, '<button type="button" id="q-main"><span class="qi">' + TAMGA + '</span><span class="qt"><small>' + (q.done ? 'Görev tamam · ödülünü al' : 'Görev') + '</small><b>' + esc(q.n) + '</b>' + (q.done ? '' : '<u><i style="width:' + (q.v / q.need * 100).toFixed(0) + '%"></i></u>') + '</span><span class="qr">' + (r.tug ? '<img src="../assets/img/dekor_bayrak_kirmizi.webp" alt="">' + r.tug : '<i class="ic-akce"></i>' + nf(r.akce)) + '</span></button>' +
      '<button type="button" id="q-day"' + (dc ? ' class="on"' : '') + '><small>Günlük</small><b>' + dd + '/' + dl.length + '</b></button>');
    setT($('lootc').querySelector('b'), nf(SES.n));
  }
  var TAMGA = '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="#2d3550" stroke="#e8c66a" stroke-width="1.6"/><path d="M10 9l3 4M22 9l-3 4M16 8v16M11 24h10" stroke="#e8c66a" stroke-width="2.2" stroke-linecap="round"/></svg>';
  function renderTop() {
    renderQuest();
    setT($('r-akce').querySelector('b'), nf(st.akce)); setT($('r-tug').querySelector('b'), nf(st.tug)); setT($('r-guc').querySelector('b'), nf(gp(KY.teamPower(st))));
    var sec = B ? Math.max(0, Math.ceil(B.lim - B.t)) + ' sn' : '';
    if (B && B.mode) setT($('wave'), '<b>' + (B.mode === 'arena' ? 'Er Meydanı' : B.mode === 'kule' ? 'Kule · Kat ' + B.floor : B.mode === 'zd' ? 'Zindan' : B.mode === 'yurt' ? KY.HBY[B.hk].u : B.mode === 'bol' ? KY.BOLUM[Math.floor((B.g - 1) / 10)] + ' · ' + ((B.g - 1) % 10 + 1) : B.mode === 'hr' ? 'Harami Baskını' : 'Dünya Boss’u') + '</b><small>' + (B.mode === 'arena' ? esc(B.opp.n) + ' · ' : B.mode === 'hr' ? 'Dalga ' + (B.hw + 1) + ' · ' : '') + sec + '</small>');
    else { var nb = Math.ceil(st.wave / 30) * 30; setT($('wave'), '<b>' + (KY.isBig(st.wave) ? 'Büyük Boss · ' : KY.isBoss(st.wave) ? 'Boss · ' : '') + 'Dalga ' + st.wave + '</b><small>' + (B && B.boss && !B.done ? '⏳ ' + sec : 'Büyük Boss: ' + nb + ' · Rekor ' + Math.max(st.wave, st.maxWave - 1)) + '</small>'); }
    vsPill();
    setT($('b-auto'), st.auto ? '<i>▶</i>İlerliyor' : '<i>⟳</i>Burada kal');
    $('b-auto').classList.toggle('on', !!st.auto);
    var sm = st.spd == null ? 'oto' : st.spd; setT($('b-hiz'), sm === 'oto' ? '<small>Oto</small>' + curSpd + '×' : curSpd + '×'); $('b-hiz').classList.toggle('on', sm === 'oto');
    var star = Object.keys(st.heroes).some(function (k) { return KY.canStar(st, k) || (st.team.indexOf(k) >= 0 && skReady(k)); });
    badge('kah', star ? '★' : ''); var bkOk = KY.BSK.some(function (s) { return (st.bey.kit[s.k] || 0) >= KY.skNeed(st.bey.sk[s.k] || 0); }); badge('bey', bkOk ? '★' : beyNew ? String(Math.min(99, beyNew)) : rsIdle() ? '★' : ''); var bnp = D.querySelector('#nav [data-v="bey"] img'); if (bnp && bnp.__s !== st.bey.img) { bnp.__s = st.bey.img; bnp.src = imgSrc(st.bey.img); } badge('haz', hazDrops ? (hazDrops > 99 ? '99+' : String(hazDrops)) : ''); var er = KY.etkReady(st), cn = KY.claimable(st) + er.toy + er.km + er.av + er.ul; badge('etk', cn ? String(Math.min(99, cn)) : (KY.ebState(st).left > 0 || er.bs || er.kz || er.hr || er.ulIdle) ? '★' : ''); var ktIdle = !KY.ktState(st).q && Object.keys(KY.KTN).some(function (k) { return !KY.ktCan(st, k); }); badge('kur', st.tug >= 10 ? '10' : KY.kutGain(st) > 0 ? '☽' : ktIdle ? '★' : ''); var ar = st.ar; badge('mey', (ar && (ar.left > 0 || ar.claimed !== KY.dayNo())) || KY.ytState(st).left > 0 || KY.ZINDAN.some(function (z) { return KY.zdLeft(st, z.k) > 0; }) ? '★' : '');
  }
  function badge(v, t) { var e = D.querySelector('#nav [data-v="' + v + '"] em'); if (!e) return; e.hidden = !t; setT(e, t); }

  /* ---------- Akın altı: takım ve hızlı seviye ---------- */
  function hpic(k, s) { var h = KY.HBY[k], im = hArt(k), hu = hHue(k); return '<span class="pic p' + h.r + (HFULL[k] ? ' ky' : im.indexOf('npc_') === 0 ? ' full' : '') + '" style="width:' + s + 'px;height:' + s + 'px"><img src="' + imgSrc(im) + '" alt=""' + (hu ? ' style="filter:hue-rotate(' + hu + 'deg)"' : '') + '></span>'; }
  // kahraman kartında tam boy duruş
  function hfig(k) { var h = KY.HBY[k], hu = hHue(k); return '<span class="hfig r' + h.r + '"><img src="' + imgSrc(hArt(k)) + '" alt=""' + (hu ? ' style="filter:hue-rotate(' + hu + 'deg)"' : '') + '></span>'; }
  function stars(n) { var h = ''; for (var i = 0; i < 5; i++) h += '<i' + (i < n ? ' class="on"' : '') + '>★</i>'; return '<span class="stars">' + h + '</span>'; }
  // savaşta: ana beceri enerjisi (altın halka) ve bekleme becerisi (12 sn, turkuaz halka + kalan saniye)
  function sqCd(k) {
    if (!B) return ''; var u = null; for (var i = 0; i < B.u.length; i++) if (B.u[i].side === 0 && B.u[i].k === k && !B.u[i].bey) { u = B.u[i]; break; }
    if (!u) return ''; var h = KY.HBY[k], e = Math.min(100, u.en || 0), c = Math.max(0, u.c2t || 0), cp = Math.round(Math.min(1, 1 - c / 12) * 100), dead = !u.alive ? ' dd' : '';
    return '<i class="cd cu' + (e >= 100 ? ' full' : '') + dead + '" style="--p:' + Math.round(e) + '%">' + '<img src="' + skSrc(h.sk.t) + '" alt=""></i>' +
      '<i class="cd cw' + dead + '" style="--p:' + cp + '%">' + '<img src="' + skSrc(KY.SKROLE[h.ro].bt) + '" alt="">' + (c > 0.05 && u.alive ? '<b>' + Math.ceil(c) + '</b>' : '') + '</i>';
  }
  function renderSquad() {
    var h = st.team.map(function (k) {
      var o = st.heroes[k], c = KY.lvCost(o.lv), ok = st.akce >= c;
      return '<button type="button" class="sq' + (ok ? ' ok' : '') + '" data-lv="' + k + '"><span class="sqp">' + hpic(k, 50) + sqCd(k) + '</span><b>Sv ' + o.lv + '</b><span class="cost"><i class="ic-akce"></i>' + nf(c) + '</span></button>';
    }).join('');
    if (st.team.length < 5 && Object.keys(st.heroes).length > st.team.length) h += '<button type="button" class="sq add" data-go="kah"><span class="plus">+</span><b>Takıma al</b></button>';
    setT($('squad'), h);
  }
  // basılı tutunca art arda seviye
  var holdT = null;
  function holdStart(k) { if (passive) return; var n = 0; function go() { if (KY.levelUp(st, k)) { n++; buzz(4); renderSquad(); renderTop(); holdT = setTimeout(go, n < 3 ? 260 : 90); } else holdT = null; } go(); }
  function holdEnd() { if (holdT) { clearTimeout(holdT); holdT = null; } save(); }

  /* ---------- Kahramanlar ---------- */
  function renderKah() {
    var RO = { d: 0, s: 1, n: 2, y: 3 }, own = KY.HEROES.filter(function (h) { return st.heroes[h.k]; }), loc = KY.HEROES.filter(function (h) { return !st.heroes[h.k]; });
    own.sort(function (a, b) { var ta = st.team.indexOf(a.k) >= 0, tb = st.team.indexOf(b.k) >= 0; if (ta !== tb) return ta ? -1 : 1; return KY.power(KY.heroStats(st, b.k)) - KY.power(KY.heroStats(st, a.k)); });
    loc.sort(function (a, b) { return RO[a.r] - RO[b.r]; });
    var card = function (h) {
      var o = st.heroes[h.k], R = KY.RAR[h.r];
      if (!o) { var pc = (st.parca && st.parca[h.k]) || 0; return '<button type="button" class="hc lk r' + h.r + '" data-h="' + h.k + '">' + hpic(h.k, 72) + '<b>' + esc(h.n) + '</b><small class="rr">' + R.n + '</small><small>' + (pc ? 'Kart ' + pc + '/' + R.need : 'Kurultayda') + '</small></button>'; }
      var inT = st.team.indexOf(h.k) >= 0;
      return '<button type="button" class="hc r' + h.r + (inT ? ' tm' : '') + '" data-h="' + h.k + '">' + hpic(h.k, 72) + stars(o.st) + '<b>' + esc(h.n) + '</b><small class="rr">' + R.n + '</small><small>' + KY.ROLE[h.ro].n + ' · Sv ' + o.lv + '</small>' + (KY.canStar(st, h.k) || skReady(h.k) ? '<em class="dot">★</em>' : '') + (inT ? '<em class="tmk">Takım</em>' : '') + '</button>';
    };
    setT($('v-kah'), '<div class="vh"><h2>Kahramanlar</h2><span>Takım ' + st.team.length + '/5 · Güç ' + nf(gp(KY.teamPower(st))) + ' · ' + own.length + '/' + KY.HEROES.length + ' kahraman</span></div><div class="hgrid">' + own.map(card).join('') + loc.map(card).join('') + '</div>');
  }
  function pctS(v) { return '%' + nf(Math.round(v * 100)); }
  function skReady(k) { if (!st.heroes[k]) return false; var x = KY.hsOf(st, k); for (var i = 0; i < 5; i++) if (x.b[i] > 0 && st.akce >= KY.skCost(st, k, i)) return true; return false; }
  function skText(h, i, l, stars) {
    var v = KY.skVal(h, i, l, stars), R = KY.SKROLE[h.ro];
    if (i === 0) { var t = h.sk.t; return t === 'aoe' ? 'Tüm düşmanlara saldırının ' + pctS(v) + '’i' : t === 'big' ? 'En zayıf düşmana saldırının ' + pctS(v) + '’i' : t === 'heal' ? 'Takıma saldırının ' + pctS(v) + '’i kadar şifa' : t === 'shield' ? 'Takıma saldırının ' + pctS(v) + '’i kadar kalkan' : '6 sn takım saldırısı +' + pctS(v); }
    if (i === 1) return 'Normal vuruş: saldırının ' + pctS(v) + '’i';
    if (i === 2) return R.y + ' +' + pctS(v);
    if (i === 3) { var c = pctS(KY.procCh(l)); return c + ' şansla ' + (h.ro === 'on' ? 'canının ' + pctS(v) + '’i kadar kalkan' : h.ro === 'ak' ? 'saldırının ' + pctS(v) + '’i ikinci vuruş' : h.ro === 'ok' ? '2. hedefe saldırının ' + pctS(v) + '’i' : 'takıma saldırının ' + pctS(v * .5) + '’i şifa'); }
    return '12 sn’de bir: ' + R.b + ' · saldırının ' + pctS(v) + '’i';
  }
  var SKN = ['Ana beceri', 'Vuruş', 'Yetenek', 'Tetik', 'Bekleme'];
  function heroSheet(k) {
    var h = KY.HBY[k], o = st.heroes[k], R = KY.ROLE[h.ro], RA = KY.RAR[h.r];
    var head = '<div class="hd">' + hfig(k) + '<div><h2>' + esc(h.n) + '</h2><p class="mut"><b class="rr r' + h.r + '">' + RA.n + '</b> · ' + R.n + '</p>' + (o ? stars(o.st) : '') + '<p>' + esc(h.d) + '</p></div></div>';
    if (!o) { var pc = (st.parca && st.parca[k]) || 0; sheet(head + '<p class="mut">Kurultayda çağrılarak ya da canavarlardan düşen kartları toplayarak katılır: <b>' + pc + '/' + RA.need + ' kart</b>. ' + RA.n + ' kartları rekor ' + KY.RGATE[h.r] + '. dalgadan sonra düşer.</p><p class="sm">Kut eşiği: her 25 seviyede ×' + String(RA.mile).replace('.', ',') + ' · Yurdu: ' + esc(h.u) + '</p><button type="button" class="big" data-go="kur">Kurultaya git</button>'); return; }
    var s = KY.heroStats(st, k), c = KY.lvCost(o.lv), need = KY.STAR_NEED[o.st], inT = st.team.indexOf(k) >= 0, x = KY.hsOf(st, k);
    var sk = h.s.map(function (n, i) {
      var l = x.l[i], b = x.b[i], cost = KY.skCost(st, k, i), ok = b > 0 && st.akce >= cost;
      return '<div class="hsk"><span class="skw">' + skIcon(h, i, 26) + '<small class="cdt">' + (i === 0 ? '⚡ ' : i === 4 ? '⧗ ' : '') + skCd(h, i, l) + '</small></span><div><b>' + esc(n) + ' <i>Sv ' + l + '</i> <small class="kn">' + SKN[i] + '</small></b><small>' + skText(h, i, l, o.st) + '</small></div>' +
        '<button type="button" class="kb" data-sku="' + k + ':' + i + '"' + (ok ? '' : ' disabled') + '><span>+1 ' + ssvg('kitap', 12) + b + '</span><small><i class="ic-akce"></i>' + nf(cost) + '</small></button></div>';
    }).join('');
    var hd2 = '<div class="hd hd2">' + hfig(k) + '<div><h2>' + esc(h.n) + '</h2><p class="mut sm"><b class="rr r' + h.r + '">' + RA.n + '</b> · ' + R.n + ' · Sv ' + o.lv + '</p>' + stars(o.st) + '</div></div>';
    sheet(hd2 +
      '<div class="stats"><span><small>Can</small><b>' + nf(s.hp) + '</b></span><span><small>Saldırı</small><b>' + nf(s.atk) + '</b></span><span><small>Savunma</small><b>' + nf(s.def) + '</b></span><span><small>Güç</small><b>' + nf(gp(KY.power(s))) + '</b></span></div>' +
      '<div class="row3"><button type="button" class="big sm2" data-hl="' + k + '"' + (st.akce >= c ? '' : ' disabled') + '>Seviye<br><i class="ic-akce"></i>' + nf(c) + '</button>' +
      '<button type="button" class="big alt sm2" data-hs="' + k + '"' + (KY.canStar(st, k) ? '' : ' disabled') + '>' + (o.st >= 5 ? 'En yüksek' : '★ Yıldız<br>' + o.kart + '/' + need) + '</button>' +
      '<button type="button" class="big sm2 ' + (inT ? 'ghost' : 'alt') + '" data-ht="' + k + '"' + (!inT && st.team.length >= 5 ? ' disabled' : '') + '>' + (inT ? 'Takımdan<br>çıkar' : (st.team.length >= 5 ? 'Takım<br>dolu' : 'Takıma<br>al')) + '</button></div>' +
      '<div class="hsks">' + sk + '</div><p class="mut sm c">Kut eşiği ×' + String(RA.mile).replace('.', ',') + ' (Sv ' + (Math.floor(o.lv / 25) + 1) * 25 + ') · kitap: Yurt › ' + esc(h.u) + '</p>', k);
  }



  /* ---------- Hazine ---------- */
  function renderHaz() {
    var b = KY.bonus(st);
    var rows = KY.ITEMS.map(function (it) {
      var x = st.items[it.k] || { lv: 0, pt: 0 }, open = st.maxWave >= it.u, need = KY.itemNeed(x.lv);
      if (!open) return '<div class="it lk"><span class="ii">' + isvg(it.k, 36) + '</span><div><b>' + it.n + '</b><small>Dalga ' + it.u + '’te açılır</small></div></div>';
      var val = it.s === 'crit' ? '+%' + (Math.min(.5, x.lv * it.v) * 100).toFixed(1) : '+%' + Math.round(x.lv * it.v * 100);
      return '<div class="it" data-it="' + it.k + '"><span class="ii">' + isvg(it.k, 36) + '</span><div><b>' + it.n + ' <em>Sv ' + x.lv + '</em></b><small>' + it.t + ' <span class="gold">' + val + '</span></small><u><i style="width:' + Math.min(100, x.pt / need * 100).toFixed(0) + '%"></i></u><small class="mut">' + x.pt + '/' + need + ' yığın</small></div></div>';
    }).join('');
    setT($('v-haz'), '<div class="vh"><h2>Hazine</h2><span>Aynı eşyalar birleşir, seviye atlar.</span></div><p class="qual"><span class="q0">Sıradan 1</span><span class="q1">Nadir 4</span><span class="q2">Destansı 15</span> yığın</p><h3 class="sub">Takımlar</h3>' + setsHtml() + '<h3 class="sub">Eşyalar</h3><div class="items">' + rows + '</div>' + rates());
  }

  function setsHtml() {
    return '<div class="sets">' + KY.SETS.map(function (S) {
      var L = KY.setLv(st, S), mn = KY.setMin(st, S), nx = (L + 1) * 5;
      return '<div class="set' + (L ? ' on' : '') + '"><div class="sh"><b>' + S.n + '</b><em>' + (L ? 'Sv ' + L : 'kapalı') + '</em></div><div class="si">' + S.it.map(function (k) { var x = st.items[k], lv = x ? x.lv : 0; return '<span class="' + (lv >= nx ? 'ok' : '') + '">' + isvg(k, 26) + '<small>' + lv + '/' + nx + '</small></span>'; }).join('') + '</div><small>' + S.t + '' + (L ? ' · şimdi ×' + L : '') + '</small></div>';
    }).join('') + '</div><p class="mut sm">Her eşya Sv 5 olunca takım açılır.</p>';
  }
  function itemSheet(k) {
    var it = KY.IBY[k], x = st.items[k] || { lv: 0, pt: 0 }, need = KY.itemNeed(x.lv), sets = KY.SETS.filter(function (S) { return S.it.indexOf(k) >= 0; });
    var cur = it.s === 'crit' ? (Math.min(.5, x.lv * it.v) * 100).toFixed(1) : Math.round(x.lv * it.v * 100), per = it.s === 'crit' ? (it.v * 100).toFixed(1) : Math.round(it.v * 100);
    sheet('<div class="hd"><span class="ii big">' + isvg(k, 72) + '</span><div><h2>' + it.n + '</h2><p class="gold">Sv ' + x.lv + ' · ' + it.t + ' +%' + cur + '</p><p class="mut">Her seviye +%' + per + ', sınırı yok.</p></div></div>' +
      '<div class="it"><div><b>Sıradaki seviye</b><u><i style="width:' + Math.min(100, x.pt / need * 100).toFixed(0) + '%"></i></u><small class="mut">' + x.pt + '/' + need + ' yığın · Sıradan 1, Nadir 4, Destansı 15 yığın sayar</small></div></div>' +
      '<p><b>Nereden düşer:</b> Dalga ' + it.u + '’ten sonra bütün canavarlardan (%' + Math.round(KY.P.drop * 100) + ' şans), boss’tan 3 eşya, Altın Kervan’dan kesin nadir ya da destansı.</p>' +
      (sets.length ? '<p><b>Takımı:</b> ' + sets.map(function (S) { return S.n; }).join(', ') + '</p>' : '') +
      (function () { var L = SES.log.filter(function (d) { return d.k === k; }).slice(0, 8); return L.length ? '<h3 class="sub">Bu oturumda düşenler</h3><div class="prz">' + L.map(function (d) { return '<span class="chip"><b class="q' + d.q + 't">' + QN[d.q] + ' +' + d.p + '</b><small class="mut">' + esc(d.src || '') + '</small></span>'; }).join('') + '</div>' : ''; })() +
      '<button type="button" class="big ghost" data-close>Kapat</button>');
  }
  function rates() {
    var pc = function (v) { return '%' + String(Math.round(v * 1000) / 10).replace('.', ','); };
    var tr = Object.keys(KY.DROP).map(function (k) { var d = KY.DROP[k]; return '<tr><td>' + d.n + '</td><td>' + pc(k === 'foe' ? KY.P.drop : k === 'kervan' ? KY.P.dKv : k === 'boss' ? KY.P.dBoss : KY.P.dBig) + '</td>' + d.q.map(function (q, i) { return '<td class="q' + i + '">' + pc(q) + '</td>'; }).join('') + '</tr>'; }).join('');
    return '<h3 class="sub">Düşme oranları</h3><div class="scroll"><table class="rt"><tr><th></th><th>Eşya düşer</th><th>Sıradan</th><th>Nadir</th><th>Destansı</th></tr>' + tr + '</table></div>' +
      '<p class="mut sm">Kervan %' + Math.round(KY.P.kervan * 100) + ' şansla gelir, 10 kat akçe · Boss 12 kat akçe, 30 sn</p>';
  }

  /* ---------- Er Meydanı ---------- */
  function renderMey() {
    arTick(); KY.ebState(st);
    var tabs = '<div class="tabs">' + [['ar', 'Er Meydanı'], ['yurt', 'Yurt'], ['kule', 'Kule'], ['zd', 'Zindan']].map(function (x) { return '<button type="button" data-mtab="' + x[0] + '"' + (meyTab === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>';
    if (meyTab === 'yurt') return setT($('v-mey'), tabs + yurtHtml());
    if (meyTab === 'kule') return setT($('v-mey'), tabs + kuleHtml());
    if (meyTab === 'zd') return setT($('v-mey'), tabs + zdHtml());
    renderAr(tabs);
  }
  var THN = { kis: 'Karlı yayla', bozkir: 'Bozkır', orman: 'Orman', dag: 'Dağ' };
  function yurtHtml() {
    var y = KY.ytState(st), w = KY.yurtWave(st), own = KY.HEROES.filter(function (h) { return st.heroes[h.k]; });
    own.sort(function (a, b) { var ta = st.team.indexOf(a.k) >= 0, tb = st.team.indexOf(b.k) >= 0; return ta !== tb ? (ta ? -1 : 1) : 0; });
    return '<div class="vh"><h2>Yurtlar</h2><span>10 canavar · 3 kitap · Dalga ' + w + ' gücü</span></div>' +
      '<p class="gold c">Bugün kalan: ' + y.left + '/' + KY.YURT_DAILY + '</p><div class="yl">' + own.map(function (h) {
        var inT = st.team.indexOf(h.k) >= 0;
        return '<div class="zd">' + hpic(h.k, 50) + '<div><b>' + esc(h.u) + '</b><small>' + esc(h.n) + ' · ' + THN[{ on: 'kis', ak: 'bozkir', ok: 'orman', kam: 'dag' }[h.ro]] + (inT ? ' · <span class="gold">bereket</span>' : '') + '</small></div><button type="button" class="big" data-yurt="' + h.k + '"' + (y.left > 0 ? '' : ' disabled') + '>Gir</button></div>';
      }).join('') + '</div>';
  }
  function kuleHtml() {
    var f = (st.kule && st.kule.f) || 1, p = KY.kulePrize(st, f), rows = '';
    for (var i = f + 3; i >= Math.max(1, f - 2); i--) { var pp = KY.kulePrize(st, i); rows += '<div class="kf' + (i < f ? ' done' : i === f ? ' cur' : '') + '"><b>Kat ' + i + '</b><small>Dalga ' + KY.kuleWave(i) + ' gücü</small><em>' + (i < f ? '✓' : '<i class="ic-akce"></i>' + nf(pp.akce) + (pp.tug ? ' · ' + pp.tug + ' tuğ' : '') + (pp.epic ? ' · ' + pp.epic + ' destansı' : '')) + '</em></div>'; }
    return '<div class="vh"><h2>Demir Dağ Kulesi</h2><span>Sınırsız hak · 10. katlarda destansı</span></div><div class="kule">' + rows + '</div>' +
      '<button type="button" class="big" data-kule>Kat ' + f + '’e saldır</button><p class="mut sm c">Rekorun: Kat ' + (f - 1) + '</p>';
  }
  function zdHtml() {
    var w = KY.zdWave(st);
    return '<div class="vh"><h2>Zindanlar</h2><span>Günde ' + KY.ZD_KEYS + ' anahtar · Dalga ' + w + ' gücü</span></div>' +
      KY.ZINDAN.map(function (z) {
        var l = KY.zdLeft(st, z.k);
        return '<div class="zd"><span class="pic foe" style="width:54px;height:54px"><img src="' + imgSrc(z.img) + '" alt=""></span><div><b>' + z.n + '</b><small>' + z.d + '</small>' + (z.k === 'esya' ? '<select id="zset">' + KY.SETS.map(function (S) { return '<option value="' + S.k + '">' + S.n + '</option>'; }).join('') + '</select>' : '') + '</div><button type="button" class="big" data-zd="' + z.k + '"' + (l > 0 ? '' : ' disabled') + '>' + l + '/' + KY.ZD_KEYS + '</button></div>';
      }).join('');
  }
  function ebHtml() {
    var e = KY.ebState(st), bs = KY.ebBoss(), nx = KY.EB_TIERS[e.got], d = 7 - (KY.dayNo() % 7);
    return '<div class="vh"><h2>Haftalık Etkinlik</h2><span>30 sn vur · toplam hasar ödül açar</span></div>' +
      '<div class="ebx"><span class="pic foe" style="width:84px;height:84px"><img src="' + imgSrc(bs.img) + '" alt=""></span><div><b>' + bs.n + '</b><small>Bitişe ' + d + ' gün</small><small>En iyi vuruş: ' + nf(e.best) + '</small></div></div>' +
      '<div class="ebt"><u><i style="width:' + (nx ? Math.min(100, e.tot / (e.base * nx) * 100) : 100).toFixed(0) + '%"></i></u><small>Toplam ' + nf(e.tot) + (nx ? ' / ' + nf(e.base * nx) + ' · sıradaki: +' + KY.ebPrize(e.got).tug + ' tuğ, ' + KY.ebPrize(e.got).epic + ' destansı' : ' · bütün kademeler açıldı') + '</small><small class="mut">Kademe ' + e.got + '/' + KY.EB_TIERS.length + '</small></div>' +
      '<button type="button" class="big" data-eb' + (e.left > 0 ? '' : ' disabled') + '>Saldır · ' + e.left + '/' + KY.EB_DAILY + '</button>';
  }
  function renderAr(tabs) {
    var ar = st.ar, ti = KY.tierOf(ar.pts), nx = KY.TIERS[ti + 1], d = KY.dayNo(), dr = KY.arDaily(st, ti), sd = AR_LEFT_DAYS();
    var opp = ar.opp.map(function (o, i) {
      return '<div class="op"><div class="opt"><b>' + esc(o.n) + '</b><small>' + pt(o.pts) + ' puan · Güç ' + nf(gp(o.pow)) + '</small></div><div class="opp">' + o.heroes.map(function (x) { return hpic(x.k, 34); }).join('') + '</div>' +
        '<button type="button" class="big' + (o.pow > KY.teamPower(st) * 1.05 ? ' ghost' : '') + '" data-ar="' + i + '"' + (ar.left > 0 ? '' : ' disabled') + '>Savaş</button></div>';
    }).join('');
    setT($('v-mey'), tabs + '<div class="vh"><h2>Er Meydanı</h2><span>Rakipler gölge boylardır.</span></div>' +
      '<div class="rank"><div><small>Sıran</small><b>' + KY.TIERS[ti].n + '</b><small>' + pt(ar.pts) + ' puan' + (nx ? ' · ' + nx.n + ': ' + pt(nx.p) : '') + '</small></div><div><small>Bugünkü hak</small><b>' + ar.left + '/' + KY.AR_DAILY + '</b><small>günlük</small></div></div>' +
      '<button type="button" class="big alt" data-arc' + (ar.claimed === d ? ' disabled' : '') + '>' + (ar.claimed === d ? 'Günlük ödül alındı' : 'Günlük ödül · +' + dr.tug + ' tuğ · <i class="ic-akce"></i>' + nf(dr.akce)) + '</button>' +
      '<div class="ops">' + opp + '</div><button type="button" class="big ghost" data-arr>Rakipleri yenile</button>' +
      '<p class="mut sm c">Sezon sonuna ' + sd + ' gün · ödül ' + KY.arSeasonPrize(0).tug + '–' + KY.arSeasonPrize(KY.TIERS.length - 1).tug + ' tuğ · ' + ar.w + 'G ' + ar.l + 'M</p>');
  }
  function startMode(nb) { if (!nb) return; buzz([10, 30, 10]); save(); closeSheet(); B = nb; gap = 0; spdT = 0; layout(B); go('akin'); }
  function AR_LEFT_DAYS() { var d = KY.dayNo(); return KY.AR_SEASON - (d % KY.AR_SEASON); }
  function arResult(r, o) {
    sheet('<h2>' + (r.won ? 'Zafer' : 'Yenilgi') + '</h2><p class="mut">' + esc(o.n) + '</p><div class="away"><div><b>' + (r.dl >= 0 ? '+' : '') + r.dl + '</b><small>puan</small></div><div><b>' + KY.TIERS[r.tier].n + '</b><small>' + pt(r.pts) + ' puan</small></div></div>' +
      '<div class="row2"><button type="button" class="big ghost" data-close>Akın’a dön</button><button type="button" class="big" data-go="mey">Meydana dön</button></div>');
  }

  /* ---------- Kurultay ---------- */
  var lastSum = null;
  var MATC = { tuy: ['#e8e2d0', '#8a7a5a'], pos: ['#9c8a76', '#4a3b2e'], tas: ['#7fd7e8', '#2b5d74'] };
  function micon(k, s) { var c = MATC[k], g = k === 'tuy' ? '<path d="M22 4C12 6 7 14 8 25l2 2c2-9 6-15 12-19-5 5-8 10-9 17 8-2 12-11 9-21z" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="1.4"/>' :
      k === 'pos' ? '<path d="M6 9l5-4 5 3 5-3 5 4-2 6 2 8-5 5h-10l-5-5 2-8z" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="1.5"/>' :
      '<path d="M16 3l9 7-3 13-6 6-6-6-3-13z" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="1.5"/><path d="M16 3v26M7 10h18" stroke="' + c[1] + '" stroke-width="1" opacity=".6"/>';
    return '<svg class="mic" viewBox="0 0 32 32" width="' + (s || 18) + '" height="' + (s || 18) + '" aria-hidden="true">' + g + '</svg>'; }
  function fmtT(sec) { sec = Math.max(0, Math.ceil(sec)); var h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60), x = sec % 60; return h ? h + 's ' + m + 'dk' : m ? m + 'dk ' + x + 'sn' : x + 'sn'; }
  function fmtD(sec) { var h = Math.floor(sec / 3600), m = Math.round(sec % 3600 / 60); return h ? h + ' sa' + (m ? ' ' + m + ' dk' : '') : m + ' dk'; }
  function pctV(v) { return String(Math.round(v * 1000) / 10).replace('.', ','); }
  function ktHtml() {
    var m = KY.matState(st), t = KY.ktState(st), q = t.q, now = Date.now();
    var h = '<div class="vh"><h2>Kut Ağacı</h2><span>Araştırma: süre + akçe + malzeme · kalıcı güç</span></div>' +
      '<div class="mats">' + KY.MAT.map(function (x) { return '<span>' + micon(x.k, 26) + '<b>' + nf(m[x.k]) + '</b><small>' + x.n + '</small></span>'; }).join('') + '</div>';
    if (q) { var n = KY.KTN[q.k]; h += '<div class="ktq"><div><small>Araştırılıyor</small><b>' + n.n + ' → Sv ' + (KY.ktLv(st, q.k) + 1) + '</b><u><i data-kbar="' + q.end + '" data-kdur="' + (q.end - (q.st || now)) + '"></i></u><small class="gold" data-kend="' + q.end + '">' + fmtT((q.end - now) / 1000) + '</small></div><button type="button" class="big ghost sm2" data-ktx>İptal<br><small>tam iade</small></button></div>'; }
    else h += '<p class="mut sm c">Şu an araştırma yok.</p>';
    KY.KT.forEach(function (br) {
      h += '<h3 class="sub">' + br.n + '</h3><div class="ktb">';
      br.nd.forEach(function (n) {
        var l = KY.ktLv(st, n.k), c = KY.ktCost(st, n.k), why = KY.ktCan(st, n.k), mx = l >= KY.P.ktMax, lock = why === 'kilit', run = q && q.k === n.k;
        var cost = mx ? '' : '<span class="ktc' + (st.akce < c.akce ? ' no' : '') + '"><i class="ic-akce"></i>' + nf(c.akce) + '</span>' +
          ['tuy', 'pos', 'tas'].filter(function (k) { return c[k]; }).map(function (k) { return '<span class="ktc' + (m[k] < c[k] ? ' no' : '') + '">' + micon(k, 14) + c[k] + '</span>'; }).join('') + '<span class="ktc">⧗ ' + fmtT(c.secs) + '</span>';
        h += '<div class="ktn' + (lock ? ' lk' : '') + (run ? ' run' : '') + '"><div><b>' + n.n + ' <i>Sv ' + l + '/' + KY.P.ktMax + '</i></b><small>' + n.t + ' +%' + pctV(n.v) + ' / sv' + (l ? ' · şimdi +%' + pctV(n.v * l) : '') + '</small>' +
          (lock ? '<small class="mut">' + KY.KTN[n.prev].n + ' Sv 3 gerekir</small>' : '<div class="ktcs">' + cost + '</div>') + '</div>' +
          '<button type="button" class="big sm2' + (why ? ' ghost' : '') + '" data-kt="' + n.k + '"' + (why ? ' disabled' : '') + '>' + (mx ? 'Tamam' : run ? 'Sürüyor' : 'Araştır') + '</button></div>';
      });
      h += '</div>';
    });
    return h + '<p class="mut sm c">Malzeme: canavar, boss, kervan ve yurtlardan düşer.</p>';
  }
  function bolHtml() {
    var b = KY.bolState(st), N = KY.BOLUM.length, cur = Math.min(N - 1, Math.floor((b.g - 1) / 10)), all = b.g > N * 10, h = '<div class="vh"><h2>Destan Bölümleri</h2><span>Her aşama bir kez ödül · 5. aşama tuğ + kitap · 10. aşama sandık</span></div>';
    KY.BOLUM.forEach(function (n, c) {
      var done = b.g > (c + 1) * 10, open = c === cur && !all, lock = c > cur;
      if (!open) { h += '<div class="bol' + (done ? ' ok' : ' lk') + '"><b>' + (c + 1) + '. ' + n + '</b><small>' + (done ? '✓ tamam' : 'Dalga ' + KY.bolWave(c * 10 + 1) + ' gücü') + '</small></div>'; return; }
      var s = (b.g - 1) % 10 + 1, p = KY.bolPrize(st, b.g), dots = '';
      for (var i = 1; i <= 10; i++) dots += '<i class="' + (i < s ? 'ok' : i === s ? 'cur' : '') + (i === 5 || i === 10 ? ' mk' : '') + '">' + (i === 10 ? '★' : i) + '</i>';
      h += '<div class="bol on"><b>' + (c + 1) + '. ' + n + '</b><small>Aşama ' + s + '/10 · Dalga ' + KY.bolWave(b.g) + ' gücü</small><div class="bdots">' + dots + '</div>' +
        '<div class="prz">' + '<span class="chip"><i class="ic-akce"></i><b>+' + nf(p.akce) + '</b></span><span class="chip">' + micon(p.mat, 18) + '<b>+' + (p.tas || 1) + '</b></span>' +
        (p.tug ? '<span class="chip"><img src="../assets/img/dekor_bayrak_kirmizi.webp" alt=""><b>+' + p.tug + '</b></span>' : '') + (p.book ? '<span class="chip">' + ssvg('kitap', 18) + '<b>kitap</b></span>' : '') + (p.card ? '<span class="chip">★<b>kart</b></span>' : '') + (p.bk ? '<span class="chip">' + ssvg('kitap', 18) + '<b>Bey kitabı</b></span>' : '') + '</div>' +
        '<button type="button" class="big" data-bol>Aşama ' + s + '’e saldır</button></div>';
    });
    return h + (all ? '<p class="gold c">Bütün destan bölümleri tamam!</p>' : '');
  }
  /* ---------- Simgeler (6.12): beceri, etkinlik ve kurgan eserleri; elle çizilmiş SVG, metal madalyon içinde gösterilir ---------- */
  var SKI = {
    aoe: '<path d="M8 3v17M16 3v19M24 3v17" stroke="#e8c66a" stroke-width="2"/><path d="M4.5 18 8 25l3.5-7zM12.5 20 16 27l3.5-7zM20.5 18 24 25l3.5-7z" fill="#e8c66a"/><path d="M6 4l2 3 2-3M14 4l2 3 2-3M22 4l2 3 2-3" stroke="#d9dbe8" stroke-width="1.3" fill="none"/>',
    big: '<path d="M6 26 22 10" stroke="#eef1f8" stroke-width="3.4" stroke-linecap="round"/><path d="M21 11l5-6 1 1-1 1 1 1-5 5z" fill="#eef1f8"/><path d="M4.5 21.5l6 6" stroke="#e8c66a" stroke-width="2.8" stroke-linecap="round"/><path d="M24 21l4 1M20 26l1 4M27 15l3-1" stroke="#e0913a" stroke-width="2" stroke-linecap="round"/>',
    heal: '<path d="M16 3c5 7 9 11 9 16.5a9 9 0 0 1-18 0C7 14 11 10 16 3z" fill="#3fb8af"/><path d="M16 14v9M11.5 18.5h9" stroke="#f3fffd" stroke-width="2.4" stroke-linecap="round"/>',
    shield: '<circle cx="16" cy="16" r="12" fill="#56607a" stroke="#e8c66a" stroke-width="2"/><path d="M16 5v7M16 20v7M5 16h7M20 16h7" stroke="#c9cbe0" stroke-width="1.3"/><circle cx="16" cy="16" r="4.2" fill="#e8c66a"/><circle cx="15" cy="15" r="1.4" fill="#fff6d2"/>',
    buff: '<path d="M8 3v26" stroke="#c9cbe0" stroke-width="2.2" stroke-linecap="round"/><path d="M9 5h17l-4 5.5 4 5.5H9z" fill="#b23a2e"/><circle cx="15" cy="10.5" r="3.4" fill="#e8c66a"/><circle cx="16.4" cy="9.8" r="2.7" fill="#b23a2e"/>',
    w_on: '<path d="M7 27 17 15" stroke="#b0793a" stroke-width="3.2" stroke-linecap="round"/><circle cx="21" cy="11" r="6" fill="#8d93a8"/><path d="M21 2.5v3M21 16.5v3M12.5 11h3M26.5 11h3M15 5l2 2M25 15l2 2M27 5l-2 2M15 17l2-2" stroke="#d9dbe8" stroke-width="2" stroke-linecap="round"/>',
    w_ak: '<path d="M7 25C13 20 20 12 26 3c0 9-6 17-15 23z" fill="#eef1f8"/><path d="M8 24 25 5" stroke="#9aa0b8" stroke-width=".8"/><path d="M4.5 21.5l6 6" stroke="#e8c66a" stroke-width="3" stroke-linecap="round"/><path d="M3 29l3-3" stroke="#b0793a" stroke-width="3" stroke-linecap="round"/>',
    w_ok: '<path d="M10 3c10 5 10 21 0 26" stroke="#b0793a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M10 3v26" stroke="#eef1f8" stroke-width="1"/><path d="M5 16h21M22 12l5 4-5 4" stroke="#e8c66a" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    w_kam: '<path d="M9 29 20 11" stroke="#b0793a" stroke-width="3" stroke-linecap="round"/><circle cx="22" cy="7.5" r="5" fill="#3fb8af"/><circle cx="20.5" cy="6" r="1.6" fill="#d8f5f1"/><path d="M16 9c-3-1-5 1-7 0M24 13c0 3 2 4 2 7" stroke="#e8c66a" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    y_on: '<path d="M16 27C6 20 4 13 8 9c3-3 6-2 8 1 2-3 5-4 8-1 4 4 2 11-8 18z" fill="#c25a4a"/><path d="M10.5 12.5c1-2 3-2.4 4.2-.6" stroke="#f6d2c4" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    y_ak: '<path d="M16 2l3.2 9.6L29 16l-9.8 4.4L16 30l-3.2-9.6L3 16l9.8-4.4z" fill="#e0913a"/><circle cx="16" cy="16" r="3.4" fill="#fff3c4"/>',
    y_ok: '<path d="M16 3l8 10h-5v15h-6V13H8z" fill="#e8c66a"/><path d="M16 6l4.5 5.5" stroke="#fff6d2" stroke-width="1.2"/>',
    y_kam: '<path d="M5 27C5 13 14 5 28 4c-1 14-9 23-23 23z" fill="#3fb8af"/><path d="M5 27 21 11M12 20l-1-5M16 16l4 1" stroke="#d8f5f1" stroke-width="1.5" stroke-linecap="round"/>',
    t_on: '<path d="M16 3 27 7v8c0 7-5 12-11 14C10 27 5 22 5 15V7z" fill="#56607a" stroke="#e8c66a" stroke-width="2"/><path d="M16 9l2 4.6h5l-4 3 1.6 5-4.6-3-4.6 3 1.6-5-4-3h5z" fill="#e8c66a"/>',
    t_ak: '<path d="M6 21 21 6M11 26 26 11" stroke="#eef1f8" stroke-width="2.8" stroke-linecap="round"/><path d="M3.5 23.5l4 4M8.5 28.5l4-4" stroke="#e0913a" stroke-width="2.4" stroke-linecap="round"/>',
    t_ok: '<circle cx="11" cy="16" r="5" fill="none" stroke="#9aa0b8" stroke-width="2.2"/><circle cx="21.5" cy="16" r="5" fill="none" stroke="#9aa0b8" stroke-width="2.2"/><path d="M2 16h26M24 12l4 4-4 4" stroke="#e8c66a" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    t_kam: '<path d="M9.5 4c3 4 5 6 5 9a5 5 0 0 1-10 0c0-3 2-5 5-9zM22.5 4c3 4 5 6 5 9a5 5 0 0 1-10 0c0-3 2-5 5-9zM16 15c3 4 5 6 5 9a5 5 0 0 1-10 0c0-3 2-5 5-9z" fill="#3fb8af"/><path d="M16 20v6M13 23h6" stroke="#f3fffd" stroke-width="1.8" stroke-linecap="round"/>'
  };
  var EVI = {
    gor: '<path d="M8 4h16v24l-8-5-8 5z" fill="#8a5a2b"/><path d="M8 4h16v3H8z" fill="#e8c66a"/><path d="M12 11l2 4 2-4 2 4 2-4" stroke="#f3e3b5" stroke-width="1.7" fill="none" stroke-linejoin="round"/><circle cx="16" cy="19" r="2" fill="#e8c66a"/>',
    bol: '<path d="M4 8c4-2 8-2 12 1 4-3 8-3 12-1v18c-4-2-8-2-12 1-4-3-8-3-12-1z" fill="#8a5a2b"/><path d="M16 9v18" stroke="#e8c66a" stroke-width="1.6"/><path d="M6 21l3.5-5 2.5 3 1.5-2 2 4zM18 22l3-6 3 4 2-2" fill="#e8c66a" stroke="#e8c66a" stroke-width=".6"/>',
    eb: '<path d="M5 6l6 6h10l6-6-1 10-3 3v4l-4 4h-6l-4-4v-4l-3-3z" fill="#8d93a8"/><circle cx="12.5" cy="16.5" r="2.2" fill="#e0913a"/><circle cx="19.5" cy="16.5" r="2.2" fill="#e0913a"/><path d="M13 24h6M14 22v4M18 22v4" stroke="#2a2d3f" stroke-width="1.3"/>',
    toy: '<path d="M5 14h22l-2 9c-1 3-4 5-9 5s-8-2-9-5z" fill="#b0793a"/><path d="M8 18h16" stroke="#e8c66a" stroke-width="1.3"/><path d="M3.5 13.5h25" stroke="#e8c66a" stroke-width="2.6" stroke-linecap="round"/><path d="M11 10c-1.5-2 1.5-3 0-6M16 10c-1.5-2 1.5-3 0-6M21 10c-1.5-2 1.5-3 0-6" stroke="#c9cbe0" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    hr: '<path d="M6 26 24 6M26 26 8 6" stroke="#eef1f8" stroke-width="2.6" stroke-linecap="round"/><path d="M3.5 23.5l5 5M28.5 23.5l-5 5" stroke="#e8c66a" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="16" r="3" fill="#e0913a"/>',
    av: '<path d="M16 29c-3 0-5-3-5-7.5 0-3 2-5 5-5s5 2 5 5c0 4.5-2 7.5-5 7.5z" fill="#b0793a"/><circle cx="14" cy="21" r="1" fill="#2a2d3f"/><circle cx="18" cy="21" r="1" fill="#2a2d3f"/><path d="M12 16.5C8 14 6 10 7 4M8 9 4.5 7M9 12.5l-4 1M20 16.5C24 14 26 10 25 4M24 9l3.5-2M23 12.5l4 1" stroke="#e8c66a" stroke-width="2" fill="none" stroke-linecap="round"/>',
    bs: '<path d="M8 5h15a3 3 0 0 1 3 3v17a3 3 0 0 1-3 3H10" fill="#efe2bf"/><path d="M8 5a3 3 0 0 0-3 3v3h6V8a3 3 0 0 0-3-3zM10 28a3 3 0 0 1-3-3v-2h6v2a3 3 0 0 1-3 3z" fill="#c9a86a"/><path d="M14 10v6l3-3M20 10l-2 3 2 3M14 20h7M16 23l2 2 2-2" stroke="#5a3a1a" stroke-width="1.6" fill="none" stroke-linejoin="round"/>',
    kz: '<path d="M2 27c4-8 9-12 14-12s10 4 14 12z" fill="#8a6a4a"/><path d="M6 27c3-5 6-8 10-8s7 3 10 8" fill="#a3825c"/><path d="M9 6c4-2.5 9-2.5 13 1" stroke="#d9dbe8" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M15.5 5.5l3 13" stroke="#b0793a" stroke-width="2.4" stroke-linecap="round"/><circle cx="21" cy="23" r="2.2" fill="#e8c66a"/>',
    ul: '<path d="M8 5v11a8 8 0 0 0 16 0V5" stroke="#c9cbe0" stroke-width="4.5" fill="none"/><path d="M8 5v11a8 8 0 0 0 16 0V5" stroke="#8d93a8" stroke-width="1" fill="none"/><circle cx="8" cy="9" r="1" fill="#2a2d3f"/><circle cx="24" cy="9" r="1" fill="#2a2d3f"/><circle cx="9" cy="15" r="1" fill="#2a2d3f"/><circle cx="23" cy="15" r="1" fill="#2a2d3f"/><circle cx="16" cy="26" r="3" fill="#e8c66a"/>',
    km: '<path d="M4 14h24c0 7-5 12-12 12S4 21 4 14z" fill="#c9cbe0"/><ellipse cx="16" cy="14" rx="12" ry="3" fill="#f3efe2"/><path d="M8 19h16" stroke="#8d93a8" stroke-width="1.2"/><path d="M9 28h14" stroke="#e8c66a" stroke-width="2.2" stroke-linecap="round"/><path d="M12 9c0-2 2-2 2-4M18 9c0-2 2-2 2-4" stroke="#c9cbe0" stroke-width="1.5" fill="none" stroke-linecap="round"/>'
  };
  var ESV = {
    elbise: '<path d="M11 4h10l6 6-4 3v15H9V13l-4-3z" fill="#e8c66a"/><path d="M13 10h6M13 15h6M13 20h6M13 25h6" stroke="#9a6b22" stroke-width="1.4"/>',
    hali: '<rect x="5" y="6" width="22" height="20" rx="1" fill="#8a2f2a"/><rect x="8" y="9" width="16" height="14" fill="none" stroke="#e8c66a" stroke-width="1.4"/><path d="M16 11l4 5-4 5-4-5z" fill="#3fb8af"/>',
    yazit: '<path d="M9 28V8l7-5 7 5v20z" fill="#9aa0b8"/><path d="M13 10v4l2-2M18 10l-2 3 2 3M13 19h6M14 23l2 2 2-2" stroke="#3a3f58" stroke-width="1.5" fill="none"/>',
    davul: '<ellipse cx="16" cy="16" rx="11" ry="12" fill="#d9c7a0" stroke="#8a5a2b" stroke-width="2"/><path d="M9 12h14M16 7v18" stroke="#8a2f2a" stroke-width="1.3"/><circle cx="16" cy="16" r="2.2" fill="#8a2f2a"/>',
    toka: '<rect x="4" y="9" width="24" height="14" rx="3" fill="#e8c66a"/><path d="M7 19c3-6 6-7 9-4 3-3 6-2 9 4-3-1.5-6-1.5-9 .5-3-2-6-2-9-.5z" fill="#9a6b22"/>',
    balbal: '<path d="M11 28V12c0-5 2-8 5-8s5 3 5 8v16z" fill="#8d93a8"/><circle cx="14" cy="11" r="1.1" fill="#3a3f58"/><circle cx="18" cy="11" r="1.1" fill="#3a3f58"/><path d="M13 19h6M16 14v3" stroke="#3a3f58" stroke-width="1.4"/>',
    kap: '<path d="M5 14h22c0 7-5 11-11 11S5 21 5 14z" fill="#c9cbe0"/><ellipse cx="16" cy="14" rx="11" ry="2.6" fill="#f3efe2"/><path d="M9 19h14" stroke="#8d93a8" stroke-width="1.2"/>',
    sancak: '<path d="M9 4v25" stroke="#c9cbe0" stroke-width="2"/><path d="M10 6l9 1 5 3-3 2 3 3h-6l-3 4-5-2z" fill="#e8c66a"/><circle cx="18" cy="10" r="1.1" fill="#2a2d3f"/>',
    koruk: '<path d="M5 10l15-4v20L5 22z" fill="#8a5a2b"/><path d="M20 14h7v4h-7" fill="#9aa0b8"/><path d="M7 12l11-3M7 16h11M7 20l11 3" stroke="#e8c66a" stroke-width="1.1"/>',
    muhur: '<circle cx="16" cy="19" r="9" fill="#b0793a"/><rect x="13" y="3" width="6" height="8" rx="2" fill="#8d93a8"/><path d="M12 19h8M16 15v8M13 16l6 6" stroke="#f3e3b5" stroke-width="1.6"/>',
    kilic: '<path d="M16 2l3 4v15h-6V6z" fill="#eef1f8"/><path d="M10 21h12" stroke="#e8c66a" stroke-width="3" stroke-linecap="round"/><path d="M16 22v7" stroke="#b0793a" stroke-width="3"/>',
    geyik: '<path d="M10 29V6l6-3 6 3v23z" fill="#8d93a8"/><path d="M13 17c2-3 5-3 7-1M14 14l-1-3M18 14l1-3M13 21c2-2 4-2 6 0" stroke="#e8c66a" stroke-width="1.4" fill="none"/>'
  };
  function svgOf(g, s, c) { return '<svg' + (c ? ' class="' + c + '"' : '') + ' viewBox="0 0 32 32" width="' + s + '" height="' + s + '" aria-hidden="true">' + g + '</svg>'; }
  function skKey(h, i) { return i === 0 ? h.sk.t : i === 1 ? 'w_' + h.ro : i === 2 ? 'y_' + h.ro : i === 3 ? 't_' + h.ro : KY.SKROLE[h.ro].bt; }
  // beceri resimleri: gerçekçi, elle boyanmış (ky/sk_*.webp)
  var SKF = {}; 'aoe big heal shield buff w_on w_ak w_ok w_kam y_on y_ak y_ok y_kam t_on t_ak t_ok t_kam'.split(' ').forEach(function (k) { SKF[k] = 1; });
  function skSrc(key) { return imgSrc('ky/sk_' + (SKF[key] ? key : 'big')); }
  function skIcon(h, i) { return '<span class="ski s' + i + '"><img src="' + skSrc(skKey(h, i)) + '" alt=""></span>'; }
  function evIcon(k, s) { return '<span class="evi">' + svgOf(EVI[k], s || 34) + '</span>'; }
  function esIcon(k, s) { return svgOf(ESV[k] || ESV.yazit, s || 30); }
  // tuvale çizmek için beceri simgesi resmi (önbellekli)
  var SKIMG = {};
  function skImg(key) { return img('ky/sk_' + (SKF[key] ? key : 'big')); }
  // bekleme bilgisi (kahraman kartında)
  function skCd(h, i, l) {
    if (i === 0) { var e = 25 * (1 + (KY.bonus(st).energy || 0)); return Math.ceil(100 / e) + ' vuruş'; }
    if (i === 1) return 'her vuruş'; if (i === 2) return 'kalıcı'; if (i === 3) return '%' + Math.round(KY.procCh(l) * 100); return '12 sn';
  }

  /* ---------- ETKİNLİKLER (6.12): kartlı merkez + 10 etkinlik ---------- */
  function gpkU() { return KY.goldPerKill(Math.max(1, st.maxWave - 1)); }
  var TUGI = '<img src="../assets/img/dekor_bayrak_kirmizi.webp" alt="">';
  function tugTxt(x) { var w = Math.floor(x + 1e-9), h = x - w > .01; return w ? w + (h ? '½' : '') : '½'; }
  function chip(ic, t) { return '<span class="chip">' + ic + '<b>' + t + '</b></span>'; }
  function rwChips(r) {
    if (!r) return ''; var h = '';
    if (r.akce) h += chip('<i class="ic-akce"></i>', '+' + nf(r.akce));
    if (r.tug) h += chip(TUGI, '+' + tugTxt(r.tug));
    Object.keys(r.mat || {}).forEach(function (k) { h += chip(micon(k, 18), '+' + r.mat[k] + ' ' + KY.MBY[k].n); });
    (r.books || []).forEach(function (x) { h += chip(ssvg('kitap', 18), esc(KY.HBY[x.k].s[x.i])); });
    (r.cards || []).forEach(function (c) { h += chip(hpic(c.k, 20), (c.isNew ? 'Yeni: ' : '+1 kart ') + esc(KY.HBY[c.k].n)); });
    (r.bk || []).forEach(function (k) { h += chip(ssvg('kitap', 18), 'Bey: ' + KY.BSKBY[k].n); });
    return h;
  }
  function rwPrev(rw) {
    var h = '';
    if (rw.a) h += chip('<i class="ic-akce"></i>', nf(Math.floor(gpkU() * rw.a)));
    if (rw.ak) h += chip('<i class="ic-akce"></i>', nf(rw.ak));
    if (rw.tt) h += chip(TUGI, tugTxt(rw.tt));
    if (rw.tug) h += chip(TUGI, tugTxt(rw.tug * KY.P.etkTug));
    if (rw.mat) Object.keys(rw.mat).forEach(function (k) { h += chip(micon(k, 16), rw.mat[k]); });
    if (rw.matN) h += chip(micon('tuy', 16), rw.matN);
    if (rw.book) h += chip(ssvg('kitap', 16), rw.book);
    if (rw.card) h += chip('<i class="crd">★</i>', rw.card + ' kart');
    if (rw.bk) h += chip(ssvg('kitap', 16), 'Bey');
    return h;
  }
  function rwSheet(t, body) { buzz([15, 30, 15]); sheet('<h2>' + t + '</h2><div class="prz">' + body + '</div><button type="button" class="big" data-close>Tamam</button>'); }
  var BACK = '<button type="button" class="back" data-etab="hub">‹ Etkinlikler</button>';
  function evHead(t, s) { return BACK + '<div class="vh"><h2>' + t + '</h2>' + (s ? '<span>' + s + '</span>' : '') + '</div>'; }
  var EVN = { gor: 'Görevler', bol: 'Destan Bölümleri', eb: 'Dünya Boss', toy: 'Yedi Gün Toyu', hr: 'Harami Baskını', av: 'Av Mevsimi', bs: 'Bilge Sınavı', kz: 'Kurgan Kazısı', ul: 'Ulak Seferleri', km: 'Kımız Şöleni' };
  var EVO = ['gor', 'toy', 'bs', 'kz', 'ul', 'hr', 'bol', 'eb', 'av', 'km'];
  function hubHtml() {
    var er = KY.etkReady(st), cn = KY.claimable(st), b = KY.bolState(st), e = KY.ebState(st), t = KY.toyState(st), hr = KY.hrState(st), U = KY.ulState(st), run = U.m.filter(function (m) { return m.h && !m.got; }).length;
    var I = {
      gor: [cn ? cn + ' ödül hazır' : 'Günlük · haftalık', cn || ''],
      toy: [er.toy ? (t.i + 1) + '. gün sofrası' : 'Yarın ' + (t.i + 1) + '. gün', er.toy ? '1' : ''],
      bs: [er.bs ? er.bs + ' soru' : 'Yarın yeni sorular', er.bs ? '★' : ''],
      kz: [er.kz ? er.kz + ' kazma' : 'Yarın yeni kurgan', er.kz ? '★' : ''],
      ul: [er.ul ? er.ul + ' ulak döndü' : run ? run + ' ulak yolda' : 'Görev seç', er.ul ? String(er.ul) : er.ulIdle ? '★' : ''],
      hr: ['Hak ' + hr.left + '/' + KY.HR_DAILY + ' · rekor ' + hr.best, hr.left ? '★' : ''],
      bol: [b.g > KY.BOLUM.length * 10 ? 'Hepsi tamam' : (Math.floor((b.g - 1) / 10) + 1) + '. bölüm · ' + ((b.g - 1) % 10 + 1) + '/10', ''],
      eb: [KY.ebBoss().n + ' · ' + e.left + '/3', e.left ? '★' : ''],
      av: [KY.avPts(st) + ' puan · ' + KY.avState(st).got + '/10', er.av ? String(er.av) : ''],
      km: [KY.kmOpen() ? (er.km ? 'Sofra hazır' : 'Yarın yine') : 'Cuma–Pazar', er.km ? '1' : '']
    };
    return '<div class="vh"><h2>Etkinlikler</h2></div><div class="evg">' + EVO.map(function (k) {
      return '<button type="button" class="evc' + (I[k][1] ? ' on' : '') + '" data-etab="' + k + '">' + evIcon(k, 34) + '<span><b>' + EVN[k] + '</b><small>' + I[k][0] + '</small></span>' + (I[k][1] ? '<em>' + I[k][1] + '</em>' : '') + '</button>';
    }).join('') + '</div>';
  }
  function toyHtml() {
    var t = KY.toyState(st), can = KY.toyCan(st);
    return evHead('Yedi Gün Toyu', (t.c || 0) + 1 + '. tur · 7. günden sonra yeniden 1. gün · kaçan gün birikmez') + '<div class="toy">' + KY.TOY.map(function (rw, i) {
      var done = i < t.i, cur = i === t.i;
      return '<div class="td' + (done ? ' ok' : cur ? (can ? ' cur' : ' nx') : '') + (i === 6 ? ' d7' : '') + '"><small>' + (i + 1) + '. gün</small><div class="prz">' + rwPrev(rw) + '</div>' + (done ? '<i>✓</i>' : '') + '</div>';
    }).join('') + '</div><button type="button" class="big" data-toy' + (can ? '' : ' disabled') + '>' + (can ? (t.i + 1) + '. gün sofrasını al' : 'Yarın ' + (t.i + 1) + '. gün') + '</button>';
  }
  function hrHtml() {
    var h = KY.hrState(st), g = gpkU();
    return evHead('Harami Baskını', 'Kervanı savun · 40 sn · dalga dalga sertleşir') +
      '<div class="ebx">' + evIcon('hr', 54) + '<div><b>Rekor ' + h.best + ' dalga</b><small>İlk dalga ' + KY.hrWave(st) + '. dalga gücünde</small></div></div>' +
      '<div class="rwl"><span>Harami başına</span><b><i class="ic-akce"></i>' + nf(g * 12) + '</b><span>Dalga başına</span><b><i class="ic-akce"></i>' + nf(g * 40) + '</b><span>Her 2 dalga</span><b>' + micon('tuy', 16) + ' 1</b><span>Günde ilk 3 dalga</span><b>' + TUGI + ' ' + tugTxt(KY.P.etkTug) + (h.clr ? ' ✓' : '') + '</b></div>' +
      '<button type="button" class="big" data-hr' + (h.left > 0 ? '' : ' disabled') + '>' + (h.left > 0 ? 'Savun · hak ' + h.left + '/' + KY.HR_DAILY : 'Yarın yeni hak') + '</button>';
  }
  var AVN = { kill: 'Canavar ×100', boss: 'Boss', yurt: 'Yurt', bol: 'Bölüm', zd: 'Zindan', kule: 'Kule', eb: 'Dünya Boss', ar: 'Er Meydanı', hr: 'Harami', sk: 'Beceri +1', kt: 'Kut araştırması', kz: 'Kazma', bs: 'Bilge sorusu' };
  function avHtml() {
    var a = KY.avState(st), p = KY.avPts(st), rd = KY.avReady(st), days = 7 - ((KY.dayNo() + 3) % 7), prev = 0;
    var h = evHead('Av Mevsimi', 'Haftalık av puanı · ' + days + ' gün kaldı') + '<div class="avp"><b>' + nf(p) + '</b><small>av puanı</small></div>' +
      (rd ? '<button type="button" class="big" data-avc>' + rd + ' kademe ödülünü al</button>' : '') + '<div class="avt">';
    KY.AV_T.forEach(function (t, i) {
      var w = Math.max(0, Math.min(100, (p - prev) / (t - prev) * 100)); prev = t;
      h += '<div class="avr' + (i < a.got ? ' ok' : p >= t ? ' rd' : '') + '"><span class="avn">' + t + '</span><div><u><i style="width:' + w.toFixed(0) + '%"></i></u><div class="prz">' + rwPrev(KY.AV_RW[i]) + '</div></div>' + (i < a.got ? '<i class="ck">✓</i>' : '') + '</div>';
    });
    return h + '</div><h3 class="sub">Puan kaynakları</h3><div class="avs">' + Object.keys(KY.AV_PTS).map(function (k) { return '<span>' + AVN[k] + '<b>' + (k === 'kill' ? 1 : KY.AV_PTS[k]) + '</b></span>'; }).join('') + '</div>';
  }
  function bsHtml() {
    var Q = KY.bsQuiz(st), s = KY.bsState(st), left = KY.bsLeft(st);
    var h = evHead('Bilge Sınavı', 'Günde 3 soru · doğru: akçe · 3/3: tuğ + malzeme');
    Q.forEach(function (q, j) {
      h += '<div class="bsq"><small>' + (j + 1) + '/3</small><b>' + esc(q.q) + '</b><div class="bsc">' + q.c.map(function (c, ci) {
        var cls = q.ans == null ? '' : ci === q.right ? ' ok' : ci === q.ans ? ' no' : ' off';
        return '<button type="button" class="bsb' + cls + '" data-bs="' + j + ':' + ci + '"' + (q.ans != null ? ' disabled' : '') + '>' + esc(c) + '</button>';
      }).join('') + '</div>' + (q.ans != null ? '<p class="sm">' + (q.ans === q.right ? '<b class="tq">Doğru.</b> ' : '<b class="am">Doğrusu: ' + esc(q.c[q.right]) + '.</b> ') + esc(q.info) + '</p>' : '') + '</div>';
    });
    return h + (left ? '' : '<p class="gold c">' + s.ok + '/3 doğru · yarın yeni sorular</p>');
  }
  function kzHtml() {
    var z = KY.kzState(st), es = KY.esState(st), E = KY.ESBY[z.e], cells = '';
    for (var i = 0; i < KY.KZ_N * KY.KZ_N; i++) {
      var d = z.dug.indexOf(i) >= 0, c = d ? KY.kzCell(z, i) : '', in_ = '';
      if (c === 'e') in_ = esIcon(z.e, 30); else if (c === 'm') in_ = micon('tas', 22); else if (c === 'a') in_ = '<i class="ic-akce"></i>'; else if (c === 't') { var ds = KY.kzDist(z, i); in_ = '<b class="h' + Math.min(4, ds) + '">' + ds + '</b>'; }
      cells += '<button type="button" class="kzc' + (d ? ' d' + c : '') + '" data-kz="' + i + '"' + (d || !z.left ? ' disabled' : '') + ' aria-label="Kaz">' + in_ + '</button>';
    }
    return evHead('Kurgan Kazısı', 'Günde ' + KY.KZ_DIG + ' kazma · sayı = esere uzaklık') +
      '<div class="kzh"><span>' + esIcon(z.e, 28) + '<b>' + E.n + '</b><small>' + (z.got ? 'bulundu' : 'gömülü') + '</small></span><span><small>Kazma</small><b>' + z.left + '/' + KY.KZ_DIG + '</b></span></div>' +
      '<div class="kzg">' + cells + '</div><h3 class="sub">Kurgan Müzesi</h3><div class="mz">' + KY.ESER.map(function (e) {
        var l = es[e.k] || 0;
        return '<div class="mze' + (l ? '' : ' lk') + '">' + esIcon(e.k, 32) + '<b>' + e.n + '</b><small>' + (l ? e.t + ' +%' + pctV(e.v * l) : e.d) + '</small>' + stars(l) + '</div>';
      }).join('') + '</div>';
  }
  function ulHtml() {
    var U = KY.ulState(st), now = Date.now();
    return evHead('Ulak Seferleri', 'Uygun rolde kahraman gönder · çevrim dışıyken de işler') + U.m.map(function (m) {
      var dur = KY.UL_DUR[m.t], RO = KY.ROLE[m.ro], done = m.h && now >= m.end, pk = !m.h && KY.ulPick(st, m), right;
      if (m.got) right = '<button type="button" class="big ghost sm2" disabled>Alındı</button>';
      else if (done) right = '<button type="button" class="big sm2" data-ulc="' + m.id + '">Al</button>';
      else if (m.h) right = '<span class="ulr">' + hpic(m.h, 34) + '<small data-kend="' + m.end + '">' + fmtT((m.end - now) / 1000) + '</small></span>';
      else right = '<button type="button" class="big alt sm2" data-ul="' + m.id + '"' + (pk ? '' : ' disabled') + '>' + (pk ? 'Gönder' : RO.n + '<br>yok') + '</button>';
      return '<div class="ulm' + (done && !m.got ? ' rd' : '') + (m.got ? ' got' : '') + '"><div><b>' + esc(m.n) + '</b><small>' + RO.n + ' · ⧗ ' + fmtD(dur) + (pk ? ' · ' + esc(KY.HBY[pk].n) : '') + '</small><div class="prz">' + rwPrev(KY.UL_RW[m.t]) + '</div>' +
        (m.h && !done ? '<u><i data-kbar="' + m.end + '" data-kdur="' + dur * 1000 + '"></i></u>' : '') + '</div>' + right + '</div>';
    }).join('');
  }
  function kmHtml() {
    var open = KY.kmOpen(), can = KY.kmCan(st), g = new Date().getDay(), dl = (5 - g + 7) % 7;
    return evHead('Kımız Şöleni', 'Hafta sonu toyu · cuma, cumartesi, pazar') +
      '<div class="ebx">' + evIcon('km', 54) + '<div><b>' + (open ? (can ? 'Sofra kuruldu' : 'Bugünkü sofra alındı') : dl + ' gün sonra') + '</b><small>Günde bir sofra</small></div></div><div class="prz">' + rwPrev({ a: 400, tug: 1, matN: 1 }) + '</div>' +
      '<button type="button" class="big" data-km' + (can ? '' : ' disabled') + '>' + (can ? 'Sofraya otur' : open ? 'Yarın yine' : 'Cuma açılır') + '</button>';
  }
  function renderEtk() {
    KY.ebState(st); var k = etkTab, H;
    if (k === 'bol') H = BACK + bolHtml();
    else if (k === 'eb') H = BACK + ebHtml();
    else if (k === 'gor') H = evHead('Görevler', '') + questHtml();
    else if (k === 'toy') H = toyHtml(); else if (k === 'hr') H = hrHtml(); else if (k === 'av') H = avHtml(); else if (k === 'bs') H = bsHtml();
    else if (k === 'kz') H = kzHtml(); else if (k === 'ul') H = ulHtml(); else if (k === 'km') H = kmHtml();
    else { etkTab = 'hub'; H = hubHtml(); }
    setT($('v-etk'), H);
  }
  function renderKur() {
    var kt = '<div class="tabs">' + [['cagri', 'Çağrı'], ['agac', 'Kut Ağacı']].map(function (x) { return '<button type="button" data-ktab="' + x[0] + '"' + (kurTab === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>';
    if (kurTab === 'agac') return setT($('v-kur'), kt + ktHtml());
    var res = lastSum ? '<div class="sumres">' + lastSum.map(function (r) { var h = KY.HBY[r.k]; return '<span class="sr r' + h.r + '">' + hpic(r.k, 58) + '<small>' + (r.isNew ? 'Yeni!' : r.kart ? '+1 kart' : '<i class="ic-akce"></i>' + nf(r.akce)) + '</small></span>'; }).join('') + '</div>' : '';
    setT($('v-kur'), kt + '<div class="vh"><h2>Kurultay</h2></div>' +
      '<div class="kur"><img src="../assets/img/dekor_bayrak_kirmizi.webp" alt=""><b>' + nf(st.tug) + (st.tugK >= .5 ? '½' : '') + ' tuğ</b><small>Dalga ve bosslardan gelir</small></div>' +
      '<div class="row2"><button type="button" class="big alt" data-sum="1"' + (st.tug >= 1 ? '' : ' disabled') + '>1 çağrı · 1 tuğ</button><button type="button" class="big" data-sum="10"' + (st.tug >= 10 ? '' : ' disabled') + '>10 çağrı · 10 tuğ</button></div>' +
      '<p class="mut sm c">Destansı %' + Math.round(KY.P.dRate * 100) + ' · Seçkin %' + Math.round(KY.P.sRate * 100) + ' · Nadir %' + Math.round(KY.P.nRate * 100) + ' · Yiğit %' + Math.round((1 - KY.P.dRate - KY.P.sRate - KY.P.nRate) * 100) + '<br>' + (KY.P.pity - st.pity) + ' çağrıda kesin destansı' + '</p>' + res + reborn());
  }
  function reborn() {
    var g = KY.kutGain(st), kv = Math.round(KY.P.kutV * 100);
    return '<h3 class="sub">Yeniden Doğuş</h3><div class="kut"><div><b>' + (st.kut || 0) + ' Kut</b><small>Tüm güç ve akçe +%' + (st.kut || 0) * kv + '</small></div>' +
      '<p class="mut sm">Dalga 1’e dönersin. Kahramanlar 50’nin katında kalır (Sv 137 → 100). Her Kut +%' + kv + ' güç.</p>' +
      '<button type="button" class="big alt" data-reb' + (g > 0 ? '' : ' disabled') + '>' + (g > 0 ? 'Yeniden doğ · +' + g + ' Kut' : 'Kut için rekoru ilerlet (şimdi ' + (st.maxWave - 1) + ')') + '</button></div>' +
      '<h3 class="sub">Sen yokken</h3><p class="mut sm">En fazla ' + KY.offCap(st) / 3600 + ' saat · Akın ilerler, Çiftlik yerinde toplar.</p><div class="row2"><button type="button" class="big' + (st.offMode === 'ciftlik' ? ' ghost' : '') + '" data-off="akin">Akın</button><button type="button" class="big' + (st.offMode === 'ciftlik' ? '' : ' ghost') + '" data-off="ciftlik">Çiftlik</button></div>' +
      '<h3 class="sub">Kayıt</h3><p class="mut sm">' + (CL.ok ? 'Bulut kaydı açık.' : 'Bu cihazda kayıtlı.') + '</p><button type="button" class="big ghost" data-kod>Kayıt kodu (taşı / yedekle)</button>';
  }

  /* ---------- görevler, ganimet, yardım pencereleri ---------- */
  function questHtml() {
    var q = KY.quest(st), r = KY.rwVal(st, q.rw), dl = KY.dailies(st), all = dl.every(function (x) { return x.got; }), ga = st.dg && st.dg.got.all, ar = KY.rwVal(st, KY.DAILY_ALL);
    var rw = function (r) { return (r.tug ? '+' + r.tug + ' tuğ' : '') + (r.akce ? (r.tug ? ' · ' : '') + '+' + nf(r.akce) + ' akçe' : ''); };
    var cn = KY.claimable(st);
    return ('<button type="button" class="big" data-qall' + (cn ? '' : ' disabled') + '>' + (cn ? 'Tümünü al · ' + cn + ' ödül' : 'Alınacak ödül yok') + '</button><div class="qcard' + (q.done ? ' done' : '') + '"><small>Rehber görevi ' + (q.i + 1) + '</small><b>' + esc(q.n) + '</b><p class="mut">' + esc(q.h) + '</p><u><i style="width:' + (q.v / q.need * 100).toFixed(0) + '%"></i></u><small>' + nf(q.v) + '/' + nf(q.need) + ' · Ödül ' + rw(r) + '</small>' +
      (q.done ? '<button type="button" class="big" data-qc>Ödülü al</button>' : '<button type="button" class="big alt" data-go="' + q.go + '">Git</button>') + '</div>' +
      '<h3 class="sub">Günlük görevler</h3><div class="dl">' + dl.map(function (x) {
        var rr = KY.rwVal(st, x.rw);
        return '<div class="dq' + (x.got ? ' got' : '') + '"><div><b>' + x.n + '</b><u><i style="width:' + (x.v / x.need * 100).toFixed(0) + '%"></i></u><small>' + x.v + '/' + x.need + ' · ' + rw(rr) + '</small></div><button type="button" class="big' + (x.done && !x.got ? '' : ' ghost') + '" data-dq="' + x.k + '"' + (x.done && !x.got ? '' : ' disabled') + '>' + (x.got ? 'Alındı' : 'Al') + '</button></div>';
      }).join('') + '</div><button type="button" class="big alt" data-dq="all"' + (all && !ga ? '' : ' disabled') + '>' + (ga ? 'Günlük sandık alındı' : 'Hepsini bitir: günlük sandık · ' + rw(ar)) + '</button>' +
      (function () { var wl = KY.weeklies(st), wa = wl.every(function (x) { return x.got; }), wg = st.wk && st.wk.got.all, wd = 7 - ((KY.dayNo() + 3) % 7);
        return '<h3 class="sub">Haftalık Sefer <small class="mut">' + wd + ' gün</small></h3><div class="dl">' + wl.map(function (x) {
          return '<div class="dq' + (x.got ? ' got' : '') + '"><div><b>' + x.n + '</b><u><i style="width:' + (x.v / x.need * 100).toFixed(0) + '%"></i></u><small>' + x.v.toLocaleString('tr-TR') + '/' + x.need.toLocaleString('tr-TR') + ' · +' + x.rw.tug + ' tuğ</small></div><button type="button" class="big' + (x.done && !x.got ? '' : ' ghost') + '" data-wq="' + x.k + '"' + (x.done && !x.got ? '' : ' disabled') + '>' + (x.got ? 'Alındı' : 'Al') + '</button></div>';
        }).join('') + '</div><button type="button" class="big alt" data-wq="all"' + (wa && !wg ? '' : ' disabled') + '>' + (wg ? 'Haftalık sandık alındı' : 'Hepsini bitir: haftalık sandık · +' + KY.WEEKLY_ALL.tug + ' tuğ') + '</button>'; })() +
      '<h3 class="sub">Destan görevleri</h3><div class="dl">' + KY.achList(st).sort(function (x, y) { var r = function (a) { return a.done ? 0 : a.d ? 1 : isFinite(a.need) ? 2 : 3; }; return r(x) - r(y); }).map(function (a) {
        var fin = !isFinite(a.need);
        return '<div class="dq' + (fin ? ' got' : '') + '"><div><b>' + a.n + (fin ? '' : ' ' + (a.i + 1)) + '</b>' + (a.d && !fin ? '<small class="mut">' + esc(a.d) + '</small>' : '') + (fin ? '<small>Hepsi tamam</small>' : '<u><i style="width:' + (a.v / a.need * 100).toFixed(0) + '%"></i></u><small>' + nf(a.v) + '/' + nf(a.need) + ' · +' + a.rw.tug + ' tuğ</small>') + '</div><button type="button" class="big' + (a.done ? '' : ' ghost') + '" data-ach="' + a.k + '"' + (a.done ? '' : ' disabled') + '>' + (fin ? '✓' : 'Al') + '</button></div>';
      }).join('') + '</div>');
  }  function questSheet() { etkTab = 'gor'; closeSheet(); if (view !== 'etk') go('etk'); else renderEtk(); }

  function istat(k, lv) { var it = KY.IBY[k], v = it.s === 'crit' ? (Math.min(.5, lv * it.v) * 100).toFixed(1) : Math.round(lv * it.v * 100); return it.t + ' +%' + v; }
  function lootSheet() {
    var ks = Object.keys(SES.by);
    var log = SES.log.length ? '<h3 class="sub">Son düşenler (en yeni üstte)</h3><div class="lg">' + SES.log.slice(0, 40).map(function (d) {
      var x = st.items[d.k] || { lv: 0, pt: 0 }, need = KY.itemNeed(x.lv);
      return '<button type="button" class="lgr q' + d.q + '" data-lg="' + d.k + '"><span class="ii">' + isvg(d.k, 30) + '</span><span><b>' + KY.IBY[d.k].n + '</b><small><i class="q' + d.q + 't">' + QN[d.q] + ' · +' + d.p + ' yığın</i> · ' + esc(d.src || '') + '</small></span><span class="r"><b>Sv ' + x.lv + '</b><small>' + istat(d.k, x.lv) + '</small><u><i style="width:' + Math.min(100, x.pt / need * 100).toFixed(0) + '%"></i></u></span></button>';
    }).join('') + '</div>' : '';
    sheet('<h2>Bu oturumun ganimeti</h2><div class="away"><div><b>' + nf(SES.n) + '</b><small>eşya düştü</small></div><div><b><i class="ic-akce"></i>' + nf(SES.akce) + '</b><small>akçe</small></div></div>' + log + (ks.length ? '<h3 class="sub">Toplam (eşya başına)</h3>' : '') +
      (ks.length ? '<div class="items">' + ks.map(function (k) { var o = SES.by[k], x = st.items[k]; return '<div class="it" data-it="' + k + '"><span class="ii">' + isvg(k, 32) + '</span><div><b>' + KY.IBY[k].n + ' <em>Sv ' + (x ? x.lv : 0) + '</em></b><small>' + [0, 1, 2].filter(function (q) { return o[q]; }).map(function (q) { return '<span class="q' + q + 't">' + o[q] + ' ' + QN[q].toLowerCase() + '</span>'; }).join(' · ') + '</small></div></div>'; }).join('') + '</div>' : '<p class="mut">Henüz eşya yok.</p>') +
      '<button type="button" class="big" data-go="haz">Hazine’ye git</button>');
  }
  function helpSheet() {
    var row = function (ic, t, d) { return '<div class="hp"><img src="../assets/img/' + ic + '.webp" alt=""><div><b>' + t + '</b><small>' + d + '</small></div></div>'; };
    sheet('<h2>Nasıl oynanır</h2><p>Kahramanların durmadan canavar keser. Sen onları güçlendirirsin; oyun kapalıyken de 12 saate kadar kazanırsın.</p>' +
      row('ikon_guc', 'Akın', 'Savaş ekranı. Alttaki kahraman kartına dokun: seviye atlar (basılı tut: hızlı). Düşen eşyalar yerde parlar ve Hazine’ye uçar. Üstteki şerit sıradaki görevin.') +
      row('ikon_migfer', 'Kahramanlar', 'Takımını kur (en çok 5). Aynı kahraman tekrar gelince kart olur, kartla yıldız verilir.') +
      row('sandik', 'Hazine', 'Toplanan eşyalar. Aynı eşya üst üste biner, seviye atlar; sınırı yok. Takımlar ek bonus verir.') +
      row('ikon_kalkan', 'Meydan', 'Er Meydanı (günde 5), sonsuz Kule, ganimet Zindanları (günde 3 anahtar) ve haftalık Dünya Boss’u. Rakipler bilgisayarın gölge boylarıdır.') +
      row('dekor_bayrak_kirmizi', 'Kurultay', 'Tuğ ile kahraman çağır. Dalga 60’tan sonra Yeniden Doğuş ile kalıcı Kut kazan. Kayıt kodu da burada.') +
      '<p class="mut sm">Hız düğmesi: Oto’da sen çok güçlüysen 3×’e kadar hızlanır, denk savaşta yavaşlar. Üstteki ⚔ yüzdesine dokun: karşı tarafın seviyesi, eşyası ve güç farkı. Her 30. dalga Büyük Boss: 45 sn, 5 eşya, 6 tuğ.</p><p class="mut sm">Boss her 10. dalgada gelir ve 30 saniyede yenilmeli. Yenilirsen bir dalga geri çekilirsin; güçlenince İlerle’ye bas.</p><button type="button" class="big" data-close>Anladım</button>');
  }


  /* ---------- BEY: ana karakter profili, eşya yuvaları, çanta, beceriler ---------- */
  var BQC = ['#b9b9c8', '#e6e4ee', '#3fb8af', '#7fe0d6', '#e8c66a', '#f2d58e', '#e0913a', '#f0a95a', '#fff1c2', '#ffffff'], beyNew = 0;
  var SKV = {
    gokkurt: '<path d="M4 26 26 6M20 5h7v7" stroke="#e8c66a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M6 18l-3 3M10 22l-3 3" stroke="#3fb8af" stroke-width="2.5" stroke-linecap="round"/>',
    umay: '<path d="M16 27C6 20 4 13 8 9c3-3 6-2 8 1 2-3 5-4 8-1 4 4 2 11-8 18z" fill="#3fb8af"/><path d="M16 12v9M11.5 16.5h9" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
    tengri: '<path d="M16 3 27 7v8c0 7-5 12-11 14C10 27 5 22 5 15V7z" fill="#3fb8af"/><path d="M16 8v16M10 13h12" stroke="#e8c66a" stroke-width="2.4"/>',
    ulu: '<path d="M5 25 9 9l5 5 3-9 3 9 5-5 3 16z" fill="#e0913a"/><circle cx="12" cy="18" r="1.6" fill="#2b1704"/><circle cx="20" cy="18" r="1.6" fill="#2b1704"/>',
    ejder: '<path d="M6 26 22 6l4 4L8 28z" fill="#e8c66a"/><path d="M4 22l6 6M20 4l8 8" stroke="#e0913a" stroke-width="3" stroke-linecap="round"/>',
    kitap: '<path d="M5 6c4-2 8-2 11 1 3-3 7-3 11-1v20c-4-2-8-2-11 1-3-3-7-3-11-1z" fill="#8a5a2b"/><path d="M16 7v20" stroke="#e8c66a" stroke-width="2"/><path d="M8 11h5M8 15h5M19 11h5M19 15h5" stroke="#f3e3b5" stroke-width="1.5"/>'
  };
  function ssvg(k, s) { return '<svg viewBox="0 0 32 32" width="' + (s || 28) + '" height="' + (s || 28) + '" aria-hidden="true">' + SKV[k] + '</svg>'; }
  function biName(it) { return KY.BQ[it.q].n + ' ' + KY.BSBY[it.s].n; }
  /* ---------- Bey Araştırması (6.12): WOS "Araştırma Merkezi" tarzı ağaç ---------- */
  var RSWHY = { 'dalga': 'Rekor dalga yetmiyor', 'kilit': 'Önkoşul eksik', 'meşgul': 'Başka araştırma sürüyor', 'akçe': 'Akçe yetmiyor', 'erime': 'Erime puanı yetmiyor', 'taş': 'Gök taşı yetmiyor', 'en üst': 'En üst seviye' };
  var ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
  function rsEff(e, l) { var v = e[1] * l; return KY.RSF[e[0]] ? '+' + Math.round(v) : (KY.RSD[e[0]] ? '−%' : '+%') + pctV(v); }
  function rsEffTxt(n, l) { return n.e.map(function (e) { return KY.RSE[e[0]] + ' ' + rsEff(e, l); }).join(' · '); }
  function rsIco(n, s) { var pt = n.im.indexOf('ky/') === 0; return '<span class="rsi' + (pt ? ' pt' : '') + '" style="width:' + s + 'px;height:' + s + 'px"><img src="' + imgSrc(n.im) + '" alt="" loading="lazy"></span>'; }
  function rsQHtml(now) {
    var q = KY.rsState(st).q; if (!q) return '<div class="rsq idle"><span>' + tamga(18) + '</span><div><b>Araştırma yok</b><small>Bir düğüme dokun, araştırmayı başlat.</small></div></div>';
    var n = KY.RSN[q.k];
    return '<div class="ktq rsq"><div class="rsqm">' + rsIco(n, 40) + '<div><small>Araştırılıyor</small><b>' + n.n + ' → Sv ' + (KY.rsLv(st, q.k) + 1) + '</b><u><i data-kbar="' + q.end + '" data-kdur="' + (q.end - (q.st || now)) + '"></i></u><small class="gold" data-kend="' + q.end + '">' + fmtT((q.end - now) / 1000) + '</small></div></div>' +
      '<button type="button" class="big ghost sm2" data-rsx>İptal<br><small>tam iade</small></button></div>';
  }
  function tamga(s) { return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" aria-hidden="true"><path d="M12 3a9 9 0 1 0 6.4 15.4A7 7 0 1 1 12 3z" fill="#e8c66a"/></svg>'; }
  function rsHtml() {
    var m = KY.matState(st), now = Date.now(), y = st.bey, mw = st.maxWave || 1, q = KY.rsState(st).q, b = KY.bonus(st);
    var tr = KY.RS.filter(function (t) { return t.k === rsTab; })[0] || KY.RS[0];
    var h = '<div class="rshd"><img src="' + imgSrc('bina_yurt_t4') + '" alt=""><div><h2>Bilge Otağı</h2><small>Bey araştırması · kalıcı güç</small><small class="gold">Tamamlanan ' + KY.rsDone(st) + '/' + KY.rsMax() + '</small></div></div>' +
      '<div class="mats"><span><i class="ic-akce rsak"></i><b>' + nf(st.akce) + '</b><small>Akçe</small></span><span><img class="ii2" src="' + imgSrc('ikon_demir') + '" alt=""><b>' + nf(y.demir) + '</b><small>Erime puanı</small></span><span>' + micon('tas', 26) + '<b>' + nf(m.tas) + '</b><small>Gök taşı</small></span></div>' +
      rsQHtml(now) +
      '<div class="tabs rstabs">' + KY.RS.map(function (t) { var d = 0, x = 0; t.nd.forEach(function (n) { d += KY.rsLv(st, n.k); x += n.mx; }); return '<button type="button" data-rtab="' + t.k + '"' + (t === tr ? ' class="on"' : '') + '>' + t.n + ' <small>' + d + '/' + x + '</small></button>'; }).join('') + '</div>' +
      '<p class="mut sm c">' + tr.d + '</p>';
    var rows = 0; tr.nd.forEach(function (n) { rows = Math.max(rows, n.r + 1); });
    var RH = 112, lines = '', cells = '';
    tr.nd.forEach(function (n) {
      n.req.forEach(function (r) { var p = KY.RSN[r[0]], ok = KY.rsLv(st, r[0]) >= r[1], x1 = (p.c + .5) * 100, y1 = p.r * RH + 70, x2 = (n.c + .5) * 100, y2 = n.r * RH + 8, ym = (y1 + y2) / 2;
        lines += '<path d="M' + x1 + ' ' + y1 + 'C' + x1 + ' ' + ym + ' ' + x2 + ' ' + ym + ' ' + x2 + ' ' + y2 + '" class="' + (ok ? 'ok' : '') + '"/>'; });
    });
    for (var r = 0; r < rows; r++) {
      var gate = mw < KY.RSG[r];
      cells += '<div class="rsrow' + (gate ? ' gate' : '') + '"><span class="rsk">' + ROMAN[r] + '</span>';
      for (var c = 0; c < 3; c++) {
        var n = tr.nd.filter(function (x) { return x.r === r && x.c === c; })[0];
        if (!n) { cells += '<i></i>'; continue; }
        var l = KY.rsLv(st, n.k), why = KY.rsCan(st, n.k, b), cls = l >= n.mx ? 'mx' : q && q.k === n.k ? 'run' : !why ? 'ok' : (why === 'kilit' || why === 'dalga') ? 'lk' : '';
        cells += '<button type="button" class="rsn ' + cls + '" data-rsn="' + n.k + '">' + rsIco(n, 54) + '<em>' + (gate ? 'Dalga ' + KY.RSG[r] : l + '/' + n.mx) + '</em><b>' + n.n + '</b></button>';
      }
      cells += '</div>';
    }
    h += '<div class="rstree" style="height:' + rows * RH + 'px"><svg viewBox="0 0 300 ' + rows * RH + '" preserveAspectRatio="none" aria-hidden="true">' + lines + '</svg>' + cells + '</div>';
    return h + '<p class="mut sm c">Kademeler rekor dalgayla açılır · tek araştırma sırası · Kut Ağacı ayrı</p>';
  }
  function rsSheet(k) {
    var n = KY.RSN[k]; if (!n) return; var l = KY.rsLv(st, k), mx = l >= n.mx, c = KY.rsCost(st, k), why = KY.rsCan(st, k), q = KY.rsState(st).q, run = q && q.k === k, m = KY.matState(st), now = Date.now();
    var tr = KY.RS.filter(function (t) { return t.k === n.tr; })[0];
    var req = '<li class="' + ((st.maxWave || 1) >= KY.RSG[n.r] ? 'ok' : 'no') + '">Rekor dalga ' + KY.RSG[n.r] + '</li>' +
      n.req.map(function (r) { var ok = KY.rsLv(st, r[0]) >= r[1]; return '<li class="' + (ok ? 'ok' : 'no') + '">' + KY.RSN[r[0]].n + ' Sv ' + r[1] + '</li>'; }).join('');
    var cost = mx ? '' : '<div class="rscost"><span class="' + (st.akce < c.akce ? 'no' : '') + '"><i class="ic-akce"></i>' + nf(c.akce) + '</span><span class="' + ((st.bey.demir || 0) < c.dm ? 'no' : '') + '"><img class="ii" src="' + imgSrc('ikon_demir') + '" alt="">' + nf(c.dm) + '</span>' +
      (c.tas ? '<span class="' + (m.tas < c.tas ? 'no' : '') + '">' + micon('tas', 16) + c.tas + '</span>' : '') + '<span>⧗ ' + fmtD(c.secs) + '</span></div>';
    var btn = mx ? '<button type="button" class="big" disabled>En üst seviye</button>' :
      run ? '<div class="ktq"><div><small>Araştırılıyor</small><u><i data-kbar="' + q.end + '" data-kdur="' + (q.end - (q.st || now)) + '"></i></u><small class="gold" data-kend="' + q.end + '">' + fmtT((q.end - now) / 1000) + '</small></div><button type="button" class="big ghost sm2" data-rsx>İptal<br><small>tam iade</small></button></div>' :
      '<button type="button" class="big" data-rsgo="' + k + '"' + (why ? ' disabled' : '') + '>' + (why ? RSWHY[why] || why : 'Araştır · Sv ' + (l + 1)) + '</button>';
    sheet('<div class="hd rssh">' + rsIco(n, 76) + '<div><h2>' + n.n + '</h2><p class="mut">' + tr.n + ' · ' + ROMAN[n.r] + '. kademe · Sv ' + l + '/' + n.mx + '</p></div></div>' +
      '<div class="rseff"><div><small>Şimdi</small><b>' + (l ? rsEffTxt(n, l) : '—') + '</b></div>' + (mx ? '' : '<div><small>Sv ' + (l + 1) + '</small><b class="gold">' + rsEffTxt(n, l + 1) + '</b></div>') + '</div>' +
      '<h3 class="sub">Gerekenler</h3><ul class="rsreq">' + req + '</ul>' + cost + btn, 'rs' + k);
  }
  function rsIdle() { var t = Date.now(); if (t - rsIdleT > 2000) { rsIdleT = t; rsIdleV = KY.rsAny(st); } return rsIdleV; }
  var rsIdleT = 0, rsIdleV = false;
  function biCell(it, slot, attr) {
    if (!it) return '<button type="button" class="bslot em"' + (attr || '') + '><img src="' + imgSrc(KY.BSBY[slot].img) + '" alt=""><small>' + KY.BSBY[slot].n + '</small></button>';
    return '<button type="button" class="bslot q' + it.q + '" data-bi="' + it.id + '"><img src="' + imgSrc(KY.BSBY[it.s].img) + '" alt="">' + (it.up ? '<em>+' + it.up + '</em>' : '') + '<small>' + KY.BQ[it.q].n + '</small></button>';
  }
  function auraTxt(it) { var S = KY.BSBY[it.s], v = KY.biAura(it); return S.t + ' +%' + (Math.round(v * 1000) / 10).toString().replace('.', ','); }
  function beyPic(s) { var y = st.bey; return '<span class="pic pd full" style="width:' + s + 'px;height:' + s + 'px"><img src="' + imgSrc(y.img) + '" alt=""></span>'; }
  function renderBey() {
    var btab = '<div class="tabs">' + [['bey', 'Bey'], ['rs', 'Araştırma']].map(function (x) { return '<button type="button" data-btab="' + x[0] + '"' + (beyTab === x[0] ? ' class="on"' : '') + '>' + x[1] + (x[0] === 'rs' && !KY.rsState(st).q && rsIdle() ? ' <i class="dot"></i>' : '') + '</button>'; }).join('') + '</div>';
    if (beyTab === 'rs') return setT($('v-bey'), btab + rsHtml());
    var y = st.bey, rk = KY.beyRank(st), b = KY.bonus(st);
    var eq = KY.BSLOT.map(function (S) { return biCell(y.eq[S.k], S.k); }).join('');
    var au = {}; KY.BSLOT.forEach(function (S) { var it = y.eq[S.k]; if (it) au[S.t] = (au[S.t] || 0) + KY.biAura(it); });
    var aus = Object.keys(au).map(function (k) { return '<span>' + k + ' <b>+%' + (Math.round(au[k] * 1000) / 10).toString().replace('.', ',') + '</b></span>'; }).join('');
    var sk = KY.BSK.map(function (s) {
      var lv = y.sk[s.k] || 0, have = y.kit[s.k] || 0, need = KY.skNeed(lv), ok = have >= need;
      return '<div class="bsk' + (lv ? '' : ' lk') + '">' + ssvg(s.k, 34) + '<div><b>' + s.n + (lv ? ' <i>Sv ' + lv + '</i>' : '') + '</b><small>' + s.d + ' · ' + s.cd + ' sn</small><small class="kt">' + ssvg('kitap', 14) + ' ' + have + '/' + need + ' kitap</small></div>' +
        '<button type="button" class="kb" data-bk="' + s.k + '"' + (ok ? '' : ' disabled') + '>' + (lv ? 'Kitap bas' : 'Öğren') + '</button></div>';
    }).join('');
    var bag = y.bag.slice().sort(function (a, c) { return KY.biScore(c) - KY.biScore(a); });
    var bagH = bag.length ? bag.map(function (it) { var cur = y.eq[it.s], better = !cur || KY.biScore(it) > KY.biScore(cur); return biCell(it).replace('class="bslot', 'class="bslot' + (better ? ' up' : '')); }).join('') : '<p class="mut sm">Çanta boş.</p>';
    setT($('v-bey'), btab + '<div class="bhd"><button type="button" class="bp" data-bprof>' + beyPic(84) + '</button><div><h2>' + esc(y.n) + ' <small class="rk">' + rk.n + '</small></h2>' +
      '<p class="mut sm">Saldırı ' + nf(KY.beyAtk(st)) + ' · Güç ' + nf(gp(KY.beyPower(st))) + (rk.next ? ' · Ün ' + rk.p + '/' + rk.next : ' · Ün ' + rk.p) + '</p>' +
      '<p class="sm"><img class="ii" src="' + imgSrc('ikon_demir') + '" alt="">' + nf(y.demir) + ' erime puanı · ' + ssvg('kitap', 16) + ' ' + Object.keys(y.kit).reduce(function (a, k) { return a + y.kit[k]; }, 0) + ' kitap</p></div></div>' +
      '<div class="bgrid">' + eq + '</div>' + (aus ? '<div class="baura">' + aus + '</div>' : '') +
      '' +
      '<h3>Beceriler</h3><div class="bsks">' + sk + '</div>' +
      '<h3>Çanta <small class="mut">' + y.bag.length + '/' + KY.bagCap(st) + '</small></h3>' +
      '<div class="row2"><button type="button" class="big ghost sm2" data-bauto>' + (y.autoEq ? '✓ Daha iyisini otomatik kuşan' : 'Otomatik kuşanma kapalı') + '</button><button type="button" class="big ghost sm2" data-bsa' + (bag.some(function (x) { return x.q <= 2; }) ? '' : ' disabled') + '>Basit · Sağlam · Nadir’i erit</button></div>' +
      '<div class="bbag">' + bagH + '</div>');
  }
  function beyItemSheet(id) {
    var y = st.bey, it = KY.beyFind(st, id); if (!it) { closeSheet(); return; }
    var S = KY.BSBY[it.s], on = y.eq[it.s] === it, cur = y.eq[it.s], c = KY.upCost(st, it), can = y.demir >= c.demir;
    var cmp = '';
    if (!on && cur) { var da = KY.biAtk(it, st) - KY.biAtk(cur, st), dv = KY.biAura(it) - KY.biAura(cur); cmp = '<p class="sm">Kuşanılana göre: saldırı <b class="' + (da >= 0 ? 'gold' : 'neg') + '">' + (da >= 0 ? '+' : '−') + nf(Math.abs(da)) + '</b> · ' + S.t.toLowerCase() + ' <b class="' + (dv >= 0 ? 'gold' : 'neg') + '">' + (dv >= 0 ? '+' : '−') + '%' + (Math.round(Math.abs(dv) * 1000) / 10).toString().replace('.', ',') + '</b></p>'; }
    sheet('<div class="hd"><span class="bslot big1 q' + it.q + '"><img src="' + imgSrc(S.img) + '" alt="">' + (it.up ? '<em>+' + it.up + '</em>' : '') + '</span><div><h2 style="color:' + BQC[it.q] + '">' + biName(it) + (it.up ? ' +' + it.up : '') + '</h2><p class="mut">' + (on ? 'Kuşanılı' : 'Çantada') + '</p>' +
      '<p>Bey saldırısı <b>+' + nf(KY.biAtk(it, st)) + '</b></p><p>' + auraTxt(it) + '</p></div></div>' + cmp +
      '<button type="button" class="big" data-bup="' + it.id + '"' + (can ? '' : ' disabled') + '>+' + (it.up + 1) + ' bas · <img class="ii" src="' + imgSrc('ikon_demir') + '" alt="">' + nf(c.demir) + ' erime puanı</button>' +
      '<p class="mut sm">Erime puanı eşya eriterek gelir · her artı +%' + Math.round(KY.P.beyUp * 100) + ' saldırı</p>' +
      (on ? '' : '<div class="row2"><button type="button" class="big alt" data-beq="' + it.id + '">Kuşan</button><button type="button" class="big ghost" data-bsell="' + it.id + '">Erit · +' + KY.biSalv(it) + ' puan</button></div>'), 'bi' + id);
  }
  function beyProfSheet() {
    var y = st.bey;
    sheet('<h2>Bey profili</h2><label class="mut sm" for="bn">Adı</label><input id="bn" class="kin" maxlength="16" value="' + esc(y.n) + '"><p class="mut sm">Görünüm</p><div class="bports">' +
      KY.BPORT.map(function (k) { return '<button type="button" class="bport' + (y.img === k ? ' on' : '') + '" data-bport="' + k + '"><span class="pic full"><img src="' + imgSrc(k) + '" alt=""></span></button>'; }).join('') +
      '</div><div class="stats"><span><small>Ün</small><b>' + KY.beyRank(st).n + '</b></span><span><small>Eşya</small><b>' + nf(y.got) + '</b></span><span><small>Eritilen</small><b>' + nf(y.sal) + '</b></span><span><small>Beceri</small><b>' + KY.BSK.reduce(function (a, s) { return a + (y.sk[s.k] || 0); }, 0) + '</b></span><span><small>Saldırı</small><b>' + nf(KY.beyAtk(st)) + '</b></span></div>' +
      '<p class="mut sm">Er → Alp → Batur → Tarhan → Yabgu → Kağan</p><button type="button" class="big" data-bsave>Kaydet</button>');
  }
  function beyFeed(L) {
    L.bey.forEach(function (it) { if (!it.eqd && !it.melt && it.q >= 2) beyNew++; if (it.q >= 2 || it.eqd) feed('<span class="up q' + (it.q >= 4 ? 2 : it.q >= 2 ? 1 : 0) + '"><img src="' + imgSrc(KY.BSBY[it.s].img) + '" alt="" style="width:22px;height:22px"><b style="color:' + BQC[it.q] + '">' + biName(it) + '</b><small>' + (it.eqd ? 'Bey kuşandı' : 'Bey çantası') + '</small></span>', it.q >= 2 ? 3500 : 2600); });
    L.kit.forEach(function (k) { beyNew++; feed('<span class="up lvup">' + ssvg('kitap', 22) + '<b>Kitap: ' + KY.BSKBY[k].n + '</b><small>nadir</small></span>', 4000); buzz([10, 30, 10]); });
  }

  /* ---------- görünüm, pencere, uyarı ---------- */
  function go(v) {
    view = v; D.querySelectorAll('.view').forEach(function (e) { e.classList.toggle('on', e.id === 'v-' + v); });
    D.querySelectorAll('#nav button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); });
    if (v === 'haz') { hazNew = 0; hazDrops = 0; }
    if (v === 'bey') beyNew = 0;
    refresh(); if (v === 'akin') setTimeout(resize, 0);
  }
  function refresh() { renderTop(); if (view === 'kah') renderKah(); else if (view === 'haz') renderHaz(); else if (view === 'kur') renderKur(); else if (view === 'etk') renderEtk(); else if (view === 'mey') renderMey(); else if (view === 'bey') renderBey(); else renderSquad(); }
  var sheetK = null;
  function sheet(h, k) { var s = $('sheet'), oc = s.firstChild, keep = !s.hidden && k && sheetK === k && oc ? oc.scrollTop : 0; sheetK = k || null; s.innerHTML = '<div class="card"><button type="button" class="x" data-close aria-label="Kapat">✕</button>' + h + '</div>'; s.hidden = false; if (keep) s.firstChild.scrollTop = keep; }
  function closeSheet() { $('sheet').hidden = true; sheetK = null; }
  var toT = null;
  function toast(h) { var t = $('toast'); t.innerHTML = h; t.hidden = false; clearTimeout(toT); toT = setTimeout(function () { t.hidden = true; }, 3200); }

  D.addEventListener('click', function (ev) {
    var t = ev.target, b;
    if (passive) { if (t.closest('[data-here]')) location.reload(); ev.preventDefault(); ev.stopPropagation(); return; }
    if ((b = t.closest('#nav [data-v]'))) { buzz(); go(b.dataset.v); return; }
    if ((b = t.closest('[data-go]'))) { closeSheet(); go(b.dataset.go); return; }
    if (t.id === 'sheet' || t.closest('[data-close]')) { closeSheet(); return; }
    if ((b = t.closest('#b-auto'))) { st.auto = !st.auto; buzz(); save(); renderTop(); return; }
    if ((b = t.closest('#b-hiz'))) { st.spd = nextSpd(); spdT = 0; curSpd = effSpd(); buzz(); save(); renderTop(); if (st.spd === 'oto') toast('Oto hız: sen çok güçlüysen 3×’e kadar hızlanır, denk savaşta yavaşlar.'); return; }
    if ((b = t.closest('#vs'))) { buzz(); vsSheet(); return; }
    if ((b = t.closest('[data-etab]'))) { etkTab = b.dataset.etab; buzz(); renderEtk(); $('v-etk').scrollTop = 0; return; }
    if ((b = t.closest('[data-toy]')) && !b.disabled) { var tr = KY.toyClaim(st); if (tr) { save(); rwSheet('Toy · ' + (tr.day + 1) + '. gün', rwChips(tr)); refresh(); } return; }
    if ((b = t.closest('[data-hr]')) && !b.disabled) { startMode(KY.hrBattle(st)); return; }
    if ((b = t.closest('[data-avc]'))) { var ar2 = KY.avClaim(st); if (ar2) { save(); rwSheet('Av Mevsimi · ' + ar2.length + ' kademe', ar2.map(rwChips).join('')); refresh(); } return; }
    if ((b = t.closest('[data-bs]')) && !b.disabled) { var bq = b.dataset.bs.split(':'), br = KY.bsAnswer(st, +bq[0], +bq[1]); if (br) { buzz(br.ok ? [15, 30, 15] : 30); toast(br.ok ? 'Doğru · <i class="ic-akce"></i>+' + nf(br.rw.akce) : 'Yanlış'); save(); renderEtk(); if (br.all) rwSheet('Bilge: 3/3', rwChips(br.all)); renderTop(); } return; }
    if ((b = t.closest('[data-kz]')) && !b.disabled) { var kr = KY.kzDig(st, +b.dataset.kz); if (kr) { save(); renderEtk(); renderTop();
        if (kr.c === 'e') { var ee = KY.ESBY[kr.eser]; rwSheet(ee.n, '<span class="chip">' + esIcon(kr.eser, 26) + '<b>' + (kr.lv ? 'Müzede ' + kr.lv + '★ · ' + ee.t + ' +%' + pctV(ee.v * kr.lv) : 'Tam: +2 tuğ') + '</b></span>'); }
        else if (kr.c === 't') { buzz(6); toast('Eser ' + kr.dist + ' adım uzakta'); } else { buzz([10, 20, 10]); toast(rwChips(kr.rw)); } } return; }
    if ((b = t.closest('[data-ul]')) && !b.disabled) { if (KY.ulSend(st, +b.dataset.ul)) { buzz(10); save(); renderEtk(); } return; }
    if ((b = t.closest('[data-ulc]')) && !b.disabled) { var ur = KY.ulClaim(st, +b.dataset.ulc); if (ur) { save(); rwSheet('Ulak döndü', rwChips(ur)); refresh(); } return; }
    if ((b = t.closest('[data-km]')) && !b.disabled) { var kmr = KY.kmClaim(st); if (kmr) { save(); rwSheet('Kımız Şöleni', rwChips(kmr)); refresh(); } return; }
    if ((b = t.closest('[data-bol]')) && !b.disabled) { startMode(KY.bolBattle(st)); return; }
    if ((b = t.closest('[data-btab]'))) { beyTab = b.dataset.btab; buzz(); renderBey(); $('v-bey').scrollTop = 0; return; }
    if ((b = t.closest('[data-rtab]'))) { rsTab = b.dataset.rtab; buzz(); renderBey(); return; }
    if ((b = t.closest('[data-rsn]'))) { buzz(); rsSheet(b.dataset.rsn); return; }
    if ((b = t.closest('[data-rsgo]')) && !b.disabled) { var rk = b.dataset.rsgo; if (KY.rsStart(st, rk)) { buzz([15, 30]); toast('Araştırma başladı: ' + KY.RSN[rk].n); rsIdleT = 0; save(); refresh(); rsSheet(rk); } return; }
    if ((b = t.closest('[data-rsx]'))) { var rq = KY.rsState(st).q; if (KY.rsCancel(st)) { toast('Araştırma iptal edildi, her şey iade'); rsIdleT = 0; save(); refresh(); if (sheetK === 'rs' + rq.k) rsSheet(rq.k); } return; }
    if ((b = t.closest('[data-ktab]'))) { kurTab = b.dataset.ktab; buzz(); renderKur(); return; }
    if ((b = t.closest('[data-kt]')) && !b.disabled) { if (KY.ktStart(st, b.dataset.kt)) { buzz([15, 30]); toast('Araştırma başladı: ' + KY.KTN[b.dataset.kt].n); save(); refresh(); } return; }
    if ((b = t.closest('[data-ktx]'))) { if (KY.ktCancel(st)) { toast('Araştırma iptal edildi, her şey iade'); save(); refresh(); } return; }
    if ((b = t.closest('[data-mtab]'))) { meyTab = b.dataset.mtab; buzz(); renderMey(); return; }
    if ((b = t.closest('[data-mt]'))) { closeSheet(); var mt = b.dataset.mt; if (EVN[mt] || mt === 'hub') { etkTab = mt; go('etk'); } else { meyTab = mt; go('mey'); } return; }
    if ((b = t.closest('[data-kule]')) && !b.disabled) { startMode(KY.kuleBattle(st)); return; }
    if ((b = t.closest('[data-zd]')) && !b.disabled) { var zs = $('zset'); startMode(KY.zdBattle(st, b.dataset.zd, zs ? zs.value : 'alp')); return; }
    if ((b = t.closest('[data-eb]')) && !b.disabled) { startMode(KY.ebBattle(st)); return; }
    if ((b = t.closest('[data-yurt]')) && !b.disabled) { startMode(KY.yurtBattle(st, b.dataset.yurt)); return; }
    if ((b = t.closest('[data-ach]')) && !b.disabled) { var ac = KY.achClaim(st, b.dataset.ach); if (ac) { buzz([15, 30, 15]); toast('Başarım: +' + ac.tug + ' tuğ'); save(); refresh(); questSheet(); } return; }
    if ((b = t.closest('[data-lg]'))) { buzz(); itemSheet(b.dataset.lg); return; }
    if ((b = t.closest('[data-bi]'))) { buzz(); beyItemSheet(+b.dataset.bi); return; }
    if ((b = t.closest('[data-bup]')) && !b.disabled) { if (KY.beyUpgrade(st, +b.dataset.bup)) { buzz(8); save(); beyItemSheet(+b.dataset.bup); refresh(); } return; }
    if ((b = t.closest('[data-beq]'))) { if (KY.beyEquip(st, +b.dataset.beq)) { buzz(10); save(); closeSheet(); refresh(); if (B && !B.done && !B.mode) startWave(); } return; }
    if ((b = t.closest('[data-bsell]'))) { var sg = KY.beySell(st, +b.dataset.bsell); if (sg) { buzz(6); toast('+' + sg + ' erime puanı'); save(); closeSheet(); refresh(); } return; }
    if ((b = t.closest('[data-bsa]')) && !b.disabled) { if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = 'Emin misin? · tekrar bas'; return; } var sa = KY.beySellAll(st, 2); buzz(10); toast('+' + sa + ' erime puanı'); save(); refresh(); return; }
    if ((b = t.closest('[data-bauto]'))) { st.bey.autoEq = !st.bey.autoEq; buzz(); save(); refresh(); return; }
    if ((b = t.closest('[data-bk]')) && !b.disabled) { var bkk = b.dataset.bk; if (KY.beyBook(st, bkk)) { buzz([15, 30, 15]); toast(KY.BSKBY[bkk].n + ' Sv ' + st.bey.sk[bkk]); save(); refresh(); if (B && !B.done && !B.mode) startWave(); } return; }
    if ((b = t.closest('[data-bprof]'))) { buzz(); beyProfSheet(); return; }
    if ((b = t.closest('[data-bport]'))) { st.bey.img = b.dataset.bport; buzz(); save(); beyProfSheet(); refresh(); return; }
    if ((b = t.closest('[data-bsave]'))) { var nm = ($('bn').value || '').trim().slice(0, 16); if (nm) st.bey.n = nm; save(); closeSheet(); refresh(); return; }
    if ((b = t.closest('[data-sku]')) && !b.disabled) { var sp = b.dataset.sku.split(':'); if (KY.skUp(st, sp[0], +sp[1])) { buzz(8); save(); heroSheet(sp[0]); refresh(); if (B && !B.done && !B.mode) startWave(); } return; }
    if ((b = t.closest('[data-h]'))) { buzz(); heroSheet(b.dataset.h); return; }
    if ((b = t.closest('[data-hl]')) && !b.disabled) { if (KY.levelUp(st, b.dataset.hl)) { buzz(6); save(); heroSheet(b.dataset.hl); refresh(); } return; }
    if ((b = t.closest('[data-hs]')) && !b.disabled) { if (KY.starUp(st, b.dataset.hs)) { buzz([20, 40, 30]); toast('★ ' + KY.HBY[b.dataset.hs].n + ' ' + st.heroes[b.dataset.hs].st + ' yıldız oldu'); save(); heroSheet(b.dataset.hs); refresh(); } return; }
    if ((b = t.closest('[data-ht]')) && !b.disabled) { if (KY.toggleTeam(st, b.dataset.ht)) { buzz(); save(); heroSheet(b.dataset.ht); refresh(); if (B && !B.done && !B.mode) startWave(); } else toast('Takımda en az 1 kahraman kalmalı.'); return; }
    if ((b = t.closest('[data-ar]')) && !b.disabled) { startMode(KY.arenaBattle(st, +b.dataset.ar)); return; }
    if ((b = t.closest('[data-arc]')) && !b.disabled) { var rw = KY.arenaClaim(st); if (rw) { buzz(10); toast('+' + rw.tug + ' tuğ · +' + nf(rw.akce) + ' akçe'); save(); refresh(); } return; }
    if ((b = t.closest('[data-arr]'))) { KY.arenaRefresh(st); buzz(); save(); refresh(); return; }
    if ((b = t.closest('[data-reb]')) && !b.disabled) {
      if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.innerHTML = 'Emin misin? Dalga 1’e dönülür · tekrar bas'; return; }
      var gk = KY.rebirth(st); if (gk) { buzz([20, 40, 60]); save(); startWave(); toast('Yeniden doğdun: +' + gk + ' Kut. Güç ve akçe +%' + st.kut * Math.round(KY.P.kutV * 100)); refresh(); }
      return;
    }
    if ((b = t.closest('#q-main'))) { buzz(); var qq = KY.quest(st); if (qq.done) { var qr = KY.questClaim(st); toast('Görev tamam: ' + (qr.tug ? '+' + qr.tug + ' tuğ ' : '') + (qr.akce ? '+' + nf(qr.akce) + ' akçe' : '')); buzz([15, 30, 15]); save(); refresh(); } else questSheet(); return; }
    if ((b = t.closest('#q-day'))) { buzz(); questSheet(); return; }
    if ((b = t.closest('[data-qall]')) && !b.disabled) { var ta2 = KY.claimAll(st); if (ta2.n) { buzz([15, 30, 15]); toast(ta2.n + ' ödül: ' + (ta2.tug ? '+' + ta2.tug + ' tuğ ' : '') + (ta2.akce ? '+' + nf(ta2.akce) + ' akçe' : '')); save(); refresh(); questSheet(); } return; }
    if ((b = t.closest('[data-qc]'))) { var q2 = KY.questClaim(st); if (q2) { buzz([15, 30, 15]); save(); refresh(); questSheet(); } return; }
    if ((b = t.closest('[data-wq]')) && !b.disabled) { var wr = KY.weeklyClaim(st, b.dataset.wq); if (wr) { buzz([15, 30, 15]); toast('+' + wr.tug + ' tuğ'); save(); refresh(); questSheet(); } return; }
    if ((b = t.closest('[data-dq]')) && !b.disabled) { var dr = KY.dailyClaim(st, b.dataset.dq); if (dr) { buzz([15, 30, 15]); toast((dr.tug ? '+' + dr.tug + ' tuğ ' : '') + (dr.akce ? '+' + nf(dr.akce) + ' akçe' : '')); save(); refresh(); questSheet(); } return; }
    if ((b = t.closest('#lootc'))) { buzz(); go('haz'); return; }
    if ((b = t.closest('#b-help'))) { buzz(); helpSheet(); return; }
    if ((b = t.closest('[data-it]'))) { buzz(); itemSheet(b.dataset.it); return; }
    if ((b = t.closest('[data-kod]'))) { codeSheet(); return; }
    if ((b = t.closest('[data-kcp]'))) { var ta = $('kc'); try { navigator.clipboard.writeText(ta.value).then(function () { toast('Kod kopyalandı.'); }, function () { ta.select(); toast('Kodu seçtim, elle kopyala.'); }); } catch (e) { ta.select(); } return; }
    if ((b = t.closest('[data-off]'))) { st.offMode = b.dataset.off; buzz(); save(); renderKur(); return; }
    if ((b = t.closest('[data-kld]'))) {
      var o = readCode($('ki').value), m = $('km');
      if (!o) { m.textContent = 'Kod geçersiz.'; return; }
      if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = 'Şimdiki oyunun yerine geçecek · tekrar bas'; m.textContent = 'Koddaki oyun: dalga ' + (o.maxWave || 1) + ', ' + nf(o.kills || 0) + ' canavar.'; return; }
      o.t = Date.now(); closeSheet(); adopt(o, 'Kayıt yüklendi.'); CL.last = ''; cloudSave(); return; // koddan gelen kayda çevrim dışı süre verilmez (öteki cihaz da oynuyor olabilir)
    }
    if ((b = t.closest('[data-sum]')) && !b.disabled) {
      var r = KY.summon(st, +b.dataset.sum); if (!r) return; lastSum = r; buzz([15, 30, 15]);
      var nw = r.filter(function (x) { return x.isNew; }).length; if (nw) toast(nw + ' yeni kahraman katıldı. Takıma almak için Kahramanlar’a bak.');
      save(); renderKur(); renderTop(); return;
    }
  });
  var sq = $('squad');
  sq.addEventListener('pointerdown', function (ev) { var b = ev.target.closest('[data-lv]'); if (!b) return; ev.preventDefault(); holdStart(b.dataset.lv); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (n) { sq.addEventListener(n, holdEnd); });
  sq.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });

  D.addEventListener('visibilitychange', function () {
    if (passive) return;
    if (D.hidden) { if (st.t <= Date.now()) st.t = Date.now(); persist(); cloudSave(); }
    else { lockTake(); catchUp(); refresh(); last = 0; }
  });
  W.addEventListener('pagehide', function () { if (!passive) { save(); cloudSave(); } });
  W.addEventListener('resize', function () { setTimeout(resize, 50); });
  setInterval(function () {
    if (!st) return; var rd = KY.rsTick(st); if (rd) { buzz([20, 40, 20]); toast('Araştırma tamam: ' + KY.RSN[rd.k].n + ' Sv ' + rd.lv); rsIdleT = 0; save(); refresh(); if (sheetK === 'rs' + rd.k) rsSheet(rd.k); return; }
    var done = KY.ktTick(st); if (done) { buzz([20, 40, 20]); toast('Kut Ağacı: ' + KY.KTN[done.k].n + ' Sv ' + done.lv); save(); refresh(); return; }
    var now = Date.now(), rr = false; D.querySelectorAll('[data-kend]').forEach(function (e) { var l = +e.dataset.kend - now; if (l <= 0 && view === 'etk') rr = true; e.textContent = fmtT(l / 1000); });
    if (rr) { renderEtk(); renderTop(); return; }
    D.querySelectorAll('[data-kbar]').forEach(function (e) { var d = +e.dataset.kdur || 1; e.style.width = Math.min(100, Math.max(0, 100 - (+e.dataset.kbar - now) / d * 100)).toFixed(1) + '%'; });
  }, 1000);
  setInterval(function () { if (!passive && !D.hidden) lockTake(); save(); }, 5000); setInterval(cloudSave, 30000);

  load(); resize(); startWave(); refresh(); requestAnimationFrame(frame); cloudInit();
  try { if (!localStorage.getItem('kurtyolu_yardim')) { localStorage.setItem('kurtyolu_yardim', '1'); if ($('sheet').hidden) helpSheet(); } } catch (e) {}
  W.__ky = { st: function () { return st; }, save: save, go: go, wave: startWave };
})();
