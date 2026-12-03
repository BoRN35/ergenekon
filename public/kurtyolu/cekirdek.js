/* Kurt Yolu: çekirdek oyun mantığı (arayüzsüz, test edilebilir). Claude, 3 Aralık 2026.
   Kahramanlar durmadan canavar keser. Leşten akçe ve eşya düşer, aynı eşya biriktikçe seviye atlar (sınırsız).
   Kayıt: localStorage 'kurtyolu_v1'. Bilinmeyen alanlar korunur. */
(function (G) {
  'use strict';
  var KY = {};
  // denge katsayıları (testte ve simülasyonda değiştirilebilir)
  var P = KY.P = { hLv: 1.08, cost0: 12, cost: 1.13, gold0: 2.5, gold: 1.07, foe: 1.095, fhp: 80, fatk: 14, drop: .4, maxSpeed: 5, mile: 1.3, bossTime: 30, bigTime: 45, waveTime: 60, kervan: .03, kutV: .03, kutE: 1.4 };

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
    SETS.forEach(function (S) { var L = setLv(st, S); if (L) S.b.forEach(function (x) { b[x[0]] += x[1] * L; }); });
    b.crit = Math.min(.5, b.crit); b.speed = Math.min(1, b.speed);
    b.kut = 1 + (st.kut || 0) * P.kutV; b.gold = (1 + b.gold) * b.kut - 1;
    return b;
  }
  // Eşya takımları: takımın en düşük eşya seviyesinin her 5 seviyesi = 1 takım seviyesi (sınırsız)
  var SETS = [
    { k: 'alp', n: 'Alp Kuşamı', it: ['kilic', 'kalkan', 'zirh', 'migfer'], b: [['atk', .04], ['hp', .04]], t: 'Saldırı ve can +%4' },
    { k: 'avci', n: 'Avcı Takımı', it: ['yay', 'kurtdisi', 'eyer'], b: [['okAtk', .05], ['gold', .03]], t: 'Okçu saldırısı +%5, akçe +%3' },
    { k: 'kam', n: 'Kam Takımı', it: ['kopuz', 'davul', 'tamga'], b: [['heal', .05], ['energy', .02]], t: 'İyileştirme +%5, beceri dolumu +%2' },
    { k: 'akinci', n: 'Akıncı Takımı', it: ['mizrak', 'eyer', 'kemer'], b: [['akAtk', .05], ['loot', .02]], t: 'Akıncı saldırısı +%5, eşya şansı +%2' }
  ];
  function setMin(st, S) { return Math.min.apply(null, S.it.map(function (k) { return (st.items[k] && st.items[k].lv) || 0; })); }
  function setLv(st, S) { return Math.floor(setMin(st, S) / 5); }
  function unlocked(maxWave) { return ITEMS.filter(function (it) { return maxWave >= it.u; }); }

  /* ---------- kayıt ---------- */
  KY.KEY = 'kurtyolu_v1';
  function fresh() {
    return {
      v: 2, akce: 30, tug: 10, wave: 1, maxWave: 1, auto: true, speed: 1, pity: 0, kills: 0, kps: 0,
      heroes: { kultigin: { lv: 1, st: 0, kart: 0 }, bamsi: { lv: 1, st: 0, kart: 0 }, korkut: { lv: 1, st: 0, kart: 0 } },
      team: ['kultigin', 'bamsi', 'korkut'], items: {}, t: Date.now(), first10: false, kut: 0, rebirths: 0, offMode: 'akin', ar: null, qi: 0, pulls: 0, lvups: 0, drops: 0, bosses: 0, dg: null, kule: null, zd: null, eb: null, ach: null, spd: 'oto'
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
    if ((st.v || 1) < 2) st.v = 2; // v2 (3.12): offMode eklendi; eski alanlar aynen kalır
    sane(st);
    return st;
  }
  // Sınırsız sayılar: Infinity/NaN kayda "null" olarak yazılır ve ilerleme kaybolurdu. Sonsuz büyüyen değer en büyük sonlu sayıda tutulur.
  var BIG = 1e300;
  function fin(x, d) { x = +x; return x === x ? (x > BIG ? BIG : x < -BIG ? -BIG : x) : d; }
  function sane(st) {
    ['akce', 'tug', 'kut', 'kills', 'drops', 'lvups', 'bosses', 'pulls', 'pity', 'kps'].forEach(function (k) { st[k] = Math.max(0, fin(st[k], 0)); });
    Object.keys(st.items).forEach(function (k) { var it = st.items[k]; if (!it || typeof it !== 'object') { delete st.items[k]; return; } it.lv = Math.max(0, Math.floor(fin(it.lv, 0))); it.pt = Math.max(0, fin(it.pt, 0)); });
    Object.keys(st.heroes).forEach(function (k) { var h = st.heroes[k]; if (!h || typeof h !== 'object') return; h.lv = Math.max(1, Math.floor(fin(h.lv, 1))); h.st = Math.max(0, Math.min(5, Math.floor(fin(h.st, 0)))); h.kart = Math.max(0, Math.floor(fin(h.kart, 0))); });
    return st;
  }
  // Kayıt seçimi (yerel/bulut): önce ilerleme (doğuş, Kut, rekor, kesilen canavar), eşitse daha yeni kayıt
  function progressKey(s) { return [s.rebirths || 0, s.kut || 0, s.maxWave || 1, s.kills || 0]; }
  function better(a, b) {
    if (!a) return b; if (!b) return a;
    var x = progressKey(a), y = progressKey(b);
    for (var i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] > y[i] ? a : b;
    return (a.t || 0) >= (b.t || 0) ? a : b;
  }

  /* ---------- güç hesabı ---------- */
  // Kut eşiği: her 25 seviyede güç ×1,5 (Clicker Heroes'taki seviye eşiği gibi)
  function mileMul(lv) { return Math.pow(P.mile, Math.floor(lv / 25)); }
  function heroStats(st, k, b, o) {
    var h = HBY[k], R = ROLE[h.ro];
    o = o || st.heroes[k] || { lv: 1, st: 0 };
    b = b || bonus(st);
    var m = Math.pow(P.hLv, o.lv - 1) * mileMul(o.lv) * (1 + .3 * o.st) * (h.r === 'd' ? 1.35 : 1) * (b.kut || 1);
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
  // Büyük Boss: her 30 dalgada bir (30, 60, 90 …) dengeli duvar; 45 sn, 5 eşya, 6 tuğ
  function isBig(w) { return w % 30 === 0; }
  function mkFoe(f, w, mul, boss) {
    var R = ROLE[f.ro], p = Math.pow(P.foe, w - 1);
    return { n: f.n, img: f.img, ro: f.ro, boss: !!boss, hp: P.fhp * R.hp * p * mul.hp, atk: P.fatk * R.atk * p * mul.atk, def: 7 * R.def * p, spd: R.spd * 1.05 };
  }
  function bossFoe(w) { return FOES[Math.min(FOES.length - 1, 2 + Math.floor(w / 10) * 2 - 1)] || FOES[FOES.length - 1]; }
  function waveFoes(w, rng, forceBoss) {
    var pool = foePool(w), out = [];
    function mk(f, mul, boss) { return mkFoe(f, w, mul, boss); }
    if (forceBoss || (forceBoss !== false && isBoss(w))) {
      var bf = bossFoe(w), big = isBig(w) && forceBoss !== true;
      var bu = mk(bf, big ? { hp: 14, atk: 2.1 } : { hp: 7, atk: 1.7 }, true); if (big) { bu.big = true; bu.n = 'Büyük ' + bu.n; }
      out.push(bu);
      out.push(mk(pool[0], { hp: 1, atk: 1 })); out.push(mk(pool[0], { hp: 1, atk: 1 }));
    } else {
      var n = 3 + Math.min(2, Math.floor(w / 8));
      for (var i = 0; i < n; i++) out.push(mk(pool[Math.floor(rng() * pool.length)], { hp: 1, atk: 1 }));
      // Altın Kervan: nadir, saldırmaz, 10 kat akçe ve kesin nadir eşya (Clicker Heroes'taki hazine sandığı gibi)
      if (forceBoss !== false && rng() < P.kervan) { var kv = mk({ n: 'Altın Kervan', img: 'kafile', ro: 'on' }, { hp: 1.5, atk: 0 }); kv.kervan = true; out[out.length - 1] = kv; }
    }
    return out;
  }

  /* ---------- rastgele ---------- */
  function rng(seed) { var a = seed >>> 0 || 1; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------- ganimet ---------- */
  // Düşme oranları (açık tablo; Hazine'de gösterilir). q: [Sıradan, Nadir, Destansı]
  var DROP = { foe: { n: 'Canavar', q: [.82, .155, .025] }, kervan: { n: 'Altın Kervan', q: [0, .8, .2] }, boss: { n: 'Boss (3 eşya)', q: [.25, .5, .25] }, big: { n: 'Büyük Boss (5 eşya)', q: [0, .5, .5] } };
  function rollQ(R, q) { var x = R(); return x < q[2] ? 2 : x < q[2] + q[1] ? 1 : 0; }
  function rollDrops(R, w, foe, b, maxWave) {
    var list = unlocked(maxWave), out = [], boss = foe && foe.boss, kv = foe && foe.kervan;
    var big = foe && foe.big, n = big ? 5 : boss ? 3 : kv ? 1 : (R() < P.drop * (1 + b.loot) ? 1 : 0), tab = big ? DROP.big : boss ? DROP.boss : kv ? DROP.kervan : DROP.foe;
    for (var i = 0; i < n; i++) { var qi = rollQ(R, tab.q); out.push({ k: list[Math.floor(R() * list.length)].k, q: qi, p: QUAL[qi].p }); }
    return out;
  }

  /* ---------- savaş ---------- */
  function unit(side, base, extra, Rn) { var u = { side: side, alive: true, en: 0, sh: 0, bA: 0, bT: 0, tm: 0.3 + (Rn || Math.random)() * 0.5 }; /* Rn: savaşın tohumlu rastgelesi (aynı tohum = aynı savaş) */ for (var k in base) u[k] = base[k]; for (var e in extra) u[e] = extra[e]; u.max = u.hp; return u; }
  function newBattle(st, seed) {
    var R = rng(seed || (Date.now() & 0xffffffff)), b = bonus(st), us = [];
    st.team.forEach(function (k, i) {
      var h = HBY[k], s = heroStats(st, k, b);
      us.push(unit(0, s, { lv: st.heroes[k].lv, st: st.heroes[k].st, k: k, n: h.n, img: h.img, ro: h.ro, sk: h.sk, slot: i, front: ROLE[h.ro].front }, R));
    });
    waveFoes(st.wave, R).forEach(function (f, i) { us.push(unit(1, f, { slot: i, front: ROLE[f.ro].front || f.boss, sk: f.boss ? { n: 'Kükreme', t: 'aoe', v: 1.2 } : null }, R)); });
    return { R: R, u: us, t: 0, ev: [], done: 0, wave: st.wave, b: b, boss: isBoss(st.wave), big: isBig(st.wave), lim: isBig(st.wave) ? P.bigTime : isBoss(st.wave) ? P.bossTime : P.waveTime };
  }
  function alive(B, side) { return B.u.filter(function (x) { return x.alive && x.side === side; }); }
  function pickTarget(B, side) {
    var foes = alive(B, side), fr = foes.filter(function (x) { return x.front; });
    var pool = fr.length ? fr : foes; return pool[Math.floor(B.R() * pool.length)];
  }
  function hit(B, a, t, mul) {
    var atk = a.atk * (1 + (a.bT > 0 ? a.bA : 0)) * mul, crit = B.R() < (a.side === 0 ? .05 + B.b.crit : .05 + (B.ob ? B.ob.crit : 0));
    var d = atk * atk / (atk + t.def) * (crit ? 1.6 : 1) * (0.92 + B.R() * 0.16);
    if (t.sh > 0) { var ab = Math.min(t.sh, d); t.sh -= ab; d -= ab; }
    if (t.inf) { t.dmg = (t.dmg || 0) + d; t.hp = t.max - t.dmg % t.max; } else t.hp -= d; t.en = Math.min(100, t.en + 8);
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
      if (a.atk <= 0) continue;
      var eg = a.k ? 25 * (a.side === 0 ? 1 + B.b.energy : 1) : 12;
      if (a.sk && a.en >= 100) { cast(B, a); }
      else if (a.ro === 'kam' && a.k) {
        var low = alive(B, a.side).filter(function (x) { return x.hp < x.max * .8; }).sort(function (x, y) { return x.hp / x.max - y.hp / y.max; })[0];
        if (low) heal(B, a, low, a.atk * 1.7 * (a.side === 0 ? 1 + B.b.heal : 1)); else { var t0 = pickTarget(B, 1 - a.side); if (t0) hit(B, a, t0, 1); }
        a.en = Math.min(100, a.en + eg);
      } else {
        var t = pickTarget(B, 1 - a.side); if (!t) break;
        hit(B, a, t, 1); a.en = Math.min(100, a.en + eg);
      }
      if (!alive(B, 1).length) { B.done = 1; break; }
      if (!alive(B, 0).length) { B.done = 2; break; }
    }
    if (!B.done && B.t > B.lim) B.done = 2;   // süre doldu: yenilgi (boss 30 sn)
  }
  // Ölen düşman için ganimet (arayüz her 'die' olayında çağırır)
  function lootFor(st, B, foe) {
    var b = B.b, g = goldPerKill(B.wave, b) * (foe.big ? 30 : foe.boss ? 12 : foe.kervan ? 10 : 1), drops = rollDrops(B.R, B.wave, foe, b, st.maxWave), ups = [];
    st.akce = fin(st.akce + g, st.akce); st.kills++;
    drops.forEach(function (d) { var u = addItem(st, d.k, d.p); d.lv = st.items[d.k].lv; d.src = foe.big ? 'Büyük Boss' : foe.boss ? 'Boss' : foe.kervan ? 'Kervan' : foe.n; if (u) ups.push({ k: d.k, lv: d.lv }); });
    st.drops += drops.length; dAdd(st, 'kill', 1); dAdd(st, 'drop', drops.length); if (foe.boss) { st.bosses++; dAdd(st, 'boss', 1); }
    return { g: g, drops: drops, ups: ups };
  }
  // Dalga bitti: zaferde ilerle, yenilgide bir geri çekil
  function waveEnd(st, won) {
    var r = { tug: 0 };
    if (won) {
      if (st.wave >= st.maxWave) { if (isBig(st.wave)) r.tug = 6; else if (isBoss(st.wave)) r.tug = 3; else if (st.wave % 5 === 0) r.tug = 1; st.tug += r.tug; st.maxWave = st.wave + 1; }
      if (st.auto) st.wave++;
    } else { st.wave = Math.max(1, st.wave - 1); st.auto = false; }
    return r;
  }

  /* ---------- çevrim dışı: gerçek savaş motoruyla (en fazla 12 saat) ----------
     Akın: kazandıkça dalga ilerler; ilk yenilgide bir geri çekilip orada çiftlik yapar. Çiftlik: bulunduğu (güvenli) dalgada kalır.
     Dalgalar step() ile tek tek savaşılır, ganimet lootFor() ile verilir (günlük ve başarım sayaçları aynı yoldan artar).
     Çok uzun sürede ilk OFF_WAVES dalga gerçek savaşılır; kalan süre son çiftlik dalgalarının ölçülen hızıyla eklenir. Geçmiş öldürme hızı (kps) kullanılmaz. */
  var OFF_WAVES = 3000, OFF_DT = 0.05, OFF_GAP = 0.9;
  function offCap(st) { return 43200; }
  function offline(st, secs, seed, mode) {
    secs = Math.max(0, Math.min(offCap(st), +secs || 0)); if (secs < 5) return null;
    mode = mode || st.offMode || 'akin';
    var R = rng(seed || 7), auto0 = st.auto, T = 0, n = 0, win = [];
    var rep = { secs: secs, mode: mode, kills: 0, g: 0, items: {}, ups: 0, tug: 0, waves: 0, lost: 0, w0: st.wave, mx0: st.maxWave, bosses: 0, ext: 0 };
    if (mode === 'ciftlik') st.auto = false;
    while (T < secs && n < OFF_WAVES) {
      n++;
      var B = newBattle(st, Math.floor(R() * 4294967295) + 1), w = st.wave, k0 = rep.kills, g0 = rep.g, it0 = {}, guard = 0;
      Object.keys(rep.items).forEach(function (k) { it0[k] = rep.items[k]; });
      while (!B.done && guard++ < 20000) {
        step(B, OFF_DT);
        for (var i = 0; i < B.ev.length; i++) { var e = B.ev[i]; if (e.t === 'die' && e.b.side === 1) { var L = lootFor(st, B, e.b); rep.kills++; rep.g += L.g; if (e.b.boss) rep.bosses++; rep.ups += L.ups.length; L.drops.forEach(function (d) { rep.items[d.k] = (rep.items[d.k] || 0) + d.p; }); } }
        B.ev.length = 0;
      }
      var won = B.done === 1, dt = B.t + OFF_GAP; T += dt; rep.waves++;
      var r = waveEnd(st, won); rep.tug += r.tug; if (!won) rep.lost++;
      if (mode === 'ciftlik') st.auto = false;
      // çiftlik ölçümü: yalnız aynı dalgada kalınan kazanılmış dalgalar
      if (won && st.wave === w) { var di = {}; Object.keys(rep.items).forEach(function (k) { var v = rep.items[k] - (it0[k] || 0); if (v) di[k] = v; }); win.push({ w: w, t: dt, k: rep.kills - k0, g: rep.g - g0, it: di }); if (win.length > 20) win.shift(); }
      else if (won) win = [];
    }
    if (mode === 'ciftlik') st.auto = auto0 && false;
    // kalan süre: son çiftlik dalgalarının ölçülen hızıyla (aynı dalga, gerçek savaştan)
    if (T < secs && win.length) {
      var wt = 0, wk = 0, wg = 0, wi = {}; win.forEach(function (x) { wt += x.t; wk += x.k; wg += x.g; Object.keys(x.it).forEach(function (k) { wi[k] = (wi[k] || 0) + x.it[k]; }); });
      var f = (secs - T) / wt, kk = Math.floor(wk * f), gg = wg * f, nd = 0;
      st.akce = fin(st.akce + gg, st.akce); st.kills += kk; rep.kills += kk; rep.g += gg; dAdd(st, 'kill', kk);
      Object.keys(wi).forEach(function (k) { var p = Math.round(wi[k] * f); if (p > 0) { rep.items[k] = (rep.items[k] || 0) + p; rep.ups += addItem(st, k, p); nd += p; } });
      st.drops += Math.round(nd / 2); dAdd(st, 'drop', Math.round(nd / 2)); rep.ext = secs - T;
    }
    Object.keys(rep.items).forEach(function (k) { rep.items[k] = Math.round(rep.items[k]); });
    rep.w1 = st.wave; rep.mx1 = st.maxWave;
    return rep.kills > 0 || rep.waves > 0 ? rep : null;
  }

  /* ---------- Er Meydanı (eşzamansız arena) ----------
     AFK Arena'daki Arena of Heroes gibi: günde 5 hak (birikmez), puanla eşleşme, 14 günlük sezon, sıraya göre günlük ve sezon ödülü.
     Sunucu olmadığı için rakipler bilgisayarın kurduğu "gölge boylar"dır; gerçek oyuncu değildir ve öyle gösterilmez. */
  var TIERS = [{ n: 'Er', p: 0 }, { n: 'Alp', p: 1100 }, { n: 'Bey', p: 1250 }, { n: 'Tarhan', p: 1400 }, { n: 'Tudun', p: 1600 }, { n: 'Yabgu', p: 1850 }, { n: 'Kağan', p: 2150 }];
  var BOYS = ['Kayı', 'Bayındır', 'Kınık', 'Salur', 'Avşar', 'Kıpçak', 'Uygur', 'Karluk', 'Peçenek', 'Kuman', 'Türgiş', 'Basmıl', 'Bayat', 'Eymür', 'Yazır', 'Dodurga', 'Çepni', 'Karakeçili'];
  var AR_DAILY = 5, AR_SEASON = 14;
  function dayNo(t) { var d = new Date(t || Date.now()); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); }
  function tierOf(p) { var i = 0; TIERS.forEach(function (t, j) { if (p >= t.p) i = j; }); return i; }
  function arDaily(st, i) { return { tug: 1 + Math.floor(i / 2), akce: Math.floor(goldPerKill(st.maxWave) * 30 * (1 + i)) }; }
  function arSeasonPrize(i) { return { tug: 5 + 5 * i }; }
  function genOpps(st, seed) {
    var R = rng(seed), me = teamPower(st), b = bonus(st), ar = st.ar, out = [], used = {};
    [.85, 1, 1.15].forEach(function (f, j) {
      var target = me * f * (0.95 + R() * .1), keys = HEROES.map(function (h) { return h.k; }).sort(function () { return R() - .5; }).slice(0, 5);
      var sts = keys.map(function () { return Math.min(5, Math.floor(R() * (1 + st.maxWave / 40))); });
      function pw(L) { return keys.reduce(function (a, k, i) { return a + power(heroStats(st, k, b, { lv: L, st: sts[i] })); }, 0); }
      var lo = 1, hi = 4000; while (lo < hi) { var mid = (lo + hi) >> 1; if (pw(mid) < target) lo = mid + 1; else hi = mid; }
      var bn; do { bn = BOYS[Math.floor(R() * BOYS.length)]; } while (used[bn]); used[bn] = 1;
      var its = {}; unlocked(st.maxWave).forEach(function (it) { var x = st.items[it.k]; its[it.k] = Math.max(0, Math.round((x ? x.lv : 0) * f * (.75 + R() * .5))); });
      out.push({ items: its, n: bn + ' Gölgesi', pts: Math.max(0, Math.round(ar.pts + (j - 1) * 60 + (R() - .5) * 40)), heroes: keys.map(function (k, i) { return { k: k, lv: lo, st: sts[i] }; }), pow: Math.round(pw(lo)) });
    });
    return out;
  }
  // Gün ve sezon değişimini işler; sezon bittiyse ödülü döndürür
  function arenaTick(st, now) {
    var d = dayNo(now), sn = Math.floor(d / AR_SEASON), r = null;
    if (!st.ar || typeof st.ar !== 'object') st.ar = { pts: 1000, best: 1000, day: d, left: AR_DAILY, claimed: -1, season: sn, opp: null, w: 0, l: 0, seed: 1 };
    var ar = st.ar;
    if (ar.season !== sn) { var ti = tierOf(ar.pts); r = { tier: ti, prize: arSeasonPrize(ti) }; st.tug += r.prize.tug; ar.pts = Math.round(1000 + (ar.pts - 1000) / 2); ar.season = sn; ar.opp = null; }
    if (ar.day !== d) { ar.day = d; ar.left = AR_DAILY; }
    if (!ar.opp) ar.opp = genOpps(st, (ar.seed = (ar.seed || 1) + 1) * 7919 + d);
    return r;
  }
  function arenaClaim(st, now) {
    arenaTick(st, now); var ar = st.ar, d = dayNo(now); if (ar.claimed === d) return null;
    var rw = arDaily(st, tierOf(ar.pts)); ar.claimed = d; st.tug += rw.tug; st.akce += rw.akce; return rw;
  }
  function arenaRefresh(st) { arenaTick(st); st.ar.opp = genOpps(st, (st.ar.seed = (st.ar.seed || 1) + 1) * 7919 + st.ar.day); return st.ar.opp; }
  function arenaBattle(st, idx, seed) {
    arenaTick(st); var ar = st.ar, o = ar.opp && ar.opp[idx]; if (!o || ar.left <= 0) return null;
    ar.left--;
    var R = rng(seed || (Date.now() & 0xffffffff)), b = bonus(st), us = [];
    st.team.forEach(function (k, i) { var h = HBY[k]; us.push(unit(0, heroStats(st, k, b), { lv: st.heroes[k].lv, st: st.heroes[k].st, k: k, n: h.n, img: h.img, ro: h.ro, sk: h.sk, slot: i, front: ROLE[h.ro].front }, R)); });
    o.heroes.forEach(function (x, i) { var h = HBY[x.k]; us.push(unit(1, heroStats(st, x.k, b, x), { lv: x.lv, st: x.st, k: x.k, n: h.n, img: h.img, ro: h.ro, sk: h.sk, slot: i, front: ROLE[h.ro].front }, R)); });
    return { R: R, u: us, t: 0, ev: [], done: 0, wave: st.wave, b: b, ob: b, arena: idx, opp: o, lim: 45, mode: 'arena' };
  }
  function arenaEnd(st, B) {
    var ar = st.ar, o = B.opp, won = B.done === 1, E = 1 / (1 + Math.pow(10, (o.pts - ar.pts) / 400));
    var dl = Math.round(40 * ((won ? 1 : 0) - E)); if (won) dl = Math.max(4, dl);
    ar.pts = Math.max(0, ar.pts + dl); ar.best = Math.max(ar.best || 0, ar.pts); if (won) ar.w++; else ar.l++; dAdd(st, 'ar', 1);
    ar.opp = genOpps(st, (ar.seed = (ar.seed || 1) + 1) * 7919 + ar.day);
    return { won: won, dl: dl, pts: ar.pts, tier: tierOf(ar.pts) };
  }

  /* ---------- Yeniden Doğuş (prestij) ----------
     Clicker Heroes'taki yükselme gibi: dalga ve kahraman seviyeleri sıfırlanır, kalıcı Kut kazanılır.
     Her Kut tüm güce ve akçeye +%5. Eşyalar, yıldızlar, kartlar, tuğ ve rekor kalır. Dalga 60'tan sonra açılır. */
  // w = gerçekten TAMAMLANAN en yüksek dalga (rekor = maxWave − 1; maxWave sıradaki açık dalgadır). İlk doğuş Dalga 60 bitince açılır.
  function kutFor(w) { return w < 60 ? 0 : Math.floor(Math.pow((w - 40) / 10, P.kutE)); }
  function kutGain(st) { return Math.max(0, kutFor((st.maxWave || 1) - 1) - (st.kut || 0)); } // toplam kazanılmışa göre: rekor ilerlemeden tekrar doğuş Kut vermez
  function rebirth(st) {
    var g = kutGain(st); if (g <= 0) return 0;
    st.kut = (st.kut || 0) + g; st.rebirths = (st.rebirths || 0) + 1; st.wave = 1; st.akce = 30; st.auto = true;
    Object.keys(st.heroes).forEach(function (k) { st.heroes[k].lv = 1; });
    if (st.ar) st.ar.opp = null;
    return g;
  }

  /* ---------- Görevler: rehber zinciri (sırayla, oyunu öğretir) ve günlük görevler ---------- */
  function totItems(st) { return Object.keys(st.items).reduce(function (a, k) { return a + st.items[k].lv; }, 0); }
  function minTeamLv(st) { return Math.min.apply(null, st.team.map(function (k) { return st.heroes[k].lv; })); }
  function maxHeroLv(st) { return Math.max.apply(null, Object.keys(st.heroes).map(function (k) { return st.heroes[k].lv; })); }
  function anyStar(st) { return Object.keys(st.heroes).some(function (k) { return st.heroes[k].st > 0; }) ? 1 : 0; }
  function bestSet(st) { return Math.max.apply(null, SETS.map(function (S) { return setLv(st, S); })); }
  function rec(st) { return st.maxWave - 1; }
  // go: hangi sekmeye götürür · rw: ödül (a = o anki dalganın bir canavar akçesinin katı)
  var QUESTS = [
    { n: 'Kurultayda 10 çağrı yap', h: 'Kurultay sekmesi: 10 çağrı. Yeni kahramanlar gelir.', go: 'kur', need: 10, v: function (s) { return s.pulls; }, rw: { tug: 2 } },
    { n: 'Takımını 5 kahramana çıkar', h: 'Kahramanlar sekmesi: kahramana dokun, Takıma al.', go: 'kah', need: 5, v: function (s) { return s.team.length; }, rw: { a: 40 } },
    { n: 'Bir kahramanı Sv 5 yap', h: 'Akın ekranının altındaki kahraman kartına dokun ya da basılı tut.', go: 'akin', need: 5, v: maxHeroLv, rw: { a: 40 } },
    { n: 'Dalga 5’e ulaş', h: 'Kahramanların kendiliğinden savaşır. İlerle açık kalsın.', go: 'akin', need: 5, v: rec, rw: { tug: 1 } },
    { n: 'Bir eşyayı Sv 1 yap', h: 'Canavarlar eşya düşürür. Aynı eşya biriktikçe seviye atlar. Hazine’ye bak.', go: 'haz', need: 1, v: totItems, rw: { a: 60 } },
    { n: 'İlk boss’u yen (Dalga 10)', h: 'Her 10. dalga boss. 30 saniyede yenmelisin.', go: 'akin', need: 10, v: rec, rw: { tug: 3 } },
    { n: 'Takımdaki herkes Sv 10', h: 'Akçeni en zayıf kahramana harca.', go: 'akin', need: 10, v: minTeamLv, rw: { a: 80 } },
    { n: 'Bir kahramana yıldız ver', h: 'Aynı kahraman tekrar gelince kart olur. Kahramanlar sekmesi: Yıldız.', go: 'kah', need: 1, v: anyStar, rw: { tug: 2 } },
    { n: 'Er Meydanı’nda 1 savaş', h: 'Meydan sekmesi: bir gölge boya meydan oku.', go: 'mey', need: 1, v: function (s) { return s.ar ? s.ar.w + s.ar.l : 0; }, rw: { tug: 1 } },
    { n: 'Dalga 20’ye ulaş', h: 'Takılırsan kahramanlarını güçlendir.', go: 'akin', need: 20, v: rec, rw: { tug: 3 } },
    { n: 'Eşyaların toplam Sv 20', h: 'Hazine’de her eşyanın seviyesi toplanır.', go: 'haz', need: 20, v: totItems, rw: { a: 120 } },
    { n: 'Bir eşya takımını tamamla', h: 'Hazine > Takımlar: takımdaki her eşya Sv 5 olunca takım bonusu açılır.', go: 'haz', need: 1, v: bestSet, rw: { tug: 3 } },
    { n: 'Bir kahramanı Sv 25 yap', h: 'Her 25 seviyede güç ×1,3 (Kut eşiği).', go: 'akin', need: 25, v: maxHeroLv, rw: { a: 150 } },
    { n: 'Dalga 40’a ulaş', h: 'Altın Kervan görürsen kaçırma: 10 kat akçe.', go: 'akin', need: 40, v: rec, rw: { tug: 4 } },
    { n: 'Dalga 60’a ulaş', h: 'Dalga 60’tan sonra Yeniden Doğuş açılır.', go: 'akin', need: 60, v: rec, rw: { tug: 5 } },
    { n: 'İlk Yeniden Doğuş', h: 'Kurultay > Yeniden Doğuş: kalıcı Kut kazan.', go: 'kur', need: 1, v: function (s) { return s.rebirths || 0; }, rw: { tug: 5 } }
  ];
  function quest(st) {
    var i = st.qi || 0, q = QUESTS[i];
    if (!q) { var w = 70 + (i - QUESTS.length) * 10; q = { n: 'Rekor: Dalga ' + w, h: 'Sonsuz yol: her 10 dalgada yeni görev.', go: 'akin', need: w, v: rec, rw: { tug: 3 } }; }
    var v = Math.min(q.need, q.v(st)); return { i: i, n: q.n, h: q.h, go: q.go, need: q.need, v: v, done: v >= q.need, rw: q.rw };
  }
  function rwVal(st, rw) { return { tug: rw.tug || 0, akce: rw.a ? Math.floor(goldPerKill(Math.max(1, st.maxWave - 1)) * rw.a) : 0 }; }
  function questClaim(st) { var q = quest(st); if (!q.done) return null; var r = rwVal(st, q.rw); st.tug += r.tug; st.akce += r.akce; st.qi = (st.qi || 0) + 1; return r; }
  var DAILY = [
    { k: 'kill', n: 'Canavar kes', need: 300, rw: { tug: 1 } },
    { k: 'drop', n: 'Eşya topla', need: 40, rw: { a: 60 } },
    { k: 'lv', n: 'Kahramana seviye kazandır', need: 20, rw: { tug: 1 } },
    { k: 'boss', n: 'Boss yen', need: 2, rw: { tug: 1 } },
    { k: 'ar', n: 'Er Meydanı savaşı', need: 3, rw: { tug: 1 } },
    { k: 'zd', n: 'Zindan geç', need: 3, rw: { a: 80 } },
    { k: 'kule', n: 'Kulede kat çık', need: 1, rw: { tug: 1 } },
    { k: 'eb', n: 'Dünya Boss’una saldır', need: 1, rw: { a: 80 } }
  ];
  var DAILY_ALL = { tug: 3 };
  function dCheck(st, now) { var d = dayNo(now); if (!st.dg || st.dg.day !== d) st.dg = { day: d, c: {}, got: {} }; return st.dg; }
  function dAdd(st, k, n) { if (!n) return; var g = dCheck(st); g.c[k] = (g.c[k] || 0) + n; }
  function dailies(st, now) { var g = dCheck(st, now); return DAILY.map(function (q) { var v = Math.min(q.need, g.c[q.k] || 0); return { k: q.k, n: q.n, need: q.need, v: v, done: v >= q.need, got: !!g.got[q.k], rw: q.rw }; }); }
  function dailyClaim(st, k, now) {
    var g = dCheck(st, now), L = dailies(st, now), r;
    if (k === 'all') { if (g.got.all || !L.every(function (x) { return x.got; })) return null; g.got.all = 1; r = rwVal(st, DAILY_ALL); }
    else { var q = L.filter(function (x) { return x.k === k; })[0]; if (!q || !q.done || q.got) return null; g.got[k] = 1; r = rwVal(st, q.rw); }
    st.tug += r.tug; st.akce += r.akce; return r;
  }

  /* ---------- hız: elle 1-3×, rekor 10'dan sonra 5×; otomatik mod güç oranına göre ---------- */
  function speedCap(st) { return st.maxWave >= 10 ? P.maxSpeed : 3; }
  function foePower(B) { return B.u.filter(function (u) { return u.side === 1 && u.atk > 0; }).reduce(function (a, u) { return a + power(u); }, 0); }
  function heroPower(B) { return B.u.filter(function (u) { return u.side === 0; }).reduce(function (a, u) { return a + power(u); }, 0); }
  // Savaş karşılaştırması: tam güç (başlangıç) ve şimdiki güç (canlı, can oranıyla). pct: bizim üstünlüğümüz yüzde
  function upow(u, live) { if (u.atk <= 0) return 0; if (u.max > 1e100) return power({ hp: u.base || 0, atk: u.atk, def: u.def }); var p = power({ hp: u.max, atk: u.atk, def: u.def }); return live ? (u.alive ? p * (.35 + .65 * u.hp / u.max) : 0) : p; }
  function vs(B, live) {
    var a = 0, e = 0; B.u.forEach(function (u) { if (u.side) e += upow(u, live); else a += upow(u, live); });
    return { me: a, foe: e, pct: e > 0 ? Math.round((a / e - 1) * 100) : 999 };
  }
  function autoSpeed(st, B) {
    var v = vs(B, true), r = v.foe > 0 ? v.me / v.foe : 9, sp = r < 1.15 ? 1 : r < 1.6 ? 2 : r < 2.5 ? 3 : r < 4 ? 4 : 5;
    return Math.min(sp, speedCap(st));
  }

  /* ---------- meydan okumaları: ortak savaş kurucu ---------- */
  function challengeBattle(st, foes, lim, extra) {
    var R = rng((extra && extra.seed) || (Date.now() & 0xffffffff)), b = bonus(st), us = [];
    st.team.forEach(function (k, i) { var h = HBY[k]; us.push(unit(0, heroStats(st, k, b), { lv: st.heroes[k].lv, st: st.heroes[k].st, k: k, n: h.n, img: h.img, ro: h.ro, sk: h.sk, slot: i, front: ROLE[h.ro].front }, R)); });
    foes.forEach(function (f, i) { us.push(unit(1, f, { slot: i, front: ROLE[f.ro].front || f.boss, sk: f.boss ? { n: 'Kükreme', t: 'aoe', v: 1.2 } : null }, R)); });
    var B = { R: R, u: us, t: 0, ev: [], done: 0, wave: st.wave, b: b, lim: lim };
    for (var k in extra) B[k] = extra[k];
    return B;
  }
  function rndItems(st, R, n, q, only) {
    var list = only ? only.filter(function (k) { return IBY[k]; }) : unlocked(st.maxWave).map(function (x) { return x.k; }), out = {}, ups = 0;
    for (var i = 0; i < n; i++) { var k = list[Math.floor(R() * list.length)], qi = rollQ(R, q); out[k] = (out[k] || 0) + QUAL[qi].p; }
    Object.keys(out).forEach(function (k) { ups += addItem(st, k, out[k]); });
    st.drops += n; dAdd(st, 'drop', n);
    return { items: out, ups: ups };
  }

  /* ---------- Demir Dağ Kulesi: sonsuz kat, her kat bir kez ödül (AFK Arena'daki King's Tower gibi) ---------- */
  function kuleWave(f) { return Math.round(4 + f * 2.6); }
  function kuleBattle(st) {
    st.kule = st.kule || { f: 1 }; var f = st.kule.f, w = kuleWave(f), R = rng(f * 977 + 13);
    return challengeBattle(st, waveFoes(w, R, f % 5 === 0 ? true : false), 45, { mode: 'kule', floor: f, wave: w });
  }
  function kulePrize(st, f) { var w = kuleWave(f); return { akce: Math.floor(goldPerKill(w) * 25), tug: f % 5 === 0 ? 2 : 0, epic: f % 10 === 0 ? 2 : 0 }; }
  function kuleEnd(st, B) {
    if (B.done !== 1) return { won: false, floor: B.floor };
    var p = kulePrize(st, B.floor), R = rng(B.floor * 31); st.akce += p.akce; st.tug += p.tug;
    var it = p.epic ? rndItems(st, R, p.epic, [0, 0, 1]) : null;
    st.kule.f = B.floor + 1; dAdd(st, 'kule', 1);
    return { won: true, floor: B.floor, prize: p, items: it && it.items };
  }

  /* ---------- Zindanlar (çiftlik): günde 3 anahtar her biri, birikmez; yalnız kazanınca harcanır ---------- */
  var ZINDAN = [
    { k: 'altin', n: 'Altın Mağarası', d: 'Bol akçe', img: 'kafile' },
    { k: 'esya', n: 'Demirci Ocağı', d: 'Seçtiğin takımdan 12 eşya', img: 'npc_demirci' },
    { k: 'kart', n: 'Kurt Yaylası', d: 'Kahraman kartı (yıldız için)', img: 'canavar_01' }
  ];
  var ZD_KEYS = 3;
  function zdState(st, now) { var d = dayNo(now); if (!st.zd || st.zd.day !== d) st.zd = { day: d, used: {} }; return st.zd; }
  function zdLeft(st, k) { return ZD_KEYS - (zdState(st).used[k] || 0); }
  function zdWave(st) { return Math.max(3, st.maxWave - 4); }
  function zdBattle(st, k, set) {
    if (zdLeft(st, k) <= 0) return null; var w = zdWave(st), R = rng(Date.now() & 0xffff);
    return challengeBattle(st, waveFoes(w, R, true), 40, { mode: 'zd', zk: k, set: set, wave: w });
  }
  function zdEnd(st, B) {
    if (B.done !== 1) return { won: false, zk: B.zk };
    var z = zdState(st); z.used[B.zk] = (z.used[B.zk] || 0) + 1; dAdd(st, 'zd', 1);
    var R = rng(Date.now() & 0xffff), r = { won: true, zk: B.zk };
    if (B.zk === 'altin') { r.akce = Math.floor(goldPerKill(B.wave, bonus(st)) * 150); st.akce += r.akce; }
    else if (B.zk === 'esya') { var S = SETS.filter(function (x) { return x.k === B.set; })[0] || SETS[0]; var it = rndItems(st, R, 12, [.6, .3, .1], S.it.filter(function (k) { return st.maxWave >= IBY[k].u; }).length ? S.it.filter(function (k) { return st.maxWave >= IBY[k].u; }) : null); r.items = it.items; r.ups = it.ups; }
    else { var own = Object.keys(st.heroes), team = st.team, got = {}; for (var i = 0; i < 3; i++) { var k = R() < .6 ? team[Math.floor(R() * team.length)] : own[Math.floor(R() * own.length)]; st.heroes[k].kart++; got[k] = (got[k] || 0) + 1; } r.cards = got; }
    return r;
  }

  /* ---------- Dünya Boss'u: haftalık etkinlik. Günde 3 saldırı (birikmez), 30 sn; toplam hasar kademeleri ödül verir ---------- */
  var EBOSS = [{ n: 'Erlik Han', img: 'canavar_12', ro: 'ak' }, { n: 'Evren Ejderi', img: 'canavar_09', ro: 'ak' }, { n: 'Tepegöz', img: 'canavar_07', ro: 'on' }, { n: 'Buz Devi', img: 'canavar_06', ro: 'on' }];
  var EB_TIERS = [1, 3, 8, 20, 50, 120, 300, 800], EB_DAILY = 3;
  function ebState(st, now) {
    var d = dayNo(now), wk = Math.floor(d / 7);
    if (!st.eb || st.eb.wk !== wk) { var w = Math.max(10, st.maxWave); st.eb = { wk: wk, base: mkFoe(FOES[0], w, { hp: 7, atk: 1 }, true).hp, tot: 0, best: 0, got: 0, day: d, left: EB_DAILY }; }
    if (st.eb.day !== d) { st.eb.day = d; st.eb.left = EB_DAILY; }
    return st.eb;
  }
  function ebBoss(now) { return EBOSS[Math.floor(dayNo(now) / 7) % EBOSS.length]; }
  function ebPrize(i) { return { tug: 2 + i, epic: 1 + Math.floor(i / 2) }; }
  function ebBattle(st) {
    var e = ebState(st); if (e.left <= 0) return null; e.left--;
    var bf = ebBoss(), f = mkFoe(bf, Math.max(10, st.maxWave), { hp: 1, atk: 1.4 }, true);
    f.base = f.hp; f.inf = true; f.n = bf.n;
    var R = rng(Date.now() & 0xffff), mins = waveFoes(Math.max(3, st.maxWave - 5), R, false).slice(0, 2);
    var B = challengeBattle(st, [f].concat(mins), 30, { mode: 'eb' }); B.eboss = B.u.filter(function (u) { return u.side === 1 && u.boss; })[0];
    return B;
  }
  function ebDamage(B) { var u = B.eboss; return u ? u.dmg || 0 : 0; }
  function ebEnd(st, B) {
    var e = ebState(st), dmg = ebDamage(B); e.tot += dmg; e.best = Math.max(e.best, dmg); dAdd(st, 'eb', 1);
    var R = rng(Date.now() & 0xffff), got = [];
    while (e.got < EB_TIERS.length && e.tot >= e.base * EB_TIERS[e.got]) { var p = ebPrize(e.got); st.tug += p.tug; rndItems(st, R, p.epic, [0, 0, 1]); got.push(p); e.got++; }
    return { dmg: dmg, tot: e.tot, got: got };
  }

  /* ---------- Başarımlar: sınırsız kademeler ---------- */
  var ACH = [
    { k: 'kills', n: 'Canavar Avcısı', v: function (s) { return s.kills; }, t: function (i) { return 100 * Math.pow(5, i); } },
    { k: 'drops', n: 'Ganimetçi', v: function (s) { return s.drops; }, t: function (i) { return 50 * Math.pow(4, i); } },
    { k: 'wave', n: 'Yol Açan', v: function (s) { return s.maxWave - 1; }, t: function (i) { return i < 3 ? [10, 25, 50][i] : 50 + (i - 2) * 50; } },
    { k: 'lv', n: 'Usta Eğitmen', v: function (s) { return s.lvups; }, t: function (i) { return 50 * Math.pow(4, i); } },
    { k: 'boss', n: 'Boss Yıkan', v: function (s) { return s.bosses; }, t: function (i) { return 3 * Math.pow(3, i); } },
    { k: 'items', n: 'Hazinedar', v: totItems, t: function (i) { return 10 * Math.pow(3, i); } },
    { k: 'arena', n: 'Er Meydanı Yiğidi', v: function (s) { return s.ar ? s.ar.w : 0; }, t: function (i) { return 3 * Math.pow(3, i); } },
    { k: 'kule', n: 'Kule Fatihi', v: function (s) { return s.kule ? s.kule.f - 1 : 0; }, t: function (i) { return 5 + i * 10; } },
    { k: 'pulls', n: 'Kurultay Başı', v: function (s) { return s.pulls; }, t: function (i) { return 10 * Math.pow(3, i); } },
    { k: 'reb', n: 'Yeniden Doğan', v: function (s) { return s.rebirths || 0; }, t: function (i) { return [1, 3, 6, 10][i] || 10 + (i - 3) * 5; } }
  ];
  function achList(st) { st.ach = st.ach || {}; return ACH.map(function (a) { var i = st.ach[a.k] || 0, need = a.t(i), v = a.v(st); return { k: a.k, n: a.n, i: i, need: need, v: Math.min(v, need), done: v >= need, rw: { tug: 1 + Math.min(i, 5) } }; }); }
  function achClaim(st, k) { var a = achList(st).filter(function (x) { return x.k === k; })[0]; if (!a || !a.done) return null; st.ach[k] = a.i + 1; st.tug += a.rw.tug; return a.rw; }

  /* ---------- kahraman işlemleri ---------- */
  function levelUp(st, k) { var o = st.heroes[k]; if (!o) return false; var c = lvCost(o.lv); if (!isFinite(c) || st.akce < c) return false; st.akce -= c; o.lv++; st.lvups++; dAdd(st, 'lv', 1); return true; }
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
      st.pity++; st.pulls++;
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
  KY.newBattle = newBattle; KY.step = step; KY.lootFor = lootFor; KY.waveEnd = waveEnd; KY.offline = offline; KY.offCap = offCap; KY.sane = sane; KY.better = better; KY.progressKey = progressKey; KY.OFF_WAVES = OFF_WAVES; KY.alive = alive;
  KY.levelUp = levelUp; KY.speedCap = speedCap; KY.autoSpeed = autoSpeed; KY.kuleBattle = kuleBattle; KY.kuleEnd = kuleEnd; KY.kulePrize = kulePrize; KY.kuleWave = kuleWave; KY.ZINDAN = ZINDAN; KY.ZD_KEYS = ZD_KEYS; KY.zdLeft = zdLeft; KY.zdWave = zdWave; KY.zdBattle = zdBattle; KY.zdEnd = zdEnd; KY.EBOSS = EBOSS; KY.EB_TIERS = EB_TIERS; KY.EB_DAILY = EB_DAILY; KY.ebState = ebState; KY.ebBoss = ebBoss; KY.ebPrize = ebPrize; KY.ebBattle = ebBattle; KY.ebDamage = ebDamage; KY.ebEnd = ebEnd; KY.ACH = ACH; KY.achList = achList; KY.achClaim = achClaim; KY.mkFoe = mkFoe; KY.vs = vs; KY.isBig = isBig; KY.heroPower = heroPower; KY.foePower = foePower; KY.SETS = SETS; KY.setLv = setLv; KY.setMin = setMin; KY.QUESTS = QUESTS; KY.quest = quest; KY.questClaim = questClaim; KY.rwVal = rwVal; KY.DAILY = DAILY; KY.DAILY_ALL = DAILY_ALL; KY.dailies = dailies; KY.dailyClaim = dailyClaim; KY.DROP = DROP; KY.mileMul = mileMul; KY.TIERS = TIERS; KY.tierOf = tierOf; KY.AR_DAILY = AR_DAILY; KY.AR_SEASON = AR_SEASON; KY.dayNo = dayNo; KY.arDaily = arDaily; KY.arSeasonPrize = arSeasonPrize;
  KY.arenaTick = arenaTick; KY.arenaClaim = arenaClaim; KY.arenaRefresh = arenaRefresh; KY.arenaBattle = arenaBattle; KY.arenaEnd = arenaEnd; KY.kutFor = kutFor; KY.kutGain = kutGain; KY.rebirth = rebirth; KY.canStar = canStar; KY.starUp = starUp; KY.toggleTeam = toggleTeam; KY.summon = summon; KY.rng = rng;
  G.KY = KY;
  if (typeof module !== 'undefined' && module.exports) module.exports = KY;
})(typeof window !== 'undefined' ? window : globalThis);
