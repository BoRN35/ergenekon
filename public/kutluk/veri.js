/* Ötüken – Kut ve Kağanlık · merkezi veri (konfigürasyon). Bütün denge değerleri ve içerik buradan yönetilir.
   Yeni düşman/bölge/eşya/sınıf eklemek için yalnız bu dosyaya satır eklemek yeterlidir. Claude, 3 Aralık 2026. */
(function (G) {
  'use strict';
  var V = {
    surum: 1,
    anahtar: 'kutluk_v1',
    maksSeviye: 100,              // ilk içerik; 200/500/1000'e yalnız bu sayı ve bölge eklenerek çıkılır
    cevrimdisiSaat: [12, 24, 48], // Kut geliştirmesiyle 12 → 24 → 48 saat
    envanterBoyu: 40,

    /* ---------- denge formülleri (tek yer) ---------- */
    denge: {
      // seviye için gereken tecrübe: 40 · L · 1,16^L. Düşman tecrübesi 1,10^sv büyüdüğünden seviye başına öldürme ≈ 6,7·L·1,055^L:
      // Sv10 ~115, Sv50 ~4 800, Sv90 ~74 000 öldürme (simülasyon: tests/kutluk-denge.mjs)
      xpGerek: function (L) { return Math.floor(40 * L * Math.pow(1.16, L)); },
      // düşman tecrübesi ve akçesi düşman seviyesiyle 1,10^sv büyür: oyuncu seviyesi yükseldikçe seviye başına öldürme sayısı yavaşça artar
      xpDusman: function (sv) { return Math.floor(6 * Math.pow(1.10, sv)); },
      akceDusman: function (sv) { return Math.floor(3 * Math.pow(1.095, sv)); },
      // düşman özellikleri: hepsi 1,10^sv; elit ×3 can ×1,5 saldırı; boss ayrıca tanımlı
      dusman: function (sv) {
        var g = Math.pow(1.10, sv);
        return { can: Math.round(45 * g * (1 + sv / 12)), saldiri: Math.round(7 * g * (1 + sv / 25)), savunma: Math.round(3 * g), isabet: Math.round(12 * Math.pow(1.07, sv)), kacinma: Math.round(6 * Math.pow(1.07, sv)), direnc: Math.min(0.5, sv / 300), hiz: 2.6 };
      },
      // oyuncunun seviyeden gelen ham büyümesi (ekipman ayrıca); 1,06^L: ekipmanın payı büyük kalsın
      oyuncuBuyume: function (L) { return Math.pow(1.06, L - 1); },
      // eşya gücü eşya seviyesiyle 1,10^ilv
      esyaGuc: function (ilv) { return Math.pow(1.10, ilv); },
      // güçlendirme: +1 başına %8; bedel akçe ve demir/çelik
      guclendirmeOran: 0.08, guclendirmeMaks: 15,
      guclendirmeSans: [1, 1, .95, .9, .85, .8, .7, .6, .5, .42, .35, .28, .22, .17, .13], // +0→+1 … +14→+15
      hasar: function (atk, def) { return atk * atk / (atk + def); },
      isabetSansi: function (acc, eva) { return Math.max(0.35, Math.min(0.97, 0.8 + 0.4 * (acc - eva) / (acc + eva))); },
      dinlenmeHizi: 0.04,         // dinlenirken saniyede en yüksek canın %4'ü
      yenidenDogma: 8              // ölünce 8 sn dinlenip devam (otomatik yeniden savaş açıksa)
    },

    /* ---------- özellikler ---------- */
    ozellikler: {
      saldiri: 'Saldırı', savunma: 'Savunma', can: 'Can', mana: 'Mana', kritik: 'Kritik vuruş', kritikHasar: 'Kritik hasar', hiz: 'Saldırı hızı',
      isabet: 'İsabet', kacinma: 'Kaçınma', direnc: 'Direnç', canCalma: 'Can çalma', ganimet: 'Ganimet bonusu', tecrube: 'Tecrübe bonusu'
    },
    yuzdeOzellik: { kritik: 1, kritikHasar: 1, hiz: 1, direnc: 1, canCalma: 1, ganimet: 1, tecrube: 1 },
    // her seviyede 3 özellik puanı; puan dağılımı
    puanlar: {
      guc: { n: 'Güç', d: '+%0,6 saldırı, +1 isabet', e: { saldiriY: .006, isabet: 1 } },
      dayaniklilik: { n: 'Dayanıklılık', d: '+%0,8 can, +%0,4 savunma', e: { canY: .008, savunmaY: .004 } },
      ceviklik: { n: 'Çeviklik', d: '+%0,2 hız, +%0,1 kritik, +1 kaçınma', e: { hiz: .002, kritik: .001, kacinma: 1 } },
      bilgelik: { n: 'Bilgelik', d: '+%0,8 mana, +%0,1 direnç, +%0,6 yetenek hasarı', e: { manaY: .008, direnc: .001, yetenekY: .006 } }
    },
    puanSeviyeBasi: 3,

    /* ---------- sınıflar: taban değerler, büyüme ve yetenekler ---------- */
    siniflar: {
      alp: { n: 'Alp', d: 'Dengeli yakın dövüşçü; kılıç ve kalkan.', img: 'npc_alper', taban: { saldiri: 12, savunma: 6, can: 120, mana: 40, kritik: .05, kritikHasar: .5, hiz: 0, isabet: 14, kacinma: 6, direnc: .05 }, aralik: 2.4,
        yetenekler: [{ k: 'yarma', n: 'Yarma', sv: 1, mana: 12, bekleme: 6, carpan: 2.2 }, { k: 'kalkanDuvari', n: 'Kalkan Duvarı', sv: 12, mana: 20, bekleme: 18, kalkan: .25 }] },
      yayci: { n: 'Yaycı', d: 'Uzaktan, hızlı ve isabetli; kritik ustası.', img: 'npc_okcu', taban: { saldiri: 11, savunma: 4, can: 95, mana: 45, kritik: .10, kritikHasar: .6, hiz: .10, isabet: 18, kacinma: 9, direnc: .03 }, aralik: 2.0,
        yetenekler: [{ k: 'cokluOk', n: 'Çoklu Ok', sv: 1, mana: 14, bekleme: 7, carpan: 0.9, vurus: 3 }, { k: 'kartalGozu', n: 'Kartal Gözü', sv: 12, mana: 18, bekleme: 20, kritikArtis: .3, sure: 6 }] },
      bahadir: { n: 'Bahadır', d: 'Ağır silah, yüksek can; yavaş ama yıkıcı.', img: 'npc_demirci', taban: { saldiri: 15, savunma: 8, can: 150, mana: 30, kritik: .04, kritikHasar: .7, hiz: -.1, isabet: 12, kacinma: 3, direnc: .08 }, aralik: 3.0,
        yetenekler: [{ k: 'yerSarsan', n: 'Yer Sarsan', sv: 1, mana: 15, bekleme: 8, carpan: 2.8 }, { k: 'demirIrade', n: 'Demir İrade', sv: 12, mana: 22, bekleme: 22, iyiles: .2 }] },
      suvari: { n: 'Süvari', d: 'Hız ve güçlü hücum; ilk vuruşta yıkıcı.', img: 'npc_atli', taban: { saldiri: 13, savunma: 5, can: 110, mana: 35, kritik: .07, kritikHasar: .55, hiz: .15, isabet: 15, kacinma: 8, direnc: .04 }, aralik: 2.2,
        yetenekler: [{ k: 'hucum', n: 'Hücum', sv: 1, mana: 12, bekleme: 7, carpan: 2.0, ilkVurus: 1.5 }, { k: 'rüzgar', n: 'Rüzgâr Gibi', sv: 12, mana: 18, bekleme: 18, hizArtis: .4, sure: 6 }] },
      boru: { n: 'Börü', d: 'Çevik, can çalan, yüksek hasarlı kurt savaşçısı.', img: 'npc_avci', taban: { saldiri: 12, savunma: 4, can: 100, mana: 35, kritik: .08, kritikHasar: .6, hiz: .12, isabet: 15, kacinma: 12, direnc: .03, canCalma: .05 }, aralik: 2.1,
        yetenekler: [{ k: 'pence', n: 'Börü Pençesi', sv: 1, mana: 12, bekleme: 6, carpan: 1.8, calma: .5 }, { k: 'uluma', n: 'Uluma', sv: 12, mana: 20, bekleme: 20, saldiriArtis: .35, sure: 7 }] },
      kam: { n: 'Kam', d: 'Mitolojik güçler; büyü hasarı ve iyileşme.', img: 'npc_kam', taban: { saldiri: 10, savunma: 4, can: 95, mana: 80, kritik: .05, kritikHasar: .5, hiz: 0, isabet: 16, kacinma: 6, direnc: .12 }, aralik: 2.5,
        yetenekler: [{ k: 'gokAtesi', n: 'Gök Ateşi', sv: 1, mana: 16, bekleme: 5, carpan: 2.6, buyu: 1 }, { k: 'umayDuasi', n: 'Umay Duası', sv: 12, mana: 26, bekleme: 16, iyiles: .3 }] }
    },

    /* ---------- kaynaklar ---------- */
    kaynaklar: {
      akce: { n: 'Akçe', d: 'Güçlendirme, iksir, yetenek' }, odun: { n: 'Odun', d: 'Silah, yay, alet' }, tas: { n: 'Taş', d: 'Bileği taşı (güçlendirme)' },
      demir: { n: 'Demir', d: 'Silah, zırh, güçlendirme' }, komur: { n: 'Kömür', d: 'Çelik eritme' }, deri: { n: 'Deri', d: 'Zırh, pelerin, eldiven' },
      kemik: { n: 'Kemik', d: 'Tılsım, kolye' }, bitki: { n: 'Bitki', d: 'İksir' }, celik: { n: 'Çelik', d: 'İleri güçlendirme, ileri silah' },
      degerliTas: { n: 'Değerli taş', d: 'Takı, taş yuvası' }, kut: { n: 'Kut', d: 'Kalıcı güçlenme' }
    },

    /* ---------- iksirler (akçe ve bitkiyle; Şifacılık gelince tarifle) ---------- */
    iksirler: {
      can: { n: 'Can iksiri', d: 'En yüksek canın %35’i', oran: .35, bedel: { bitki: 2, akce: 20 } },
      mana: { n: 'Mana iksiri', d: 'En yüksek mananın %40’ı', oran: .40, bedel: { bitki: 2, akce: 20 } }
    },

    /* ---------- eşya ---------- */
    kaliteler: [
      { n: 'Sıradan', r: '#b9b4a6', c: 1.00, ek: 0 }, { n: 'Nitelikli', r: '#7fb069', c: 1.15, ek: 1 }, { n: 'Nadir', r: '#4aa3c7', c: 1.32, ek: 1 },
      { n: 'Destansı', r: '#9b6bd1', c: 1.55, ek: 2 }, { n: 'Efsanevi', r: '#e0913a', c: 1.85, ek: 3 }, { n: 'Kutlu', r: '#e8c66a', c: 2.2, ek: 3 },
      { n: 'Mitolojik', r: '#c8433a', c: 2.7, ek: 4 }, { n: 'İlahi', r: '#3fb8af', c: 3.3, ek: 5 }
    ],
    // ganimet kalite ağırlıkları (normal düşman); elit ve boss kaydırır
    kaliteAgirlik: [600, 260, 100, 30, 8, 1.5, 0.4, 0.1],
    yuvalar: {
      silah: { n: 'Ana silah', ana: 'saldiri', v: 10, img: 'esya_silah' }, yan: { n: 'Kalkan / ikinci silah', ana: 'savunma', v: 4, img: 'esya_kol' },
      baslik: { n: 'Başlık', ana: 'savunma', v: 3, img: 'esya_kafa' }, zirh: { n: 'Zırh', ana: 'can', v: 40, img: 'esya_govde' }, pantolon: { n: 'Pantolon', ana: 'can', v: 25, img: 'esya_alt' },
      eldiven: { n: 'Eldiven', ana: 'saldiri', v: 3, img: 'esya_kol' }, cizme: { n: 'Çizme', ana: 'kacinma', v: 3, img: 'esya_ayak' }, kemer: { n: 'Kemer', ana: 'can', v: 18, img: 'esya_alt' },
      pelerin: { n: 'Pelerin', ana: 'savunma', v: 2, img: 'esya_govde' }, kolye: { n: 'Kolye', ana: 'mana', v: 12, img: 'esya_kupe' },
      yuzuk1: { n: 'Yüzük', ana: 'saldiri', v: 2, img: 'esya_yuzuk' }, yuzuk2: { n: 'Yüzük', ana: 'saldiri', v: 2, img: 'esya_yuzuk' },
      tamga: { n: 'Tamga', ana: 'direnc', v: .01, img: 'esya_kupe' }, yadigar: { n: 'Yadigâr', ana: 'tecrube', v: .01, img: 'esya_kupe' }
    },
    // rastgele ek özellikler: değer = v × eşya gücü (yüzdeler ölçeklenmez, kaliteyle büyür)
    ekler: [
      { k: 'saldiri', v: 2 }, { k: 'savunma', v: 1.5 }, { k: 'can', v: 14 }, { k: 'mana', v: 5 }, { k: 'isabet', v: 1.2 }, { k: 'kacinma', v: 1 },
      { k: 'kritik', v: .012, y: 1 }, { k: 'kritikHasar', v: .05, y: 1 }, { k: 'hiz', v: .02, y: 1 }, { k: 'direnc', v: .012, y: 1 },
      { k: 'canCalma', v: .006, y: 1 }, { k: 'ganimet', v: .025, y: 1 }, { k: 'tecrube', v: .025, y: 1 }
    ],
    // parçalama verimi (kaliteye göre): taban × (1 + kalite) ; kaynak eşya yuvasına göre
    parcalama: { silah: 'demir', yan: 'demir', baslik: 'demir', zirh: 'deri', pantolon: 'deri', eldiven: 'deri', cizme: 'deri', kemer: 'deri', pelerin: 'deri', kolye: 'kemik', yuzuk1: 'degerliTas', yuzuk2: 'degerliTas', tamga: 'kemik', yadigar: 'kemik' },

    /* ---------- bölgeler ve düşmanlar ---------- */
    // sv: düşman seviyeleri [normal1, normal2, normal3, elit, boss]; mat: bölgeye özgü malzemeler; set: bölge takımı
    bolgeler: [
      { k: 'bozkir', n: 'Kutlu Bozkır', d: 'Yolun başladığı geniş otlak; kurtlar ve haydutlar.', sv: [1, 3, 5, 7, 9], renk: '#6a7a3a',
        dusman: [['Bozkır Kurdu', 'canavar_01'], ['Yol Haydudu', 'canavar_07'], ['Yaban Boğası', 'canavar_05'], ['Kara Kurt (elit)', 'canavar_13'], ['Haydut Başı Kıyan', 'canavar_12']], mat: ['deri', 'kemik', 'bitki', 'odun'] },
      { k: 'boru', n: 'Börü Ormanı', d: 'Sık çam ormanı; ağaç ruhları ve ayılar.', sv: [10, 12, 14, 16, 18], renk: '#2f5a3a',
        dusman: [['Orman Ayısı', 'canavar_02'], ['Orman Kamı', 'canavar_08'], ['Kızıl Börü', 'canavar_13'], ['Kara Ayı (elit)', 'canavar_02'], ['Orman İyesi', 'canavar_03']], mat: ['odun', 'deri', 'bitki', 'kemik'] },
      { k: 'kurgan', n: 'Kayıp Kurganlar', d: 'Eski beylerin mezar tepeleri; uyanmış ölüler.', sv: [20, 22, 24, 26, 28], renk: '#6b5a3a',
        dusman: [['Kurgan Bekçisi', 'canavar_10'], ['Albastı', 'canavar_04'], ['Kara Gölge', 'canavar_11'], ['Kurgan Beyi (elit)', 'canavar_12'], ['Kurgan Atası', 'canavar_06']], mat: ['kemik', 'tas', 'degerliTas', 'deri'] },
      { k: 'demir', n: 'Demir Dağ', d: 'Atalarımızın erittiği dağ; demir devler.', sv: [30, 32, 34, 36, 38], renk: '#4a4a52',
        dusman: [['Demir Dev', 'canavar_07'], ['Maden Cini', 'canavar_11'], ['Ocak Boğası', 'canavar_05'], ['Demir Muhafız (elit)', 'canavar_10'], ['Demir Kağan', 'canavar_12']], mat: ['demir', 'komur', 'tas', 'celik'] },
      { k: 'altay', n: 'Altay Vadisi', d: 'Buzul sular ve kartal yuvaları.', sv: [40, 42, 44, 46, 48], renk: '#3a5a6a',
        dusman: [['Altay Kurdu', 'canavar_13'], ['Dağ Ayısı', 'canavar_02'], ['Su İyesi', 'canavar_03'], ['Ak Saçlı Dev (elit)', 'canavar_06'], ['Altay Ejderi', 'canavar_09']], mat: ['degerliTas', 'deri', 'bitki', 'demir'] },
      { k: 'otuken', n: 'Ötüken Ormanları', d: 'Kutsal ormanın derinlerinde eski ruhlar.', sv: [50, 52, 54, 56, 58], renk: '#2a4a3a',
        dusman: [['Yer-Su Ruhu', 'canavar_03'], ['Kara Kam', 'canavar_08'], ['Gece Gölgesi', 'canavar_11'], ['Ulu Börü (elit)', 'canavar_01'], ['Ötüken Bekçisi', 'canavar_06']], mat: ['odun', 'bitki', 'degerliTas', 'kemik'] },
      { k: 'tanri', n: 'Tanrı Dağları', d: 'Göğe yakın zirveler; devler ve yıldırım.', sv: [60, 62, 64, 66, 68], renk: '#4a4a6a',
        dusman: [['Tepe Devi', 'canavar_07'], ['Yıldırım Boğası', 'canavar_05'], ['Kaya Ejderi', 'canavar_09'], ['Tepegöz (elit)', 'canavar_07'], ['Zirve Hanı', 'canavar_12']], mat: ['tas', 'celik', 'degerliTas', 'komur'] },
      { k: 'gok', n: 'Gök Geçidi', d: 'Gök ile yer arasındaki kapı.', sv: [70, 72, 74, 76, 78], renk: '#3a3a7a',
        dusman: [['Gök Bekçisi', 'canavar_10'], ['Yel Ruhu', 'canavar_03'], ['Gök Kamı', 'canavar_08'], ['Gök Atlısı (elit)', 'canavar_12'], ['Kayra’nın Gölgesi', 'canavar_09']], mat: ['degerliTas', 'celik', 'bitki', 'kemik'] },
      { k: 'erlik', n: 'Erlik’in Diyarı', d: 'Yeraltının karanlık ülkesi.', sv: [80, 82, 84, 86, 88], renk: '#5a2a2a',
        dusman: [['Erlik Kulu', 'canavar_11'], ['Kara Albastı', 'canavar_04'], ['Ateş Boğası', 'canavar_05'], ['Kara Han (elit)', 'canavar_12'], ['Erlik Han', 'canavar_08']], mat: ['komur', 'celik', 'kemik', 'degerliTas'] },
      { k: 'turan', n: 'Sonsuz Turan', d: 'Ufkun ötesi; destanların bittiği yer.', sv: [90, 92, 94, 96, 99], renk: '#6a4a2a',
        dusman: [['Turan Bahadırı', 'canavar_07'], ['Ejder Kurt', 'canavar_13'], ['Destan Devi', 'canavar_06'], ['Gök Börü (elit)', 'canavar_01'], ['Ak Ejder', 'canavar_09']], mat: ['celik', 'degerliTas', 'demir', 'deri'] }
    ],
    elit: { can: 3, saldiri: 1.5, xp: 4, akce: 4, sans: .08 },   // normal savaşta elit çıkma şansı da var (sans)
    boss: { can: 9, saldiri: 1.8, xp: 15, akce: 20, sure: 60, ofke: 0.5, ofkeCarpan: 1.5 }, // canı %50'nin altına inince öfke: saldırı ×1,5
    dusmanMalzeme: { sans: .45, adet: [1, 3] },                     // normal düşman %45 bir bölge malzemesi (1-3)
    esyaDusme: { normal: .10, elit: .6, boss: 1 },                  // eşya düşme şansı

    /* ---------- görevler (otomatik takip; sayaç anahtarları motor.js'te) ---------- */
    hikaye: [], // aşağıda bölgelerden üretilir
    gunluk: [
      { k: 'olum', t: '{n} düşman yen', n: [60, 120, 200], ol: 'oldur' }, { k: 'elit', t: '{n} elit düşman yen', n: [2, 4, 6], ol: 'elit' },
      { k: 'esya', t: '{n} eşya topla', n: [8, 15, 25], ol: 'esya' }, { k: 'parca', t: '{n} eşya parçala', n: [5, 10, 20], ol: 'parcala' },
      { k: 'guc', t: '{n} kez güçlendir', n: [2, 4, 6], ol: 'guclendir' }, { k: 'iksir', t: '{n} iksir iç', n: [2, 5, 8], ol: 'iksir' }
    ]
  };
  // ana hikâye: her bölgede 3 adım (öldür, elit, boss) → sonraki bölge
  V.bolgeler.forEach(function (b, i) {
    V.hikaye.push({ b: i, ol: 'oldurB' + i, n: 25, t: b.n + ': 25 düşman yen', od: { akce: 40 * Math.pow(1.6, i), xpCarpan: .2 } });
    V.hikaye.push({ b: i, ol: 'elitB' + i, n: 1, t: b.n + ': bir elit yen', od: { akce: 80 * Math.pow(1.6, i), xpCarpan: .3 } });
    V.hikaye.push({ b: i, ol: 'bossB' + i, n: 1, t: b.n + ': ' + b.dusman[4][0] + '’ı yen', od: { akce: 200 * Math.pow(1.6, i), xpCarpan: .5, kut: i >= 2 ? 1 : 0 } });
  });
  G.KV = V;
})(typeof window !== 'undefined' ? window : globalThis);
