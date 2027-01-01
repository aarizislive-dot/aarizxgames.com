// Pure game data + level generator (also runs in Node for the solver test)
(function(root){
const CATS={
 Snacks:['crisps','pizza','donut','popcorn','choco','juice'],
 Stationery:['pouch','stapler','scissors','mug','ruler','tape'],
 Gadgets:['tablet','phones','speaker','camera','pad','mouse'],
 Clothes:['hoodie','socks','shirt','jeans','cap','scarf'],
 Books:['redbook','starbook','openbook','purplebook','notebook','greenbook'],
 Toys:['teddy','car','blocks','ball','robot','duck']};
const catOf={}; for(const c in CATS) for(const i of CATS[c]) catOf[i]=c;
// longest side in room pixels
const SIZE={crisps:158,pizza:182,donut:136,popcorn:158,choco:138,juice:158,pouch:165,stapler:145,scissors:148,mug:145,ruler:165,tape:138,
 tablet:182,phones:165,speaker:135,camera:148,pad:150,mouse:104,hoodie:205,socks:140,shirt:188,jeans:195,cap:160,scarf:170,
 redbook:162,starbook:162,openbook:182,purplebook:160,notebook:158,greenbook:152,teddy:178,car:165,blocks:155,ball:145,robot:172,duck:135};
const FLAT=new Set(['pizza','tablet','hoodie','shirt','jeans','redbook','starbook','openbook','purplebook','notebook','pouch','crisps','scarf']);
const NOROT=new Set(['mug','popcorn','juice','teddy','robot','blocks','speaker','donut']);
// where things can lie: x, y of the item's bottom centre, scale, can-carry-a-pile
const ROOMS=[
 {name:'Bedroom',spots:[[590,580,.74],[715,582,.74],[838,584,.74],[950,588,.7],
  [255,880,.86,1],[405,845,.84,1],[95,965,.84],
  [600,815,.86,1],[745,838,.88,1],[895,862,.86,1],[655,950,.86],
  [385,1200,.98,1],[575,1170,.96,1],[765,1215,.98,1],[300,1345,1,1],[500,1345,1.02,1],[705,1350,1.02,1],[410,1475,1.04,1],[620,1485,1.04,1],[925,1190,.94],[925,1400,1.02,1],[125,1470,1.02,1]]},
 {name:'Kitchen',spots:[[545,580,.74],[670,582,.74],[795,584,.74],[925,586,.74],
  [95,860,.86,1],[245,832,.84,1],[420,800,.8],[570,812,.84,1],[725,824,.86,1],[885,836,.86,1],
  [745,1115,.86,1],[300,1180,.94,1],[470,1165,.94,1],[610,1200,.92],[280,1275,.96,1],[460,1285,.98,1],[775,1265,.86],[895,1260,.92],
  [95,1300,.98,1],[95,1480,1.02,1],[345,1480,1,1],[925,1480,1.02,1],[700,1500,.98]]},
 {name:'Living Room',spots:[[525,580,.74],[655,580,.74],[785,582,.74],[915,584,.74],
  [95,925,.86,1],[235,885,.84,1],[345,850,.76],[495,895,.88,1],[645,915,.88,1],[795,935,.88,1],[935,860,.74],
  [300,1160,.94,1],[470,1145,.94,1],[640,1160,.94,1],[385,1210,.96],[565,1215,.96],
  [105,1230,.98,1],[125,1420,1.02,1],[330,1470,1.04,1],[535,1490,1.04,1],[760,1440,1.02,1],[930,1330,.98,1],[915,1500,1.0]]}];
// Lens+ rooms
ROOMS.push(
 {name:'Candy Bedroom',img:'prem1',spots:[[505,568,.74],[635,568,.74],[765,568,.74],[895,568,.74],
  [90,915,.86,1],[215,880,.84,1],[335,850,.78],[520,870,.86,1],[655,885,.88,1],[790,900,.88,1],[915,868,.78],
  [300,1170,.94,1],[475,1140,.94,1],[645,1170,.94,1],[395,1235,.96,1],[570,1235,.96],
  [95,1200,.96,1],[95,1400,1,1],[270,1480,1.02,1],[425,1400,.98,1],[740,1470,1.02,1],[890,1230,.96,1],[910,1410,1.02,1]]},
 {name:'Midnight Lounge',img:'prem2',spots:[[520,568,.74],[650,568,.74],[780,568,.74],[915,568,.74],
  [80,855,.86,1],[210,840,.84,1],[335,822,.78],[540,890,.86,1],[680,900,.88,1],[820,910,.88,1],[945,900,.78],
  [270,1180,.94,1],[420,1150,.94,1],[575,1150,.94],[720,1180,.94,1],[500,1215,.96,1],
  [90,1240,.96,1],[95,1420,1,1],[265,1445,1.02,1],[450,1475,1.02,1],[640,1470,1.02,1],[825,1435,1.02,1],[930,1240,.96,1]]},
 {name:'Royal Kitchen',img:'prem3',spots:[[535,583,.74],[665,583,.74],[795,583,.74],[925,583,.74],
  [85,880,.86,1],[215,850,.84,1],[385,812,.78],[545,828,.84,1],[690,838,.86,1],[835,846,.86,1],[955,852,.76],
  [755,1125,.86,1],[290,1190,.94,1],[440,1165,.94,1],[585,1200,.92],[350,1265,.96,1],[500,1265,.96,1],[770,1262,.86],
  [925,1250,.94,1],[85,1310,.98,1],[90,1490,1.02,1],[330,1480,1,1],[680,1500,.98],[935,1480,1.02,1]]});
['room1','room2','room3'].forEach((n,i)=>ROOMS[i].img=n);
const PREM_LEVELS=8;
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function maskHit(it,x,y,M){ // room coords -> is this pixel solid?
 const m=M[it.id],dx=x-it.x,dy=y-it.y,c=Math.cos(-it.r),s=Math.sin(-it.r);
 const u=(dx*c-dy*s)/it.w+.5,v=(dx*s+dy*c)/it.h+.5;
 if(u<0||v<0||u>=1||v>=1)return false;
 return m[4][(v*m[3]|0)*m[2]+(u*m[2]|0)]==='1'}
function coverage(low,high,M){ // part of `low` hidden by `high`
 if(Math.hypot(low.x-high.x,low.y-high.y)>(Math.max(low.w,low.h)+Math.max(high.w,high.h))*.72)return 0;
 const m=M[low.id],c=Math.cos(low.r),s=Math.sin(low.r);let n=0,k=0;
 for(let j=0;j<m[3];j+=2)for(let i=0;i<m[2];i+=2){if(m[4][j*m[2]+i]!=='1')continue;n++;
  const u=((i+.5)/m[2]-.5)*low.w,v=((j+.5)/m[3]-.5)*low.h;
  if(maskHit(high,low.x+u*c-v*s,low.y+u*s+v*c,M))k++}
 return n?k/n:0}
const LIM=.2;
function plan(level,r){ // which boxes, in which order
 if(level===1)return[['Snacks',5],['Stationery',6],['Gadgets',6],['Clothes',4],['Books',5]];
 const all=shuffle(Object.keys(CATS),r);
 if(level===2)return all.slice(0,5).map((c,i)=>[c,i%2?6:5]);
 if(level===3)return all.map((c,i)=>[c,i%3?5:4]);
 const half=shuffle(all.slice(),r),second=shuffle(all.slice(),r),n=Math.min(6,Math.max(2,level-3));
 // n categories are split in two smaller boxes
 const a=half.map((c,i)=>[c,i<n?3:5+(level>5?1:0)]);
 const b=second.filter(c=>half.indexOf(c)<n).map(c=>[c,level>4?3:2]);
 return a.concat(b)}
function build(level,seed,M,roomIx){
 const r=rng(seed*7919+level*104729+(roomIx||0)*15485863),room=roomIx==null?(level-1)%3:roomIx,boxes=plan(level,r),need={};
 boxes.forEach(([c,n])=>need[c]=(need[c]||0)+n);
 let ids=[];for(const c in need)ids=ids.concat((level===1&&c==='Snacks'?CATS[c].slice(0,5):shuffle(CATS[c].slice(),r)).slice(0,need[c]));
 const flats=shuffle(ids.filter(i=>FLAT.has(i)),r),talls=shuffle(ids.filter(i=>!FLAT.has(i)),r);
 const spots=ROOMS[room].spots.map((s,i)=>({s,i,st:[]}));
 const piles=shuffle(spots.filter(p=>p.s[3]),r),singles=shuffle(spots.filter(p=>!p.s[3]),r);
 const nPile=Math.min(flats.length,piles.length);
 piles.forEach((p,i)=>{if(i<nPile)p.st.push(flats.pop())});
 const rest=shuffle(flats.concat(talls),r),order=singles.concat(piles.filter(p=>!p.st.length));
 for(const p of order)if(rest.length&&(rest.length>4||level>1))p.st.push(rest.pop());
 const up=shuffle(piles.filter(p=>p.st.length),r);let g=0;
 while(rest.length&&g<200){const p=up[g++%up.length];if(p.st.length<3)p.st.push(rest.pop())}
 if(rest.length)return null;
 const items=[];
 spots.sort((a,b)=>a.s[1]-b.s[1]);
 for(const p of spots)p.st.forEach((id,k)=>{
  const m=M[id],q=SIZE[id]*p.s[2]*1.06/Math.max(m[0],m[1]),w=m[0]*q,h=m[1]*q;
  const side=(r()<.5?-1:1);
  const it={id,cat:catOf[id],w,h,k,r:NOROT.has(id)?0:(r()-.5)*(k?.5:.24),base:p.s[1]};
  if(k===0){it.x=p.s[0]+(r()-.5)*14;it.y=p.s[1]-h/2+6}
  else{const b=items[items.length-1];it.x=b.x+side*(16+r()*30);it.y=b.y-22-r()*20-(h-b.h)*.25}
  it.x=Math.max(60+w*.2,Math.min(964-w*.2,it.x));items.push(it)});
 items.forEach((it,i)=>{it.i=i;it.on=[]});
 for(let a=0;a<items.length;a++){let tot=0;for(let b=a+1;b<items.length;b++){const c=coverage(items[a],items[b],M);tot+=c;if(c>=LIM)items[a].on.push(b)}
  if(tot>.74)return null}
 return{level,room,boxes,items}}
function play(L,r,skill,slots=5){ // bot: true when it clears the level with no boosters
 const left=new Set(L.items.map(i=>i.i)),q=L.boxes.slice(),act=[],tray=[];
 const pull=()=>{let ch=true;while(ch){ch=false;
  while(act.length<2&&q.length){act.push([...q.shift(),0]);ch=true}
  for(const b of act)for(let i=0;i<tray.length&&b[2]<b[1];i++)if(tray[i]===b[0]){tray.splice(i--,1);b[2]++;ch=true}
  for(let i=0;i<act.length;i++)if(act[i][2]>=act[i][1]){act.splice(i--,1);ch=true}}};
 pull();
 while(left.size){
  const free=[...left].filter(i=>!L.items[i].on.some(o=>left.has(o)));
  const ok=free.filter(i=>act.some(b=>b[0]===L.items[i].cat));
  let pick;
  if(ok.length&&r()<.97)pick=ok[r()*ok.length|0];
  else if(r()<skill){let best=-1;for(const i of free){const c=L.items[i].cat;let sc=r();
    for(const u of left)if(L.items[u].on.includes(i)&&act.some(b=>b[0]===L.items[u].cat))sc+=4;
    if(q[0]&&q[0][0]===c)sc+=3;if(q[1]&&q[1][0]===c)sc+=1.5;if(sc>best){best=sc;pick=i}}}
  else pick=free[r()*free.length|0];
  const it=L.items[pick];left.delete(pick);
  const b=act.find(b=>b[0]===it.cat);
  if(b)b[2]++;else{if(tray.length>=slots)return false;tray.push(it.cat)}
  pull()}
 return true}
const PSEEDS=/*P*/[[34,25,95,106,62,95,107,47],[48,2,34,23,109,326,285,113],[14,50,325,182,15,312,99,133]]/*Q*/;
const SEEDS=/*SEEDS*/[1,50,26,24,256,102,571,285,169,307,60,151,183,312,302,117,548,123,4,30,588,342,544,156,42,439,94,204,550,128,408,394,323,121,434,563,185,175,424,58,86,579,521,595,143,591,406,31,229,88,10,466,80,354,435,192,226,295,399,323]/*END*/;
function getLevel(n,M){
 if(SEEDS[n-1]){const L=build(n,SEEDS[n-1],M);if(L)return L}
 for(let s=1;s<400;s++){const L=build(n,s,M);if(!L)continue;const r=rng(s+99);for(let k=0;k<40;k++)if(play(L,r,1))return L}
 return build(1,SEEDS[0]||1,M)}
// n-th level (1..8) of Lens+ room p (0..2)
function getPremium(p,n,M){const lv=n+3,ix=3+p,s=(PSEEDS[p]||[])[n-1];if(s){const L=build(lv,s,M,ix);if(L)return L}
 for(let s=1;s<400;s++){const L=build(lv,s,M,ix);if(!L)continue;const r=rng(s+99);for(let k=0;k<40;k++)if(play(L,r,1))return L}return getLevel(1,M)}
root.LOGIC={PREM_LEVELS,getPremium,CATS,ROOMS,build,play,rng,maskHit,getLevel,SEEDS};
if(typeof module!=='undefined')module.exports=root.LOGIC;
})(typeof window!=='undefined'?window:globalThis);
