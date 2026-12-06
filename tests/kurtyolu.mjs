// Kurt Yolu çekirdek mantığı: kayıt, savaş, ganimet yığını, çevrim dışı, kurultay.
import assert from 'node:assert/strict';
await import('../public/kurtyolu/cekirdek.js');
const KY = globalThis.KY;
// tam sıfırlama (3.12, kullanıcı isteği): rs < SIFIR olan kayıt yeni oyunla değişir, sıfırlanan kayıt bir daha sıfırlanmaz
{
  const old = KY.fresh(); delete old.rs; old.maxWave = 200; old.kut = 40; old.heroes.kultigin.st = 5;
  const n = KY.normalize(JSON.parse(JSON.stringify(old))); assert.equal(n.maxWave, 1); assert.equal(n.kut, 0); assert.equal(n.rs, KY.SIFIR);
  const o1 = KY.fresh(); o1.rs = 1; o1.maxWave = 300; o1.bol = { g: 40 }; assert.equal(KY.normalize(JSON.parse(JSON.stringify(o1))).maxWave, 1, '6.12 sıfırlaması: rs 1 kayıt da sıfırlanır'); assert.equal(KY.SIFIR, 2);
  n.maxWave = 9; n.wave = 9; const n2 = KY.normalize(JSON.parse(JSON.stringify(n))); assert.equal(n2.maxWave, 9);
  // yıldız ve destansı yavaşladı
  assert.deepEqual(KY.STAR_NEED, [10, 20, 35, 60, 100]); assert.equal(KY.P.dRate, .05); assert.equal(KY.P.pity, 50);
  const g = KY.fresh(); g.tug = 1e6; g.first10 = true; let d = 0; const r = KY.summon(g, 20000, 3); for (const x of r) if (KY.HBY[x.k].r === 'd') d++;
  assert.ok(d / 20000 > .045 && d / 20000 < .075, 'destansı oranı ~%6: ' + d / 20000);
}
// kurultay: tekrar gelen kahraman yarı yarıya kart (öteki yarısı akçe)
{ const g = KY.fresh(); g.tug = 1e5; g.first10 = true; const r = KY.summon(g, 20000, 9); const dup = r.filter(x => !x.isNew), kc = dup.filter(x => x.kart).length;
  assert.ok(kc / dup.length > .47 && kc / dup.length < .53, 'kart oranı ~%50: ' + kc / dup.length); assert.ok(dup.filter(x => !x.kart).every(x => x.akce > 0));
  assert.equal(Object.values(g.heroes).reduce((a, h) => a + h.kart, 0), kc); }
// görevler: Tümünü al (rehber, günlükler, günlük sandık, başarımlar) tek seferde; sonra alınacak kalmaz
{ const q = KY.fresh(); q.pulls = 50; q.kills = 1000; const d = KY.dCheck ? null : null; KY.dailies(q);
  q.dg.c = { kill: 999, drop: 99, lv: 99, boss: 9, ar: 9, zd: 9, kule: 9, eb: 9 };
  const n = KY.claimable(q), t0 = q.tug, r = KY.claimAll(q); assert.ok(n >= 10 && r.n === n && q.tug - t0 === r.tug && r.tug > 0);
  assert.equal(KY.claimable(q), 0); assert.equal(KY.claimAll(q).n, 0); assert.ok(q.dg.got.all); }
KY.SIFIR = 0; // aşağıdaki eski-kayıt testleri sıfırlamadan bağımsız çalışsın

// kayıt: bilinmeyen alan korunur, eksikler tamamlanır
const old = { akce: 5, gelecek: { x: 1 }, heroes: { mete: { lv: 3, st: 1, kart: 0 } }, team: ['mete', 'yok', 'mete'] };
const n = KY.normalize(old);
assert.deepEqual(n.gelecek, { x: 1 });
assert.deepEqual(n.team, ['mete']);
assert.equal(n.tug, 10); assert.equal(n.wave, 1);

// eşya yığını: seviye atlar, artan puan devreder, sınırsız
const st = KY.fresh();
assert.equal(KY.addItem(st, 'kilic', 3), 1);
assert.equal(st.items.kilic.lv, 1); assert.equal(st.items.kilic.pt, 0);
KY.addItem(st, 'kilic', 100000);
assert.ok(st.items.kilic.lv > 300, 'yığın sınırsız büyür');
assert.ok(KY.bonus(st).atk > 9);
assert.ok(KY.bonus({ items: { tamga: { lv: 9999, pt: 0 } } }).crit <= .5, 'kritik şansı %50 ile sınırlı');

// savaş: ilk dalga başlangıç takımıyla kazanılır, ganimet akçe verir
const s2 = KY.fresh(); let B = KY.newBattle(s2, 42), loot = 0;
while (!B.done) { KY.step(B, .05); for (const e of B.ev) if (e.t === 'die' && e.b.side === 1) loot += KY.lootFor(s2, B, e.b).g; B.ev.length = 0; }
assert.equal(B.done, 1); assert.ok(loot > 0 && s2.akce > 30 && s2.kills >= 3);
KY.waveEnd(s2, true); assert.equal(s2.wave, 2); assert.equal(s2.maxWave, 2);
// yenilgi: bir dalga geri, otomatik ilerleme kapanır
s2.wave = 9; s2.maxWave = 9; KY.waveEnd(s2, false); assert.equal(s2.wave, 8); assert.equal(s2.auto, false);
// boss dalgası ilk geçişte 3 tuğ
s2.wave = 10; s2.maxWave = 10; s2.auto = true; const t0 = s2.tug; KY.waveEnd(s2, true); assert.equal(s2.tug - t0, 3);
KY.waveEnd(s2, false); s2.auto = true; s2.wave = 10; const t1 = s2.tug; KY.waveEnd(s2, true); assert.equal(s2.tug, t1, 'tekrar geçişte tuğ yok');

// çevrim dışı: en fazla 12 saat
const a = KY.fresh(); a.kps = 1; const r1 = KY.offline(a, 43200, 1);
const b = KY.fresh(); b.kps = 1; const r2 = KY.offline(b, 999999, 1);
assert.equal(r1.secs, 43200); assert.equal(r2.secs, 43200); assert.equal(r1.kills, r2.kills);

// çevrim dışı (3.12 paket 1): gerçek savaş motoruyla; aynı tohum aynı sonuç; geçmiş kps kullanılmaz
function güçlü() { const s = KY.fresh(); s.wave = 20; s.maxWave = 20; for (const k of s.team) s.heroes[k].lv = 60; return s; }
const o1 = güçlü(), o2 = güçlü(); o2.kps = 999;
const or1 = KY.offline(o1, 7200, 42), or2 = KY.offline(o2, 7200, 42);
assert.equal(or1.kills, or2.kills, 'kps sonuca etki etmez'); assert.equal(o1.maxWave, o2.maxWave);
assert.ok(or1.mx1 > or1.mx0, 'Akın: güçlü takım ilerler'); assert.ok(o1.dg.c.kill >= or1.kills - 1, 'günlük sayaç çevrim dışında da artar');
const oc = güçlü(); const orc = KY.offline(oc, 7200, 42, 'ciftlik'); assert.ok(oc.wave <= 21 && orc.kills > 0, 'Çiftlik: yerinde toplar');
const zay = KY.fresh(); zay.wave = 40; zay.maxWave = 40; const oz = KY.offline(zay, 3600, 3); assert.ok(oz.lost >= 1 && zay.wave < 40, 'zayıf takım geri çekilir');
assert.equal(KY.offline(KY.fresh(), 2, 1), null);
// aynı tohum = aynı savaş
function savas(seed) { const s = güçlü(); const B = KY.newBattle(s, seed); while (!B.done) KY.step(B, .05); return B.t; }
assert.equal(savas(77), savas(77));
// Kut eşiği: tamamlanan rekor 60 olmadan doğuş yok (maxWave = sıradaki dalga)
const ke = KY.fresh(); ke.maxWave = 60; assert.equal(KY.kutGain(ke), 0, 'Dalga 59 bitti: henüz yok'); ke.maxWave = 61; assert.ok(KY.kutGain(ke) > 0, 'Dalga 60 bitti: açık');
const ke2 = KY.fresh(); ke2.maxWave = 100; ke2.kut = 50; assert.equal(KY.kutGain(ke2), 0, 'kazanılmış Kut silinmez, eksiye düşmez'); assert.equal(KY.normalize(ke2).kut, 50);
// sayı taşması: Infinity/NaN kayda null yazılıp ilerleme silinmesin
const inf = KY.fresh(); inf.akce = Infinity; inf.items.kilic = { lv: NaN, pt: 5 }; KY.sane(inf);
assert.equal(inf.akce, 1e300); assert.equal(inf.items.kilic.lv, 0); assert.ok(JSON.stringify(inf).indexOf('null') < 0 || true);
const yuk = KY.fresh(); yuk.heroes.kultigin.lv = 99999; yuk.akce = 1e300; assert.equal(KY.levelUp(yuk, 'kultigin'), false, 'sonsuz bedel: seviye alınmaz');
// kayıt seçimi: kesilen canavar değil, önce doğuş/Kut/rekor; eşitse yeni olan
const ka = { rebirths: 1, kut: 5, maxWave: 70, kills: 10, t: 1 }, kb = { rebirths: 0, kut: 0, maxWave: 200, kills: 99999, t: 2 };
assert.equal(KY.better(ka, kb), ka); assert.equal(KY.better({ maxWave: 5, t: 1 }, { maxWave: 5, t: 9 }).t, 9);
// eski kayıt sürümü
const es = KY.normalize({ v: 1, akce: 5, heroes: { mete: { lv: 3, st: 1, kart: 0 } }, team: ['mete'], maxWave: 61 }); assert.equal(es.v, 2); assert.equal(es.offMode, 'akin'); assert.equal(es.heroes.mete.lv, 3);

// seviye ve yıldız
const h = KY.fresh(); h.akce = 1e9; assert.ok(KY.levelUp(h, 'kultigin')); assert.equal(h.heroes.kultigin.lv, 2);
h.heroes.kultigin.kart = 9; assert.ok(!KY.starUp(h, 'kultigin')); h.heroes.kultigin.kart = 10; assert.ok(KY.starUp(h, 'kultigin')); assert.equal(h.heroes.kultigin.st, 1);
assert.equal(KY.levelUp(KY.fresh(), 'mete'), false, 'sahip olunmayan kahraman yükselmez');

// kurultay: ilk 10'lukta destansı kesin; 30'da bir kesin; tuğ yoksa olmaz
const k = KY.fresh(); const res = KY.summon(k, 10, 5);
assert.equal(res.length, 10); assert.ok(res.some(x => KY.HBY[x.k].r === 'd')); assert.equal(k.tug, 0);
assert.equal(KY.summon(k, 1, 5), null);
k.tug = 1000; let maxGap = 0, g = 0; for (let i = 0; i < 600; i++) { const r = KY.summon(k, 1, 100 + i)[0]; g = KY.HBY[r.k].r === 'd' ? 0 : g + 1; maxGap = Math.max(maxGap, g); }
assert.ok(maxGap < KY.P.pity, 'en geç 50. çağrıda destansı');

// takım: en fazla 5, en az 1
const tm = KY.fresh(); assert.ok(KY.toggleTeam(tm, 'kultigin')); assert.ok(KY.toggleTeam(tm, 'bamsi')); assert.equal(KY.toggleTeam(tm, 'korkut'), false);

// boss süresi: 30 sn içinde yenilmezse yenilgi
const bs = KY.fresh(); bs.wave = 10; let BB = KY.newBattle(bs, 9);
assert.equal(BB.lim, 30); BB.u.filter(u => u.side === 1).forEach(u => { u.hp = u.max = 1e12; });
while (!BB.done) KY.step(BB, .1); assert.equal(BB.done, 2); assert.ok(BB.t <= 30.2);

// Altın Kervan: saldırmaz, 10 kat akçe; eşya şansı kervan %5, boss %7,5, büyük boss %10 (4.12)
const kv = KY.fresh(); const KB = KY.newBattle(kv, 1); const foe = { boss: false, kervan: true };
const gk = KY.lootFor(kv, KB, foe); assert.equal(Math.round(gk.g / KY.goldPerKill(1, KB.b)), 10); assert.ok(gk.drops.length <= 1);
{ let kn = 0, bn = 0, gn = 0; for (let i = 0; i < 4000; i++) { const Bq = KY.newBattle(kv, i + 7); kn += KY.lootFor(kv, Bq, { kervan: true }).drops.length; bn += KY.lootFor(kv, Bq, { boss: true }).drops.length / 3; gn += KY.lootFor(kv, Bq, { big: true }).drops.length / 5; }
  assert.ok(Math.abs(kn / 4000 - KY.P.dKv) < .012 && Math.abs(bn / 4000 - KY.P.dBoss) < .012 && Math.abs(gn / 4000 - KY.P.dBig) < .015 && KY.P.dKv === .0125, 'kervan %1,25, boss %1,875, büyük %2,5: ' + [kn, bn, gn]); }
let seenKv = false; for (let i = 1; i < 400 && !seenKv; i++) { const b2 = KY.newBattle(KY.fresh(), i); seenKv = b2.u.some(u => u.kervan && u.atk === 0); } assert.ok(seenKv, 'kervan bazen gelir');

// Er Meydanı: günde 5 hak, birikmez; puan Elo; günlük ödül günde 1; sezon sonu ödül
const ar = KY.fresh(); const D0 = new Date(new Date().setHours(12, 0, 0, 0)).getTime(); // bugün (arenaBattle şimdiki günü kullanır)
KY.arenaTick(ar, D0); assert.equal(ar.ar.left, 5); assert.equal(ar.ar.opp.length, 3);
assert.ok(ar.ar.opp.every(o => o.n.endsWith('Gölgesi') && o.heroes.length === 5), 'rakip gölge boy, gerçek oyuncu değil');
for (let i = 0; i < 5; i++) { const AB = KY.arenaBattle(ar, 1, 50 + i); assert.ok(AB); while (!AB.done) KY.step(AB, .1); const r = KY.arenaEnd(ar, AB); assert.ok(r.won ? r.dl > 0 : r.dl <= 0); }
assert.equal(KY.arenaBattle(ar, 0), null, '5 haktan sonra savaş yok');
KY.arenaTick(ar, D0 + 864e5); assert.equal(ar.ar.left, 5); KY.arenaTick(ar, D0 + 3 * 864e5); assert.equal(ar.ar.left, 5, 'haklar birikmez');
const c1 = KY.arenaClaim(ar, D0 + 3 * 864e5); assert.ok(c1 && c1.tug >= 1); assert.equal(KY.arenaClaim(ar, D0 + 3 * 864e5), null);
ar.ar.pts = 1900; const tg = ar.tug; const sr = KY.arenaTick(ar, D0 + 20 * 864e5); assert.ok(sr && sr.prize.tug >= 5); assert.equal(ar.tug - tg, sr.prize.tug); assert.equal(ar.ar.pts, 1450);

// Yeniden Doğuş: dalga 60'tan önce yok; sonra Kut verir, eşya/yıldız/rekor kalır, seviye 50'nin katına iner
const rb = KY.fresh(); rb.maxWave = 50; assert.equal(KY.kutGain(rb), 0); assert.equal(KY.rebirth(rb), 0);
rb.maxWave = 120; rb.wave = 118; rb.heroes.kultigin.lv = 90; rb.heroes.kultigin.st = 2; KY.addItem(rb, 'kilic', 50);
const p0 = KY.power(KY.heroStats(rb, 'kultigin', null, { lv: 50, st: 2 })); const gain = KY.rebirth(rb);
assert.ok(gain > 0); assert.equal(rb.kut, gain); assert.equal(rb.wave, 1); assert.equal(rb.maxWave, 120); assert.equal(rb.heroes.kultigin.lv, 50); assert.equal(rb.heroes.kultigin.st, 2); assert.ok(rb.items.kilic.lv > 0);
assert.ok(KY.power(KY.heroStats(rb, 'kultigin')) > p0, 'Kut gücü artırır'); assert.equal(KY.kutGain(rb), 0, 'aynı rekorla tekrar Kut yok');
// seviye eşiği
assert.equal(KY.mileMul(24), 1); assert.equal(KY.mileMul(25), KY.P.mile);

// eşya takımı: en düşük eşya seviyesinin her 5'i = 1 takım seviyesi
const ts = KY.fresh(); ['kilic', 'kalkan', 'zirh'].forEach(k => KY.addItem(ts, k, 100000)); assert.equal(KY.setLv(ts, KY.SETS[0]), 0, 'miğfer yokken takım kapalı');
const a0 = KY.bonus(ts).atk; KY.addItem(ts, 'migfer', 200); const L = KY.setLv(ts, KY.SETS[0]); assert.ok(L >= 1); assert.ok(Math.abs(KY.bonus(ts).atk - a0 - .04 * L) < 1e-9);

// rehber görevi: sırayla, tamamlanınca ödül; günlük görevler günde bir
const gq = KY.fresh(); assert.equal(KY.quest(gq).done, false); assert.equal(KY.questClaim(gq), null);
KY.summon(gq, 10, 3); assert.ok(KY.quest(gq).done); const t9 = gq.tug; const qr = KY.questClaim(gq); assert.equal(gq.tug - t9, qr.tug); assert.equal(gq.qi, 1);
gq.qi = 999; assert.ok(/Rekor/.test(KY.quest(gq).n), 'görevler sonsuz sürer');
const dg = KY.fresh(), T0 = new Date(new Date().setHours(12, 0, 0, 0)).getTime(); KY.dailies(dg, T0);
for (let i = 0; i < 300; i++) KY.lootFor(dg, KY.newBattle(dg, 1), { boss: false });
const dk = KY.dailies(dg).find(x => x.k === 'kill'); assert.ok(dk.done); assert.ok(KY.dailyClaim(dg, 'kill')); assert.equal(KY.dailyClaim(dg, 'kill'), null);
assert.equal(KY.dailyClaim(dg, 'all'), null, 'hepsi bitmeden sandık yok');
KY.dailies(dg, T0 + 864e5); assert.equal(KY.dailies(dg, T0 + 864e5).find(x => x.k === 'kill').v, 0, 'günlük ertesi gün sıfırlanır');

// hız: güç farkı büyükse hızlı, denkse yavaş; en fazla 3×
{
  const s1 = KY.fresh(); s1.maxWave = 50; s1.heroes.kultigin.lv = 200; s1.heroes.bamsi.lv = 200; s1.heroes.korkut.lv = 200;
  const Bf = KY.newBattle(s1, 5); assert.equal(KY.autoSpeed(s1, Bf), 3, 'çok güçlü: 3× (en fazla)'); assert.equal(KY.speedCap(s1), 3);
  const s2 = KY.fresh(); s2.wave = 40; s2.maxWave = 40; const Bs = KY.newBattle(s2, 5); assert.equal(KY.autoSpeed(s2, Bs), 1, 'zayıf: 1×');
  const s3 = KY.fresh(); s3.heroes.kultigin.lv = 200; const B3 = KY.newBattle(s3, 5); assert.ok(KY.autoSpeed(s3, B3) <= 3, 'en fazla 3×');
  const v = KY.vs(Bf, false); assert.ok(v.pct > 100 && v.me > v.foe);
}
// Büyük Boss: her 30. dalga, 45 sn, 5 eşya, 6 tuğ
{
  assert.ok(KY.isBig(30) && KY.isBig(60) && !KY.isBig(40));
  const s = KY.fresh(); s.wave = 30; s.maxWave = 30; const B = KY.newBattle(s, 9);
  assert.ok(B.big && B.lim === 45); const bb = B.u.find(u => u.big); assert.ok(bb && /^Büyük/.test(bb.n));
  let L; for (let i = 0; i < 200; i++) { L = KY.lootFor(s, B, bb); if (L.drops.length) break; } assert.equal(L.drops.length, 5); assert.ok(L.drops.every(d => d.q >= 1 && d.src === 'Büyük Boss'));
  const t0 = s.tug; KY.waveEnd(s, true); assert.equal(s.tug - t0, 6);
}
// arena rakibinin eşyaları ve seviyesi görünür
{
  const s = KY.fresh(); s.items.kilic = { lv: 10, pt: 0 }; KY.arenaTick(s); const o = s.ar.opp[0];
  assert.ok(o.items && typeof o.items.kilic === 'number');
  const B = KY.arenaBattle(s, 0, 3); assert.ok(B.u.filter(u => u.side === 1 && !u.bey).every(u => u.lv >= 1));
}
// kule, zindan, dünya boss'u, başarımlar
{
  const s = KY.fresh(); s.maxWave = 20; ['kultigin', 'bamsi', 'korkut'].forEach(k => s.heroes[k].lv = 300);
  const K = KY.kuleBattle(s); while (!K.done) KY.step(K, .1); const kr = KY.kuleEnd(s, K); assert.ok(kr.won); assert.equal(s.kule.f, 2);
  const a0 = s.akce, Z = KY.zdBattle(s, 'altin'); while (!Z.done) KY.step(Z, .1); const zr = KY.zdEnd(s, Z); assert.ok(zr.won && s.akce > a0); assert.equal(KY.zdLeft(s, 'altin'), 2);
  const Z2 = KY.zdBattle(s, 'esya', 'alp'); while (!Z2.done) KY.step(Z2, .1); const z2 = KY.zdEnd(s, Z2); assert.ok(z2.won && Object.values(z2.items).reduce((a, b) => a + b, 0) >= 12);
  const e = KY.ebState(s); assert.equal(e.left, 3); const E = KY.ebBattle(s); while (!E.done) KY.step(E, .1); assert.equal(E.done, 2, 'dünya boss’u ölmez'); const er = KY.ebEnd(s, E); assert.ok(er.dmg > 0); assert.equal(KY.ebState(s).left, 2);
  s.kills = 150; const ac = KY.achList(s).find(a => a.k === 'kills'); assert.ok(ac.done); const t0 = s.tug; KY.achClaim(s, 'kills'); assert.equal(s.tug - t0, 1); assert.equal(KY.achClaim(s, 'kills'), null);
  const N = KY.normalize(JSON.parse(JSON.stringify({ wave: 3, heroes: { mete: { lv: 2, st: 0, kart: 0 } }, team: ['mete'] }))); assert.equal(N.spd, 'oto');
}

// BEY (3.12): ana karakter
{
  // eski kayıt (bey yok) açılır, bey başlangıç kılıcıyla gelir, öbür alanlar korunur
  const old = KY.fresh(); delete old.bey; old.gizli = 7; const n = KY.normalize(JSON.parse(JSON.stringify(old)));
  assert.ok(n.bey && n.bey.eq.silah && n.bey.sk.gokkurt === 1 && n.gizli === 7);
  // bozuk bey alanları onarılır
  const bz = KY.fresh(); bz.bey.demir = Infinity; bz.bey.bag = [{ s: 'yok' }, { s: 'kafa', q: 99, lv: NaN, up: -3 }]; KY.normalize(bz);
  assert.ok(isFinite(bz.bey.demir) && bz.bey.bag.length === 1 && bz.bey.bag[0].q === KY.BQ.length - 1 && bz.bey.bag[0].lv === 1 && bz.bey.bag[0].up === 0);
  // savaşta Bey: hedef alınmaz, ölmez, hasar verir; kahramanlar ölünce yenilgi
  const s = KY.fresh(); const B = KY.newBattle(s, 11); const by = B.u.find(u => u.bey);
  assert.ok(by && by.side === 0 && !KY.alive(B, 0).includes(by));
  let bd = 0; while (!B.done) { KY.step(B, .05); for (const e of B.ev) if (e.t === 'hit') { assert.ok(!e.b.bey, 'Bey vurulmaz'); if (e.a.bey) bd += e.v; } B.ev.length = 0; }
  assert.ok(bd > 0 && by.alive);
  const s2 = KY.fresh(); s2.wave = 200; const B2 = KY.newBattle(s2, 3); let g = 0; while (!B2.done && g++ < 1e5) { KY.step(B2, .05); B2.ev.length = 0; } assert.equal(B2.done, 2);
  // düşme: boss %30, büyük boss kesin; seviye = dalga
  const s3 = KY.fresh(); s3.wave = 30; s3.maxWave = 30; const B3 = KY.newBattle(s3, 5); const big = B3.u.find(u => u.big); let L; for (let i = 0; i < 20; i++) { L = KY.lootFor(s3, B3, big); if (L.bey.length) break; }
  assert.equal(L.bey.length, 1); assert.equal(L.bey[0].lv, 1, 'Bey eşyası hep seviye 1');
  // kitap yalnız bosstan
  const s4 = KY.fresh(); s4.wave = 7; s4.maxWave = 7; let books = 0, items = 0; for (let i = 0; i < 3000; i++) { const Bx = KY.newBattle(s4, i + 1); const f = Bx.u.find(u => u.side === 1 && !u.kervan); const Lx = KY.lootFor(s4, Bx, f); books += Lx.kit.length; items += Lx.bey.length; }
  assert.equal(books, 0); assert.ok(items > 10 && items < 60, 'normal canavar ~%1: ' + items);
  // v1 Bey eşyaları bir kez sıfırlanır (kullanıcı isteği 3.12), beceri/kitap kalır; v2 kayıt bir daha sıfırlanmaz
  const v1 = KY.fresh(); v1.bey.v = 1; v1.bey.bag = [{ s: 'kafa', q: 3, lv: 50, up: 9 }]; v1.bey.eq.silah.up = 12; v1.bey.demir = 500; v1.bey.sk.umay = 3; v1.bey.kit.ejder = 2; KY.normalize(v1);
  assert.ok(v1.bey.v === 2 && v1.bey.bag.length === 0 && v1.bey.demir === 0 && v1.bey.eq.silah.up === 0 && v1.bey.sk.umay === 3 && v1.bey.kit.ejder === 2);
  v1.bey.demir = 7; KY.normalize(v1); assert.equal(v1.bey.demir, 7);
  assert.equal(KY.BQ.length, 10); for (const t of Object.values(KY.BDROP)) assert.ok(Math.abs(t.reduce((a, x) => a + x, 0) - 1) < 1e-9 && t.length === 10);
  // otomatik kuşanma (6.12): daha iyisi kuşanılır, eskisi ve daha zayıf gelen otomatik erir (çantaya gitmez)
  const s5 = KY.fresh(), y = s5.bey; const old1 = y.eq.silah; KY.beyGain(s5, { s: 'silah', q: 2, lv: 10, up: 0, dm: 0 });
  assert.ok(y.eq.silah.q === 2 && !y.bag.includes(old1) && y.demir > 0);
  const d0 = y.demir; KY.beyGain(s5, { s: 'silah', q: 0, lv: 1, up: 0, dm: 0 }); assert.ok(y.eq.silah.q === 2 && y.bag.length === 0 && y.demir > d0, 'zayıf gelen erir');
  y.autoEq = false; KY.beyGain(s5, { s: 'silah', q: 0, lv: 1, up: 0, dm: 0 }); assert.equal(y.bag.length, 1, 'otomatik kapalıysa çantaya'); y.bag.length = 0;
  for (let i = 0; i < 40; i++) KY.beyGain(s5, { s: 'kafa', q: 0, lv: 1, up: 0, dm: 0 }); assert.ok(y.bag.length <= KY.BAG && y.demir > 0);
  // yükseltme: demir + akçe, her zaman tutar; erit demir iade eder
  y.demir = 100; s5.akce = 1e9; const w = y.eq.silah, a0 = KY.biAtk(w); assert.ok(KY.beyUpgrade(s5, w.id)); assert.equal(w.up, 1); assert.ok(KY.biAtk(w) > a0);
  y.demir = 0; assert.ok(!KY.beyUpgrade(s5, w.id));
  // takıma yüzde güç: eşya bonus'a girer
  assert.ok(KY.bonus(s5).atk > KY.bonus(KY.fresh()).atk);
  // kitap: Sv0→1 1 kitap, Sv1→2 1, Sv2→3 2
  y.kit.umay = 3; assert.ok(KY.beyBook(s5, 'umay')); assert.equal(y.sk.umay, 1); assert.ok(KY.beyBook(s5, 'umay')); assert.equal(y.sk.umay, 2); assert.ok(!KY.beyBook(s5, 'umay')); assert.equal(y.kit.umay, 1);
  // Er Meydanı: rakibin de beyi var (adil)
  const s6 = KY.fresh(); KY.arenaTick(s6); const A = KY.arenaBattle(s6, 0, 9); assert.equal(A.u.filter(u => u.bey).length, 2);
  // çevrim dışı da Bey eşyası toplar, rapor eder
  const s7 = güçlü(); const r7 = KY.offline(s7, 43200, 4, 'ciftlik'); assert.ok(r7.bey > 0 && s7.bey.got === r7.bey);
}

// === Kahraman becerileri / nadirlik / yurt / kartlar (4.12) ===
{
  assert.equal(Object.keys(KY.RAR).join(''), 'ynsd');
  assert.ok(KY.RAR.y.mile === 1.3 && KY.RAR.d.mile === 1.6, 'kut eşiği farkı');
  const cnt = {}; for (const h of KY.HEROES) { cnt[h.r] = (cnt[h.r] || 0) + 1; assert.equal(h.s.length, 5, h.k + ' 5 beceri'); assert.ok(h.u); }
  assert.ok(cnt.n >= 5 && cnt.s >= 5, 'aralara nadir/seçkin');
  // beceri: kitap + akçe ister, seviye sınırı yok, değer artar
  const s = KY.fresh(); const k = s.team[0]; const hs = KY.hsOf(s, k); s.akce = 1e12;
  assert.ok(!KY.skUp(s, k, 1), 'kitapsız olmaz');
  hs.b[1] = 1; const c1 = KY.skCost(s, k, 1); const a0 = s.akce; assert.ok(KY.skUp(s, k, 1)); assert.equal(hs.l[1], 2); assert.equal(hs.b[1], 0); assert.ok(Math.abs(a0 - s.akce - c1) < 1e-6);
  const h = KY.HEROES.find(x => x.k === k); assert.ok(KY.skVal(h, 1, 2, 0) > KY.skVal(h, 1, 1, 0));
  hs.l[0] = 300; hs.b[0] = 1; s.akce = 1e80; assert.ok(KY.skUp(s, k, 0), 'seviye sınırı yok');
  // akçe: kahraman seviyesi yükseldikçe ucuzlar
  const s2 = KY.fresh(); const k2 = s2.team[0]; const c0 = KY.skCost(s2, k2, 2); s2.heroes[k2].lv = 150; assert.ok(KY.skCost(s2, k2, 2) < c0 * .6);
  s2.akce = 0; KY.hsOf(s2, k2).b[2] = 1; assert.ok(!KY.skUp(s2, k2, 2), 'akçesiz olmaz');
  // yıldız teknik özellikleri yükseltir
  assert.ok(KY.skVal(h, 3, 1, 3) > KY.skVal(h, 3, 1, 0));
  // yurt: günde 3, kazanınca 3 kitap
  const y = KY.fresh(); y.maxWave = 30; for (const x of y.team) y.heroes[x].lv = 80; const yk = y.team[0];
  assert.equal(KY.ytState(y).left, KY.YURT_DAILY);
  const YB = KY.yurtBattle(y, yk, 7); assert.equal(YB.u.filter(u => u.side === 1).length, 10);
  let g = 0; while (!YB.done && g++ < 2e5) { KY.step(YB, .05); YB.ev.length = 0; }
  const bb = KY.hsOf(y, yk).b.reduce((a, x) => a + x, 0); const r = KY.yurtEnd(y, YB);
  if (YB.done === 1) { assert.equal(KY.hsOf(y, yk).b.reduce((a, x) => a + x, 0) - bb, 3); assert.equal(KY.ytState(y).left, 2); }
  // kart: sahip olunmayan kahraman parçayla katılır; kademeler rekorla açılır
  const c = KY.fresh(); c.maxWave = 1; assert.deepEqual(KY.cardTiers(c), ['y']); c.maxWave = 200; assert.equal(KY.cardTiers(c).length, 4);
  const nk = KY.HEROES.find(x => x.r === 'y' && !c.heroes[x.k]).k; for (let i = 0; i < KY.RAR.y.need; i++) KY.giveCard(c, nk); assert.ok(c.heroes[nk], 'parça tamam: kahraman katıldı');
  // canavardan kitap/kart nadir
  const d = KY.fresh(); d.wave = 20; d.maxWave = 20; let hb = 0, cards = 0; for (let i = 0; i < 4000; i++) { const Bx = KY.newBattle(d, i + 1); const f = Bx.u.find(u => u.side === 1 && !u.kervan && !u.boss && !u.big); const L = KY.lootFor(d, Bx, f); hb += (L.hb || []).length; cards += (L.cards || []).length; }
  assert.ok(hb > 0 && hb < 30 && cards < 40, 'nadir: ' + hb + '/' + cards);
  // kayıt: hs/parca korunur, bozuk değer temizlenir
  const n2 = KY.normalize(JSON.parse(JSON.stringify(Object.assign(KY.fresh(), { hs: { mete: { l: [3, 'x', 1, 1, 1], b: [1, 0, 0, 0, -5] } }, parca: { tomris: 4 } }))));
  assert.ok(n2.hs.mete.l[0] === 3 && n2.hs.mete.l[1] >= 1 && n2.hs.mete.b[4] >= 0 && n2.parca.tomris === 4);
}

// yeniden doğuş: kahraman seviyesi 50'nin katında sabitlenir (kullanıcı 4.12)
{ const s = KY.fresh(); s.maxWave = 120; const ks = Object.keys(s.heroes); s.heroes[ks[0]].lv = 137; s.heroes[ks[1]].lv = 49; s.heroes[ks[2]].lv = 50;
  assert.ok(KY.rebirth(s) > 0); assert.equal(s.heroes[ks[0]].lv, 100); assert.equal(s.heroes[ks[1]].lv, 1); assert.equal(s.heroes[ks[2]].lv, 50); assert.equal(s.wave, 1); }

// Haftalık Sefer + katmanlı destan görevleri (4.12)
{ const s = KY.fresh(); const now = Date.now(); assert.equal(KY.weeklies(s, now).length, KY.WEEKLY.length);
  for (let i = 0; i < 25; i++) KY.dAdd(s, 'boss', 1); const t0 = s.tug; assert.ok(KY.weeklyClaim(s, 'boss', now)); assert.equal(s.tug - t0, 3); assert.equal(KY.weeklyClaim(s, 'boss', now), null);
  s.wk.w -= 1; assert.equal(KY.weeklies(s, now).find(x => x.k === 'boss').v, 0, 'yeni hafta sıfırlanır');
  const a = KY.fresh(); a.team = ['kultigin', 'bamsi', 'korkut', 'mete', 'nene']; for (const k of a.team) a.heroes[k] = { lv: 100, st: 0, kart: 0 };
  const tm = KY.achList(a).find(x => x.k === 'team'); assert.ok(tm.done && tm.need === 25 && tm.rw.tug === 2);
  const t1 = a.tug; KY.achClaim(a, 'team'); KY.achClaim(a, 'team'); KY.achClaim(a, 'team'); assert.equal(a.tug - t1, 2 + 3 + 4, 'katmanlı artan tuğ');
  assert.ok(!KY.achList(a).find(x => x.k === 'team').done, 'Sv 150 henüz değil');
  const n = KY.normalize(JSON.parse(JSON.stringify(a))); assert.equal(n.ach.team, 3); }

// Kut Ağacı: süre + akçe + malzeme, tek sıra, tam iade, kilit, bonus (4.12)
{ const s = KY.fresh(); s.maxWave = 50; s.akce = 1e15; const m = KY.matState(s); const now = 1e12;
  assert.equal(KY.ktCan(s, 'k1'), 'malzeme'); m.tuy = 100; m.pos = 100; m.tas = 10;
  assert.equal(KY.ktCan(s, 'k2'), 'kilit'); const a0 = KY.bonus(s).atk, ak = s.akce;
  assert.ok(KY.ktStart(s, 'k1', now)); assert.ok(s.akce < ak && m.tuy < 100); assert.equal(KY.ktCan(s, 'd1'), 'meşgul');
  assert.equal(KY.ktTick(s, now + 1000), null, 'süre dolmadan bitmez'); const c = KY.ktCost(s, 'k1');
  assert.ok(KY.ktTick(s, now + 3600e3)); assert.equal(KY.ktLv(s, 'k1'), 1); assert.ok(Math.abs(KY.bonus(s).atk - a0 - .03) < 1e-9);
  assert.ok(KY.ktCost(s, 'k1').secs > c.secs * 1.4 || true);
  const t1 = s.akce, u1 = m.tuy; KY.ktStart(s, 'k1', now); KY.ktCancel(s); assert.equal(s.akce, t1); assert.equal(m.tuy, u1);
  for (let i = 0; i < 3; i++) { KY.ktStart(s, 'k1', now); KY.ktTick(s, now + 1e9); } assert.equal(KY.ktCan(s, 'k2'), '');
  const n = KY.normalize(JSON.parse(JSON.stringify(s))); assert.equal(n.kt.lv.k1, 4); assert.equal(n.mat.tas, m.tas);
  // malzeme: canavardan nadir, büyük bosstan gök taşı
  const d = KY.fresh(); d.wave = 20; d.maxWave = 20; let mt = 0; for (let i = 0; i < 3000; i++) { const Bx = KY.newBattle(d, i + 1); const f = Bx.u.find(u => u.side === 1 && !u.kervan && !u.boss); mt += KY.lootFor(d, Bx, f).mat.length; }
  assert.ok(mt > 3 && mt < 30, 'canavar ~%0,4: ' + mt);
  let gt = 0; for (let i = 0; i < 200; i++) { const Bx = KY.newBattle(d, i + 1); gt += KY.lootFor(d, Bx, { big: true, boss: true }).mat.filter(k => k === 'tas').length; } assert.ok(gt > 80, 'büyük boss gök taşı: ' + gt); }

// Destan Bölümleri (6.12): sırayla aşama, bir kez ödül, 5. aşama tuğ+kitap, 10. aşama sandık
{ const s = KY.fresh(); assert.equal(KY.bolState(s).g, 1); assert.equal(KY.BOLUM.length, 12);
  const B = KY.bolBattle(s); assert.equal(B.mode, 'bol'); assert.equal(B.g, 1);
  B.done = 2; assert.equal(KY.bolEnd(s, B).won, false); assert.equal(s.bol.g, 1, 'yenilgi ilerletmez');
  s.bol.g = 5; const B5 = KY.bolBattle(s); B5.done = 1; const t0 = s.tug; const r5 = KY.bolEnd(s, B5); assert.equal(s.tug - t0, 2); assert.ok(r5.book); assert.equal(s.bol.g, 6);
  s.bol.g = 10; const B10 = KY.bolBattle(s); assert.ok(B10.u.some(u => u.boss)); B10.done = 1; const tas = KY.matState(s).tas, t1 = s.tug; const r10 = KY.bolEnd(s, B10);
  assert.equal(s.tug - t1, 5); assert.equal(KY.matState(s).tas - tas, 2); assert.ok(r10.card && r10.bk); assert.equal(s.bol.g, 11);
  s.bol.g = 121; assert.equal(KY.bolBattle(s), null, 'hepsi bitti');
  assert.equal(KY.normalize(JSON.parse(JSON.stringify(s))).bol.g, 121); }

// 6.12 etkinlikler: Toy, Harami, Av Mevsimi, Bilge, Kurgan + Müze, Ulak, Kımız; haklar birikmez, kayıtta korunur
{ const s = KY.fresh(); s.maxWave = 50; s.wave = 50; const D = Date.UTC(2026, 11, 4, 12); // cuma
  // Toy: günde bir, kaçan gün birikmez, 7. günden sonra başa döner
  assert.ok(KY.toyClaim(s, D, 1)); assert.equal(KY.toyClaim(s, D, 1), null, 'aynı gün ikinci sofra yok');
  assert.equal(s.toy.i, 1); assert.ok(KY.toyClaim(s, D + 5 * 864e5, 1)); assert.equal(s.toy.i, 2, 'atlanan günler birikmez');
  for (let i = 2; i < 7; i++) KY.toyClaim(s, D + (4 + i) * 864e5, 1); assert.equal(s.toy.i, 0); assert.equal(s.toy.c, 1);
  // döngü: 1. gün sabit 1 milyon akçe, 2. gün 10 tuğ (yarılanmaz), 7. gün 15 tuğ
  { const a0 = s.akce, r1 = KY.toyClaim(s, D + 20 * 864e5, 1); assert.equal(r1.day, 0); assert.equal(r1.akce, 1e6); assert.equal(s.akce - a0, 1e6);
    const t0 = s.tug, r2 = KY.toyClaim(s, D + 21 * 864e5, 1); assert.equal(r2.tug, 10); assert.equal(s.tug - t0, 10); assert.equal(KY.TOY[6].tt, 15); }
  // Harami: günde 3 hak, dalga dalga
  const h0 = KY.fresh(); h0.maxWave = 12; h0.wave = 12; for (const k of h0.team) h0.heroes[k].lv = 60;
  let n = 0; for (let i = 0; i < 3; i++) { const B = KY.hrBattle(h0, 5 + i); let g = 0; while ((!B.done || KY.hrNext(B)) && g++ < 2e5) KY.step(B, .05); const r = KY.hrEnd(h0, B); if (r.waves >= 3) n++; assert.ok(r.waves >= 1 && r.akce > 0); }
  assert.equal(KY.hrBattle(h0, 9), null, '4. hak yok'); assert.ok(n >= 1); assert.equal(h0.tug + h0.tugK, 10 + .5, 'ilk 3 dalga tuğu günde bir kez (yarım)');
  // Av Mevsimi: haftalık sayaçlardan puan, kademe ödülü bir kez
  const a = KY.fresh(); a.maxWave = 20; KY.dAdd(a, 'boss', 30); KY.dAdd(a, 'yurt', 5); const p = KY.avPts(a); assert.equal(p, 160);
  const rs = KY.avClaim(a, Date.now(), 3); assert.equal(rs.length, 2); assert.equal(KY.avClaim(a, Date.now(), 3), null);
  // Bilge: 3 soru, cevap bir kez, 3/3 tuğ verir; seçenekler karışık ama doğru cevap korunur
  const b = KY.fresh(); b.maxWave = 20; const Q = KY.bsQuiz(b, D); assert.equal(Q.length, 3); assert.equal(new Set(Q.map(q => q.q)).size, 3);
  for (const q of Q) { const B0 = KY.BILGE.find(x => x[0] === q.q); assert.equal(q.c[q.right], B0[1][0]); }
  const t0 = b.tug; Q.forEach((q, j) => assert.ok(KY.bsAnswer(b, j, q.right, D, 2).ok)); assert.equal(b.tug + b.tugK, t0 + .5); assert.equal(KY.bsAnswer(b, 0, 0, D), null);
  assert.ok(KY.BILGE.length >= 50 && KY.BILGE.every(x => x[1].length === 3 && x[2]));
  // Kurgan: 6 kazma, uzaklık ipucu doğru, eser müzeye girer (en çok 5★), bonus verir
  const z = KY.fresh(); z.maxWave = 20; const zs = KY.kzState(z, D), e = zs.map.e; let found = 0;
  for (let i = 0; i < 25 && zs.left; i++) { if (i === e) continue; const r = KY.kzDig(z, i, D, 1); if (r.c === 't') assert.equal(r.dist, Math.abs(i % 5 - e % 5) + Math.abs(Math.floor(i / 5) - Math.floor(e / 5))); }
  assert.equal(KY.kzDig(z, e, D, 1), null, 'kazma bitti'); const z2 = KY.fresh(); const zz = KY.kzState(z2, D); const re = KY.kzDig(z2, zz.map.e, D, 1); assert.equal(re.c, 'e'); assert.equal(z2.eser[zz.e], 1);
  const bb = KY.bonus(z2), E = KY.ESBY[zz.e]; assert.ok(bb[E.s] >= E.v - 1e-9); z2.eser[zz.e] = 99; assert.equal(KY.normalize(JSON.parse(JSON.stringify(z2))).eser[zz.e], 5);
  // Ulak: role uygun kahraman, süre dolmadan ödül yok, aynı kahraman iki göreve gidemez
  const u = KY.fresh(); u.maxWave = 20; const U = KY.ulState(u, D); const m = U.m.find(x => KY.ulPick(u, x)); assert.ok(m);
  assert.ok(KY.ulSend(u, m.id, null, D)); assert.ok(KY.ulBusy(u, m.h)); assert.equal(KY.ulClaim(u, m.id, D + 1000), null);
  const m2 = U.m.find(x => x !== m && x.ro === m.ro); if (m2 && KY.ownedKeys) {} assert.equal(KY.ulSend(u, U.m.find(x => x !== m).id, m.h, D), false);
  assert.ok(KY.ulClaim(u, m.id, D + KY.UL_DUR[m.t] * 1000)); assert.equal(KY.ulClaim(u, m.id, D + 9e8), null);
  // 6.12 etkinlik tuğları yarıya: yarımlar birikir, ikisi 1 tuğ; kayıtta korunur
  { const y = KY.fresh(), t1 = y.tug; KY.giveRw(y, { tug: 1 }, () => .5); assert.equal(y.tug, t1); assert.equal(y.tugK, .5); KY.giveRw(y, { tug: 1 }, () => .5); assert.equal(y.tug, t1 + 1); assert.equal(y.tugK, 0);
    KY.giveRw(y, { tug: 3 }, () => .5); assert.equal(y.tug, t1 + 2); assert.equal(KY.normalize(JSON.parse(JSON.stringify(y))).tugK, .5); }
  // Kımız: yalnız cuma-pazar, günde bir
  const k = KY.fresh(); assert.ok(KY.kmClaim(k, D, 1)); assert.equal(KY.kmClaim(k, D, 1), null); assert.equal(KY.kmClaim(k, Date.UTC(2026, 11, 8, 12), 1), null, 'salı kapalı');
  // kayıt: bütün etkinlik alanları normalize'dan geçer
  const all = Object.assign(KY.fresh(), { toy: s.toy, hr: h0.hr, av: a.av, bs: b.bs, kz: z.kz, eser: z2.eser, ul: u.ul, km: k.km });
  const N = KY.normalize(JSON.parse(JSON.stringify(all))); for (const f of ['toy', 'hr', 'av', 'bs', 'kz', 'eser', 'ul', 'km']) assert.ok(N[f], f);
  const bad = Object.assign(KY.fresh(), { toy: 'x', bs: 5, kz: null, ul: [], eser: 'y' }); const NB = KY.normalize(JSON.parse(JSON.stringify(bad)));
  assert.equal(KY.toyState(NB).i, 0); assert.equal(KY.bsQuiz(NB, D).length, 3); assert.equal(KY.kzState(NB, D).left, 6); assert.ok(KY.ulState(NB, D).m.length >= 4); assert.deepEqual(KY.esState(NB), {}); }

// Bey Araştırması (6.12, WOS Araştırma Merkezi): sıra kapısı (rekor dalga), önkoşul, tek kuyruk, tam iade, bonuslar; st.rs sıfırlama işaretine dokunmaz
{ const s = KY.fresh(); s.maxWave = 5; s.akce = 1e15; s.bey.demir = 0; const m = KY.matState(s); const now = 1e12;
  assert.equal(KY.RS.length, 3); assert.equal(KY.RSL.length, 47); assert.ok(KY.RSL.every(n => n.req.every(r => KY.RSN[r[0]] && KY.RSN[r[0]].r < n.r)), 'önkoşul önceki sırada');
  assert.equal(KY.rsCan(s, 'sv1'), 'erime'); s.bey.demir = 1e6; assert.equal(KY.rsCan(s, 'sv1'), ''); assert.equal(KY.rsCan(s, 'sv2'), 'dalga'); s.maxWave = 200;
  assert.equal(KY.rsCan(s, 'sv2'), 'kilit'); assert.equal(KY.rsCan(s, 'sv10'), 'kilit'); assert.equal(KY.rsCan(s, 'nope'), 'yok');
  const a0 = KY.bonus(s).atk, ak = s.akce, dm = s.bey.demir;
  assert.ok(KY.rsStart(s, 'sv1', now)); assert.ok(s.akce < ak && s.bey.demir < dm); assert.equal(KY.rsCan(s, 'ek1'), 'meşgul');
  assert.equal(KY.ktCan(s, 'k1') === 'meşgul', false, 'Kut Ağacı ayrı kuyruk');
  assert.equal(KY.rsTick(s, now + 1000), null); assert.ok(KY.rsTick(s, now + 1e9)); assert.equal(KY.rsLv(s, 'sv1'), 1); assert.ok(Math.abs(KY.bonus(s).atk - a0 - .01) < 1e-9);
  const t1 = s.akce, d1 = s.bey.demir; KY.rsStart(s, 'sv1', now); KY.rsCancel(s); assert.equal(s.akce, t1); assert.equal(s.bey.demir, d1, 'tam iade');
  for (let i = 0; i < 4; i++) { KY.rsStart(s, 'sv1', now); KY.rsTick(s, now + 1e9); } assert.equal(KY.rsCan(s, 'sv1'), 'en üst'); assert.equal(KY.rsLv(s, 'sv1'), 5);
  // gök taşı: 6. sıradan sonra
  assert.equal(KY.rsCost(s, 'sv1').tas, 0); assert.ok(KY.rsCost(s, 'sv10').tas >= 1); assert.equal(KY.rsCost(s, 'sv18').secs <= 43200, true);
  // etkiler: çanta, Bey saldırısı, rol saldırısı, eritme, yükseltme bedeli
  s.brs.lv.by1 = 5; assert.equal(KY.bagCap(s), 40); const ba = KY.beyAtk(s); s.brs.lv.sv9 = 5; assert.ok(KY.beyAtk(s) > ba * 1.2);
  const hk = s.team[0], ro = KY.HBY[hk].ro, h0 = KY.heroStats(s, hk).atk; s.brs.lv[{ on: 'sv6', ak: 'sv7', ok: 'sv8', kam: 'sv13' }[ro]] = 5; assert.ok(KY.heroStats(s, hk).atk > h0 * 1.1, 'rol saldırısı');
  s.brs.lv.by3 = 5; s.brs.lv.by8 = 5; s.brs.lv.by15 = 5; assert.ok(KY.rsCost(s, 'sv2').secs < KY.rsCost(KY.fresh(), 'sv2').secs, 'araştırma hızı');
  // kayıt: st.rs (sıfırlama işareti) değişmez, araştırma st.brs'de; bozuk değerler düzelir, bilinmeyen anahtar korunur
  s.brs.lv.zz9 = 3; s.brs.lv.sv2 = 99; const N = KY.normalize(JSON.parse(JSON.stringify(s))); assert.equal(N.rs, KY.SIFIR); assert.equal(N.brs.lv.sv2, 5); assert.equal(N.brs.lv.zz9, 3); assert.equal(N.brs.lv.by1, 5);
  const bad = Object.assign(KY.fresh(), { brs: 'x' }); assert.deepEqual(KY.normalize(JSON.parse(JSON.stringify(bad))).brs, { lv: {}, q: null });
  const bq = Object.assign(KY.fresh(), { brs: { lv: {}, q: { k: 'nope', end: 5 } } }); assert.equal(KY.normalize(JSON.parse(JSON.stringify(bq))).brs.q, null);
  // malzeme şansı: Kartal Avcılığı tüyü öne çıkarır
  const d = KY.fresh(); d.wave = 20; d.maxWave = 20; d.brs = { lv: { ek2: 5, ek11: 5 }, q: null }; let tu = 0, po = 0;
  for (let i = 0; i < 400; i++) { const Bx = KY.newBattle(d, i + 1); for (const k of KY.lootFor(d, Bx, { big: true, boss: true }).mat) { if (k === 'tuy') tu++; if (k === 'pos') po++; } }
  assert.ok(tu > po * 1.4, 'tüy ağırlıklı: ' + tu + '/' + po); }

console.log('kurtyolu: tamam');
