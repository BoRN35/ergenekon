/* Ergenekon — Şifahane (yaralı iyileştirme) ekranı. Claude, 3 Aralık 2026.
   Kışla ekranıyla aynı tarz. Tek dokunuş: "Hepsini iyileştir" (karşılanabilen en çok yaralı; kaynak yetmezse önce düşük kademe bırakılır — ayar.js hQuick).
   İstenirse türe göre kaydırıcıyla seçilir. Kurallar değişmez (ergenekon-oyun.js: HV, hcost, htime, healGo, tek iyileştirme sırası s.hq).
   Asker ölmez, yaralanır; kapasite aşılırsa iyileşme yavaşlar (htime). Güncelleme her saniye ekMorph ile (yanıp sönmez). */
(function () {
  'use strict';
  var W = window, D = document;
  if (W.__ekSifa) return; W.__ekSifa = true;
  function S() { return W.s; }
  function nf(x) { try { return W.nf(x); } catch (e) { return String(Math.floor(x)); } }
  function ft(x) { try { return W.ft(x); } catch (e) { return Math.ceil(x) + ' sn'; } }
  function save() { try { W.save(); } catch (e) {} }
  function rer() { try { W.render(); } catch (e) {} }
  function toast(t) { try { if (W.ekToast) { W.ekToast(t); return; } } catch (e) {} try { W.add(t); } catch (e) {} }
  var IMG = './assets/img/', ART = ['npc_alper', 'npc_atli', 'npc_okcu'], NM = ['Alp Er', 'Atlı', 'Okçu'];
  var RES = [['et', 'ikon_et.webp'], ['odun', 'ikon_odun.webp'], ['demir', 'ikon_demir.webp']];
  var HEAL = '<svg viewBox="0 0 48 48"><path d="M24 4l16 6v12c0 11-7 18-16 22C15 40 8 33 8 22V10z" fill="#3a2a14" stroke="#e9be5c" stroke-width="2.5"/><path d="M24 14v20M14 24h20" stroke="#9fe08a" stroke-width="5" stroke-linecap="round"/></svg>';
  var O = null, iv = 0, touched = false;

  function HV() { return W.HV || [0, 0, 0]; }
  function pick() { try { W.hQuick(); } catch (e) {} touched = false; }
  function costHtml(c) {
    var s = S(), h = '';
    RES.forEach(function (r) { var need = Math.ceil(c[r[0]] || 0); if (!need) return; var ok = (s.r[r[0]] || 0) >= need;
      h += '<span class="kz-c' + (ok ? '' : ' no') + '"><img src="' + IMG + r[1] + '" alt=""><b>' + nf(s.r[r[0]] || 0) + '</b><i>/</i><small>' + nf(need) + '</small></span>'; });
    return h;
  }
  function bodyHtml() {
    var s = S(), wd = s.wd || [0, 0, 0], tot = 0, cap = 0; try { tot = W.wsum(); cap = W.wcap(); } catch (e) {}
    var over = tot > cap, hv = HV();
    var h = '<div class="kz-top"><span><i class="kz-ti">' + HEAL + '</i><small>Yaralı</small><b>' + nf(tot) + '</b>/' + nf(cap) + '</span>' + (over ? '<span class="sf-ov">Kapasite aşıldı · yavaş iyileşir</span>' : '<span><small>Asker ölmez, yaralanır</small></span>') + '</div>';
    var q = s.hq;
    if (q && q.left > 0) {
      var pc = Math.max(0, Math.min(100, 100 - q.left / (q.tot || 1) * 100)), n = (q.n || []).reduce(function (a, b) { return a + b; }, 0);
      h += '<div class="sf-run"><div class="kz-q"><span>' + nf(n) + ' yaralı</span><u><i style="width:' + pc.toFixed(1) + '%"></i></u><b>' + ft(q.left) + '</b></div>' +
        '<button type="button" class="kz-go kz-sec" data-sf-ks="1"><span>Kum saatiyle hızlandır</span></button></div>';
    }
    if (!tot) return h + '<div class="sf-none"><i>' + HEAL + '</i><b>Yaralı yok</b><small>Savaşta yaralanan askerler burada iyileşir.</small></div>';
    h += '<div class="sf-list">' + [0, 1, 2].map(function (i) {
      var w = wd[i] || 0, v = Math.min(w, hv[i] || 0);
      return '<div class="sf-r' + (w ? '' : ' z') + '"><span class="sf-pt"><img src="' + IMG + ART[i] + '.webp" alt=""></span><span class="sf-t"><b>' + NM[i] + '</b><small>Yaralı <em>' + nf(w) + '</em></small></span>' +
        (w && !(q && q.left > 0) ? '<input type="range" min="0" max="' + w + '" step="1" value="' + v + '" data-sf-r="' + i + '" aria-label="' + NM[i] + '"><b class="sf-v">' + nf(v) + '</b>' : '<b class="sf-v">' + (w ? '—' : '0') + '</b>') + '</div>';
    }).join('') + '</div>';
    if (q && q.left > 0) return h + '<div class="kz-msg">Bir iyileştirme sürüyor; bitince yenisi başlar</div>';
    var sum = 0, c = {}, t = 0; try { sum = W.hsum(); c = W.hcost(); t = W.htime(); } catch (e) {}
    var all = [0, 1, 2].every(function (i) { return (hv[i] || 0) >= (wd[i] || 0); }), ok = false; try { ok = W.hOk(); } catch (e) {}
    h += '<div class="kz-cs">' + (sum ? costHtml(c) : '') + '</div>';
    h += '<button type="button" class="kz-go" data-sf-go="1"' + (ok ? '' : ' disabled') + '><span>' + (sum ? (all ? 'Hepsini iyileştir' : 'İyileştir · ' + nf(sum)) : 'Kaynak yetmiyor') + '</span>' + (sum ? '<small>' + ft(t) + '</small>' : '') + '</button>';
    if (!all && !touched && sum) h += '<div class="sf-note">Kaynak yetmediği için en çok ' + nf(sum) + ' yaralı seçildi</div>';
    return h;
  }
  function fill() {
    if (!O || !O.isConnected) { clearInterval(iv); O = null; return; }
    var s = S(), wd = s.wd || [0, 0, 0], hv = HV(); for (var i = 0; i < 3; i++) if ((hv[i] || 0) > (wd[i] || 0)) hv[i] = wd[i] || 0;
    var b = O.querySelector('.kz-body'), h = ''; try { h = bodyHtml(); } catch (e) { h = '<div class="kz-msg">' + e.message + '</div>'; }
    if (W.ekMorph && b.firstChild) W.ekMorph(b, h); else b.innerHTML = h;
  }
  function open() {
    if (!S()) return;
    D.querySelectorAll('.ah-yp,#ek-sf,#ek-kz').forEach(function (x) { x.remove(); });
    pick();
    O = D.createElement('div'); O.id = 'ek-sf'; O.className = 'ek-ov yk-ov';
    O.innerHTML = '<div class="yk-card kz-card" role="dialog" aria-modal="true"><div class="yk-head"><button type="button" class="yk-x" aria-label="Geri">‹</button><h2>Şifahane</h2><button type="button" class="yk-info" aria-label="Bilgi">!</button></div><div class="kz-body"></div></div>';
    O.addEventListener('click', click);
    O.addEventListener('input', function (ev) { var r = ev.target.closest('[data-sf-r]'); if (!r) return; HV()[+r.dataset.sfR] = +r.value; touched = true; fill(); });
    D.body.appendChild(O); fill();
    clearInterval(iv); iv = setInterval(fill, 1000);
  }
  function close() { if (O) O.remove(); O = null; clearInterval(iv); }
  function click(ev) {
    var t = ev.target;
    if (t === O || t.closest('.yk-x')) { close(); return; }
    if (t.closest('.yk-info')) { toast('🩹 Yaralılar burada iyileşir. Kapasite (Şifahane seviyesi) aşılırsa süre uzar.'); return; }
    try { navigator.vibrate && navigator.vibrate(8); } catch (e) {}
    if (t.closest('[data-sf-ks]')) { close(); try { W.ekHourglass && W.ekHourglass.open(); } catch (e) {} return; }
    if (t.closest('[data-sf-go]')) {
      var s = S(), n = 0; try { if (!touched) W.hQuick(); n = W.hsum(); W.healGo(); } catch (e) {}
      if (s.hq && s.hq.left > 0) { try { W.snd && W.snd(620, .08); } catch (e) {} toast('🩹 ' + nf(n) + ' yaralı iyileştiriliyor'); save(); rer(); setTimeout(close, 350); } else fill();
    }
  }
  W.ekSifa = { open: open, close: close };

  (function css() {
    var st = D.createElement('style'); st.id = 'ek-sf-css';
    st.textContent = [
      '.sf-ov{color:#f08a6a!important;font:800 11.5px/1.2 Nunito,system-ui,sans-serif}',
      '.sf-list{display:flex;flex-direction:column;gap:8px}',
      '.sf-r{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:12px;background:linear-gradient(180deg,#efe2c4,#dcc79e);color:#3a2410;box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 2px 5px rgba(0,0,0,.45)}',
      '.sf-r.z{filter:saturate(.5);opacity:.75}',
      '.sf-pt{flex:none;width:56px;height:56px;border-radius:50%;overflow:hidden;position:relative;background:radial-gradient(circle at 50% 35%,#2c3a52,#141b28);border:2.5px solid #b08a4a;box-shadow:0 2px 4px rgba(0,0,0,.5)}',
      '.sf-pt img{position:absolute;left:50%;top:-6%;width:150%;height:auto;transform:translateX(-50%)}',
      '.sf-t{flex:0 0 86px;display:flex;flex-direction:column;gap:2px}.sf-t b{font:900 15px/1.1 Nunito,system-ui,sans-serif;color:#3a2410!important}.sf-t small{font:800 12px/1.2 Nunito,system-ui,sans-serif;color:#6a4a26}.sf-t em{font-style:normal;color:#b8281c}',
      '.sf-r input{flex:1 1 auto;min-width:0;height:28px;accent-color:#3fae8a}',
      '.sf-v{flex:none;min-width:46px;height:30px;display:flex;align-items:center;justify-content:center;border-radius:8px;background:rgba(58,36,16,.12);font:900 14px/1 Nunito,system-ui,sans-serif;color:#2f6a2a!important}',
      '.sf-run{display:flex;flex-direction:column;gap:6px}',
      '.sf-none{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;min-height:260px;text-align:center}',
      '.sf-none i svg{width:84px;height:84px;opacity:.85}.sf-none b{font:900 19px/1.2 Nunito,system-ui,sans-serif;color:#ffe3a0}.sf-none small{font:700 13px/1.3 Nunito,system-ui,sans-serif;color:#c9b48a}',
      '.sf-note{text-align:center;font:700 12px/1.3 Nunito,system-ui,sans-serif;color:#f0c27a}',
      '#ek-sf .kz-body{justify-content:flex-start}'
    ].join('\n');
    (D.head || D.documentElement).appendChild(st);
  })();
})();
