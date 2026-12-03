/* Ergenekon — Atölye çekirdeği: meslekler, usta hatları, üretim kuyruğu, iksir. Arayüzden bağımsız, Node'da test edilir (tests/atolye.mjs).
   Kayıt: s.ek.ur = { t, lines:[{q:[{a,n,d}], p, loop, w}], xp:{meslek:tecrübe}, m:{malzeme:miktar}, st:{made,used}, ay:{rez, iksirPct, iksir} }
   Zaman: son işlenen an (ur.t) ile şimdiki an arası; en çok 12 saat; saat geri alınırsa kazanç yok. Claude, 3 Aralık 2026. */
(function (G) {
  'use strict';
  function C() { return G.EG_ATOLYE; }
  function num(x) { x = +x; return isFinite(x) ? x : 0; }

  function init(s, now) {
    s.ek = s.ek || {};
    var u = s.ek.ur;
    if (!u || typeof u !== 'object') u = s.ek.ur = {};
    if (!u.t) u.t = now || Date.now();
    if (!Array.isArray(u.lines)) u.lines = [];
    u.xp = u.xp || {}; u.m = u.m || {}; u.st = u.st || { made: {}, used: {} };
    u.st.made = u.st.made || {}; u.st.used = u.st.used || {};
    u.ay = u.ay || {};
    if (u.ay.rez == null) u.ay.rez = C().rezerv;
    if (u.ay.iksirPct == null) u.ay.iksirPct = C().iksirPct;
    if (u.ay.iksir == null) u.ay.iksir = true;
    return u;
  }
  function lineCount(env) { var L = C().lines; return Math.min(L.max, L.base + Math.floor((env.ocak || 1) / L.perOcak)); }
  function syncLines(u, env) { var n = lineCount(env); while (u.lines.length < n) u.lines.push({ q: [], p: 0, loop: false }); return n; }
  function xpNeed(L) { var X = C().xp; return Math.floor(X.base * Math.pow(X.k, L)); }
  // Seviye ve sıradaki seviyeye ilerleme; seviye Ocak'ı aşamaz (tecrübe birikir, Ocak yükselince seviye açılır)
  function profLv(u, k, env) {
    var xp = num(u.xp[k]), L = 0;
    while (L < (env.ocak || 1) && xp >= xpNeed(L)) { xp -= xpNeed(L); L++; }
    return { lv: L, xp: xp, need: xpNeed(L), capped: L >= (env.ocak || 1) };
  }
  function open(k, env) { var M = C().MESLEK[C().IS[k] ? C().IS[k].m : k]; return !!M && (env.ocak || 1) >= M.o; }
  function matCap(env) { return C().matCap0 * (1 + C().matCapAmbar * (env.ambar || 0)); }
  function isBase(r) { return r === 'odun' || r === 'et' || r === 'demir' || r === 'komur'; }
  function need(a, r, env) { var A = C().IS[a], v = A.in[r]; return isBase(r) ? Math.ceil(v * (env.uu || 1)) : v; }
  function actTime(u, a, env) { var A = C().IS[a], L = profLv(u, A.m, env).lv; return A.t / (1 + C().speedPerLv * L); }
  function have(s, u, r) { return r === 'celik' ? num(s.r.celik) : isBase(r) ? num(s.r[r]) : num(u.m[r]); }

  // Bu iş şimdi bir kez yapılabilir mi? {ok, why}
  function canDo(s, a, env) {
    var u = init(s), A = C().IS[a];
    if (!A) return { ok: false, why: 'Bilinmeyen iş' };
    if (!open(a, env)) return { ok: false, why: C().MESLEK[A.m].n + ' Ocak ' + C().MESLEK[A.m].o + '’te açılır' };
    if (A.kisla && (env.kisla || 0) < A.kisla) return { ok: false, why: 'Kışla gerekli' };
    var rz = u.ay.rez || 0;
    for (var r in A.in) {
      var nd = need(a, r, env), keep = isBase(r) ? rz * (env.cap || 0) : 0;
      if (have(s, u, r) - nd < keep - 1e-9) return { ok: false, why: (C().MAT[r] || {}).n || C().BASE[r] || r, lack: r, rez: isBase(r) && have(s, u, r) >= nd };
    }
    var mc = matCap(env);
    for (var o in A.out) {
      if (o === 'atli') { if ((env.troops || 0) + A.out.atli > (env.tcap || 0)) return { ok: false, why: 'Asker kapasitesi dolu' }; }
      else if (o !== 'celik' && num(u.m[o]) + A.out[o] > mc) return { ok: false, why: 'Ambar dolu', full: o };
    }
    return { ok: true };
  }
  function doOnce(s, a, env, R, rep) {
    var u = s.ek.ur, A = C().IS[a], L = profLv(u, A.m, env).lv, dbl = R() < C().masteryPer10 * Math.floor(L / 10);
    for (var r in A.in) {
      var nd = need(a, r, env);
      if (r === 'celik') s.r.celik = num(s.r.celik) - nd; else if (isBase(r)) s.r[r] = num(s.r[r]) - nd; else u.m[r] = num(u.m[r]) - nd;
      u.st.used[r] = num(u.st.used[r]) + nd; if (rep) rep.used[r] = num(rep.used[r]) + nd;
    }
    var mc = matCap(env);
    for (var o in A.out) {
      var v = A.out[o] * (dbl && o !== 'atli' ? 2 : 1);
      if (o === 'celik') s.r.celik = num(s.r.celik) + v;
      else if (o === 'atli') { s.tr = s.tr || [0, 0, 0]; s.tr[1] = num(s.tr[1]) + v; env.troops = (env.troops || 0) + v; }
      else { v = Math.min(v, mc - num(u.m[o])); u.m[o] = num(u.m[o]) + v; }
      u.st.made[o] = num(u.st.made[o]) + v; if (rep) rep.made[o] = num(rep.made[o]) + v;
    }
    u.xp[A.m] = num(u.xp[A.m]) + A.xp; if (rep) rep.xp[A.m] = num(rep.xp[A.m]) + A.xp;
  }
  // sec saniye ilerlet. Her hat sırasındaki ilk işi yapar; malzeme yoksa bekler (w = neden), sayı dolunca sıradakine geçer (loop ise sona ekler)
  function advance(s, sec, env, R, rep) {
    var u = init(s), n = syncLines(u, env);
    R = R || Math.random;
    for (var i = 0; i < n; i++) {
      var ln = u.lines[i], left = sec, guard = 0;
      while (left > 0 && ln.q.length && guard++ < 100000) {
        var st = ln.q[0];
        if (!C().IS[st.a]) { ln.q.shift(); continue; }
        var T = actTime(u, st.a, env), c = canDo(s, st.a, env);
        if (!c.ok) { ln.w = c.why; break; }
        ln.w = '';
        var dt = Math.min(left, T - ln.p); ln.p += dt; left -= dt;
        if (ln.p >= T - 1e-9) {
          ln.p = 0; doOnce(s, st.a, env, R, rep); st.d = (st.d || 0) + 1;
          if (st.n > 0 && st.d >= st.n) { ln.q.shift(); if (ln.loop) { st.d = 0; ln.q.push(st); } }
        }
      }
      if (!ln.q.length) { ln.p = 0; ln.w = ''; }
    }
    return rep;
  }
  // Zaman damgasıyla işle (çevrim içi her tikte ve açılışta). Çevrim dışı en çok 12 saat; saat geri alındıysa kazanç yok.
  function catchUp(s, now, env, R) {
    var u = init(s, now), d = (now - num(u.t)) / 1000, rep = { sec: 0, made: {}, used: {}, xp: {}, iksir: 0 };
    if (d < 0) { u.t = now; return rep; }
    d = Math.min(d, C().offlineMax); u.t = now; rep.sec = d;
    if (d <= 0) return rep;
    // uzun süreleri parçalara böl: iksir eşiği arada kontrol edilir
    var step = d > 600 ? 60 : d;
    for (var done = 0; done < d - 1e-9; done += step) { var x = Math.min(step, d - done); advance(s, x, env, R, rep); rep.iksir += potion(s, env); }
    rep.sec = d; return rep;
  }
  // Otomatik can iksiri: Alp canı eşik altındaysa (ve iksir varsa) kullanır. Kullanılan sayıyı döndürür.
  function potion(s, env) {
    var u = init(s); if (!u.ay.iksir || !s.ch || !env.maxHp) return 0;
    var n = 0;
    while (num(u.m.iksir) >= 1 && num(s.ch.hp) < env.maxHp * u.ay.iksirPct / 100 && n < 20) {
      u.m.iksir--; s.ch.hp = Math.min(env.maxHp, num(s.ch.hp) + env.maxHp * C().iksirHeal); n++;
      u.st.used.iksir = num(u.st.used.iksir) + 1;
    }
    return n;
  }
  // Sıraya iş ekle (n: 0 = sürekli)
  function enqueue(s, line, a, n, env) {
    var u = init(s); syncLines(u, env); var ln = u.lines[line]; if (!ln || !C().IS[a] || !open(a, env)) return false;
    if (ln.q.length >= 6) return false;
    ln.q.push({ a: a, n: Math.max(0, Math.floor(n) || 0), d: 0 }); return true;
  }
  function dequeue(s, line, idx) { var ln = init(s).lines[line]; if (!ln || !ln.q[idx]) return false; ln.q.splice(idx, 1); if (idx === 0) ln.p = 0; return true; }

  G.EGA = { init: init, lineCount: lineCount, syncLines: syncLines, xpNeed: xpNeed, profLv: profLv, open: open, matCap: matCap, need: need, actTime: actTime,
    canDo: canDo, advance: advance, catchUp: catchUp, potion: potion, enqueue: enqueue, dequeue: dequeue, have: have };
})(typeof window !== 'undefined' ? window : globalThis);
