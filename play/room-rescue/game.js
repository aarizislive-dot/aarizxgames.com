(()=>{
'use strict';
const {ROOMS,CATS,maskHit,getLevel,getPremium,PREM_LEVELS}=LOGIC, M=window.MASKS;
const cv=document.getElementById('c'),g=cv.getContext('2d');
const COST={slot:30,bin:40,fill:50}, WIN_COINS=20;
const COL={ink:'#4a2413',cream:'#fff3d9',coral:'#ff6a4d',teal:'#17a58f',sun:'#ffc62e'};

/* ---------- save ---------- */
let save={level:1,coins:60,mute:false,prem:[0,0,0]};
const cleanSave=v=>{if(!v||!(v.level>0))return;save.level=v.level|0;save.coins=Math.max(0,v.coins|0);save.mute=!!v.mute;if(Array.isArray(v.prem))save.prem=[0,1,2].map(i=>Math.min(PREM_LEVELS,Math.max(0,v.prem[i]|0)))};
let saveOn=false,saving=Promise.resolve();
const store=()=>{const v=JSON.parse(JSON.stringify(save));
 if(saveOn)saving=saving.then(()=>snapchat.storage.set('save',v)).catch(e=>console.warn('save failed:',e.message));
 if(!window.snapchat||snapchat.isStub)try{localStorage.setItem('roomrescue',JSON.stringify(v))}catch(e){}};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&scene!=='load')store()});

/* ---------- special rooms ---------- */
const plus={on:false,ok:false,busy:false};
async function initApi(){plus.on=plus.ok=true;try{cleanSave(JSON.parse(localStorage.getItem('roomrescue')||'null'))}catch(e){}}
function upgrade(then){then()}
let noteO=null;const note=t=>{noteO={t,at:now}};

/* ---------- sound + haptics ---------- */
let ac=null;const buf={};
function initAudio(){
 if(ac){if(ac.state!=='running')ac.resume();return}
 const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();ac.resume&&ac.resume();
 for(const k in window.SFX_DATA){const b=atob(SFX_DATA[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
  ac.decodeAudioData(u.buffer,d=>buf[k]=d,()=>{})}}
function snd(k,v=1,rate=1){if(window.__sndLog)window.__sndLog(k,v,rate);if(save.mute||!ac||!buf[k])return;const s=ac.createBufferSource(),n=ac.createGain();s.buffer=buf[k];s.playbackRate.value=rate;n.gain.value=v;s.connect(n);n.connect(ac.destination);s.start()}
const PICK={Snacks:'p_snack',Books:'p_book',Stationery:'p_pen',Clothes:'p_cloth',Gadgets:'p_gadget',Toys:'p_toy'};
const later=(k,ms,v,r)=>after(ms/1000,()=>snd(k,v,r));
const lab=document.createElement('label'),sw=document.createElement('input');lab.style.cssText='position:fixed;left:-99px;top:-99px;opacity:0;pointer-events:none';lab.setAttribute('aria-hidden','true');sw.type='checkbox';sw.tabIndex=-1;sw.setAttribute('switch','');lab.appendChild(sw);document.body.appendChild(lab);
const iOS=/iP(hone|ad|od)/.test(navigator.userAgent);
function hap(t){try{if(window.snapchat&&!snapchat.isStub&&snapchat.isSupported('haptics')){(t==='double'?snapchat.haptics.pattern([{t:0,type:'tap',intensity:.5},{t:90,type:'tap',intensity:.7}]):snapchat.haptics.impact(t==='soft'?'soft':'light')).catch(()=>{});return}if(navigator.vibrate){navigator.vibrate(t==='double'?[12,70,12]:t==='soft'?6:12);return}if(iOS){lab.click();if(t==='double')setTimeout(()=>lab.click(),90)}}catch(e){}}

/* ---------- stage ---------- */
const W=1024;let H=1820,S=1,OX=0,DPR=1,ext=284,uiY=120;
let bg=null,bgKey='';
const img={};
function resize(){
 const w=innerWidth,h=innerHeight;DPR=Math.min(devicePixelRatio||1,2);if(w*h*DPR*DPR>2.2e6)DPR=Math.max(1,Math.sqrt(2.2e6/(w*h)));
 cv.width=Math.round(w*DPR);cv.height=Math.round(h*DPR);
 S=Math.min(cv.width/W,cv.height/1780);H=cv.height/S;OX=(cv.width-W*S)/2;ext=H-1536;
 uiY=Math.max(112,Math.min(230,112+(ext-244)*.32));
 bgKey='';for(const k in spr)delete spr[k];dirty=true}
const spr={};
function sprite(name,w){ // pre-shrunk copy, keeps drawing cheap on slow phones
 const px=Math.ceil(w*S/8)*8,key=name+px;let s=spr[key];if(s)return s;
 const i=img[name];s=document.createElement('canvas');s.width=Math.max(2,px);s.height=Math.max(2,Math.round(px*i.height/i.width));
 const x=s.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,s.width,s.height);return spr[key]=s}
function pic(name,x,y,w,o={}){const i=img[name];if(!i)return;const h=w*i.height/i.width,s=sprite(name,o.sw||w);
 g.save();if(o.a!=null)g.globalAlpha*=o.a;g.translate(x,y);if(o.r)g.rotate(o.r);if(o.sx!=null||o.sy!=null)g.scale(o.sx??1,o.sy??1);g.drawImage(s,-w/2,-h/2,w,h);g.restore()}
function paintBg(name){ // room + stretched wall above it + side fill, baked once
 const key=name+cv.width+'x'+cv.height;if(key===bgKey)return;bgKey=key;
 bg=bg||document.createElement('canvas');bg.width=cv.width;bg.height=cv.height;const x=bg.getContext('2d'),i=img[name];x.imageSmoothingQuality='high';
 if(OX>1){const k=Math.max(cv.width/1024,cv.height/1536)*1.1;x.filter='blur(18px)';x.drawImage(i,(cv.width-1024*k)/2,(cv.height-1536*k)/2,1024*k,1536*k);x.filter='none';x.fillStyle='rgba(40,20,10,.35)';x.fillRect(0,0,cv.width,cv.height)}
 x.setTransform(S,0,0,S,OX,0);
 x.drawImage(i,0,0,1024,3,0,0,1024,ext+2);x.drawImage(i,0,ext,1024,1536);
 // soft shade behind the bins
 const q=x.createLinearGradient(0,0,0,uiY+420);q.addColorStop(0,'rgba(255,255,255,.22)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,1024,uiY+420);
 x.setTransform(1,0,0,1,0,0)}

/* ---------- tiny tween engine ---------- */
let tw=[],now=0,dirty=true;
const E={out:t=>1-(1-t)**3,in:t=>t*t*t,io:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,back:t=>1+2.7*(t-1)**3+1.7*(t-1)**2,lin:t=>t,
 el:t=>t===0||t===1?t:2**(-9*t)*Math.sin((t*9-.75)*2.09)+1};
const tween=(o,to,d,e='out',wait=0,cb)=>{const t={o,to,d,e:E[e],t:-wait,cb,from:null};tw.push(t);return t};
const kill=o=>{tw=tw.filter(t=>t.o!==o)};
const after=(d,cb)=>tween({},{},d,'lin',0,cb);
function stepTweens(dt){const l=tw.slice();for(const t of l){t.t+=dt;if(t.t<0)continue;if(!t.from){t.from={};for(const k in t.to)t.from[k]=t.o[k]}
  const p=Math.min(1,t.t/t.d),v=t.e(p);for(const k in t.to)t.o[k]=t.from[k]+(t.to[k]-t.from[k])*v;
  if(p>=1){const i=tw.indexOf(t);if(i>=0){tw.splice(i,1);t.cb&&t.cb()}}}}

/* ---------- particles ---------- */
let parts=[];const PC=['#ff8ec7','#ffd23f','#6fe3a1','#6cc8ff','#b18cff','#ffa552'];
function star(x,y,r){g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.48:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}g.closePath()}
function trail(x,y){if(parts.length>70)return;parts.push({k:'t',x:x+(Math.random()-.5)*26,y:y+(Math.random()-.5)*26,vx:(Math.random()-.5)*50,vy:40+Math.random()*60,l:.75,m:.75,c:PC[Math.random()*6|0],s:7+Math.random()*7,r:Math.random()*6})}
function burst(x,y,n,gold){for(let i=0;i<n&&parts.length<110;i++){const a=Math.random()*6.28,v=120+Math.random()*330;parts.push({k:'t',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80,gr:500,l:.7,m:.7,c:gold?(i%2?'#fff2b0':'#ffd23f'):PC[i%6],s:9+Math.random()*9,r:a})}}
/* clean-room finish: a polish sweep, glints on the furniture and soap bubbles */
let bubImg=null;function bubble(){if(bubImg)return bubImg;const S=160,c=document.createElement('canvas');c.width=c.height=S;const b=c.getContext('2d'),m=S/2,R=m-6;
 let q=b.createRadialGradient(m-14,m-18,R*.2,m,m,R);q.addColorStop(0,'rgba(255,255,255,.04)');q.addColorStop(.68,'rgba(190,235,255,.12)');q.addColorStop(.88,'rgba(255,190,240,.38)');q.addColorStop(1,'rgba(150,225,255,.85)');b.fillStyle=q;b.beginPath();b.arc(m,m,R,0,7);b.fill();
 b.lineCap='round';b.lineWidth=5;[['rgba(255,150,220,.75)',.2,1.5],['rgba(255,226,130,.7)',1.6,2.7],['rgba(130,240,200,.75)',2.8,4],['rgba(150,170,255,.75)',4.1,6.3]].forEach(a=>{b.strokeStyle=a[0];b.beginPath();b.arc(m,m,R-7,a[1],a[2]);b.stroke()});
 b.strokeStyle='rgba(255,255,255,.95)';b.lineWidth=3;b.beginPath();b.arc(m,m,R,0,7);b.stroke();b.lineWidth=11;b.beginPath();b.arc(m,m,R-22,3.5,4.4);b.stroke();b.fillStyle='#fff';b.beginPath();b.arc(m-R*.68,m+2,5,0,7);b.fill();b.beginPath();b.ellipse(m+R*.5,m+R*.52,11,6,-.8,0,7);b.fill();return bubImg=c}
function shine(){const f=o=>parts.push(Object.assign({k:'f',r:0,l:9,m:9,vx:0,vy:0},o));
 f({sh:'p',x:0,y:0,l:.8,m:.8,d:.05});
 for(let i=0;i<13;i++)f({sh:'g',x:90+Math.random()*(W-180),y:H-1080+Math.random()*900,l:.6,m:.6,s:34+Math.random()*44,d:.18+i*.075});
 for(let i=0;i<24;i++)f({sh:'b',x:50+(i*.618%1)*(W-100),y:H+90,s:34+Math.random()**2*66,vx:(Math.random()-.5)*60,vy:-(430+Math.random()*420),sw:Math.random()*6,vf:1.8+Math.random()*1.6,top:H*(.08+Math.random()*.62),d:.15+i*.085+Math.random()*.12})}
function popBubble(p){for(let i=0;i<7;i++){const a=i/7*6.28+Math.random()*.5,v=150+p.s*2.4;parts.push({k:'f',sh:'d',x:p.x+Math.cos(a)*p.s*.8,y:p.y+Math.sin(a)*p.s*.8,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:4+p.s*.06,l:.35,m:.35,r:0})}parts.push({k:'f',sh:'o',x:p.x,y:p.y,vx:0,vy:0,s:p.s,l:.22,m:.22,r:0})}
function stepParts(dt){for(let i=parts.length-1;i>=0;i--){const p=parts[i];if(p.d>0){p.d-=dt;continue}p.l-=dt;if(p.l<=0||p.y>H+60&&p.sh!=='b'){parts[i]=parts[parts.length-1];parts.pop();continue}
  if(p.k==='f'){if(p.sh==='b'){p.sw+=dt*p.vf;p.x+=(p.vx+46*Math.sin(p.sw))*dt;p.y+=p.vy*dt;if(p.y<p.top){popBubble(p);parts.splice(i,1)}}else if(p.sh==='d'){p.vy+=520*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}}
  else{if(p.gr)p.vy+=p.gr*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=dt*3}}}
function drawParts(kind){for(const p of parts){if(p.k!==kind||p.d>0)continue;
  if(kind==='t'){g.globalAlpha=Math.min(1,p.l/p.m*1.6);g.fillStyle=p.c;star(p.x,p.y,p.s*(.4+.6*p.l/p.m));g.fill()}
  else{const q=1-p.l/p.m;g.save();
   if(p.sh==='p'){const e=q*q*(3-2*q),x=-420+e*(W+840);g.translate(x,H/2);g.rotate(.3);const w=g.createLinearGradient(-170,0,170,0);w.addColorStop(0,'rgba(255,255,255,0)');w.addColorStop(.45,'rgba(255,255,255,.35)');w.addColorStop(.5,'rgba(255,255,255,.85)');w.addColorStop(.55,'rgba(255,255,255,.35)');w.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=w;g.fillRect(-170,-H,340,H*2)}
   else if(p.sh==='g'){const k=Math.sin(q*Math.PI);g.translate(p.x,p.y);g.rotate(q*.9);g.fillStyle='rgba(255,246,190,'+.35*k+')';g.beginPath();g.arc(0,0,p.s*.62*k,0,7);g.fill();g.fillStyle='#fff';g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?p.s*.13*k:p.s*k;g.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}g.closePath();g.fill()}
   else if(p.sh==='b'){const w=1+.05*Math.sin(p.sw*3);g.translate(p.x,p.y);g.scale(w,2-w);g.drawImage(bubble(),-p.s,-p.s,p.s*2,p.s*2)}
   else if(p.sh==='d'){g.globalAlpha=p.l/p.m;g.fillStyle='#e9fbff';g.beginPath();g.arc(p.x,p.y,p.s,0,7);g.fill()}
   else{g.globalAlpha=p.l/p.m;g.strokeStyle='#fff';g.lineWidth=5*p.l/p.m+1;g.beginPath();g.arc(p.x,p.y,p.s*(1+q*.35),0,7);g.stroke()}
   g.restore()}}g.globalAlpha=1}

/* ---------- drawing helpers ---------- */
function rr(x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else{g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}}
function text(s,x,y,size,o={}){g.font=size+'px '+(o.f||'Baloo');if((o.f||'Baloo')==='Baloo')g.font='800 '+g.font;g.textAlign=o.al||'center';g.textBaseline='middle';g.lineJoin='round';
 let fs=size;if(o.max){const w=g.measureText(s).width;if(w>o.max){fs=size*o.max/w;g.font=(/Baloo/.test(g.font)?'800 ':'')+fs+'px '+(o.f||'Baloo')}}
 if(o.sh){g.fillStyle=g.strokeStyle=o.sh;g.lineWidth=(o.lw||0)+2;g.strokeText(s,x,y+(o.sy||6));}
 if(o.st){g.strokeStyle=o.st;g.lineWidth=o.lw||8;g.strokeText(s,x,y)}g.fillStyle=o.c||'#fff';g.fillText(s,x,y)}
function pill(x,y,w,h,c1,c2,edge,r=h/2){ // glossy button, centred on x,y
 rr(x-w/2,y-h/2+6,w,h,r);g.fillStyle=edge;g.fill();
 const q=g.createLinearGradient(0,y-h/2,0,y+h/2);q.addColorStop(0,c1);q.addColorStop(1,c2);rr(x-w/2,y-h/2,w,h,r);g.fillStyle=q;g.fill();g.lineWidth=4;g.strokeStyle=edge;g.stroke();
 rr(x-w/2+9,y-h/2+7,w-18,h*.32,Math.min(r,h*.16));g.fillStyle='rgba(255,255,255,.35)';g.fill()}
function coin(x,y,r){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='#c9780c';g.fill();g.beginPath();g.arc(x,y-r*.08,r*.86,0,7);g.fillStyle='#ffc62e';g.fill();star(x,y-r*.05,r*.56);g.fillStyle='#fff0b3';g.fill()}
function price(x,y,n,o={}){const ok=save.coins>=n,w=o.w||104;pill(x,y,w,44,ok?'#ffd75e':'#e6dccb',ok?'#ffa726':'#c9bda9',ok?'#8a4a10':'#7d7263',20);coin(x-w/2+27,y,15);text(n,x+15,y+3,31,{c:'#fff',st:'#7a3c0c',lw:6})}

/* ---------- game state ---------- */
let scene='load',L=null,items=[],bins=[],tray=[],slots=5,queue=[],left=0,total=0,streak=0,lastHit=-9,locked=false,idle=0,pend=null;
let mode=null; // null = main levels, {p,n} = special room
let freeSlotUsed=false;
let ui={};const fresh=()=>({toast:null,clean:{x:260,v:0,s:1},cleanT:0,call:null,fire:null,half:false,dim:0,pop:null,coinS:1,fade:1,flash:0,trayS:0,title:0});
ui=fresh();
const binX=i=>[196,512,828][i];
const BW=286;
const binY=()=>uiY+118;
const trayY=()=>binY()+230;
const slotX=i=>512+(i-3)*122;
function startLevel(n,prem){
 tw=[];parts=[];mode=prem||null;L=mode?getPremium(mode.p,mode.n,M):getLevel(n,M);L.level=mode?mode.n:n;freeSlotUsed=false;ui.offer=false;const seen=ui.coinS;ui=fresh();
 items=L.items.map(o=>Object.assign({},o,{state:'room',s:1,ox:0,oy:0,rot:o.r,a:1,sx:1,sy:1}));
 left=total=items.length;queue=L.boxes.map(b=>({cat:b[0],need:b[1]}));tray=[];slots=5;streak=0;lastHit=-9;locked=false;idle=0;pend=null;
 bins=[0,1,2].map(i=>({i,box:null,open:i<2,busy:false,dy:0,s:1,lid:0,a:1,shown:0,count:0}));
 scene='play';paintBg(ROOMS[L.room].img);tween(ui,{fade:0},.45,'out');
 items.forEach((it,k)=>{it.sx=it.sy=0;tween(it,{sx:1,sy:1},.45,'back',.2+k*.018)});
 after(.35,()=>{for(const b of bins)if(b.open)nextBox(b,true)});
 ui.title=1;tween(ui,{title:0},.5,'in',1.9)}
function nextBox(b,first){
 // prefer the next category that isn't already open
 let k=queue.findIndex(q=>!bins.some(o=>o!==b&&o.box&&!o.busy&&o.box.cat===q.cat));if(k<0)k=0;
 const q=queue.splice(k,1)[0];b.lid=0;b.count=b.shown=0;b.a=1;
 if(!q){b.box=null;b.busy=false;return}
 b.box=q;b.busy=false;b.dy=-420;b.s=1;tween(b,{dy:0},.5,'back',first?b.i*.12:0,()=>{hap('soft');pullTray()});if(!first)snd('air',.5)}
function pullTray(){
 let moved=false;for(const b of bins){if(!b.box||b.busy)continue;for(let i=0;i<tray.length;i++){const it=tray[i];if(it.cat===b.box.cat&&b.count<b.box.need&&it.state==='tray'){tray.splice(i--,1);sendToBin(it,b,moved?.08:0);moved=true}}}
 if(moved)layoutTray()}
function layoutTray(){tray.forEach((it,i)=>{if(it.state==='tray'){kill(it);tween(it,{fx:slotX(i),fy:trayY(),s:1,sx:1,sy:1},.25,'out')}it.slot=i})}
const itemXY=it=>it.state==='room'?[it.x+it.ox,it.y+ext+it.oy]:[it.fx,it.fy];
function fly(it,tx,ty,size,done,wait=0){
 const [x,y]=itemXY(it),room=it.state==='room';kill(it);if(room){it.fx=x;it.fy=y;it.fw=it.w}
 it.state='fly';it.s=1;it.sx=it.sy=1;it.trail=true;
 const p={t:0},x0=x,y0=y,w0=it.fw,r0=it.rot,d=room?.46:.32,cx=(x0+tx)/2+(x0<tx?-70:70),cy=Math.min(y0,ty)-60;
 tween(p,{t:1},d,'io',wait,()=>{it.trail=false;done()});
 it.path=()=>{const t=p.t,u=1-t;it.fx=u*u*x0+2*u*t*cx+t*t*tx;it.fy=u*u*y0+2*u*t*cy+t*t*ty;const pop=Math.sin(Math.min(1,t*2.2)*Math.PI)*.22;it.fw=(w0+(size-w0)*t)*(1+pop);it.rot=r0*(1-t)+Math.sin(t*6.28)*.25;if(t>0&&t<1)trail(it.fx,it.fy)}}
function sendToBin(it,b,wait){
 b.count++;const full=b.count>=b.box.need;
 fly(it,binX(b.i),binY()-52,72*Math.max(1,it.w/it.h)*.95,()=>{
  it.state='done';left--;b.shown++;snd('drop',.75,.94+Math.random()*.14);hap('soft');kill(b);b.dy=0;b.s=1.13;tween(b,{s:1},.35,'el');burst(binX(b.i),binY()-60,6);
  if(b.shown>=b.box.need)closeBin(b)},wait);
 if(full)b.full=true}
function closeBin(b){
 b.busy=true;const x=binX(b.i);
 tween(b,{lid:1},.3,'back',.08,()=>{snd('latch',.9);hap();b.s=1.1;tween(b,{s:1},.3,'el');burst(x,binY(),18,true);showClean();
  const pct=(total-left)/total;if(!ui.half&&pct>=.5&&left>0){ui.half=true;toast('50% Complete!','good')}
  tween(b,{s:0},.28,'in',.5,()=>{burst(x,binY(),14,true);b.box=null;b.full=false;
   if(queue.length)nextBox(b);else{b.busy=false}
   if(left===0&&!queue.length&&!bins.some(o=>o.box))winGame()})})}
function showClean(){const c=ui.clean;kill(c);const v=Math.round((total-left)/total*100);tween(c,{x:0},.35,'back');tween(c,{v},.6,'out',.25);tween(c,{s:1.18},.15,'out',.7,()=>tween(c,{s:1},.3,'el'));tween(c,{x:260},.35,'in',2.3)}
function toast(t,k){const o={t,k,y:-40,a:0};ui.toast=o;tween(o,{y:0,a:1},.25,'back');tween(o,{a:0},.25,'in',1.35,()=>{if(ui.toast===o)ui.toast=null})}
function callout(it,i){const o={t:it.cat,i,s:0};ui.call=o;tween(o,{s:1},.25,'back');tween(o,{s:0},.2,'in',1.3,()=>{if(ui.call===o)ui.call=null})}
const covers=it=>it.on.filter(k=>items[k].state==='room');
function tapItem(it){
 idle=0;const cov=covers(it);
 if(cov.length){toast('Something is on top of it','bad');snd('drop',.6,.62);later('drop',95,.45,.58);hap('soft');kill(it);it.ox=0;tween(it,{ox:12},.05,'lin',0,()=>tween(it,{ox:-12},.08,'lin',0,()=>tween(it,{ox:8},.07,'lin',0,()=>tween(it,{ox:0},.07))));
  for(const k of cov){const c=items[k];kill(c);c.sx=c.sy=1.16;tween(c,{sx:1,sy:1},.5,'el')}return}
 const b=bins.find(b=>b.box&&!b.busy&&b.box.cat===it.cat&&b.count<b.box.need);
 if(!b&&tray.length>=slots){
  if(bins.some(b=>b.busy||b.full||b.dy<-5)){pend=it;return} // a box is just changing - wait for it
  loseGame(it);return}
 snd(PICK[it.cat],.9,.95+Math.random()*.12);hap();
 const [x,y]=itemXY(it);parts.push({k:'v',x,y,l:.8,m:.8,vx:0,vy:-30,r:0});
 if(b){const t=now;streak=t-lastHit<1.5?streak+1:1;lastHit=t;if(streak&&streak%4===0){const o={x:Math.max(345,Math.min(680,x)),y:y-20,s:0,a:1,t:['On Fire!','Super Clean!','Unstoppable!'][Math.min(2,streak/4-1)]};ui.fire=o;tween(o,{s:1},.35,'el');tween(o,{a:0,y:y-90},.4,'in',.8,()=>{if(ui.fire===o)ui.fire=null})}
  sendToBin(it,b,0);later('air',70,.28,1.1)}
 else{streak=0;tray.push(it);const i=tray.length-1;fly(it,slotX(i),trayY(),84*Math.min(1,it.w/it.h),()=>{it.state='tray';it.fw=84*Math.min(1,it.w/it.h);it.rot=0;it.slot=tray.indexOf(it);if(it.slot>=0&&Math.abs(it.fx-slotX(it.slot))>2)layoutTray();it.sx=1.2;it.sy=.8;tween(it,{sx:1,sy:1},.35,'el');snd('drop',.6,1.15);hap('soft');callout(it,it.slot);pullTray();
   if(tray.length>=slots&&tray.every(t=>t.state==='tray')){ui.trayS=1;tween(ui,{trayS:0},.9)}})}}
function loseGame(it){locked=true;const [x]=itemXY(it);kill(it);it.ox=0;tween(it,{ox:16},.05,'lin',0,()=>tween(it,{ox:-16},.09,'lin',0,()=>tween(it,{ox:0},.08)));
 ui.trayS=1;ui.flash=1;tween(ui,{trayS:0},1);tween(ui,{flash:0},.6);snd('drop',.9,.8);later('drop',110,.8,.95);later('drop',200,.7,.7);later('p_snack',150,.6,.85);later('drop',330,.5,.6);hap('double');
 after(.75,()=>{ui.pop={k:'lose',s:0};tween(ui,{dim:1},.3);tween(ui.pop,{s:1},.45,'back')})}
function winGame(){if(locked)return;locked=true;snd('win',1);hap('double');shine();ui.clean.v=100;
 tween(ui,{dim:1},.35,'out',.7);after(.8,()=>{ui.pop={k:'win',s:0,c:0};tween(ui.pop,{s:1},.6,'back');tween(ui.pop,{c:WIN_COINS},.7,'out',.6);after(.7,()=>snd('latch',.6,1.3));
  save.coins+=WIN_COINS;if(mode)save.prem[mode.p]=Math.max(save.prem[mode.p],mode.n);else save.level++;store()})}
function pay(n){if(save.coins<n){toast('Clean more rooms for coins','bad');snd('drop',.5,.62);ui.coinS=1.3;tween(ui,{coinS:1},.4,'el');return false}save.coins-=n;store();ui.coinS=1.25;tween(ui,{coinS:1},.4,'el');snd('latch',.8);hap();return true}
function fillBin(b){if(!b.box||b.busy||b.dy<-5)return;const need=b.box.need-b.count;if(need<=0)return;
 const c=tray.filter(t=>t.cat===b.box.cat&&t.state==='tray').concat(items.filter(t=>t.state==='room'&&t.cat===b.box.cat).reverse()).slice(0,need);if(!c.length||!pay(COST.fill))return;
 c.forEach((it,k)=>{const i=tray.indexOf(it);if(i>=0)tray.splice(i,1);sendToBin(it,b,k*.09)});layoutTray()}
function openThird(){const b=bins[2];if(b.open||!queue.length)return;if(!pay(COST.bin))return;b.open=true;burst(binX(2),binY(),20,true);nextBox(b)}
function addSlot(free){if(slots>=7)return false;if(!free&&!pay(COST.slot))return false;slots++;burst(slotX(slots-1),trayY(),14,true);return true}

/* ---------- input ---------- */
let btns=[];const btn=(x,y,w,h,f)=>btns.push([x-w/2,y-h/2,w,h,f]);
cv.addEventListener('pointerdown',e=>{e.preventDefault();initAudio();
 const x=(e.clientX*cv.width/innerWidth-OX)/S,y=e.clientY*cv.height/innerHeight/S;dirty=true;
 for(let i=btns.length-1;i>=0&&!plus.busy;i--){const b=btns[i];if(x>=b[0]&&y>=b[1]&&x<=b[0]+b[2]&&y<=b[1]+b[3]){b[4]();return}}
 if(plus.busy)return;if(scene==='menu'){play();return}
 if(scene!=='play'||locked||ui.fade>.4)return;
 let hit=null;const ry=y-ext;
 for(let i=items.length-1;i>=0&&!hit;i--){const it=items[i];if(it.state==='room'&&maskHit(it,x,ry,M))hit=it}
 if(!hit){let bd=46;for(let i=items.length-1;i>=0;i--){const it=items[i];if(it.state!=='room')continue;for(let a=0;a<8;a++)for(const r of[18,34,46])if(r<bd&&maskHit(it,x+Math.cos(a*.785)*r,ry+Math.sin(a*.785)*r,M)){bd=r;hit=it}}}
 if(hit)tapItem(hit)},{passive:false});
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
document.addEventListener('contextmenu',e=>e.preventDefault());
let leaving=false;
function go(f){if(leaving||plus.busy)return;leaving=true;snd('p_gadget',.7);hap();tween(ui,{fade:1},.28,'in',0,()=>{leaving=false;f()})}
const play=()=>go(()=>startLevel(save.level));
const retry=()=>go(()=>startLevel(save.level,mode));
const premNext=p=>Math.min(PREM_LEVELS,save.prem[p]+1);
const openPrem=p=>go(()=>startLevel(0,{p,n:premNext(p)}));
const openRooms=()=>go(()=>{scene='rooms';tw=[];parts=[];ui.pop=null;ui.dim=0;ui.flash=0;roomT=0;tween(ui,{fade:0},.35)});
const home=()=>go(()=>{scene='menu';tw=[];parts=[];ui.pop=null;ui.dim=0;loadT=9;tween(ui,{fade:0},.35)});
let roomT=0;

/* ---------- draw: game ---------- */
function shadow(it,x,y){if(it.k)return;g.fillStyle='rgba(60,25,5,.2)';g.beginPath();g.ellipse(x+4,y+it.h*.42,it.w*.42*it.sx,it.h*.13+4,0,0,7);g.fill()}
function drawItem(it){const [x,y]=itemXY(it);if(it.state==='room'){shadow(it,x,y);pic(it.id,x,y,it.w,{r:it.rot,sx:it.sx,sy:it.sy})}
 else pic(it.id,x,y,it.fw,{r:it.rot,sx:it.sx,sy:it.sy,sw:it.state==='tray'?84:it.w})}
function drawBin(b){const x=binX(b.i),y=binY();
 if(!b.open){const some=queue.length>0;pic('lock',x,y-4,BW*.93,{a:some?1:.55});if(some){price(x,y+98,COST.bin,{w:128});btn(x,y+10,BW,240,openThird)}return}
 if(!b.box)return;
 g.save();g.translate(x,y+b.dy);g.scale(b.s,b.s);g.globalAlpha=b.a;
 pic('bin',0,0,BW);
 text(b.box.cat,0,28,56,{c:COL.ink,max:176});
 if(b.lid>0){pic('lid',0,-76-(1-b.lid)*150,BW*1.02,{a:Math.min(1,b.lid*2)});if(b.lid>.9)pic('check',0,24,104)}
 rr(-54,84,108,46,18);g.fillStyle='#fffaf0';g.fill();g.lineWidth=5;g.strokeStyle=COL.ink;g.stroke();text(b.shown+'/'+b.box.need,0,109,37,{c:COL.ink});
 g.restore();
 if(!b.busy&&!b.full&&b.dy>-5&&!locked){const fx=x-BW/2+48,fy=y-106;pill(fx,fy,126,48,'#54dcc3','#17a58f','#0b5a4e',20);text('Fill',fx-26,fy+3,31,{c:'#fff',st:'#0b5a4e',lw:5});coin(fx+15,fy,13);text(COST.fill,fx+43,fy+3,27,{c:'#fff',st:'#0b5a4e',lw:5});btn(fx,fy,150,74,()=>fillBin(b))}}
function drawTray(){const y=trayY(),w=7*122+36,sh=ui.trayS?Math.sin(now*50)*9*ui.trayS:0;g.save();g.translate(sh,0);
 rr(512-w/2,y-62+9,w,124,46);g.fillStyle='#0b5a4e';g.fill();rr(512-w/2,y-62,w,124,46);g.fillStyle=ui.trayS?'#ff5a4a':'#17a58f';g.fill();g.lineWidth=5;g.strokeStyle='#0b5a4e';g.stroke();
 rr(512-w/2+11,y-51,w-22,102,37);g.fillStyle=COL.cream;g.fill();
 for(let i=0;i<7;i++){const x=slotX(i);if(i<slots){rr(x-48,y-42,96,84,18);g.fillStyle='#e3c99b';g.fill();rr(x-48,y-37,96,79,18);g.fillStyle='#efdab2';g.fill()}
  else{pill(x,y-2,98,78,'#ffd75e','#ff9f2e','#8a4a10',18);text('+1',x,y-14,38,{c:'#fff',st:'#7a3c0c',lw:7});coin(x-18,y+20,12);text(COST.slot,x+13,y+23,26,{c:'#fff',st:'#7a3c0c',lw:5});if(i===slots&&!locked)btn(x,y,114,112,()=>addSlot())}}
 g.restore();for(const it of tray)if(it.state==='tray')drawItem(it)}
function drawHud(){const y=uiY-76+Math.min(0,0);
 // level + coins
 g.save();const lx=512,ly=Math.max(44,uiY-68);
 rr(lx-150,ly-27,300,54,27);g.fillStyle='rgba(74,36,19,.72)';g.fill();text((mode?L.level+'/'+PREM_LEVELS:'Level '+L.level)+' · '+ROOMS[L.room].name,lx,ly+3,31,{max:270});
 g.translate(152,ly);g.scale(ui.coinS,ui.coinS);rr(-66,-27,150,54,27);g.fillStyle='rgba(74,36,19,.72)';g.fill();coin(-40,0,25);text(save.coins,26,3,36,{});g.restore();
 const mx=880;rr(mx-36,ly-27,72,54,27);g.fillStyle='rgba(74,36,19,.72)';g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(mx-20,ly-7);g.lineTo(mx-11,ly-7);g.lineTo(mx,ly-16);g.lineTo(mx,ly+16);g.lineTo(mx-11,ly+7);g.lineTo(mx-20,ly+7);g.fill();g.strokeStyle='#fff';g.lineWidth=4.5;g.lineCap='round';g.beginPath();if(save.mute){g.moveTo(mx+8,ly-7);g.lineTo(mx+21,ly+7);g.moveTo(mx+21,ly-7);g.lineTo(mx+8,ly+7)}else{g.arc(mx+1,ly,10,-.9,.9);g.moveTo(mx+1+18*Math.cos(-.9),ly+18*Math.sin(-.9));g.arc(mx+1,ly,18,-.9,.9)}g.stroke();btn(mx,ly,100,90,()=>{save.mute=!save.mute;store()});
 const hx=776;rr(hx-36,ly-27,72,54,27);g.fillStyle='rgba(74,36,19,.72)';g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(hx,ly-19);g.lineTo(hx+21,ly-1);g.lineTo(hx+14,ly-1);g.lineTo(hx+14,ly+16);g.lineTo(hx+5,ly+16);g.lineTo(hx+5,ly+5);g.lineTo(hx-5,ly+5);g.lineTo(hx-5,ly+16);g.lineTo(hx-14,ly+16);g.lineTo(hx-14,ly-1);g.lineTo(hx-21,ly-1);g.fill();btn(hx,ly,100,90,()=>{if(!locked)(mode?openRooms:home)()})}
function drawOver(){const cy=trayY()+112;
 if(ui.call&&ui.call.s>0){const c=ui.call,x=slotX(c.i);g.font='800 38px Baloo';const w=g.measureText(c.t).width+52,px=Math.max(w/2+20,x);g.save();g.translate(x,trayY()+52);g.scale(c.s,c.s);g.translate(-x,0);
  g.fillStyle=COL.cream;g.strokeStyle='#b5651d';g.lineWidth=6;g.lineJoin='round';g.beginPath();g.moveTo(x-16,24);g.lineTo(x,2);g.lineTo(x+16,24);g.closePath();g.stroke();g.fill();rr(px-w/2,20,w,62,28);g.stroke();g.fill();g.beginPath();g.moveTo(x-13,24);g.lineTo(x,8);g.lineTo(x+13,24);g.fill();text(c.t,px,54,38,{c:COL.ink});g.restore()}
 if(ui.toast){const t=ui.toast,good=t.k==='good';g.save();g.globalAlpha=Math.max(0,Math.min(1,t.a));g.font='800 40px Baloo';const w=g.measureText(t.t).width+126,y=cy+46+t.y;pill(512,y,w,80,good?'#8be04e':'#ff8f7a',good?'#3fae2a':'#e8452f',good?'#1f6b14':'#86200f',26);
  if(good)pic('check',512-w/2+48,y,54);else{g.strokeStyle='#fff';g.lineWidth=11;g.lineCap='round';const x=512-w/2+48;g.beginPath();g.moveTo(x-14,y-14);g.lineTo(x+14,y+14);g.moveTo(x+14,y-14);g.lineTo(x-14,y+14);g.stroke()}
  text(t.t,512+24,y+4,40,{c:'#fff',st:good?'#1f6b14':'#86200f',lw:7});g.restore()}
 if(ui.clean.x<255){const c=ui.clean,x=W-118+c.x,y=cy+52;rr(x-20,y-44,240,88,44);g.fillStyle='#17a58f';g.fill();g.lineWidth=5;g.strokeStyle='#0b5a4e';g.stroke();text('Clean',x+72,y+4,38,{c:'#fff',max:84});
  g.save();g.translate(x-26,y);g.scale(c.s,c.s);g.beginPath();g.arc(0,0,58,0,7);g.fillStyle='#0b5a4e';g.fill();g.beginPath();g.arc(0,0,46,-Math.PI/2,-Math.PI/2+6.283*c.v/100);g.strokeStyle='#ffe14d';g.lineWidth=13;g.lineCap='round';g.stroke();text(Math.round(c.v)+'%',0,4,34,{max:70});g.restore()}
 if(ui.fire){const f=ui.fire;g.save();g.globalAlpha=Math.max(0,f.a);g.translate(f.x,f.y);g.scale(f.s,f.s);g.rotate(-.06);text(f.t,0,0,86,{f:'Bagel',c:'#ffe14d',st:'#d8330f',lw:18,sh:'#6b1605',sy:8});g.restore()}
 for(const p of parts)if(p.k==='v'){const q=1-p.l/p.m,s=Math.min(1,q*6);g.save();g.globalAlpha=Math.min(1,p.l*3);g.translate(p.x,p.y);g.scale(s,s);g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(-24,2);g.lineTo(-6,20);g.lineTo(26,-18);g.strokeStyle='#1f6b14';g.lineWidth=24;g.stroke();g.strokeStyle='#5fdc35';g.lineWidth=14;g.stroke();g.restore()}
 if(ui.title>0&&!ui.pop){g.save();g.globalAlpha=ui.title;const s=.8+.2*E.back(Math.min(1,(1-ui.fade)));g.translate(512,Math.min(H*.62,ext+1010));g.scale(s,s);text('Level '+L.level,0,-46,112,{f:'Bagel',c:'#fff',st:COL.ink,lw:20,sh:'#2b1208',sy:9});text('Clean the '+ROOMS[L.room].name+'!',0,50,58,{f:'Bagel',c:COL.sun,st:COL.ink,lw:14});g.restore()}}
function drawHand(){ // tutorial on level 1, gentle hint when idle
 if(locked||ui.fade>0||ui.title>.5)return;const tut=!mode&&L.level===1&&left>total-3&&total-left===items.filter(i=>i.state!=='room').length;
 if(!tut&&idle<7)return;let it=null;for(const b of bins)if(b.box&&!b.busy&&b.dy>-5&&b.count<b.box.need&&!it)it=[...items].reverse().find(i=>i.state==='room'&&i.cat===b.box.cat&&!covers(i).length);
 if(!it)it=items.find(i=>i.state==='room'&&!covers(i).length);if(!it)return;
 const [x,y]=itemXY(it),p=Math.abs(Math.sin(now*4));g.globalAlpha=.55*(1-p);g.strokeStyle='#fff';g.lineWidth=9;g.beginPath();g.arc(x,y,40+p*50,0,7);g.stroke();g.globalAlpha=1;const f=x>840?-1:1,up=y>H-230?-1:1;pic('hand',x+34*f,y+(92+p*24)*up,120,{r:-.25*f,sx:f,sy:up})}
const BT={};
function bigBtn(x,y,w,t,c,f,sub,tag){const k=t,pl=1+Math.sin(now*4)*.018;g.save();g.translate(x,y);g.scale(pl,pl);pill(0,0,w,124,c[0],c[1],c[2],38);
 if(sub){text(t,-52,5,56,{f:'Lilita',c:'#fff',st:c[2],lw:10});coin(w/2-114,0,26);text(sub,w/2-62,4,46,{c:'#fff',st:c[2],lw:8})}else if(tag){text(t,-78,5,56,{f:'Lilita',c:'#fff',st:c[2],lw:10});plusTag(w/2-108,0,1.05)}else text(t,0,5,60,{f:'Lilita',c:'#fff',st:c[2],lw:11});g.restore();btn(x,y,w+20,146,f)}
const PUR=['#b88cff','#7440d6','#33176b'],GRN=['#9bea4f','#38ad2b','#1f6b14'],ORG=['#ffd75e','#ff8f1f','#8a3f0c'];
function drawPop(){const p=ui.pop;if(!p)return;btns=[];const cy=H*.42;
 if(p.k==='win'){g.save();g.translate(512,cy-190);g.scale(p.s,p.s);const t='SPOTLESS!';g.font='150px Lilita';let w=0;const ws=[...t].map(c=>{const q=g.measureText(c).width-2;w+=q;return q});let x=-w/2;
   for(const pass of[0,1,2]){x=-w/2;[...t].forEach((c,i)=>{const px=x+ws[i]/2,yy=-Math.sin((i+.5)/t.length*Math.PI)*34+Math.sin(now*5-i*.55)*7;x+=ws[i];g.save();g.translate(px,yy);g.rotate((i-4)*.045);
     if(pass===0)text(c,0,13,150,{f:'Lilita',c:'#0b3f24',st:'#0b3f24',lw:34});else if(pass===1)text(c,0,0,150,{f:'Lilita',c:'#0f6b3a',st:'#0f6b3a',lw:28});
     else{const q=g.createLinearGradient(0,-60,0,55);q.addColorStop(0,'#f6ffd0');q.addColorStop(.5,'#c9f73f');q.addColorStop(1,'#4fd34a');text(c,0,0,150,{f:'Lilita',c:q})}g.restore()})}g.restore();
  g.save();g.translate(512,cy+60);g.scale(p.s,p.s);g.rotate(now*.35);g.globalAlpha=.3;g.fillStyle='#ffe98a';for(let i=0;i<10;i++){g.rotate(.6283);g.beginPath();g.moveTo(0,0);g.lineTo(-34,-235);g.lineTo(34,-235);g.fill()}g.restore();
  pic('coins',512,cy+55,250*p.s);text('+'+Math.round(p.c),512,cy+205,92,{f:'Lilita',c:COL.sun,st:COL.ink,lw:16});
  if(p.s>.95){if(mode){const more=mode.n<PREM_LEVELS;bigBtn(512,cy+350,440,more?'Next Level':'All Rooms',GRN,()=>more?go(()=>startLevel(0,{p:mode.p,n:mode.n+1})):openRooms());smallBtn(512,cy+475,'Home',home)}
   else{bigBtn(512,cy+345,440,'Next Room',GRN,play);const done=save.level-1;
    if(plus.on&&done%3===0)offerCard(512,cy+(H>1950?590:545),((done/3)-1)%3)}}}
 else{g.save();g.translate(512,cy-150);const sh=Math.sin(Math.min(1,p.s)*20)*(1-Math.min(1,p.s))*20;g.translate(sh,0);g.scale(p.s,p.s);
  text('TRAY IS FULL!',0,0,128,{f:'Lilita',c:'#ff6a55',st:'#6b0f0a',lw:26,sh:'#3a0503',sy:12});text(Math.round((total-left)/total*100)+'% cleaned',0,104,58,{c:'#fff',st:'#3a1a0c',lw:12});g.restore();
  if(p.s>.95){let y=cy+85;const more=()=>{if(addSlot(true))resume()};
   if(plus.on&&!freeSlotUsed&&slots<7){bigBtn(512,y,560,'Free Slot',PUR,()=>upgrade(()=>{freeSlotUsed=true;more()}),0,plus.ok?'':'Lens+');y+=155}
   if(slots<7&&save.coins>=COST.slot){bigBtn(512,y,470,'Extra Slot',ORG,()=>{if(addSlot())resume()},COST.slot);y+=155}
   bigBtn(512,y,400,'Try Again',GRN,retry)}}}
const resume=()=>{ui.pop=null;tween(ui,{dim:0},.25);locked=false;idle=0};
function smallBtn(x,y,t,f){g.font='800 40px Baloo';const w=g.measureText(t).width+70;rr(x-w/2,y-34,w,68,34);g.fillStyle='rgba(255,243,217,.2)';g.fill();text(t,x,y+3,40,{c:'#fff',st:'#3a1a0c',lw:8});btn(x,y,w+30,96,f)}
function plusTag(x,y,s=1){g.save();g.translate(x,y);g.scale(s,s);pill(0,0,136,54,'#ffe07a','#ffb02e','#8a4a10',27);text('Lens+',0,3,36,{c:COL.ink});g.restore()}
function lockIcon(x,y,s){g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle='#fff';g.lineWidth=9;g.beginPath();g.arc(0,-13,16,Math.PI,0);g.lineTo(16,2);g.moveTo(-16,-13);g.lineTo(-16,2);g.stroke();rr(-26,-4,52,42,11);g.fillStyle='#fff';g.fill();g.fillStyle='#6d3fc4';g.beginPath();g.arc(0,13,7,0,7);g.fill();g.restore()}
// a room picture cropped into a rounded card
function roomPic(name,x,y,w,h,dark){const i=img[name];g.save();rr(x-w/2,y-h/2,w,h,30);g.clip();if(i){const sh=1024*h/w;g.drawImage(i,0,Math.min(1536-sh,520),1024,sh,x-w/2,y-h/2,w,h)}if(dark){g.fillStyle='rgba(40,15,70,.32)';g.fillRect(x-w/2,y-h/2,w,h)}g.restore();rr(x-w/2,y-h/2,w,h,30);g.lineWidth=8;g.strokeStyle='#fff3d9';g.stroke()}
// between rooms only: shows one special room, what it holds, and one button
function offerCard(x,y,p){const w=800,h=230,own=plus.ok;rr(x-w/2,y-h/2+8,w,h,42);g.fillStyle='#3b1d78';g.fill();rr(x-w/2,y-h/2,w,h,42);g.fillStyle='#7d4ddb';g.fill();g.lineWidth=5;g.strokeStyle='#3b1d78';g.stroke();
 roomPic(ROOMS[3+p].img,x-w/2+150,y,236,180,!own);if(!own)lockIcon(x-w/2+150,y,1.1);
 text(ROOMS[3+p].name,x+118,y-68,48,{c:'#fff',st:'#3b1d78',lw:9,max:460});text(own?save.prem[p]+' of '+PREM_LEVELS+' levels done':'Lens+ unlocks 3 rooms, 24 levels',x+118,y-18,31,{c:'#eadcff',max:460});
 pill(x+118,y+53,330,78,'#ffe07a','#ffa726','#8a4a10',30);text(own?'Play':'Unlock',x+118,y+56,46,{f:'Lilita',c:'#fff',st:'#7a3c0c',lw:9});btn(x,y,w,h,()=>upgrade(()=>openPrem(p)))}

/* ---------- special rooms screen ---------- */
function drawRooms(){paintBg('load');g.drawImage(bg,0,0);g.fillStyle='rgba(52,22,104,.86)';g.fillRect(0,0,cv.width,cv.height);g.setTransform(S,0,0,S,OX,0);
 const top=Math.max(150,H*.095);text('Special Rooms',512,top,96,{f:'Bagel',c:'#ffe07a',st:'#2c1259',lw:18,sh:'#1c0a3d',sy:8});
 text(plus.ok?'All unlocked. Pick a room!':'Lens+ unlocks all 3 rooms and a free slot',512,top+88,38,{c:'#fff',max:860});
 const ch=Math.min(400,(H-top-470)/3-34);
 for(let p=0;p<3;p++){const q=E.back(Math.max(0,Math.min(1,(roomT-p*.09)/.4))),y=top+170+ch/2+p*(ch+34);g.save();g.translate((1-q)*700,0);
  roomPic(ROOMS[3+p].img,512,y,860,ch,!plus.ok);if(!plus.ok)lockIcon(512,y-26,1.7);
  rr(512-430+4,y+ch/2-84,852,80,0);g.fillStyle='rgba(44,18,89,.78)';g.save();rr(512-430,y-ch/2,860,ch,30);g.clip();g.fillRect(82,y+ch/2-84,860,84);g.restore();
  text(ROOMS[3+p].name,118,y+ch/2-40,46,{al:'left',c:'#fff',st:'#2c1259',lw:8});text(save.prem[p]+'/'+PREM_LEVELS,906,y+ch/2-40,42,{al:'right',c:'#ffe07a',st:'#2c1259',lw:8});g.restore();
  if(roomT>.4)btn(512,y,860,ch,()=>upgrade(()=>openPrem(p)))}
 const by=H-120;if(!plus.ok){bigBtn(620,by-20,480,'Unlock',ORG,()=>upgrade(()=>{}),0,'Lens+');smallBtn(230,by-20,'Back',home)}else smallBtn(512,by-10,'Back',home)}
function drawNote(){if(!noteO)return;const q=now-noteO.at;if(q>2){noteO=null;return}g.save();g.setTransform(S,0,0,S,OX,0);g.globalAlpha=Math.min(1,q*5,(2-q)*4);g.font='800 40px Baloo';const w=g.measureText(noteO.t).width+80;rr(512-w/2,H*.5-42,w,84,42);g.fillStyle='rgba(30,12,60,.94)';g.fill();text(noteO.t,512,H*.5+3,40);g.restore()}

/* ---------- loading + menu ---------- */
let prog=0,shown=0,loadT=0,tipI=0;const TIPS=['Tap an item to put it in its bin','Pile? Take the top one first','Wrong bin? It waits in the tray','Full tray means game over, careful!','Clear four fast and you are On Fire'];
function drawTitle(t){const y=Math.max(190,Math.min(ext*.45+230,H*.25)),wd=['ROOM','RESCUE'];
 wd.forEach((w,row)=>{const size=row?178:214;g.font=size+'px Bagel';let tot=0;const ws=[...w].map(c=>{const q=g.measureText(c).width;tot+=q;return q});const yy=y+(row?168:0);
  for(const pass of[0,1,2]){let x=512-tot/2;[...w].forEach((c,i)=>{const k=i+row*4,q=E.back(Math.max(0,Math.min(1,(t-.15-k*.07)/.5))),px=x+ws[i]/2;x+=ws[i];if(q<=0)return;
   g.save();g.translate(px,yy+(1-q)*-420+Math.sin(t*2.4+k)*5);g.rotate([-.09,.05,-.04,.08,-.07,.06,-.05,.07,-.03,.08][k]*q);
   if(pass===0)text(c,0,16,size,{f:'Bagel',c:'#33130a',st:'#33130a',lw:42});
   else if(pass===1)text(c,0,0,size,{f:'Bagel',c:COL.ink,st:row?'#0b4f63':'#8c1f12',lw:32});
   else{const z=g.createLinearGradient(0,-size*.45,0,size*.4);if(row){z.addColorStop(0,'#e9ffff');z.addColorStop(.5,'#59dcf2');z.addColorStop(1,'#1a9fd0')}else{z.addColorStop(0,'#fff6c4');z.addColorStop(.5,'#ffcf33');z.addColorStop(1,'#ff8a1f')}text(c,0,0,size,{f:'Bagel',c:z})}g.restore()})}})}
const INTRO=1.5;
function drawPresents(t){ // his name writes itself in, then hands over to the title
 const out=Math.max(0,Math.min(1,(t-INTRO+.3)/.3));if(out>=1||scene!=='load')return;const y=Math.max(250,H*.2),w='AARIZXVIII',size=132;g.save();g.globalAlpha=1-out;g.translate(0,-out*70);g.font=size+'px Bagel';
 const ws=[...w].map(c=>g.measureText(c).width),tot=ws.reduce((a,b)=>a+b,0);
 for(const pass of[0,1]){let x=512-tot/2;[...w].forEach((c,i)=>{const px=x+ws[i]/2;x+=ws[i];const q=Math.max(0,Math.min(1,(t-.05-i*.045)/.32));if(!q)return;const e=E.back(q);g.save();g.translate(px,y);g.scale(e,e);if(pass)text(c,0,0,size,{f:'Bagel',c:'#fff'});else text(c,0,7,size,{f:'Bagel',c:COL.ink,st:COL.ink,lw:26});g.restore()})}
 const q=Math.max(0,Math.min(1,(t-.6)/.3));g.globalAlpha=q*(1-out);text('presents',512,y+116+(1-q)*20,66,{f:'Bagel',c:COL.sun,st:COL.ink,lw:15});g.restore()}
function drawLoad(){paintBg('load');g.drawImage(bg,0,0);g.setTransform(S,0,0,S,OX,0);drawPresents(loadT);drawTitle(loadT-INTRO);const y=H-150;
 if(scene==='load'){ // laundry line: the duck slides to the basket as things load
  const w=760,x0=512-w/2,p=shown;rr(x0-10,y-34,w+20,68,34);g.fillStyle='#4a2413';g.fill();rr(x0,y-24,w,48,24);g.fillStyle='#fff3d9';g.fill();
  if(p>.02){const q=g.createLinearGradient(0,y-24,0,y+24);q.addColorStop(0,'#ff9d80');q.addColorStop(1,'#f0492f');rr(x0,y-24,Math.max(48,w*p),48,24);g.fillStyle=q;g.fill();rr(x0+14,y-17,Math.max(20,w*p-28),12,6);g.fillStyle='rgba(255,255,255,.4)';g.fill()}
  if(img.duck)pic('duck',x0+Math.max(24,w*p),y-22,104,{r:Math.sin(loadT*9)*.14});
  text(Math.round(p*100)+'% tidied',512,y+68,44,{c:'#fff',st:COL.ink,lw:11});
  g.globalAlpha=Math.min(1,Math.sin(Math.min(1,(loadT%1.7)/1.7)*Math.PI)*3);text(TIPS[(loadT/1.7|0)%TIPS.length],512,y-104,42,{c:'#fff',st:COL.ink,lw:11,max:900});g.globalAlpha=1}
 else{const two=plus.on,py=two?y-92:y-10,s=1+Math.sin(loadT*5)*.03;g.save();g.translate(512,py);g.scale(s,s);pill(0,0,500,132,...GRN,44);text('Tap to Tidy',0,6,68,{f:'Bagel',c:'#fff',st:'#1f6b14',lw:13});g.restore();
  if(save.level>1)text('Level '+save.level,512,py-104,42,{c:'#fff',st:COL.ink,lw:11});
  if(two){pill(512,y+58,430,92,...PUR,34);text('Special Rooms',512,y+62,46,{f:'Bagel',c:'#fff',st:PUR[2],lw:9});btn(512,y+58,460,116,openRooms)}}}

/* ---------- loop ---------- */
let last=0;
function frame(ts){requestAnimationFrame(frame);const dt=Math.min(.05,(ts-last)/1000||0);last=ts;step(dt)}
function step(dt){if(plus.busy){if(dirty){dirty=false;draw()}return}now+=dt;
 if(scene==='load'){loadT+=dt;shown+=(Math.min(prog,loadT/3.6)-shown)*Math.min(1,dt*7);if(prog>=1&&apiReady&&loadT>3.8&&shown>.985){shown=1;scene='menu'}dirty=true}
 else if(scene==='menu'){loadT+=dt;dirty=true}
 else if(scene==='rooms'){roomT+=dt;dirty=true}
 else idle+=dt;
 if(tw.length){stepTweens(dt);dirty=true}if(parts.length){stepParts(dt);dirty=true}
 if(scene==='play'){for(const it of items)if(it.state==='fly'&&it.path){it.path();dirty=true}
  if(pend&&!locked&&!bins.some(b=>b.busy||b.full||b.dy<-5)){const p=pend;pend=null;if(p.state==='room')tapItem(p)}
  if(idle>7||ui.pop||(L.level===1&&total-left<3))dirty=true}
 if(noteO)dirty=true;if(!dirty)return;dirty=false;draw()}
function draw(){g.setTransform(1,0,0,1,0,0);btns=[];
 if(scene!=='play'){if(!img.load){g.fillStyle='#7fd3a8';g.fillRect(0,0,cv.width,cv.height);return}if(scene==='rooms')drawRooms();else drawLoad();drawParts('f');drawNote();
  if(ui.fade>0&&scene!=='load'){g.setTransform(1,0,0,1,0,0);g.globalAlpha=ui.fade;g.fillStyle='#fff3d9';g.fillRect(0,0,cv.width,cv.height);g.globalAlpha=1}return}
 paintBg(ROOMS[L.room].img);g.drawImage(bg,0,0);g.setTransform(S,0,0,S,OX,0);
 for(const it of items)if(it.state==='room')drawItem(it);
 drawHud();for(const b of bins)drawBin(b);drawTray();
 drawParts('t');for(const it of items)if(it.state==='fly')drawItem(it);
 drawHand();drawOver();
 g.setTransform(1,0,0,1,0,0);
 if(ui.flash>0){g.globalAlpha=ui.flash*.3;g.fillStyle='#ff2a1a';g.fillRect(0,0,cv.width,cv.height);g.globalAlpha=1}
 if(ui.dim>0){g.globalAlpha=ui.dim*.72;g.fillStyle='#2b140a';g.fillRect(0,0,cv.width,cv.height);g.globalAlpha=1}
 g.setTransform(S,0,0,S,OX,0);drawPop();drawParts('f');drawNote();
 if(ui.fade>0){g.setTransform(1,0,0,1,0,0);g.globalAlpha=Math.min(1,ui.fade);g.fillStyle='#fff3d9';g.fillRect(0,0,cv.width,cv.height);g.globalAlpha=1}}

addEventListener('resize',()=>{resize()});resize();ui.fade=0;
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
const names=['load','duck','bin','lid','lock','hand','coins','check','room1','room2','room3','prem1','prem2','prem3',...Object.values(CATS).flat().filter(n=>n!=='duck')];
let apiReady=false;initApi().then(()=>{apiReady=true;dirty=true});
let ok=0;const tick=()=>{prog=++ok/(names.length+3);dirty=true};
for(const f of['Bagel','Lilita','Baloo']){const p=document.fonts&&document.fonts.load?document.fonts.load((f==='Baloo'?'800 ':'')+'40px '+f):Promise.resolve();p.then(tick,tick)}
for(const n of names){const i=new Image();i.onload=()=>{img[n]=i;tick()};i.onerror=tick;i.src='./'+n+'.webp'}
requestAnimationFrame(frame);
})();
