/* Ergenekon — 2.5D dünya haritası (30.11.2026). Eski 3D harita motoru (three.js) kaldırıldı; harita obadaki gibi elle boyanmış tek tuval.
   Oyun verisi ve kurallar aynen eskisi: s.nodes + pos(i) (kaynaklar), M (canavarlar), X6 yarıkları, CHS (sandık, Boy Obası, Kam Mağarası,
   Kutsal Yer), s.tz (Gezgin Tüccar), kurganlar (ergenekon-av.js), s.sq kafileleri, fog() sisi. Seçim de aynı: sel / selM (+RIFT_OFFSET),
   chest(i), tzGo(); bilgi alttan açılan panelde (#tm.world-detail-open). Kayda hiçbir alan eklenmez. */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__ahMap) return; W.__ahMap = 1;
  W.WORLD3D_ACTIVE = true; // eski SVG haritası çizilmez
  /* 01.12 hız: sayfa geneli gözlemciler (taş tema, yazı sığdırma, simge, çeviri, git) harita içindeki değişiklikleri işlemez */
  W.__mutSkip = function (ms) { for (var i = 0; i < ms.length; i++) { var t = ms[i].target; if (t && t.nodeType !== 1) t = t.parentElement; if (!t || !t.closest || !t.closest('#ah-map')) return false; } return true; };

  var U = 40, M0 = -6, SPAN = 100 - 2 * M0, WS = SPAN * U; // mantıksal 0–100 → piksel; kenarda 6 birimlik dağ payı
  function px(v) { return (v - M0) * U; }
  function S() { return W.s; }
  function ek() { var s = S(); s.ek = s.ek || {}; return s.ek; }
  function rnd(a) { var x = Math.sin(a * 9301 + 49297) * 233280; return x - Math.floor(x); }
  function img(k) { var v = W.IMG && W.IMG[k]; if (typeof v === 'string' && (v.indexOf('data:') === 0 || v.indexOf('blob:' + location.origin) === 0)) return v; if (FILE[k] === undefined) FILE[k] = !(v && /^canavar_(1[4-9]|[2-9]\d)$/.test(k)); return FILE[k] ? 'assets/img/' + k + '.webp' : v; }
  var FILE = {};
  function nf(n) { try { return W.nf(n); } catch (e) { return String(Math.floor(n)); } }
  function ft(t) { try { return W.ft(t); } catch (e) { return Math.ceil(t) + ' sn'; } }
  // haritadaki sayaçlar dakika hassasiyetinde (saniyelik değişim tüm sayfanın stilini her saniye yeniden hesaplatıyordu); kesin süre seçim panelinde
  function fm(t) { t = Math.max(0, +t || 0); if (t < 60) return '<1dk'; if (t < 3600) return Math.ceil(t / 60) + 'dk'; var h = Math.floor(t / 3600), m = Math.ceil((t % 3600) / 60); return h + 'sa' + (m ? ' ' + m + 'dk' : ''); }
  function fogAt(x, y) { try { return typeof W.fog === 'function' && W.fog(x, y); } catch (e) { return false; } }
  function terrPos(i) { var a = (i * 60 + 30) * Math.PI / 180; return [50 + 46 * Math.cos(a), 50 + 46 * Math.sin(a)]; }

  /* ---------- boyalı zemin: karlı Ergenekon vadisi, çevresi dağ ---------- */
  function paint(cv) {
    var K = .4, N = Math.round(WS * K); cv.width = N; cv.height = N; var g = cv.getContext('2d');
    var R2 = 640, oc = D.createElement('canvas'); oc.width = oc.height = R2;
    var og = oc.getContext('2d'), id = og.createImageData(R2, R2), d = id.data;
    function grid(cell, seed) { var gw = Math.ceil(R2 / cell) + 2, a = new Float32Array(gw * gw); for (var j = 0; j < a.length; j++) a[j] = rnd(j * 1.37 + seed); return { c: cell, w: gw, a: a }; }
    function smp(G, x, y) { var fx = x / G.c, fy = y / G.c, ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty); var o = iy * G.w + ix, a = G.a; return (a[o] * (1 - tx) + a[o + 1] * tx) * (1 - ty) + (a[o + G.w] * (1 - tx) + a[o + G.w + 1] * tx) * ty; }
    var G1 = grid(86, 3), G2 = grid(32, 7), G3 = grid(11, 13), G4 = grid(4, 17), GP = grid(58, 29), GR = grid(130, 31);
    var H = new Float32Array(R2 * R2), MK = new Float32Array(R2 * R2), x, y, i;
    for (y = 0; y < R2; y++) for (x = 0; x < R2; x++) {
      var lx = M0 + (x + .5) / R2 * SPAN, ly = M0 + (y + .5) / R2 * SPAN, r = Math.hypot(lx - 50, ly - 50);
      var rim = 50 + (smp(GR, x, y) - .5) * 9, m = Math.max(0, Math.min(1, (r - rim + 3) / 9));
      var n = smp(G1, x, y) * .5 + smp(G2, x, y) * .32 + smp(G3, x, y) * .18;
      var ridge = 1 - Math.abs(smp(G2, x * 1.3, y * 1.3) * 2 - 1);
      H[y * R2 + x] = n * .55 + m * m * (1.1 + ridge * 1.6 + smp(G3, x, y) * .5); MK[y * R2 + x] = m;
    }
    // Whiteout tarzı (kullanıcının örneği, 30.11): açık lavanta-mavi kar, yumuşak kızıl-kahve toprak lekeleri, mavimsi gölge
    var SN = [204, 207, 225], TU = [186, 150, 152], RK = [146, 148, 170], SH = [152, 156, 190];
    for (y = 0; y < R2; y++) for (x = 0; x < R2; x++) {
      var o = y * R2 + x, x0 = Math.max(0, x - 1), x1 = Math.min(R2 - 1, x + 1), y0 = Math.max(0, y - 1), y1 = Math.min(R2 - 1, y + 1);
      var dx = H[y * R2 + x1] - H[y * R2 + x0], dy = H[y1 * R2 + x] - H[y0 * R2 + x], m2 = MK[o];
      var shade = -(dx * .8 + dy * .6) * 9, slope = Math.hypot(dx, dy) * 14;
      var pn = smp(GP, x, y) * .75 + smp(G2, x, y) * .25, tp = Math.max(0, Math.min(1, (pn - .6) * 5)) * (1 - m2) * .5, f = smp(G4, x, y);
      var c0 = SN[0] + (TU[0] - SN[0]) * tp, c1 = SN[1] + (TU[1] - SN[1]) * tp, c2 = SN[2] + (TU[2] - SN[2]) * tp;
      var rk = Math.max(0, Math.min(.8, slope * m2 * 1.1 + m2 * (f - .6)));
      c0 += (RK[0] - c0) * rk; c1 += (RK[1] - c1) * rk; c2 += (RK[2] - c2) * rk;
      var l = Math.max(.74, Math.min(1.1, 1 + shade * (.18 + m2 * .4))) * (.97 + f * .05), b = l < 1 ? (1 - l) * 1.4 : 0;
      d[o * 4] = c0 * l * (1 - b) + SH[0] * b; d[o * 4 + 1] = c1 * l * (1 - b) + SH[1] * b; d[o * 4 + 2] = c2 * l * (1 - b) + SH[2] * b; d[o * 4 + 3] = 255;
    }
    og.putImageData(id, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(oc, 0, 0, N, N);
    g.setTransform(K, 0, 0, K, 0, 0);
    function inVale(lx, ly, pad) { return Math.hypot(lx - 50, ly - 50) < 47 - (pad || 0); }
    // donmuş dereler (açık buz)
    g.lineCap = 'round'; g.lineJoin = 'round';
    [[[72, -6], [68, 8], [76, 20], [83, 34], [84, 50], [95, 60], [106, 64]], [[-6, 70], [6, 66], [16, 74], [22, 86], [30, 98], [33, 106]]].forEach(function (pts, k) {
      function pass(w, c, j) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(function (p, q) { var X = px(p[0]) + (j ? (rnd(q * 3 + k) - .5) * j : 0), Y = px(p[1]) + (j ? (rnd(q * 5 + k) - .5) * j : 0); q ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); }
      pass(80, 'rgba(150,156,192,.3)', 18); pass(56, '#b6c0dc', 10); pass(36, '#c9d2ea'); pass(12, 'rgba(242,246,252,.75)', 14);
    });
    // rüzgâr izi ve kar dokusu: tekrar eden döşeme
    var tl = D.createElement('canvas'); tl.width = tl.height = 384; var tg = tl.getContext('2d');
    for (i = 0; i < 700; i++) { x = rnd(i * 3.1) * 384; y = rnd(i * 7.7) * 384; var L = 5 + rnd(i * 1.9) * 12, an = -.2 + (rnd(i * 2.3) - .5) * .25, lt = rnd(i * 1.3) < .65;
      tg.strokeStyle = lt ? 'rgba(255,255,255,.24)' : 'rgba(120,124,168,.09)'; tg.lineWidth = .8 + rnd(i * 5.1) * 1.2; tg.beginPath(); tg.moveTo(x, y); tg.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L); tg.stroke(); }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = g.createPattern(tl, 'repeat'); g.fillRect(0, 0, N, N); g.restore();
    // karlı kayalar
    for (i = 0; i < 260; i++) { var kx = M0 + rnd(i * 6.1 + 3) * SPAN, ky = M0 + rnd(i * 4.3 + 9) * SPAN; if (!inVale(kx, ky, 1) || clearOf(kx, ky, 1.8)) continue; x = px(kx); y = px(ky); var r3 = 12 + rnd(i) * 18;
      g.fillStyle = 'rgba(112,114,156,.28)'; g.beginPath(); g.ellipse(x + r3 * .5, y + r3 * .35, r3 * 1.3, r3 * .5, 0, 0, 7); g.fill();
      g.fillStyle = '#9496b0'; g.beginPath(); g.ellipse(x, y, r3 * 1.1, r3 * .78, 0, 0, 7); g.fill();
      g.fillStyle = '#eef0f8'; g.beginPath(); g.ellipse(x - r3 * .12, y - r3 * .3, r3 * .95, r3 * .5, 0, 0, 7); g.fill(); }
    // karlı çam öbekleri (mavi-gri gövde, üstü kar)
    function pine(x, y, h) {
      g.fillStyle = 'rgba(112,114,156,.32)'; g.beginPath(); g.ellipse(x + h * .32, y + h * .02, h * .42, h * .13, .1, 0, 7); g.fill();
      g.fillStyle = '#6b6274'; g.fillRect(x - h * .035, y - h * .14, h * .07, h * .14);
      for (var k = 0; k < 4; k++) { var by = y - h * (.1 + k * .2), w = h * (.34 - k * .066), tt = by - h * .3;
        g.fillStyle = k % 2 ? '#7d86aa' : '#727b9f'; g.beginPath(); g.moveTo(x - w, by); g.lineTo(x, tt); g.lineTo(x + w, by); g.closePath(); g.fill();
        g.fillStyle = 'rgba(240,242,250,.96)'; g.beginPath(); g.moveTo(x - w * .96, by - h * .01); g.lineTo(x + w * .05, tt + h * .02); g.lineTo(x + w * .35, by - h * .1); g.lineTo(x - w * .1, by - h * .05); g.closePath(); g.fill(); }
    }
    var trees = [];
    for (i = 0; i < 130; i++) { var cx = M0 + rnd(i * 9.7 + 2) * SPAN, cy = M0 + rnd(i * 5.3 + 8) * SPAN, rr = Math.hypot(cx - 50, cy - 50); if (rr > 58 || clearOf(cx, cy, 2.4)) continue;
      var n2 = 5 + Math.floor(rnd(i * 2.1) * 10); for (var t2 = 0; t2 < n2; t2++) { var tx = cx + (rnd(i * 31 + t2) - .5) * 6, ty = cy + (rnd(i * 17 + t2 * 3) - .5) * 4; if (!clearOf(tx, ty, 1.5)) trees.push([px(tx), px(ty), 70 + rnd(i + t2 * 7) * 50]); } }
    trees.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (t) { pine(t[0], t[1], t[2]); });
    // obanın çevresi: çiğnenmiş kar
    g.fillStyle = 'rgba(176,150,160,.28)'; g.beginPath(); g.ellipse(px(50), px(50.6), 5.2 * U, 3.2 * U, 0, 0, 7); g.fill();
    for (i = 0; i < 400; i++) { var a2 = rnd(i * 1.3) * 6.283, r4 = Math.sqrt(rnd(i * 2.1)); g.fillStyle = rnd(i * 3.3) < .5 ? 'rgba(150,122,130,.28)' : 'rgba(244,246,252,.5)'; g.beginPath(); g.arc(px(50) + Math.cos(a2) * r4 * 5 * U, px(50.6) + Math.sin(a2) * r4 * 3 * U, 3 + rnd(i) * 5, 0, 7); g.fill(); }
    // kenarlarda soğuk pus
    var vg = g.createRadialGradient(WS / 2, WS / 2, WS * .32, WS / 2, WS / 2, WS * .72); vg.addColorStop(0, 'rgba(210,212,232,0)'); vg.addColorStop(1, 'rgba(196,200,226,.5)'); g.fillStyle = vg; g.fillRect(0, 0, WS, WS);
  }
  /* 30.11: haritada görünüm yerleşimi — oyundaki konumlar (pos(i), M) değişmez (yol süreleri onlardan); yalnız ekranda üst üste binen
     madenler, hayvanlar ve noktalar birbirinden en az kadar itilir. Sabit tohum: her açılışta aynı yer. */
  var LAY = { key: '', p: {} };
  function layout() {
    var s = S(), M = W.M || [], C = W.CHS || [], X6 = W.X6, kg = [], rf = [];
    try { if (W.ergenekonAv) kg = W.ergenekonAv.kurgans(); } catch (e) {}
    M.forEach(function (d, m) { try { if (X6 && X6.rfOn(m)) rf.push(m); } catch (e) {} });
    var key = (s.nodes || []).length + ':' + M.length + ':' + (kg[0] && kg[0].id) + ':' + rf.join(',');
    if (LAY.key === key) return LAY.p;
    var P = [];
    function add(id, x, y, r, pin) { P.push({ id: id, x: x + (pin ? 0 : (rnd(P.length * 7.3) - .5) * .2), y: y + (pin ? 0 : (rnd(P.length * 3.1) - .5) * .2), r: r, pin: pin }); }
    add('me', 50, 50, 5.2, 1);
    for (var i = 0; i < 6; i++) { var t = terrPos(i); add('T' + i, t[0], t[1], 2.8, 1); }
    (s.nodes || []).forEach(function (n, i) { var q = [50, 50]; try { q = W.pos(i); } catch (e) {} add('n' + i, q[0], q[1], 1.75); });
    M.forEach(function (d, m) { var b = d[5] !== undefined ? d[5] : m, big = b < 12 || FAUNA[b]; add('m' + m, d[3], d[4], big ? 1.6 : 1.15); });
    rf.forEach(function (m) { var d = M[m]; add('r' + m, d[3] + (d[3] < 50 ? 8.5 : -8.5), d[4] - 4.5, 1.6); });
    C.forEach(function (c, i) { add('p' + i, c[0], c[1], c[2] ? 1.4 : 1.1); });
    kg.forEach(function (k) { add('kg' + k.id, k.x, k.y, 1.3); });
    for (var it = 0; it < 60; it++) {
      var moved = 0;
      for (var a = 0; a < P.length; a++) for (var b2 = a + 1; b2 < P.length; b2++) {
        var A = P[a], B = P[b2], dx = B.x - A.x, dy = B.y - A.y, need = A.r + B.r; if (Math.abs(dx) > need || Math.abs(dy) > need) continue;
        var dd = Math.hypot(dx, dy); if (dd >= need) continue; if (dd < 1e-4) { dx = rnd(a + b2) - .5; dy = rnd(a * 3 + b2) - .5; dd = Math.hypot(dx, dy); }
        var push = (need - dd) / dd * .5, wa = A.pin ? 0 : B.pin ? 1 : .5, wb = B.pin ? 0 : A.pin ? 1 : .5; if (!wa && !wb) continue;
        A.x -= dx * push * wa * 2; A.y -= dy * push * wa * 2; B.x += dx * push * wb * 2; B.y += dy * push * wb * 2; moved++;
      }
      P.forEach(function (q) { if (q.pin) return; var r = Math.hypot(q.x - 50, q.y - 50); if (r > 47) { q.x = 50 + (q.x - 50) * 47 / r; q.y = 50 + (q.y - 50) * 47 / r; } });
      if (!moved) break;
    }
    var out = {}; P.forEach(function (q) { out[q.id] = [q.x, q.y]; });
    LAY.key = key; LAY.p = out; SPOTS = null; return out;
  }
  function at(id, x, y) { var q = layout()[id]; return q || [x, y]; }
  // sabit hedeflerin çevresi boş kalsın (ağaç ve kaya üstüne binmesin)
  var SPOTS = null;
  function spots() {
    if (SPOTS) return SPOTS; var L = [[50, 50, 6]], P = layout();
    for (var id in P) if (id !== 'me') L.push([P[id][0], P[id][1], id[0] === 'T' ? 2 : 1]);
    return (SPOTS = L);
  }
  function clearOf(x, y, r) { var L = spots(); for (var i = 0; i < L.length; i++) if (Math.hypot(x - L[i][0], y - L[i][1]) < r * L[i][2] + (L[i][2] > 1 ? L[i][2] : 0)) return true; return false; }

  /* ---------- sis bulutu ---------- */
  var FN = 300, FOGTEX = null;
  function fogTex() {
    if (FOGTEX) return FOGTEX; var c = D.createElement('canvas'); c.width = c.height = FN; var g = c.getContext('2d'), id = g.createImageData(FN, FN), d = id.data;
    function grid(cell, seed) { var gw = Math.ceil(FN / cell) + 2, a = new Float32Array(gw * gw); for (var j = 0; j < a.length; j++) a[j] = rnd(j * 2.71 + seed); return { c: cell, w: gw, a: a }; }
    function smp(G, x, y) { var fx = x / G.c, fy = y / G.c, ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy; tx = tx * tx * (3 - 2 * tx); ty = ty * ty * (3 - 2 * ty); var o = iy * G.w + ix, a = G.a; return (a[o] * (1 - tx) + a[o + 1] * tx) * (1 - ty) + (a[o + G.w] * (1 - tx) + a[o + G.w + 1] * tx) * ty; }
    var A = grid(40, 5), B = grid(14, 9), C = grid(5, 11);
    for (var y = 0; y < FN; y++) for (var x = 0; x < FN; x++) { var n = smp(A, x, y) * .55 + smp(B, x, y) * .3 + smp(C, x, y) * .15, o = (y * FN + x) * 4, v = 190 + n * 56;
      d[o] = v - 34; d[o + 1] = v - 31; d[o + 2] = v - 10; d[o + 3] = 232 + n * 23; }
    g.putImageData(id, 0, 0); return (FOGTEX = c);
  }
  function drawFog(cv) {
    var s = S(), rv = (ek().rv || []), key = s.fx + ':' + rv.length; if (cv.__k === key) return; cv.__k = key;
    if (cv.width !== FN) { cv.width = cv.height = FN; }
    var g = cv.getContext('2d'), k = FN / SPAN; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, FN, FN); g.drawImage(fogTex(), 0, 0);
    if (s.fx >= 100) { g.clearRect(0, 0, FN, FN); return; }
    g.globalCompositeOperation = 'destination-out';
    function hole(x, y, r, soft) { var X = (x - M0) * k, Y = (y - M0) * k, R = (r + 1.2) * k, gr = g.createRadialGradient(X, Y, Math.max(0, (r - soft) * k), X, Y, R); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill(); }
    hole(50, 50, s.fx * .52, 3.5); rv.forEach(function (p) { hole(p[0], p[1], 9, 3); });
    g.globalCompositeOperation = 'source-over';
  }

  /* ---------- sahne ---------- */
  var R = { el: null, world: null, ents: null, fog: null, svg: null, s: .72, x: 0, y: 0, items: {}, built: false, pend: null };
  function mapv() { return D.getElementById('mapv'); }
  function build() {
    var mv = mapv(); if (!mv || !S() || !mv.clientWidth) return false;
    css();
    R.el = D.createElement('div'); R.el.id = 'ah-map';
    R.world = D.createElement('div'); R.world.className = 'hm-world'; R.world.style.width = WS + 'px'; R.world.style.height = WS + 'px';
    var c = ground(); R.world.appendChild(c);
    R.svg = D.createElementNS('http://www.w3.org/2000/svg', 'svg'); R.svg.setAttribute('class', 'hm-routes'); R.svg.setAttribute('viewBox', '0 0 ' + WS + ' ' + WS); R.svg.setAttribute('width', WS); R.svg.setAttribute('height', WS); R.world.appendChild(R.svg);
    R.fog = D.createElement('canvas'); R.fog.className = 'hm-fog'; R.world.appendChild(R.fog);
    R.ents = D.createElement('div'); R.ents.className = 'hm-ents'; R.world.appendChild(R.ents);
    R.el.appendChild(R.world);
    R.home = D.createElement('button'); R.home.type = 'button'; R.home.className = 'hm-home'; R.home.hidden = true; R.home.setAttribute('aria-label', 'Obama dön');
    R.home.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="#fff"><path d="M12 3l9 8h-3v9h-5v-6h-2v6H6v-9H3z"/></svg><b></b><i class="hm-hp"></i>';
    R.home.addEventListener('click', function () { center(50, 50, true); });
    R.co = D.createElement('button'); R.co.type = 'button'; R.co.className = 'hm-co'; R.co.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg><span></span>';
    R.co.addEventListener('click', function () { if (W.ekOpenFind) W.ekOpenFind(); });
    R.el.appendChild(R.home); R.el.appendChild(R.co);
    mv.insertBefore(R.el, mv.firstChild); mv.classList.add('has-world3d', 'ah-map');
    input(); R.built = true; measure();
    try { new ResizeObserver(function () { measure(); clamp(); apply(); }).observe(R.el); } catch (e) {}
    R.s = mv.clientWidth < 700 ? .74 : .9; /* 30.11: yakın açı (kullanıcı); uzaktakiler kaydırarak / ARA ile */ center(50, 50, false);
    return true;
  }
  /* 01.12 hız: boyut her harekette ölçülmez (ölçmek tüm haritanın stilini yeniden hesaplatıyordu); yalnız boyut değişince */
  var BW = 0, BH = 0;
  function measure() { if (!R.el) return; var w = R.el.clientWidth, h = R.el.clientHeight; if (w && h) { BW = w; BH = h; } }
  function bounds() { var w = BW || 400, h = BH || 600; return { w: w, h: h, min: Math.max(.58, w / WS, h / WS), max: 1.3 }; }
  function clamp() { var b = bounds(); R.s = Math.max(b.min, Math.min(b.max, R.s)); var ww = WS * R.s; R.x = ww <= b.w ? (b.w - ww) / 2 : Math.min(0, Math.max(b.w - ww, R.x)); R.y = ww <= b.h ? (b.h - ww) / 2 : Math.min(0, Math.max(b.h - ww, R.y)); }
  function apply() {
    R.world.style.transform = 'translate3d(' + R.x.toFixed(1) + 'px,' + R.y.toFixed(1) + 'px,0) scale(' + R.s.toFixed(4) + ')';
    var iv = Math.max(1, Math.min(1.4, .7 / R.s)).toFixed(2); if (R.isv !== iv) { R.isv = iv; R.ents.style.setProperty('--is', iv); R.ents.style.setProperty('--bs', (1 / R.s).toFixed(3)); } /* --bs: baloncuk ekranda hep aynı boyda */ /* --is kaydırılan katmanda değil: orada her karede tüm etiketler yeniden hesaplanıyordu */ // yalnız ölçek değişince (tüm etiketler yeniden hesaplanır)
    hud(); cullSoon();
  }
  /* ekran dışındaki hedefler gizlenir (çizim, stil ve dokunma hesabı yalnız görünenler için); kenarda bir ekran payı */
  var cullT = 0, cullX = null;
  function cullSoon() { if (cullT) return; cullT = setTimeout(function () { cullT = 0; cull(); }, 120); }
  function cull() {
    if (!R.built) return; var b = bounds(), m = Math.max(b.w, b.h) * .6, x0 = (-R.x - m) / R.s, x1 = (-R.x + b.w + m) / R.s, y0 = (-R.y - m) / R.s, y1 = (-R.y + b.h + m) / R.s;
    for (var id in R.items) { var e = R.items[id], q = e.__xy; if (!q) continue; var off = q[0] < x0 || q[0] > x1 || q[1] < y0 || q[1] > y1; if (e.__off !== off) { e.__off = off; e.style.display = off ? 'none' : ''; } }
  }
  // obaya uzaklık düğmesi (oba ekran dışındayken kenarda, yönünü gösterir) ve alt koordinat şeridi
  function hud() {
    if (!R.home) return; var b = bounds(), hx = R.x + px(50) * R.s, hy = R.y + (px(50) - 120) * R.s, cx = (b.w / 2 - R.x) / R.s / U + M0, cy = (b.h * .46 - R.y) / R.s / U + M0;
    var t = 'X:' + Math.round(cx * 10) + '  Y:' + Math.round(cy * 10), sp = R.co.lastChild; if (sp.textContent !== t) sp.textContent = t;
    var out = (hx < 20 || hx > b.w - 20 || hy < 90 || hy > b.h - 150) && !D.querySelector('.ek-ov') && !D.body.classList.contains('hm-info') && !(R.pick >= 0); /* alttan pencere açıkken hedefi örtmesin */ if (R.home.hidden === out) R.home.hidden = !out; if (!out) return;
    var mx = b.w / 2, my = b.h / 2, dx = hx - mx, dy = hy - my, k = Math.min((b.w / 2 - 44) / Math.abs(dx || 1), (b.h / 2 - 120) / Math.abs(dy || 1)), x = mx + dx * k, y = my + dy * k;
    R.home.style.transform = 'translate(' + (x - 34).toFixed(0) + 'px,' + (y - 34).toFixed(0) + 'px)';
    R.home.lastChild.style.transform = 'rotate(' + (Math.atan2(dy, dx) * 180 / Math.PI).toFixed(0) + 'deg)';
    var km = Math.round(Math.hypot(cx - 50, cy - 50) * 2) + 'km'; if (R.home.children[1].textContent !== km) R.home.children[1].textContent = km;
  }
  var anim = 0;
  function center(lx, ly, smooth, ry) {
    if (!R.built) { R.pend = [lx, ly]; return; }
    var b0 = bounds(); R.s = Math.max(b0.min, Math.min(b0.max, R.s));
    var b = bounds(), op = D.getElementById('tm') && D.getElementById('tm').classList.contains('world-detail-open'), tx = b.w / 2 - px(lx) * R.s, ty = b.h * (ry || (op ? .3 : .46)) - px(ly) * R.s;
    cancelAnimationFrame(anim);
    if (!smooth) { R.x = tx; R.y = ty; clamp(); apply(); return; }
    var sx = R.x, sy = R.y, t0 = performance.now();
    (function step(now) { var e = Math.min(1, (now - t0) / 450), q = e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2; R.x = sx + (tx - sx) * q; R.y = sy + (ty - sy) * q; clamp(); apply(); if (e < 1) anim = requestAnimationFrame(step); })(t0);
  }

  /* ---------- dokunma: kaydır, iki parmakla yakınlaş, dokun = seç ---------- */
  function input() {
    var P = {}, n = 0, st = null, pin = null, moved = false, vx = 0, vy = 0, lt = 0, lx = 0, ly = 0, raf = 0;
    var OR = null; // kap konumu dokunuş başında bir kez okunur (her harekette okumak düzeni zorluyordu)
    function rel(e) { if (!OR) { var r = R.el.getBoundingClientRect(); OR = [r.left, r.top]; } return [e.clientX - OR[0], e.clientY - OR[1]]; }
    var fq = 0; function frame() { if (fq) return; fq = requestAnimationFrame(function () { fq = 0; clamp(); apply(); }); } // hareketler kare başına bir kez uygulanır
    function glide() { if (Math.abs(vx) + Math.abs(vy) < .03) return; R.x += vx * 16; R.y += vy * 16; vx *= .92; vy *= .92; clamp(); apply(); raf = requestAnimationFrame(glide); }
    function pinchStart() { var k = Object.keys(P), a = P[k[0]], b = P[k[1]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; pin = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, s: R.s, wx: (m[0] - R.x) / R.s, wy: (m[1] - R.y) / R.s }; st = null; moved = true; }
    R.el.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.hm-home,.hm-co')) return;
      cancelAnimationFrame(raf); cancelAnimationFrame(anim); vx = vy = 0; if (!Object.keys(P).length) OR = null; P[e.pointerId] = rel(e); n = Object.keys(P).length;
      try { R.el.setPointerCapture(e.pointerId); } catch (x) {}
      if (n === 1) { var p = P[e.pointerId]; st = { id: e.pointerId, x: p[0], y: p[1], ox: R.x, oy: R.y, t: e.target }; moved = false; lx = p[0]; ly = p[1]; lt = performance.now(); }
      else if (n === 2) pinchStart();
    });
    R.el.addEventListener('pointermove', function (e) {
      if (!P[e.pointerId]) return; var p = P[e.pointerId] = rel(e);
      if (pin && Object.keys(P).length >= 2) { var k = Object.keys(P), a = P[k[0]], b = P[k[1]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], bd = bounds();
        R.s = Math.max(bd.min, Math.min(bd.max, pin.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / pin.d)); R.x = m[0] - pin.wx * R.s; R.y = m[1] - pin.wy * R.s; frame(); return; }
      if (!st || e.pointerId !== st.id) return; var dx = p[0] - st.x, dy = p[1] - st.y;
      if (!moved && Math.hypot(dx, dy) > 8) moved = true; if (!moved) return;
      var now = performance.now(), dt = Math.max(1, now - lt); vx = (p[0] - lx) / dt; vy = (p[1] - ly) / dt; lx = p[0]; ly = p[1]; lt = now;
      R.x = st.ox + dx; R.y = st.oy + dy; frame();
    });
    function up(e) {
      if (!P[e.pointerId]) return; delete P[e.pointerId]; var left = Object.keys(P);
      if (pin) { if (left.length < 2) { pin = null; if (left.length === 1) { var q = P[left[0]]; st = { id: +left[0], x: q[0], y: q[1], ox: R.x, oy: R.y }; moved = true; lx = q[0]; ly = q[1]; lt = performance.now(); } } return; }
      if (!st || e.pointerId !== st.id) return; var was = st; st = null;
      if (!moved && e.type === 'pointerup') tap(D.elementFromPoint(e.clientX, e.clientY) || was.t); else if (performance.now() - lt < 80) glide();
    }
    R.el.addEventListener('pointerup', up); R.el.addEventListener('pointercancel', up);
    R.el.addEventListener('wheel', function (e) { e.preventDefault(); if (e.ctrlKey || Math.abs(e.deltaY) > Math.abs(e.deltaX) * 2 && !e.shiftKey) { var p = rel(e), wx = (p[0] - R.x) / R.s, wy = (p[1] - R.y) / R.s, b = bounds(); R.s = Math.max(b.min, Math.min(b.max, R.s * (e.deltaY < 0 ? 1.12 : 1 / 1.12))); R.x = p[0] - wx * R.s; R.y = p[1] - wy * R.s; } else { R.x -= e.deltaX; R.y -= e.deltaY; } clamp(); apply(); }, { passive: false });
  }
  function openInfo() {
    var tm = D.getElementById('tm'); if (tm) tm.classList.add('world-detail-open'); infoCls();
    var j = D.querySelector('#tm .map-journal');
    if (j && !j.querySelector('#ek-jclose')) { var x = D.createElement('button'); x.id = 'ek-jclose'; x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', 'Hedef bilgisini kapat'); x.addEventListener('click', closeInfo); j.appendChild(x); }
  }
  function closeInfo() { var tm = D.getElementById('tm'); if (tm) tm.classList.remove('world-detail-open'); infoCls(); }
  function infoCls() { var tm = D.getElementById('tm'), on = !!(tm && W.tab === 'm' && tm.classList.contains('world-detail-open')); if (D.body.classList.contains('hm-info') !== on) D.body.classList.toggle('hm-info', on); }
  function rer() { try { W.render(); } catch (e) {} }
  function tab(t) { var b = D.querySelector('#tabs [data-t="' + t + '"]'); if (b && b.offsetWidth) b.click(); else { W.tab = t; if (t === 'c' || t === 'm') W.SC = t; rer(); } }
  function act(k) {
    var a = k.split(':'), t = a[0], i = +a[1], s = S();
    try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {}
    if (t === 'n') { pick(i); }
    else if (t === 'm') { W.selM = i; W.sel = -1; openInfo(); rer(); }
    else if (t === 'r') { W.selM = (W.RIFT_OFFSET || 1000) + i; W.sel = -1; openInfo(); rer(); }
    else if (t === 'p') { try { W.chest(i); } catch (e) {} rer(); }
    else if (t === 'tz') { try { W.tzGo(); } catch (e) {} rer(); }
    else if (t === 'kg') { try { W.ergenekonAv.openKurgan(a.slice(1).join(':')); } catch (e) {} }
    else if (t === 'cv') { var q = s.sq[i]; if (q && q.n >= 0) pick(q.n); }
    else if (t === 'me') tab('c');
    else if (t === 'T') tab('a');
  }
  function tap(el) {
    R.mark = null;
    var hb = el && el.closest && el.closest('.hm-bub');
    if (hb) { var bt = el.closest('[data-hb]'); if (bt && bt.dataset.hb === 'send' && R.pick >= 0) sendTo(R.pick); return; }
    if (R.pick >= 0) { R.pick = -1; sync(); }
    var e = el && el.closest && el.closest('[data-mk]');
    if (e) { act(e.dataset.mk); return; }
    var tm = D.getElementById('tm'); if (tm && tm.classList.contains('world-detail-open')) { closeInfo(); W.sel = -1; W.selM = -1; rer(); }
  }

  /* ---------- hedefler ---------- */
  // av hayvanları: gerçekçi görseli olanlar ona en yakın görselle (renk tonu farkıyla), olmayanlar küçük av rozeti (GORSEL-ISTEMLERI.md: bekleyen hayvan görselleri)
  var FAUNA = { 12: ['canavar_13', '', 104], 29: ['canavar_01', 'dk', 122], 32: ['canavar_13', 'yv', 92], 22: ['canavar_02', 'br', 122], 18: ['canavar_05', 'gr', 118], 31: ['canavar_05', 'dk', 126] };
  var LOCK = '<svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor"><path d="M7 10V7a5 5 0 0 1 10 0v3h1.5v11h-13V10zm2.5 0h5V7a2.5 2.5 0 0 0-5 0z"/></svg>';
  function list() {
    var s = S(), out = [], now = Date.now(), mx = 1, oc = (s.l && s.l.ocak) || 1, RO = W.RIFT_OFFSET || 1000;
    try { mx = W.maxLv(); } catch (e) {}
    // sınır kaleleri (ittifak fethi)
    var TR = W.TERR || [], done = (s.al && s.al.terr && s.al.terr.length) || 0;
    TR.forEach(function (t, i) { var p = terrPos(i); out.push({ id: 'T' + i, mk: 'T:' + i, x: p[0], y: p[1], w: 230, im: 'kale_4', cls: 'hm-terr' + (i < done ? ' won' : ''), nm: t.n + (i < done ? ' ✓' : ''), z: -20 }); });
    // kendi oban
    var tg = '', b = ek().boy; try { if (b && b.tg >= 0 && W.ergenekonBoy) tg = W.ergenekonBoy.tamga(b.tg, 14); } catch (e) {}
    out.push({ id: 'me', mk: 'me:0', x: 50, y: 50, w: 300, im: 'kale_' + (oc < 10 ? 1 : oc < 20 ? 2 : oc < 30 ? 3 : oc < 35 ? 4 : 5), cls: 'hm-me', nm: (tg ? '<i class="hm-tg">' + tg + '</i>' : '') + (s.boyName || 'Alp Tonga'), lv: oc, lvc: 'me' });
    (s.nodes || []).forEach(function (n, i) {
      var p = [50, 50]; try { p = W.pos(i); } catch (e) {} if (fogAt(p[0], p[1])) return;
      var lk = n.lv > mx, dp = n.rg > 0, g = (s.sq || []).some(function (q) { return q.n === i && q.st === 2; });
      out.push({ id: 'n' + i, mk: 'n:' + i, x: p[0], y: p[1], w: 122, im: 'maden_' + (n.t === 'komur' ? 'demir' : n.t), cls: 'hm-node t-' + n.t + (lk ? ' lk' : '') + (dp ? ' dp' : '') + (W.sel === i ? ' on' : ''),
        lv: n.lv, lvc: 'n' + (lk ? ' lk' : ''), sub: dp ? fm(n.rg) : '', gat: g });
    });
    var X6 = W.X6, mk = s.mk || [];
    (W.M || []).forEach(function (d, m) {
      if (fogAt(d[3], d[4])) return; var az = false; try { az = X6.isAz(m); } catch (e) {}
      var lv = d[2] + (az ? 2 : 0), cd = mk[m] > 0, lk = lv > oc, base = d[5] !== undefined ? d[5] : m, mkd = W.ekIsMarked && W.ekIsMarked(m), fa = FAUNA[base] || (base < 12 ? ['canavar_' + (base < 9 ? '0' : '') + (base + 1), '', 132] : ['canavar_' + (base + 1), 'tok', 76]);
      out.push({ id: 'm' + m, mk: 'm:' + m, x: d[3], y: d[4], w: az ? Math.round(fa[2] * 1.25) : fa[2], im: fa[0], flip: d[3] > 50 && fa[1] !== 'tok', cls: 'hm-mon' + (fa[1] ? ' ' + fa[1] : '') + (lk ? ' lk' : '') + (cd ? ' cd' : '') + (az ? ' az' : '') + (mkd ? ' mkd' : '') + (W.selM === m ? ' on' : ''),
        lv: lv, lvc: 'm' + (lk ? ' lk' : ''), sub: cd ? fm(mk[m]) : '', nm: az ? 'Azman' : '' });
      try { if (X6 && X6.rfOn(m)) { var rr = X6.rf(m), rb = rr.rt > 0, rl = d[2] > oc;
        out.push({ id: 'r' + m, mk: 'r:' + m, x: d[3] + (d[3] < 50 ? 8.5 : -8.5), y: d[4] - 4.5, w: 124, rift: 1, cls: 'hm-rift' + (rl ? ' lk' : '') + (rb ? ' cd' : '') + (W.selM === RO + m ? ' on' : ''),
          lv: d[2], lvc: 'r' + (rl ? ' lk' : ''), bar: rb ? -1 : Math.max(0, rr.hp) / X6.rfMax(m), sub: rb ? fm(rr.rt) : (rr.sol && rr.sol.length ? '⚔ ' + rr.sol.length : ''), nm: 'Erlik Yarığı' }); } } catch (e) {}
    });
    var KY = W.KY || [];
    (W.CHS || []).forEach(function (c, i) {
      if (fogAt(c[0], c[1])) return; try { if (W.poiVis && !W.poiVis(c)) return; } catch (e) {}
      if (c[2] === 'o' ? (s.poi && s.poi[i]) : c[2] === 'k' ? false : (s.cx && s.cx[i])) return;
      var it = { id: 'p' + i, mk: 'p:' + i, x: c[0], y: c[1] };
      it.opp = 1; /* 01.12: fırsat — altın hilal */
      if (!c[2]) { it.w = 80; it.im = 'sandik'; it.cls = 'hm-poi hm-chest'; }
      else if (c[2] === 'o') { it.w = 96; it.im = 'ikon_boy_obasi'; it.cls = 'hm-poi hm-ico'; it.nm = 'Boy Obası'; }
      else if (c[2] === 'm') { it.w = 96; it.im = 'ikon_kam_magarasi'; it.cls = 'hm-poi hm-ico'; it.nm = 'Kam Mağarası'; }
      else { var y = KY[c[3]] || ['Kutsal Yer'], dis = s.kd && s.kd[c[3]] > now; if (dis) it.opp = 0; it.w = 96; it.im = 'ikon_kutsal_yer'; it.cls = 'hm-poi hm-ico' + (dis ? ' cd' : ''); it.nm = y[0] + (s.ks && s.ks[c[3]] ? ' ✓' : ''); it.sub = dis ? fm((s.kd[c[3]] - now) / 1000) : ''; }
      out.push(it);
    });
    var z = s.tz; if (z && now < z.exp && !fogAt(z.x, z.y)) out.push({ id: 'tz', mk: 'tz:0', x: z.x, y: z.y, w: 96, im: 'ikon_gezgin_tuccar', opp: 1, cls: 'hm-poi hm-ico hm-tz', nm: 'Gezgin Tüccar', sub: fm((z.exp - now) / 1000) });
    // kurganlar
    try { var AV = W.ergenekonAv, kg = ek().kg || {}; if (AV && AV.kurgans) AV.kurgans().forEach(function (k) { var st = kg[k.id]; if (st && st.done) return; var rd = st && st.t1 && st.t1 <= now;
      out.push({ id: 'kg' + k.id, mk: 'kg:' + k.id, x: k.x, y: k.y, w: 96, kurgan: 1, opp: !st || rd ? 1 : 0, cls: 'hm-kg' + (rd ? ' rd' : '') + (fogAt(k.x, k.y) ? ' fog' : ''), nm: rd ? 'Hazine hazır' : 'Kurgan', sub: st && st.t1 && !rd ? fm((st.t1 - now) / 1000) : '', lv: k.lv, lvc: 'k', z: 40 }); }); } catch (e) {}
    // görünüm yerleşimi (oyun konumu değişmez)
    out.forEach(function (it) { if (it.id === 'me' || it.id === 'tz') return; var q = layout()[it.id]; if (q) { it.x = q[0]; it.y = q[1]; } });
    // kafileler
    (s.sq || []).forEach(function (q, j) {
      if (q.n < 0 || q.st < 1 || q.st > 3) return; var n = s.nodes[q.n]; if (!n) return; var p = at('n' + q.n, 50, 50), f = 1; try { f = W.sqP(q); } catch (e) {}
      var x = 50 + (p[0] - 50) * f, y = 50 + (p[1] - 50) * f, dir = (p[0] >= 50 ? 1 : -1) * (q.st === 3 ? -1 : 1);
      if (q.st === 2) { x = p[0] + 2.2; y = p[1] + 1.6; dir = 1; }
      out.push({ id: 'cv' + j, mk: 'cv:' + j, x: x, y: y, w: 88, im: 'kafile', flip: dir < 0, cls: 'hm-cv st' + q.st, move: 1, z: 60, route: [p[0], p[1], q.st] });
    });
    return out;
  }
  function html(it) {
    var h = '<i class="hm-sh"></i>';
    if (it.rift) h += '<span class="hm-rf"></span>';
    else if (it.kurgan) h += '<span class="hm-mound"></span>';
    else h += '<img src="' + img(it.im) + '" alt="" draggable="false"' + (it.flip ? ' class="fl"' : '') + '>';
    var lab = '';
    if (it.lv != null) lab += '<b class="hm-lv ' + it.lvc + '">' + (/ lk/.test(' ' + it.lvc) ? LOCK : '') + it.lv + '</b>';
    if (it.nm) lab += '<span class="hm-nm">' + it.nm + '</span>';
    if (it.sub) lab += '<small class="hm-sub">' + it.sub + '</small>';
    if (lab) h += '<div class="hm-lab">' + lab + '</div>';
    if (it.opp) h += '<i class="hm-opp" aria-label="Fırsat"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M15.5 3.5A9 9 0 1 0 20.5 15 7 7 0 1 1 15.5 3.5z" fill="#f2cf6e" stroke="#7a5210" stroke-width="1.2"/></svg></i>';
    if (it.gat) h += '<i class="hm-gat"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></i>';
    return h;
  }
  function sync() {
    if (!R.built) return;
    var L = list(), seen = {}, routes = '';
    L.forEach(function (it) {
      var e = R.items[it.id];
      if (!e) { e = R.items[it.id] = D.createElement('div'); e.style.width = it.w + 'px'; R.ents.appendChild(e); }
      var key = html(it); if (e.__hm !== key) { e.__hm = key; e.innerHTML = key; }
      var cls = 'hm-e ' + it.cls + (R.mark === it.id && !/ on( |$)/.test(it.cls) ? ' on' : ''); if (e.className !== cls) e.className = cls;
      if (e.dataset.mk !== it.mk) e.dataset.mk = it.mk;
      var X = px(it.x) - it.w / 2, Y = px(it.y) - it.w * .82, zi = String(Math.round(1000 + px(it.y) + (it.z || 0)));
      e.__xy = [px(it.x), px(it.y)];
      if (it.move) { var tr = 'translate(' + X.toFixed(1) + 'px,' + Y.toFixed(1) + 'px)'; if (e.style.transform !== tr) e.style.transform = tr; }
      else { var lt = X.toFixed(1) + 'px', tp = Y.toFixed(1) + 'px'; if (e.style.left !== lt) e.style.left = lt; if (e.style.top !== tp) e.style.top = tp; }
      if (e.style.zIndex !== zi) e.style.zIndex = zi;
      if (it.w + 'px' !== e.style.width) e.style.width = it.w + 'px';
      if (it.route) { var c = it.route[2] === 1 ? '#e6c27a' : it.route[2] === 3 ? '#5fc9c0' : '#d9a441'; routes += '<line x1="' + px(50) + '" y1="' + px(50) + '" x2="' + px(it.route[0]).toFixed(0) + '" y2="' + px(it.route[1]).toFixed(0) + '" stroke="' + c + '" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round" opacity=".8"/>'; }
      seen[it.id] = 1;
    });
    for (var id in R.items) if (!seen[id]) { R.items[id].remove(); delete R.items[id]; }
    if (R.svg.__hm !== routes) { R.svg.__hm = routes; R.svg.innerHTML = routes; }
    drawFog(R.fog); cull(); infoCls(); bubble();
  }

  /* ---------- oyunun haritası bu katmana bağlanır ---------- */
  function hookMap() {
    if (typeof W.rMap !== 'function' || W.rMap.__ahm) return;
    var o = W.rMap, f = function () { W.WORLD3D_ACTIVE = true; var r = o.apply(this, arguments); try { tick(); } catch (e) {} return r; };
    for (var k in o) f[k] = o[k]; f.__ahm = 1; W.rMap = f;
  }
  function tick() {
    var mv = mapv(); if (!mv || W.tab !== 'm') return;
    if (!R.built) { if (!build()) return; if (R.pend) { var p = R.pend; R.pend = null; center(p[0], p[1], false); } }
    if (R.el.parentNode !== mv) { mv.insertBefore(R.el, mv.firstChild); mv.classList.add('has-world3d', 'ah-map'); }
    if (!BW) { measure(); clamp(); apply(); }
    sync();
  }
  // diğer modüller için: haritada bir yere / hedefe git
  function targets() {
    var T = [], s = S();
    (s.nodes || []).forEach(function (n, i) { var p = W.pos(i), v = at('n' + i, p[0], p[1]); T.push({ id: 'n' + i, kind: 'node', index: i, visible: !fogAt(p[0], p[1]), worldX: v[0], worldZ: v[1] }); });
    (W.M || []).forEach(function (d, m) { var v = at('m' + m, d[3], d[4]); T.push({ id: 'm' + m, kind: 'monster', index: m, visible: !fogAt(d[3], d[4]), worldX: v[0], worldZ: v[1] }); });
    return T;
  }
  function view() { var b = R.built ? bounds() : { w: 400, h: 600 }; return { controls: { target: { x: R.built ? (b.w / 2 - R.x) / R.s / U + M0 : 50, z: R.built ? (b.h * .46 - R.y) / R.s / U + M0 : 50 } } }; }
  /* ---------- 01.12: madene dokununca altında küçük bilgi: yol, toplama süresi, saatlik verim + Gönder (büyük alt pencere yok) ---------- */
  R.pick = -1;
  var NAME = { odun: 'Orman', et: 'Av sahası', demir: 'Demir madeni', komur: 'Kömür madeni' };
  var HI = { yol: '<svg viewBox="0 0 24 24" width="13" height="13"><circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M12 9v4l3 2M9 3h6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    top: '<svg viewBox="0 0 24 24" width="13" height="13"><path d="M5 19L15 9M12 4c4 0 7 2 8 6-3-2-6-2-8-1" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    hiz: '<svg viewBox="0 0 24 24" width="13" height="13"><path d="M4 18l6-6 4 4 6-8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' };
  function rateOf(n) { // oyunun kendi toplama formülü (index.html tick, st===2) — saatlik
    var s = S(); try { var e = W.evt ? W.evt() : {}; return W.nrate(n.lv) * (e.k === 'mine' ? 1.5 : 1) * W.pm() * (1 + 0.04 * ((s.rs && s.rs.mine) || 0) + W.hb('m')) * (1 + 0.06 * W.hl('mine')) *
      (1 + .05 * ((s.rs && s.rs[{ odun: 'gatherwood', et: 'gathermeat', demir: 'gatheriron' }[n.t]]) || 0) + W.wosBonus({ odun: 'Wood', et: 'Meat', demir: 'Iron', komur: 'Coal' }[n.t] + ' Gathering Speed') + W.wosBonus('Gathering Speed')) * 3; }
    catch (x) { try { return W.nrate(n.lv) * 3; } catch (y) { return 1; } }
  }
  function bubHtml(i) {
    var s = S(), n = s.nodes && s.nodes[i]; if (!n) return '';
    var mx = 1, t = 0, cap = 0; try { mx = W.maxLv(); } catch (e) {} try { t = W.mt(i); } catch (e) {} try { cap = W.marchCapacity(); } catch (e) {}
    var r = rateOf(n), amt = Math.min(cap || n.res, n.res), gt = amt / Math.max(1, r) * 3600;
    var idle = (s.sq || []).some(function (q) { return q.st === 0; }), busy = (s.sq || []).some(function (q) { return q.n === i && q.st > 0 && q.st < 4; });
    var why = n.lv > mx ? 'Kilitli · Ocak Sv ' + (n.lv * 2 - 2) : n.rg > 0 ? 'Yenileniyor · ' + fm(n.rg) : n.res <= 0 ? 'Tükendi' : busy ? 'Kafilen burada' : !idle ? 'Boş kafile yok' : '';
    return '<div class="hb-t"><b>' + (NAME[n.t] || 'Kaynak') + ' · Sv ' + n.lv + '</b><small>' + nf(n.res) + ' kaldı</small></div>' +
      '<div class="hb-s"><span title="Yol">' + HI.yol + ft(t) + '</span><span title="Toplama">' + HI.top + ft(gt) + '</span><span title="Saatlik">' + HI.hiz + nf(r) + '/sa</span></div>' +
      (why ? '<div class="hb-w">' + why + '</div>' : '<button type="button" class="hb-go" data-hb="send">Gönder</button>');
  }
  function bubble() {
    if (!R.bub) { R.bub = D.createElement('div'); R.bub.className = 'hm-bub'; R.bub.hidden = true; R.ents.appendChild(R.bub); }
    var i = R.pick, s = S(), n = i >= 0 && s.nodes && s.nodes[i];
    if (!n) { if (!R.bub.hidden) R.bub.hidden = true; return; }
    var q = at('n' + i, 50, 50), h = bubHtml(i); if (R.bub.__hm !== h) { R.bub.__hm = h; R.bub.innerHTML = h; }
    var lt = px(q[0]).toFixed(0) + 'px', tp = (px(q[1]) + 40).toFixed(0) + 'px'; if (R.bub.style.left !== lt) R.bub.style.left = lt; if (R.bub.style.top !== tp) R.bub.style.top = tp;
    if (R.bub.hidden) R.bub.hidden = false;
  }
  function pick(i) {
    goMap(function () { closeInfo(); W.sel = -1; W.selM = -1; R.mark = null; R.pick = i; var q = at('n' + i, 50, 50); center(q[0], q[1], true, .38); sync(); });
  }
  function sendTo(i) {
    try { W.send(i); } catch (e) {} R.pick = -1; try { W.save(); } catch (e) {} rer(); sync();
  }
  function goMap(then) { if (W.tab !== 'm') tab('m'); var n = 0; (function wait() { if (W.tab === 'm' && R.built) { then(); return; } if (++n < 30) setTimeout(wait, 150); })(); }
  function focus(kind, index) {
    goMap(function () {
      var t = targets().filter(function (x) { return x.kind === kind && x.index === index; })[0]; if (!t) return;
      act((kind === 'node' ? 'n' : kind === 'rift' ? 'r' : 'm') + ':' + index); center(t.worldX, t.worldZ, true);
    });
  }
  W.ekGoLogical = function (x, y) { goMap(function () { center(x, y, true); }); };
  // arama sonucu: haritayı hedefe kaydır (alttaki panel açıkken üst yarıya), altın halkayla işaretle; panel açık kalır
  function show(kind, index) {
    goMap(function () { var t = targets().filter(function (x) { return x.kind === kind && x.index === index; })[0]; if (!t) return;
      // açık panelin üstünde kalan görünür şeridin ortası (bir kez ölçülür)
      var md = D.querySelector('.ek-ov .ek-modal,.ek-ov .yk-card'), mt = R.el.getBoundingClientRect().top, top = md ? md.getBoundingClientRect().top : mt + (BH || 600), vis = Math.max(80, Math.min(BH || 600, top - mt));
      R.mark = (kind === 'node' ? 'n' : 'm') + index; center(t.worldX, t.worldZ, true, Math.max(.08, (vis / 2 + 10) / (BH || 600))); sync(); });
  }
  W.ekMap = { center: function (x, y) { W.ekGoLogical(x, y); }, home: function () { W.ekGoLogical(50, 50); }, focus: focus, show: show, pick: pick, targets: targets, at: at, view: view, state: R, sync: function () { try { tick(); } catch (e) {} } };
  /* 01.12 hız: zemin, oyun açıldıktan sonra ilk boş anda önceden boyanır (harita ilk açılışta beklemez) */
  var GC = null;
  function ground() { if (GC) return GC; var c = D.createElement('canvas'); c.className = 'hm-ground'; var t0 = performance.now(); paint(c); W.__ahMapPaint = Math.round(performance.now() - t0); return (GC = c); }
  (function pre() {
    var t0 = Date.now(), ric = W.requestIdleCallback || function (f) { return setTimeout(function () { f({ timeRemaining: function () { return 50; }, didTimeout: true }); }, 200); };
    (function tryIt() { if (GC || R.built) return; if (!S() || D.hidden || D.getElementById('ek-boot') || Date.now() - t0 < 4000) { setTimeout(tryIt, 1500); return; }
      ric(function () { if (!GC && !R.built && W.tab !== 'm') try { ground(); } catch (e) {} }, { timeout: 8000 }); })();
  })();
  (function wait() { hookMap(); if (!W.rMap || !W.rMap.__ahm) { setTimeout(wait, 100); return; } if (W.tab === 'm') try { W.render(); } catch (e) {} })();
  W.addEventListener('resize', function () { if (R.built) { measure(); clamp(); apply(); } });
  setInterval(function () { try { infoCls(); } catch (e) {} }, 700); // haritadan çıkınca sağ alt düğmeler geri gelsin

  function css() {
    if (D.getElementById('ah-map-css')) return;
    var st = D.createElement('style'); st.id = 'ah-map-css';
    st.textContent = [
      '#mapv.ah-map{position:relative;overflow:hidden;background:#ccd0e4;touch-action:none}',
      '#mapv.ah-map>svg{display:none}',
      '#mapv.ah-map::before,#mapv.ah-map::after{display:none!important}',
      'html body #mapv #ah-map svg{width:auto!important;height:auto!important;background:none!important;position:static!important;z-index:auto!important;border:0!important}',
      'html body #mapv.ah-map>#ek-world{display:none!important}',
      '@media(max-width:700px){#mapv.ah-map{min-height:0!important;aspect-ratio:auto!important}}',
      '#ah-map{position:absolute;inset:0;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}',
      '.hm-world{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform}',
      '.hm-ground,.hm-fog{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none}',
      '#mapv .hm-routes{position:absolute!important;left:0;top:0;width:100%!important;height:100%!important;background:none!important;border:0!important;z-index:auto!important;pointer-events:none}',
      '.hm-ents{position:absolute;inset:0}',
      '.hm-e{position:absolute;left:0;top:0;aspect-ratio:1;cursor:pointer}',
      '.hm-e>img,.hm-rf,.hm-mound{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;pointer-events:none}',
      'html body .hm-e>img.fl{transform:scaleX(-1)!important;transform-origin:50% 50%!important}',
      '.hm-sh{position:absolute;left:14%;right:8%;bottom:9%;height:15%;border-radius:50%;background:radial-gradient(closest-side,rgba(96,98,146,.42),rgba(96,98,146,0));pointer-events:none}',
      '.hm-e.on .hm-sh{left:2%;right:2%;bottom:3%;height:26%;background:radial-gradient(closest-side,rgba(95,201,192,0) 60%,rgba(95,201,192,.95) 69%,rgba(95,201,192,0) 80%)}',
      '.hm-lab{position:absolute;left:50%;top:84%;display:flex;flex-direction:column;align-items:center;gap:3px;transform:translateX(-50%) scale(var(--is,1));transform-origin:50% 0;pointer-events:none;white-space:nowrap}',
      '.hm-lv{display:inline-flex;align-items:center;justify-content:center;gap:1px;min-width:26px;height:26px;padding:0 3px;box-sizing:border-box;border-radius:13px;font:800 13px/1 system-ui,sans-serif;color:#fff;text-shadow:0 1px 1px rgba(0,0,0,.6);border:2px solid #fff;background:radial-gradient(circle at 50% 35%,#3f8fd6,#1d5598 70%,#173f73);box-shadow:0 2px 5px rgba(40,44,90,.45)}',
      '.hm-lv.me{background:radial-gradient(circle at 50% 35%,#e9be5c,#b07d24 70%,#7c5514)}.hm-lv.k{background:radial-gradient(circle at 50% 35%,#a08a6a,#6a5640)}',
      '.hm-lv.lk{background:radial-gradient(circle at 50% 35%,#9aa0b4,#646a80);border-color:#e4e6ee}.hm-lv svg{margin-right:1px}',
      '.hm-nm{padding:2px 9px;border-radius:9px;background:rgba(30,44,86,.72);color:#fff;font:700 11.5px/1.3 system-ui,sans-serif;text-shadow:0 1px 1px rgba(0,0,0,.5)}',
      '.hm-me .hm-nm{font-size:12.5px;background:rgba(30,44,86,.82);border:1px solid #e9be5c;display:flex;align-items:center;gap:4px}.hm-tg{display:inline-flex;color:#e9be5c}',
      '.hm-sub{padding:1px 7px;border-radius:8px;background:rgba(30,44,86,.62);color:#e8ecf8;font:700 10.5px/1.3 system-ui,sans-serif}',
      '.hm-gat{position:absolute;left:50%;top:-4%;width:30px;height:30px;margin-left:-15px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 35%,#ffb24a,#e2761c);border:2px solid #fff;box-shadow:0 2px 5px rgba(40,44,90,.45);transform:scale(var(--is,1));pointer-events:none}',
      '.hm-opp{position:absolute;left:50%;top:-14%;width:30px;height:30px;margin-left:-15px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:radial-gradient(circle,rgba(40,30,12,.85) 55%,rgba(40,30,12,0) 72%);transform:scale(var(--is,1));pointer-events:none}',
      '.hm-gat::after{content:"";position:absolute;left:50%;bottom:-7px;margin-left:-5px;border:5px solid transparent;border-top-color:#fff;border-bottom:0}',
      'html body #mapv .hm-home{position:absolute!important;left:0!important;top:0!important;z-index:6;width:68px!important;height:68px!important;min-height:0!important;margin:0!important;padding:0!important;border-radius:50%!important;border:3px solid #fff!important;background:radial-gradient(circle at 50% 35%,#3f8fd6,#1d5598 70%,#173f73)!important;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;box-shadow:0 3px 10px rgba(40,44,90,.5)}',
      'html body #mapv .hm-home[hidden]{display:none!important}.hm-home b{font:800 12px/1 system-ui,sans-serif}.hm-hp{position:absolute;inset:-11px;pointer-events:none}.hm-hp::after{content:"";position:absolute;right:0;top:50%;margin-top:-7px;border:7px solid transparent;border-left:9px solid #fff;border-right:0}',
      'html body #mapv .hm-co{position:absolute!important;left:50%!important;transform:translateX(-50%);bottom:calc(78px + env(safe-area-inset-bottom))!important;top:auto!important;z-index:6;height:36px!important;min-height:0!important;width:auto!important;margin:0!important;padding:0 14px!important;display:flex;align-items:center;gap:8px;border-radius:18px!important;border:0!important;background:rgba(30,44,86,.72)!important;color:#fff;font:800 14px/1 system-ui,sans-serif;white-space:pre;box-shadow:0 2px 8px rgba(40,44,90,.35)}',
      '.hm-e.lk>img,.hm-e.dp>img{filter:grayscale(.65) brightness(.92)}.hm-e.cd>img,.hm-e.cd .hm-rf{opacity:.38;filter:grayscale(.8)}',
      '.hm-node.t-komur>img{filter:brightness(.62) saturate(.4)}',
      '.hm-mon.dk>img{filter:brightness(.55) saturate(.6)}.hm-mon.br>img{filter:sepia(.55) saturate(1.3) brightness(1.08)}.hm-mon.gr>img{filter:grayscale(.75) brightness(.8)}',
      '.hm-mon.tok>img{border-radius:50%;box-shadow:0 3px 8px rgba(60,64,110,.5);filter:saturate(.7) brightness(.95)}',
      '.hm-mon.az>img{filter:drop-shadow(0 0 6px rgba(233,190,92,.9))}.hm-mon.mkd .hm-lv{box-shadow:0 0 0 3px #5fc9c0,0 2px 4px rgba(0,0,0,.5)}',
      '.hm-rf{background:radial-gradient(42% 30% at 50% 64%,#140818 0,#3a1450 45%,rgba(120,60,160,.55) 62%,rgba(120,60,160,0) 75%),radial-gradient(18% 34% at 50% 50%,rgba(220,170,255,.75),rgba(220,170,255,0) 70%)}',
      '.hm-mound{background:radial-gradient(46% 26% at 50% 74%,#f2f3fa 0,#d9dbea 45%,#a59a9c 66%,rgba(120,110,120,0) 76%)}',
      '.hm-kg .hm-mound::before{content:"";position:absolute;left:24%;right:24%;top:56%;height:20%;border-radius:50% 50% 40% 40%;background:linear-gradient(#f4f5fb,#c9cbdc 70%,#9c9198);box-shadow:0 3px 6px rgba(96,98,146,.35)}',
      '.hm-kg .hm-mound::after{content:"";position:absolute;left:44%;top:34%;width:12%;height:30%;border-radius:40% 40% 8% 8%;background:linear-gradient(90deg,#8d8fa4,#5f6176);box-shadow:inset 0 3px 0 #eef0f8}',
      '.hm-kg.rd .hm-nm{background:rgba(176,125,36,.85)}.hm-kg.fog{opacity:.75}',
      '.hm-terr>img{filter:grayscale(.35) brightness(.92) hue-rotate(10deg)}.hm-terr .hm-nm{font-size:10.5px}.hm-terr.won .hm-nm{background:rgba(176,125,36,.85)}',
      '.hm-cv{transition:transform .5s linear;cursor:pointer}',
      '.hm-bub{position:absolute;left:0;top:0;z-index:40000;transform:translateX(-50%) scale(var(--bs,1));transform-origin:50% 0;min-width:200px;box-sizing:border-box;padding:8px 10px 9px;border-radius:11px;background:linear-gradient(180deg,rgba(42,44,50,.97),rgba(22,23,27,.97));border:1px solid #c99a52;box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 5px 14px rgba(20,22,40,.55);color:#f1e4c6;font:700 12px/1.25 Nunito,system-ui,sans-serif;white-space:nowrap}',
      '.hm-bub[hidden]{display:none}.hm-bub::before{content:"";position:absolute;top:-8px;left:50%;margin-left:-8px;border:8px solid transparent;border-top:0;border-bottom-color:#c99a52}',
      '.hb-t{display:flex;align-items:baseline;justify-content:space-between;gap:10px;margin-bottom:6px}.hb-t b{font:900 13.5px/1.2 Nunito,system-ui,sans-serif;color:#ffe3a0}.hb-t small{font:700 11px/1 Nunito,system-ui,sans-serif;color:#b9b2a2}',
      '.hb-s{display:flex;gap:10px;margin-bottom:8px}.hb-s span{display:inline-flex;align-items:center;gap:3px;font:800 12px/1 Nunito,system-ui,sans-serif}.hb-s span svg{color:#5fc9c0}.hb-s span+span svg{color:#f0a040}.hb-s span+span+span svg{color:#e9be5c}',
      'html body .hm-bub .hb-go{display:block;width:100%!important;height:34px!important;min-height:0!important;margin:0!important;padding:0!important;border-radius:8px!important;border:1px solid #8a5a12!important;background:linear-gradient(180deg,#ffd77a,#e0a93a 55%,#b67a1c)!important;color:#3a2206!important;font:900 14px/1 Nunito,system-ui,sans-serif!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 2px 4px rgba(0,0,0,.4)!important}',
      'html body .hm-bub .hb-go:active{transform:translateY(1px);box-shadow:inset 0 3px 5px rgba(0,0,0,.35)!important}',
      '.hb-w{padding:5px 0 1px;text-align:center;color:#f0a040;font:800 12px/1.2 Nunito,system-ui,sans-serif}',
      '.hm-ico>img{border-radius:50%;box-shadow:0 4px 10px rgba(60,64,110,.45)}',
      '.hm-tools-x{position:absolute;right:10px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:6;display:flex;flex-direction:column;gap:8px}',
      '.hm-tools-x button{width:46px;height:46px;min-height:0;margin:0;padding:0;display:flex;align-items:center;justify-content:center;border-radius:50%;border:1.5px solid #c99a4e;background:rgba(20,34,40,.88);color:#f2e2bf;box-shadow:0 3px 10px rgba(0,0,0,.45)}',
      '#mapv.ah-map>#ek-coord,#mapv.ah-map>#ek-cam,#mapv.ah-map>#ek-lvl,#mapv.ah-map>#ek-kg,#mapv.ah-map>#ek-rsv,#mapv.ah-map>#ek-boytg,#ek-zone,#mapv.ah-map>.world-map3d{display:none!important}'
    ].join('\n');
    D.head.appendChild(st);
  }
})();
