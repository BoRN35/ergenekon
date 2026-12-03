/* Ötüken – Kut ve Kağanlık · arayüz: kayıt (çoklu sekme kilidi, yedek), oyun döngüsü, savaş sahnesi (canvas), paneller.
   Hesap motor.js'te (KM); bu dosya yalnız gösterir ve oyuncunun seçimini motora iletir. Claude, 3 Aralık 2026. */
(function () {
  'use strict';
  var V = window.KV, KM = window.KM, IMG = '../assets/img/', KEY = V.anahtar, YEDEK = KEY + '_yedek', KILIT = KEY + '_kilit';
  var st = null, R = KM.rng((Date.now() & 0xffffff) + 7), gorunum = 'savas', pasif = false, sekmeId = Math.random().toString(36).slice(2);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sayi(n) {
    n = Math.floor(n || 0); var a = Math.abs(n);
    if (a < 10000) return n.toLocaleString('tr-TR');
    var b = [[1e12, ' Tn'], [1e9, ' Mr'], [1e6, ' Mn'], [1e3, ' B']];
    for (var i = 0; i < b.length; i++) if (a >= b[i][0]) return (n / b[i][0]).toLocaleString('tr-TR', { maximumFractionDigits: a / b[i][0] < 100 ? 1 : 0 }) + b[i][1];
    return String(n);
  }
  function yuzde(x) { return '%' + (x * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 }); }
  function sure(s) { s = Math.floor(s); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + ' sa ' + m + ' dk' : m ? m + ' dk ' + (s % 60) + ' sn' : s + ' sn'; }
  function ozDeger(k, v) { return V.yuzdeOzellik[k] ? yuzde(v) : sayi(v); }

  /* ---------- simgeler (tamga ve motif çizgileri; emoji yok) ---------- */
  var S = {
    savas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 4l9 9M4 4h4M4 4v4M20 4l-9 9M20 4h-4M20 4v4M8 15l-4 4M16 15l4 4M6.5 13.5l4 4M17.5 13.5l-4 4"/></svg>',
    karakter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2l3 4h-6zM6 10a6 6 0 0112 0v5H6zM6 15l-1 5h14l-1-5M10 10v3M14 10v3"/></svg>',
    envanter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 7V5a4 4 0 018 0v2M4 7h16l-1 13H5zM9 12l3 3 3-3"/></svg>',
    harita: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/></svg>',
    gorev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 3h11a2 2 0 012 2v14a2 2 0 01-2 2H6zM6 3a2 2 0 00-2 2v1h2M9 8h7M9 12h7M9 16h4"/></svg>',
    daha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l3 3-3 3-3-3zM12 15l3 3-3 3-3-3zM3 12l3-3 3 3-3 3zM15 12l3-3 3 3-3 3z"/></svg>',
    tamga: '<svg class="tamga" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v18M6 7c0 4 12 4 12 0M6 17c0-4 12-4 12 0"/></svg>',
    tamgaOk: '<svg class="tamga bitti" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l9 9-9 9-9-9z M8 12l3 3 5-6"/></svg>',
    akce: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#d9b46a" stroke="#82561c" stroke-width="2"/><rect x="9.5" y="9.5" width="5" height="5" fill="#82561c"/></svg>',
    kut: '<svg viewBox="0 0 24 24"><path d="M12 2l4 8-4 12-4-12z" fill="#7fe0d6" stroke="#1d5a66" stroke-width="1.5"/></svg>',
    hilal: '<svg viewBox="0 0 24 24"><path d="M16 4a8 8 0 1 0 0 16a10 10 0 0 1 0-16z" fill="#d9b46a"/></svg>',
    oynat: '<svg viewBox="0 0 24 24" fill="#f2d896"><path d="M7 4l13 8-13 8z"/></svg>',
    dur: '<svg viewBox="0 0 24 24" fill="#f2d896"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>',
    yetenek: '<svg viewBox="0 0 24 24" fill="none" stroke="#7fe0d6" stroke-width="2"><path d="M13 2L5 14h6l-1 8 8-12h-6z"/></svg>'
  };

  /* ================= KAYIT ================= */
  function oku(k) { try { var t = localStorage.getItem(k); return t ? JSON.parse(t) : null; } catch (e) { return null; } }
  function yukle() {
    var s = KM.normalize(oku(KEY));
    if (!s) { s = KM.normalize(oku(YEDEK)); if (s) bildir('Kayıt okunamadı; yedekten açıldı.'); }
    return s;
  }
  var sonYedek = 0;
  function kaydet(zorla) {
    if (!st || pasif) return;
    if (!kilitBenim()) { pasifOl(); return; }
    try {
      localStorage.setItem(KEY, JSON.stringify(st));
      if (zorla || Date.now() - sonYedek > 300000) { localStorage.setItem(YEDEK, JSON.stringify(st)); sonYedek = Date.now(); }
    } catch (e) { bildir('Kayıt yazılamadı: depolama dolu olabilir.'); }
  }
  // çoklu sekme: en son açılan sekme oynar, diğeri durur (aynı kaydın iki yerden yazılıp ilerlemenin çift sayılmasını önler)
  function kilitAl() { try { localStorage.setItem(KILIT, JSON.stringify({ id: sekmeId, t: Date.now() })); } catch (e) {} }
  function kilitBenim() { var k = oku(KILIT); return !k || k.id === sekmeId; }
  function pasifOl() {
    if (pasif) return; pasif = true;
    pencere('<h2>Oyun başka sekmede açık</h2><p>İlerlemenin iki kez sayılmaması için bu sekme durduruldu.</p><button class="dg" data-a="burada" style="width:100%">Burada devam et</button>', true);
  }
  window.addEventListener('storage', function (e) { if (e.key === KILIT && e.newValue && JSON.parse(e.newValue).id !== sekmeId) pasifOl(); });

  /* ================= SES (isteğe bağlı) ================= */
  var ac = null;
  function ses(tip) {
    if (!st || !st.ayar.ses) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var o = ac.createOscillator(), g = ac.createGain(), f = { vur: 180, kritik: 320, esya: 660, seviye: 520, olum: 90 }[tip] || 200;
      o.type = tip === 'esya' || tip === 'seviye' ? 'triangle' : 'square'; o.frequency.value = f; g.gain.value = .04;
      o.connect(g); g.connect(ac.destination); o.start(); g.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + (tip === 'seviye' ? .5 : .12)); o.stop(ac.currentTime + .5);
    } catch (e) {}
  }

  /* ================= BİLDİRİM VE PENCERE ================= */
  function bildir(t) {
    var a = $('#akis'); if (!a) { a = document.createElement('div'); a.id = 'akis'; document.body.appendChild(a); }
    var d = document.createElement('div'); d.className = 'not'; d.innerHTML = t; a.appendChild(d); setTimeout(function () { d.remove(); }, 2700);
    while (a.children.length > 4) a.firstChild.remove();
  }
  function pencere(html, kapatmaYok) {
    $('#kat').innerHTML = '<div class="ort"><div class="pen cer">' + (kapatmaYok ? '' : '<button class="kapat" data-a="kapat" aria-label="Kapat">×</button>') + html + '</div></div>';
  }
  function kapat() { $('#kat').innerHTML = ''; }

  /* ================= SINIF SEÇİMİ ================= */
  function sinifSec() {
    var h = '<h2>Yolunu seç</h2><p class="uyari" style="text-align:center">Sınıf sonradan değişmez.</p>';
    Object.keys(V.siniflar).forEach(function (k) {
      var C = V.siniflar[k];
      h += '<button class="bolge" style="width:100%;text-align:left;--renk:#1f2842" data-a="sinif" data-k="' + k + '"><img src="' + IMG + C.img + '.webp" alt="" style="width:56px;height:56px;object-fit:contain"><div><b style="color:var(--altin2)">' + C.n + '</b><br><small>' + C.d + '</small><br><small style="color:var(--tur2)">' + C.yetenekler.map(function (y) { return y.n; }).join(' · ') + '</small></div></button>';
    });
    pencere(h, true);
  }

  /* ================= OYUN DÖNGÜSÜ ================= */
  var oturum = { bas: Date.now(), ornek: [], son: [], dps: [] }, anim = { ev: [], yuz: [], dus: [], pAt: 0, eAt: 0, eOl: 0, flas: null };
  function dongu() {
    if (!st || pasif) return;
    var now = Date.now(), d = (now - st.t) / 1000;
    KM.gunluk(st, now);
    if (d > 15) { // sekme uyudu ya da arka planda kaldı: aynı hesapla toplu ilerlet
      var r = KM.cevrimdisi(st, now); if (r.sure > 60) raporGoster(r, 'Uzakta geçen süre'); kaydet(); ciz(); return;
    }
    if (d <= 0) return;
    st.t = now;
    var rap = KM.bosRapor(); rap.ev = [];
    KM.savasIlerle(st, d, R, rap);
    olaylar(rap, now);
    if (st.sv && st.sv.durdu && st.ayar.otoSavas) { bildir(esc(st.sv.durdu)); st.sv.durdu = ''; }
    if (rap.dur) bildir('<b style="color:' + V.kaliteler[st.ayar.durKalite].r + '">' + V.kaliteler[st.ayar.durKalite].n + '</b> ya da üstü eşya düştü: savaş durdu.');
    if (rap.yeniBolge !== undefined) bildir('Yeni bölge açıldı: <b>' + V.bolgeler[rap.yeniBolge].n + '</b>');
    if (rap.lvUp) { bildir('Seviye atladın: <b>' + st.lv + '</b> · +' + rap.lvUp * V.puanSeviyeBasi + ' özellik puanı'); ses('seviye'); anim.flas = { t: 'SEVİYE ' + st.lv, z: now }; }
  }
  function olaylar(rap, now) {
    var gec = 0;
    rap.ev.forEach(function (e) {
      if (e.t === 'vur') { anim.yuz.push({ x: .72, v: sayi(e.v), k: e.k, z: now + gec, r: e.k ? '#f2d896' : '#fff' }); anim.pAt = now + gec; gec += 90; ses(e.k ? 'kritik' : 'vur'); oturum.dps.push([now, e.v]); }
      else if (e.t === 'yara') { anim.yuz.push({ x: .26, v: '-' + sayi(e.v), z: now + gec, r: '#ff8a7a' }); anim.eAt = now + gec; }
      else if (e.t === 'iska') anim.yuz.push({ x: .72, v: 'ıska', z: now, r: '#a49b86' });
      else if (e.t === 'kac') anim.yuz.push({ x: .26, v: 'kaçındı', z: now, r: '#7fe0d6' });
      else if (e.t === 'yet') anim.yuz.push({ x: .3, v: e.n, z: now, r: '#7fe0d6', y: 1 });
      else if (e.t === 'iksir') anim.yuz.push({ x: .26, v: 'iksir', z: now, r: '#d8564a', y: 1 });
      else if (e.t === 'ofke') anim.flas = { t: 'ÖFKE!', z: now, r: '#d8564a' };
      else if (e.t === 'olum') { anim.flas = { t: 'Düştün… dinleniyorsun', z: now, r: '#d8564a' }; ses('olum'); }
      else if (e.t === 'oldu') { anim.eOl = now; anim.yuz.push({ x: .72, v: '+' + sayi(e.xp) + ' tecrübe', z: now + 150, r: '#d9b46a', y: 1 }); if (e.tip === 'boss') anim.flas = { t: 'ZAFER', z: now, r: '#f2d896' }; }
      else if (e.t === 'esya') { anim.dus.push({ q: e.q, z: now }); oturum.son.unshift({ q: e.q, n: e.n, z: now }); oturum.son.length = Math.min(oturum.son.length, 8); if (e.q >= 2) { ses('esya'); bildir('<b style="color:' + V.kaliteler[e.q].r + '">' + V.kaliteler[e.q].n + ' ' + esc(e.n) + '</b> düştü'); } }
    });
    if (anim.yuz.length > 40) anim.yuz.splice(0, anim.yuz.length - 40);
  }
  // saatlik kazanç: son 10 dakikanın örneklerinden
  function ornekAl() {
    if (!st) return; var n = Date.now();
    oturum.ornek.push([n, st.ist.xpTop, st.ist.akceTop, st.ist.oldur, st.say.esya || 0]);
    while (oturum.ornek.length > 2 && n - oturum.ornek[0][0] > 600000) oturum.ornek.shift();
    oturum.dps = oturum.dps.filter(function (x) { return n - x[0] < 10000; });
  }
  function saatlik() {
    var o = oturum.ornek; if (o.length < 2) return null; var a = o[0], b = o[o.length - 1], h = (b[0] - a[0]) / 3600000; if (h <= 0) return null;
    return { xp: (b[1] - a[1]) / h, akce: (b[2] - a[2]) / h, oldur: (b[3] - a[3]) / h, esya: (b[4] - a[4]) / h };
  }
  function dps() { var t = 0; oturum.dps.forEach(function (x) { t += x[1]; }); return t / 10; }

  /* ================= SAVAŞ SAHNESİ (canvas) ================= */
  var cv, cx, resim = {}, W = 0, H = 0, sonCiz = 0;
  function img(n) { if (!resim[n]) { var i = new Image(); i.src = IMG + n + '.webp'; resim[n] = i; } return resim[n]; }
  function boyut() { var r = cv.getBoundingClientRect(), p = Math.min(2, window.devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * p; cv.height = H * p; cx.setTransform(p, 0, 0, p, 0, 0); }
  function karart(h, f) { var n = parseInt(h.slice(1), 16), r = (n >> 16) * f, g = (n >> 8 & 255) * f, b = (n & 255) * f; return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')'; }
  function ciz() {
    if (!cx || !st) return; var now = Date.now(), A = st.ayar.animasyon, B = V.bolgeler[st.sec.b], sv = st.sv || {};
    var g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d1120'); g.addColorStop(.55, karart(B.renk, .75)); g.addColorStop(1, karart(B.renk, .35));
    cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    // uzak dağlar (bölgeye göre sabit biçim)
    var Rr = KM.rng(st.sec.b * 31 + 5);
    [[.52, .55, .45], [.62, .38, .7]].forEach(function (L, li) {
      cx.fillStyle = karart(B.renk, L[1]); cx.beginPath(); cx.moveTo(0, H);
      for (var x = 0; x <= W + 40; x += 40) cx.lineTo(x, H * L[0] - Rr() * H * .16 * (li ? .6 : 1));
      cx.lineTo(W, H); cx.fill();
    });
    cx.fillStyle = 'rgba(0,0,0,.35)'; cx.fillRect(0, H * .78, W, H * .22);
    // motif kuşağı
    cx.strokeStyle = 'rgba(184,138,74,.25)'; cx.beginPath(); for (var mx = 0; mx < W; mx += 16) { cx.moveTo(mx, H * .78); cx.lineTo(mx + 8, H * .78 - 5); cx.lineTo(mx + 16, H * .78); } cx.stroke();
    var s = Math.min(H * .58, W * .36), y0 = H * .8, nf = A ? Math.sin(now / 700) * 2 : 0;
    // oyuncu
    var pi = img(V.siniflar[st.sinif].img), pl = A && now - anim.pAt < 180 ? (1 - Math.abs(now - anim.pAt - 90) / 90) * 18 : 0, ph = A && now - anim.eAt < 160 ? 1 : 0;
    if (pi.complete && pi.naturalWidth) { cx.save(); if (sv.dinlen > 0) cx.globalAlpha = .55; cx.drawImage(pi, W * .26 - s / 2 + pl, y0 - s + nf, s, s * pi.naturalHeight / pi.naturalWidth > s ? s : s); if (ph) { cx.globalCompositeOperation = 'source-atop'; } cx.restore(); }
    // düşman
    var e = sv.e;
    if (e) {
      var ei = img(e.img), el = A && now - anim.eAt < 180 ? (1 - Math.abs(now - anim.eAt - 90) / 90) * 18 : 0, es = s * (e.tip === 'boss' ? 1.25 : e.tip === 'elit' ? 1.1 : 1);
      if (ei.complete && ei.naturalWidth) { cx.save(); cx.translate(W * .72 - el, 0); cx.scale(-1, 1); if (e.ofke) { cx.shadowColor = '#d8564a'; cx.shadowBlur = 18; } cx.drawImage(ei, -es / 2, y0 - es - nf, es, es); cx.restore(); }
    } else if (A && now - anim.eOl < 400) {
      cx.fillStyle = 'rgba(217,180,106,' + (1 - (now - anim.eOl) / 400) + ')'; cx.beginPath(); cx.arc(W * .72, y0 - s / 2, s * .35 * (now - anim.eOl) / 400 + 10, 0, 7); cx.fill();
    } else if (sv.dinlen > 0) {
      cx.fillStyle = '#a49b86'; cx.font = '14px Georgia,serif'; cx.textAlign = 'center'; cx.fillText('Dinleniyor…', W * .72, y0 - s / 2);
    }
    if (!A) { anim.yuz.length = 0; anim.dus.length = 0; return; }
    // hasar sayıları
    cx.textAlign = 'center';
    anim.yuz = anim.yuz.filter(function (f) {
      var t = (now - f.z) / 1000; if (t < 0) return true; if (t > 1.1) return false;
      cx.globalAlpha = Math.max(0, 1 - t / 1.1); cx.font = (f.k ? 'bold 24px' : f.y ? '600 13px' : 'bold 16px') + ' Georgia,serif';
      cx.lineWidth = 3; cx.strokeStyle = 'rgba(0,0,0,.8)'; var x = W * f.x + (f.y ? 0 : ((f.z % 7) - 3) * 6), y = H * .4 - t * 40 - (f.y ? 22 : 0);
      cx.strokeText(f.v, x, y); cx.fillStyle = f.r; cx.fillText(f.v, x, y); cx.globalAlpha = 1; return true;
    });
    // ganimet akışı: kalite renginde eşkenar dörtgen düşmandan üst çubuğa uçar
    anim.dus = anim.dus.filter(function (d) {
      var t = (now - d.z) / 900; if (t > 1) return false; var x = W * .72 - t * W * .5, y = y0 - s * .4 - Math.sin(t * Math.PI) * H * .3 - t * H * .2;
      cx.save(); cx.translate(x, y); cx.rotate(Math.PI / 4); cx.fillStyle = V.kaliteler[d.q].r; cx.shadowColor = V.kaliteler[d.q].r; cx.shadowBlur = d.q >= 2 ? 14 : 4; cx.fillRect(-6, -6, 12, 12); cx.restore(); return true;
    });
    if (anim.flas) {
      var ft = (now - anim.flas.z) / 1600; if (ft > 1) anim.flas = null; else {
        cx.globalAlpha = 1 - ft; cx.font = 'bold 28px Georgia,serif'; cx.lineWidth = 4; cx.strokeStyle = '#000'; cx.strokeText(anim.flas.t, W / 2, H * .3); cx.fillStyle = anim.flas.r || '#f2d896'; cx.fillText(anim.flas.t, W / 2, H * .3); cx.globalAlpha = 1;
      }
    }
  }
  function kare() { if (document.visibilityState === 'visible' && st && st.ayar.animasyon) { var n = Date.now(); if (n - sonCiz > 30) { ciz(); sonCiz = n; } } requestAnimationFrame(kare); }

  /* ================= ÜST ÇUBUK VE SAHNE BİLGİSİ ================= */
  function bildirimSay() {
    var n = 0, h = KM.hikaye(st); if (h && h.v >= h.n) n++;
    KM.gunluk(st).g.forEach(function (g) { if (!g.al && g.v >= g.n) n++; });
    return { gorev: n, puan: st.puan };
  }
  function ust() {
    var C = V.siniflar[st.sinif], xg = KM.xpGerek(st.lv), b = bildirimSay(), top = b.gorev + (b.puan ? 1 : 0);
    var h = '<div class="ic"><div class="por" style="background-image:url(' + IMG + C.img + '.webp)"><b>' + st.lv + '</b></div>' +
      '<div class="ad"><strong>' + C.n + ' · Güç ' + sayi(KM.guc(st)) + '</strong><div class="cubuk"><i style="width:' + Math.min(100, st.xp / xg * 100) + '%"></i><small>' + (st.lv >= V.maksSeviye ? 'En yüksek seviye' : sayi(st.xp) + ' / ' + sayi(xg)) + '</small></div></div>' +
      '<div class="para"><span class="kay">' + S.akce + sayi(st.k.akce) + '</span><span class="kay">' + S.kut + sayi(st.k.kut) + '</span></div>' +
      '<button class="bild" data-a="bild" aria-label="Bildirimler">' + S.hilal + (top ? '<em>' + top + '</em>' : '') + '</button></div><div class="kaynaklar">';
    Object.keys(V.kaynaklar).forEach(function (k) { if (k !== 'akce' && k !== 'kut') h += '<span>' + V.kaynaklar[k].n + ' <b>' + sayi(st.k[k]) + '</b></span>'; });
    h += '<span>İksir <b>' + st.iksir.can + '</b>/<b style="color:var(--tur2)">' + st.iksir.mana + '</b></span></div><div class="bant"></div>';
    yaz($('#ust'), h);
  }
  function sahneBilgi() {
    var B = V.bolgeler[st.sec.b], sv = st.sv || {}, o = KM.ozellik(st), e = sv.e, H0 = KM.hikaye(st);
    yaz($('#s-ust'), '<div class="kutu"><b>' + B.n + '</b><br>' + (sv.durdu ? '<span class="uyari">' + esc(sv.durdu) + '</span>' : H0 ? esc(H0.t) + ' ' + H0.v + '/' + H0.n : 'Bütün hikâye tamam') + '</div>' +
      '<div class="satir" style="pointer-events:auto"><button class="ikon-dg' + (st.ayar.otoYetenek ? ' acik' : '') + '" data-a="otoYet" aria-label="Otomatik yetenek">' + S.yetenek + '</button><button class="ikon-dg' + (st.ayar.otoSavas ? ' acik' : '') + '" data-a="otoSavas" aria-label="Otomatik savaş">' + (st.ayar.otoSavas ? S.dur : S.oynat) + '</button></div>');
    var ph = Math.max(0, sv.hp || 0), pm = Math.max(0, sv.mp || 0);
    var sol = '<div class="taraf"><div class="ad">' + V.siniflar[st.sinif].n + '</div><div class="cubuk can"><i style="width:' + ph / o.can * 100 + '%"></i><small>' + sayi(ph) + '</small></div><div class="cubuk mana"><i style="width:' + pm / o.mana * 100 + '%"></i><small>' + sayi(pm) + '</small></div>' + (sv.kalkan > 0 ? '<div class="cubuk kalkan"><i style="width:' + Math.min(100, sv.kalkan / o.can * 100) + '%"></i></div>' : '') + '</div>';
    var sag = e ? '<div class="taraf"><div class="ad">' + (e.tip !== 'normal' ? '<span class="etiket ' + e.tip + '">' + (e.tip === 'boss' ? 'BOSS' : 'ELİT') + '</span> ' : '') + esc(e.n) + ' · Sv ' + e.sv + '</div><div class="cubuk can"><i style="width:' + Math.max(0, e.can) / e.max * 100 + '%"></i><small>' + sayi(Math.max(0, e.can)) + '</small></div>' + (e.tip === 'boss' ? '<div class="cubuk"><i style="width:' + Math.max(0, 1 - sv.bossT / V.boss.sure) * 100 + '%"></i><small>' + Math.ceil(V.boss.sure - sv.bossT) + ' sn</small></div>' : '') + '</div>' : '<div class="taraf"><div class="ad">' + (sv.dinlen > 0 ? 'Dinleniyor' : st.ayar.otoSavas ? 'Yeni düşman aranıyor' : 'Savaş durdu') + '</div></div>';
    yaz($('#s-alt'), sol + sag);
  }
  // içerik değişmediyse DOM'a dokunma (dokunuşlar kaybolmasın, kaydırma yerinde kalsın)
  function yaz(el, h) { if (el._h !== h) { el.innerHTML = h; el._h = h; } }

  /* ================= PANELLER ================= */
  function esyaKutu(it, a, ek) {
    var Y = V.yuvalar[it.y], Q = V.kaliteler[it.q];
    return '<button class="yuva' + (ek || '') + '" style="border-color:' + Q.r + ';box-shadow:inset 0 0 12px ' + Q.r + '55" data-a="' + a + '" data-id="' + it.id + '" data-y="' + it.y + '"><img src="' + IMG + Y.img + '.webp" alt="">' + (it.g ? '<span class="g">+' + it.g + '</span>' : '') + '<span class="lv">' + it.ilv + '</span></button>';
  }
  function gorevSatir(t, v, n, al, aksiyon) {
    return '<div class="gorev">' + (v >= n ? S.tamgaOk : S.tamga) + '<div class="gm">' + esc(t) + ' <small style="color:var(--soluk)">' + Math.min(v, n) + '/' + n + '</small><div class="cubuk"><i style="width:' + Math.min(100, v / n * 100) + '%"></i></div></div>' +
      (al ? '<small style="color:var(--tur2)">Alındı</small>' : v >= n ? '<button class="dg kucuk" ' + aksiyon + '>Al</button>' : '') + '</div>';
  }
  var P = {};
  P.savas = function () {
    var s = saatlik(), H0 = KM.hikaye(st), Gn = KM.gunluk(st), h = '';
    h += '<div class="kart cer"><h3 class="bas">Görevler</h3>' + (H0 ? gorevSatir(H0.t, H0.v, H0.n, false, 'data-a="hikayeAl"') : '<p>Ana hikâye tamamlandı.</p>');
    Gn.g.forEach(function (g, i) { h += gorevSatir(g.t, g.v, g.n, g.al, 'data-a="gunlukAl" data-i="' + i + '"'); });
    h += '</div><div class="kart cer"><h3 class="bas">Saatlik kazanç</h3>' + (s ? '<div class="ozet"><div><span>Tecrübe</span><b>' + sayi(s.xp) + '</b></div><div><span>Akçe</span><b>' + sayi(s.akce) + '</b></div><div><span>Düşman</span><b>' + sayi(s.oldur) + '</b></div><div><span>Eşya</span><b>' + sayi(s.esya) + '</b></div></div><small style="color:var(--soluk)">Son ' + Math.max(1, Math.round((oturum.ornek[oturum.ornek.length - 1][0] - oturum.ornek[0][0]) / 60000)) + ' dakikaya göre</small>' : '<small style="color:var(--soluk)">Birkaç saniye savaştıktan sonra hesaplanır.</small>') + '</div>';
    var I = st.ist, so = KM.ozellik(st);
    h += '<div class="kart cer"><h3 class="bas">Savaş</h3><div class="ozet"><div><span>Saniyede hasar</span><b>' + sayi(dps()) + '</b></div><div><span>En yüksek vuruş</span><b>' + sayi(I.hasarMax) + '</b></div><div><span>Yenilen düşman</span><b>' + sayi(I.oldur) + '</b></div><div><span>Düşüş</span><b>' + sayi(I.olum) + '</b></div><div><span>İçilen iksir</span><b>' + sayi(I.iksir) + '</b></div><div><span>Nadir+ eşya</span><b>' + sayi(I.nadir) + '</b></div><div><span>Saldırı aralığı</span><b>' + so.aralik.toFixed(2) + ' sn</b></div><div><span>Savaş süresi</span><b>' + sure(I.sure) + '</b></div></div></div>';
    h += '<div class="kart cer"><h3 class="bas">Son ganimet</h3>' + (oturum.son.length ? oturum.son.map(function (x) { return '<div style="color:' + V.kaliteler[x.q].r + '">◆ ' + V.kaliteler[x.q].n + ' ' + esc(x.n) + '</div>'; }).join('') : '<small style="color:var(--soluk)">Henüz yok.</small>') + '</div>';
    return h;
  };
  P.karakter = function () {
    var o = KM.ozellik(st), C = V.siniflar[st.sinif], h = '<div class="kart cer"><h3 class="bas">' + C.n + ' · Seviye ' + st.lv + '</h3><div class="ekip">';
    Object.keys(V.yuvalar).forEach(function (y) { var it = st.giy[y]; h += it ? esyaKutu(it, 'giyili') : '<button class="yuva bos" data-a="yuvaBos" data-y="' + y + '"><img src="' + IMG + V.yuvalar[y].img + '.webp" alt=""><span class="yn">' + V.yuvalar[y].n.split(' ')[0] + '</span></button>'; });
    h += '</div></div><div class="kart cer"><h3 class="bas">Özellikler</h3><div class="ozet">';
    Object.keys(V.ozellikler).forEach(function (k) { h += '<div><span>' + V.ozellikler[k] + '</span><b>' + ozDeger(k, o[k]) + '</b></div>'; });
    h += '<div><span>Yetenek hasarı</span><b>+' + yuzde(o.yetenek) + '</b></div><div><span>Saldırı aralığı</span><b>' + o.aralik.toFixed(2) + ' sn</b></div></div></div>';
    h += '<div class="kart cer"><h3 class="bas">Özellik puanı: ' + st.puan + '</h3><div class="puan">';
    Object.keys(V.puanlar).forEach(function (k) { var Pp = V.puanlar[k]; h += '<div><b>' + Pp.n + ' ' + st.dag[k] + '</b><small>' + Pp.d + '</small></div><button class="dg kucuk" data-a="puan" data-k="' + k + '" data-n="1"' + (st.puan ? '' : ' disabled') + '>+1</button><button class="dg kucuk ikinci" data-a="puan" data-k="' + k + '" data-n="10"' + (st.puan ? '' : ' disabled') + '>+10</button>'; });
    h += '</div><div class="satir" style="margin-top:8px"><button class="dg kucuk bordo" data-a="puanSifirla">Puanları geri al (' + sayi(KM.puanSifirlaBedel(st)) + ' akçe)</button></div></div>';
    h += '<div class="kart cer"><h3 class="bas">Yetenekler</h3>' + C.yetenekler.map(function (y) { return '<div class="gorev">' + S.tamga + '<div class="gm"><b>' + y.n + '</b> <small style="color:var(--soluk)">Sv ' + y.sv + ' · ' + y.mana + ' mana · ' + y.bekleme + ' sn</small><br><small>' + yetenekAcik(y) + '</small></div>' + (st.lv < y.sv ? '<small class="uyari">Kilitli</small>' : '') + '</div>'; }).join('') + '</div>';
    h += '<div class="kart cer"><h3 class="bas">İksir</h3>' + ['can', 'mana'].map(function (t) { var I = V.iksirler[t]; return '<div class="gorev"><div class="gm"><b>' + I.n + '</b> (' + st.iksir[t] + ')<br><small>' + I.d + ' · ' + bedelYaz(I.bedel) + '</small></div><button class="dg kucuk" data-a="iksir" data-t="' + t + '" data-n="1">Yap</button><button class="dg kucuk ikinci" data-a="iksir" data-t="' + t + '" data-n="5">×5</button></div>'; }).join('') + '</div>';
    return h;
  };
  function yetenekAcik(y) {
    var p = [];
    if (y.carpan) p.push((y.vurus ? y.vurus + ' vuruş × ' : '') + yuzde(y.carpan) + (y.buyu ? ' büyü hasarı (savunmayı aşar)' : ' hasar'));
    if (y.ilkVurus) p.push('ilk vuruşta ×' + y.ilkVurus); if (y.calma) p.push('hasarın ' + yuzde(y.calma) + '’i can olur');
    if (y.kalkan) p.push('canın ' + yuzde(y.kalkan) + '’i kadar kalkan'); if (y.iyiles) p.push('canın ' + yuzde(y.iyiles) + '’ini yeniler');
    if (y.kritikArtis) p.push(y.sure + ' sn +' + yuzde(y.kritikArtis) + ' kritik'); if (y.hizArtis) p.push(y.sure + ' sn +' + yuzde(y.hizArtis) + ' hız'); if (y.saldiriArtis) p.push(y.sure + ' sn +' + yuzde(y.saldiriArtis) + ' saldırı');
    return p.join(', ');
  }
  function bedelYaz(b) { return Object.keys(b).map(function (k) { var y = (st.k[k] || 0) >= b[k]; return '<span style="color:' + (y ? 'inherit' : 'var(--kirmizi)') + '">' + sayi(b[k]) + ' ' + V.kaynaklar[k].n.toLowerCase() + '</span>'; }).join(', '); }
  var envSira = 'yeni';
  P.envanter = function () {
    var L = st.env.slice(); if (envSira === 'kalite') L.sort(function (a, b) { return b.q - a.q || b.ilv - a.ilv; }); else if (envSira === 'yuva') L.sort(function (a, b) { return a.y < b.y ? -1 : a.y > b.y ? 1 : b.q - a.q; }); else L.reverse();
    var h = '<div class="kart cer"><h3 class="bas">Envanter ' + st.env.length + '/' + V.envanterBoyu + '</h3><div class="sekme">' + [['yeni', 'Yeni'], ['kalite', 'Kalite'], ['yuva', 'Yuva']].map(function (x) { return '<button class="' + (envSira === x[0] ? 'on' : '') + '" data-a="sira" data-k="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div><div class="env">';
    L.forEach(function (it) { h += esyaKutu(it, 'esya', daha(it) ? ' yeni' : ''); });
    for (var i = L.length; i < V.envanterBoyu; i++) h += '<div class="yuva bos"></div>';
    h += '</div>' + (st.env.length >= V.envanterBoyu ? '<p class="uyari">Çanta dolu: yeni eşyalar kendiliğinden parçalanıp malzemeye dönüşür.</p>' : '') +
      '<div class="satir" style="margin-top:10px"><select id="topluQ">' + V.kaliteler.slice(1, 5).map(function (Q, i) { return '<option value="' + (i + 1) + '">' + Q.n + ' altını</option>'; }).join('') + '</select><button class="dg kucuk bordo" data-a="topluParcala">Toplu parçala</button><button class="dg kucuk ikinci" data-a="enIyi">En iyisini giy</button></div><small style="color:var(--soluk)">Kilitli eşyalar toplu parçalanmaz. ◆ işareti: giyiliden daha iyi.</small></div>';
    return h;
  };
  function karsilastirilan(it) { var y = it.y; if (y === 'yuzuk1' || y === 'yuzuk2') { var a = st.giy.yuzuk1, b = st.giy.yuzuk2; if (!a || !b) return null; return KM.esyaPuan(a) <= KM.esyaPuan(b) ? a : b; } return st.giy[y] || null; }
  function daha(it) { var c = karsilastirilan(it); return !c || KM.esyaPuan(it) > KM.esyaPuan(c) * 1.001; }
  P.harita = function () {
    var h = '<div class="kart cer"><h3 class="bas">Bölgeler</h3>';
    V.bolgeler.forEach(function (B, i) {
      var ac = i < st.acik, sec = st.sec.b === i;
      h += '<div class="bolge' + (ac ? '' : ' kilit') + (sec ? ' secili' : '') + '" style="--renk:' + B.renk + ';display:block"><div class="satir"><span class="no">' + (i + 1) + '</span><div><b style="color:var(--altin2)">' + B.n + '</b> <small>Sv ' + B.sv[0] + '–' + B.sv[4] + '</small><br><small>' + B.d + '</small></div></div>';
      if (ac) {
        h += '<div class="dusmanlar">' + B.dusman.map(function (D, d) { var on = sec && st.sec.d === d; return '<button class="dsm' + (on ? ' on' : '') + (d === 4 ? ' boss' : '') + '" data-a="dusman" data-b="' + i + '" data-d="' + d + '"><img src="' + IMG + D[1] + '.webp" alt="" loading="lazy">' + (d === 4 ? '<span class="etiket boss">BOSS</span><br>' : d === 3 ? '<span class="etiket elit">ELİT</span><br>' : '') + esc(D[0].replace(' (elit)', '')) + '<br><b>Sv ' + B.sv[d] + '</b></button>'; }).join('') + '</div>';
        h += '<small>Malzeme: ' + B.mat.map(function (m) { return V.kaynaklar[m].n; }).join(', ') + ' · Yenilen: ' + sayi(st.say['oldurB' + i] || 0) + '</small>';
      } else h += '<small class="uyari">' + (i === st.acik ? 'Açmak için ' + V.bolgeler[i - 1].dusman[4][0] + '’ı yen' : 'Kilitli') + '</small>';
      h += '</div>';
    });
    return h + '</div>';
  };
  P.gorev = function () {
    var H0 = KM.hikaye(st), Gn = KM.gunluk(st), h = '<div class="kart cer"><h3 class="bas">Ana hikâye (' + Math.min(st.hk + 1, V.hikaye.length) + '/' + V.hikaye.length + ')</h3>';
    if (H0) h += gorevSatir(H0.t, H0.v, H0.n, false, 'data-a="hikayeAl"') + '<small style="color:var(--soluk)">Ödül: ' + sayi(H0.od.akce) + ' akçe, seviye tecrübesinin ' + yuzde(H0.od.xpCarpan) + '’i' + (H0.od.kut ? ', ' + H0.od.kut + ' kut' : '') + '</small>';
    else h += '<p>Bütün bölgelerin hikâyesi tamamlandı.</p>';
    h += '</div><div class="kart cer"><h3 class="bas">Günlük görevler</h3>';
    Gn.g.forEach(function (g, i) { h += gorevSatir(g.t, g.v, g.n, g.al, 'data-a="gunlukAl" data-i="' + i + '"'); });
    var kalan = 864e5 - Date.now() % 864e5;
    h += '<small style="color:var(--soluk)">Üçü de alınınca: 3 can iksiri, 2 mana iksiri, 1 değerli taş' + (Gn.hepsi ? ' (alındı)' : '') + '. Yenilenme: ' + sure(kalan / 1000) + ' sonra. Birikmez.</small></div>';
    return h;
  };
  var dahaSek = 'ayar';
  P.daha = function () {
    var h = '<div class="sekme">' + [['ayar', 'Otomasyon'], ['ist', 'İstatistik'], ['kayit', 'Kayıt']].map(function (x) { return '<button class="' + (dahaSek === x[0] ? 'on' : '') + '" data-a="dahaSek" data-k="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>';
    var A = st.ayar;
    if (dahaSek === 'ayar') {
      h += '<div class="kart cer"><h3 class="bas">Otomasyon kuralları</h3>' +
        kuralSayi('otoIksirCan', 'Can yüzde kaçın altına düşerse can iksiri iç', '%', 0, 90) +
        kuralSayi('otoIksirMana', 'Mana yüzde kaçın altına düşerse mana iksiri iç', '%', 0, 90) +
        kuralSayi('cekil', 'İksir bitmişken can yüzde kaçın altındaysa geri çekil ve dinlen', '%', 0, 80) +
        kuralAnahtar('iksirYap', 'İksir bitince malzeme varsa kendiliğinden yap', 'Bitki ve akçe harcar') +
        kuralSecim('parcalaAlti', 'Bu kalitenin altındaki eşyaları düşer düşmez parçala', 0, 5, 'Kapalı') +
        kuralSecim('durKalite', 'Bu kalitede ya da üstünde eşya düşerse savaşı durdur', 2, 8, 'Hiç durma') +
        kuralAnahtar('otoYetenek', 'Yetenekleri kendiliğinden kullan', 'İyileşme yalnız can %60 altındayken') +
        kuralAnahtar('otoTekrar', 'Düşünce dinlenip savaşa dön', 'Kapalıysa düşünce savaş durur') +
        kuralAnahtar('otoGeri', 'Üst üste 3 kez yenilirsen bir önceki düşmana dön', 'Takılıp kalmayı önler') +
        kuralAnahtar('animasyon', 'Animasyonlar', 'Kapatmak pili korur') + kuralAnahtar('ses', 'Ses efektleri', '') + '</div>';
    } else if (dahaSek === 'ist') {
      var I = st.ist, o = KM.ozellik(st);
      h += '<div class="kart cer"><h3 class="bas">Genel istatistik</h3><div class="ozet">' +
        [['Toplam tecrübe', sayi(I.xpTop)], ['Toplam akçe', sayi(I.akceTop)], ['Yenilen düşman', sayi(I.oldur)], ['Elit', sayi(st.say.elit || 0)], ['Boss', sayi(st.say.boss || 0)], ['Düşüş', sayi(I.olum)], ['Toplam savaş', sure(I.sure)], ['Çevrim dışı', sure(I.cevrimdisi)], ['En yüksek vuruş', sayi(I.hasarMax)], ['Ortalama vuruş', sayi(I.vurus ? I.hasarTop / I.vurus : 0)], ['İçilen iksir', sayi(I.iksir)], ['Nadir+ eşya', sayi(I.nadir)], ['Toplanan eşya', sayi(st.say.esya || 0)], ['Parçalanan', sayi(st.say.parcala || 0)], ['Güçlendirme denemesi', sayi(st.say.guclendir || 0)], ['Açık bölge', st.acik + '/' + V.bolgeler.length], ['Oyun yaşı', sure((Date.now() - st.t0) / 1000)], ['Güç', sayi(KM.guc(st))]].map(function (x) { return '<div><span>' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join('') + '</div></div>';
      h += '<div class="kart cer"><h3 class="bas">Düşman ansiklopedisi</h3><div class="ozet">' + V.bolgeler.slice(0, st.acik).map(function (B) { return B.dusman.map(function (D) { return '<div><span>' + esc(D[0]) + '</span><b>' + sayi(st.ans[D[0]] || 0) + '</b></div>'; }).join(''); }).join('') + '</div></div>';
    } else {
      h += '<div class="kart cer"><h3 class="bas">Kayıt</h3><p>Oyun her birkaç saniyede bu cihaza kendiliğinden kaydedilir; 5 dakikada bir ayrıca yedek alınır. Çevrim dışı ilerleme en çok <b>' + KM.cdSinir(st) / 3600 + ' saat</b> sayılır.</p>' +
        '<p><small style="color:var(--soluk)">Not: Çevrim dışı süre cihaz saatine göre hesaplanır. Saat geri alınırsa kazanç verilmez; ileri alınırsa en çok sınır kadar sayılır. Sunucu olmadan bu tam engellenemez.</small></p>' +
        '<div class="satir"><button class="dg kucuk" data-a="disaAktar">Kayıt kodunu göster</button><button class="dg kucuk ikinci" data-a="iceAktar">Kod ile yükle</button><button class="dg kucuk ikinci" data-a="yedekYukle">Yedekten dön</button></div></div>';
      h += '<div class="kart cer"><h3 class="bas">Sürüm</h3><small>Ötüken – Kut ve Kağanlık · kayıt sürümü ' + st.v + ' · anahtar ' + KEY + '</small></div>';
    }
    return h;
  };
  function kuralSayi(k, t, b, a, z) { return '<div class="kural"><div>' + t + '<small>' + (st.ayar[k] ? st.ayar[k] + b : 'Kapalı') + '</small></div><input type="range" min="' + a + '" max="' + z + '" step="5" value="' + st.ayar[k] + '" data-ayar="' + k + '"></div>'; }
  function kuralAnahtar(k, t, d) { return '<div class="kural"><div>' + t + (d ? '<small>' + d + '</small>' : '') + '</div><button class="anahtar' + (st.ayar[k] ? ' on' : '') + '" data-a="anahtar" data-k="' + k + '" aria-label="' + t + '"></button></div>'; }
  function kuralSecim(k, t, a, z, kapali) { var h = '<div class="kural"><div>' + t + '</div><select data-ayar="' + k + '"><option value="' + (k === 'durKalite' ? 9 : 0) + '">' + kapali + '</option>'; for (var i = a; i < z; i++) h += '<option value="' + i + '"' + (+st.ayar[k] === i ? ' selected' : '') + '>' + V.kaliteler[i].n + '</option>'; return h + '</select></div>'; }

  /* ---------- eşya penceresi: karşılaştırma ve işlemler ---------- */
  function esyaPencere(it, giyili) {
    var Q = V.kaliteler[it.q], Y = V.yuvalar[it.y], d = KM.esyaDeger(it), c = giyili ? null : karsilastirilan(it), dc = c ? KM.esyaDeger(c) : {}, ks = {};
    Object.keys(d).concat(Object.keys(dc)).forEach(function (k) { ks[k] = 1; });
    var h = '<h2 style="color:' + Q.r + '">' + Q.n + ' ' + esc(it.n) + (it.g ? ' +' + it.g : '') + '</h2><div class="satir" style="justify-content:center">' + esyaKutu(it, '', '').replace('<button', '<div').replace('</button>', '</div>') + '<div><small>' + Y.n + ' · eşya seviyesi ' + it.ilv + '</small><br><small>' + (giyili ? 'Giyili' : c ? 'Giyiliyle karşılaştırma' : 'Bu yuva boş') + '</small></div></div><div class="karsi">';
    Object.keys(ks).forEach(function (k) { var a = d[k] || 0, b = dc[k] || 0, f = a - b; h += '<span>' + V.ozellikler[k] + '</span><b>' + ozDeger(k, a) + '</b><span class="' + (giyili || !c && !f ? '' : f > 0 ? 'art' : f < 0 ? 'eks' : '') + '">' + (giyili ? '' : (f > 0 ? '+' : f < 0 ? '−' : '') + (f ? ozDeger(k, Math.abs(f)) : '')) + '</span>'; });
    h += '</div>';
    if (!giyili && c) { var pa = KM.esyaPuan(it), pb = KM.esyaPuan(c), fy = pb ? (pa - pb) / pb : 1; h += '<p style="text-align:center">Genel fark: <b class="' + (fy >= 0 ? '' : '') + '" style="color:' + (fy >= 0 ? 'var(--yesil)' : 'var(--kirmizi)') + '">' + (fy >= 0 ? '+' : '−') + yuzde(Math.abs(fy)) + '</b></p>'; }
    var gb = KM.gBedel(it), maks = (it.g || 0) >= V.denge.guclendirmeMaks;
    h += '<div class="kart" style="border:1px solid var(--bronz);border-radius:6px"><b>Güçlendirme +' + (it.g || 0) + ' → +' + ((it.g || 0) + 1) + '</b><br>' + (maks ? '<small>En yüksek seviyede.</small>' : '<small>Şans ' + yuzde(KM.gSans(it)) + ' · ' + bedelYaz(gb) + '</small><br><small style="color:var(--soluk)">Başarısızlıkta eşya bozulmaz, seviye düşmez; sonraki denemeye +%5 şans eklenir' + (it.gb ? ' (birikmiş +' + it.gb * 5 + '%)' : '') + '.</small>') + '</div>';
    h += '<div class="satir" style="justify-content:center;margin-top:6px">' + (giyili ? '<button class="dg" data-a="cikar" data-y="' + it.y + '">Çıkar</button>' : '<button class="dg" data-a="giy" data-id="' + it.id + '">Giy</button>') +
      (maks ? '' : '<button class="dg ikinci" data-a="guclendir" data-id="' + it.id + '" data-g="' + (giyili ? 1 : 0) + '" data-y="' + it.y + '">Güçlendir</button>') +
      (giyili ? '' : '<button class="dg ikinci" data-a="kilit" data-id="' + it.id + '">' + (it.kilit ? 'Kilidi aç' : 'Kilitle') + '</button><button class="dg bordo" data-a="parcala" data-id="' + it.id + '">Parçala</button>') + '</div>';
    if (!giyili) { var pv = KM.parcalaVerim(it); h += '<p style="text-align:center"><small style="color:var(--soluk)">Parçalanınca: ' + Object.keys(pv).map(function (k) { return sayi(pv[k]) + ' ' + V.kaynaklar[k].n.toLowerCase(); }).join(', ') + '</small></p>'; }
    pencere(h);
  }
  function raporGoster(r, baslik) {
    var mal = Object.keys(r.k).map(function (k) { return V.kaynaklar[k].n + ' ' + sayi(r.k[k]); }).join(', '), par = Object.keys(r.parca).map(function (k) { return V.kaynaklar[k].n + ' ' + sayi(r.parca[k]); }).join(', ');
    var es = r.esya.reduce(function (a, it) { a[it.q] = (a[it.q] || 0) + 1; return a; }, {});
    pencere('<h2>' + baslik + '</h2><div class="rapor">' +
      '<span>Sayılan süre</span><b>' + sure(r.sure) + (r.gercek > r.sinir ? ' <small class="uyari">(sınır ' + r.sinir / 3600 + ' sa)</small>' : '') + '</b>' +
      '<span>Yenilen düşman</span><b>' + sayi(r.oldur) + (r.elit ? ' · ' + r.elit + ' elit' : '') + (r.boss ? ' · ' + r.boss + ' boss' : '') + '</b>' +
      '<span>Tecrübe</span><b>' + sayi(r.xp) + (r.lvUp ? ' · +' + r.lvUp + ' seviye' : '') + '</b><span>Akçe</span><b>' + sayi(r.akce) + '</b>' +
      '<span>Eşya</span><b>' + (r.esya.length ? Object.keys(es).map(function (q) { return '<span style="color:' + V.kaliteler[q].r + '">' + es[q] + ' ' + V.kaliteler[q].n + '</span>'; }).join(', ') : 'yok') + '</b>' +
      '<span>Malzeme</span><b>' + (mal || 'yok') + '</b>' + (par ? '<span>Parçalanan eşyadan</span><b>' + par + '</b>' : '') +
      (r.geri ? '<span>Geri dönüş</span><b class="uyari">' + r.geri + ' kez daha zayıf düşmana dönüldü</b>' : '') + '<span>İçilen iksir</span><b>' + r.iksir + ' (kalan ' + st.iksir.can + '/' + st.iksir.mana + ')</b><span>Düşüş</span><b>' + r.olum + '</b>' +
      '<span>Çanta</span><b' + (st.env.length >= V.envanterBoyu ? ' class="uyari"' : '') + '>' + st.env.length + '/' + V.envanterBoyu + (st.env.length >= V.envanterBoyu ? ' · dolu, fazlası parçalandı' : '') + '</b>' +
      (r.yeniBolge !== undefined ? '<span>Yeni bölge</span><b>' + V.bolgeler[r.yeniBolge].n + '</b>' : '') +
      (st.sv && st.sv.durdu ? '<span>Durum</span><b class="uyari">' + esc(st.sv.durdu) + '</b>' : '') +
      (!st.ayar.otoSavas ? '<span>Durum</span><b class="uyari">Savaş durmuş: devam için ▶</b>' : '') +
      '</div><button class="dg" data-a="kapat" style="width:100%;margin-top:12px">Devam</button>');
  }

  /* ================= MENÜ VE ÇİZİM ================= */
  var MENU = [['savas', 'Savaş'], ['karakter', 'Karakter'], ['envanter', 'Envanter'], ['harita', 'Harita'], ['gorev', 'Görevler'], ['daha', 'Daha']];
  function menu() {
    var b = bildirimSay();
    yaz($('#menu'), MENU.map(function (m) { var not = m[0] === 'gorev' && b.gorev || m[0] === 'karakter' && b.puan; return '<button class="' + (gorunum === m[0] ? 'on' : '') + '" data-a="git" data-k="' + m[0] + '">' + S[m[0]] + m[1] + (not ? '<em></em>' : '') + '</button>'; }).join(''));
  }
  function guncelle() { if (!st) return; ust(); sahneBilgi(); menu(); yaz($('#panel'), P[gorunum]()); if (!st.ayar.animasyon) ciz(); document.body.classList.toggle('anim-yok', !st.ayar.animasyon); }

  /* ================= DOKUNUŞLAR ================= */
  function bul(id) { var x = st.env.filter(function (i) { return i.id === id; })[0]; if (x) return x; for (var y in st.giy) if (st.giy[y] && st.giy[y].id === id) return st.giy[y]; return null; }
  var islem = {
    git: function (d) { gorunum = d.k; $('#panel').scrollTop = 0; },
    sinif: function (d) { st = KM.yeni(d.k); KM.savasBasla(st, 0, 0); kilitAl(); kaydet(true); kapat(); bildir('Yolun açık olsun, ' + V.siniflar[d.k].n + '!'); },
    burada: function () { location.reload(); },
    kapat: kapat,
    bild: function () { var b = bildirimSay(); gorunum = b.gorev ? 'gorev' : b.puan ? 'karakter' : 'gorev'; },
    otoSavas: function () { if (st.ayar.otoSavas) st.ayar.otoSavas = false; else { if (!st.sv) KM.savasBasla(st, st.sec.b, st.sec.d); st.ayar.otoSavas = true; if (st.sv) st.sv.durdu = ''; } },
    otoYet: function () { st.ayar.otoYetenek = !st.ayar.otoYetenek; },
    dusman: function (d) { KM.savasBasla(st, +d.b, +d.d); gorunum = 'savas'; bildir(V.bolgeler[+d.b].dusman[+d.d][0] + ' ile savaş başladı'); },
    hikayeAl: function () { var r = KM.hikayeAl(st); if (r) bildir('Ödül: ' + sayi(r.akce) + ' akçe, ' + sayi(r.xp) + ' tecrübe' + (r.kut ? ', ' + r.kut + ' kut' : '')); },
    gunlukAl: function (d) { var r = KM.gunlukAl(st, +d.i); if (r) bildir('Ödül: ' + sayi(r.akce) + ' akçe, ' + sayi(r.xp) + ' tecrübe' + (KM.gunluk(st).hepsi ? ' · günlük sandık alındı' : '')); },
    puan: function (d) { KM.puanVer(st, d.k, +d.n); },
    puanSifirla: function () { if (!KM.puanSifirla(st)) bildir('Akçe yetmiyor.'); },
    iksir: function (d) { if (!KM.iksirYap(st, d.t, +d.n)) bildir('Malzeme yetmiyor.'); },
    esya: function (d) { var it = bul(+d.id); if (it) esyaPencere(it, false); },
    giyili: function (d) { var it = st.giy[d.y]; if (it) esyaPencere(it, true); },
    yuvaBos: function (d) { var n = st.env.filter(function (i) { return i.y === d.y || (d.y.indexOf('yuzuk') === 0 && i.y.indexOf('yuzuk') === 0); }).length; bildir(V.yuvalar[d.y].n + ': çantada ' + n + ' uygun eşya'); if (n) { gorunum = 'envanter'; envSira = 'yuva'; } },
    giy: function (d) { KM.giy(st, +d.id); kapat(); },
    cikar: function (d) { if (!KM.cikar(st, d.y)) bildir('Çanta dolu.'); kapat(); },
    guclendir: function (d) {
      var it = +d.g ? st.giy[d.y] : bul(+d.id), r = KM.guclendir(st, it, R);
      if (!r.ok) bildir(r.neden); else bildir(r.basari ? '<b style="color:var(--tur2)">Başarılı: +' + it.g + '</b>' : 'Tutmadı; eşya sağlam, sonraki şans +%5');
      if (it) esyaPencere(it, !!+d.g);
    },
    parcala: function (d) { var it = bul(+d.id); if (it && it.kilit) { bildir('Kilitli eşya.'); return; } var r = KM.parcala(st, +d.id); if (r) bildir('Parçalandı: ' + Object.keys(r).map(function (k) { return sayi(r[k]) + ' ' + V.kaynaklar[k].n.toLowerCase(); }).join(', ')); kapat(); },
    kilit: function (d) { var it = bul(+d.id); if (it) { it.kilit = !it.kilit; esyaPencere(it, false); } },
    sira: function (d) { envSira = d.k; },
    topluParcala: function () { var q = +$('#topluQ').value, n = 0; st.env.filter(function (i) { return i.q < q && !i.kilit; }).forEach(function (i) { KM.parcala(st, i.id); n++; }); bildir(n + ' eşya parçalandı.'); },
    enIyi: function () { var n = 0; st.env.slice().sort(function (a, b) { return KM.esyaPuan(b) - KM.esyaPuan(a); }).forEach(function (it) { if (st.env.indexOf(it) >= 0 && daha(it)) { KM.giy(st, it.id); n++; } }); bildir(n ? n + ' eşya giyildi.' : 'Giyilenler zaten en iyisi.'); },
    dahaSek: function (d) { dahaSek = d.k; },
    anahtar: function (d) { st.ayar[d.k] = !st.ayar[d.k]; },
    disaAktar: function () { kaydet(true); pencere('<h2>Kayıt kodu</h2><p><small>Bu kodu sakla; başka cihazda “Kod ile yükle” ile açabilirsin.</small></p><textarea readonly>' + esc(KM.kod(st)) + '</textarea>'); },
    iceAktar: function () { pencere('<h2>Kod ile yükle</h2><p class="uyari">Bu cihazdaki ilerleme kodun içindekiyle değişir (önce yedek alınır).</p><textarea id="kodGir"></textarea><button class="dg" data-a="iceAktarOnay" style="width:100%;margin-top:8px">Yükle</button>'); },
    iceAktarOnay: function () { var s = KM.kodOku($('#kodGir').value); if (!s) { bildir('Kod geçersiz ya da bozuk.'); return; } try { localStorage.setItem(YEDEK, JSON.stringify(st)); } catch (e) {} s.t = Math.min(s.t, Date.now()); st = s; kaydet(); kapat(); bildir('Kayıt yüklendi.'); },
    yedekYukle: function () { var s = KM.normalize(oku(YEDEK)); if (!s) { bildir('Yedek yok.'); return; } pencere('<h2>Yedekten dön</h2><p>Yedek: seviye ' + s.lv + ', ' + new Date(s.t).toLocaleString('tr-TR') + '</p><p class="uyari">Şimdiki ilerleme (seviye ' + st.lv + ') yedekle değişir.</p><button class="dg bordo" data-a="yedekOnay" style="width:100%">Yedeği yükle</button>'); },
    yedekOnay: function () { var s = KM.normalize(oku(YEDEK)); if (s) { s.t = Math.min(s.t, Date.now()); st = s; kaydet(); } kapat(); }
  };
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b || !islem[b.dataset.a]) return;
    if (pasif && b.dataset.a !== 'burada') return;
    islem[b.dataset.a](b.dataset); if (st) { kaydet(); guncelle(); }
  });
  document.addEventListener('change', function (e) { var k = e.target.dataset && e.target.dataset.ayar; if (k && st) { st.ayar[k] = +e.target.value; kaydet(); guncelle(); } });
  document.addEventListener('input', function (e) { var k = e.target.dataset && e.target.dataset.ayar; if (k && st && e.target.type === 'range') { st.ayar[k] = +e.target.value; var s = e.target.parentNode.querySelector('small'); if (s) s.textContent = st.ayar[k] ? st.ayar[k] + '%' : 'Kapalı'; } });

  /* ================= BAŞLANGIÇ ================= */
  function basla() {
    cv = $('#cv'); cx = cv.getContext('2d'); boyut(); window.addEventListener('resize', function () { boyut(); ciz(); });
    kilitAl();
    st = yukle();
    if (!st) { sinifSec(); }
    else {
      if (!st.sv) KM.savasBasla(st, st.sec.b, st.sec.d);
      var r = KM.cevrimdisi(st, Date.now()); kaydet(true); // süre hemen işlenir ve kaydedilir: aynı süre iki kez sayılmaz
      if (r.sure > 60) raporGoster(r, 'Sen yokken');
    }
    setInterval(function () { if (pasif) return; kilitAl(); dongu(); guncelle(); }, 250);
    setInterval(function () { ornekAl(); kaydet(); }, 3000);
    ornekAl();
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') kaydet(); else if (!pasif) { kilitAl(); dongu(); } });
    window.addEventListener('pagehide', function () { kaydet(); });
    requestAnimationFrame(kare); guncelle();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
})();
