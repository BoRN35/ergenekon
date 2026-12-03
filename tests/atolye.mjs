import assert from 'node:assert/strict';
await import('../public/ergenekon-veri-atolye.js');
await import('../public/ergenekon-atolye-cekirdek.js');
const A = globalThis.EGA, CFG = globalThis.EG_ATOLYE;
const R = () => 0.99; // çift ürün yok
function game(ocak = 10) { return { l: { ocak, ambar: 2, kisla: 3 }, r: { odun: 1e6, et: 1e6, demir: 1e6, komur: 1e6, celik: 0 }, ch: { hp: 100 }, tr: [0, 0, 0], ek: {} }; }
function env(s) { return { ocak: s.l.ocak, ambar: s.l.ambar, kisla: s.l.kisla, cap: 2e6, uu: 1, tcap: 1000, troops: s.tr.reduce((a, b) => a + b, 0), maxHp: 200 }; }

// hat sayısı Ocak'la artar, en çok 5
assert.equal(A.lineCount({ ocak: 1 }), 1); assert.equal(A.lineCount({ ocak: 8 }), 2); assert.equal(A.lineCount({ ocak: 40 }), 5);
// eski kayıt: ek.ur yok → kurulur, bilinmeyen alanlar korunur
{ const s = game(); s.ek.gelecek = 7; A.init(s, 1000); assert.equal(s.ek.gelecek, 7); assert.ok(Array.isArray(s.ek.ur.lines)); }
// zincir: av → deri/kemik; demir+kömür → çelik; silah; zırh
{
  const s = game(), e = env(s); A.init(s, 0);
  A.enqueue(s, 0, 'av', 10, e); A.advance(s, 12 * 10 + 1, e, R);
  assert.equal(s.ek.ur.m.deri, 10); assert.equal(s.ek.ur.m.kemik, 10); assert.equal(s.ek.ur.lines[0].q.length, 0, '10 av bitti, sıra boşaldı');
  const d0 = s.r.demir, k0 = s.r.komur; A.enqueue(s, 0, 'celik', 3, e); A.advance(s, 1000, e, R);
  assert.equal(s.r.celik, 3); assert.equal(d0 - s.r.demir, 24); assert.equal(k0 - s.r.komur, 12);
  A.enqueue(s, 0, 'zirh', 2, e); A.advance(s, 1000, e, R); assert.equal(s.ek.ur.m.zirh, 2); assert.equal(s.ek.ur.m.deri, 2);
}
// malzeme bitince üretim durur ve nedenini söyler
{ const s = game(), e = env(s); A.init(s, 0); A.enqueue(s, 0, 'iksir', 0, e); A.advance(s, 500, e, R); assert.equal(s.ek.ur.m.iksir || 0, 0); assert.match(s.ek.ur.lines[0].w, /Şifalı ot/); }
// Ambar dolunca toplama durur (sınır aşılmaz)
{ const s = game(), e = env(s), cap = A.matCap(e); A.init(s, 0); A.enqueue(s, 0, 'balik', 0, e); A.advance(s, 1e5, e, R); assert.equal(s.ek.ur.m.balik, cap); assert.equal(s.ek.ur.lines[0].w, 'Ambar dolu'); }
// rezerv: taban kaynak depo sınırının %20'sinin altına harcanmaz
{ const s = game(), e = env(s); s.r.demir = 0.2 * e.cap + 10; A.init(s, 0); A.enqueue(s, 0, 'celik', 0, e); A.advance(s, 1e4, e, R); assert.ok(s.r.demir >= 0.2 * e.cap - 1e-6); assert.equal(s.r.celik, 1); }
// sürekli (n=0) + Ocak sınırı: meslek seviyesi Ocak'ı geçmez
{ const s = game(2), e = env(s); A.init(s, 0); s.ek.ur.xp.avcilik = 1e9; assert.equal(A.profLv(s.ek.ur, 'avcilik', e).lv, 2); }
// kilit: dericilik Ocak 4'te
{ const s = game(3), e = env(s); A.init(s, 0); assert.equal(A.enqueue(s, 0, 'zirh', 1, e), false); assert.match(A.canDo(s, 'zirh', e).why, /Ocak 4/); }
// süvari Kışla'ya atlı ekler, asker kapasitesini aşmaz
{
  const s = game(), e = env(s); A.init(s, 0); Object.assign(s.ek.ur.m, { at: 5, erzak: 20, silah: 5, zirh: 5 }); e.tcap = 25;
  A.enqueue(s, 0, 'suvari', 0, e); A.advance(s, 5000, e, R); assert.equal(s.tr[1], 20, 'kapasite 25: 2 parti'); assert.equal(s.ek.ur.lines[0].w, 'Asker kapasitesi dolu');
}
// çevrim dışı: zaman damgası, en çok 12 saat, saat geri alınırsa kazanç yok
{
  const s = game(), e = env(s); A.init(s, 1); A.enqueue(s, 0, 'ot', 0, e); s.l.ambar = 1000; e.ambar = 1000;
  let r = A.catchUp(s, 48 * 3600e3, e, R); assert.equal(r.sec, 43200); assert.ok(s.ek.ur.m.bitki >= 4320 && s.ek.ur.m.bitki <= 4320 * 1.2, 'seviyeyle hızlanır, Ocak 10 sınırı: ' + s.ek.ur.m.bitki);
  const b = s.ek.ur.m.bitki; r = A.catchUp(s, 10 * 3600e3, e, R); assert.equal(r.sec, 0); assert.equal(s.ek.ur.m.bitki, b, 'saat geri: kazanç yok');
  r = A.catchUp(s, 10 * 3600e3, e, R); assert.equal(r.sec, 0, 'aynı an iki kez sayılmaz');
}
// otomatik iksir: can %40 altına inince
{ const s = game(), e = env(s); A.init(s, 0); s.ek.ur.m.iksir = 3; s.ch.hp = 50; assert.equal(A.potion(s, e), 1); assert.equal(s.ch.hp, 130); assert.equal(s.ek.ur.m.iksir, 2); s.ek.ur.ay.iksir = false; s.ch.hp = 10; assert.equal(A.potion(s, e), 0); }
// döngü: sırayı bitince başa al
{ const s = game(), e = env(s); A.init(s, 0); A.enqueue(s, 0, 'av', 1, e); s.ek.ur.lines[0].loop = true; A.enqueue(s, 0, 'ot', 1, e); A.advance(s, 12 + 10 + 12 + 0.5, e, R); assert.equal(s.ek.ur.m.deri, 2); assert.equal(s.ek.ur.m.bitki, 1); }
console.log('atolye: tamam');
