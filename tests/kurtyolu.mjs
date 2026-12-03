// Kurt Yolu çekirdek mantığı: kayıt, savaş, ganimet yığını, çevrim dışı, kurultay.
import assert from 'node:assert/strict';
await import('../public/kurtyolu/cekirdek.js');
const KY = globalThis.KY;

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

// seviye ve yıldız
const h = KY.fresh(); h.akce = 1e9; assert.ok(KY.levelUp(h, 'kultigin')); assert.equal(h.heroes.kultigin.lv, 2);
h.heroes.kultigin.kart = 1; assert.ok(KY.starUp(h, 'kultigin')); assert.equal(h.heroes.kultigin.st, 1);
assert.equal(KY.levelUp(KY.fresh(), 'mete'), false, 'sahip olunmayan kahraman yükselmez');

// kurultay: ilk 10'lukta destansı kesin; 30'da bir kesin; tuğ yoksa olmaz
const k = KY.fresh(); const res = KY.summon(k, 10, 5);
assert.equal(res.length, 10); assert.ok(res.some(x => KY.HBY[x.k].r === 'd')); assert.equal(k.tug, 0);
assert.equal(KY.summon(k, 1, 5), null);
k.tug = 1000; let maxGap = 0, g = 0; for (let i = 0; i < 600; i++) { const r = KY.summon(k, 1, 100 + i)[0]; g = KY.HBY[r.k].r === 'd' ? 0 : g + 1; maxGap = Math.max(maxGap, g); }
assert.ok(maxGap < 30, 'en geç 30. çağrıda destansı');

// takım: en fazla 5, en az 1
const tm = KY.fresh(); assert.ok(KY.toggleTeam(tm, 'kultigin')); assert.ok(KY.toggleTeam(tm, 'bamsi')); assert.equal(KY.toggleTeam(tm, 'korkut'), false);

console.log('kurtyolu: tamam');
