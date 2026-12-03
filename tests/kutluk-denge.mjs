// Kutluk denge simülasyonu (npm test'te değil; yavaş). Kullanım: node tests/kutluk-denge.mjs [saat=168] [sınıflar=alp,kam]
// Basit oyuncu stratejisi: her saat daha iyi eşyayı giy, kalanı parçala, puanı Güç'e ver, iksir yap, silahı güçlendir; düşman kolaysa bir üst düşmana geç.
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { fileURLToPath } from 'url';
const KOK = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/kutluk/');
const ctx={console}; vm.createContext(ctx);
for (const f of ['veri.js','motor.js']) vm.runInContext(fs.readFileSync(KOK+f,'utf8'),ctx);
const {KM,KV}=ctx;
const only=process.argv[3]; for (const cls of Object.keys(KV.siniflar).filter(c=>!only||only.split(',').includes(c))) {
 const st=KM.yeni(cls,0); const R=KM.rng(42);
 st.ayar.parcalaAlti=0;
 let tot=0; const log=[];
 KM.savasBasla(st,0,0);
 const H=+process.argv[2]||168; for (let h=1;h<=H;h++){
   // simple strategy each hour: equip better items, spend points on guc, pick hardest region enemy that is beaten fast, make potions, enhance weapon
   const a0=st.k.akce; const r=KM.savasIlerle(st,3600,R); if(!(st.k.akce>=0)) {console.log('NEG after battle',h,a0,st.k.akce);process.exit()}
   st.env.slice().forEach(it=>{const cur=st.giy[it.y==='yuzuk2'?'yuzuk1':it.y]; if(!cur||KM.esyaPuan(it)>KM.esyaPuan(cur)) KM.giy(st,it.id);});
   st.env.slice().forEach(it=>KM.parcala(st,it.id));
   while(st.puan>0) KM.puanVer(st,'guc',1);
   while(st.k.bitki>=4 && st.k.akce>200 && st.iksir.can<20) KM.iksirYap(st,'can',1);
   if(st.giy.silah) for(let i=0;i<3;i++) KM.guclendir(st,st.giy.silah,R);
   if(!(st.k.akce>=0)) {console.log('NEG after ops',h,st.k.akce);process.exit()}
   // progression: move to next enemy if kill rate good
   const kph=r.oldur, deaths=r.olum;
   let {b,d}=st.sec;
   if(st.acik>b+1){b=st.acik-1;d=0;}
   else if(deaths<2 && kph>150){ if(d<4) d++; }
   else if((deaths>10||st.sv.durdu) && d>0) {d--; st.sv.durdu='';}
   if(b!==st.sec.b||d!==st.sec.d) KM.savasBasla(st,b,d);
   if([1,6,24,72,168,720,2160].includes(h)) log.push(`${h}s Sv${st.lv} bölge${st.sec.b}/${st.sec.d} açık${st.acik} öl/s${kph} ölüm${deaths} akçe${Math.floor(st.k.akce)}`);
 }
 console.log(cls, log.join(' | '));
}
