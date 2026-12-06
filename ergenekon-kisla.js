/* Ergenekon — Kışla (asker eğitimi) ekranı. Claude, 3 Aralık 2026.
   Kullanıcının gösterdiği düzen: solda kademe listesi (I–IX), sağda büyük asker resmi, altta değerler, maliyet, kaydırıcı, tür seçimi, tek "Eğit".
   Oyun kuralları değişmez (ergenekon-oyun.js): her türün tek kademesi vardır (s.ttiers), kademe Kışla ve Ocak seviyesiyle açılır
   (unlockedTroopTier: Sv 5 → T2, sonra her 5 seviyede +1), "talim" tüm askerleri bir üst kademeye taşır (promoteTroops).
   Eğitim miktarı kaydırıcıyla seçilir (ayar.js akıllı miktar: en çok kapasite, kaynak ve 10 parti; süre miktarla orantılı).
   Altınla anında bitirme YOK (oyun kuralı). Hiç askeri olmayan tür, açık kademeye bedelsiz geçer (talim bedeli asker sayısıyla orantılı, 0 asker = 0).
   Yeni kalıcı alan yok. Güncelleme her saniye ekMorph ile (yanıp sönmez, düğme basılırken değişmez). */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__ekKisla) return; W.__ekKisla = true;
  function S() { return W.s; }
  function nf(x) { try { return W.nf(x); } catch (e) { return String(Math.floor(x)); } }
  function ft(x) { try { return W.ft(x); } catch (e) { return Math.ceil(x) + ' sn'; } }
  function save() { try { W.save(); } catch (e) {} }
  function rer() { try { W.render(); } catch (e) {} }
  function toast(t) { try { if (W.ekToast) { W.ekToast(t); return; } } catch (e) {} try { W.add(t); } catch (e) {} }

  var IMG = './assets/img/';
  // tür: [kışla adı, kısa ad, büyük resim, açıklama, simge, 9 kademe adı]
  var TY = [
    ['Alp Er Kışlası', 'Alp Er', 'npc_alper', 'Cepheyi tutar, atlılara karşı güçlüdür.', 'kalkan',
      ['Yaya Er', 'Mızraklı Er', 'Baltalı Er', 'Kılıçlı Er', 'Zırhlı Er', 'Teberli Er', 'Tolgalı Muhafız', 'Börü Muhafızı', 'Gök Alp']],
    ['Atlı Kışlası', 'Atlı', 'npc_atli', 'Hızlı vurur, okçulara karşı güçlüdür.', 'at',
      ['Çoban Atlı', 'Akıncı', 'Kargılı Atlı', 'Kılıçlı Atlı', 'Zırhlı Atlı', 'Tolgalı Atlı', 'Ağır Atlı', 'Kurt Atlısı', 'Gök Börü Atlısı']],
    ['Okçu Kışlası', 'Okçu', 'npc_okcu', 'Uzaktan vurur, alp erlere karşı güçlüdür.', 'yay',
      ['Avcı', 'Yay Eri', 'Bozkır Okçusu', 'Keskin Yaycı', 'Kıdemli Okçu', 'Kurt Okçusu', 'Zırhlı Okçu', 'Ok Ustası', 'Mergen']]
  ];
  // kademe resimleri gelince buraya eklenir (assets/img/asker_<tür>_<aşama>.webp, aşama 1: T1-3, 2: T4-6, 3: T7-9); yoksa türün resmi
  var STAGE_ART = { /* 'alp_1': 1, 'atli_2': 1 … */ };
  var KEY = ['alp', 'atli', 'okcu'];
  var PROF = [[10, 14, 40], [14, 10, 36], [15, 8, 30]]; // tür başına saldırı / savunma / can oranı (kademe ve ilimle çarpılır)
  var ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  var SV = {
    kalkan: '<svg viewBox="0 0 48 48"><path d="M24 4l16 6v12c0 11-7 18-16 22C15 40 8 33 8 22V10z" fill="#3a2a14" stroke="#e9be5c" stroke-width="2.5"/><path d="M24 11v26M15 20h18" stroke="#e9be5c" stroke-width="3" stroke-linecap="round"/></svg>',
    at: '<svg viewBox="0 0 48 48"><path d="M10 38c2-9 6-13 12-15l-3-7 7 4c6-4 12-3 14 1l-4 2c1 5-2 10-8 12l-2 6" fill="#3a2a14" stroke="#e9be5c" stroke-width="2.5" stroke-linejoin="round"/><circle cx="31" cy="16" r="1.8" fill="#e9be5c"/></svg>',
    yay: '<svg viewBox="0 0 48 48"><path d="M14 6c14 6 20 20 14 36" fill="none" stroke="#e9be5c" stroke-width="3" stroke-linecap="round"/><path d="M14 6v36M8 24h30l-5-4M38 24l-5 4" fill="none" stroke="#e9be5c" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    kilit: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M7 10V7a5 5 0 0 1 10 0v3h1.5v11h-13V10zm2.5 0h5V7a2.5 2.5 0 0 0-5 0z"/></svg>',
    ok: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>'
  };
  var RES = [['et', 'ikon_et.webp'], ['odun', 'ikon_odun.webp'], ['demir', 'ikon_demir.webp'], ['komur', '../interface/painted/t/coal.webp']];

  var UI = { k: 0, t: 0, n: 0, help: false };
  /* ---- 03.12 paralel eğitim (kullanıcı: "tüm türleri aynı anda üretebilmeliyim"): her türün kendi yuvası.
     s.tq oyunun özgün yuvası (bir tür); diğer türler s.ek.tqp[k] = {k,n,left,tot,kind,targetTier,end}. Bitiş zaman damgasıyla (oyun kapalıyken de ilerler).
     Kapasite: eğitimdeki tüm askerler sayılır (ayar.js tb → W.ekTPend). Eski kod s.ek.tqp'yi tanımaz ama kayıt bozulmaz. ---- */
  function ekS() { var s = S(); s.ek = s.ek || {}; s.ek.tqp = s.ek.tqp || {}; return s.ek.tqp; }
  function qOf(k) { var s = S(); if (s.tq && s.tq.k === k && s.tq.left > 0) return s.tq; var q = ekS()[k]; if (q) { q.left = Math.max(0, (q.end - Date.now()) / 1000); return q; } return null; }
  function busy(k) { return !!qOf(k); }
  function allBusy() { return [0, 1, 2].every(busy); }
  W.ekTPend = function () { var s = S(), n = 0; if (s.tq && s.tq.kind !== 'promote') n += s.tq.n || 0; var P = ekS(); for (var k in P) if (P[k] && P[k].kind !== 'promote') n += P[k].n || 0; return n; };
  function finish() {
    var s = S(); if (!s) return; var P = ekS(), now = Date.now(), ch = false;
    for (var k in P) { var q = P[k]; if (!q || q.end > now) continue;
      if (q.kind === 'promote') { s.ttiers = s.ttiers || [1, 1, 1]; if ((s.ttiers[q.k] || 1) < q.targetTier) s.ttiers[q.k] = q.targetTier; try { W.add('🪖 ' + W.TRN[q.k][0] + ' T' + q.targetTier + ' oldu.'); } catch (e) {} }
      else { s.tr[q.k] = (s.tr[q.k] || 0) + (q.n || 0); try { W.add('🪖 ' + q.n + ' ' + W.TRN[q.k][0] + ' eğitildi.'); } catch (e) {} }
      delete P[k]; ch = true;
      if (q.kind !== 'promote' && s.ek && s.ek.ct) { W.__ekTN = q.n; try { W.train(q.k); } catch (e) {} W.__ekTN = null; } } /* 04.12: sürekli eğitim açıksa bu türün yuvası da yeniden başlar */
    if (ch) { save(); rer(); }
  }
  // oyunun eğitim/talim işlevi: özgün yuva başka türle doluysa o an kenara alınır, yeni iş bu türün yuvasına taşınır
  function par(name, flag) {
    var o = W[name]; if (typeof o !== 'function' || o[flag]) return;
    var f = function (k) {
      var s = S(); if (typeof k !== 'number' || busy(k)) return;
      if (name === 'train') { var tot = (s.tr || []).reduce(function (a, b) { return a + b; }, 0), room = 1; try { room = W.tcap() - tot - W.ekTPend(); } catch (e) {} if (room < 1) return; } /* eğitimdeki askerlerle kapasite aşılmaz */
      if (!s.tq) return o.apply(this, arguments);
      var keep = s.tq; s.tq = null;
      try { o.apply(this, arguments); } finally { var nq = s.tq; s.tq = keep; if (nq && nq !== keep) { nq.end = Date.now() + nq.left * 1000; ekS()[k] = nq; try { save(); } catch (e) {} } }
    };
    for (var p in o) f[p] = o[p]; f[flag] = true; W[name] = f;
  }
  function hookPar() { par('train', '__ekPar'); par('promoteTroops', '__ekPar'); }
  hookPar(); setInterval(function () { try { hookPar(); finish(); } catch (e) {} }, 1000);
  function tier(k) { try { return W.troopTier(k); } catch (e) { return 1; } }
  function unlocked() { try { return W.unlockedTroopTier(); } catch (e) { return 1; } }
  function needLv(t) { return t <= 1 ? 0 : 5 * t - 5; }
  function tf(t) { return 1 + .35 * (t - 1); }
  function art(k, t) { var st = t <= 3 ? 1 : t <= 6 ? 2 : 3, key = KEY[k] + '_' + st; return IMG + (STAGE_ART[key] ? 'asker_' + key : TY[k][2]) + '.webp'; }
  function stats(k, t) {
    var a = 1, d = 1, h = 1; try { a = W.troopResearchAttack(k); d = W.troopResearchDefense(k); h = W.troopResearchHealth(k); } catch (e) {}
    var f = tf(t), p = PROF[k], s = S(), pw = 0;
    try { pw = W.TRM[k] * f * W.troopResearchPower(k) * 10 * Math.pow(1.18, s.l.ocak) * (1 + .05 * ((s.rs && s.rs.war) || 0)) * (1 + .06 * W.hl('war')) * (1 + W.hb('w')); } catch (e) {}
    return { sal: Math.round(p[0] * f * a), sav: Math.round(p[1] * f * d), can: Math.round(p[2] * f * h), guc: pw };
  }
  // eğitim sınırları (ayar.js akıllı miktarla aynı hesap)
  function base() { var s = S(); return 10 + 5 * (s.l.kisla || 0) + 5 * ((s.rs && s.rs.batch) || 0); }
  function limits(k) {
    var s = S(), c = {}; try { c = W.tcost(k); } catch (e) {}
    var tot = (s.tr || []).reduce(function (a, b) { return a + b; }, 0), room = 0; try { room = W.tcap() - tot - W.ekTPend(); } catch (e) {}
    var aff = 1e9; for (var r in c) if (c[r] > 0) aff = Math.min(aff, Math.floor((s.r[r] || 0) / (c[r] / 10)));
    return { c: c, room: Math.max(0, room), aff: Math.max(0, aff), max: Math.max(0, Math.min(room, aff, base() * 10)), cap: base() * 10 };
  }
  /* 04.12 (kullanıcı: "bir anda tüm türler eğitilebilmeli"): Hepsini eğit — boştaki tüm türler tek dokunuşla.
     Yer ve kaynak boştaki türlere eşit bölünür; her tür kendi yuvasında (par) eğitilir. Kural değişmez: bedel/süre/kapasite aynı. */
  function canTrain(k) { var s = S(); return !!s.l.kisla && !busy(k); }
  function plan() {
    var s = S(), ids = [0, 1, 2].filter(canTrain), m = ids.length, out = []; if (!m) return out;
    var tot = (s.tr || []).reduce(function (a, b) { return a + b; }, 0), room = 0; try { room = W.tcap() - tot - W.ekTPend(); } catch (e) {}
    if (room <= 0) return out;
    ids.forEach(function (k) { var c = {}; try { c = W.tcost(k); } catch (e) {} var aff = 1e9;
      for (var r in c) if (c[r] > 0) aff = Math.min(aff, Math.floor((s.r[r] || 0) / m / (c[r] / 10)));
      var n = Math.min(Math.floor(room / m), aff, base() * 10); if (n > 0) out.push([k, n]); });
    return out;
  }
  function trainAll() {
    var P = plan(), got = 0, kinds = 0;
    P.forEach(function (x) { W.__ekTN = x[1]; try { W.train(x[0]); } catch (e) {} W.__ekTN = null; var q = qOf(x[0]); if (q && q.kind !== 'promote') { got += q.n || 0; kinds++; } });
    return { n: got, k: kinds };
  }
  W.ekTrainAll = trainAll;
  function timeFor(k, n) { var t = 60; try { t = W.ttime(k); } catch (e) {} return Math.ceil(t * n / base()); }

  function listHtml(k) {
    var s = S(), cur = tier(k), un = unlocked(), h = '';
    for (var t = 1; t <= 9; t++) {
      var lk = t > un, past = t < cur, isCur = t === cur, cls = 'kz-t' + (UI.t === t ? ' on' : '') + (lk ? ' lk' : '') + (past ? ' past' : '') + (isCur ? ' cur' : '') + (t >= 7 ? ' r3' : t >= 4 ? ' r2' : ' r1');
      var sub = isCur ? nf((s.tr && s.tr[k]) || 0) : past ? '<i class="kz-ok">' + SV.ok + '</i>' : lk ? '<i class="kz-lki">' + SV.kilit + '</i>Sv ' + needLv(t) : t === cur + 1 ? ((s.tr && s.tr[k]) ? 'Talim' : 'Açık') : 'Açık';
      h += '<button type="button" class="' + cls + '" data-kz-t="' + t + '"><span class="kz-pt"><img src="' + art(k, t) + '" alt="" draggable="false"></span><em class="kz-rn">' + ROM[t - 1] + '</em><span class="kz-lb"><b>' + TY[k][5][t - 1] + '</b><small>' + sub + '</small></span></button>';
    }
    return h;
  }
  function costHtml(c, n) {
    var s = S(), h = '';
    RES.forEach(function (r) { var need = (c[r[0]] || 0) * n / 10; if (!need) return; var ok = (s.r[r[0]] || 0) >= need;
      h += '<span class="kz-c' + (ok ? '' : ' no') + '"><img src="' + IMG + r[1] + '" alt=""><b>' + nf(s.r[r[0]] || 0) + '</b><i>/</i><small>' + nf(need) + '</small></span>'; });
    return h;
  }
  function actHtml(k) {
    var s = S(), t = UI.t, cur = tier(k), un = unlocked(), cnt = (s.tr && s.tr[k]) || 0, q = qOf(k);
    if (q && q.left > 0) {
      var pc = Math.max(0, Math.min(100, 100 - q.left / (q.tot || 1) * 100)), what = q.kind === 'promote' ? TY[q.k][1] + ' talimi → ' + ROM[(q.targetTier || 1) - 1] : '+' + nf(q.n) + ' ' + TY[q.k][1];
      var nx = [0, 1, 2].filter(function (i) { return i !== k && !busy(i); })[0];
      return '<div class="kz-q"><span>' + what + '</span><u><i style="width:' + pc.toFixed(1) + '%"></i></u><b>' + ft(q.left) + '</b></div>' +
        (plan().length ? '<button type="button" class="kz-go" data-kz-all="1"><span>' + (plan().length > 1 ? 'Kalanları eğit' : TY[plan()[0][0]][1] + ' eğit') + '</span><small>' + plan().map(function (x) { return '+' + nf(x[1]) + ' ' + TY[x[0]][1]; }).join(' · ') + '</small></button>' : nx != null ? '<button type="button" class="kz-go kz-sec" data-kz-k="' + nx + '"><span>' + TY[nx][1] + ' ›</span></button>' : '<div class="kz-msg ok">' + SV.ok + ' Üç tür de eğitimde</div>');
    }
    if (!s.l.kisla) return '<div class="kz-msg">Önce Kışla’yı kur</div>';
    if (t > un) return '<div class="kz-msg">' + SV.kilit + ' Kışla ve Ocak Sv ' + needLv(t) + ' ile açılır</div><button type="button" class="kz-go kz-sec" data-kz-up="1"><span>Kışlayı yükselt</span></button>';
    if (t < cur) return '<div class="kz-msg ok">' + SV.ok + ' Bu kademe geçildi · askerlerin ' + ROM[cur - 1] + '</div>';
    if (t > cur) {
      if (!cnt) return '<div class="kz-msg">Askerin yok: bedelsiz bu kademeye geçebilirsin</div><button type="button" class="kz-go" data-kz-set="' + t + '"><span>' + ROM[t - 1] + ' kademesine geç</span></button>';
      if (t > cur + 1) return '<div class="kz-msg">Önce ' + ROM[cur] + ' talimi</div><button type="button" class="kz-go kz-sec" data-kz-t="' + (cur + 1) + '"><span>' + ROM[cur] + ' kademesine bak</span></button>';
      var p = null; try { p = W.promotion(k); } catch (e) {}
      if (!p) return '<div class="kz-msg">Talim şu an yapılamıyor</div>';
      var cp = Object.keys(p.cost).every(function (r) { return (s.r[r] || 0) >= p.cost[r]; });
      return '<div class="kz-pr">Tüm <b>' + nf(p.count) + '</b> ' + TY[k][1] + ' → <b>' + ROM[p.to - 1] + '</b></div><div class="kz-cs">' + costHtml(p.cost, 10) + '</div>' +
        '<button type="button" class="kz-go" data-kz-pro="1"' + (cp ? '' : ' disabled') + '><span>Talim</span><small>' + ft(p.time) + '</small></button>';
    }
    var L = limits(k); if (UI.n <= 0 || UI.n > L.max) { var idle = [0, 1, 2].filter(function (i) { return !busy(i); }).length || 1; UI.n = Math.max(1, Math.min(L.max, Math.ceil(L.room / idle))); } /* varsayılan: kapasite boştaki türlere eşit bölünür */
    if (L.room <= 0) return '<div class="kz-msg">Ordu dolu · Kışla ve Yurt kapasiteyi artırır</div>';
    if (L.aff <= 0) return '<div class="kz-cs">' + costHtml(L.c, base()) + '</div><div class="kz-msg">Kaynak yetmiyor</div><button type="button" class="kz-go kz-sec" data-kz-find="1"><span>Kaynak bul</span></button>';
    var n = UI.n;
    return '<div class="kz-cs">' + costHtml(L.c, n) + '</div>' +
      '<div class="kz-sl"><button type="button" data-kz-n="-">−</button><input type="range" min="1" max="' + L.max + '" step="1" value="' + n + '" data-kz-r="1" aria-label="Asker sayısı"><button type="button" data-kz-n="+">+</button><b>' + nf(n) + '</b></div>' +
      (plan().length > 1 ? '<div class="kz-gos"><button type="button" class="kz-go kz-sec" data-kz-train="1"><span>Eğit</span><small>' + ft(timeFor(k, n)) + '</small></button>' +
        '<button type="button" class="kz-go" data-kz-all="1"><span>Hepsini eğit</span><small>' + plan().length + ' tür birden</small></button></div>'
      : '<button type="button" class="kz-go" data-kz-train="1"><span>Eğit</span><small>' + ft(timeFor(k, n)) + '</small></button>');
  }
  function bodyHtml() {
    var s = S(), k = UI.k, t = UI.t, st = stats(k, t), tot = (s.tr || []).reduce(function (a, b) { return a + b; }, 0), cap = 0, pw = 0; try { cap = W.tcap(); pw = W.tpow(); } catch (e) {}
    return '<div class="kz-top"><span><i class="kz-ti">' + SV.kalkan + '</i><b>' + nf(tot) + '</b>' + (W.ekTPend() ? '<small class="kz-pd">+' + nf(W.ekTPend()) + '</small>' : '') + '/' + nf(cap) + '</span><span><small>Ordu gücü</small><b>' + nf(pw) + '</b></span></div>' +
      '<div class="kz-main"><div class="kz-list">' + listHtml(k) + '</div><div class="kz-art r' + (t >= 7 ? 3 : t >= 4 ? 2 : 1) + (t > unlocked() ? ' lk' : '') + '"><i class="kz-gl"></i><img src="' + art(k, t) + '" alt="" draggable="false"><em class="kz-big">' + ROM[t - 1] + '</em></div></div>' +
      '<div class="kz-info"><span class="kz-emb">' + SV[TY[k][4]] + '</span><span class="kz-tx"><b>' + TY[k][5][t - 1] + '</b>' + /* 04.12: açıklama satırı kalktı (az yazı); karşıtlık ! bilgisinde */
      '<span class="kz-st"><i>Saldırı <b>' + st.sal + '</b></i><i>Savunma <b>' + st.sav + '</b></i><i>Can <b>' + st.can + '</b></i><i class="g">Güç/asker <b>' + nf(st.guc) + '</b></i></span></span></div>' +
      '<div class="kz-act">' + actHtml(k) + '</div>' +
      '<div class="kz-ty">' + TY.map(function (y, i) { var qq = qOf(i); return '<button type="button" class="' + (i === k ? 'on' : '') + (qq ? ' bz' : '') + '" data-kz-k="' + i + '"><span>' + SV[y[4]] + '</span><small>' + (qq ? ft(qq.left) : y[1] + ' ' + ROM[tier(i) - 1]) + '</small></button>'; }).join('') + '</div>' +
      (UI.help ? '<div class="kz-help">Alp Er atlıyı, atlı okçuyu, okçu alp eri yener. Kademeler Kışla ve Ocak seviyesiyle açılır (Sv 5, 10, 15 … 40). Talim, o türün tüm askerlerini bir üst kademeye taşır.</div>' : '');
  }

  var O = null, iv = 0;
  function fill() {
    if (!O || !O.isConnected) { clearInterval(iv); O = null; return; }
    var h2 = O.querySelector('.yk-head h2'), tt = TY[UI.k][0]; if (h2.textContent !== tt) h2.textContent = tt;
    var b = O.querySelector('.kz-body'), h = ''; try { h = bodyHtml(); } catch (e) { h = '<div class="kz-msg">' + e.message + '</div>'; }
    if (W.ekMorph && b.firstChild) W.ekMorph(b, h); else b.innerHTML = h;
  }
  function open(k) {
    var s = S(); if (!s) return;
    if (typeof k !== 'number') { k = UI.k; if (busy(k)) { var fr = [0, 1, 2].filter(function (i) { return !busy(i); })[0]; if (fr != null) k = fr; } }
    UI.k = Math.max(0, Math.min(2, k)); UI.t = tier(UI.k); UI.n = 0;
    D.querySelectorAll('.ah-yp,#ek-kz').forEach(function (x) { x.remove(); });
    O = D.createElement('div'); O.id = 'ek-kz'; O.className = 'ek-ov yk-ov';
    O.innerHTML = '<div class="yk-card kz-card" role="dialog" aria-modal="true"><div class="yk-head"><button type="button" class="yk-x" aria-label="Geri">‹</button><h2>' + TY[UI.k][0] + '</h2><button type="button" class="yk-info" aria-label="Bilgi">!</button></div><div class="kz-body"></div></div>';
    O.addEventListener('click', click);
    O.addEventListener('input', function (ev) { var r = ev.target.closest('[data-kz-r]'); if (!r) return; UI.n = +r.value; fill(); });
    D.body.appendChild(O); fill();
    clearInterval(iv); iv = setInterval(fill, 1000);
  }
  function close() { if (O) O.remove(); O = null; clearInterval(iv); }
  function click(ev) {
    var t = ev.target, b;
    if (t === O || t.closest('.yk-x')) { close(); return; }
    if (t.closest('.yk-info')) { UI.help = !UI.help; fill(); return; }
    var s = S(), k = UI.k;
    try { navigator.vibrate && navigator.vibrate(8); } catch (e) {}
    if ((b = t.closest('[data-kz-k]'))) { UI.k = +b.dataset.kzK; UI.t = tier(UI.k); UI.n = 0; fill(); return; }
    if ((b = t.closest('[data-kz-t]'))) { UI.t = +b.dataset.kzT; UI.n = 0; fill(); return; }
    if ((b = t.closest('[data-kz-n]'))) { var L = limits(k), step = Math.max(1, Math.round(L.max / 20)); UI.n = Math.max(1, Math.min(L.max, (UI.n || L.max) + (b.dataset.kzN === '+' ? step : -step))); fill(); return; }
    if (t.closest('[data-kz-train]')) {
      var n = UI.n || 1; W.__ekTN = n; try { W.train(k); } catch (e) {} W.__ekTN = null;
      var q = qOf(k);
      if (q) { try { W.snd && W.snd(660, .08); } catch (e) {} toast('🪖 +' + nf(q.n) + ' ' + TY[k][1] + ' eğitiliyor'); save(); rer();
        var nx = [0, 1, 2].filter(function (i) { return !busy(i); })[0]; if (nx != null) { UI.k = nx; UI.t = tier(nx); UI.n = 0; fill(); } else setTimeout(close, 350); } else fill();
      return;
    }
    if (t.closest('[data-kz-all]')) {
      var r = trainAll();
      if (r.k) { try { W.snd && W.snd(660, .08); } catch (e) {} toast('🪖 +' + nf(r.n) + ' asker eğitiliyor · ' + r.k + ' tür'); save(); rer(); setTimeout(close, 350); } else fill();
      return;
    }
    if (t.closest('[data-kz-pro]')) { try { W.promoteTroops(k); } catch (e) {} if (qOf(k)) { toast('🪖 ' + TY[k][1] + ' talimi başladı'); var nx2 = [0, 1, 2].filter(function (i) { return !busy(i); })[0]; if (nx2 != null) { UI.k = nx2; UI.t = tier(nx2); UI.n = 0; } else setTimeout(close, 350); } fill(); return; }
    if ((b = t.closest('[data-kz-set]'))) { var nt = +b.dataset.kzSet; if (!(s.tr[k] > 0) && !busy(k) && nt <= unlocked()) { s.ttiers = s.ttiers || [1, 1, 1]; s.ttiers[k] = nt; save(); rer(); } fill(); return; }
    if (t.closest('[data-kz-up]')) { close(); try { W.BMK = 'kisla'; W.selB = 'kisla'; W.tab = 'c'; rer(); } catch (e) {} return; }
    if (t.closest('[data-kz-find]')) { close(); var c = limits(k).c, miss = Object.keys(c).filter(function (r) { return (s.r[r] || 0) < c[r] * base() / 10; })[0], i = -1; try { i = W.ekGather ? W.ekGather.best(miss) : -1; } catch (e) {} if (i >= 0 && W.ekMap) W.ekMap.pick(i); return; }
  }
  W.ekKisla = { open: open, close: close, names: TY, busy: busy, allBusy: allBusy, queueOf: qOf };

  (function css() {
    var st = D.createElement('style'); st.id = 'ek-kz-css';
    st.textContent = [
      ':is(#ek-kz,#ek-sf){position:fixed!important;inset:0!important;z-index:9400!important;display:flex!important;align-items:stretch!important;justify-content:center!important;padding:0!important;background:rgba(14,10,6,.86)!important}',
      ':is(#ek-kz,#ek-sf) .kz-card{position:relative;width:100%!important;max-width:520px!important;height:100%!important;max-height:none!important;margin:0!important;border-radius:0!important;display:flex!important;flex-direction:column!important;overflow:hidden!important;',
      '  background:radial-gradient(ellipse 80% 45% at 64% 30%,rgba(120,84,40,.35),rgba(0,0,0,0) 70%),linear-gradient(180deg,#2b1d10,#1a1209 60%,#120c06)!important;padding-top:env(safe-area-inset-top)!important;padding-bottom:env(safe-area-inset-bottom)!important;animation:none!important}',
      ':is(#ek-kz,#ek-sf) .yk-head{flex:none}',
      '.kz-body{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;gap:7px;padding:6px 10px 10px;overflow-y:auto;overflow-x:hidden;color:#f1e4c6;font-family:Nunito,system-ui,sans-serif}',
      '.kz-top{flex:none;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:5px 10px;border-radius:9px;background:rgba(0,0,0,.32);border:1px solid rgba(201,154,82,.35);font:800 13px/1 Nunito,system-ui,sans-serif}',
      '.kz-top .kz-pd{color:#9fe08a!important;font-weight:800}.kz-top span{display:flex;align-items:center;gap:5px}.kz-top small{color:#b9a27a;font-weight:700}.kz-top b{color:#ffe3a0}.kz-ti svg{width:20px;height:20px;display:block}',
      '.kz-main{position:relative;flex:1 1 auto;min-height:300px;display:flex;gap:0}',
      '.kz-list{position:relative;z-index:2;flex:0 0 176px;display:flex;flex-direction:column;gap:3px;overflow-y:auto;padding:2px 2px 2px 0;scrollbar-width:none}',
      '.kz-list::-webkit-scrollbar{display:none}',
      'html body :is(#ek-kz,#ek-sf) .kz-t{position:relative;display:flex!important;align-items:center;gap:0;min-height:0!important;height:46px!important;padding:0!important;margin:0!important;border:0!important;background:none!important;box-shadow:none!important;text-align:left;flex:none}',
      '.kz-pt{position:relative;z-index:2;flex:none;width:44px;height:44px;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 35%,#2c3a52,#141b28);border:2.5px solid #8a6a3a;box-shadow:0 2px 4px rgba(0,0,0,.6)}',
      '.kz-t.r2 .kz-pt{border-color:#b8bcc6}.kz-t.r3 .kz-pt{border-color:#e9be5c}',
      '.kz-pt img{position:absolute;left:50%;top:-6%;width:150%;height:auto;transform:translateX(-50%);pointer-events:none}',
      '.kz-t.lk .kz-pt img{filter:grayscale(1) brightness(.45)}.kz-t.past .kz-pt img{filter:saturate(.6) brightness(.8)}',
      '.kz-rn{position:absolute;z-index:3;left:10px;bottom:-3px;min-width:24px;height:15px;padding:0 3px;box-sizing:border-box;border-radius:8px;background:#efe2c4;color:#3a2410;font:900 10px/15px Georgia,serif;text-align:center;font-style:normal;box-shadow:0 1px 2px rgba(0,0,0,.6)}',
      '.kz-lb{position:relative;z-index:1;flex:1 1 auto;min-width:0;margin-left:-14px;padding:4px 6px 4px 20px;height:38px;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;border-radius:0 9px 9px 0;background:linear-gradient(180deg,#efe2c4,#d9c49a);box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 2px 3px rgba(0,0,0,.45)}',
      '.kz-lb b{font:900 11.5px/1.15 Nunito,system-ui,sans-serif;color:#3a2410;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.kz-lb small{display:flex;align-items:center;gap:3px;font:900 12px/1.2 Nunito,system-ui,sans-serif;color:#8a5a12}',
      '.kz-t.lk .kz-lb{background:linear-gradient(180deg,#a99d86,#8e826c)}.kz-t.lk .kz-lb b{color:#3b3226}.kz-t.lk .kz-lb small{color:#4a3e30}',
      '.kz-t.past .kz-lb small{color:#2f7d4a}.kz-t.cur .kz-lb small{color:#7a3a10}',
      '.kz-t.on .kz-pt{border-color:#ffd77a;box-shadow:0 0 0 2px rgba(255,215,122,.5),0 0 10px rgba(255,215,122,.6)}.kz-t.on .kz-lb{background:linear-gradient(180deg,#fff1cc,#ecd29a);box-shadow:inset 0 0 0 2px #e0a93a,0 2px 3px rgba(0,0,0,.45)}',
      '.kz-lki svg,.kz-ok svg{display:block}',
      '.kz-art{position:absolute;right:-6px;top:0;bottom:0;width:62%;z-index:1;display:flex;align-items:flex-end;justify-content:center;pointer-events:none}',
      '.kz-art img{position:relative;z-index:1;height:100%;max-width:100%;object-fit:contain;object-position:50% 100%;filter:drop-shadow(0 8px 10px rgba(0,0,0,.6))}',
      '.kz-art.lk img{filter:grayscale(.85) brightness(.55) drop-shadow(0 8px 10px rgba(0,0,0,.6))}',
      '.kz-gl{position:absolute;left:8%;right:0;bottom:-2%;height:16%;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.55),rgba(0,0,0,0))}',
      '.kz-art::before{content:"";position:absolute;left:0;right:0;top:6%;bottom:8%;background:radial-gradient(ellipse 50% 46% at 55% 55%,rgba(255,196,110,.22),rgba(255,196,110,0) 70%)}',
      '.kz-art.r3::before{background:radial-gradient(ellipse 50% 46% at 55% 55%,rgba(255,214,120,.36),rgba(255,196,110,0) 70%)}',
      '.kz-big{position:absolute;z-index:2;right:10px;top:6px;font:900 30px/1 Georgia,serif;font-style:normal;color:rgba(255,227,160,.85);text-shadow:0 2px 0 #3e1c05,0 3px 6px rgba(0,0,0,.6)}',
      '.kz-info{flex:none;display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:11px;background:linear-gradient(180deg,#efe2c4,#dcc79e);color:#3a2410;box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 3px 6px rgba(0,0,0,.45)}',
      '.kz-emb{flex:none;width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 35%,#f0c45c,#b07d24 70%,#7c5514);box-shadow:inset 0 2px 3px rgba(255,255,255,.4),0 2px 4px rgba(0,0,0,.5)}',
      '.kz-emb svg{width:36px;height:36px}.kz-emb svg path,.kz-emb svg circle{stroke:#3a2410}.kz-emb svg path[fill="#3a2a14"]{fill:#f6e2b0}',
      '.kz-tx{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}.kz-tx>b{font:900 17px/1.1 Nunito,system-ui,sans-serif!important;letter-spacing:.04em;text-transform:uppercase;color:#3a2410!important}.kz-tx>small{font:700 12px/1.25 Nunito,system-ui,sans-serif;color:#5a3a1a}',
      '.kz-st{display:flex;flex-wrap:wrap;gap:3px 10px;font:700 11.5px/1.3 Nunito,system-ui,sans-serif;color:#6a4a26}.kz-st i{font-style:normal}.kz-st b{color:#3a2410}.kz-st i.g b{color:#8a5a12}',
      '.kz-act{flex:none;display:flex;flex-direction:column;gap:7px}',
      '.kz-cs{display:grid;grid-template-columns:1fr 1fr;gap:6px}',
      '.kz-c{display:flex;align-items:center;gap:4px;height:32px;padding:0 10px 0 4px;border-radius:16px;background:linear-gradient(180deg,#efe2c4,#d9c49a);color:#3a2410;font:900 13px/1 Nunito,system-ui,sans-serif;box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 2px 3px rgba(0,0,0,.4)}',
      '.kz-c img{width:26px;height:26px;object-fit:contain}.kz-c b{color:#3a2410!important}.kz-c i{font-style:normal;color:#8a6a3a;margin:0 1px}.kz-c small{font:900 13px/1 Nunito,system-ui,sans-serif;color:#5a3a1a}.kz-c.no small{color:#c8341c}',
      '.kz-sl{display:flex;align-items:center;gap:8px}',
      '.kz-gos{display:flex;gap:8px}html body #ek-kz .kz-gos .kz-go{flex:1 1 0;width:auto!important;height:56px!important}html body #ek-kz .kz-gos .kz-go.kz-sec span{font-size:18px}html body #ek-kz .kz-gos .kz-go.kz-sec small{color:#e9cf98}',
      'html body :is(#ek-kz,#ek-sf) .kz-sl button{flex:none;width:38px!important;height:34px!important;min-height:0!important;padding:0!important;margin:0!important;border-radius:9px!important;border:1px solid #c99a52!important;background:linear-gradient(180deg,#7d5129,#4a2c10)!important;color:#f8e6bb!important;font:900 20px/1 system-ui!important}',
      '.kz-sl input{flex:1 1 auto;min-width:0;height:28px;accent-color:#e0a93a}',
      '.kz-sl b{flex:none;min-width:62px;height:34px;display:flex;align-items:center;justify-content:center;border-radius:9px;background:linear-gradient(180deg,#efe2c4,#d9c49a);color:#3a2410;font:900 15px/1 Nunito,system-ui,sans-serif}',
      'html body :is(#ek-kz,#ek-sf) .kz-go{display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:1px;width:100%!important;height:56px!important;min-height:0!important;margin:0!important;padding:0!important;border-radius:12px!important;border:2px solid #8a5a12!important;background:linear-gradient(180deg,#ffe39a,#e0a93a 55%,#a86a18)!important;color:#3a2206!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 3px 0 #4a2c0a,0 5px 10px rgba(0,0,0,.45)!important}',
      'html body :is(#ek-kz,#ek-sf) .kz-go span{font:900 19px/1 Nunito,system-ui,sans-serif;letter-spacing:.04em}html body :is(#ek-kz,#ek-sf) .kz-go small{font:800 12.5px/1 Nunito,system-ui,sans-serif;color:#5a3a10}',
      'html body :is(#ek-kz,#ek-sf) .kz-go:disabled{filter:grayscale(.8) brightness(.75)}html body :is(#ek-kz,#ek-sf) .kz-go:active{transform:translateY(2px);box-shadow:inset 0 3px 6px rgba(0,0,0,.4)!important}',
      'html body :is(#ek-kz,#ek-sf) .kz-go.kz-sec{height:44px!important;background:linear-gradient(180deg,#7d5129,#5a3716 58%,#3e250d)!important;border-color:#c99a52!important;color:#f8e6bb!important}html body :is(#ek-kz,#ek-sf) .kz-go.kz-sec span{font-size:15px}',
      '.kz-msg svg{width:18px;height:18px;flex:none}',
      '.kz-msg{display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:6px 10px;border-radius:10px;background:rgba(0,0,0,.3);border:1px solid rgba(201,154,82,.35);color:#f0c27a;font:800 13.5px/1.3 Nunito,system-ui,sans-serif;text-align:center}.kz-msg.ok{color:#9fe08a}',
      '.kz-pr{text-align:center;font:800 14px/1.3 Nunito,system-ui,sans-serif}.kz-pr b{color:#ffe3a0}',
      '.kz-q{display:flex;align-items:center;gap:8px;height:40px;padding:0 10px;border-radius:10px;background:rgba(0,0,0,.35);border:1px solid rgba(201,154,82,.4);font:800 13px/1 Nunito,system-ui,sans-serif}',
      '.kz-q u{flex:1 1 auto;height:10px;border-radius:5px;background:#1a1208;border:1px solid #6a4a20;overflow:hidden}.kz-q u i{display:block;height:100%;background:linear-gradient(90deg,#d9a441,#ffd77a)}.kz-q b{color:#ffe3a0}',
      '.kz-ty{flex:none;display:flex;justify-content:center;gap:14px;padding-top:2px}',
      'html body :is(#ek-kz,#ek-sf) .kz-ty button{display:flex!important;flex-direction:column;align-items:center;gap:3px;width:78px!important;height:auto!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;background:none!important;box-shadow:none!important}',
      '.kz-ty span{width:46px;height:46px;transform:rotate(45deg);border-radius:9px;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#efe2c4,#c9b48a);box-shadow:0 2px 4px rgba(0,0,0,.5);border:2px solid #8a6a3a}',
      '.kz-ty span svg{width:30px;height:30px;transform:rotate(-45deg)}.kz-ty span svg path,.kz-ty span svg circle{stroke:#3a2410}.kz-ty span svg path[fill="#3a2a14"]{fill:#f6e2b0}',
      '.kz-ty button.on span{background:linear-gradient(135deg,#ffe39a,#e0a93a);border-color:#ffd77a;box-shadow:0 0 0 2px rgba(255,215,122,.4),0 0 12px rgba(255,215,122,.5)}',
      '.kz-ty button.bz span{filter:grayscale(.3) brightness(.85)}.kz-ty button.bz small{color:#9fe08a!important}',
      '.kz-ty small{margin-top:6px;font:800 11.5px/1 Nunito,system-ui,sans-serif;color:#e9dcc0;white-space:nowrap}.kz-ty button.on small{color:#ffe3a0}',
      '.kz-help{flex:none;padding:8px 10px;border-radius:9px;background:rgba(0,0,0,.35);border:1px solid rgba(201,154,82,.35);font:700 12.5px/1.4 Nunito,system-ui,sans-serif;color:#e9dcc0}',
      '@media (max-height:760px){.kz-main{min-height:250px}html body :is(#ek-kz,#ek-sf) .kz-t{height:44px!important}.kz-pt{width:40px;height:40px}.kz-lb{height:34px}}'
    ].join('\n');
    (D.head || D.documentElement).appendChild(st);
  })();
})();
