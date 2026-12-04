// Kurt Yolu denge simülasyonu (aktif oyun; npm test'te değil, yavaş). Kullanım: node tests/kurtyolu-denge.mjs ['{"foe":1.1}']
await import('../public/kurtyolu/cekirdek.js');
const KY=globalThis.KY;Object.assign(KY.P,JSON.parse(process.argv[2]||"{}"));
let st=KY.fresh();let T=0;const marks=[60,600,3600,4*3600,86400,3*86400,7*86400,14*86400];let DM=[0,0];let mi=0,lastUp=0,lastMax=1;
function manage(){
  if(st.tug>=10)KY.summon(st,10,(T|0)+1);
  const b=KY.bonus(st);const ks=Object.keys(st.heroes).sort((x,y)=>KY.power(KY.heroStats(st,y,b))-KY.power(KY.heroStats(st,x,b)));
  st.team=ks.slice(0,5);for(const k of ks)while(KY.canStar(st,k))KY.starUp(st,k);
  if(st.bey){for(const sk of KY.BSK)while(KY.beyBook(st,sk.k));let u=0;while(u++<50){const its=Object.values(st.bey.eq).filter(Boolean).sort((a,b)=>a.up-b.up);if(!its.length||!KY.beyUpgrade(st,its[0].id))break;}KY.beySellAll(st,2);}
  for(const k of st.team)for(let i=0;i<5;i++){let u=0;while(u++<20&&KY.skUp(st,k,i));}
  {const now=T*1000;KY.ktTick(st,now);if(!KY.ktState(st).q){const ks=Object.keys(KY.KTN).filter(k=>!KY.ktCan(st,k)).sort((x,y)=>KY.ktCost(st,x).akce-KY.ktCost(st,y).akce);if(ks.length)KY.ktStart(st,ks[0],now);}}
  let g=0;while(g++<2000){let c=null,cc=1e300;for(const k of st.team){const x=KY.lvCost(st.heroes[k].lv);if(x<cc){cc=x;c=k}}if(st.akce<cc)break;KY.levelUp(st,c);}
}
while(mi<marks.length){
  manage();
  const B=KY.newBattle(st,((T*1000)|0)+3);
  while(!B.done){KY.step(B,0.1);for(const e of B.ev){if(e.t==='hit'&&e.a.side===0){DM[e.a.bey?1:0]+=e.v;}if(e.t==='die'&&e.b.side===1)KY.lootFor(st,B,e.b);}B.ev.length=0;}
  T+=B.t+0.8;KY.waveEnd(st,B.done===1);st.auto=true;
  if(st.maxWave>lastMax){lastMax=st.maxWave;lastUp=T;}
  if(T-lastUp>1800&&KY.kutGain(st)>=Math.max(2,(st.kut||0)*0.3)){KY.rebirth(st);lastUp=T;}
  if(T>=marks[mi]){console.log((marks[mi]/3600).toFixed(2)+'h rekor',st.maxWave,'dalga',st.wave,'kut',st.kut,'doğuş',st.rebirths,'lv',st.heroes[st.team[0]].lv,'eşya',Object.values(st.items).reduce((a,v)=>a+v.lv,0),'b',B.t.toFixed(0),'| bey pay %'+(100*DM[1]/(DM[0]+DM[1]||1)).toFixed(1),'güç',KY.beyRank(st).n,Object.values(st.bey.eq).filter(Boolean).map(i=>i.q+'+'+i.up+'@'+i.lv).join(' '),'kt',Object.values(KY.ktState(st).lv).reduce((a,x)=>a+x,0),'mat',JSON.stringify(KY.matState(st)),'tm',st.team.map(k=>KY.HBY[k].r+st.heroes[k].st+':'+KY.hsOf(st,k).l.join('')).join(' '));DM=[0,0];mi++;}
}
