/* Ergenekon — Atölye penceresi ve oyuna bağlantı. Mantık: ergenekon-atolye-cekirdek.js, veri: ergenekon-veri-atolye.js. Claude, 3 Aralık 2026.
   Sağ sütunda "Atölye". Usta hatları, üretim sırası, meslekler, malzeme deposu, ayarlar (rezerv, otomatik iksir).
   Oyunun kendi tikine bağlanır (ayrı zamanlayıcı yok); hesap zaman damgasıyla yapılır, çevrim dışı en çok 12 saat. */
(function () {
  'use strict';
  var W = window, D = document, A = W.EGA, CFG = W.EG_ATOLYE;
  if (!A || !CFG || W.__ekAtolye) return; W.__ekAtolye = true;
  function S() { return W.s; }
  function nf(x) { try { return W.nf(x); } catch (e) { return String(Math.floor(x)); } }
  function ft(x) { try { return W.ft(x); } catch (e) { return Math.ceil(x) + ' sn'; } }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sum(a) { return (a || []).reduce(function (x, y) { return x + (+y || 0); }, 0); }
  function env() {
    var s = S(), e = { ocak: s.l.ocak || 1, ambar: s.l.ambar || 0, kisla: s.l.kisla || 0, cap: 0, uu: 1, tcap: 0, troops: sum(s.tr) + sum(s.wd), maxHp: 0 };
    try { e.cap = W.cap(); } catch (x) {} try { e.uu = W.uu(); } catch (x) {} try { e.tcap = W.tcap(); } catch (x) {} try { e.maxHp = W.cs().hp; } catch (x) {}
    return e;
  }
  var ready = false, last = 0;
  function step() {
    var s = S(); if (!ready || !s || !s.l) return;
    var now = Date.now(); if (now - last < 900) return; last = now;
    var e = env(); A.catchUp(s, now, e); A.potion(s, e);
    var o = D.getElementById('ek-atolye'); if (o) live(o, e);
    badge();
  }
  function hook() {
    if (typeof W.tick !== 'function' || W.tick.__ekA) return;
    var T0 = W.tick; W.tick = function () { var r = T0.apply(this, arguments); try { step(); } catch (e) {} return r; }; W.tick.__ekA = true;
  }
  /* açılış: çevrim dışı üretim raporu */
  function start() {
    var s = S(); if (!s || !s.l) return setTimeout(start, 500);
    var e = env(), first = !(s.ek && s.ek.ur); A.init(s);
    var rep = first ? { sec: 0 } : A.catchUp(s, Date.now(), e);
    ready = true; hook();
    if (rep.sec > 60 && (Object.keys(rep.made).length || rep.iksir)) setTimeout(function () { report(rep); }, 2500);
  }
  function matName(r) { return (CFG.MAT[r] && CFG.MAT[r].n) || CFG.BASE[r] || (r === 'atli' ? 'Atlı asker' : r); }
  function list(o) { return Object.keys(o).map(function (k) { return '<span class="ua-ch"><i>' + ic(k) + '</i><b>' + nf(o[k]) + '</b><small>' + esc(matName(k)) + '</small></span>'; }).join(''); }
  function ic(k) { var IM = { odun: 'ikon_odun', et: 'ikon_et', demir: 'ikon_demir' }; if (IM[k]) return '<img src="./assets/img/' + IM[k] + '.webp" alt="">'; return (CFG.MAT[k] && CFG.MAT[k].i) || (k === 'komur' ? '🪨' : k === 'celik' ? '🔩' : k === 'atli' ? '🐎' : '·'); }
  function popup(id, title, body) {
    var o0 = D.getElementById(id); if (o0) o0.remove();
    var o = D.createElement('div'); o.className = 'ek-ov yk-ov'; o.id = id;
    o.innerHTML = '<div class="yk-card ua-card"><div class="yk-head"><h2>' + title + '</h2><button type="button" class="yk-x" aria-label="Kapat">✕</button></div><div class="ua-body">' + body + '</div></div>';
    o.addEventListener('click', function (ev) { if (ev.target === o || ev.target.closest('.yk-x')) o.remove(); });
    D.body.appendChild(o); return o;
  }
  function report(rep) {
    popup('ek-atolye-rap', 'Atölye: sen yokken', '<p class="ua-mut">' + ft(rep.sec) + ' boyunca ustalar çalıştı (en çok 12 saat).</p>' +
      (Object.keys(rep.made).length ? '<h3 class="ua-h">Üretilen</h3><div class="ua-chs">' + list(rep.made) + '</div>' : '') +
      (Object.keys(rep.used).length ? '<h3 class="ua-h">Harcanan</h3><div class="ua-chs">' + list(rep.used) + '</div>' : '') +
      (rep.iksir ? '<p class="ua-mut">Alp için ' + rep.iksir + ' şifa iksiri kullanıldı.</p>' : '') +
      '<button type="button" class="ua-main" data-ua-open="1">Atölyeyi aç</button>');
  }

  /* ---------- pencere ---------- */
  var TAB = 'hat', SEL = { line: 0, a: '', n: 10 };
  function ioRow(a, e) {
    var I = CFG.IS[a], ins = Object.keys(I.in).map(function (r) { var nd = A.need(a, r, e), hv = A.have(S(), S().ek.ur, r); return '<span class="' + (hv >= nd ? '' : 'ua-no') + '">' + ic(r) + nf(nd) + '</span>'; }).join('') || '<span class="ua-mut">girdi yok</span>';
    var outs = Object.keys(I.out).map(function (r) { return '<span>' + ic(r) + nf(I.out[r]) + '</span>'; }).join('');
    return '<span class="ua-io">' + ins + '<em>→</em>' + outs + '</span>';
  }
  function linesHtml(e) {
    var s = S(), u = s.ek.ur, n = A.syncLines(u, e);
    var h = '<p class="ua-mut">Usta hattı: ' + n + '/' + CFG.lines.max + ' (her ' + CFG.lines.perOcak + ' Ocak seviyesinde bir yenisi). Malzeme yetmezse hat bekler; sıradaki iş kendiliğinden başlar.</p>';
    for (var i = 0; i < n; i++) {
      var ln = u.lines[i], cur = ln.q[0], T = cur ? A.actTime(u, cur.a, e) : 1, f = cur ? Math.min(1, ln.p / T) : 0;
      h += '<div class="ua-line' + (SEL.line === i ? ' on' : '') + '" data-ua-line="' + i + '"><div class="ua-lh"><b>' + (i + 1) + '. Usta</b>' +
        (cur ? '<span data-ua-pc="' + i + '">' + esc(CFG.IS[cur.a].n) + ' · ' + (cur.n ? (cur.d || 0) + '/' + cur.n : 'sürekli') + '</span>' : '<span class="ua-mut">boşta</span>') +
        '<button type="button" class="ua-loop' + (ln.loop ? ' on' : '') + '" data-ua-loop="' + i + '" title="Sıra bitince başa dön">↻</button></div>' +
        (cur ? '<u class="ua-bar"><i data-ua-pb="' + i + '" style="width:' + Math.round(f * 100) + '%"></i></u><small data-ua-pt="' + i + '" class="' + (ln.w ? 'ua-warn' : 'ua-mut') + '">' + (ln.w ? 'Bekliyor: ' + esc(ln.w) : 'Kalan ' + ft(Math.max(0, T - ln.p))) + '</small>' : '') +
        (ln.q.length ? '<div class="ua-q">' + ln.q.map(function (q, j) { return '<span class="ua-qi">' + esc(CFG.IS[q.a].n) + ' ' + (q.n ? '×' + q.n : '∞') + '<button type="button" data-ua-del="' + i + ':' + j + '" aria-label="Sıradan çıkar">✕</button></span>'; }).join('') + '</div>' : '') + '</div>';
    }
    var acts = Object.keys(CFG.IS).filter(function (a) { return A.open(a, e); });
    if (!SEL.a || acts.indexOf(SEL.a) < 0) SEL.a = acts[0];
    h += '<h3 class="ua-h">' + (SEL.line + 1) + '. ustanın sırasına ekle</h3><div class="ua-acts">' + acts.map(function (a) {
      var c = A.canDo(s, a, e); return '<button type="button" class="ua-act' + (SEL.a === a ? ' on' : '') + '" data-ua-a="' + a + '"><b>' + esc(CFG.IS[a].n) + '</b><small>' + ft(A.actTime(u, a, e)) + (c.ok ? '' : ' · <i class="ua-warn">' + esc(c.why) + '</i>') + '</small>' + ioRow(a, e) + '</button>';
    }).join('') + '</div>';
    h += '<div class="ua-cnt">' + [1, 10, 50, 100, 0].map(function (k) { return '<button type="button" data-ua-n="' + k + '"' + (SEL.n === k ? ' class="on"' : '') + '>' + (k ? '×' + k : 'Sürekli') + '</button>'; }).join('') + '</div>' +
      '<button type="button" class="ua-main" data-ua-add="1"' + (u.lines[SEL.line].q.length >= 6 ? ' disabled' : '') + '>Sıraya ekle</button>';
    return h;
  }
  function profHtml(e) {
    var u = S().ek.ur;
    return '<p class="ua-mut">Her seviye +%' + Math.round(CFG.speedPerLv * 100) + ' hız; her 10 seviyede +%' + Math.round(CFG.masteryPer10 * 100) + ' çift ürün şansı. Meslek seviyesi Kutsal Ocak seviyesini geçemez.</p>' +
      Object.keys(CFG.MESLEK).map(function (k) {
        var M = CFG.MESLEK[k], p = A.profLv(u, k, e), op = e.ocak >= M.o;
        return '<div class="ua-prof' + (op ? '' : ' lk') + '"><b>' + esc(M.n) + '</b><em>' + (op ? 'Sv ' + p.lv : 'Ocak ' + M.o) + '</em><small>' + esc(M.d) + (p.capped && op ? ' · Ocak sınırında' : '') + '</small>' +
          (op ? '<u class="ua-bar"><i style="width:' + (p.capped ? 100 : Math.round(p.xp / p.need * 100)) + '%"></i></u>' : '') + '</div>';
      }).join('');
  }
  function depoHtml(e) {
    var u = S().ek.ur, mc = A.matCap(e);
    return '<p class="ua-mut">Malzeme deposu her tür için ' + nf(mc) + ' (Ambar her seviyede +' + nf(CFG.matCap0 * CFG.matCapAmbar) + '). Çelik mevcut çelik stokuna, süvari Kışla’ya gider.</p><div class="ua-depo">' +
      Object.keys(CFG.MAT).map(function (r) { var v = Math.floor(u.m[r] || 0); return '<div class="ua-mat' + (v >= mc ? ' full' : '') + '"><i>' + ic(r) + '</i><b>' + nf(v) + '</b><small>' + esc(CFG.MAT[r].n) + '</small><u class="ua-bar"><i style="width:' + Math.min(100, v / mc * 100) + '%"></i></u></div>'; }).join('') + '</div>' +
      '<h3 class="ua-h">Toplam üretim</h3><div class="ua-chs">' + (list(u.st.made) || '<span class="ua-mut">henüz yok</span>') + '</div>';
  }
  function ayarHtml() {
    var a = S().ek.ur.ay;
    return '<div class="ua-set"><b>Kaynak rezervi</b><small>Atölye odun, et, demir ve kömürü depo sınırının bu oranının altına indirmez (yapılar için kalsın).</small><div class="ua-cnt">' +
      [0, .1, .2, .4, .6].map(function (v) { return '<button type="button" data-ua-rez="' + v + '"' + (Math.abs(a.rez - v) < 1e-9 ? ' class="on"' : '') + '>%' + Math.round(v * 100) + '</button>'; }).join('') + '</div></div>' +
      '<div class="ua-set"><b>Otomatik şifa iksiri</b><small>Alp’in canı eşiğin altına inince iksir içer (çevrim dışı da).</small><div class="ua-cnt"><button type="button" data-ua-iks="1"' + (a.iksir ? ' class="on"' : '') + '>Açık</button><button type="button" data-ua-iks="0"' + (a.iksir ? '' : ' class="on"') + '>Kapalı</button></div><div class="ua-cnt">' +
      [25, 40, 60].map(function (v) { return '<button type="button" data-ua-ip="' + v + '"' + (a.iksirPct === v ? ' class="on"' : '') + '>Can %' + v + '</button>'; }).join('') + '</div></div>';
  }
  function paint(o) {
    var e = env(), body = o.querySelector('.ua-body'), sc = body.scrollTop;
    var h = '<div class="ua-tabs">' + [['hat', 'Ustalar'], ['mes', 'Meslekler'], ['depo', 'Depo'], ['ayar', 'Ayarlar']].map(function (t) { return '<button type="button" data-ua-tab="' + t[0] + '"' + (TAB === t[0] ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div>' +
      (TAB === 'hat' ? linesHtml(e) : TAB === 'mes' ? profHtml(e) : TAB === 'depo' ? depoHtml(e) : ayarHtml());
    if (body.__h !== h) { body.__h = h; body.innerHTML = h; body.scrollTop = sc; }
  }
  /* tikte: yapı değişmediyse yalnız çubuk ve sayılar yerinde güncellenir (dokunuşlar kaçmaz); yapı değişince yeniden çizilir */
  function skey(e) {
    var s = S(), u = s.ek.ur;
    var k = TAB + '|' + SEL.line + SEL.a + SEL.n + '|' + A.lineCount(e) + '|' + u.lines.map(function (l) { return l.q.map(function (q) { return q.a + q.n; }).join(',') + (l.w || '') + (l.loop ? 1 : 0); }).join(';');
    if (TAB === 'hat') k += '|' + Object.keys(CFG.IS).map(function (a) { var c = A.canDo(s, a, e); return c.ok ? 1 : c.why; }).join(',');
    else if (TAB !== 'ayar') k += '|' + Math.floor(Date.now() / 5000);
    return k;
  }
  function live(o, e) {
    var k = skey(e); if (o.__k !== k) { o.__k = k; paint(o); return; }
    var u = S().ek.ur;
    u.lines.forEach(function (ln, i) {
      var cur = ln.q[0]; if (!cur) return; var T = A.actTime(u, cur.a, e);
      var pb = o.querySelector('[data-ua-pb="' + i + '"]'), pt = o.querySelector('[data-ua-pt="' + i + '"]'), pc = o.querySelector('[data-ua-pc="' + i + '"]');
      if (pb) pb.style.width = Math.round(Math.min(1, ln.p / T) * 100) + '%';
      if (pt && !ln.w) pt.textContent = 'Kalan ' + ft(Math.max(0, T - ln.p));
      if (pc) pc.textContent = CFG.IS[cur.a].n + ' · ' + (cur.n ? (cur.d || 0) + '/' + cur.n : 'sürekli');
    });
  }
  function openA() { var s = S(); if (!s) return; A.init(s); var o = popup('ek-atolye', 'Atölye', ''); paint(o); }
  W.ekAtolye = openA;
  D.addEventListener('click', function (ev) {
    var t = ev.target; if (!t.closest) return;
    if (t.closest('[data-ua-open]')) { var r = D.getElementById('ek-atolye-rap'); if (r) r.remove(); openA(); return; }
    var o = t.closest('#ek-atolye'); if (!o) return;
    var b = t.closest('[data-ua-tab],[data-ua-line],[data-ua-loop],[data-ua-del],[data-ua-a],[data-ua-n],[data-ua-add],[data-ua-rez],[data-ua-iks],[data-ua-ip]'); if (!b) return;
    var s = S(), u = s.ek.ur, e = env(), d = b.dataset;
    if (d.uaTab) TAB = d.uaTab;
    else if (d.uaLoop != null) { ev.stopPropagation(); var L = u.lines[+d.uaLoop]; if (L) L.loop = !L.loop; }
    else if (d.uaDel) { var p = d.uaDel.split(':'); A.dequeue(s, +p[0], +p[1]); }
    else if (d.uaLine != null) SEL.line = +d.uaLine;
    else if (d.uaA) SEL.a = d.uaA;
    else if (d.uaN != null) SEL.n = +d.uaN;
    else if (d.uaAdd) { if (A.enqueue(s, SEL.line, SEL.a, SEL.n, e)) { A.catchUp(s, Date.now(), e); try { W.ekToast && W.ekToast(CFG.IS[SEL.a].n + ' sıraya eklendi'); } catch (x) {} } }
    else if (d.uaRez != null) u.ay.rez = +d.uaRez;
    else if (d.uaIks != null) u.ay.iksir = d.uaIks === '1';
    else if (d.uaIp) u.ay.iksirPct = +d.uaIp;
    try { navigator.vibrate && navigator.vibrate(8); } catch (x) {}
    try { W.save(); } catch (x) {}
    o.__k = skey(e); paint(o);
  });
  /* sağ sütundaki düğmede altın hilal: boşta ya da bekleyen usta varsa */
  function badge() {
    var b = D.querySelector('#ah-right [data-ah="atolye"] .ah-hil'); if (!b) return;
    var s = S(), u = s.ek.ur, n = A.lineCount(env()), idle = false;
    for (var i = 0; i < n; i++) { var L = u.lines[i]; if (!L || !L.q.length || L.w) idle = true; }
    if (b.hidden !== !idle) b.hidden = !idle;
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', function () { setTimeout(start, 800); }); else setTimeout(start, 800);
})();
