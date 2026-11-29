/* Wiki seviyesinde üretim ve toplama (kullanıcı kararı, 29.11.2026).
   Whiteout Survival Wiki yapım bedel ve sürelerini yayımlar ama saatlik üretim/toplama hızlarını yayımlamaz. Hızlar, wiki bedel/sürelerinden
   türetildi: bir Ocak seviyesinde gereken bütün yapı bedelleri (Sur hariç), wiki'deki Ocak yapım süresinin yaklaşık 2–3,5 katında
   üretim (%55) + harita toplama (%45) ile birikir. I(L) = Ocak/yapı seviyesi L'de toplam odun geliri (saatlik).
   Kaynak oranları wiki bedellerinden: et = odun, kömür = 0,2 × odun, demir = 0,05 × odun.
   Hiçbir değer eskisinden düşük olamaz: her yerde max(eski, yeni) — mevcut oyuncu hiçbir şey kaybetmez. */
(function (root) {
  'use strict';
  var A = [[0, 600], [1, 1000], [2, 2000], [3, 4000], [4, 8000], [5, 15000], [6, 25000], [7, 40000], [8, 60000], [9, 90000], [10, 130000],
    [12, 200000], [15, 300000], [20, 380000], [25, 420000], [30, 550000], [35, 600000], [40, 700000]];
  function I(L) { L = Math.max(0, Math.min(40, +L || 0)); for (var i = 1; i < A.length; i++) if (L <= A[i][0]) { var a = A[i - 1], b = A[i], t = (L - a[0]) / (b[0] - a[0]); return Math.exp(Math.log(a[1]) + (Math.log(b[1]) - Math.log(a[1])) * t); } return A[A.length - 1][1]; }
  var RATIO = { odun: 1, et: 1, komur: .2, demir: .05 };
  function marches(L) { return 1 + Math.floor(L / 8); }
  // üretim yapısı seviyesi L → saniyede taban üretim (bonuslar oyunun kendi formülünde uygulanır)
  root.WP = function (res, L) { if (!(L > 0)) return 0; return .55 * I(L) * (RATIO[res] || 0) / 3600; };
  // harita kaynak noktası seviyesi lv (Ocak ≈ 2·lv − 1) → saatlik taban (toplama hızı = nrate × 3 / saat)
  function nrateNew(lv) { var L = Math.min(40, 2 * Math.max(1, lv) - 1); return .45 * I(L) / marches(L) / 3; }
  root.WECO = { I: I, nrateNew: nrateNew, marches: marches };
  root.installWosEconomy = function () {
    var oN = root.nrate, oCap = root.cap, oMC = root.marchCapacity;
    if (typeof oN === 'function' && !oN.__w) { var nf = function (lv) { return Math.max(oN(lv), nrateNew(lv)); }; nf.__w = 1; root.nrate = nf; }
    if (typeof oMC === 'function' && !oMC.__w) {
      var mc = function () { var s = root.s, old = oMC(), ml = 1; try { ml = root.maxLv(); } catch (e) { ml = 1 + Math.floor(((s.l && s.l.ocak) || 1) / 2); }
        var n = root.nrate(ml) * 3 * 2 * (1 + .1 * ((s.l && s.l.ambar) || 0)) * (1 + .1 * ((s.rs && s.rs.camp) || 0)) * (1 + .08 * ((s.rs && s.rs.logistics) || 0));
        return Math.max(old, Math.floor(n)); }; mc.__w = 1; root.marchCapacity = mc; }
    // depo: en pahalı yapı bedelinin 3 katından az olamaz (wiki bedelleri depoya sığsın)
    if (typeof oCap === 'function' && !oCap.__w) {
      var MX = {};
      var cf = function () { var s = root.s, old = oCap(), L = (s.l && s.l.ocak) || 1, D = root.WOS_BUILDINGS || {}, mx = MX[L] || 0; if (mx) return Math.max(old, 3 * mx);
        for (var k in D) { var rows = D[k].rows, i = D[k].fc && L >= 30 ? Math.min(rows.length - 1, 30 + (L - 30) * 5 + 4) : Math.min(rows.length - 1, L); for (var j = 0; j <= i; j++) { var c = rows[j] && rows[j].c; if (c) for (var r in c) if (r === 'odun' || r === 'et') mx = Math.max(mx, c[r]); } }
        MX[L] = mx; return Math.max(old, 3 * mx); }; cf.__w = 1; root.cap = cf; }
    // haritadaki mevcut kaynak noktalarının rezervi yeni hıza göre (80 saatlik); oyuncunun elindeki hiçbir şey azalmaz
    try { (root.s.nodes || []).forEach(function (n) { if (!n || !n.lv) return; var m = root.nrate(n.lv) * 80; if (n.max < m) { var f = n.max ? n.res / n.max : 1; n.max = m; n.res = Math.max(n.res, m * f); } }); } catch (e) {}
  };
})(typeof window !== 'undefined' ? window : globalThis);
