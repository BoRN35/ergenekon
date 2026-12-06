/* Kurt Yolu: çekirdek oyun mantığı (arayüzsüz, test edilebilir). Claude, 3 Aralık 2026.
   Kahramanlar durmadan canavar keser. Leşten akçe ve eşya düşer, aynı eşya biriktikçe seviye atlar (sınırsız).
   Kayıt: localStorage 'kurtyolu_v1'. Bilinmeyen alanlar korunur. */
(function (G) {
  'use strict';
  var KY = {};
  // denge katsayıları (testte ve simülasyonda değiştirilebilir)
  var P = KY.P = { hLv: 1.08, cost0: 12, cost: 1.13, gold0: 1.75, gold: 1.07, foe: 1.08, fhp: 80, fatk: 14, drop: .1, maxSpeed: 3, dRate: .05, sRate: .1, nRate: .25, pity: 50, kartRate: .5, mile: 1.3, bossTime: 30, bigTime: 45, waveTime: 60, kervan: .03, kutV: .03, kutE: 1.4 };

  /* ---------- kahramanlar ---------- */
  // r: d = destansı, y = yiğit · ro: on = öncü, ak = akıncı, ok = okçu, kam = kam (şifacı)
  // r: y Yiğit · n Nadir · s Seçkin · d Destansı (3.12). u: yurt haritası. s: 5 beceri adı (1 ana beceri, 2 vuruş, 3 yetenek, 4 tetik, 5 bekleme becerisi). hue: aynı portreyi paylaşanlar için renk tonu
  var HEROES = [
    { k: 'mete', n: 'Mete Han', r: 'd', ro: 'ok', img: 'kahraman_mete', sk: { n: 'Kırk Ok', t: 'aoe', v: 1.7 }, d: 'Hun Tanrıkut’u. Kırk ok yağdırır.', u: 'Hun Bozkırı', s: ['Kırk Ok', 'Hun Yayı', 'Tanrıkut Gözü', 'Islıklı Ok', 'Ok Bulutu'] },
    { k: 'tomris', n: 'Tomris Hatun', r: 'd', ro: 'ak', img: 'kahraman_tomris', sk: { n: 'Kanlı Yemin', t: 'big', v: 4.2 }, d: 'Massaget kraliçesi. En zayıf düşmanı bitirir.', u: 'Massaget Çölü', s: ['Kanlı Yemin', 'Massaget Kılıcı', 'Kraliçe Öfkesi', 'İntikam Darbesi', 'Bozkır Hükmü'] },
    { k: 'alparslan', n: 'Alparslan', r: 'd', ro: 'on', img: 'kahraman_alparslan', sk: { n: 'Malazgirt Kalkanı', t: 'shield', v: 2.6 }, d: 'Anadolu’nun kapısını açan. Tüm takıma kalkan verir.', u: 'Malazgirt Ovası', s: ['Malazgirt Kalkanı', 'Selçuklu Topuzu', 'Sultan İradesi', 'Yay Duvarı', 'Anadolu Kapısı'] },
    { k: 'fatih', n: 'Fatih Sultan Mehmet', r: 'd', ro: 'ok', img: 'kahraman_fatih', sk: { n: 'Şahi Top', t: 'aoe', v: 2.3 }, d: 'Çağ açan. Şahi top tüm düşmanları sarsar.', u: 'Rumeli Kıyısı', s: ['Şahi Top', 'Yeniçeri Atışı', 'Fetih Aklı', 'Gemiler Karadan', 'Kuşatma Ateşi'] },
    { k: 'karafatma', n: 'Kara Fatma', r: 'd', ro: 'ak', img: 'kahraman_karafatma', sk: { n: 'Milis Hücumu', t: 'big', v: 3.6 }, d: 'Kuva-yi Milliye’nin yiğit kadını.', u: 'Sakarya Cephesi', s: ['Milis Hücumu', 'Süngü Darbesi', 'Kuva-yi Milliye Ruhu', 'Hat Yarma', 'Yurt Savunması'] },
    { k: 'timur', n: 'Timur', r: 'd', ro: 'ak', img: 'kahraman_timur', sk: { n: 'Demir Yürüyüş', t: 'buff', v: 0.35 }, d: 'Demir irade. Takımın saldırısını artırır.', u: 'Semerkant Yolu', s: ['Demir Yürüyüş', 'Timur Kılıcı', 'Demir İrade', 'Ankara Yarması', 'Semerkant Seferi'] },
    { k: 'cengiz', n: 'Cengiz Han', r: 'd', ro: 'ak', img: 'kahraman_cengiz', sk: { n: 'Bozkır Fırtınası', t: 'aoe', v: 1.9 }, d: 'Bozkırı birleştiren. Atlı fırtınası.', u: 'Onon Irmağı', s: ['Bozkır Fırtınası', 'Bozkır Kılıcı', 'Büyük Yasa', 'Kanat Kuşatması', 'Tümen Hücumu'] },
    { k: 'oguz', n: 'Oğuz Han', r: 'd', ro: 'on', img: 'kahraman_oguz', sk: { n: 'Gök Börü Çağrısı', t: 'shield', v: 2.2 }, d: 'Gök Börü yol gösterir. Takımı korur.', u: 'Oğuz Yurdu', s: ['Gök Börü Çağrısı', 'Oğuz Kalkanı', 'Han Soyu', 'Yay ile Ok', 'Yirmi Dört Boy'] },
    { k: 'kubilay', n: 'Kubilay Han', r: 's', ro: 'kam', img: 'kahraman_kubilay', sk: { n: 'Han Bereketi', t: 'heal', v: 2.4 }, d: 'Bilge han. Tüm takımı iyileştirir.', u: 'Hanbalık', s: ['Han Bereketi', 'Saray Asası', 'Hanbalık Huzuru', 'Elçi Duası', 'Bereket Şöleni'] },
    { k: 'bilge', n: 'Bilge Kağan', r: 's', ro: 'on', img: 'alp', sk: { n: 'Ötüken Duruşu', t: 'shield', v: 2.3 }, d: 'Göktürk kağanı. Budununu korur.', u: 'Ötüken', s: ['Ötüken Duruşu', 'Kağan Kılıcı', 'Bilge Söz', 'Orhun Kalkanı', 'Türk Budunu'] },
    { k: 'tonyukuk', n: 'Tonyukuk', r: 's', ro: 'kam', img: 'npc_kam', hue: 200, sk: { n: 'Yazıt Bilgeliği', t: 'heal', v: 2.2 }, d: 'Göktürklerin bilge veziri.', u: 'Orhun Vadisi', s: ['Yazıt Bilgeliği', 'Danışman Asası', 'Uzak Görüş', 'Bilge Öğüt', 'Tonyukuk Yazıtı'] },
    { k: 'kursad', n: 'Kürşad', r: 's', ro: 'ak', img: 'npc_atli', hue: 320, sk: { n: 'Kırk Yiğit', t: 'big', v: 3.4 }, d: 'Kırk yiğitle saraya baskın yapan Göktürk alpı.', u: 'Çin Seddi', s: ['Kırk Yiğit', 'Göktürk Kılıcı', 'Kürşad Ruhu', 'Gece Baskını', 'Ötüken Andı'] },
    { k: 'attila', n: 'Attila', r: 's', ro: 'ak', img: 'npc_alper', hue: 30, sk: { n: 'Tanrının Kırbacı', t: 'aoe', v: 1.6 }, d: 'Avrupa’yı titreten Hun hükümdarı.', u: 'Tuna Boyu', s: ['Tanrının Kırbacı', 'Hun Kılıcı', 'Avrupa Korkusu', 'Atlı Yarma', 'Katalaun Ovası'] },
    { k: 'kultigin', n: 'Kültigin', r: 'n', ro: 'on', img: 'npc_alper', sk: { n: 'Orhun Duruşu', t: 'shield', v: 2.0 }, d: 'Göktürk komutanı. Önde durur, darbeyi karşılar.', u: 'Orhun Kıyısı', s: ['Orhun Duruşu', 'Göktürk Topuzu', 'Kardeş Andı', 'Kalkan Darbesi', 'Ak At Hamlesi'] },
    { k: 'koroglu', n: 'Köroğlu', r: 'n', ro: 'ak', img: 'npc_atli', sk: { n: 'Kırat Hamlesi', t: 'big', v: 3.0 }, d: 'Kıratın sahibi, Çamlıbel’in yiğidi.', u: 'Çamlıbel', s: ['Kırat Hamlesi', 'Misri Kılıç', 'Çamlıbel Ruhu', 'Kırat Çevikliği', 'Köroğlu Naarası'] },
    { k: 'nene', n: 'Nene Hatun', r: 'n', ro: 'ok', img: 'npc_koylu_kadin', sk: { n: 'Aziziye Ateşi', t: 'aoe', v: 1.4 }, d: 'Aziziye tabyasını savunan Erzurum kahramanı.', u: 'Aziziye Tabyası', s: ['Aziziye Ateşi', 'Erzurum Tüfeği', 'Nene Yüreği', 'Tabya Savunması', 'Halk Seferberliği'] },
    { k: 'ertugrul', n: 'Ertuğrul Gazi', r: 'n', ro: 'on', img: 'npc_demirci', hue: 40, sk: { n: 'Söğüt Kalkanı', t: 'shield', v: 2.1 }, d: 'Kayı boyunun uç beyi.', u: 'Söğüt', s: ['Söğüt Kalkanı', 'Kayı Kılıcı', 'Uç Beyi', 'Obayı Koru', 'Kayı Sancağı'] },
    { k: 'cagri', n: 'Çağrı Bey', r: 'n', ro: 'ok', img: 'npc_okcu', hue: 280, sk: { n: 'Dandanakan Oku', t: 'big', v: 3.0 }, d: 'Selçuklu’nun keşif ustası okçu beyi.', u: 'Horasan', s: ['Dandanakan Oku', 'Selçuklu Yayı', 'Horasan Keşfi', 'Atlı Okçu', 'Akın Yağmuru'] },
    { k: 'kilicarslan', n: 'Kılıç Arslan', r: 'n', ro: 'ak', img: 'alp', hue: 150, sk: { n: 'Miryokefalon', t: 'aoe', v: 1.5 }, d: 'Haçlıları durduran Anadolu Selçuklu sultanı.', u: 'Konya Ovası', s: ['Miryokefalon', 'Anadolu Kılıcı', 'Sultan Öfkesi', 'Pusu', 'Haçlı Bozgunu'] },
    { k: 'bamsi', n: 'Bamsı Beyrek', r: 'y', ro: 'ok', img: 'npc_okcu', sk: { n: 'Boz Aygır Oku', t: 'big', v: 2.8 }, d: 'Dede Korkut boylarının okçu beyi.', u: 'Bayburt', s: ['Boz Aygır Oku', 'Beyrek Yayı', 'Bayburt Kalesi', 'Ok Cemresi', 'Banu Çiçek Andı'] },
    { k: 'korkut', n: 'Dede Korkut', r: 'y', ro: 'kam', img: 'npc_kam', sk: { n: 'Kopuz Ezgisi', t: 'heal', v: 2.0 }, d: 'Oğuzların bilgesi. Kopuzu yaraları sarar.', u: 'Korkut Yaylası', s: ['Kopuz Ezgisi', 'Ozan Asası', 'Dede Öğüdü', 'Boy Boylama', 'Korkut Ata Duası'] },
    { k: 'alpamis', n: 'Alpamış', r: 'y', ro: 'ok', img: 'npc_avci', sk: { n: 'Avcı Yağmuru', t: 'aoe', v: 1.3 }, d: 'Özbek ve Kazak destanlarının avcı alpı.', u: 'Kongrat Bozkırı', s: ['Avcı Yağmuru', 'Kongrat Yayı', 'Bozkır Gözü', 'İz Sürme', 'Baybörü Oku'] },
    { k: 'dumrul', n: 'Deli Dumrul', r: 'y', ro: 'on', img: 'npc_demirci', sk: { n: 'Köprü Bekçisi', t: 'big', v: 2.5 }, d: 'Kuru çayın köprüsünü bekleyen deli yiğit.', u: 'Kuru Çay', s: ['Köprü Bekçisi', 'Deli Topuz', 'Azrail’e Meydan', 'Köprü Duvarı', 'Cana Can'] },
    { k: 'basat', n: 'Basat', r: 'y', ro: 'ak', img: 'npc_oduncu', sk: { n: 'Tepegöz Avcısı', t: 'big', v: 2.7 }, d: 'Tepegözü yenen, aslan sütüyle büyüyen yiğit.', u: 'Tepegöz Mağarası', s: ['Tepegöz Avcısı', 'Basat Kılıcı', 'Aslan Sütü', 'Göz Darbesi', 'Aruz Oğlu'] },
    { k: 'banucicek', n: 'Banu Çiçek', r: 'y', ro: 'ok', img: 'npc_koylu_kadin', hue: 300, sk: { n: 'Çifte Ok', t: 'aoe', v: 1.2 }, d: 'Okta, atta, güreşte yenilmeyen Oğuz kızı.', u: 'Bayındır Yaylası', s: ['Çifte Ok', 'Ok Yarışı', 'Gelin Yiğitliği', 'Delici Ok', 'Bayındır Atışı'] },
    { k: 'kazan', n: 'Salur Kazan', r: 'y', ro: 'on', img: 'npc_koylu_erkek', sk: { n: 'Salur Kalkanı', t: 'shield', v: 1.8 }, d: 'İç Oğuz’un beylerbeyi.', u: 'Salur Obası', s: ['Salur Kalkanı', 'Kazan Kılıcı', 'İç Oğuz Beyi', 'Ordu Duvarı', 'Ulaş Oğlu'] },
    { k: 'battal', n: 'Seyyid Battal Gazi', r: 'y', ro: 'ak', img: 'npc_avci', hue: 20, sk: { n: 'Battal Darbesi', t: 'big', v: 2.6 }, d: 'Malatya’nın efsanevi gazisi.', u: 'Malatya Kalesi', s: ['Battal Darbesi', 'Gazi Kılıcı', 'Malatya Ruhu', 'Kale Baskını', 'Gazi Hücumu'] }
  ].filter(function (h) { return h.r !== 'x'; });
  // nadirlik: m güç çarpanı · mile her 25 seviyede Kut eşiği (Yiğit ×1,3 … Destansı ×1,6) · need karttan açılma
  var RAR = { y: { n: 'Yiğit', m: 1, mile: 1.3, need: 10, w: 4 }, n: { n: 'Nadir', m: 1.1, mile: 1.4, need: 15, w: 3 }, s: { n: 'Seçkin', m: 1.2, mile: 1.5, need: 25, w: 2 }, d: { n: 'Destansı', m: 1.35, mile: 1.6, need: 40, w: 1 } };
  var RORD = ['y', 'n', 's', 'd'], RGATE = { y: 1, n: 25, s: 60, d: 120 };   // kart düşmesi: rekor bu dalgaya varınca o nadirlik açılır
  var HBY = {}; HEROES.forEach(function (h) { HBY[h.k] = h; });
  var ROLE = {
    on: { n: 'Öncü', hp: 1.9, atk: .65, def: 1.6, spd: 1.1, front: true },
    ak: { n: 'Akıncı', hp: 1.15, atk: 1.2, def: 1.0, spd: 0.9, front: true },
    ok: { n: 'Okçu', hp: .8, atk: 1.3, def: .7, spd: 1.15, front: false },
    kam: { n: 'Kam', hp: .95, atk: .7, def: .85, spd: 1.3, front: false }
  };
  var STAR_NEED = [10, 20, 35, 60, 100];   // 4.12: kullanıcı isteğiyle 5 kat (önce 2,4,7,12,20)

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
    var b = { atk: 0, def: 0, hp: 0, gold: 0, okAtk: 0, akAtk: 0, onHp: 0, heal: 0, crit: 0, energy: 0, speed: 0, loot: 0, mat: 0, rtime: 0 };
    ITEMS.forEach(function (it) { var x = st.items[it.k]; if (x) b[it.s] += x.lv * it.v; });
    SETS.forEach(function (S) { var L = setLv(st, S); if (L) S.b.forEach(function (x) { b[x[0]] += x[1] * L; }); });
    b.bsk = 0; beyAura(st, b); ktBonus(st, b); eserBonus(st, b); rsBonus(st, b);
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
  var SIFIR = 2; KY.SIFIR = SIFIR; /* 6.12: kullanıcı isteğiyle ikinci tam sıfırlama */
  function fresh() {
    return {
      v: 2, akce: 30, tug: 10, wave: 1, maxWave: 1, auto: true, speed: 1, pity: 0, kills: 0, kps: 0,
      heroes: { kultigin: { lv: 1, st: 0, kart: 0 }, bamsi: { lv: 1, st: 0, kart: 0 }, korkut: { lv: 1, st: 0, kart: 0 } },
      team: ['kultigin', 'bamsi', 'korkut'], items: {}, t: Date.now(), first10: false, kut: 0, rebirths: 0, offMode: 'akin', ar: null, qi: 0, pulls: 0, lvups: 0, drops: 0, bosses: 0, dg: null, kule: null, zd: null, eb: null, ach: null, spd: 'oto', bey: beyFresh(), rs: KY.SIFIR
    };
  }
  function normalize(st) {
    var f = fresh();
    if (!st || typeof st !== 'object') return f;
    if ((st.rs || 0) < KY.SIFIR) return f;   // kullanıcının isteğiyle tek seferlik tam sıfırlama (3.12); sıfırlanmış kayıt bir daha sıfırlanmaz
    Object.keys(f).forEach(function (k) { if (st[k] === undefined || st[k] === null) st[k] = f[k]; });
    if (typeof st.heroes !== 'object') st.heroes = f.heroes;
    if (typeof st.items !== 'object') st.items = {};
    if (!Array.isArray(st.team)) st.team = [];
    st.team = st.team.filter(function (k, i, a) { return st.heroes[k] && HBY[k] && a.indexOf(k) === i; }).slice(0, 5);
    if (!st.team.length) st.team = Object.keys(st.heroes).filter(function (k) { return HBY[k]; }).slice(0, 5);
    st.wave = Math.max(1, Math.floor(st.wave) || 1); st.maxWave = Math.max(st.wave, Math.floor(st.maxWave) || 1);
    if ((st.v || 1) < 2) st.v = 2; // v2 (3.12): offMode eklendi; eski alanlar aynen kalır
    beyNorm(st);
    if (!st.hs || typeof st.hs !== 'object') st.hs = {};
    Object.keys(st.hs).forEach(function (k) { var x = st.hs[k]; if (!x || !Array.isArray(x.l) || !Array.isArray(x.b)) { delete st.hs[k]; return; } for (var i = 0; i < 5; i++) { x.l[i] = Math.max(1, Math.floor(fin(x.l[i], 1))); x.b[i] = Math.max(0, Math.floor(fin(x.b[i], 0))); } });
    if (!st.parca || typeof st.parca !== 'object') st.parca = {};
    bolState(st); matState(st); esState(st); st.tugK = Math.max(0, Math.min(.999, fin(st.tugK, 0) || 0)); var kt = ktState(st); Object.keys(kt.lv).forEach(function (k) { if (!KTN[k]) return; kt.lv[k] = Math.max(0, Math.min(P.ktMax, Math.floor(+kt.lv[k] || 0))); }); if (kt.q && (!KTN[kt.q.k] || !isFinite(kt.q.end))) kt.q = null;
    var rs = rsState(st); Object.keys(rs.lv).forEach(function (k) { var n = RSN[k]; if (!n) return; rs.lv[k] = Math.max(0, Math.min(n.mx, Math.floor(+rs.lv[k] || 0))); }); if (rs.q && (!RSN[rs.q.k] || !isFinite(rs.q.end) || !rs.q.c)) rs.q = null;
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
  function mileMul(lv, r) { return Math.pow(r ? RAR[r].mile : P.mile, Math.floor(lv / 25)); }
  function heroStats(st, k, b, o) {
    var h = HBY[k], R = ROLE[h.ro];
    o = o || st.heroes[k] || { lv: 1, st: 0 };
    b = b || bonus(st);
    var m = Math.pow(P.hLv, o.lv - 1) * mileMul(o.lv, h.r) * (1 + .3 * o.st) * RAR[h.r].m * (b.kut || 1);
    var atk = 30 * R.atk * m * (1 + b.atk + (b[h.ro + 'Atk'] || 0));   // rol saldırısı: okAtk, akAtk (+ araştırmadan onAtk, kamAtk)
    var hp = 300 * R.hp * m * (1 + b.hp + (b[h.ro + 'Hp'] || 0));
    var def = 10 * R.def * m * (1 + b.def + (b[h.ro + 'Def'] || 0));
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
  P.dKv = .0125; P.dBoss = .01875; P.dBig = .025; // 4.12: kervan/boss/büyük boss eşya şansı (önce %100, sonra %5/7,5/10, sonra yarısı)
  var DROP = { foe: { n: 'Canavar', q: [.82, .155, .025] }, kervan: { n: 'Altın Kervan', q: [0, .8, .2] }, boss: { n: 'Boss (3 eşya)', q: [.25, .5, .25] }, big: { n: 'Büyük Boss (5 eşya)', q: [0, .5, .5] } };
  function rollQ(R, q) { var x = R(); return x < q[2] ? 2 : x < q[2] + q[1] ? 1 : 0; }
  function rollDrops(R, w, foe, b, maxWave) {
    var list = unlocked(maxWave), out = [], boss = foe && foe.boss, kv = foe && foe.kervan;
    var big = foe && foe.big, n = big ? (R() < P.dBig ? 5 : 0) : boss ? (R() < P.dBoss ? 3 : 0) : kv ? (R() < P.dKv ? 1 : 0) : (R() < P.drop * (1 + b.loot) ? 1 : 0), tab = big ? DROP.big : boss ? DROP.boss : kv ? DROP.kervan : DROP.foe;
    for (var i = 0; i < n; i++) { var qi = rollQ(R, tab.q); out.push({ k: list[Math.floor(R() * list.length)].k, q: qi, p: QUAL[qi].p }); }
    return out;
  }


  /* ---------- BEY: oyuncunun ana karakteri (3.12) ----------
     Tek karakter. 8 eşya yuvası; eşyalar canavarlardan düşer (seviye = dalga), demir + akçe ile sınırsız yükseltilir.
     Savaşta sancak olarak durur: hedef alınamaz, ölmez, kendi vuruşu ve 5 becerisi vardır. Eşyaları takıma da yüzde güç verir.
     Beceriler kitapla yükselir; kitaplar yalnız bosslardan nadir düşer. Akın, Kule, Zindan, Dünya Boss'u ve çevrim dışında savaşır. */
  var BSLOT = [
    { k: 'kafa', n: 'Börk', img: 'esya_kafa', a: .6, au: 'hp', av: .03, t: 'Takım canı' },
    { k: 'govde', n: 'Zırh', img: 'esya_govde', a: .6, au: 'hp', av: .04, t: 'Takım canı' },
    { k: 'silah', n: 'Kılıç', img: 'esya_silah', a: 3, au: 'atk', av: .03, t: 'Takım saldırısı' },
    { k: 'kol', n: 'Kalkan', img: 'esya_kol', a: .6, au: 'def', av: .05, t: 'Takım savunması' },
    { k: 'ayak', n: 'Çizme', img: 'esya_ayak', a: .6, au: 'speed', av: .012, t: 'Saldırı hızı' },
    { k: 'kupe', n: 'Kolye', img: 'esya_kupe', a: .8, au: 'bsk', av: .06, t: 'Bey becerileri' },
    { k: 'yuzuk', n: 'Yüzük', img: 'esya_yuzuk', a: .8, au: 'crit', av: .008, t: 'Kritik şansı' },
    { k: 'alt', n: 'Tozluk', img: 'esya_alt', a: .6, au: 'gold', av: .05, t: 'Akçe kazancı' }
  ];
  var BSBY = {}; BSLOT.forEach(function (x) { BSBY[x.k] = x; });
  // 10 nitelik kademesi (3.12, kullanıcı: "çok fazla seviye, bu kadar bol çıkmasın")
  var BQ = [{ n: 'Basit', m: 1, dm: 1 }, { n: 'Sağlam', m: 1.15, dm: 2 }, { n: 'Nadir', m: 1.3, dm: 3 }, { n: 'Seçkin', m: 1.5, dm: 5 }, { n: 'Destansı', m: 1.75, dm: 8 }, { n: 'Efsanevi', m: 2.05, dm: 13 }, { n: 'Kadim', m: 2.4, dm: 20 }, { n: 'Mitik', m: 2.8, dm: 32 }, { n: 'Kutlu', m: 3.3, dm: 50 }, { n: 'Tengri', m: 4, dm: 80 }];
  var BDROP = { foe: [.55, .25, .12, .05, .02, .007, .002, .0008, .0002, 0], boss: [.2, .25, .22, .15, .09, .05, .025, .01, .004, .001], big: [0, .1, .2, .22, .2, .13, .08, .04, .02, .01] };
  var BSK = [
    { k: 'gokkurt', n: 'Gök Kurt Oku', t: 'aoe', cd: 8, d: 'Bütün düşmanlara ok yağdırır' },
    { k: 'umay', n: 'Umay Duası', t: 'heal', cd: 15, d: 'Takımın canını yeniler' },
    { k: 'tengri', n: 'Tengri Kalkanı', t: 'shield', cd: 20, d: 'Takıma kalkan verir' },
    { k: 'ulu', n: 'Bozkurt Uluması', t: 'buff', cd: 18, d: '6 sn takım saldırısı artar' },
    { k: 'ejder', n: 'Ejder Kıran', t: 'big', cd: 12, d: 'En güçlü düşmana ağır vuruş, bossa iki kat' }
  ];
  var BSKBY = {}; BSK.forEach(function (x) { BSKBY[x.k] = x; });
  var BAG = 30, BPORT = ['npc_alper', 'npc_atli', 'npc_okcu', 'npc_avci', 'npc_kam', 'npc_demirci'];
  var BRANK = [{ n: 'Er', p: 0 }, { n: 'Alp', p: 20 }, { n: 'Batur', p: 60 }, { n: 'Tarhan', p: 130 }, { n: 'Yabgu', p: 230 }, { n: 'Kağan', p: 380 }];
  P.beyK = .04; P.upB = 5; P.upG = 1.22; P.beyUp = .06; P.beyDrop = .01; P.beyBoss = .12; P.beyBig = .5; P.kitBoss = .04; P.kitBig = .175;
  P.hbFoe = .00075; P.hbBoss = .025; P.hbBig = .125; /* 6.12: yarıya */ P.cFoe = .003; P.cBoss = .06; P.cBig = .3; P.skAk = 200; P.skG = 1.12;
  function beyFresh() { return { n: 'Bey', img: 'npc_alper', eq: { silah: { id: 1, s: 'silah', q: 0, lv: 1, up: 0, dm: 0 } }, bag: [], demir: 0, kit: {}, sk: { gokkurt: 1 }, autoEq: true, uid: 1, got: 0, sal: 0, v: 2 }; }
  function beyNorm(st) {
    var f = beyFresh(), b = st.bey;
    if (!b || typeof b !== 'object') { st.bey = f; return; }
    // v2 (3.12): 10 kademeli nitelik. Kullanıcının isteğiyle eski Bey eşyaları ve erime puanı bir kez sıfırlanır (beceri ve kitaplar kalır)
    if ((b.v || 1) < 2) { b.eq = f.eq; b.bag = []; b.demir = 0; b.uid = Math.max(1, b.uid || 1); b.v = 2; }
    Object.keys(f).forEach(function (k) { if (b[k] === undefined || b[k] === null) b[k] = f[k]; });
    if (typeof b.eq !== 'object') b.eq = {}; if (!Array.isArray(b.bag)) b.bag = []; if (typeof b.kit !== 'object') b.kit = {}; if (typeof b.sk !== 'object') b.sk = { gokkurt: 1 };
    function ok(it) { return it && typeof it === 'object' && BSBY[it.s]; }
    Object.keys(b.eq).forEach(function (k) { var it = b.eq[k]; if (it && (!ok(it) || it.s !== k)) b.eq[k] = null; });
    b.bag = b.bag.filter(ok);
    [b.eq, b.bag].forEach(function (L) { Object.keys(L).forEach(function (k) { var it = L[k]; if (!it) return; it.q = Math.max(0, Math.min(BQ.length - 1, Math.floor(fin(it.q, 0)))); it.lv = Math.max(1, Math.floor(fin(it.lv, 1))); it.up = Math.max(0, Math.floor(fin(it.up, 0))); it.dm = Math.max(0, fin(it.dm, 0)); }); });
    b.demir = Math.max(0, fin(b.demir, 0));
    Object.keys(b.kit).forEach(function (k) { b.kit[k] = Math.max(0, Math.floor(fin(b.kit[k], 0))); });
    Object.keys(b.sk).forEach(function (k) { b.sk[k] = Math.max(0, Math.floor(fin(b.sk[k], 0))); });
    if (!b.sk.gokkurt) b.sk.gokkurt = 1;
  }
  function biGear(it) { var S = BSBY[it.s]; return S.a * BQ[it.q].m * (1 + P.beyUp * it.up); }      // eşya seviyesi yok (hep 1): güç nitelik + artıdan
  function biAtk(it, st) { return biGear(it) * P.beyK * (st ? teamAvgAtk(st) : 1); }
  function teamAvgAtk(st) { var b = bonus(st), a = 0; st.team.forEach(function (k) { a += heroStats(st, k, b).atk; }); return st.team.length ? a / st.team.length : 0; }
  function biAura(it) { var S = BSBY[it.s]; return S.av * BQ[it.q].m * (1 + .1 * it.up); }
  function biScore(it) { return it ? Math.round(biGear(it) * 100 * (1 + 4 * biAura(it) / BSBY[it.s].av / 10)) : 0; }
  function beyAura(st, b) { var y = st.bey; if (!y || !y.eq) return; BSLOT.forEach(function (S) { var it = y.eq[S.k]; if (it) b[S.au] = (b[S.au] || 0) + biAura(it); }); }
  function beyAtk(st) { var y = st.bey, g = 0; if (!y) return 0; BSLOT.forEach(function (S) { var it = y.eq[S.k]; if (it) g += biGear(it); }); return fin(g * P.beyK * teamAvgAtk(st) * (1 + rsVal(st, 'beyA')), 0); } // Bey takımla birlikte büyür; eşyalar çarpanı belirler
  function beyPower(st) { return Math.round(beyAtk(st) * 3 + BSK.reduce(function (a, s) { return a + (st.bey.sk[s.k] || 0); }, 0) * beyAtk(st) * .5); }
  function beyRankPts(st) { var y = st.bey, p = 0; BSLOT.forEach(function (S) { var it = y.eq[S.k]; if (it) p += it.q * 3 + it.up; }); BSK.forEach(function (s) { p += (y.sk[s.k] || 0) * 3; }); return p; }
  function beyRank(st) { var p = beyRankPts(st), i = 0; BRANK.forEach(function (r, j) { if (p >= r.p) i = j; }); return { i: i, n: BRANK[i].n, p: p, next: BRANK[i + 1] ? BRANK[i + 1].p : null }; }
  function biSalv(it) { return BQ[it.q].dm + Math.floor((it.dm || 0) * .7); }
  function beySalvage(st, it) { var g = Math.floor(biSalv(it) * (1 + rsVal(st, 'melt'))); st.bey.demir = fin(st.bey.demir + g, st.bey.demir); st.bey.sal++; return g; }
  function bagPush(st, it) {
    var y = st.bey; y.bag.push(it);
    if (y.bag.length > bagCap(st)) { var lo = 0; y.bag.forEach(function (x, i) { if (biScore(x) < biScore(y.bag[lo])) lo = i; }); return { salv: beySalvage(st, y.bag.splice(lo, 1)[0]) }; }
    return null;
  }
  // yeni eşya: daha iyiyse otomatik kuşan (eski çantaya), değilse çantaya; çanta doluysa en zayıfı erir
  function beyGain(st, it) {
    var y = st.bey; it.id = ++y.uid; y.got++;
    var cur = y.eq[it.s];
    // 6.12: otomatik kuşanmada en iyisi takılır, bir altı (eskisi ya da daha zayıf yeni gelen) otomatik erir
    if (y.autoEq && (!cur || biScore(it) > biScore(cur))) { y.eq[it.s] = it; it.eqd = 1; if (cur) { cur.eqd = 0; it.mg = beySalvage(st, cur); } }
    else if (y.autoEq) { it.melt = beySalvage(st, it); }
    else bagPush(st, it);
    return it;
  }
  function beyEquip(st, id) {
    var y = st.bey, i = y.bag.findIndex(function (x) { return x.id === id; }); if (i < 0) return false;
    var it = y.bag.splice(i, 1)[0], cur = y.eq[it.s]; y.eq[it.s] = it; if (cur) y.bag.push(cur); return true;
  }
  function beyFind(st, id) { var y = st.bey; for (var k in y.eq) if (y.eq[k] && y.eq[k].id === id) return y.eq[k]; return y.bag.filter(function (x) { return x.id === id; })[0] || null; }
  function beySell(st, id) { var y = st.bey, i = y.bag.findIndex(function (x) { return x.id === id; }); if (i < 0) return 0; return beySalvage(st, y.bag.splice(i, 1)[0]); }
  function beySellAll(st, maxQ) { var y = st.bey, g = 0, keep = []; y.bag.forEach(function (x) { if (x.q <= maxQ) g += beySalvage(st, x); else keep.push(x); }); y.bag = keep; return g; }
  function upCost(st, it) { return { demir: Math.ceil(P.upB * Math.pow(P.upG, it.up) * (1 + it.q * .25) * Math.max(.5, 1 - rsVal(st, 'upc'))) }; }   // yalnız eritme puanı (demir)
  function beyUpgrade(st, id) {
    var it = beyFind(st, id); if (!it) return false; var c = upCost(st, it);
    if (!isFinite(c.demir) || st.bey.demir < c.demir) return false;
    st.bey.demir -= c.demir; it.dm = (it.dm || 0) + c.demir; it.up++; return true;
  }
  function mkBeyItem(R, w, tab, slot) { var x = R(), q = 0, a = 0; for (var i = tab.length - 1; i >= 0; i--) { a += tab[i]; if (x < a) { q = i; break; } } return { s: slot || BSLOT[Math.floor(R() * BSLOT.length)].k, q: q, lv: 1, up: 0, dm: 0 }; }
  function skNeed(lv) { return Math.max(1, lv); }                  // lv → lv+1 için kitap (açmak 1 kitap)
  function beyBook(st, k) { var y = st.bey, lv = y.sk[k] || 0, n = skNeed(lv); if (!BSKBY[k] || (y.kit[k] || 0) < n) return false; y.kit[k] -= n; y.sk[k] = lv + 1; return true; }
  function rollBook(R) { return BSK[Math.floor(R() * BSK.length)].k; }
  function skPow(lv) { return 1 + .15 * (lv - 1); }
  // savaş birimi: hedef alınmaz, ölmez; f = gölge rakip için ölçek
  function beyUnit(st, side, R, f) {
    var y = st.bey; f = f || 1; var a = beyAtk(st) * f; if (!(a > 0)) return null;
    var cds = {}; BSK.forEach(function (s, i) { if (y.sk[s.k]) cds[s.k] = s.cd * (.35 + .1 * i); });
    return unit(side, { hp: 1, atk: a, def: 0, spd: 2 }, { bey: true, n: y.n || 'Bey', img: y.img || 'npc_alper', ro: 'bey', slot: 9, front: false, sks: JSON.parse(JSON.stringify(y.sk)), cds: cds }, R);
  }
  function beyAct(B, a, dt) {
    var foe = 1 - a.side, bs = B.b.bsk || 0;
    Object.keys(a.cds).forEach(function (k) {
      a.cds[k] -= dt; if (a.cds[k] > 0) return;
      var s = BSKBY[k], lv = a.sks[k], m = skPow(lv) * (1 + bs), F = alive(B, foe), M = alive(B, a.side); a.cds[k] = s.cd;
      if (!F.length) return;
      B.ev.push({ t: 'sk', a: a, n: s.n });
      if (k === 'gokkurt') F.forEach(function (t) { hit(B, a, t, 1.5 * m); });
      else if (k === 'umay') M.forEach(function (t) { heal(B, a, t, t.max * Math.min(.5, .08 * m)); });
      else if (k === 'tengri') M.forEach(function (t) { t.sh += t.max * Math.min(.6, .1 * m); B.ev.push({ t: 'shield', b: t }); });
      else if (k === 'ulu') M.forEach(function (t) { t.bA = Math.max(t.bT > 0 ? t.bA : 0, Math.min(1, .15 * m)); t.bT = 6; B.ev.push({ t: 'buff', b: t }); });
      else if (k === 'ejder') { var T = F.slice().sort(function (x, y) { return y.hp - x.hp; })[0]; if (T) hit(B, a, T, 3 * m * (T.boss ? 2 : 1)); }
    });
    a.tm -= dt; if (a.tm > 0) return; a.tm = a.spd;
    var t = pickTarget(B, foe); if (t) hit(B, a, t, 1);
  }


  /* ---------- KAHRAMAN BECERİLERİ (3.12): her kahramana 5 beceri, seviye sınırı yok ----------
     1 Ana beceri (enerji dolunca) · 2 Vuruş (normal saldırı yüzdesi) · 3 Yetenek (role göre kalıcı) · 4 Tetik (vuruşta şans) · 5 Bekleme becerisi (12 sn).
     +1 seviye = o beceriye özel 1 kitap + akçe. Akçe yüksek, kahramanın seviyesi arttıkça indirimli. Yıldız beceri gücünü artırır (+%10/yıldız). */
  var SKT = ['ana', 'vurus', 'yetenek', 'tetik', 'bekleme'];
  var SKROLE = {   // yetenek / tetik / bekleme etkileri role göre
    on: { y: 'Can', t: 'Kendine kalkan', b: 'Takıma kalkan', bt: 'shield' },
    ak: { y: 'Kritik şansı', t: 'İkinci vuruş', b: 'En zayıfa ağır darbe', bt: 'big' },
    ok: { y: 'Saldırı', t: 'Delici ok (2. hedef)', b: 'Ok yağmuru (tüm düşmanlar)', bt: 'aoe' },
    kam: { y: 'İyileştirme', t: 'Takıma şifa', b: 'Büyük şifa (tüm takım)', bt: 'heal' }
  };
  function hsOf(st, k) { st.hs = st.hs || {}; var x = st.hs[k]; if (!x || typeof x !== 'object') x = st.hs[k] = { l: [1, 1, 1, 1, 1], b: [0, 0, 0, 0, 0] }; return x; }
  function starM(stars) { return 1 + .1 * (stars || 0); }
  // beceri değerleri: seviye (l) ve yıldıza göre. Ekranda yüzde olarak gösterilir.
  function skVal(h, i, l, stars) {
    var m = starM(stars), L = l - 1, ro = h.ro;
    if (i === 0) return h.sk.t === 'buff' ? Math.min(1.5, h.sk.v * (1 + .08 * L) * m) : h.sk.v * (1 + .08 * L) * m;
    if (i === 1) return (1.05 + .05 * L) * m;
    if (i === 2) return ro === 'ak' ? Math.min(.4, (.04 + .005 * L) * m) : ro === 'kam' ? (.1 + .03 * L) * m : (.08 + .02 * L) * m;
    if (i === 3) return ro === 'on' ? (.1 + .01 * L) * m : ro === 'ak' ? (.8 + .05 * L) * m : ro === 'ok' ? (.7 + .05 * L) * m : (.6 + .05 * L) * m;
    return ro === 'on' ? (1.2 + .1 * L) * m : ro === 'ak' ? (2.5 + .15 * L) * m : ro === 'ok' ? (.9 + .08 * L) * m : (1.5 + .12 * L) * m;
  }
  function procCh(l) { return Math.min(.5, .15 + .01 * (l - 1)); }
  function skCost(st, k, i) {
    var o = st.heroes[k], l = hsOf(st, k).l[i], disc = Math.max(.35, 1 - ((o ? o.lv : 1) - 1) / 300);
    return Math.floor(goldPerKill(Math.max(1, st.maxWave - 1)) * P.skAk * Math.pow(P.skG, l - 1) * disc);
  }
  function skUp(st, k, i) {
    if (!st.heroes[k]) return false; var x = hsOf(st, k), c = skCost(st, k, i);
    if ((x.b[i] || 0) < 1 || !isFinite(c) || st.akce < c) return false;
    x.b[i]--; st.akce -= c; x.l[i]++; dAdd(st, 'sk', 1); return true;
  }
  function addBook(st, k, i) { var x = hsOf(st, k); x.b[i] = (x.b[i] || 0) + 1; return { k: k, i: i }; }
  // savaştaki kahraman birimi (becerileriyle)
  function heroUnit(st, k, i, R, b, side, o, sl) {
    var h = HBY[k]; o = o || st.heroes[k]; var s = heroStats(st, k, b, o), L = sl || hsOf(st, k).l, ro = h.ro, stars = o.st;
    if (ro === 'on') s.hp *= 1 + skVal(h, 2, L[2], stars); if (ro === 'ok') s.atk *= 1 + skVal(h, 2, L[2], stars);
    var u = unit(side, s, { lv: o.lv, st: stars, k: k, n: h.n, img: h.img, hue: h.hue, ro: ro, slot: i, front: ROLE[ro].front,
      sk: { n: h.s[0], t: h.sk.t, v: skVal(h, 0, L[0], stars) }, hm: skVal(h, 1, L[1], stars),
      cr: ro === 'ak' ? skVal(h, 2, L[2], stars) : 0, hb: ro === 'kam' ? skVal(h, 2, L[2], stars) : 0,
      pc: procCh(L[3]), pv: skVal(h, 3, L[3], stars), pn: h.s[3], c2: { n: h.s[4], t: SKROLE[ro].bt, v: skVal(h, 4, L[4], stars) } }, R);
    u.c2t = 5 + R() * 5; return u;
  }
  function cast2(B, a) {
    var c = a.c2, foe = 1 - a.side, F = alive(B, foe), M = alive(B, a.side); if (!F.length) return;
    B.ev.push({ t: 'sk', a: a, n: c.n, aoe: c.t === 'aoe' });
    if (c.t === 'aoe') F.forEach(function (t) { hit(B, a, t, c.v); });
    else if (c.t === 'big') { var L = F.slice().sort(function (x, y) { return x.hp - y.hp; })[0]; hit(B, a, L, c.v); }
    else if (c.t === 'shield') M.forEach(function (t) { t.sh += a.atk * c.v; B.ev.push({ t: 'shield', b: t }); });
    else if (c.t === 'heal') M.forEach(function (t) { heal(B, a, t, a.atk * c.v * (1 + (a.side === 0 ? B.b.heal : 0) + (a.hb || 0))); });
  }
  function proc(B, a, t) {
    if (!a.pc || B.R() >= a.pc) return; var ro = a.ro;
    if (ro === 'on') { a.sh += a.max * a.pv; B.ev.push({ t: 'shield', b: a }); }
    else if (ro === 'ak') { if (t.alive) hit(B, a, t, a.pv); }
    else if (ro === 'ok') { var o = alive(B, 1 - a.side).filter(function (x) { return x !== t; }); if (o.length) hit(B, a, o[Math.floor(B.R() * o.length)], a.pv); }
    else alive(B, a.side).forEach(function (x) { heal(B, a, x, a.atk * a.pv * .5); });
  }
  // kitap ve kart düşmesi (canavar kesince, düşük oran)
  function ownedKeys(st) { return Object.keys(st.heroes).filter(function (k) { return HBY[k]; }); }
  function rollBookFor(st, R) { var tm = st.team, own = ownedKeys(st), k = R() < .6 && tm.length ? tm[Math.floor(R() * tm.length)] : own[Math.floor(R() * own.length)]; return addBook(st, k, Math.floor(R() * 5)); }
  function cardTiers(st) { var w = (st.maxWave || 1) - 1; return RORD.filter(function (r) { return w >= RGATE[r] || r === 'y'; }); }
  function giveCard(st, k) {
    var h = HBY[k], o = st.heroes[k];
    if (o) { o.kart++; return { k: k }; }
    st.parca = st.parca || {}; st.parca[k] = (st.parca[k] || 0) + 1;
    if (st.parca[k] >= RAR[h.r].need) { st.parca[k] -= RAR[h.r].need; st.heroes[k] = { lv: 1, st: 0, kart: 0 }; return { k: k, isNew: true }; }
    return { k: k, parca: st.parca[k], need: RAR[h.r].need };
  }
  function rollCard(st, R) {
    var T = cardTiers(st), tw = T.reduce(function (a, r) { return a + RAR[r].w; }, 0), x = R() * tw, r = T[0];
    for (var i = 0; i < T.length; i++) { x -= RAR[T[i]].w; if (x < 0) { r = T[i]; break; } }
    var pool = HEROES.filter(function (h) { return h.r === r; }); return giveCard(st, pool[Math.floor(R() * pool.length)].k);
  }

  /* ---------- YURTLAR (3.12): her kahramanın kendi haritası. Günde 3 sefer (ortak), 10 canavar, zaferde o kahramana 3 rastgele beceri kitabı ----------
     Ek: seçilen kahraman takımdaysa "Yurt bereketi" +%30 güç; %15 şansla o kahramanın kartı; akçe. */
  var YURT_DAILY = 3;
  var THEMES = { on: 'kis', ak: 'bozkir', ok: 'orman', kam: 'dag' };
  function ytState(st, now) { var d = dayNo(now); if (!st.yt || st.yt.day !== d) st.yt = { day: d, left: YURT_DAILY }; return st.yt; }
  function yurtWave(st) { return Math.max(3, (st.maxWave || 1) - 5); }
  function yurtBattle(st, k, seed) {
    var y = ytState(st); if (y.left <= 0 || !st.heroes[k]) return null;
    var h = HBY[k], w = yurtWave(st), R = rng(seed || (Date.now() & 0xffffffff)), ro = h.ro === 'kam' ? 'ok' : h.ro;
    var pool = foePool(w).filter(function (f) { return f.ro === ro; }); if (!pool.length) pool = foePool(w);
    var foes = []; for (var i = 0; i < 10; i++) foes.push(mkFoe(pool[Math.floor(R() * pool.length)], w, { hp: .55, atk: .7 }, false));
    var B = challengeBattle(st, foes, 60, { mode: 'yurt', hk: k, wave: w, theme: THEMES[h.ro], seed: seed });
    B.u.forEach(function (u) { if (u.k === k && u.side === 0) { u.hp *= 1.3; u.max *= 1.3; u.atk *= 1.3; u.ev = 1; } });
    return B;
  }
  function yurtEnd(st, B) {
    if (B.done !== 1) return { won: false, hk: B.hk };
    var y = ytState(st); y.left--; dAdd(st, 'yurt', 1); st.yw = (st.yw || 0) + 1;
    var R = rng((Date.now() & 0xffff) + 7), bk = [], r = { won: true, hk: B.hk, akce: Math.floor(goldPerKill(B.wave, bonus(st)) * 40) };
    for (var i = 0; i < 3; i++) bk.push(addBook(st, B.hk, Math.floor(R() * 5)));
    r.books = bk; st.akce = fin(st.akce + r.akce, st.akce);
    if (R() < .15) r.card = giveCard(st, B.hk);
    var mk = R() < .5 ? 'tuy' : 'pos'; matState(st)[mk]++; r.mat = mk;
    return r;
  }

  /* ---------- savaş ---------- */
  function unit(side, base, extra, Rn) { var u = { side: side, alive: true, en: 0, sh: 0, bA: 0, bT: 0, tm: 0.3 + (Rn || Math.random)() * 0.5 }; /* Rn: savaşın tohumlu rastgelesi (aynı tohum = aynı savaş) */ for (var k in base) u[k] = base[k]; for (var e in extra) u[e] = extra[e]; u.max = u.hp; return u; }
  function newBattle(st, seed) {
    var R = rng(seed || (Date.now() & 0xffffffff)), b = bonus(st), us = [];
    st.team.forEach(function (k, i) { us.push(heroUnit(st, k, i, R, b, 0)); });
    waveFoes(st.wave, R).forEach(function (f, i) { us.push(unit(1, f, { slot: i, front: ROLE[f.ro].front || f.boss, sk: f.boss ? { n: 'Kükreme', t: 'aoe', v: 1.2 } : null }, R)); });
    var by = beyUnit(st, 0, R); if (by) us.push(by);
    return { R: R, u: us, t: 0, ev: [], done: 0, wave: st.wave, b: b, boss: isBoss(st.wave), big: isBig(st.wave), lim: isBig(st.wave) ? P.bigTime : isBoss(st.wave) ? P.bossTime : P.waveTime };
  }
  function alive(B, side) { return B.u.filter(function (x) { return x.alive && x.side === side && !x.bey; }); }
  function pickTarget(B, side) {
    var foes = alive(B, side), fr = foes.filter(function (x) { return x.front; });
    var pool = fr.length ? fr : foes; return pool[Math.floor(B.R() * pool.length)];
  }
  function hit(B, a, t, mul) {
    var atk = a.atk * (1 + (a.bT > 0 ? a.bA : 0)) * mul, crit = B.R() < (a.side === 0 ? .05 + B.b.crit : .05 + (B.ob ? B.ob.crit : 0)) + (a.cr || 0);
    var d = atk * atk / (atk + t.def) * (crit ? 1.6 + (a.side === 0 ? B.b.critD || 0 : 0) : 1) * (0.92 + B.R() * 0.16);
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
    else if (s.t === 'heal') alive(B, a.side).forEach(function (t) { heal(B, a, t, a.atk * s.v * (1 + B.b.heal + (a.hb || 0))); });
    else if (s.t === 'shield') alive(B, a.side).forEach(function (t) { t.sh += a.atk * s.v; B.ev.push({ t: 'shield', b: t }); });
    else if (s.t === 'buff') alive(B, a.side).forEach(function (t) { t.bA = s.v; t.bT = 6; B.ev.push({ t: 'buff', b: t }); });
  }
  function step(B, dt) {
    if (B.done) return;
    B.t += dt;
    for (var i = 0; i < B.u.length; i++) {
      var a = B.u[i]; if (!a.alive) continue;
      if (a.bey) { beyAct(B, a, dt); if (!alive(B, 1).length) { B.done = 1; break; } continue; }
      if (a.bT > 0) a.bT -= dt;
      if (a.c2 && a.atk > 0) { a.c2t -= dt; if (a.c2t <= 0) { a.c2t = 12; cast2(B, a); if (!alive(B, 1).length) { B.done = 1; break; } if (!alive(B, 0).length) { B.done = 2; break; } } }
      a.tm -= dt; if (a.tm > 0) continue;
      a.tm = a.spd;
      if (a.atk <= 0) continue;
      var eg = a.k ? 25 * (a.side === 0 ? 1 + B.b.energy : 1) : 12;
      if (a.sk && a.en >= 100) { cast(B, a); }
      else if (a.ro === 'kam' && a.k) {
        var low = alive(B, a.side).filter(function (x) { return x.hp < x.max * .8; }).sort(function (x, y) { return x.hp / x.max - y.hp / y.max; })[0];
        if (low) { heal(B, a, low, a.atk * 1.7 * (a.side === 0 ? 1 + B.b.heal : 1) * (1 + (a.hb || 0))); proc(B, a, low); } else { var t0 = pickTarget(B, 1 - a.side); if (t0) { hit(B, a, t0, a.hm || 1); proc(B, a, t0); } }
        a.en = Math.min(100, a.en + eg);
      } else {
        var t = pickTarget(B, 1 - a.side); if (!t) break;
        hit(B, a, t, a.hm || 1); if (a.k) proc(B, a, t); a.en = Math.min(100, a.en + eg);
      }
      if (!alive(B, 1).length) { B.done = 1; break; }
      if (!alive(B, 0).length) { B.done = 2; break; }
    }
    if (!B.done && B.t > B.lim) B.done = 2;   // süre doldu: yenilgi (boss 30 sn)
  }
  // Ölen düşman için ganimet (arayüz her 'die' olayında çağırır)
  /* ---------- Kut Ağacı (4.12): araştırma = süre + akçe + malzeme; malzemeler canavardan düşer ----------
     Aynı anda tek araştırma. Bitince kalıcı bonus. Anında bitirme yok (kural: altınla hızlandırma yok). */
  var MAT = [{ k: 'tuy', n: 'Kartal Tüyü' }, { k: 'pos', n: 'Kurt Postu' }, { k: 'tas', n: 'Gök Taşı' }], MBY = {}; MAT.forEach(function (m) { MBY[m.k] = m; });
  P.mFoe = .004; P.mBoss = .2; P.mBig = .6; P.mKv = .1; P.ktAk = 60; P.ktG = 1.35; P.ktT = 600; P.ktTG = 1.5; P.ktMax = 50; P.ktCap = 43200; // 4.12: en üst seviye 10→50; tek adım en çok 12 saat
  // dal: 3 düğüm; 2. düğüm 1.'nin Sv 3'ünü, 3. düğüm 2.'nin Sv 3'ünü ister. m: [tüy, post, gök taşı] çarpanları
  var KT = [
    { k: 'kilic', n: 'Kılıç Kolu', nd: [
      { k: 'k1', n: 'Keskin Kılıç', s: 'atk', v: .03, t: 'Saldırı', m: [1, 0, 0] },
      { k: 'k2', n: 'Kartal Gözü', s: 'crit', v: .01, t: 'Kritik şansı', m: [0, 1, 0] },
      { k: 'k3', n: 'Akın Ruhu', s: 'okak', v: .05, t: 'Okçu ve akıncı saldırısı', m: [1, 1, 1] }] },
    { k: 'kalkan', n: 'Kalkan Kolu', nd: [
      { k: 'd1', n: 'Demir Deri', s: 'hp', v: .03, t: 'Can', m: [0, 1, 0] },
      { k: 'd2', n: 'Kalkan Duvarı', s: 'def', v: .03, t: 'Savunma', m: [1, 0, 0] },
      { k: 'd3', n: 'Kam Bilgisi', s: 'heal', v: .05, t: 'İyileştirme', m: [1, 1, 1] }] },
    { k: 'bereket', n: 'Bereket Kolu', nd: [
      { k: 'g1', n: 'Akçe Bereketi', s: 'gold', v: .04, t: 'Akçe', m: [1, 0, 0] },
      { k: 'g2', n: 'Ganimet Gözü', s: 'loot', v: .02, t: 'Eşya şansı', m: [0, 1, 0] },
      { k: 'g3', n: 'Avcı Bilgisi', s: 'mat', v: .06, t: 'Malzeme şansı', m: [1, 1, 1] }] },
    { k: 'ruzgar', n: 'Rüzgâr Kolu', nd: [
      { k: 's1', n: 'Davul Ritmi', s: 'energy', v: .02, t: 'Beceri dolumu', m: [1, 0, 0] },
      { k: 's2', n: 'Rüzgâr Atlar', s: 'speed', v: .02, t: 'Saldırı hızı', m: [0, 1, 0] },
      { k: 's3', n: 'Bilge Kam', s: 'rtime', v: .04, t: 'Araştırma süresi −', m: [1, 1, 1] }] }
  ], KTN = {}; KT.forEach(function (br) { br.nd.forEach(function (n, i) { n.br = br.k; n.i = i; n.prev = i ? br.nd[i - 1].k : null; KTN[n.k] = n; }); });
  function ktState(st) { var t = st.kt; if (!t || typeof t !== 'object') t = st.kt = { lv: {}, q: null }; if (!t.lv) t.lv = {}; return t; }
  function matState(st) { if (!st.mat || typeof st.mat !== 'object') st.mat = {}; MAT.forEach(function (m) { st.mat[m.k] = Math.max(0, Math.floor(+st.mat[m.k] || 0)); }); return st.mat; }
  function ktLv(st, k) { return (ktState(st).lv[k] || 0); }
  function ktBonus(st, b) { var t = ktState(st); Object.keys(KTN).forEach(function (k) { var n = KTN[k], l = t.lv[k] || 0; if (!l) return; if (n.s === 'okak') { b.okAtk += l * n.v; b.akAtk += l * n.v; } else b[n.s] = (b[n.s] || 0) + l * n.v; }); }
  function ktCost(st, k) {
    var n = KTN[k], l = ktLv(st, k), b = bonus(st), l1 = Math.min(l, 10), l2 = Math.max(0, l - 10), mm = Math.pow(1.4, l1) + 3 * l2; // Sv 10 sonrası yavaş (doğrusal) artış
    return { akce: Math.floor(goldPerKill(Math.max(1, (st.maxWave || 1) - 1)) * P.ktAk * Math.pow(P.ktG, l1) * Math.pow(1.1, l2)),
      tuy: n.m[0] ? Math.ceil(2 * mm * n.m[0]) : 0, pos: n.m[1] ? Math.ceil(2 * mm * n.m[1]) : 0, tas: n.m[2] ? Math.ceil((l + 1) / 2) : 0,
      secs: Math.round(Math.min(P.ktCap, P.ktT * Math.pow(P.ktTG, l)) * Math.max(.4, 1 - (b.rtime || 0))) };
  }
  function ktCan(st, k) {
    var n = KTN[k]; if (!n) return 'yok'; var t = ktState(st), m = matState(st), l = ktLv(st, k);
    if (l >= P.ktMax) return 'en üst'; if (n.prev && ktLv(st, n.prev) < 3) return 'kilit'; if (t.q) return 'meşgul';
    var c = ktCost(st, k); if (st.akce < c.akce) return 'akçe'; if (m.tuy < c.tuy || m.pos < c.pos || m.tas < c.tas) return 'malzeme'; return '';
  }
  function ktStart(st, k, now) {
    if (ktCan(st, k)) return false; var c = ktCost(st, k), m = matState(st); now = now || Date.now();
    st.akce -= c.akce; m.tuy -= c.tuy; m.pos -= c.pos; m.tas -= c.tas;
    ktState(st).q = { k: k, st: now, end: now + c.secs * 1000, c: { akce: c.akce, tuy: c.tuy, pos: c.pos, tas: c.tas } }; dAdd(st, 'kt', 1); return true;
  }
  function ktCancel(st) { var t = ktState(st), q = t.q; if (!q) return false; var m = matState(st); st.akce += q.c.akce || 0; m.tuy += q.c.tuy || 0; m.pos += q.c.pos || 0; m.tas += q.c.tas || 0; t.q = null; return true; } // tam iade
  function ktTick(st, now) { var t = ktState(st), q = t.q; if (!q || (now || Date.now()) < q.end) return null; t.lv[q.k] = (t.lv[q.k] || 0) + 1; t.q = null; return { k: q.k, lv: t.lv[q.k] }; }
  function rollMat(st, R, foe, b) {
    var mt = b.mTuy || 0, mp = b.mPos || 0, pt = (1 + mt) / (2 + mt + mp);   // araştırma: tüy/post şansı, gök taşı şansı
    var ch = foe.big ? P.mBig : foe.boss ? P.mBoss : foe.kervan ? P.mKv : P.mFoe; ch *= 1 + (b.mat || 0) + (mt + mp) / 2; if (R() >= ch) return [];
    var m = matState(st), out = [], tp = function () { return R() < pt ? 'tuy' : 'pos'; };
    if (foe.big) { out = ['tas', tp(), tp()]; if (R() < (b.mTas || 0)) out.push('tas'); }
    else if (foe.kervan) out = ['tas'];
    else if (foe.boss) { out = [tp()]; if (R() < .25 * (1 + (b.mTas || 0))) out.push('tas'); }
    else out = [tp()];
    out.forEach(function (k) { m[k]++; }); return out;
  }
  KY.MAT = MAT; KY.MBY = MBY; KY.KT = KT; KY.KTN = KTN; KY.ktState = ktState; KY.matState = matState; KY.ktLv = ktLv; KY.ktCost = ktCost; KY.ktCan = ktCan; KY.ktStart = ktStart; KY.ktCancel = ktCancel; KY.ktTick = ktTick; KY.rollMat = rollMat;
  /* ---------- Bey Araştırması (6.12): Whiteout Survival "Araştırma Merkezi" uyarlaması ----------
     3 ağaç: Savaş, Büyüme, Ekonomi. Düğümler kademe sıralarında; sıra, rekor dalgayla açılır (WOS'ta Araştırma Merkezi seviyesi).
     Önkoşul: bağlı önceki düğüm(ler) belli seviyede. Aynı anda tek araştırma (Kut Ağacı'ndan ayrı kuyruk).
     Bedel: akçe + erime puanı (Bey'in demiri) + üst sıralarda gök taşı + süre. Anında bitirme yok, iptal tam iade. */
  P.rsAk = 60; P.rsAkG = 1.3; P.rsRowG = 1.25; P.rsDm = 6; P.rsDmG = 1.2; P.rsT = 300; P.rsTG = 1.4; P.rsRowT = 1.5;
  var RSG = [1, 10, 20, 35, 50, 70, 90, 120, 150, 180];   // sıra kapısı: bu dalgaya ulaşılınca açılır
  // düğüm: [anahtar, ad, sıra, sütun 0-2, etkiler [[alan, sv başına]], en üst sv, önkoşul [[anahtar, sv]], resim]
  var RS = [
    { k: 'sv', n: 'Savaş', d: 'Takımın saldırı, can, savunma ve Bey', nd: [
      ['sv1', 'Silah Hazırlığı I', 0, 1, [['atk', .01]], 5, [], 'ikon_guc'],
      ['sv2', 'Öncü Zırhı I', 1, 0, [['onDef', .03]], 5, [['sv1', 2]], 'ikon_kalkan'],
      ['sv3', 'Akıncı Zırhı I', 1, 1, [['akDef', .03]], 5, [['sv1', 2]], 'esya_govde'],
      ['sv4', 'Okçu Zırhı I', 1, 2, [['okDef', .03]], 5, [['sv1', 2]], 'esya_kafa'],
      ['sv5', 'Hayatta Kalma I', 2, 1, [['hp', .01]], 5, [['sv2', 2], ['sv3', 2], ['sv4', 2]], 'ky/sk_y_on'],
      ['sv6', 'Öncü Bileme I', 3, 0, [['onAtk', .03]], 5, [['sv5', 2]], 'ky/sk_w_on'],
      ['sv7', 'Akıncı Bileme I', 3, 1, [['akAtk', .03]], 5, [['sv5', 2]], 'ky/sk_w_ak'],
      ['sv8', 'Keskin Nişan I', 3, 2, [['okAtk', .03]], 5, [['sv5', 2]], 'ky/sk_w_ok'],
      ['sv9', 'Alay Genişletme I', 4, 1, [['beyA', .05]], 5, [['sv6', 3], ['sv7', 3], ['sv8', 3]], 'dekor_bayrak_kirmizi'],
      ['sv10', 'Yakın Dövüş I', 5, 0, [['onHp', .03], ['akHp', .03]], 5, [['sv9', 2]], 'ky/sk_t_on'],
      ['sv11', 'Atış Düzeni I', 5, 2, [['okHp', .03], ['kamHp', .03]], 5, [['sv9', 2]], 'ky/sk_t_ok'],
      ['sv12', 'Ölümcül Vuruş I', 6, 0, [['critD', .05]], 5, [['sv10', 3]], 'ky/sk_big'],
      ['sv13', 'Kam Muhafızları I', 6, 1, [['kamAtk', .03], ['heal', .02]], 5, [['sv10', 3], ['sv11', 3]], 'ky/sk_w_kam'],
      ['sv14', 'Karşılık Taktiği I', 6, 2, [['crit', .005]], 5, [['sv11', 3]], 'ky/sk_t_ak'],
      ['sv15', 'Silah Hazırlığı II', 7, 1, [['atk', .02]], 5, [['sv12', 3], ['sv13', 3], ['sv14', 3]], 'ikon_guc'],
      ['sv16', 'Kalkan Düzeni', 8, 0, [['def', .02]], 5, [['sv15', 3]], 'ky/sk_shield'],
      ['sv17', 'Hayatta Kalma II', 8, 2, [['hp', .02]], 5, [['sv15', 3]], 'ky/sk_y_on'],
      ['sv18', 'Hücum Teknikleri', 9, 1, [['atk', .03]], 10, [['sv16', 5], ['sv17', 5]], 'ky/sk_aoe']] },
    { k: 'by', n: 'Büyüme', d: 'Araştırma hızı, beceriler, Bey çantası ve yükseltme', nd: [
      ['by1', 'Otağ Genişletme I', 0, 0, [['bag', 2]], 5, [], 'dekor_cadir'],
      ['by2', 'Revir Genişletme I', 0, 2, [['hp', .01]], 5, [], 'bina_sifa_t4'],
      ['by3', 'Alet Geliştirme I', 1, 1, [['rtime', .02]], 5, [['by1', 1], ['by2', 1]], 'bina_demirci_t4'],
      ['by4', 'Eğitmen Aletleri I', 2, 0, [['energy', .01]], 5, [['by3', 2]], 'bina_kisla_t4'],
      ['by5', 'Sargı I', 2, 2, [['heal', .03]], 5, [['by3', 2]], 'ky/sk_heal'],
      ['by6', 'Komuta Taktikleri I', 3, 1, [['bsk', .05]], 3, [['by4', 2], ['by5', 2]], 'dekor_bayrak_mavi'],
      ['by7', 'Ustalık I', 4, 0, [['upc', .04]], 5, [['by6', 1]], 'ikon_demir'],
      ['by8', 'Alet Geliştirme II', 4, 2, [['rtime', .02]], 5, [['by6', 1]], 'bina_demirci_t4'],
      ['by9', 'Otağ Genişletme II', 5, 0, [['bag', 3]], 5, [['by7', 3]], 'dekor_cadir'],
      ['by10', 'Eğitmen Aletleri II', 5, 2, [['energy', .015]], 5, [['by8', 3]], 'bina_kisla_t4'],
      ['by11', 'Rüzgâr Eğitimi', 6, 1, [['speed', .01]], 5, [['by9', 2], ['by10', 2]], 'ikon_enerji'],
      ['by12', 'Komuta Taktikleri II', 7, 0, [['bsk', .05]], 3, [['by11', 3]], 'dekor_bayrak_mavi'],
      ['by13', 'Sargı II', 7, 2, [['heal', .04]], 5, [['by11', 3]], 'ky/sk_heal'],
      ['by14', 'Ustalık II', 8, 1, [['upc', .04]], 5, [['by12', 2], ['by13', 3]], 'ikon_demir'],
      ['by15', 'Alet Geliştirme III', 9, 1, [['rtime', .03]], 5, [['by14', 3]], 'bina_demirci_t4']] },
    { k: 'ek', n: 'Ekonomi', d: 'Akçe, ganimet, malzeme, erime puanı', nd: [
      ['ek1', 'Akçe Çıktısı I', 0, 1, [['gold', .03]], 5, [], 'kafile'],
      ['ek2', 'Kartal Avcılığı I', 1, 0, [['mTuy', .08]], 5, [['ek1', 2]], 'ky/sk_y_ok'],
      ['ek3', 'Kurt Avcılığı I', 1, 2, [['mPos', .08]], 5, [['ek1', 2]], 'bina_avci_t4'],
      ['ek4', 'Hazine Avı I', 2, 1, [['loot', .01]], 5, [['ek2', 2], ['ek3', 2]], 'sandik'],
      ['ek5', 'Ocak Ustalığı I', 3, 0, [['melt', .05]], 5, [['ek4', 2]], 'ikon_erime'],
      ['ek6', 'Bey Hazinesi I', 3, 2, [['bdrop', .05]], 5, [['ek4', 2]], 'esya_kupe'],
      ['ek7', 'Akçe Çıktısı II', 4, 1, [['gold', .04]], 5, [['ek5', 2], ['ek6', 2]], 'kafile'],
      ['ek8', 'Gök Taşı Arayıcılığı', 5, 0, [['mTas', .1]], 5, [['ek7', 2]], 'ikon_kutsal_yer'],
      ['ek9', 'Bilge Kitaplar I', 5, 2, [['kit', .08]], 5, [['ek7', 2]], 'tuketim_kitap'],
      ['ek10', 'Hazine Avı II', 6, 1, [['loot', .015]], 5, [['ek8', 2], ['ek9', 2]], 'sandik'],
      ['ek11', 'Kartal Avcılığı II', 7, 0, [['mTuy', .1]], 5, [['ek10', 3]], 'ky/sk_y_ok'],
      ['ek12', 'Kurt Avcılığı II', 7, 2, [['mPos', .1]], 5, [['ek10', 3]], 'bina_avci_t4'],
      ['ek13', 'Akçe Çıktısı III', 8, 1, [['gold', .05]], 5, [['ek11', 3], ['ek12', 3]], 'kafile'],
      ['ek14', 'Ocak Ustalığı II', 9, 1, [['melt', .06]], 5, [['ek13', 3]], 'bina_ocak_t4']] }
  ], RSN = {}, RSL = [];
  RS.forEach(function (tr) { tr.nd = tr.nd.map(function (a) { var n = { k: a[0], n: a[1], r: a[2], c: a[3], e: a[4], mx: a[5], req: a[6], im: a[7], tr: tr.k }; RSN[n.k] = n; RSL.push(n); return n; }); });
  // etki adları (arayüz); düz (yüzde olmayan) etkiler: bag
  var RSD = { rtime: 1, upc: 1 }, RSF = { bag: 1 };   // RSD: azaltan etki (−%), RSF: düz sayı
  var RSE = { atk: 'Takım saldırısı', hp: 'Takım canı', def: 'Takım savunması', onDef: 'Öncü savunması', akDef: 'Akıncı savunması', okDef: 'Okçu savunması',
    onAtk: 'Öncü saldırısı', akAtk: 'Akıncı saldırısı', okAtk: 'Okçu saldırısı', kamAtk: 'Kam saldırısı', onHp: 'Öncü canı', akHp: 'Akıncı canı', okHp: 'Okçu canı', kamHp: 'Kam canı',
    beyA: 'Bey saldırısı', critD: 'Kritik hasarı', crit: 'Kritik şansı', heal: 'İyileştirme', bag: 'Bey çanta yeri', rtime: 'Araştırma süresi', energy: 'Beceri dolumu',
    bsk: 'Bey becerileri', upc: 'Bey eşya yükseltme bedeli', speed: 'Saldırı hızı', gold: 'Akçe', mTuy: 'Kartal tüyü şansı', mPos: 'Kurt postu şansı', mTas: 'Gök taşı şansı',
    loot: 'Eşya şansı', melt: 'Erime puanı', bdrop: 'Bey eşyası şansı', kit: 'Kitap şansı' };
  function rsState(st) { var r = st.brs; if (!r || typeof r !== 'object' || Array.isArray(r)) r = st.brs = { lv: {}, q: null }; /* st.rs sıfırlama işareti; araştırma st.brs'de */ if (!r.lv || typeof r.lv !== 'object' || Array.isArray(r.lv)) r.lv = {}; if (r.q === undefined) r.q = null; return r; }
  function rsLv(st, k) { return rsState(st).lv[k] || 0; }
  function rsVal(st, s) { var lv = rsState(st).lv, v = 0; RSL.forEach(function (n) { var l = lv[n.k]; if (l) n.e.forEach(function (e) { if (e[0] === s) v += l * e[1]; }); }); return v; }
  function rsBonus(st, b) { var lv = rsState(st).lv; RSL.forEach(function (n) { var l = lv[n.k]; if (l) n.e.forEach(function (e) { b[e[0]] = (b[e[0]] || 0) + l * e[1]; }); }); }
  function rsDone(st) { var lv = rsState(st).lv; return RSL.reduce(function (a, n) { return a + Math.min(n.mx, lv[n.k] || 0); }, 0); }
  function rsMax() { return RSL.reduce(function (a, n) { return a + n.mx; }, 0); }
  function rsCost(st, k, b) {
    var n = RSN[k], l = rsLv(st, k), r = n.r; b = b || bonus(st);
    return { akce: Math.floor(goldPerKill(Math.max(1, (st.maxWave || 1) - 1)) * P.rsAk * Math.pow(P.rsRowG, r) * Math.pow(P.rsAkG, l)),
      dm: Math.ceil(P.rsDm * (1 + r) * Math.pow(P.rsDmG, l)), tas: r >= 5 ? Math.ceil((r - 4) * (1 + l) / 3) : 0,
      secs: Math.round(Math.min(P.ktCap, P.rsT * Math.pow(P.rsRowT, r) * Math.pow(P.rsTG, l)) * Math.max(.4, 1 - (b.rtime || 0))) };
  }
  // neden yapılamaz: '' = yapılabilir
  function rsCan(st, k, b) {
    var n = RSN[k]; if (!n) return 'yok'; var l = rsLv(st, k);
    if (l >= n.mx) return 'en üst'; if ((st.maxWave || 1) < RSG[n.r]) return 'dalga';
    for (var i = 0; i < n.req.length; i++) if (rsLv(st, n.req[i][0]) < n.req[i][1]) return 'kilit';
    if (rsState(st).q) return 'meşgul';
    var c = rsCost(st, k, b), m = matState(st); if (st.akce < c.akce) return 'akçe'; if ((st.bey.demir || 0) < c.dm) return 'erime'; if (m.tas < c.tas) return 'taş'; return '';
  }
  function rsStart(st, k, now) {
    if (rsCan(st, k)) return false; var c = rsCost(st, k), m = matState(st); now = now || Date.now();
    st.akce -= c.akce; st.bey.demir -= c.dm; m.tas -= c.tas;
    rsState(st).q = { k: k, st: now, end: now + c.secs * 1000, c: { akce: c.akce, dm: c.dm, tas: c.tas } }; dAdd(st, 'kt', 1); return true;
  }
  function rsCancel(st) { var r = rsState(st), q = r.q; if (!q) return false; var m = matState(st); st.akce += q.c.akce || 0; st.bey.demir += q.c.dm || 0; m.tas += q.c.tas || 0; r.q = null; return true; } // tam iade
  function rsTick(st, now) { var r = rsState(st), q = r.q; if (!q || (now || Date.now()) < q.end) return null; r.lv[q.k] = (r.lv[q.k] || 0) + 1; r.q = null; return { k: q.k, lv: r.lv[q.k] }; }
  // yapılabilecek bir araştırma var mı (rozet için; bonus bir kez hesaplanır)
  function rsAny(st) { if (rsState(st).q) return false; var b = bonus(st); for (var i = 0; i < RSL.length; i++) if (!rsCan(st, RSL[i].k, b)) return true; return false; }
  function bagCap(st) { return BAG + Math.floor(rsVal(st, 'bag')); }
  KY.RS = RS; KY.RSN = RSN; KY.RSL = RSL; KY.RSG = RSG; KY.RSE = RSE; KY.RSD = RSD; KY.RSF = RSF; KY.rsState = rsState; KY.rsLv = rsLv; KY.rsVal = rsVal; KY.rsCost = rsCost; KY.rsCan = rsCan; KY.rsStart = rsStart;
  KY.rsCancel = rsCancel; KY.rsTick = rsTick; KY.rsAny = rsAny; KY.rsDone = rsDone; KY.rsMax = rsMax; KY.bagCap = bagCap;

  function lootFor(st, B, foe) {
    var b = B.b, g = goldPerKill(B.wave, b) * (foe.big ? 30 : foe.boss ? 12 : foe.kervan ? 10 : 1), drops = rollDrops(B.R, B.wave, foe, b, st.maxWave), ups = [];
    st.akce = fin(st.akce + g, st.akce); st.kills++;
    drops.forEach(function (d) { var u = addItem(st, d.k, d.p); d.lv = st.items[d.k].lv; d.src = foe.big ? 'Büyük Boss' : foe.boss ? 'Boss' : foe.kervan ? 'Kervan' : foe.n; if (u) ups.push({ k: d.k, lv: d.lv }); });
    st.drops += drops.length; dAdd(st, 'kill', 1); dAdd(st, 'drop', drops.length); if (foe.boss) { st.bosses++; dAdd(st, 'boss', 1); }
    var bey = [], kit = [];
    if (!foe.kervan && B.R() < (foe.big ? P.beyBig : foe.boss ? P.beyBoss : P.beyDrop * (1 + b.loot)) * (1 + (b.bdrop || 0))) bey.push(beyGain(st, mkBeyItem(B.R, B.wave, foe.big ? BDROP.big : foe.boss ? BDROP.boss : BDROP.foe)));
    if (foe.boss && B.R() < (foe.big ? P.kitBig : P.kitBoss) * (1 + (b.kit || 0))) { var bk = rollBook(B.R); st.bey.kit[bk] = (st.bey.kit[bk] || 0) + 1; kit.push(bk); }
    var hb = [], cards = [];
    if (B.R() < (foe.big ? P.hbBig : foe.boss ? P.hbBoss : P.hbFoe) * (1 + (b.kit || 0))) hb.push(rollBookFor(st, B.R));
    if (!foe.kervan && B.R() < (foe.big ? P.cBig : foe.boss ? P.cBoss : P.cFoe)) cards.push(rollCard(st, B.R));
    var mat = rollMat(st, B.R, foe, b);
    return { g: g, drops: drops, ups: ups, bey: bey, kit: kit, hb: hb, cards: cards, mat: mat };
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
    var rep = { secs: secs, mode: mode, kills: 0, g: 0, items: {}, ups: 0, tug: 0, waves: 0, lost: 0, w0: st.wave, mx0: st.maxWave, bosses: 0, ext: 0, bey: 0, beyQ: 0, kit: 0, hb: 0, cards: 0 };
    if (mode === 'ciftlik') st.auto = false;
    while (T < secs && n < OFF_WAVES) {
      n++;
      var B = newBattle(st, Math.floor(R() * 4294967295) + 1), w = st.wave, k0 = rep.kills, g0 = rep.g, it0 = {}, guard = 0;
      Object.keys(rep.items).forEach(function (k) { it0[k] = rep.items[k]; });
      while (!B.done && guard++ < 20000) {
        step(B, OFF_DT);
        for (var i = 0; i < B.ev.length; i++) { var e = B.ev[i]; if (e.t === 'die' && e.b.side === 1) { var L = lootFor(st, B, e.b); rep.kills++; rep.g += L.g; if (e.b.boss) rep.bosses++; rep.ups += L.ups.length; rep.bey += L.bey.length; rep.kit += L.kit.length; rep.hb += L.hb.length; rep.cards += L.cards.length; rep.mat = (rep.mat || 0) + L.mat.length; L.bey.forEach(function (x) { rep.beyQ = Math.max(rep.beyQ, x.q); }); L.drops.forEach(function (d) { rep.items[d.k] = (rep.items[d.k] || 0) + d.p; }); } }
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
      var nb = Math.min(300, Math.round(kk * P.beyDrop)), fw = win[win.length - 1].w;
      var nm = Math.min(400, Math.round(kk * P.mFoe * (1 + (bonus(st).mat || 0)))), mm = matState(st); for (var j3 = 0; j3 < nm; j3++) { mm[R() < .5 ? 'tuy' : 'pos']++; } rep.mat = (rep.mat || 0) + nm;
      var nh = Math.min(200, Math.round(kk * P.hbFoe)), nc = Math.min(200, Math.round(kk * P.cFoe)); for (var j2 = 0; j2 < nh; j2++) { rollBookFor(st, R); rep.hb++; } for (j2 = 0; j2 < nc; j2++) { rollCard(st, R); rep.cards++; }
      for (var j = 0; j < nb; j++) { var bi = beyGain(st, mkBeyItem(R, fw, BDROP.foe)); rep.bey++; rep.beyQ = Math.max(rep.beyQ, bi.q); }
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
      var asl = 0, an = 0; st.team.forEach(function (k) { hsOf(st, k).l.forEach(function (v) { asl += v; an++; }); }); asl = Math.max(1, Math.round((an ? asl / an : 1) * f));
      out.push({ bf: f * (.9 + R() * .2), items: its, n: bn + ' Gölgesi', pts: Math.max(0, Math.round(ar.pts + (j - 1) * 60 + (R() - .5) * 40)), heroes: keys.map(function (k, i) { return { k: k, lv: lo, st: sts[i], sl: asl }; }), pow: Math.round(pw(lo)) });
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
    st.team.forEach(function (k, i) { us.push(heroUnit(st, k, i, R, b, 0)); });
    o.heroes.forEach(function (x, i) { var q = x.sl || 1; us.push(heroUnit(st, x.k, i, R, b, 1, x, [q, q, q, q, q])); });
    var b0 = beyUnit(st, 0, R), b1 = beyUnit(st, 1, R, o.bf || 1); if (b0) us.push(b0); if (b1) { b1.n = o.n.replace(' Gölgesi', '') + ' Beyi'; b1.img = BPORT[(o.n.length) % BPORT.length]; us.push(b1); }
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
     dalga sıfırlanır, kahraman seviyesi 50'nin katına iner (50, 100…), kalıcı Kut kazanılır.
     Her Kut tüm güce ve akçeye +%5. Eşyalar, yıldızlar, kartlar, tuğ ve rekor kalır. Dalga 60'tan sonra açılır. */
  // w = gerçekten TAMAMLANAN en yüksek dalga (rekor = maxWave − 1; maxWave sıradaki açık dalgadır). İlk doğuş Dalga 60 bitince açılır.
  function kutFor(w) { return w < 60 ? 0 : Math.floor(Math.pow((w - 40) / 10, P.kutE)); }
  function kutGain(st) { return Math.max(0, kutFor((st.maxWave || 1) - 1) - (st.kut || 0)); } // toplam kazanılmışa göre: rekor ilerlemeden tekrar doğuş Kut vermez
  function rebirth(st) {
    var g = kutGain(st); if (g <= 0) return 0;
    st.kut = (st.kut || 0) + g; st.rebirths = (st.rebirths || 0) + 1; st.wave = 1; st.akce = 30; st.auto = true;
    Object.keys(st.heroes).forEach(function (k) { var h = st.heroes[k]; h.lv = Math.max(1, Math.floor(h.lv / 50) * 50); }); // 50'de bir sabitlenir (kullanıcı 4.12)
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
  function dAdd(st, k, n) { if (!n) return; var g = dCheck(st); g.c[k] = (g.c[k] || 0) + n; var w = wCheck(st); w.c[k] = (w.c[k] || 0) + n; }
  /* ---------- Haftalık Sefer (4.12): haftada bir yenilenir, büyük tuğ ---------- */
  var WEEKLY = [
    { k: 'kill', n: 'Canavar kes', need: 5000, rw: { tug: 3 } },
    { k: 'boss', n: 'Boss yen', need: 25, rw: { tug: 3 } },
    { k: 'lv', n: 'Seviye kazandır', need: 300, rw: { tug: 3 } },
    { k: 'yurt', n: 'Yurt seferi kazan', need: 15, rw: { tug: 4 } },
    { k: 'sk', n: 'Beceri +1 bas', need: 10, rw: { tug: 4 } },
    { k: 'zd', n: 'Zindan geç', need: 15, rw: { tug: 3 } },
    { k: 'ar', n: 'Er Meydanı savaşı', need: 20, rw: { tug: 3 } },
    { k: 'kule', n: 'Kulede kat çık', need: 5, rw: { tug: 3 } }
  ];
  var WEEKLY_ALL = { tug: 12 };
  function weekNo(now) { return Math.floor((dayNo(now) + 3) / 7); } // pazartesi başlar
  function wCheck(st, now) { var w = weekNo(now); if (!st.wk || st.wk.w !== w) st.wk = { w: w, c: {}, got: {} }; return st.wk; }
  function weeklies(st, now) { var g = wCheck(st, now); return WEEKLY.map(function (q) { var v = Math.min(q.need, g.c[q.k] || 0); return { k: q.k, n: q.n, need: q.need, v: v, done: v >= q.need, got: !!g.got[q.k], rw: q.rw }; }); }
  function weeklyClaim(st, k, now) {
    var g = wCheck(st, now), L = weeklies(st, now), r;
    if (k === 'all') { if (g.got.all || !L.every(function (x) { return x.got; })) return null; g.got.all = 1; r = WEEKLY_ALL; }
    else { var q = L.filter(function (x) { return x.k === k; })[0]; if (!q || !q.done || q.got) return null; g.got[k] = 1; r = q.rw; }
    st.tug += r.tug; return { tug: r.tug, akce: 0 };
  }
  KY.dAdd = dAdd; KY.WEEKLY = WEEKLY; KY.WEEKLY_ALL = WEEKLY_ALL; KY.weekNo = weekNo; KY.weeklies = weeklies; KY.weeklyClaim = weeklyClaim;
  function dailies(st, now) { var g = dCheck(st, now); return DAILY.map(function (q) { var v = Math.min(q.need, g.c[q.k] || 0); return { k: q.k, n: q.n, need: q.need, v: v, done: v >= q.need, got: !!g.got[q.k], rw: q.rw }; }); }
  function dailyClaim(st, k, now) {
    var g = dCheck(st, now), L = dailies(st, now), r;
    if (k === 'all') { if (g.got.all || !L.every(function (x) { return x.got; })) return null; g.got.all = 1; r = rwVal(st, DAILY_ALL); }
    else { var q = L.filter(function (x) { return x.k === k; })[0]; if (!q || !q.done || q.got) return null; g.got[k] = 1; r = rwVal(st, q.rw); }
    st.tug += r.tug; st.akce += r.akce; return r;
  }

  /* ---------- hız: en fazla 3× (kullanıcı 3.12: oyun çok hızlıydı); otomatik mod güç oranına göre ---------- */
  function speedCap(st) { return P.maxSpeed; }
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
    st.team.forEach(function (k, i) { us.push(heroUnit(st, k, i, R, b, 0)); });
    foes.forEach(function (f, i) { us.push(unit(1, f, { slot: i, front: ROLE[f.ro].front || f.boss, sk: f.boss ? { n: 'Kükreme', t: 'aoe', v: 1.2 } : null }, R)); });
    var by = beyUnit(st, 0, R); if (by) us.push(by);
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
  /* ---------- Destan Bölümleri (6.12): 12 bölüm × 10 aşama; her aşama bir kez ödül, 5. aşama tuğ+kitap, 10. aşama bölüm sandığı ---------- */
  var BOLUM = ['Ergenekon’dan Çıkış', 'Oğuz Kağan', 'Alp Er Tunga', 'Göktürk Yazıtları', 'Ötüken', 'Dede Korkut', 'Manas', 'Köroğlu', 'Altay Dağları', 'Tanrı Dağı', 'Bozkurt Yolu', 'Gök Tengri'];
  var BOL_TH = ['dag', 'bozkir', 'kis', 'orman'];
  function bolState(st) { if (!st.bol || typeof st.bol !== 'object') st.bol = { g: 1 }; st.bol.g = Math.max(1, Math.min(BOLUM.length * 10 + 1, Math.floor(+st.bol.g || 1))); return st.bol; }
  function bolWave(g) { return Math.round(15 + g * 8); } // 6.12 hardcore: önce 6+5,5g
  P.bolHp = 2.5; P.bolAtk = 1.6; // bölüm canavarları dalgadakinden çok daha sert
  function bolPrize(st, g) { var w = bolWave(g), s = (g - 1) % 10 + 1; return { akce: Math.floor(goldPerKill(w) * 20), mat: s === 10 ? 'tas' : g % 2 ? 'tuy' : 'pos', tug: s === 10 ? 5 : s === 5 ? 2 : 0, book: s === 5 || s === 10, card: s === 10, tas: s === 10 ? 2 : 0, bk: s === 10 }; }
  function bolBattle(st) {
    var b = bolState(st), g = b.g; if (g > BOLUM.length * 10) return null; var w = bolWave(g), R = rng(g * 7331 + 5), c = Math.floor((g - 1) / 10);
    var fs = waveFoes(w, R, g % 10 === 0); fs.forEach(function (f) { f.hp *= P.bolHp; f.atk *= P.bolAtk; f.def *= 1.5; });
    return challengeBattle(st, fs, 45, { mode: 'bol', g: g, wave: w, theme: BOL_TH[c % 4], seed: g * 7331 + 5 });
  }
  function bolEnd(st, B) {
    if (B.done !== 1) return { won: false, g: B.g };
    var b = bolState(st), p = bolPrize(st, B.g), R = rng(B.g * 97 + 3), m = matState(st), r = { won: true, g: B.g, prize: p, akce: p.akce, tug: p.tug };
    st.akce = fin(st.akce + p.akce, st.akce); st.tug += p.tug; m[p.mat] += p.tas || 1;
    if (p.book) r.book = rollBookFor(st, R);
    if (p.card) r.card = rollCard(st, R);
    if (p.bk) { var bk = rollBook(R); st.bey.kit[bk] = (st.bey.kit[bk] || 0) + 1; r.bk = bk; }
    if (B.g === b.g) b.g++; dAdd(st, 'bol', 1); return r;
  }
  KY.BOLUM = BOLUM; KY.bolState = bolState; KY.bolWave = bolWave; KY.bolPrize = bolPrize; KY.bolBattle = bolBattle; KY.bolEnd = bolEnd;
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
    else { var own = Object.keys(st.heroes), team = st.team, got = {}; for (var i = 0; i < 2; i++) { var k = R() < .6 ? team[Math.floor(R() * team.length)] : own[Math.floor(R() * own.length)]; st.heroes[k].kart++; got[k] = (got[k] || 0) + 1; } r.cards = got; }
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
    while (e.got < EB_TIERS.length && e.tot >= e.base * EB_TIERS[e.got]) { var p = ebPrize(e.got); st.tug += p.tug; rndItems(st, R, p.epic, [0, 0, 1]); if (R() < .3) { p.kit = rollBook(R); st.bey.kit[p.kit] = (st.bey.kit[p.kit] || 0) + 1; } got.push(p); e.got++; }
    return { dmg: dmg, tot: e.tot, got: got };
  }

  /* ---------- ETKİNLİKLER (6.12): Yedi Gün Toyu, Harami Baskını, Av Mevsimi, Bilge Sınavı, Kurgan Kazısı, Ulak Seferleri, Kımız Şöleni ----------
     Hiçbir hak birikmez (günlük/haftalık yenilenir). Para yok; ödüller emekle. Bize özgü: Bilge Sınavı (Türk tarihi/mitolojisi), Kurgan Kazısı + Kurgan Müzesi (eserler kalıcı küçük bonus). */
  function gpkNow(st) { return goldPerKill(Math.max(1, (st.maxWave || 1) - 1)); }
  function rMat(R) { var x = R(); return x < .45 ? 'tuy' : x < .9 ? 'pos' : 'tas'; }
  function shuf(a, R) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // ortak ödül: a (akçe çarpanı) · tug · mat {k:n} · matN (rastgele malzeme) · book (kahraman kitabı) · card · bk (Bey kitabı)
  function giveRw(st, rw, R) {
    var r = { akce: 0, tug: 0, mat: {}, books: [], cards: [], bk: [] }, m = matState(st), i, k;
    if (rw.a) { r.akce = Math.floor(gpkNow(st) * rw.a); st.akce = fin(st.akce + r.akce, st.akce); }
    if (rw.ak) { r.akce += rw.ak; st.akce = fin(st.akce + rw.ak, st.akce); }   // sabit akçe
    if (rw.tt) { r.tug += rw.tt; st.tug += rw.tt; }                             // tam tuğ (yarıya inmez)
    if (rw.tug) { var tk = fin(st.tugK, 0) + rw.tug * P.etkTug, tw = Math.floor(tk + 1e-9); r.tug += rw.tug * P.etkTug; st.tug += tw; st.tugK = Math.max(0, tk - tw); }
    if (rw.mat) Object.keys(rw.mat).forEach(function (x) { m[x] += rw.mat[x]; r.mat[x] = (r.mat[x] || 0) + rw.mat[x]; });
    for (i = 0; i < (rw.matN || 0); i++) { k = rMat(R); m[k]++; r.mat[k] = (r.mat[k] || 0) + 1; }
    for (i = 0; i < (rw.book || 0); i++) if (ownedKeys(st).length) r.books.push(rollBookFor(st, R));
    for (i = 0; i < (rw.card || 0); i++) r.cards.push(rollCard(st, R));
    for (i = 0; i < (rw.bk || 0); i++) { k = rollBook(R); st.bey.kit[k] = (st.bey.kit[k] || 0) + 1; r.bk.push(k); }
    return r;
  }
  P.etkTug = .5; // 6.12: kullanıcı isteğiyle etkinlik tuğları yarıya; yarım tuğ st.tugK'da birikir, iki yarım = 1 tuğ
  function seedOf(s) { return s || (Date.now() & 0x7fffffff); }

  // 1) Yedi Gün Toyu: her yeni gün bir sofra; kaçan gün birikmez, sıra kaldığı yerden sürer
  // 6.12 (kullanıcı): sürekli döngü; 1. gün sabit 1 milyon akçe, Toy tuğları 10 katı (etkinlik yarılamasından muaf)
  var TOY = [{ ak: 1e6 }, { tt: 10 }, { book: 2 }, { mat: { tas: 2 } }, { card: 2 }, { a: 600, tt: 10 }, { card: 3, tt: 15, bk: 1 }];
  function toyState(st) { var t = st.toy; if (!t || typeof t !== 'object') t = st.toy = { i: 0, d: -1, c: 0 }; t.i = Math.max(0, Math.min(6, Math.floor(+t.i || 0))); return t; }
  function toyCan(st, now) { return dayNo(now) > toyState(st).d; }
  function toyClaim(st, now, seed) {
    var t = toyState(st), d = dayNo(now); if (d <= t.d) return null;
    var i = t.i, r = giveRw(st, TOY[i], rng(seedOf(seed))); r.day = i; t.d = d; t.i = (i + 1) % 7; if (!t.i) t.c = (t.c || 0) + 1; return r;
  }

  // 2) Harami Baskını: kervanı haramilere karşı savun. 40 sn içinde dalga dalga gelirler, her dalga daha sert. Günde 3 hak.
  var HR_DAILY = 3, HR_LIM = 40;
  function hrState(st, now) { var d = dayNo(now), o = st.hr; if (!o || typeof o !== 'object' || o.day !== d) st.hr = { day: d, left: HR_DAILY, best: (o && o.best) || 0, clr: 0 }; return st.hr; }
  function hrWave(st) { return Math.max(3, (st.maxWave || 1) - 8); }
  function hrFoes(st, hw, R) { return waveFoes(hrWave(st) + hw * 3, R, false).map(function (f) { f.n = 'Harami'; return f; }); }
  function hrBattle(st, seed) {
    var h = hrState(st); if (h.left <= 0) return null; h.left--;
    var s = seedOf(seed), R = rng(s);
    return challengeBattle(st, hrFoes(st, 0, R), HR_LIM, { mode: 'hr', hw: 0, kl: 0, wave: hrWave(st), theme: 'bozkir', seed: s });
  }
  // dalga temizlenince arayüz çağırır: ölüleri kaldır, yenisini getir (süre sürer)
  function hrNext(B) {
    if (B.mode !== 'hr' || B.done !== 1 || B.t >= B.lim) return false;
    B.kl += B.u.filter(function (u) { return u.side === 1 && !u.alive; }).length; B.hw++;
    B.u = B.u.filter(function (u) { return u.side === 0 || u.alive; });
    var fs = waveFoes(B.wave + B.hw * 3, B.R, false);
    fs.forEach(function (f, i) { f.n = 'Harami'; B.u.push(unit(1, f, { slot: i, front: ROLE[f.ro].front }, B.R)); });
    B.done = 0; return true;
  }
  function hrEnd(st, B) {
    var h = hrState(st), kills = (B.kl || 0) + B.u.filter(function (u) { return u.side === 1 && !u.alive; }).length, waves = (B.hw || 0) + (B.done === 1 ? 1 : 0);
    var rw = { a: 12 * kills + 40 * waves, matN: Math.floor(waves / 2) }, first = waves >= 3 && !h.clr; if (first) { rw.tug = 1; h.clr = 1; }
    var r = giveRw(st, rw, B.R); r.kills = kills; r.waves = waves; r.rec = waves > h.best; h.best = Math.max(h.best, waves); dAdd(st, 'hr', 1); return r;
  }

  // 3) Av Mevsimi: haftalık puan yolu. Puanlar haftanın işlerinden gelir; 10 kademe.
  var AV_PTS = { kill: .01, boss: 4, yurt: 8, bol: 8, zd: 5, kule: 8, eb: 6, ar: 4, hr: 6, sk: 3, kt: 10, kz: 2, bs: 3 };
  var AV_T = [40, 100, 180, 280, 400, 550, 720, 920, 1150, 1400];
  var AV_RW = [{ a: 150 }, { matN: 2 }, { tug: 2 }, { book: 1 }, { a: 400 }, { tug: 3 }, { card: 2 }, { matN: 4, tug: 2 }, { book: 2, bk: 1 }, { tug: 5, card: 3 }];
  function avState(st, now) { var w = weekNo(now); if (!st.av || typeof st.av !== 'object' || st.av.w !== w) st.av = { w: w, got: 0 }; return st.av; }
  function avPts(st, now) { var c = wCheck(st, now).c, p = 0; Object.keys(AV_PTS).forEach(function (k) { p += (c[k] || 0) * AV_PTS[k]; }); return Math.floor(p); }
  function avReady(st, now) { var a = avState(st, now), p = avPts(st, now), n = 0; for (var i = a.got; i < AV_T.length; i++) if (p >= AV_T[i]) n++; return n; }
  function avClaim(st, now, seed) {
    var a = avState(st, now), p = avPts(st, now), R = rng(seedOf(seed)), out = [];
    while (a.got < AV_T.length && p >= AV_T[a.got]) { var r = giveRw(st, AV_RW[a.got], R); r.i = a.got; out.push(r); a.got++; }
    return out.length ? out : null;
  }

  // 4) Bilge Sınavı: günde 3 soru, Türk tarihi ve mitolojisi. Her doğru akçe; üçü de doğruysa tuğ + malzeme.
  var BILGE = [
    ['Ergenekon’dan nasıl çıkıldı?', ['Demir dağ eritilerek', 'Deniz aşılarak', 'Tünel kazılarak'], 'Demirci, körüklerle demir dağı eritti; yolu Bozkurt gösterdi.'],
    ['Ergenekon’dan çıkışta yol gösteren kimdi?', ['Bozkurt', 'Ak kartal', 'Ak geyik'], 'Gök Börü (Bozkurt) Türklerin kılavuzudur.'],
    ['Orhun Yazıtları bugün hangi ülkededir?', ['Moğolistan', 'Kazakistan', 'Türkiye'], 'Orhun Vadisi, Moğolistan’dadır.'],
    ['Orhun Yazıtlarını ilk kim okudu?', ['Vilhelm Thomsen', 'Kaşgarlı Mahmud', 'Ziya Gökalp'], 'Danimarkalı bilgin Thomsen 1893’te çözdü.'],
    ['Kültigin, Bilge Kağan’ın nesidir?', ['Kardeşi', 'Oğlu', 'Babası'], 'Kültigin, Bilge Kağan’ın küçük kardeşidir.'],
    ['Bilge Kağan’ın bilge veziri kimdir?', ['Tonyukuk', 'Kürşad', 'Bumin'], 'Tonyukuk üç kağana danışmanlık etti.'],
    ['Göktürk Devleti’ni kim kurdu?', ['Bumin Kağan', 'Mete Han', 'Attila'], 'Bumin Kağan, 552’de Göktürk Devleti’ni kurdu.'],
    ['Mete Han hangi devletin hükümdarıdır?', ['Asya Hun', 'Göktürk', 'Uygur'], 'Mete Han, Asya Hun Devleti’nin hükümdarıdır.'],
    ['Mete Han’ın kurduğu ordu düzeni hangisi?', ['Onlu sistem', 'Tımar sistemi', 'Lonca'], 'Onluk, yüzlük, binlik, tümen.'],
    ['Attila hangi devletin hükümdarıdır?', ['Avrupa Hun', 'Asya Hun', 'Avar'], 'Attila, Avrupa Hunlarının hükümdarıdır.'],
    ['Tomris Hatun hangi halkın kraliçesidir?', ['Massagetler', 'Hititler', 'Sümerler'], 'Saka boyu Massagetlerin kraliçesidir.'],
    ['Tomris Hatun hangi kralı yendi?', ['Pers kralı Kiros', 'İskender', 'Sezar'], 'Pers kralı Kiros’u yendi.'],
    ['Kürşad kaç yiğitle baskın yaptı?', ['Kırk', 'Yedi', 'Yüz'], 'Kırk yiğitle Çin sarayına baskın yaptı (639).'],
    ['Alp Er Tunga’yı İranlılar hangi adla anar?', ['Afrasyab', 'Rüstem', 'Keyhüsrev'], 'Şehname’de Afrasyab adıyla geçer.'],
    ['Oğuz Kağan’ın kaç oğlu vardı?', ['Altı', 'Dört', 'On iki'], 'Gün, Ay, Yıldız, Gök, Dağ, Deniz.'],
    ['Oğuz boyları kaç tanedir?', ['Yirmi dört', 'On iki', 'Kırk'], 'Altı oğlun dörder oğlu: 24 boy.'],
    ['Osmanlı Devleti’ni kuran boy hangisi?', ['Kayı', 'Kınık', 'Avşar'], 'Kayı boyu Söğüt’te beylik kurdu.'],
    ['Büyük Selçuklu’yu kuran boy hangisi?', ['Kınık', 'Kayı', 'Salur'], 'Selçuklular Kınık boyundandır.'],
    ['Ertuğrul Gazi hangi yeri yurt edindi?', ['Söğüt', 'Konya', 'Bursa'], 'Kayılar Söğüt’e yerleşti.'],
    ['Malazgirt Savaşı hangi yıl oldu?', ['1071', '1176', '1453'], 'Alparslan 1071’de kazandı.'],
    ['Alparslan Malazgirt’te kimi yendi?', ['Romen Diyojen', 'Kiros', 'Barbaros'], 'Bizans imparatoru IV. Romanos Diogenes.'],
    ['Miryokefalon Savaşı’nı kim kazandı?', ['II. Kılıç Arslan', 'Alparslan', 'Tuğrul Bey'], '1176’da Anadolu Selçuklu kazandı.'],
    ['Dandanakan Savaşı kimler arasındadır?', ['Selçuklu ve Gazneli', 'Hun ve Çin', 'Osmanlı ve Bizans'], '1040’ta Selçuklular kazandı.'],
    ['İstanbul hangi yıl fethedildi?', ['1453', '1071', '1299'], 'Fatih Sultan Mehmet, 1453.'],
    ['Fatih’in büyük topunun adı nedir?', ['Şahi top', 'Balyemez', 'Havan'], 'Şahi toplar surları sarstı.'],
    ['Nene Hatun hangi şehrin kahramanıdır?', ['Erzurum', 'Kars', 'Sivas'], 'Aziziye Tabyası, 1877.'],
    ['Kara Fatma hangi savaşta savaştı?', ['Kurtuluş Savaşı', 'Malazgirt', 'Çaldıran'], 'Kuva-yi Milliye’nin kadın komutanı.'],
    ['Kutadgu Bilig’i kim yazdı?', ['Yusuf Has Hacib', 'Kaşgarlı Mahmud', 'Ahmed Yesevi'], '1069–1070, Karahanlılar.'],
    ['Divanü Lugati’t-Türk’ü kim yazdı?', ['Kaşgarlı Mahmud', 'Yusuf Has Hacib', 'Edip Ahmet'], 'İlk Türkçe sözlük-ansiklopedi.'],
    ['Türk mitolojisinde gök tanrısı kimdir?', ['Gök Tengri', 'Erlik', 'Umay'], 'Tengri, gökyüzünün ve töreni koruyandır.'],
    ['Yeraltı dünyasının hanı kimdir?', ['Erlik Han', 'Ülgen', 'Kayra'], 'Erlik, yeraltının ve kötülüğün hanıdır.'],
    ['Doğumun ve çocukların koruyucusu kimdir?', ['Umay Ana', 'Ayzıt', 'Erlik'], 'Umay, anaların ve bebeklerin koruyucusudur.'],
    ['Kamın ayinde çaldığı çalgı nedir?', ['Davul', 'Ney', 'Ud'], 'Kam davulu ile ruhlar âlemine yol alınır.'],
    ['Kopuz nedir?', ['Telli çalgı', 'Kılıç', 'Çadır'], 'Ozanların ve Dede Korkut’un sazıdır.'],
    ['Tepegöz’ü kim yendi?', ['Basat', 'Beyrek', 'Kazan'], 'Aslan sütüyle büyüyen Basat.'],
    ['Deli Dumrul kiminle savaşmak istedi?', ['Azrail', 'Tepegöz', 'Bir ejder'], 'Köprüsünden geçen herkesten akçe alırdı.'],
    ['Dede Korkut’ta Oğuz’un beylerbeyi kimdir?', ['Salur Kazan', 'Bamsı Beyrek', 'Basat'], 'Salur Kazan, İç Oğuz’un beyidir.'],
    ['Banu Çiçek kimin sevdiğidir?', ['Bamsı Beyrek', 'Deli Dumrul', 'Basat'], 'Okta, atta, güreşte Beyrek’le yarıştı.'],
    ['Köroğlu’nun atının adı nedir?', ['Kırat', 'Boz Aygır', 'Duldul'], 'Kırat, Köroğlu’nun efsanevi atıdır.'],
    ['Köroğlu’nun yurdu neresidir?', ['Çamlıbel', 'Ötüken', 'Söğüt'], 'Çamlıbel, Köroğlu’nun mekânıdır.'],
    ['Manas destanı hangi boyundur?', ['Kırgız', 'Oğuz', 'Uygur'], 'Dünyanın en uzun destanlarındandır.'],
    ['Ötüken nedir?', ['Göktürklerin kutsal yurdu', 'Bir silah', 'Bir bayram'], 'Hangay dağlarındaki kutlu ülke.'],
    ['Tamga nedir?', ['Boy damgası', 'Bir yemek', 'Bir çalgı'], 'Her boyun kendi işareti vardı.'],
    ['Otağ nedir?', ['Hükümdar çadırı', 'Savaş arabası', 'Kalkan'], 'Kağanın büyük çadırıdır.'],
    ['Balbal nedir?', ['Mezar başındaki dikili taş', 'Bir kılıç', 'Bir içki'], 'Yiğidin yendiği düşmanları simgeler.'],
    ['Kurgan nedir?', ['Tepe biçimli mezar', 'Kale', 'Çadır'], 'Bozkır beylerinin höyük mezarı.'],
    ['Altın Elbiseli Adam nerede bulundu?', ['Kazakistan', 'Mısır', 'İran'], 'Esik kurganı, Kazakistan.'],
    ['Pazırık halısı nerede bulundu?', ['Altay Dağları', 'Anadolu', 'Kırım'], 'Bilinen en eski düğümlü halı.'],
    ['Kımız neyden yapılır?', ['Kısrak sütü', 'Arpa', 'Üzüm'], 'Mayalanmış kısrak sütüdür.'],
    ['Nevruz neyi kutlar?', ['Baharın gelişini', 'Kışın başını', 'Hasat sonunu'], 'Yeni gün; Ergenekon’dan çıkışla da anılır.'],
    ['Cengiz Han’ın asıl adı nedir?', ['Temuçin', 'Ögeday', 'Batu'], 'Temuçin, 1206’da Cengiz unvanını aldı.'],
    ['Timur’un başkenti neresidir?', ['Semerkant', 'Buhara', 'Tebriz'], 'Semerkant, Timur’un göz bebeğiydi.'],
    ['Kubilay Han hangi hanedanı kurdu?', ['Yuan', 'Ming', 'Tang'], 'Yuan Hanedanı, 1271.'],
    ['Battal Gazi hangi şehrin gazisidir?', ['Malatya', 'Kayseri', 'Ankara'], 'Malatyalı efsanevi gazi.'],
    ['Göktürk alfabesinde kaç harf vardır?', ['38', '29', '24'], 'Göktürk yazısı 38 harflidir.']
  ];
  function bsState(st, now) {
    var d = dayNo(now), o = st.bs;
    if (!o || typeof o !== 'object' || o.d !== d || !Array.isArray(o.q) || !Array.isArray(o.a)) { var R = rng(d * 2654 + 11), idx = shuf(BILGE.map(function (x, i) { return i; }), R).slice(0, 3); st.bs = { d: d, q: idx, a: [null, null, null], ok: 0 }; }
    return st.bs;
  }
  function bsQuiz(st, now) {
    var s = bsState(st, now), R = rng(s.d * 31 + 5);
    return s.q.map(function (qi, j) { var Q = BILGE[qi] || BILGE[0], ord = shuf([0, 1, 2], R); return { q: Q[0], c: ord.map(function (o) { return Q[1][o]; }), right: ord.indexOf(0), info: Q[2], ans: s.a[j] }; });
  }
  function bsLeft(st, now) { return bsState(st, now).a.filter(function (x) { return x == null; }).length; }
  function bsAnswer(st, j, c, now, seed) {
    var s = bsState(st, now), Z = bsQuiz(st, now)[j]; if (!Z || s.a[j] != null || c < 0 || c > 2) return null;
    s.a[j] = c; dAdd(st, 'bs', 1); var ok = c === Z.right, r = { ok: ok, right: Z.right, info: Z.info }, R = rng(seedOf(seed));
    if (ok) { s.ok++; r.rw = giveRw(st, { a: 60 }, R); }
    if (bsLeft(st, now) === 0 && s.ok === 3) r.all = giveRw(st, { tug: 1, matN: 1 }, R);
    return r;
  }

  // 5) Kurgan Kazısı: 5x5 kurgan, günde 6 kazma. Toprak, esere uzaklığı söyler (sıcak/soğuk). Eser Kurgan Müzesi’ne girer: kalıcı küçük bonus (en çok 5 kat).
  var ESER = [
    { k: 'elbise', n: 'Altın Elbise', s: 'gold', v: .03, t: 'Akçe', d: 'Esik kurganı, Kazakistan' },
    { k: 'hali', n: 'Pazırık Halısı', s: 'hp', v: .02, t: 'Can', d: 'Pazırık kurganı, Altay' },
    { k: 'yazit', n: 'Yazıt Parçası', s: 'atk', v: .02, t: 'Saldırı', d: 'Orhun Vadisi' },
    { k: 'davul', n: 'Kam Davulu', s: 'energy', v: .01, t: 'Beceri dolumu', d: 'Altay kamlarından' },
    { k: 'toka', n: 'Altın Kartal Tokası', s: 'crit', v: .005, t: 'Kritik', d: 'Bozkır kemeri' },
    { k: 'balbal', n: 'Balbal', s: 'def', v: .02, t: 'Savunma', d: 'Kurgan başı taşı' },
    { k: 'kap', n: 'Gümüş Kımız Kabı', s: 'heal', v: .02, t: 'İyileştirme', d: 'Toy sofrasından' },
    { k: 'sancak', n: 'Kurt Başlı Sancak', s: 'akAtk', v: .03, t: 'Akıncı saldırısı', d: 'Göktürk tuğu' },
    { k: 'koruk', n: 'Demirci Körüğü', s: 'mat', v: .03, t: 'Malzeme şansı', d: 'Ergenekon demircisi' },
    { k: 'muhur', n: 'Tamga Mührü', s: 'loot', v: .02, t: 'Ganimet', d: 'Boy damgası' },
    { k: 'kilic', n: 'Kurgan Kılıcı', s: 'onHp', v: .03, t: 'Öncü canı', d: 'Saka akinakesi' },
    { k: 'geyik', n: 'Geyik Taşı', s: 'okAtk', v: .03, t: 'Okçu saldırısı', d: 'Moğolistan bozkırı' }
  ], ESBY = {}; ESER.forEach(function (e) { ESBY[e.k] = e; });
  var KZ_N = 5, KZ_DIG = 6, ES_MAX = 5;
  function esState(st) { if (!st.eser || typeof st.eser !== 'object') st.eser = {}; Object.keys(st.eser).forEach(function (k) { st.eser[k] = Math.max(0, Math.min(ES_MAX, Math.floor(+st.eser[k] || 0))); }); return st.eser; }
  function eserBonus(st, b) { var e = st.eser; if (!e || typeof e !== 'object') return; ESER.forEach(function (x) { var l = Math.min(ES_MAX, e[x.k] || 0); if (l > 0) b[x.s] = (b[x.s] || 0) + x.v * l; }); }
  function kzState(st, now) {
    var d = dayNo(now), o = st.kz;
    if (!o || typeof o !== 'object' || o.d !== d || !Array.isArray(o.dug)) {
      var R = rng(d * 7919 + 17), c = shuf(Array.apply(null, Array(KZ_N * KZ_N)).map(function (x, i) { return i; }), R), es = esState(st);
      var low = ESER.slice().sort(function (a, b) { return (es[a.k] || 0) - (es[b.k] || 0) || (R() - .5); })[0];   // en az bulunan eser gömülür
      st.kz = { d: d, dug: [], left: KZ_DIG, e: low.k, map: { e: c[0], m: [c[1], c[2], c[3]], a: [c[4], c[5], c[6], c[7]] }, got: 0 };
    }
    return st.kz;
  }
  function kzCell(z, i) { var M = z.map; return i === M.e ? 'e' : M.m.indexOf(i) >= 0 ? 'm' : M.a.indexOf(i) >= 0 ? 'a' : 't'; }
  function kzDist(z, i) { var e = z.map.e; return Math.abs(i % KZ_N - e % KZ_N) + Math.abs(Math.floor(i / KZ_N) - Math.floor(e / KZ_N)); }
  function kzDig(st, i, now, seed) {
    var z = kzState(st, now); i = Math.floor(i); if (z.left <= 0 || i < 0 || i >= KZ_N * KZ_N || z.dug.indexOf(i) >= 0) return null;
    z.left--; z.dug.push(i); dAdd(st, 'kz', 1); var c = kzCell(z, i), R = rng(seedOf(seed)), r = { c: c, i: i };
    if (c === 'e') { var es = esState(st), k = z.e; z.got = 1; r.eser = k; if ((es[k] || 0) < ES_MAX) { es[k] = (es[k] || 0) + 1; r.lv = es[k]; } else r.rw = giveRw(st, { tug: 2 }, R); }
    else if (c === 'm') r.rw = giveRw(st, { matN: 1, a: 30 }, R);
    else if (c === 'a') r.rw = giveRw(st, { a: 80 }, R);
    else r.dist = kzDist(z, i);
    return r;
  }

  // 6) Ulak Seferleri: günde 4 görev; uygun roldeki bir kahraman gönderilir, süre bitince ödül (çevrim dışıyken de işler). Kahraman savaşmaya devam eder.
  var UL_DUR = [1800, 3600, 7200, 14400, 28800];
  var UL_RW = [{ a: 60 }, { a: 120, matN: 1 }, { a: 200, matN: 1 }, { a: 350, matN: 2, book: 1 }, { a: 600, matN: 2, tug: 2 }];
  var UL_NM = { on: ['Sınır karakolu', 'Kurgan bekçiliği', 'Demir Dağ izi', 'Yaylaya göç'], ak: ['Yılkı sürüsü', 'Kervan yolu keşfi', 'Akın öncülüğü', 'Haramileri kovala'],
    ok: ['Av sürgünü', 'Tanrı Dağı geçidi', 'Kartal gözcülüğü', 'Bozkırda iz sür'], kam: ['Ötüken’e haber', 'Yazıt kopyası', 'Boylara toy daveti', 'Ruhlara danışma'] };
  var ROS = ['on', 'ak', 'ok', 'kam'];
  function ulState(st, now) {
    var d = dayNo(now), o = st.ul;
    if (!o || typeof o !== 'object' || o.d !== d || !Array.isArray(o.m)) {
      var old = (o && Array.isArray(o.m) ? o.m : []).filter(function (m) { return m && m.h && !m.got; }), R = rng(d * 4099 + 3), m = [], ts = shuf([0, 1, 2, 3, 4], R).slice(0, 4).sort();
      ts.forEach(function (t, i) { var ro = ROS[Math.floor(R() * 4)], nm = UL_NM[ro]; m.push({ id: d * 10 + i, n: nm[Math.floor(R() * nm.length)], ro: ro, t: t, h: null, end: 0, got: 0 }); });
      st.ul = { d: d, m: old.concat(m) };
    }
    return st.ul;
  }
  function ulBusy(st, k) { return (st.ul && st.ul.m || []).some(function (m) { return m.h === k && !m.got; }); }
  function ulFind(st, id, now) { return ulState(st, now).m.filter(function (m) { return m.id === id; })[0]; }
  function ulPick(st, m) { var c = ownedKeys(st).filter(function (k) { return HBY[k].ro === m.ro && !ulBusy(st, k); }); c.sort(function (a, b) { return st.heroes[a].lv - st.heroes[b].lv; }); return c[0] || null; }
  function ulSend(st, id, k, now) {
    var m = ulFind(st, id, now); if (!m || m.h) return false; k = k || ulPick(st, m);
    if (!k || !st.heroes[k] || HBY[k].ro !== m.ro || ulBusy(st, k)) return false;
    m.h = k; m.end = (now || Date.now()) + UL_DUR[m.t] * 1000; return true;
  }
  function ulReady(st, now) { now = now || Date.now(); return ulState(st, now).m.filter(function (m) { return m.h && !m.got && now >= m.end; }).length; }
  function ulClaim(st, id, now) {
    now = now || Date.now(); var m = ulFind(st, id, now); if (!m || !m.h || m.got || now < m.end) return null;
    m.got = 1; var r = giveRw(st, UL_RW[m.t] || UL_RW[0], rng(m.id * 131 + 7)); dAdd(st, 'ul', 1);
    var d = dayNo(now); st.ul.m = st.ul.m.filter(function (x) { return !(x.got && Math.floor(x.id / 10) < d); });
    return r;
  }

  // 7) Kımız Şöleni: cuma, cumartesi, pazar günde bir sofra
  function kmOpen(now) { var g = new Date(now || Date.now()).getDay(); return g === 5 || g === 6 || g === 0; }
  function kmCan(st, now) { return kmOpen(now) && !(st.km && st.km.d === dayNo(now)); }
  function kmClaim(st, now, seed) { if (!kmCan(st, now)) return null; st.km = { d: dayNo(now) }; return giveRw(st, { a: 400, tug: 1, matN: 1 }, rng(seedOf(seed))); }

  // etkinlik rozetleri: alınacak ödül sayısı ve kalan ücretsiz haklar
  function etkReady(st, now) {
    return { toy: toyCan(st, now) ? 1 : 0, km: kmCan(st, now) ? 1 : 0, av: avReady(st, now), ul: ulReady(st, now), ulIdle: ulState(st, now).m.filter(function (m) { return !m.h && ulPick(st, m); }).length,
      bs: bsLeft(st, now), kz: kzState(st, now).left, hr: hrState(st, now).left };
  }
  KY.TOY = TOY; KY.toyState = toyState; KY.toyCan = toyCan; KY.toyClaim = toyClaim; KY.giveRw = giveRw;
  KY.HR_DAILY = HR_DAILY; KY.hrState = hrState; KY.hrBattle = hrBattle; KY.hrNext = hrNext; KY.hrEnd = hrEnd; KY.hrWave = hrWave;
  KY.AV_PTS = AV_PTS; KY.AV_T = AV_T; KY.AV_RW = AV_RW; KY.avState = avState; KY.avPts = avPts; KY.avReady = avReady; KY.avClaim = avClaim;
  KY.BILGE = BILGE; KY.bsState = bsState; KY.bsQuiz = bsQuiz; KY.bsLeft = bsLeft; KY.bsAnswer = bsAnswer;
  KY.ESER = ESER; KY.ESBY = ESBY; KY.ES_MAX = ES_MAX; KY.KZ_N = KZ_N; KY.KZ_DIG = KZ_DIG; KY.esState = esState; KY.kzState = kzState; KY.kzCell = kzCell; KY.kzDist = kzDist; KY.kzDig = kzDig;
  KY.UL_DUR = UL_DUR; KY.UL_RW = UL_RW; KY.ulState = ulState; KY.ulBusy = ulBusy; KY.ulPick = ulPick; KY.ulSend = ulSend; KY.ulReady = ulReady; KY.ulClaim = ulClaim;
  KY.kmOpen = kmOpen; KY.kmCan = kmCan; KY.kmClaim = kmClaim; KY.etkReady = etkReady;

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
    { k: 'reb', n: 'Yeniden Doğan', v: function (s) { return s.rebirths || 0; }, t: function (i) { return [1, 3, 6, 10][i] || 10 + (i - 3) * 5; } },
    // 4.12 katmanlı destan görevleri: her kademe daha çok tuğ (2,3,4,6,9,13,18,26,37,50…)
    { k: 'team', n: 'Beş Yiğit', d: function (n) { return 'Takımdaki 5 kahramanı Sv ' + n + ' yap'; }, r: 1, v: function (s) { return s.team.length < 5 ? 0 : minTeamLv(s); }, t: function (i) { return i === 0 ? 25 : i === 1 ? 50 : 100 + (i - 2) * 50; } },
    { k: 'stars', n: 'Yıldızlı Ordu', d: function (n) { return 'Toplam ' + n + ' yıldız'; }, r: 1, v: function (s) { return Object.keys(s.heroes).reduce(function (a, k) { return a + s.heroes[k].st; }, 0); }, t: function (i) { return (i + 1) * (i + 2) / 2; } },
    { k: 'star5', n: 'Beş Yıldızlı', d: function (n) { return n + ' kahraman 5★'; }, r: 1, v: function (s) { return Object.keys(s.heroes).filter(function (k) { return s.heroes[k].st >= 5; }).length; }, t: function (i) { return i < HEROES.length ? i + 1 : Infinity; } },
    { k: 'heroes', n: 'Boy Birliği', d: function (n) { return n + ' kahraman topla'; }, r: 1, v: function (s) { return Object.keys(s.heroes).length; }, t: function (i) { return [5, 8, 11, 14, 17, 20, 23, HEROES.length][i] || Infinity; } },
    { k: 'destan', n: 'Destan Sahibi', d: function (n) { return n + ' destansı kahraman'; }, r: 1, v: function (s) { return Object.keys(s.heroes).filter(function (k) { return HBY[k] && HBY[k].r === 'd'; }).length; }, t: function (i) { var m = HEROES.filter(function (h) { return h.r === 'd'; }).length; return i < m ? i + 1 : Infinity; } },
    { k: 'skills', n: 'Bilge Usta', d: function (n) { return 'Beceri seviyesi toplamı +' + n; }, r: 1, v: function (s) { var t = 0; Object.keys(s.hs || {}).forEach(function (k) { s.hs[k].l.forEach(function (l) { t += l - 1; }); }); return t; }, t: function (i) { return [5, 15, 30, 50, 80, 120][i] || 120 + (i - 5) * 50; } },
    { k: 'yurt', n: 'Yurt Koruyucu', d: function (n) { return n + ' yurt seferi kazan'; }, r: 1, v: function (s) { return s.yw || 0; }, t: function (i) { return 5 * Math.pow(2, i); } },
    { k: 'kut', n: 'Kut Birikimi', d: function (n) { return n + ' Kut topla'; }, r: 1, v: function (s) { return s.kut || 0; }, t: function (i) { return [10, 30, 60, 100, 150][i] || 150 + (i - 4) * 75; } }
  ];
  function achRw(a, i) { return a.r ? Math.min(50, Math.round(2 * Math.pow(1.45, i))) : 1 + Math.min(i, 5); }
  function achList(st) { st.ach = st.ach || {}; return ACH.map(function (a) { var i = st.ach[a.k] || 0, need = a.t(i), v = a.v(st); return { k: a.k, n: a.n, d: a.d ? a.d(need) : '', i: i, need: need, v: Math.min(v, need), done: v >= need, rw: { tug: achRw(a, i) } }; }); }
  function achClaim(st, k) { var a = achList(st).filter(function (x) { return x.k === k; })[0]; if (!a || !a.done) return null; st.ach[k] = a.i + 1; st.tug += a.rw.tug; return a.rw; }

  // Görevler: alınabilir her ödülü tek seferde (rehber zinciri, günlükler, günlük sandık, başarım kademeleri)
  function claimable(st, now) {
    var n = quest(st).done ? 1 : 0; dailies(st, now).forEach(function (x) { if (x.done && !x.got) n++; });
    var g = dCheck(st, now); if (!g.got.all && DAILY.every(function (q) { return g.got[q.k] || (g.c[q.k] || 0) >= q.need; })) n++;
    weeklies(st, now).forEach(function (x) { if (x.done && !x.got) n++; }); var wg = wCheck(st, now); if (!wg.got.all && WEEKLY.every(function (q) { return wg.got[q.k] || (wg.c[q.k] || 0) >= q.need; })) n++;
    st.ach = st.ach || {}; ACH.forEach(function (a) { var i = st.ach[a.k] || 0, v = a.v(st), g = 0; while (g++ < 100 && v >= a.t(i)) { n++; i++; } }); return n;
  }
  function claimAll(st, now) {
    var t = { tug: 0, akce: 0, n: 0 }, r, add = function (x) { if (!x) return false; t.tug += x.tug || 0; t.akce += x.akce || 0; t.n++; return true; }, g = 0;
    while (g++ < 100 && add(questClaim(st))) {}
    DAILY.forEach(function (q) { add(dailyClaim(st, q.k, now)); });
    add(dailyClaim(st, 'all', now));
    WEEKLY.forEach(function (q) { add(weeklyClaim(st, q.k, now)); }); add(weeklyClaim(st, 'all', now));
    ACH.forEach(function (a) { g = 0; while (g++ < 100 && add(achClaim(st, a.k))) {} });
    return t;
  }
  KY.claimable = claimable; KY.claimAll = claimAll;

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
  // Kurultay çağrısı: 1 tuğ = 1 çağrı. Destansı %5, 50 çağrıda bir kesin (3.12: önce %10 / 30). İlk 10'luk çağrıda bir destansı kesin.
  function summon(st, n, seed) {
    if (st.tug < n) return null;
    var R = rng(seed || (Date.now() & 0xffffffff)), POOL = {}, out = [], gotD = false;
    RORD.forEach(function (r) { POOL[r] = HEROES.filter(function (h) { return h.r === r; }); });
    st.tug -= n;
    for (var i = 0; i < n; i++) {
      st.pity++; st.pulls++;
      var forceD = st.pity >= P.pity || (n >= 10 && !st.first10 && i === n - 1 && !gotD);
      var d = forceD || R() < P.dRate, x = R(), pool = d ? POOL.d : x < P.sRate ? POOL.s : x < P.sRate + P.nRate ? POOL.n : POOL.y, h = pool[Math.floor(R() * pool.length)];
      if (d) { st.pity = 0; gotD = true; }
      var isNew = !st.heroes[h.k];
      var o = { k: h.k, isNew: isNew };
      if (isNew) st.heroes[h.k] = { lv: 1, st: 0, kart: 0 };
      else if (R() < P.kartRate) { st.heroes[h.k].kart++; o.kart = 1; }      // 3.12: tekrar gelen kahraman yarı yarıya kart verir
      else { o.akce = Math.floor(goldPerKill(Math.max(1, st.maxWave - 1)) * 8); st.akce = fin(st.akce + o.akce, st.akce); }
      out.push(o);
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
  KY.BSLOT = BSLOT; KY.BSBY = BSBY; KY.BQ = BQ; KY.BSK = BSK; KY.BSKBY = BSKBY; KY.BAG = BAG; KY.BPORT = BPORT; KY.BRANK = BRANK; KY.BDROP = BDROP;
  KY.beyFresh = beyFresh; KY.beyNorm = beyNorm; KY.biAtk = biAtk; KY.biGear = biGear; KY.teamAvgAtk = teamAvgAtk; KY.biAura = biAura; KY.biScore = biScore; KY.beyAtk = beyAtk; KY.beyPower = beyPower; KY.beyRank = beyRank; KY.biSalv = biSalv; KY.beyGain = beyGain; KY.beyEquip = beyEquip; KY.beyFind = beyFind; KY.beySell = beySell; KY.beySellAll = beySellAll; KY.upCost = upCost; KY.beyUpgrade = beyUpgrade; KY.mkBeyItem = mkBeyItem; KY.skNeed = skNeed; KY.beyBook = beyBook; KY.skPow = skPow; KY.beyUnit = beyUnit;
  KY.RAR = RAR; KY.RORD = RORD; KY.RGATE = RGATE; KY.SKT = SKT; KY.SKROLE = SKROLE; KY.hsOf = hsOf; KY.skVal = skVal; KY.procCh = procCh; KY.skCost = skCost; KY.skUp = skUp; KY.addBook = addBook; KY.heroUnit = heroUnit; KY.rollCard = rollCard; KY.giveCard = giveCard; KY.cardTiers = cardTiers; KY.YURT_DAILY = YURT_DAILY; KY.ytState = ytState; KY.yurtWave = yurtWave; KY.yurtBattle = yurtBattle; KY.yurtEnd = yurtEnd; KY.starM = starM;
  G.KY = KY;
  if (typeof module !== 'undefined' && module.exports) module.exports = KY;
})(typeof window !== 'undefined' ? window : globalThis);
