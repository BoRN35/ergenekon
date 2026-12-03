// Kutluk (Ötüken – Kut ve Kağanlık) motoru: kayıt, karakter, savaş, ganimet, envanter, görevler, çevrim dışı.
import assert from 'node:assert/strict';
await import('../public/kutluk/veri.js');
await import('../public/kutluk/motor.js');
const { KM, KV } = globalThis;

// ---- veri bütünlüğü ----
assert.equal(KV.bolgeler.length, 10);
assert.equal(Object.keys(KV.siniflar).length, 6);
assert.equal(Object.keys(KV.ozellikler).length, 13);
assert.equal(Object.keys(KV.yuvalar).length, 14);
assert.equal(KV.kaliteler.length, 8);
assert.equal(KV.hikaye.length, 30);
KV.bolgeler.forEach((b, i) => { assert.equal(b.dusman.length, 5); b.mat.forEach(m => assert.ok(KV.kaynaklar[m], m)); if (i) assert.ok(b.sv[0] > KV.bolgeler[i - 1].sv[4]); });
for (let L = 1; L < 100; L++) assert.ok(KV.denge.xpGerek(L + 1) > KV.denge.xpGerek(L));

// ---- kayıt: bilinmeyen alan korunur, eksikler tamamlanır, bozuk kod reddedilir ----
const eski = { sinif: 'kam', lv: 7, k: { akce: 99 }, gelecekAlan: { x: 1 } };
const n = KM.normalize(eski, 1000);
assert.deepEqual(n.gelecekAlan, { x: 1 });
assert.equal(n.k.akce, 99); assert.equal(n.k.kut, 0); assert.equal(n.lv, 7); assert.ok(n.ayar && n.ist && Array.isArray(n.env));
assert.equal(KM.normalize(null), null); assert.equal(KM.normalize({ x: 1 }), null);
const kod = KM.kod(n); const geri = KM.kodOku(kod);
assert.equal(geri.lv, 7); assert.deepEqual(geri.gelecekAlan, { x: 1 });
assert.equal(KM.kodOku(kod.slice(0, -4) + 'AAAA'), null, 'bozuk kod');
assert.equal(KM.kodOku('rastgele'), null);

// ---- karakter: seviye, puan ----
const st = KM.yeni('alp', 0);
assert.equal(KM.tecrubeVer(st, KM.xpGerek(1) + KM.xpGerek(2)), 2);
assert.equal(st.lv, 3); assert.equal(st.puan, 6);
const atk0 = KM.ozellik(st).saldiri; assert.ok(KM.puanVer(st, 'guc', 6)); assert.ok(KM.ozellik(st).saldiri > atk0); assert.equal(st.puan, 0);
assert.equal(KM.puanVer(st, 'guc', 1), false, 'puan yokken verilmez');
st.k.akce = 1e6; assert.ok(KM.puanSifirla(st)); assert.equal(st.puan, 6); assert.equal(st.dag.guc, 0);
const yuksek = KM.yeni('yayci', 0); KM.tecrubeVer(yuksek, 1e30); assert.equal(yuksek.lv, KV.maksSeviye, 'seviye sınırı');

// ---- eşya: kalite güç sırası, giyme, yüzük iki yuva, parçalama ----
const R = KM.rng(5), es = KM.yeni('alp', 0);
const s0 = KM.esyaUret(es, R, 10, 0, 'silah'), s4 = KM.esyaUret(es, R, 10, 4, 'silah');
assert.ok(KM.esyaDeger(s4).saldiri > KM.esyaDeger(s0).saldiri);
assert.equal(s4.ek.length, KV.kaliteler[4].ek);
es.env.push(s0); const a0 = KM.ozellik(es).saldiri; assert.ok(KM.giy(es, s0.id)); assert.ok(KM.ozellik(es).saldiri > a0);
const y1 = KM.esyaUret(es, R, 5, 1, 'yuzuk1'), y2 = KM.esyaUret(es, R, 5, 1, 'yuzuk2');
es.env.push(y1, y2); KM.giy(es, y1.id); KM.giy(es, y2.id);
assert.ok(es.giy.yuzuk1 && es.giy.yuzuk2, 'iki yüzük birlikte');
const once = es.k.demir; es.env.push(s4); const pv = KM.parcala(es, s4.id); assert.ok(pv.demir > 0 && es.k.demir === once + pv.demir); assert.ok(!es.env.includes(s4));
// çanta dolu: yeni eşya kaybolmaz, malzemeye döner
for (let i = 0; i < KV.envanterBoyu; i++) es.env.push(KM.esyaUret(es, R, 1, 0));
const d0 = es.k.akce; const r = KM.envEkle(es, KM.esyaUret(es, R, 1, 0)); assert.ok(r.parca); assert.equal(es.env.length, KV.envanterBoyu); assert.ok(es.k.akce > d0);

// ---- güçlendirme: başarısızlıkta eşya bozulmaz, seviye düşmez, şans birikir ----
const g = KM.yeni('alp', 0); const it = KM.esyaUret(g, R, 10, 2, 'silah'); g.k.akce = 1e9; g.k.demir = 1e6; g.k.tas = 1e6; g.k.celik = 1e6;
for (let i = 0; i < 300 && it.g < 15; i++) { const was = it.g; const s = KM.gSans(it); const x = KM.guclendir(g, it, R); assert.ok(x.ok); assert.ok(it.g >= was); if (!x.basari) assert.ok(KM.gSans(it) > s || s >= 1); }
assert.equal(it.g, 15); assert.equal(KM.guclendir(g, it, R).ok, false, '+15 üstü yok');
const fakir = KM.yeni('alp', 0), it2 = KM.esyaUret(fakir, R, 10, 0, 'silah'); fakir.k.akce = 0;
assert.equal(KM.guclendir(fakir, it2, R).ok, false); assert.equal(it2.g, 0);

// ---- savaş: gerçek hesapla düşman yenilir, tecrübe/akçe/malzeme gelir; ölüm yok sayılmaz ----
const sv = KM.yeni('bahadir', 0); KM.savasBasla(sv, 0, 0);
const rap = KM.savasIlerle(sv, 600, KM.rng(9), KM.bosRapor());
assert.ok(rap.oldur > 20, 'on dakikada düşman yenilir: ' + rap.oldur);
assert.ok(rap.xp > 0 && rap.akce > 0); assert.ok(sv.lv > 1); assert.ok(Math.abs(rap.sure - 600) < 1);
assert.equal(KM.savasBasla(sv, 5, 0), false, 'kilitli bölge seçilemez');
// boss: yenilince sonraki bölge açılır
const bs = KM.yeni('alp', 0); bs.lv = 30; bs.ayar.durKalite = 9; KM.savasBasla(bs, 0, 4);
const br = KM.savasIlerle(bs, 300, KM.rng(3), KM.bosRapor());
assert.ok(br.boss >= 1, 'güçlü kahraman bossu yener'); assert.equal(bs.acik, 2); assert.equal(br.yeniBolge, 1);
// güçsüz kahraman bossa karşı düşer, iksir içer, ölüm sayılır, oyun kilitlenmez
const zs = KM.yeni('kam', 0); KM.tecrubeVer(zs, 0); bs.acik = 2; zs.acik = 2; KM.savasBasla(zs, 1, 4);
const zr = KM.savasIlerle(zs, 600, KM.rng(4), KM.bosRapor());
assert.ok(zr.olum >= 1 && zr.boss === 0); assert.ok(zr.iksir >= 1, 'iksir kendiliğinden içildi'); assert.ok(zs.sv.hp >= 0);
// akıllı geri dönüş: üst üste yenilince daha zayıf düşmana geçer (takılıp kalmaz)
const og = KM.yeni('alp', 0); og.acik = 2; og.iksir.can = 0; og.k.bitki = 0; KM.savasBasla(og, 1, 3);
const ogr = KM.savasIlerle(og, 1800, KM.rng(11), KM.bosRapor());
assert.ok(ogr.geri >= 1 && (og.sec.b < 1 || og.sec.d < 3), 'geri dönüldü'); assert.ok(ogr.oldur > 0, 'sonunda düşman yenildi');
// durdurma kuralı: seçilen kalite düşünce savaş durur
const dk = KM.yeni('alp', 0); dk.ayar.durKalite = 0; KM.savasBasla(dk, 0, 0); const dr = KM.savasIlerle(dk, 3600, KM.rng(2), KM.bosRapor());
assert.ok(dr.dur && dk.ayar.otoSavas === false);
// otomatik parçalama kuralı
const op = KM.yeni('yayci', 0); op.ayar.parcalaAlti = 8; KM.savasBasla(op, 0, 0); KM.savasIlerle(op, 3600, KM.rng(6), KM.bosRapor());
assert.equal(op.env.length, 0); assert.ok(op.say.parcala > 0);

// ---- aynı tohum aynı sonuç (çevrim içi/dışı hesap aynı) ----
function kos(sec, parca) { const s = KM.yeni('suvari', 0); KM.savasBasla(s, 0, 0); const R2 = KM.rng(77); for (let t = 0; t < sec; t += parca) KM.savasIlerle(s, parca, R2, KM.bosRapor()); return s; }
const tek = kos(1200, 1200), cok = kos(1200, 0.25);
assert.equal(tek.ist.oldur, cok.ist.oldur, 'parça parça ve tek seferde aynı öldürme'); assert.equal(tek.lv, cok.lv);

// ---- çevrim dışı: 12 saat sınırı, saat geri alınırsa kazanç yok, aynı süre iki kez sayılmaz ----
const cd = KM.yeni('boru', 0); KM.savasBasla(cd, 0, 0);
const c1 = KM.cevrimdisi(cd, 30 * 3600 * 1000, KM.rng(1));
assert.equal(Math.round(c1.sure), 12 * 3600); assert.ok(c1.gercek > c1.sinir); assert.ok(c1.oldur > 100);
const c2 = KM.cevrimdisi(cd, 30 * 3600 * 1000, KM.rng(1)); assert.equal(c2.sure, 0, 'aynı an ikinci kez: kazanç yok');
const c3 = KM.cevrimdisi(cd, 20 * 3600 * 1000, KM.rng(1)); assert.equal(c3.sure, 0, 'saat geri: kazanç yok'); assert.equal(cd.t, 30 * 3600 * 1000);
cd.cdY = 2; assert.equal(KM.cdSinir(cd), 48 * 3600);

// ---- görevler: hikâye ve günlük ----
const gv = KM.yeni('alp', 0); KM.savasBasla(gv, 0, 0); KM.gunluk(gv, 0);
KM.savasIlerle(gv, 3600, KM.rng(8), KM.bosRapor());
assert.equal(KM.hikaye(gv).v, 25); const ak = gv.k.akce; assert.ok(KM.hikayeAl(gv)); assert.ok(gv.k.akce > ak); assert.equal(gv.hk, 1);
assert.equal(KM.hikayeAl(gv) === null || gv.hk === 2, true);
const gg = KM.gunluk(gv, 0); assert.equal(gg.g.length, 3); const yap = gg.g.findIndex(x => x.v >= x.n);
if (yap >= 0) { assert.ok(KM.gunlukAl(gv, yap)); assert.equal(KM.gunlukAl(gv, yap), null, 'iki kez alınmaz'); }
assert.notEqual(KM.gunluk(gv, 864e5).d, 0, 'ertesi gün yenilenir');

console.log('kutluk: bütün testler geçti');
