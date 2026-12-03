/* Ergenekon — Atölye (meslekler ve üretim kuyruğu) için merkezi veri. Claude, 3 Aralık 2026.
   Denge değerleri yalnız buradan değişir. Taban kaynak bedelleri (odun, et, demir, kömür) Ocak'la ölçeklenir: bedel × 1,18^Ocak (craft() ile aynı ölçek).
   Malzemeler (deri, kemik, balık, bitki, su, at, erzak, iksir, silah, zırh) ölçeklenmez; Ambar sınırına tabidir. */
(function (G) {
  'use strict';
  G.EG_ATOLYE = {
    v: 1,
    offlineMax: 43200,            // çevrim dışı en çok 12 saat (oyunun genel kuralı)
    matCap0: 300, matCapAmbar: 1, // malzeme deposu = 300 × (1 + Ambar Sv)
    lines: { base: 1, perOcak: 8, max: 5 }, // usta hattı = 1 + ⌊Ocak/8⌋, en çok 5
    xp: { base: 30, k: 1.15 },    // meslek seviyesi tecrübesi = ⌊30 × 1,15^Sv⌋; seviye en çok Ocak (piramit)
    speedPerLv: 0.02,             // her meslek seviyesi +%2 hız
    masteryPer10: 0.05,           // her 10 seviyede +%5 çift ürün şansı
    rezerv: 0.2,                  // varsayılan: taban kaynağın depo sınırının %20'si üretime harcanmaz
    iksirPct: 40,                 // varsayılan: Alp canı %40'ın altına inince iksir
    iksirHeal: 0.4,               // iksir en yüksek canın %40'ını verir
    MAT: {
      deri: { n: 'Deri', i: '🟫' }, kemik: { n: 'Kemik', i: '🦴' }, balik: { n: 'Balık', i: '🐟' },
      bitki: { n: 'Şifalı ot', i: '🌿' }, su: { n: 'Pınar suyu', i: '💧' }, at: { n: 'At', i: '🐎' },
      erzak: { n: 'Erzak', i: '🥖' }, iksir: { n: 'Şifa iksiri', i: '🧪' }, silah: { n: 'Silah', i: '🗡️' }, zirh: { n: 'Zırh', i: '🛡️' }
    },
    BASE: { odun: 'Odun', et: 'Et', demir: 'Demir', komur: 'Kömür', celik: 'Çelik' },
    // Meslekler. o: açılış Ocak seviyesi. Ticaret, tamgacılık, keşif, madencilik ve odunculuk sıradaki paketlerde (kervan, tamga, sefer) bağlanacak.
    MESLEK: {
      avcilik: { n: 'Avcılık', o: 1, d: 'Deri ve kemik' },
      toplayicilik: { n: 'Toplayıcılık', o: 1, d: 'Şifalı ot ve pınar suyu' },
      balikcilik: { n: 'Balıkçılık', o: 2, d: 'Balık' },
      ascilik: { n: 'Aşçılık', o: 2, d: 'Erzak' },
      demircilik: { n: 'Demircilik', o: 3, d: 'Çelik ve silah' },
      sifacilik: { n: 'Şifacılık', o: 3, d: 'Şifa iksiri' },
      dericilik: { n: 'Dericilik', o: 4, d: 'Zırh' },
      atcilik: { n: 'At yetiştiriciliği', o: 6, d: 'At ve süvari' }
    },
    // İşler. m: meslek, t: saniye, in: girdi (taban kaynak ölçekli), out: çıktı, xp: tecrübe.
    // out.celik → s.r.celik (mevcut çelik); out.atli → Kışla'ya atlı asker (asker kapasitesi sınırı).
    IS: {
      av: { n: 'Av', m: 'avcilik', t: 12, in: {}, out: { deri: 1, kemik: 1 }, xp: 4 },
      ot: { n: 'Ot ve su toplama', m: 'toplayicilik', t: 10, in: {}, out: { bitki: 1, su: 1 }, xp: 3 },
      balik: { n: 'Balık tutma', m: 'balikcilik', t: 10, in: {}, out: { balik: 2 }, xp: 3 },
      erzak: { n: 'Etli erzak', m: 'ascilik', t: 20, in: { et: 30, bitki: 2 }, out: { erzak: 2 }, xp: 6 },
      erzak2: { n: 'Balıklı erzak', m: 'ascilik', t: 20, in: { balik: 4, bitki: 2 }, out: { erzak: 2 }, xp: 6 },
      celik: { n: 'Çelik eritme', m: 'demircilik', t: 30, in: { demir: 8, komur: 4 }, out: { celik: 1 }, xp: 8 },
      silah: { n: 'Silah dövme', m: 'demircilik', t: 60, in: { odun: 30, demir: 20, celik: 1 }, out: { silah: 1 }, xp: 14 },
      iksir: { n: 'Şifa iksiri', m: 'sifacilik', t: 40, in: { bitki: 5, su: 3 }, out: { iksir: 1 }, xp: 10 },
      zirh: { n: 'Zırh dikme', m: 'dericilik', t: 60, in: { deri: 4, kemik: 2, demir: 20 }, out: { zirh: 1 }, xp: 14 },
      at: { n: 'Tay büyütme', m: 'atcilik', t: 120, in: { erzak: 1 }, out: { at: 1 }, xp: 16 },
      suvari: { n: 'Süvari donatma', m: 'atcilik', t: 120, in: { at: 1, erzak: 2, silah: 1, zirh: 1 }, out: { atli: 10 }, xp: 30, kisla: 1 }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
