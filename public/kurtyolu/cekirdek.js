/* Kurt Yolu: çekirdek oyun mantığı (arayüzsüz, test edilebilir). Claude, 3 Aralık 2026.
   Kahramanlar durmadan canavar keser. Leşten akçe ve eşya düşer, aynı eşya biriktikçe seviye atlar (sınırsız).
   Kayıt: localStorage 'kurtyolu_v1'. Bilinmeyen alanlar korunur. */
(function (G) {
  'use strict';
  var KY = {};
  // denge katsayıları (testte ve simülasyonda değiştirilebilir)
  var P = KY.P = { hLv: 1.08, cost0: 12, cost: 1.13, gold0: 2.5, gold: 1.07, foe: 1.095, fhp: 80, fatk: 14, drop: .4 };

  /* ---------- kahramanlar ---------- */
  // r: d = destansı, y = yiğit · ro: on = öncü, ak = akıncı, ok = okçu, kam = kam (şifacı)
  var HEROES = [
    { k: 'mete', n: 'Mete Han', r: 'd', ro: 'ok', img: 'kahraman_mete', sk: { n: 'Kırk Ok', t: 'aoe', v: 1.7 }, d: 'Hun Tanrıkut’u. Kırk ok yağdırır.' },
    { k: 'tomris', n: 'Tomris Hatun', r: 'd', ro: 'ak', img: 'kahraman_tomris', sk: { n: 'Kanlı Yemin', t: 'big', v: 4.2 }, d: 'Massaget kraliçesi. En zayıf düşmanı bitirir.' },
    { k: 'alparslan', n: 'Alparslan', r: 'd', ro: 'on', img: 'kahraman_alparslan', sk: { n: 'Malazgirt Kalkanı', t: 'shield', v: 2.6 }, d: 'Anadolu’nun kapısını açan. Tüm takıma kalkan verir.' },
    { k: 'fatih', n: 'Fatih Sultan Mehmet', r: 'd', ro: 'ok', img: 'kahraman_fatih', sk: { n: 'Şahi Top', t: 'aoe', v: 2.3 }, d: 'Çağ açan. Şahi top tüm düşmanları sarsar.' },
    { k: 'karafatma', n: 'Kara Fatma', r: 'd', ro: 'ak', img: 'kahraman_karafatma', sk: { n: 'Milis Hücumu', t: 'big', v: 3.6 }, d: 'Kuva-yi Milliye’nin yiğit kadını.' },
    { k: 'timur', n: 'Timur', r: 'd', ro: 'ak', img: 'kahraman_timur', sk: { n: 'Demir Yürüyüş', t: 'buff', v: 0.35 }, d: 'Demir irade. Takımın saldırısını artırır.' },
    { k: 'cengiz', n: 'Cengiz Han', r: 'd', ro: 'ak', img: 'kahraman_cengiz', sk: { n: 'Bozkır Fırtınası', t: 'aoe', v: 1.9 }, d: 'Bozkırı birleştiren. Atlı fırtınası.' },
    { k: 'oguz', n: 'Oğuz Han', r: 'd', ro: 'on', img: 'kahraman_oguz', sk: { n: 'Gök Börü Çağrısı', t: 'shield', v: 2.2 }, d: 'Gök Börü yol gösterir. Takımı korur.' },
    { k: 'kubilay', n: 'Kubilay Han', r: 'y', ro: 'kam', img: 'kahraman_kubilay', sk: { n: 'Han Bereketi', t: 'heal', v: 2.4 }, d: 'Bilge han. Tüm takımı iyileştirir.' },
    { k: 'kultigin', n: 'Kültigin', r: 'y', ro: 'on', img: 'npc_alper', sk: { n: 'Orhun Duruşu', t: 'shield', v: 2.0 }, d: 'Göktürk komutanı. Önde durur, darbeyi karşılar.' },
    { k: 'koroglu', n: 'Köroğlu', r: 'y', ro: 'ak', img: 'npc_atli', sk: { n: 'Kırat Hamlesi', t: 'big', v: 3.0 }, d: 'Kıratın sahibi, Çamlıbel’in yiğidi.' },
    { k: 'bamsi', n: 'Bamsı Beyrek', r: 'y', ro: 'ok', img: 'npc_okcu', sk: { n: 'Boz Aygır Oku', t: 'big', v: 2.8 }, d: 'Dede Korkut boylarının okçu beyi.' },
    { k: 'korkut', n: 'Dede Korkut', r: 'y', ro: 'kam', img: 'npc_kam', sk: { n: 'Kopuz Ezgisi', t: 'heal', v: 2.0 }, d: 'Oğuzların bilgesi. Kopuzu yaraları sarar.' },
    { k: 'alpamis', n: 'Alpamış', r: 'y', ro: 'ok', img: 'npc_avci', sk: { n: 'Avcı Yağmuru', t: 'aoe', v: 1.3 }, d: 'Özbek ve Kazak destanlarının avcı alpı.' },
    { k: 'dumrul', n: 'Deli Dumrul', r: 'y', ro: 'on', img: 'npc_demirci', sk: { n: 'Köprü Bekçisi', t: 'big', v: 2.5 }, d: 'Kuru çayın köprüsünü bekleyen deli yiğit.' }
  ];
  var HBY = {}; HEROES.forEach(function (h) { HBY[h.k] = h; });
  var ROLE = {
    on: { n: 'Öncü', hp: 1.9, atk: .65, def: 1.6, spd: 1.1, front: true },
    ak: { n: 'Akıncı', hp: 1.15, atk: 1.2, def: 1.0, spd: 0.9, front: true },
    ok: { n: 'Okçu', hp: .8, atk: 1.3, def: .7, spd: 1.15, front: false },
    kam: { n: 'Kam', hp: .95, atk: .7, def: .85, spd: 1.3, front: false }
  };
  var STAR_NEED = [1, 2, 3, 5, 8];

  /* ---------- eşyalar (yığıldıkça seviye atlar, sınırsız) ---------- */
  // u: açıldığı dalga · s: istatistik · v: seviye başına artış
  var ITEMS = [
    { k: 'kilic', n: 'Kılıç', u: 1, s: 'atk', v: .03, t: 'Takım saldırısı' },
    { k: 'kalkan', n: 'Kalkan', u: 1, s: 'def', v: .03, t: 'Takım savunması' },
    { k: 'zirh', n: 'Zırh', u: 1, s: 'hp', v: .03, t: 'Takım canı' },
    { k: 'kurtdisi', n: 'Kurt Dişi', u: 1, s: 'gold', v: .04, t: 'Akçe kazancı' },
    { k: 'yay', n: 'Yay', u: 6, s: 'okAtk', v: .05, t: 'Okçu saldırısı' },
    { k: 'mizrak', n: 'Mızrak', u: 11, s: 'akAtk', v: .05, t: 'Akıncı saldırısı' },
    { k: 'migfer', n: 'Miğfer', u: 16, s: 'onHp', v: .05, t: 'Öncü canı' },
    { k: 'kopuz', n: 'Kopuz', u: 21, s: 'heal', v: .05, t: 'İyileştirme' },
    { k: 'tamga', n: 'Tamga', u: 26, s: 'crit', v: .005, t: 'Kritik vuruş şansı' },
    { k: 'davul', n: 'Kam Davulu', u: 31, s: 'energy', v: .02, t: 'Beceri dolum hızı' },
    { k: 'eyer', n: 'Eyer', u: 41, s: 'speed', v: .01, t: 'Saldırı hızı' },
    { k: 'kemer', n: 'Altın Kemer', u: 51, s: 'loot', v: .02, t: 'Eşya düşme şansı' }
  ];
  var IBY = {}; ITEMS.forEach(function (it) { IBY[it.k] = it; });
  var QUAL = [{ n: 'Sıradan', p: 1 }, { n: 'Nadir', p: 4 }, { n: 'Destansı', p: 15 }];
  function itemNeed(lv) { return 3 + Math.floor(lv * 1.6); }             // lv → lv+1 için gereken yığın puanı
  function addItem(st, k, pts) {
    var it = st.items[k] || (st.items[k] = { lv: 0, pt: 0 }), up = 0;
    it.pt += pts;
    while (it.pt >= itemNeed(it.lv)) { it.pt -= itemNeed(it.lv); it.lv++; up++; }
    return up;
  }
  function bonus(st) {
    var b = { atk: 0, def: 0, hp: 0, gold: 0, okAtk: 0, akAtk: 0, onHp: 0, heal: 0, crit: 0, energy: 0, speed: 0, loot: 0 };
    ITEMS.forEach(function (it) { var x = st.items[it.k]; if (x) b[it.s] += x.lv * it.v; });
    b.crit = Math.min(.5, b.crit); b.speed = Math.min(1, b.speed);
    return b;
  }
  function unlocked(maxWave) { return ITEMS.filter(function (it) { return maxWave >= it.u; }); }

  /* ---------- kayıt ---------- */
  KY.KEY = 'kurtyolu_v1';
  function fresh() {
    return {
      v: 1, akce: 30, tug: 10, wave: 1, maxWave: 1, auto: true, speed: 1, pity: 0, kills: 0, kps: 0,
      heroes: { kultigin: { lv: 1, st: 0, kart: 0 }, bamsi: { lv: 1, st: 0, kart: 0 }, korkut: { lv: 1, st: 0, kart: 0 } },
      team: ['kultigin', 'bamsi', 'korkut'], items: {}, t: Date.now(), first10: false
    };
  }
  function normalize(st) {
    var f = fresh();
    if (!st || typeof st !== 'object') return f;
    Object.keys(f).forEach(function (k) { if (st[k] === undefined || st[k] === null) st[k] = f[k]; });
    if (typeof st.heroes !== 'object') st.heroes = f.heroes;
    if (typeof st.items !== 'object') st.items = {};
    if (!Array.isArray(st.team)) st.team = [];
    st.team = st.team.filter(function (k, i, a) { return st.heroes[k] && HBY[k] && a.indexOf(k) === i; }).slice(0, 5);
    if (!st.team.length) st.team = Object.keys(st.heroes).filter(function (k) { return HBY[k]; }).slice(0, 5);
    st.wave = Math.max(1, Math.floor(st.wave) || 1); st.maxWave = Math.max(st.wave, Math.floor(st.maxWave) || 1);
    return st;
  }

  /* ---------- güç hesabı ---------- */
  function heroStats(st, k, b) {
    var h = HBY[k], o = st.heroes[k] || { lv: 1, st: 0 }, R = ROLE[h.ro];
    b = b || bonus(st);
    var m = Math.pow(P.hLv, o.lv - 1) * (1 + .3 * o.st) * (h.r === 'd' ? 1.35 : 1);
    var atk = 30 * R.atk * m * (1 + b.atk + (h.ro === 'ok' ? b.okAtk : 0) + (h.ro === 'ak' ? b.akAtk : 0));
    var hp = 300 * R.hp * m * (1 + b.hp + (h.ro === 'on' ? b.onHp : 0));
    var def = 10 * R.def * m * (1 + b.def);
    return { hp: hp, atk: atk, def: def, spd: R.spd / (1 + b.speed) };
  }
  function power(x) { return Math.round(x.hp * .1 + x.atk * 2 + x.def * 1.5); }
  function teamPower(st) { var b = bonus(st); return st.team.reduce(function (a, k) { return a + power(heroStats(st, k, b)); }, 0); }
  function lvCost(lv) { return Math.floor(P.cost0 * Math.pow(P.cost, lv - 1)); }
  function goldPerKill(w, b) { return P.gold0 * Math.pow(P.gold, w - 1) * (1 + (b ? b.gold : 0)); }

  /* ---------- düşmanlar ---------- */
  // canavar resimleri ve dalga aralıkları
  var FOES = [
    { n: 'Çayır Kurdu', img: 'canavar_13', ro: 'ak' }, { n: 'Bozkır Kurdu', img: 'canavar_01', ro: 'ak' },
    { n: 'Kara Ayı', img: 'canavar_02', ro: 'on' }, { n: 'Kızıl Boğa', img: 'canavar_05', ro: 'on' },
    { n: 'Albastı', img: 'canavar_04', ro: 'ok' }, { n: 'Yılan Ruhu', img: 'canavar_03', ro: 'ok' },
    { n: 'Tepegöz', img: 'canavar_07', ro: 'on' }, { n: 'Karakoncolos', img: 'canavar_08', ro: 'ak' },
    { n: 'Buz Devi', img: 'canavar_06', ro: 'on' }, { n: 'Demir Dev', img: 'canavar_10', ro: 'on' },
    { n: 'Erlik’in Gölgesi', img: 'canavar_11', ro: 'ok' }, { n: 'Evren Ejderi', img: 'canavar_09', ro: 'ak' },
    { n: 'Erlik Han', img: 'canavar_12', ro: 'ak' }
  ];
  function foePool(w) { var top = Math.min(FOES.length - 1, 1 + Math.floor((w - 1) / 6)); return FOES.slice(Math.max(0, top - 3), top + 1); }
  function isBoss(w) { return w % 10 === 0; }
  function waveFoes(w, rng) {
    var pool = foePool(w), p = Math.pow(P.foe, w - 1), out = [];
    function mk(f, mul, boss) {
      var R = ROLE[f.ro];
      return { n: f.n, img: f.img, ro: f.ro, boss: !!boss, hp: P.fhp * R.hp * p * mul.hp, atk: P.fatk * R.atk * p * mul.atk, def: 7 * R.def * p, spd: R.spd * 1.05 };
    }
    if (isBoss(w)) {
      var bf = FOES[Math.min(FOES.length - 1, 2 + Math.floor(w / 10) * 2 - 1)] || FOES[FOES.length - 1];
      out.push(mk(bf, { hp: 7, atk: 1.7 }, true));
      out.push(mk(pool[0], { hp: 1, atk: 1 })); out.push(mk(pool[0], { hp: 1, atk: 1 }));
    } else {
      var n = 3 + Math.min(2, Math.floor(w / 8));
      for (var i = 0; i < n; i++) out.push(mk(pool[Math.floor(rng() * pool.length)], { hp: 1, atk: 1 }));
    }
    return out;
  }

  /* ---------- rastgele ---------- */
  function rng(seed) { var a = seed >>> 0 || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- ganimet ---------- */
  function rollDrops(R, w, boss, b, maxWave) {
    var list = unlocked(maxWave), out = [], n = boss ? 3 : (R() < P.drop * (1 + b.loot) ? 1 : 0);
    for (var i = 0; i < n; i++) {
      var q = R(), qi = boss ? (q < .25 ? 2 : q < .75 ? 1 : 0) : (q < .025 ? 2 : q < .18 ? 1 : 0);
      out.push({ k: list[Math.floor(R() * list.length)].k, q: qi, p: QUAL[qi].p });
    }
    return out;
  }

  /* ---------- savaş ---------- */
  function unit(side, base, extra) { var u = { side: side, alive: true, en: 0, sh: 0, bA: 0, bT: 0, tm: 0.3 + Math.random() * 0.5 }; for (var k in base) u[k] = base[k]; for (var e in extra) u[e] = extra[e]; u.max = u.hp; return u; }
  function newBattle(st, seed) {
    var R = rng(seed || (Date.now() & 0xffffffff)), b = bonus(st), us = [];
    st.team.forEach(function (k, i) {
      var h = HBY[k], s = heroStats(st, k, b);
      us.push(unit(0, s, { k: k, n: h.n, img: h.img, ro: h.ro, sk: h.sk, slot: i, front: ROLE[h.ro].front }));
    });
    waveFoes(st.wave, R).forEach(function (f, i) { us.push(unit(1, f, { slot: i, front: ROLE[f.ro].front || f.boss, sk: f.boss ? { n: 'Kükreme', t: 'aoe', v: 1.2 } : null })); });
    return { R: R, u: us, t: 0, ev: [], done: 0, wave: st.wave, b: b, boss: isBoss(st.wave) };
  }
  function alive(B, side) { return B.u.filter(function (x) { return x.alive && x.side === side; }); }
  function pickTarget(B, side) {
    var foes = alive(B, side), fr = foes.filter(function (x) { return x.front; });
    var pool = fr.length ? fr : foes; return pool[Math.floor(B.R() * pool.length)];
  }
  function hit(B, a, t, mul) {
    var atk = a.atk * (1 + (a.bT > 0 ? a.bA : 0)) * mul, crit = B.R() < (a.side === 0 ? .05 + B.b.crit : .05);
    var d = atk * atk / (atk + t.def) * (crit ? 1.6 : 1) * (0.92 + B.R() * 0.16);
    if (t.sh > 0) { var ab = Math.min(t.sh, d); t.sh -= ab; d -= ab; }
    t.hp -= d; t.en = Math.min(100, t.en + 8 * (t.side === 0 ? 1 + B.b.energy : 1));
    B.ev.push({ t: 'hit', a: a, b: t, v: d, c: crit });
    if (t.hp <= 0 && t.alive) { t.alive = false; t.hp = 0; B.ev.push({ t: 'die', b: t }); }
  }
  function heal(B, a, t, v) { var h = Math.min(t.max - t.hp, v); t.hp += h; B.ev.push({ t: 'heal', a: a, b: t, v: h }); }
  function cast(B, a) {
    var s = a.sk, foe = 1 - a.side; a.en = 0; B.ev.push({ t: 'sk', a: a, n: s.n });
    if (s.t === 'aoe') alive(B, foe).forEach(function (t) { hit(B, a, t, s.v); });
    else if (s.t === 'big') { var L = alive(B, foe).sort(function (x, y) { return x.hp - y.hp; })[0]; if (L) hit(B, a, L, s.v); }
    else if (s.t === 'heal') alive(B, a.side).forEach(function (t) { heal(B, a, t, a.atk * s.v * (1 + B.b.heal)); });
    else if (s.t === 'shield') alive(B, a.side).forEach(function (t) { t.sh += a.atk * s.v; B.ev.push({ t: 'shield', b: t }); });
    else if (s.t === 'buff') alive(B, a.side).forEach(function (t) { t.bA = s.v; t.bT = 6; B.ev.push({ t: 'buff', b: t }); });
  }
  function step(B, dt) {
    if (B.done) return;
    B.t += dt;
    for (var i = 0; i < B.u.length; i++) {
      var a = B.u[i]; if (!a.alive) continue;
      if (a.bT > 0) a.bT -= dt;
      a.tm -= dt; if (a.tm > 0) continue;
      a.tm = a.spd;
      if (a.sk && a.en >= 100) { cast(B, a); }
      else if (a.ro === 'kam' && a.side === 0) {
        var low = alive(B, 0).filter(function (x) { return x.hp < x.max * .8; }).sort(function (x, y) { return x.hp / x.max - y.hp / y.max; })[0];
        if (low) heal(B, a, low, a.atk * 1.7 * (1 + B.b.heal)); else { var t0 = pickTarget(B, 1); if (t0) hit(B, a, t0, 1); }
        a.en = Math.min(100, a.en + 25 * (1 + B.b.energy));
      } else {
        var t = pickTarget(B, 1 - a.side); if (!t) break;
        hit(B, a, t, 1); a.en = Math.min(100, a.en + (a.side === 0 ? 25 * (1 + B.b.energy) : 12));
      }
      if (!alive(B, 1).length) { B.done = 1; break; }
      if (!alive(B, 0).length) { B.done = 2; break; }
    }
    if (!B.done && B.t > 90) B.done = 2;   // uzarsa geri çekil
  }
  // Ölen düşman için ganimet (arayüz her 'die' olayında çağırır)
  function lootFor(st, B, foe) {
    var b = B.b, g = goldPerKill(B.wave, b) * (foe.boss ? 12 : 1), drops = rollDrops(B.R, B.wave, foe.boss, b, st.maxWave), ups = [];
    st.akce += g; st.kills++;
    drops.forEach(function (d) { var u = addItem(st, d.k, d.p); if (u) ups.push({ k: d.k, lv: st.items[d.k].lv }); });
    return { g: g, drops: drops, ups: ups };
  }
  // Dalga bitti: zaferde ilerle, yenilgide bir geri çekil
  function waveEnd(st, won) {
    var r = { tug: 0 };
    if (won) {
      if (st.wave >= st.maxWave) { if (isBoss(st.wave)) r.tug = 3; else if (st.wave % 5 === 0) r.tug = 1; st.tug += r.tug; st.maxWave = st.wave + 1; }
      if (st.auto) st.wave++;
    } else { st.wave = Math.max(1, st.wave - 1); st.auto = false; }
    return r;
  }

  /* ---------- çevrim dışı (en fazla 12 saat) ---------- */
  function offline(st, secs, seed) {
    secs = Math.max(0, Math.min(43200, secs));
    var kps = Math.max(0.05, Math.min(3, st.kps || 0.3)), kills = Math.floor(secs * kps * 0.7);
    if (kills <= 0) return null;
    var R = rng(seed || 7), b = bonus(st), w = Math.max(1, st.wave - 1), g = goldPerKill(w, b) * kills, items = {}, ups = 0;
    var nd = 0; for (var i = 0; i < Math.min(kills, 20000); i++) if (R() < P.drop * (1 + b.loot)) nd++;
    nd = Math.round(nd * Math.max(1, kills / 20000));
    var list = unlocked(st.maxWave);
    for (var j = 0; j < Math.min(nd, 20000); j++) { var q = R(), qi = q < .025 ? 2 : q < .18 ? 1 : 0, k = list[Math.floor(R() * list.length)].k; items[k] = (items[k] || 0) + QUAL[qi].p * Math.max(1, nd / 20000); }
    st.akce += g; st.kills += kills;
    Object.keys(items).forEach(function (k) { items[k] = Math.round(items[k]); ups += addItem(st, k, items[k]); });
    return { secs: secs, kills: kills, g: g, items: items, ups: ups };
  }

  /* ---------- kahraman işlemleri ---------- */
  function levelUp(st, k) { var o = st.heroes[k]; if (!o) return false; var c = lvCost(o.lv); if (st.akce < c) return false; st.akce -= c; o.lv++; return true; }
  function canStar(st, k) { var o = st.heroes[k]; return !!o && o.st < 5 && o.kart >= STAR_NEED[o.st]; }
  function starUp(st, k) { if (!canStar(st, k)) return false; var o = st.heroes[k]; o.kart -= STAR_NEED[o.st]; o.st++; return true; }
  function toggleTeam(st, k) {
    var i = st.team.indexOf(k);
    if (i >= 0) { if (st.team.length > 1) st.team.splice(i, 1); else return false; }
    else { if (!st.heroes[k] || st.team.length >= 5) return false; st.team.push(k); }
    return true;
  }
  // Kurultay çağrısı: 1 tuğ = 1 çağrı. Destansı %10, 30 çağrıda bir kesin. İlk 10'luk çağrıda bir destansı kesin.
  function summon(st, n, seed) {
    if (st.tug < n) return null;
    var R = rng(seed || (Date.now() & 0xffffffff)), D = HEROES.filter(function (h) { return h.r === 'd'; }), Y = HEROES.filter(function (h) { return h.r === 'y'; }), out = [], gotD = false;
    st.tug -= n;
    for (var i = 0; i < n; i++) {
      st.pity++;
      var forceD = st.pity >= 30 || (n >= 10 && !st.first10 && i === n - 1 && !gotD);
      var d = forceD || R() < .1, pool = d ? D : Y, h = pool[Math.floor(R() * pool.length)];
      if (d) { st.pity = 0; gotD = true; }
      var isNew = !st.heroes[h.k];
      if (isNew) st.heroes[h.k] = { lv: 1, st: 0, kart: 0 }; else st.heroes[h.k].kart++;
      out.push({ k: h.k, isNew: isNew });
    }
    if (n >= 10) st.first10 = true;
    return out;
  }

  KY.HEROES = HEROES; KY.HBY = HBY; KY.ROLE = ROLE; KY.ITEMS = ITEMS; KY.IBY = IBY; KY.QUAL = QUAL; KY.FOES = FOES; KY.STAR_NEED = STAR_NEED;
  KY.fresh = fresh; KY.normalize = normalize; KY.bonus = bonus; KY.heroStats = heroStats; KY.power = power; KY.teamPower = teamPower;
  KY.lvCost = lvCost; KY.goldPerKill = goldPerKill; KY.itemNeed = itemNeed; KY.addItem = addItem; KY.unlocked = unlocked; KY.isBoss = isBoss;
  KY.newBattle = newBattle; KY.step = step; KY.lootFor = lootFor; KY.waveEnd = waveEnd; KY.offline = offline; KY.alive = alive;
  KY.levelUp = levelUp; KY.canStar = canStar; KY.starUp = starUp; KY.toggleTeam = toggleTeam; KY.summon = summon; KY.rng = rng;
  G.KY = KY;
  if (typeof module !== 'undefined' && module.exports) module.exports = KY;
})(typeof window !== 'undefined' ? window : globalThis);
