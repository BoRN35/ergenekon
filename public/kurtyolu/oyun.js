/* Kurt Yolu: arayüz, savaş sahnesi (2.5D tuval), kayıt. Claude, 3 Aralık 2026. */
(function () {
  'use strict';
  var KY = window.KY, D = document, W = window;
  var st, B = null, gap = 0, view = 'akin', hazNew = 0, killT = [], sess0 = Date.now(), lastHidden = 0;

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
  function load() {
    var raw = null; try { raw = JSON.parse(localStorage.getItem(KY.KEY)); } catch (e) {}
    st = KY.normalize(raw);
    var away = (Date.now() - (st.t || Date.now())) / 1000;
    if (raw && away > 60) awayReport(away);
    arTick();
  }
  function save() {
    var now = Date.now(); killT = killT.filter(function (t) { return now - t < 180000; });
    var win = Math.min(180, (now - sess0) / 1000); if (win > 30) st.kps = killT.length / win;
    st.t = now; try { localStorage.setItem(KY.KEY, JSON.stringify(st)); } catch (e) {}
  }
  function awayReport(secs) {
    var r = KY.offline(st, secs, Date.now() & 0xffff); if (!r) return;
    var it = Object.keys(r.items).map(function (k) { return '<span class="chip">' + isvg(k, 22) + '<b>+' + r.items[k] + '</b></span>'; }).join('');
    sheet('<h2>Sen yokken</h2><p class="mut">' + ft(r.secs) + (secs > 43200 ? ' (en fazla 12 saat sayılır)' : '') + '</p>' +
      '<div class="away"><div><b>' + nf(r.kills) + '</b><small>canavar kesildi</small></div><div><b><i class="ic-akce"></i>' + nf(r.g) + '</b><small>akçe</small></div></div>' +
      (it ? '<div class="chips">' + it + '</div>' : '') + (r.ups ? '<p class="gold">Eşyalar ' + r.ups + ' kez seviye atladı</p>' : '') +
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
          if (cs && (cs.kills || 0) > (st.kills || 0)) { adopt(cs, 'Kayıt buluttan yüklendi.'); }
          CL.ok = true; cloudSave();
        });
      });
    }).catch(function () {});
  }
  function adopt(obj, msg) {
    st = KY.normalize(obj); var away = (Date.now() - (st.t || Date.now())) / 1000;
    if (away > 60) awayReport(away); arTick(); save(); startWave(); refresh(); if (msg) toast(msg);
  }
  function cloudSave() {
    if (!CL.ok || CL.busy || !CL.ref) return;
    var body = bodyOf(); if (body === CL.last) return;
    CL.busy = true; st.t = Date.now();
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
    bg = D.createElement('canvas'); bg.width = cv.width; bg.height = cv.height; drawBg(bg.getContext('2d'));
    if (B) layout(B);
  }
  function drawBg(g) {
    var w = bg.width, h = bg.height, gt = h * .40;
    var sky = g.createLinearGradient(0, 0, 0, gt); sky.addColorStop(0, '#9aa3c9'); sky.addColorStop(1, '#d9d6ea');
    g.fillStyle = sky; g.fillRect(0, 0, w, gt + 2);
    function ridge(y0, amp, col, snow, seed) {
      g.beginPath(); g.moveTo(0, gt); var pts = [];
      for (var x = 0; x <= w; x += w / 14) { var y = y0 - amp * (0.5 + 0.5 * Math.sin(x / w * 7 + seed) * Math.cos(x / w * 3.3 + seed * 2)); pts.push([x, y]); g.lineTo(x, y); }
      g.lineTo(w, gt); g.closePath(); g.fillStyle = col; g.fill();
      if (snow) { g.fillStyle = 'rgba(245,246,252,.75)'; pts.forEach(function (p, i) { if (i && p[1] < y0 - amp * .55) { g.beginPath(); g.moveTo(p[0] - w / 40, p[1] + amp * .18); g.lineTo(p[0], p[1]); g.lineTo(p[0] + w / 40, p[1] + amp * .18); g.fill(); } }); }
    }
    ridge(gt * .78, gt * .5, '#7b7fa6', true, 1.3);
    ridge(gt * .95, gt * .45, '#4a4b63', true, 2.6);   // Demir Dağ
    var gr = g.createLinearGradient(0, gt, 0, h); gr.addColorStop(0, '#e9e8f3'); gr.addColorStop(1, '#c9c8dc');
    g.fillStyle = gr; g.fillRect(0, gt, w, h - gt);
    g.globalAlpha = .18; g.fillStyle = '#8f8db0';
    for (var i = 0; i < 26; i++) { var yy = gt + (h - gt) * ((i * 37 % 100) / 100), xx = w * ((i * 61 % 100) / 100); g.beginPath(); g.ellipse(xx, yy, w * .05, h * .006, 0, 0, Math.PI * 2); g.fill(); }
    g.globalAlpha = 1;
  }
  function layout(Bt) {
    var gt = CH * .43, band = CH - gt - 26;
    [[0, true, .36], [0, false, .15], [1, true, .64], [1, false, .85]].forEach(function (c) {
      var col = Bt.u.filter(function (u) { return u.side === c[0] && !!u.front === c[1]; }), n = col.length;
      col.forEach(function (u, i) {
        var y = gt + band * ((i + 1) / (n + 1)), dep = (y - gt) / band;
        u.x = CW * c[2] + (i % 2 ? -1 : 1) * CW * .025 * (c[0] ? -1 : 1); u.y = y + 8;
        u.r = Math.min(CW * .078, band / (n + .6) / 2.05) * (.85 + .3 * dep) * (u.boss ? 1.55 : 1);
      });
    });
  }
  function medal(u, now) {
    if (!u.alive && (u.dt || 0) > .5) return;
    var a = !u.alive ? 1 - (u.dt || 0) / .5 : 1, x = u.x, y = u.y, r = u.r;
    if (u.lg > 0) { var k = Math.sin((1 - u.lg / .22) * Math.PI) * r * .7; x += u.side ? -k : k; }
    if (u.hf > 0) x += Math.sin(now / 18) * 2;
    cx.globalAlpha = a;
    cx.fillStyle = 'rgba(40,38,70,.28)'; cx.beginPath(); cx.ellipse(x, y + r * .98, r * .9, r * .24, 0, 0, Math.PI * 2); cx.fill();
    var im = img(u.img);
    cx.save(); cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.closePath(); cx.fillStyle = '#2a2d3f'; cx.fill(); cx.clip();
    if (im.complete && im.naturalWidth) {
      var iw = im.naturalWidth, ih = im.naturalHeight, sw, sh, sx, sy;
      if (ih > iw * 1.3) { sw = iw * .9; sh = sw; sx = (iw - sw) / 2; sy = ih * .02; } else { sw = Math.min(iw, ih) * (u.side ? .92 : .8); sh = sw; sx = (iw - sw) / 2; sy = u.side ? (ih - sh) / 2 : ih * .04; }
      cx.drawImage(im, sx, sy, sw, sh, x - r, y - r, r * 2, r * 2);
    }
    if (u.hf > 0) { cx.fillStyle = 'rgba(255,255,255,' + (u.hf * 3) + ')'; cx.fillRect(x - r, y - r, r * 2, r * 2); }
    cx.restore();
    var h = u.side ? null : KY.HBY[u.k];
    cx.lineWidth = Math.max(2, r * .11); cx.strokeStyle = u.side ? (u.boss ? '#e0913a' : '#6e3a33') : (h && h.r === 'd' ? '#e8c66a' : '#3fb8af');
    cx.beginPath(); cx.arc(x, y, r, 0, Math.PI * 2); cx.stroke();
    if (u.sh > 0) { cx.strokeStyle = 'rgba(63,184,175,.55)'; cx.lineWidth = 3; cx.beginPath(); cx.arc(x, y, r + 5, 0, Math.PI * 2); cx.stroke(); }
    if (u.alive) {
      var bw = r * 1.8, bx = x - bw / 2, by = y + r + 5;
      cx.fillStyle = 'rgba(20,20,30,.6)'; cx.fillRect(bx - 1, by - 1, bw + 2, 6);
      cx.fillStyle = u.side ? '#e0913a' : '#3fb8af'; cx.fillRect(bx, by, bw * Math.max(0, u.hp / u.max), 4);
      if (!u.side) { cx.fillStyle = 'rgba(20,20,30,.6)'; cx.fillRect(bx - 1, by + 5, bw + 2, 3); cx.fillStyle = '#e8c66a'; cx.fillRect(bx, by + 5, bw * u.en / 100, 2); }
    }
    cx.globalAlpha = 1;
  }
  function draw(dt) {
    if (!bg) return;
    var now = performance.now();
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(bg, 0, 0); cx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (B) {
      B.u.forEach(function (u) { if (u.lg > 0) u.lg -= dt; if (u.hf > 0) u.hf -= dt; if (!u.alive) u.dt = (u.dt || 0) + dt; });
      B.u.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (u) { medal(u, now); });
    }
    FX = FX.filter(function (f) {
      f.t += dt; var p = f.t / f.d; if (p >= 1) { if (f.done) f.done(f); return false; }
      if (f.k === 'ok') { var x = f.a.x + (f.b.x - f.a.x) * p, y = f.a.y + (f.b.y - f.a.y) * p - Math.sin(p * Math.PI) * 18, ang = Math.atan2(f.b.y - f.a.y, f.b.x - f.a.x); cx.save(); cx.translate(x, y); cx.rotate(ang); cx.strokeStyle = f.c || '#5a3a1a'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(-9, 0); cx.lineTo(7, 0); cx.stroke(); cx.restore(); }
      else if (f.k === 'heal') { cx.strokeStyle = 'rgba(63,184,175,' + (1 - p) + ')'; cx.lineWidth = 3; cx.beginPath(); cx.arc(f.b.x, f.b.y, f.b.r * (1 + p * .4), 0, Math.PI * 2); cx.stroke(); }
      else if (f.k === 'loot') {
        var lp = Math.min(1, f.t / .4), lx = f.x0 + (f.x1 - f.x0) * lp, ly = f.y0 + (f.y1 - f.y0) * lp - Math.sin(lp * Math.PI) * 46, sz = [26, 32, 40][f.q], fa = p > .85 ? (1 - p) / .15 : 1;
        cx.globalAlpha = fa;
        var gr = cx.createRadialGradient(lx, ly, 2, lx, ly, sz); gr.addColorStop(0, QC[f.q]); gr.addColorStop(1, 'rgba(0,0,0,0)');
        cx.globalAlpha = fa * (f.q ? .75 : .45); cx.fillStyle = gr; cx.beginPath(); cx.arc(lx, ly, sz, 0, Math.PI * 2); cx.fill(); cx.globalAlpha = fa;
        if (f.im.complete) cx.drawImage(f.im, lx - sz / 2, ly - sz / 2, sz, sz);
        if (lp >= 1) { cx.font = '700 12px system-ui,sans-serif'; cx.textAlign = 'center'; cx.lineWidth = 3; cx.strokeStyle = 'rgba(20,20,30,.85)'; cx.strokeText(f.nm, lx, ly + sz / 2 + 13); cx.fillStyle = QC[f.q]; cx.fillText(f.nm, lx, ly + sz / 2 + 13); }
        cx.globalAlpha = 1;
      }
      else if (f.k === 'aoe') { cx.fillStyle = 'rgba(232,198,106,' + (.28 * (1 - p)) + ')'; cx.fillRect(f.side ? 0 : CW / 2, CH * .4, CW / 2, CH * .6); }
      else if (f.k === 'txt') { cx.font = '700 ' + f.s + 'px Georgia,serif'; cx.textAlign = 'center'; cx.lineWidth = 3; cx.strokeStyle = 'rgba(30,20,10,' + (1 - p) + ')'; cx.fillStyle = f.c; cx.globalAlpha = 1 - p * p; var ty = f.y - p * 26; cx.strokeText(f.s2, f.x, ty); cx.fillText(f.s2, f.x, ty); cx.globalAlpha = 1; }
      return true;
    });
    if (FX.length > 120) FX.splice(0, FX.length - 120);
  }
  function txt(x, y, s, c, size, d) { FX.push({ k: 'txt', x: x, y: y, s2: s, c: c, s: size || 14, t: 0, d: d || .8 }); }

  /* ---------- savaş döngüsü ---------- */
  function startWave() { B = KY.newBattle(st); layout(B); renderTop(); }
  function onEvents() {
    B.ev.forEach(function (e) {
      if (e.t === 'hit') {
        var ranged = e.a.ro === 'ok' || e.a.ro === 'kam' || (e.a.side === 1 && e.a.ro === 'ok');
        if (ranged) FX.push({ k: 'ok', a: e.a, b: e.b, t: 0, d: .25, c: e.a.ro === 'kam' ? '#3fb8af' : e.a.side ? '#6e3a33' : '#5a3a1a' }); else e.a.lg = .22;
        e.b.hf = .14;
        if (e.a.side === 0 || e.c) txt(e.b.x + (Math.random() - .5) * 16, e.b.y - e.b.r * .6, nf(e.v), e.c ? '#e0913a' : (e.a.side ? '#f3d0c4' : '#fff'), e.c ? 19 : 14);
      } else if (e.t === 'heal' && e.v >= 1) { FX.push({ k: 'heal', b: e.b, t: 0, d: .5 }); txt(e.b.x, e.b.y - e.b.r * .4, '+' + nf(e.v), '#7fe0d6', 13); }
      else if (e.t === 'sk') { txt(e.a.x, e.a.y - e.a.r - 8, e.n, '#f2d58e', 15, 1.2); if (e.a.sk && e.a.sk.t === 'aoe') FX.push({ k: 'aoe', side: e.a.side, t: 0, d: .45 }); buzz(5); }
      else if (e.t === 'die' && e.b.side === 1 && B.arena == null) {
        var L = KY.lootFor(st, B, e.b); killT.push(Date.now());
        txt(e.b.x, e.b.y - e.b.r - 4, '+' + nf(L.g), '#e8c66a', e.b.kervan ? 19 : 13, e.b.kervan ? 1.4 : 1);
        if (e.b.kervan) feed('<span class="up"><i class="ic-akce"></i><b>Altın Kervan</b> ×10</span>');
        SES.akce += L.g;
        L.drops.forEach(function (d, i) { SES.n++; var o = SES.by[d.k] || (SES.by[d.k] = [0, 0, 0]); o[d.q]++; hazDrops++; ground(d, e.b, i, L.drops.length); feedDrop(d); });
        L.ups.forEach(function (u) { hazNew++; feed('<span class="up lvup">' + isvg(u.k, 24) + '<b>' + KY.IBY[u.k].n + ' Sv ' + u.lv + '</b><small>seviye atladı</small></span>', 3500); buzz(12); });
      }
    });
    B.ev.length = 0;
  }
  /* yere düşen eşya: canavardan sıçrar, yerde parlar, adı yazar, sonra Hazine'ye uçar */
  var QN = ['Sıradan', 'Nadir', 'Destansı'], QC = ['#d9d9e6', '#3fb8af', '#e8c66a'], SES = { n: 0, by: {}, akce: 0 }, hazDrops = 0;
  function ground(d, foe, i, n) {
    if (D.hidden || view !== 'akin') return;
    var sp = (i - (n - 1) / 2) * 34 + (Math.random() - .5) * 14;
    FX.push({ k: 'loot', d: 1.25, t: 0, q: d.q, im: img(iurl(d.k)), nm: (d.q ? QN[d.q] + ' ' : '') + KY.IBY[d.k].n, x0: foe.x, y0: foe.y, x1: Math.max(20, Math.min(CW - 20, foe.x + sp - 18)), y1: Math.min(CH - 40, foe.y + foe.r * .6), done: function (f) { fly(d, { x: f.x1, y: f.y1 }); } });
  }
  var FD = {};
  function feedDrop(d) {
    var key = d.k + d.q, e = FD[key], now = Date.now(), h = function (n) { return '<span class="up q' + d.q + '">' + isvg(d.k, 22) + '<b>' + KY.IBY[d.k].n + '</b>' + (n > 1 ? '<em>×' + n + '</em>' : '') + (d.q ? '<small>' + QN[d.q] + '</small>' : '') + '</span>'; };
    if (e && e.el.isConnected && now - e.t < 2500) { e.n++; e.t = now; e.el.innerHTML = h(e.n); clearTimeout(e.to); e.to = fadeLater(e.el, 2600); return; }
    var el = feed(h(1)); FD[key] = { el: el, n: 1, t: now, to: el.__to };
  }
  var flying = 0;
  function fly(d, foe) {
    if (D.hidden || flying > 8 || view !== 'akin') return;
    var r = cv.getBoundingClientRect(), t = D.querySelector('#nav [data-v="haz"] img').getBoundingClientRect();
    var el = D.createElement('img'); el.className = 'fly q' + d.q; el.src = iurl(d.k); el.alt = '';
    el.style.left = (r.left + foe.x - 14) + 'px'; el.style.top = (r.top + foe.y - 14) + 'px'; D.body.appendChild(el); flying++;
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.style.transform = 'translate(' + (t.left + t.width / 2 - r.left - foe.x) + 'px,' + (t.top + t.height / 2 - r.top - foe.y) + 'px) scale(.6)'; el.style.opacity = '.3'; }); });
    setTimeout(function () { el.remove(); flying--; }, 750);
  }
  function fadeLater(d, ms) { return setTimeout(function () { d.classList.add('out'); setTimeout(function () { d.remove(); }, 400); }, ms); }
  function feed(h, ms) {
    var f = $('feed'), d = D.createElement('div'); d.innerHTML = h; f.insertBefore(d, f.firstChild);
    while (f.children.length > 5) f.lastChild.remove();
    d.__to = fadeLater(d, ms || 2600); return d;
  }
  var acc = 0, last = 0, hudT = 0;
  function frame(ts) {
    var dt = Math.min(.1, (ts - (last || ts)) / 1000); last = ts;
    if (B) {
      acc += dt * (st.speed || 1);
      while (acc >= .05) {
        acc -= .05;
        if (B.done && B.arena != null) { gap += .05; if (gap > .9) { gap = 0; var ar = KY.arenaEnd(st, B); arResult(ar, B.opp); save(); startWave(); } }
        else if (B.done) { gap += .05; if (gap > .9) { gap = 0; var won = B.done === 1, w0 = st.wave, r = KY.waveEnd(st, won); if (r.tug) feed('<span class="up"><img src="../assets/img/dekor_bayrak_kirmizi.webp" alt=""><b>+' + r.tug + ' tuğ</b></span>'); if (!won) toast(B.boss && B.t >= B.lim ? 'Boss 30 saniyede yenilmedi. Güçlen, sonra İlerle’ye bas.' : 'Dalga ' + w0 + ' çok güçlü. Kahramanlarını güçlendir, sonra İlerle’ye bas.'); save(); startWave(); } }
        else { KY.step(B, .05); onEvents(); }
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
    setT($('r-akce').querySelector('b'), nf(st.akce)); setT($('r-tug').querySelector('b'), nf(st.tug)); setT($('r-guc').querySelector('b'), nf(KY.teamPower(st)));
    if (B && B.arena != null) setT($('wave'), '<b>Er Meydanı</b><small>' + esc(B.opp.n) + ' · ' + Math.max(0, Math.ceil(B.lim - B.t)) + ' sn</small>');
    else setT($('wave'), '<b>' + (KY.isBoss(st.wave) ? 'Boss · ' : '') + 'Dalga ' + st.wave + '</b><small>' + (B && B.boss && !B.done ? '⏳ ' + Math.max(0, Math.ceil(B.lim - B.t)) + ' sn' : 'En ileri: ' + Math.max(st.wave, st.maxWave - 1)) + '</small>');
    setT($('b-auto'), st.auto ? '<i>▶</i>İlerliyor' : '<i>⟳</i>Burada kal');
    $('b-auto').classList.toggle('on', !!st.auto);
    setT($('b-hiz'), (st.speed || 1) + '×');
    var star = Object.keys(st.heroes).some(function (k) { return KY.canStar(st, k); });
    badge('kah', star ? '★' : ''); badge('haz', hazDrops ? (hazDrops > 99 ? '99+' : String(hazDrops)) : ''); badge('kur', st.tug >= 10 ? '10' : KY.kutGain(st) > 0 ? '☽' : ''); var ar = st.ar; badge('mey', ar && (ar.left > 0 || ar.claimed !== KY.dayNo()) ? String(ar.left || '★') : '');
  }
  function badge(v, t) { var e = D.querySelector('#nav [data-v="' + v + '"] em'); if (!e) return; e.hidden = !t; setT(e, t); }

  /* ---------- Akın altı: takım ve hızlı seviye ---------- */
  function hpic(k, s) { var h = KY.HBY[k]; return '<span class="pic ' + (h.r === 'd' ? 'pd' : 'py') + (h.img.indexOf('npc_') === 0 ? ' full' : '') + '" style="width:' + s + 'px;height:' + s + 'px"><img src="' + imgSrc(h.img) + '" alt=""></span>'; }
  function stars(n) { var h = ''; for (var i = 0; i < 5; i++) h += '<i' + (i < n ? ' class="on"' : '') + '>★</i>'; return '<span class="stars">' + h + '</span>'; }
  function renderSquad() {
    var h = st.team.map(function (k) {
      var o = st.heroes[k], c = KY.lvCost(o.lv), ok = st.akce >= c;
      return '<button type="button" class="sq' + (ok ? ' ok' : '') + '" data-lv="' + k + '">' + hpic(k, 50) + '<b>Sv ' + o.lv + '</b><span class="cost"><i class="ic-akce"></i>' + nf(c) + '</span></button>';
    }).join('');
    if (st.team.length < 5 && Object.keys(st.heroes).length > st.team.length) h += '<button type="button" class="sq add" data-go="kah"><span class="plus">+</span><b>Takıma al</b></button>';
    setT($('squad'), h);
  }
  // basılı tutunca art arda seviye
  var holdT = null;
  function holdStart(k) { var n = 0; function go() { if (KY.levelUp(st, k)) { n++; buzz(4); renderSquad(); renderTop(); holdT = setTimeout(go, n < 3 ? 260 : 90); } else holdT = null; } go(); }
  function holdEnd() { if (holdT) { clearTimeout(holdT); holdT = null; } save(); }

  /* ---------- Kahramanlar ---------- */
  function renderKah() {
    var own = KY.HEROES.filter(function (h) { return st.heroes[h.k]; }), loc = KY.HEROES.filter(function (h) { return !st.heroes[h.k]; });
    own.sort(function (a, b) { var ta = st.team.indexOf(a.k) >= 0, tb = st.team.indexOf(b.k) >= 0; if (ta !== tb) return ta ? -1 : 1; return KY.power(KY.heroStats(st, b.k)) - KY.power(KY.heroStats(st, a.k)); });
    var card = function (h) {
      var o = st.heroes[h.k];
      if (!o) return '<button type="button" class="hc lk" data-h="' + h.k + '">' + hpic(h.k, 72) + '<b>' + esc(h.n) + '</b><small>Kurultayda</small></button>';
      var inT = st.team.indexOf(h.k) >= 0;
      return '<button type="button" class="hc' + (inT ? ' tm' : '') + '" data-h="' + h.k + '">' + hpic(h.k, 72) + stars(o.st) + '<b>' + esc(h.n) + '</b><small>' + KY.ROLE[h.ro].n + ' · Sv ' + o.lv + '</small>' + (KY.canStar(st, h.k) ? '<em class="dot">★</em>' : '') + (inT ? '<em class="tmk">Takım</em>' : '') + '</button>';
    };
    setT($('v-kah'), '<div class="vh"><h2>Kahramanlar</h2><span>Takım ' + st.team.length + '/5 · Güç ' + nf(KY.teamPower(st)) + '</span></div><div class="hgrid">' + own.map(card).join('') + loc.map(card).join('') + '</div>');
  }
  function heroSheet(k) {
    var h = KY.HBY[k], o = st.heroes[k], R = KY.ROLE[h.ro];
    if (!o) { sheet('<div class="hd">' + hpic(k, 120) + '<div><h2>' + esc(h.n) + '</h2><p class="mut">' + (h.r === 'd' ? 'Destansı' : 'Yiğit') + ' · ' + R.n + '</p><p>' + esc(h.d) + '</p><p class="gold">' + esc(h.sk.n) + '</p></div></div><p class="mut">Kurultayda çağrılarak katılır.</p><button type="button" class="big" data-go="kur">Kurultaya git</button>'); return; }
    var s = KY.heroStats(st, k), c = KY.lvCost(o.lv), need = KY.STAR_NEED[o.st], inT = st.team.indexOf(k) >= 0;
    var SKT = { aoe: 'Tüm düşmanlara vurur', big: 'En zayıf düşmana ağır darbe', heal: 'Tüm takımı iyileştirir', shield: 'Tüm takıma kalkan', buff: 'Takımın saldırısı 6 sn artar' };
    sheet('<div class="hd">' + hpic(k, 120) + '<div><h2>' + esc(h.n) + '</h2><p class="mut">' + (h.r === 'd' ? 'Destansı' : 'Yiğit') + ' · ' + R.n + '</p>' + stars(o.st) + '<p>' + esc(h.d) + '</p></div></div>' +
      '<div class="stats"><span><small>Seviye</small><b>' + o.lv + '</b></span><span><small>Can</small><b>' + nf(s.hp) + '</b></span><span><small>Saldırı</small><b>' + nf(s.atk) + '</b></span><span><small>Savunma</small><b>' + nf(s.def) + '</b></span><span><small>Güç</small><b>' + nf(KY.power(s)) + '</b></span></div>' +
      '<div class="skill"><b>' + esc(h.sk.n) + '</b><small>' + SKT[h.sk.t] + '</small></div>' +
      '<p class="mut">Kut eşiği: her 25 seviyede güç ×' + String(KY.P.mile).replace('.', ',') + '. Sıradaki: Sv ' + (Math.floor(o.lv / 25) + 1) * 25 + '</p>' +
      '<div class="row2"><button type="button" class="big" data-hl="' + k + '"' + (st.akce >= c ? '' : ' disabled') + '>Seviye atla · <i class="ic-akce"></i>' + nf(c) + '</button>' +
      '<button type="button" class="big alt" data-hs="' + k + '"' + (KY.canStar(st, k) ? '' : ' disabled') + '>' + (o.st >= 5 ? 'En yüksek yıldız' : '★ Yıldız · kart ' + o.kart + '/' + need) + '</button></div>' +
      '<button type="button" class="big ' + (inT ? 'ghost' : 'alt') + '" data-ht="' + k + '"' + (!inT && st.team.length >= 5 ? ' disabled' : '') + '>' + (inT ? 'Takımdan çıkar' : (st.team.length >= 5 ? 'Takım dolu (5)' : 'Takıma al')) + '</button>', k);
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
    setT($('v-haz'), '<div class="vh"><h2>Hazine</h2><span>Leşten düşen eşyalar üst üste biner. Her seviye kalıcı güç verir, sınırı yok.</span></div><p class="qual"><span class="q0">Sıradan 1</span><span class="q1">Nadir 4</span><span class="q2">Destansı 15</span> yığın</p><h3 class="sub">Takımlar</h3>' + setsHtml() + '<h3 class="sub">Eşyalar</h3><p class="mut sm">Eşyaya dokun: ne işe yarar, nereden düşer.</p><div class="items">' + rows + '</div>' + rates());
  }

  function setsHtml() {
    return '<div class="sets">' + KY.SETS.map(function (S) {
      var L = KY.setLv(st, S), mn = KY.setMin(st, S), nx = (L + 1) * 5;
      return '<div class="set' + (L ? ' on' : '') + '"><div class="sh"><b>' + S.n + '</b><em>' + (L ? 'Sv ' + L : 'kapalı') + '</em></div><div class="si">' + S.it.map(function (k) { var x = st.items[k], lv = x ? x.lv : 0; return '<span class="' + (lv >= nx ? 'ok' : '') + '">' + isvg(k, 26) + '<small>' + lv + '/' + nx + '</small></span>'; }).join('') + '</div><small>' + S.t + ' (her takım seviyesi)' + (L ? ' · şimdi ×' + L : '') + '</small></div>';
    }).join('') + '</div><p class="mut sm">Takımdaki her eşya Sv 5 olunca takım açılır; her 5 seviyede takım bir seviye daha atlar.</p>';
  }
  function itemSheet(k) {
    var it = KY.IBY[k], x = st.items[k] || { lv: 0, pt: 0 }, need = KY.itemNeed(x.lv), sets = KY.SETS.filter(function (S) { return S.it.indexOf(k) >= 0; });
    var cur = it.s === 'crit' ? (Math.min(.5, x.lv * it.v) * 100).toFixed(1) : Math.round(x.lv * it.v * 100), per = it.s === 'crit' ? (it.v * 100).toFixed(1) : Math.round(it.v * 100);
    sheet('<div class="hd"><span class="ii big">' + isvg(k, 72) + '</span><div><h2>' + it.n + '</h2><p class="gold">Sv ' + x.lv + ' · ' + it.t + ' +%' + cur + '</p><p class="mut">Her seviye +%' + per + ', sınırı yok.</p></div></div>' +
      '<div class="it"><div><b>Sıradaki seviye</b><u><i style="width:' + Math.min(100, x.pt / need * 100).toFixed(0) + '%"></i></u><small class="mut">' + x.pt + '/' + need + ' yığın · Sıradan 1, Nadir 4, Destansı 15 yığın sayar</small></div></div>' +
      '<p><b>Nereden düşer:</b> Dalga ' + it.u + '’ten sonra bütün canavarlardan (%' + Math.round(KY.P.drop * 100) + ' şans), boss’tan 3 eşya, Altın Kervan’dan kesin nadir ya da destansı.</p>' +
      (sets.length ? '<p><b>Takımı:</b> ' + sets.map(function (S) { return S.n; }).join(', ') + '</p>' : '') + '<button type="button" class="big ghost" data-close>Kapat</button>');
  }
  function rates() {
    var pc = function (v) { return '%' + String(Math.round(v * 1000) / 10).replace('.', ','); };
    var tr = Object.keys(KY.DROP).map(function (k) { var d = KY.DROP[k]; return '<tr><td>' + d.n + '</td><td>' + (k === 'foe' ? pc(KY.P.drop) : '%100') + '</td>' + d.q.map(function (q, i) { return '<td class="q' + i + '">' + pc(q) + '</td>'; }).join('') + '</tr>'; }).join('');
    return '<h3 class="sub">Düşme oranları</h3><div class="scroll"><table class="rt"><tr><th></th><th>Eşya düşer</th><th>Sıradan</th><th>Nadir</th><th>Destansı</th></tr>' + tr + '</table></div>' +
      '<p class="mut sm">Altın Kervan her dalgada %' + Math.round(KY.P.kervan * 100) + ' şansla gelir, saldırmaz, 10 kat akçe verir. Boss 12 kat akçe verir ve 30 saniyede yenilmeli. Altın Kemer eşya düşme şansını artırır.</p>';
  }

  /* ---------- Er Meydanı ---------- */
  function renderMey() {
    arTick();
    var ar = st.ar, ti = KY.tierOf(ar.pts), nx = KY.TIERS[ti + 1], d = KY.dayNo(), dr = KY.arDaily(st, ti), sd = AR_LEFT_DAYS();
    var opp = ar.opp.map(function (o, i) {
      return '<div class="op"><div class="opt"><b>' + esc(o.n) + '</b><small>' + pt(o.pts) + ' puan · Güç ' + nf(o.pow) + '</small></div><div class="opp">' + o.heroes.map(function (x) { return hpic(x.k, 34); }).join('') + '</div>' +
        '<button type="button" class="big' + (o.pow > KY.teamPower(st) * 1.05 ? ' ghost' : '') + '" data-ar="' + i + '"' + (ar.left > 0 ? '' : ' disabled') + '>Savaş</button></div>';
    }).join('');
    setT($('v-mey'), '<div class="vh"><h2>Er Meydanı</h2><span>Rakipler bilgisayarın kurduğu gölge boylardır (gerçek oyuncu değil). Takımın kendiliğinden dövüşür.</span></div>' +
      '<div class="rank"><div><small>Sıran</small><b>' + KY.TIERS[ti].n + '</b><small>' + pt(ar.pts) + ' puan' + (nx ? ' · ' + nx.n + ': ' + pt(nx.p) : '') + '</small></div><div><small>Bugünkü hak</small><b>' + ar.left + '/' + KY.AR_DAILY + '</b><small>Her gün yenilenir, birikmez</small></div></div>' +
      '<button type="button" class="big alt" data-arc' + (ar.claimed === d ? ' disabled' : '') + '>' + (ar.claimed === d ? 'Günlük ödül alındı' : 'Günlük ödül · +' + dr.tug + ' tuğ · <i class="ic-akce"></i>' + nf(dr.akce)) + '</button>' +
      '<div class="ops">' + opp + '</div><button type="button" class="big ghost" data-arr>Rakipleri yenile</button>' +
      '<p class="mut sm c">Sezon ' + KY.AR_SEASON + ' gün; bitmesine ' + sd + ' gün. Sezon sonu: sıraya göre ' + KY.arSeasonPrize(0).tug + '–' + KY.arSeasonPrize(KY.TIERS.length - 1).tug + ' tuğ. Kazanma ' + ar.w + ' · Kaybetme ' + ar.l + '</p>');
  }
  function AR_LEFT_DAYS() { var d = KY.dayNo(); return KY.AR_SEASON - (d % KY.AR_SEASON); }
  function arResult(r, o) {
    sheet('<h2>' + (r.won ? 'Zafer' : 'Yenilgi') + '</h2><p class="mut">' + esc(o.n) + '</p><div class="away"><div><b>' + (r.dl >= 0 ? '+' : '') + r.dl + '</b><small>puan</small></div><div><b>' + KY.TIERS[r.tier].n + '</b><small>' + pt(r.pts) + ' puan</small></div></div>' +
      '<div class="row2"><button type="button" class="big ghost" data-close>Akın’a dön</button><button type="button" class="big" data-go="mey">Meydana dön</button></div>');
  }

  /* ---------- Kurultay ---------- */
  var lastSum = null;
  function renderKur() {
    var res = lastSum ? '<div class="sumres">' + lastSum.map(function (r) { var h = KY.HBY[r.k]; return '<span class="sr' + (h.r === 'd' ? ' d' : '') + '">' + hpic(r.k, 58) + '<small>' + (r.isNew ? 'Yeni!' : '+1 kart') + '</small></span>'; }).join('') + '</div>' : '';
    setT($('v-kur'), '<div class="vh"><h2>Kurultay</h2><span>Boylar toplanır, kahramanlar sancağa gelir.</span></div>' +
      '<div class="kur"><img src="../assets/img/dekor_bayrak_kirmizi.webp" alt=""><b>' + nf(st.tug) + ' tuğ</b><small>Tuğ: her 5. dalgada 1, her boss dalgasında 3 (ilk geçişte)</small></div>' +
      '<div class="row2"><button type="button" class="big alt" data-sum="1"' + (st.tug >= 1 ? '' : ' disabled') + '>1 çağrı · 1 tuğ</button><button type="button" class="big" data-sum="10"' + (st.tug >= 10 ? '' : ' disabled') + '>10 çağrı · 10 tuğ</button></div>' +
      '<p class="mut c">Destansı %10 · ' + (30 - st.pity) + ' çağrı içinde kesin destansı' + (st.first10 ? '' : ' · İlk 10’luk çağrıda kesin destansı') + '</p>' + res + reborn());
  }
  function reborn() {
    var g = KY.kutGain(st), kv = Math.round(KY.P.kutV * 100);
    return '<h3 class="sub">Yeniden Doğuş</h3><div class="kut"><div><b>' + (st.kut || 0) + ' Kut</b><small>Tüm güç ve akçe +%' + (st.kut || 0) * kv + '</small></div>' +
      '<p class="mut sm">Dalga 1’e ve kahraman seviyelerine dönersin. Eşyalar, yıldızlar, kartlar, tuğ ve rekor kalır. Her Kut +%' + kv + ' kalıcı güç. Dalga 60’tan sonra açılır; ne kadar ileri gidersen o kadar Kut.</p>' +
      '<button type="button" class="big alt" data-reb' + (g > 0 ? '' : ' disabled') + '>' + (g > 0 ? 'Yeniden doğ · +' + g + ' Kut' : 'Kut için rekoru ilerlet (şimdi ' + (st.maxWave - 1) + ')') + '</button></div>' +
      '<h3 class="sub">Kayıt</h3><p class="mut sm">' + (CL.ok ? 'Bulut kaydı açık: oyunun hesabına bağlı, her 30 saniyede kaydedilir.' : 'Oyunun bu cihazda kaydediliyor.') + '</p><button type="button" class="big ghost" data-kod>Kayıt kodu (taşı / yedekle)</button>';
  }

  /* ---------- görevler, ganimet, yardım pencereleri ---------- */
  function questSheet() {
    var q = KY.quest(st), r = KY.rwVal(st, q.rw), dl = KY.dailies(st), all = dl.every(function (x) { return x.got; }), ga = st.dg && st.dg.got.all, ar = KY.rwVal(st, KY.DAILY_ALL);
    var rw = function (r) { return (r.tug ? '+' + r.tug + ' tuğ' : '') + (r.akce ? (r.tug ? ' · ' : '') + '+' + nf(r.akce) + ' akçe' : ''); };
    sheet('<h2>Görevler</h2><div class="qcard' + (q.done ? ' done' : '') + '"><small>Rehber görevi ' + (q.i + 1) + '</small><b>' + esc(q.n) + '</b><p class="mut">' + esc(q.h) + '</p><u><i style="width:' + (q.v / q.need * 100).toFixed(0) + '%"></i></u><small>' + nf(q.v) + '/' + nf(q.need) + ' · Ödül ' + rw(r) + '</small>' +
      (q.done ? '<button type="button" class="big" data-qc>Ödülü al</button>' : '<button type="button" class="big alt" data-go="' + q.go + '">Git</button>') + '</div>' +
      '<h3 class="sub">Günlük görevler</h3><p class="mut sm">Her gün yenilenir, birikmez.</p><div class="dl">' + dl.map(function (x) {
        var rr = KY.rwVal(st, x.rw);
        return '<div class="dq' + (x.got ? ' got' : '') + '"><div><b>' + x.n + '</b><u><i style="width:' + (x.v / x.need * 100).toFixed(0) + '%"></i></u><small>' + x.v + '/' + x.need + ' · ' + rw(rr) + '</small></div><button type="button" class="big' + (x.done && !x.got ? '' : ' ghost') + '" data-dq="' + x.k + '"' + (x.done && !x.got ? '' : ' disabled') + '>' + (x.got ? 'Alındı' : 'Al') + '</button></div>';
      }).join('') + '</div><button type="button" class="big alt" data-dq="all"' + (all && !ga ? '' : ' disabled') + '>' + (ga ? 'Günlük sandık alındı' : 'Hepsini bitir: günlük sandık · ' + rw(ar)) + '</button>');
  }
  function lootSheet() {
    var ks = Object.keys(SES.by);
    sheet('<h2>Bu oturumun ganimeti</h2><div class="away"><div><b>' + nf(SES.n) + '</b><small>eşya düştü</small></div><div><b><i class="ic-akce"></i>' + nf(SES.akce) + '</b><small>akçe</small></div></div>' +
      (ks.length ? '<div class="items">' + ks.map(function (k) { var o = SES.by[k], x = st.items[k]; return '<div class="it" data-it="' + k + '"><span class="ii">' + isvg(k, 32) + '</span><div><b>' + KY.IBY[k].n + ' <em>Sv ' + (x ? x.lv : 0) + '</em></b><small>' + [0, 1, 2].filter(function (q) { return o[q]; }).map(function (q) { return '<span class="q' + q + 't">' + o[q] + ' ' + QN[q].toLowerCase() + '</span>'; }).join(' · ') + '</small></div></div>'; }).join('') + '</div>' : '<p class="mut">Henüz eşya düşmedi. Canavarlar %' + Math.round(KY.P.drop * 100) + ' şansla eşya bırakır.</p>') +
      '<button type="button" class="big" data-go="haz">Hazine’ye git</button>');
  }
  function helpSheet() {
    var row = function (ic, t, d) { return '<div class="hp"><img src="../assets/img/' + ic + '.webp" alt=""><div><b>' + t + '</b><small>' + d + '</small></div></div>'; };
    sheet('<h2>Nasıl oynanır</h2><p>Kahramanların durmadan canavar keser. Sen onları güçlendirirsin; oyun kapalıyken de 12 saate kadar kazanırsın.</p>' +
      row('ikon_guc', 'Akın', 'Savaş ekranı. Alttaki kahraman kartına dokun: seviye atlar (basılı tut: hızlı). Düşen eşyalar yerde parlar ve Hazine’ye uçar. Üstteki şerit sıradaki görevin.') +
      row('ikon_migfer', 'Kahramanlar', 'Takımını kur (en çok 5). Aynı kahraman tekrar gelince kart olur, kartla yıldız verilir.') +
      row('sandik', 'Hazine', 'Toplanan eşyalar. Aynı eşya üst üste biner, seviye atlar; sınırı yok. Takımlar ek bonus verir.') +
      row('ikon_kalkan', 'Meydan', 'Er Meydanı: günde 5 savaş, sıra ve ödül. Rakipler bilgisayarın gölge boylarıdır.') +
      row('dekor_bayrak_kirmizi', 'Kurultay', 'Tuğ ile kahraman çağır. Dalga 60’tan sonra Yeniden Doğuş ile kalıcı Kut kazan. Kayıt kodu da burada.') +
      '<p class="mut sm">Boss her 10. dalgada gelir ve 30 saniyede yenilmeli. Yenilirsen bir dalga geri çekilirsin; güçlenince İlerle’ye bas.</p><button type="button" class="big" data-close>Anladım</button>');
  }

  /* ---------- görünüm, pencere, uyarı ---------- */
  function go(v) {
    view = v; D.querySelectorAll('.view').forEach(function (e) { e.classList.toggle('on', e.id === 'v-' + v); });
    D.querySelectorAll('#nav button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); });
    if (v === 'haz') { hazNew = 0; hazDrops = 0; }
    refresh(); if (v === 'akin') setTimeout(resize, 0);
  }
  function refresh() { renderTop(); if (view === 'kah') renderKah(); else if (view === 'haz') renderHaz(); else if (view === 'kur') renderKur(); else if (view === 'mey') renderMey(); else renderSquad(); }
  var sheetK = null;
  function sheet(h, k) { var s = $('sheet'); sheetK = k || null; s.innerHTML = '<div class="card"><button type="button" class="x" data-close aria-label="Kapat">✕</button>' + h + '</div>'; s.hidden = false; }
  function closeSheet() { $('sheet').hidden = true; sheetK = null; }
  var toT = null;
  function toast(h) { var t = $('toast'); t.innerHTML = h; t.hidden = false; clearTimeout(toT); toT = setTimeout(function () { t.hidden = true; }, 3200); }

  D.addEventListener('click', function (ev) {
    var t = ev.target, b;
    if ((b = t.closest('#nav [data-v]'))) { buzz(); go(b.dataset.v); return; }
    if ((b = t.closest('[data-go]'))) { closeSheet(); go(b.dataset.go); return; }
    if (t.id === 'sheet' || t.closest('[data-close]')) { closeSheet(); return; }
    if ((b = t.closest('#b-auto'))) { st.auto = !st.auto; buzz(); save(); renderTop(); return; }
    if ((b = t.closest('#b-hiz'))) { st.speed = st.speed === 2 ? 1 : 2; buzz(); save(); renderTop(); return; }
    if ((b = t.closest('[data-h]'))) { buzz(); heroSheet(b.dataset.h); return; }
    if ((b = t.closest('[data-hl]')) && !b.disabled) { if (KY.levelUp(st, b.dataset.hl)) { buzz(6); save(); heroSheet(b.dataset.hl); refresh(); } return; }
    if ((b = t.closest('[data-hs]')) && !b.disabled) { if (KY.starUp(st, b.dataset.hs)) { buzz([20, 40, 30]); toast('★ ' + KY.HBY[b.dataset.hs].n + ' ' + st.heroes[b.dataset.hs].st + ' yıldız oldu'); save(); heroSheet(b.dataset.hs); refresh(); } return; }
    if ((b = t.closest('[data-ht]')) && !b.disabled) { if (KY.toggleTeam(st, b.dataset.ht)) { buzz(); save(); heroSheet(b.dataset.ht); refresh(); if (B && !B.done && B.arena == null) startWave(); } else toast('Takımda en az 1 kahraman kalmalı.'); return; }
    if ((b = t.closest('[data-ar]')) && !b.disabled) { var nb = KY.arenaBattle(st, +b.dataset.ar); if (!nb) return; buzz([10, 30, 10]); save(); B = nb; gap = 0; layout(B); go('akin'); return; }
    if ((b = t.closest('[data-arc]')) && !b.disabled) { var rw = KY.arenaClaim(st); if (rw) { buzz(10); toast('+' + rw.tug + ' tuğ · +' + nf(rw.akce) + ' akçe'); save(); refresh(); } return; }
    if ((b = t.closest('[data-arr]'))) { KY.arenaRefresh(st); buzz(); save(); refresh(); return; }
    if ((b = t.closest('[data-reb]')) && !b.disabled) {
      if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.innerHTML = 'Emin misin? Dalga 1’e dönülür · tekrar bas'; return; }
      var gk = KY.rebirth(st); if (gk) { buzz([20, 40, 60]); save(); startWave(); toast('Yeniden doğdun: +' + gk + ' Kut. Güç ve akçe +%' + st.kut * Math.round(KY.P.kutV * 100)); refresh(); }
      return;
    }
    if ((b = t.closest('#q-main'))) { buzz(); var qq = KY.quest(st); if (qq.done) { var qr = KY.questClaim(st); toast('Görev tamam: ' + (qr.tug ? '+' + qr.tug + ' tuğ ' : '') + (qr.akce ? '+' + nf(qr.akce) + ' akçe' : '')); buzz([15, 30, 15]); save(); refresh(); } else questSheet(); return; }
    if ((b = t.closest('#q-day'))) { buzz(); questSheet(); return; }
    if ((b = t.closest('[data-qc]'))) { var q2 = KY.questClaim(st); if (q2) { buzz([15, 30, 15]); save(); refresh(); questSheet(); } return; }
    if ((b = t.closest('[data-dq]')) && !b.disabled) { var dr = KY.dailyClaim(st, b.dataset.dq); if (dr) { buzz([15, 30, 15]); toast((dr.tug ? '+' + dr.tug + ' tuğ ' : '') + (dr.akce ? '+' + nf(dr.akce) + ' akçe' : '')); save(); refresh(); questSheet(); } return; }
    if ((b = t.closest('#lootc'))) { buzz(); lootSheet(); return; }
    if ((b = t.closest('#b-help'))) { buzz(); helpSheet(); return; }
    if ((b = t.closest('[data-it]'))) { buzz(); itemSheet(b.dataset.it); return; }
    if ((b = t.closest('[data-kod]'))) { codeSheet(); return; }
    if ((b = t.closest('[data-kcp]'))) { var ta = $('kc'); try { navigator.clipboard.writeText(ta.value).then(function () { toast('Kod kopyalandı.'); }, function () { ta.select(); toast('Kodu seçtim, elle kopyala.'); }); } catch (e) { ta.select(); } return; }
    if ((b = t.closest('[data-kld]'))) {
      var o = readCode($('ki').value), m = $('km');
      if (!o) { m.textContent = 'Kod geçersiz.'; return; }
      if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = 'Şimdiki oyunun yerine geçecek · tekrar bas'; m.textContent = 'Koddaki oyun: dalga ' + (o.maxWave || 1) + ', ' + nf(o.kills || 0) + ' canavar.'; return; }
      closeSheet(); adopt(o, 'Kayıt yüklendi.'); CL.last = ''; cloudSave(); return;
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
    if (D.hidden) { lastHidden = Date.now(); save(); cloudSave(); }
    else if (lastHidden) { var away = (Date.now() - lastHidden) / 1000; lastHidden = 0; if (away > 60) { awayReport(away); save(); refresh(); } last = 0; }
  });
  W.addEventListener('pagehide', function () { save(); cloudSave(); });
  W.addEventListener('resize', function () { setTimeout(resize, 50); });
  setInterval(save, 5000); setInterval(cloudSave, 30000);

  load(); resize(); startWave(); refresh(); requestAnimationFrame(frame); cloudInit();
  try { if (!localStorage.getItem('kurtyolu_yardim')) { localStorage.setItem('kurtyolu_yardim', '1'); if ($('sheet').hidden) helpSheet(); } } catch (e) {}
  W.__ky = { st: function () { return st; }, save: save, go: go };
})();
