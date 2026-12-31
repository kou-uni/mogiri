const stageOf=d=>{const r=document.documentElement.style;r.setProperty('--stage',d.stage);r.setProperty('--on',d.on)};
async function load(d,text=''){await Promise.race([Promise.all([[d.font.replace('$','60px'),text+'夜未知やるまた感謝変革'],[`900 30px "Zen Kaku Gothic New"`,'入場まで未知やるまた感謝変革だ！人目0123456789:'],[`700 30px "Zen Kaku Gothic New"`,text+'さんの会月日（土）']].map(a=>document.fonts.load(...a).catch(()=>0))),new Promise(r=>setTimeout(r,2500))]);d.im||=await svgImg(d.art);d.fo||=await svgImg('<rect width="600" height="920"/>'+d.foil)}
const thumb=(d,o,w,part,e)=>{let c=sheet(d,o);if(part)return half(c,e,part,w);const r=mk(w,Math.round(w*CH/CW));r.getContext('2d').drawImage(c,0,0,r.width,r.height);return r};

// ── 音（既定は入。消したら、この端末では次も消えたまま） ──
// スマホや PC の小さなスピーカーは 300Hz より下がほぼ出ない。芯は 400〜4000Hz に置き、低い音は会場の大きなスピーカーのための足し
// ブラウザは、画面に一度触れるまで音を出させない。だから触れた瞬間に起こす。ボタンの字は、本当に鳴る状態かどうかで決める
let AC=null,BUS=null,sound=true,owed=0;try{sound=localStorage.getItem('hanken-snd')!=='0'}catch{}
const heard=()=>sound&&AC?.state==='running';
const sndLabel=(more='')=>{const on=heard();for(const i of['snd','l-snd']){const e=document.getElementById(i);if(e){e.setAttribute('aria-pressed',on);e.textContent=(on?'音を消す':'音を出す')+(on?more:'')}}};
// iPhone では、会の音声（Discord など）を止めないように、混ざる種類の音として出す。その代わりマナーモードでは鳴らない
function rouse(){if(!sound)return Promise.resolve();try{if(!AC){try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch{}AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-10;c.knee.value=6;c.ratio.value=8;c.attack.value=.002;c.release.value=.12;BUS=AC.createGain();const v=AC.createGain();v.gain.value=.18;BUS.connect(c).connect(v).connect(AC.destination);AC.onstatechange=()=>{sndLabel();if(heard()&&owed&&performance.now()-owed<450)boom();owed=0};KOE.load(AC)}return AC.state==='running'?Promise.resolve():AC.resume().catch(()=>{})}catch{return Promise.resolve()}}
for(const n of['pointerdown','pointerup','touchend','click','keydown'])addEventListener(n,e=>{if(!e.target.closest?.('#snd,#l-snd'))rouse()},{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AC)rouse()});
// 音の中身は oto.js。ここは鳴らすだけ。全体の大きさは rouse の v（.18）で決める。会の話し声の後ろに下がる小ささにし、声の入った音はさらに .7 倍
const POOL={},last={};let busy=[],deck=[],ripT=0,flip=0;
function play(n,i=0,v=1){if(!heard())return;const k=n+i;let b=POOL[k];if(!b){const a=OTO.get(n,i);b=POOL[k]=AC.createBuffer(1,a.length,OTO.R);b.getChannelData(0).set(a)}
 const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=OTO.LV[n]*v;s.connect(g).connect(BUS);s.start();return{s,g,t:AC.currentTime,end:AC.currentTime+b.duration}}
const vary=(n,v)=>{let i=Math.random()*3|0;if(i===last[n])i=(i+1)%3;last[n]=i;return play(n,i,v)};
// 声（koe.js）：前の声が残っているうちは重ねない。会場の節目（hey）だけは飛ばさず、前の声が引くのを待って鳴らす
let voiceT=0,heyT=0;const voice=n=>{const b=KOE.buf[n];if(!heard()||!b)return;const t=AC.currentTime,hey=n==='hey';if(t<(hey?heyT:voiceT))return;const s=AC.createBufferSource(),g=AC.createGain(),at=Math.max(t+KOE.at[n],voiceT);s.buffer=b;g.gain.value=.7;s.connect(g).connect(BUS);s.start(at);voiceT=at+b.duration*.7;if(hey)heyT=voiceT};
// 半券が落ちる：何枚も続くときは、重なった数だけ1つずつを小さくする
const land=()=>{if(!heard())return;const t=AC.currentTime;busy=busy.filter(e=>e>t);const d=vary('land',1/Math.sqrt(1+busy.length*.9));if(d)busy.push(d.end)};
// お礼：DJ の2台のターンテーブルと同じで、フレーズは同時に2つまで。3つめが来たら、古いほうを切って次を鳴らす。直前（0.16秒以内）に押されていたら、ひと擦りだけ重ねる
const thock=k=>{if(!heard())return;k=k in[0,0,0,0,0]?k:3;const t=AC.currentTime;if(k===4)voice('yeah');deck=deck.filter(d=>d.end>t);if(deck.some(d=>t-d.t<.16)){const n=busy.filter(e=>e>t).length;const d=n<4&&vary('s'+k,1/Math.sqrt(1.6+n));if(d)busy.push(d.end);return}
 while(deck.length>1){const d=deck.shift();d.g.gain.setTargetAtTime(0,t,.012);d.s.stop(t+.08)}const d=vary('t'+k,deck.length?.8:1);if(d)deck.push(d)};
// 穴が1つ裂ける（指が速いほど高く）。前、後ろ、と交互に擦る
const rip=F=>{const t=performance.now();if(t-ripT<66)return;ripT=t;play('rip',Math.round(Math.max(0,Math.min(1,F))*4)*2+(flip^=1),.65+.35*F)};
function boom(){if(!heard()){owed=performance.now();return}play('boom');voice('fresh')}
const chime=()=>play('chime');
const ding=()=>play('ding');
// 初めて鳴らすときに待たせないよう、手の空いたところで1つずつ作っておく
OTO.names.forEach(([n,i],j)=>setTimeout(()=>OTO.get(n,i),900+j*40));
$('snd').onclick=async()=>{sound=!heard();try{localStorage.setItem('hanken-snd',sound?'1':'0')}catch{}if(!sound){sndLabel();return}await rouse();const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent);sndLabel(ios?'（マナーモードでは鳴りません）':'');if(ios)setTimeout(()=>sndLabel(),5000);play('t0')};

// ── もぎる舞台 ─────────────────────────
const hex=h=>{h=h.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255)};
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>1-(1-cl(x))**3,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const G=Stage($('cv')),UP=70; // UP：上半分が飛び出せるように、舞台を上下に広げる分
const A={W:1,H:1,w:1,h:1,mode:'idle',F:0,to:0,dir:1,kick:0,t0:0,tx:0,ty:0,vx:0,vy:0,px:0,py:0,raf:0,last:0,run:0,bits:[],hole:0,held:false,no:0,noPop:1,pop:1,auto:0};
let C2=null;
function tex(){const d=DESIGNS[S.p.d],c=sheet(d,opt(S.p,{taps:S.taps,no:A.no,noPop:A.noPop,pop:A.pop}));if(!G){flat(c);return}G.image(0,c);const f=mk(CW,CH),x=f.getContext('2d');x.fillRect(0,0,CW,CH);if(d.fo)x.drawImage(d.fo,0,0,CW,CH);const m=sheet(d,opt(S.p,{taps:S.taps,no:A.no,noPop:A.noPop,pop:A.pop}),'ts'),y=m.getContext('2d');y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#000';y.fillRect(0,0,m.width,m.height);x.drawImage(m,0,0,CW,CH);G.image(1,f)}
function flat(c){if(!C2){$('cv').hidden=true;C2=el('div');C2.id='cv2';C2.style.cssText='display:grid;place-items:center';$('box').append(C2)}const h=A.h*.96;let k=S.torn?half(c,S.edge,'body',Math.round(h*CW/CH*2)):c;k.style.cssText=`height:${S.torn?h*(1-TV):h}px;width:auto;border-radius:12px`;C2.replaceChildren(k)}
function size(){const b=$('box').getBoundingClientRect();if(!b.width)return;A.w=b.width;A.h=b.height;const top=34;A.H=Math.min(A.h-top-26,(A.w-72)*CH/CW);A.W=A.H*CW/CH;A.cy=-(top-10)/2;{const rise=.42*TV*A.H,up=(A.h-A.H)/2+12+TV*A.H-rise,dn=(A.h-A.H)/2-12+rise;if(G){$('box').style.setProperty('--up',Math.round(cl(up-54,0,70))+'px');$('box').style.setProperty('--dn',Math.round(Math.max(20,dn-16))+'px')}}if(G)G.resize(A.w,A.h+2*UP);
 const g=$('grip').style,l=(A.w-A.W)/2,t=A.h/2-A.cy-A.H/2;g.left=l-30+'px';g.width=A.W+60+'px';g.top=Math.max(0,t-10)+'px';g.height=TV*A.H+80+'px'}
async function setup(){const d=DESIGNS[S.p.d];stageOf(d);await load(d,S.p.title+S.p.host);if(view!=='enter')return;size();
 cancelAnimationFrame(A.raf);A.raf=0;Object.assign(A,{mode:S.torn?'torn':'idle',F:S.torn?1:0,to:0,kick:0,bits:[],hole:0,no:S.torn?S.no:0,acted:S.torn?1:0,rung:0,noPop:1,pop:1,t0:-9,auto:0});
 tex();if(G)G.edge(S.edge);act();wake()}
const wake=()=>{A.run=performance.now()+9000;if(!A.raf&&G&&view==='enter'){A.last=performance.now();A.raf=requestAnimationFrame(frame)}};
const X=u=>(u-.5)*A.W,Y0=()=>A.cy+(.5-TV)*A.H;
function spray(x,y,n,p,glow){const paper=[.99,.965,.92];for(let i=0;i<n&&A.bits.length<420;i++){const a=Math.random()*6.283,s=p*(.3+Math.random()),sp=Math.random()<.62;A.bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s+p*.35,g:sp?160:620,l:0,L:sp?.35+Math.random()*.5:.6+Math.random()*.5,s:sp?5+Math.random()*13:2.5+Math.random()*4,c:sp?glow:paper,sp})}}
function frame(now){A.raf=0;const dt=Math.min(.034,(now-A.last)/1000);A.last=now;const d=DESIGNS[S.p.d],gl=hex(d.glow),t=now/1000,quiet=still.matches;
 // 裂け目を指に追わせる。穴を1つ抜けるたびに、手ごたえを返す
 if(A.mode==='tear'){if(A.auto){A.auto+=dt;A.to=ss(0,.62,A.auto-.05)}
  const f0=A.F;A.F=Math.min(1,A.F+(A.to-A.F)*(1-Math.exp(-dt*30)));const n=Math.floor(A.F*30);
  if(n>A.hole){for(let i=A.hole;i<n;i++){const u=A.dir>0?(i+1)/30:1-(i+1)/30;spray(X(u),Y0(),3,120+150*A.F,gl);rip(A.F)}A.hole=n;A.kick=Math.min(1,A.kick+.4);A.vy+=(Math.random()-.5)*.5;A.vx+=.35}
  const a=Math.floor(f0*(N-1)),b=Math.floor(A.F*(N-1));if(b>a||f0===0){for(let i=a;i<=b;i++){const j=A.dir>0?i:N-1-i,q=S.edge[A.dir>0?Math.max(0,j-1):Math.min(N-1,j+1)];S.edge[j]=cl(q*.72+A.fy*.34+(Math.random()-.5)*.62,-1,1)}G.edge(S.edge)}
  if(A.F>.965){A.F=1;A.mode='hold';A.t0=now;G.edge(S.edge)}}
 A.kick*=Math.exp(-dt*9);
 let b=(now-A.t0)/1000;if(A.mode==='hold'&&b>.067){A.mode='burst';A.t0=now;b=0;S.torn=true;tornNow();for(let i=0;i<16;i++)spray(X(i/15),Y0(),7,430,gl);boom();$('act').replaceChildren();$('grip').hidden=true;hint()}
 const on=A.mode==='burst'||A.mode==='torn';if(A.mode==='torn')b=9;
 if(A.mode==='burst'){if(b>.62&&!A.rung){A.rung=1;chime()}
  if(b>.95&&!A.acted){A.acted=1;act()}if(b>.95&&!A.no&&S.no){A.no=S.no;A.noPop=1.13;tex();A.kick=.5;ding()}if(b>1.0&&A.noPop>1){A.noPop=1;tex()}if(b>1.7)A.mode='torn'}
 if(A.pop>1&&now>A.popT){A.pop=1;tex()}
 // 傾き：ばねで追う。行き過ぎは小さく
 const sway=quiet||A.mode==='tear'||A.mode==='hold'?0:1,gx=A.held?A.px*.5:Math.sin(t*.9)*.16*sway,gy=A.held?A.py*.4:Math.cos(t*.7)*.1*sway;
 A.vx+=((gx-A.tx)*90-A.vx*15)*dt;A.vy+=((gy-A.ty)*90-A.vy*15)*dt;A.tx+=A.vx*dt;A.ty+=A.vy*dt;
 const pull=A.mode==='tear'?A.F:0,pk=b<.05?1:Math.exp(-(b-.05)/.085),rk=on?Math.exp(-b/.3):0;
 const lit=A.mode==='hold'?1.35:on?1.5*pk:pull*.85+A.kick*.35,ray=A.mode==='hold'?.95:on?1.15*rk:pull**1.5*.7+A.kick*.12;
 const dip=on?(b<.05?b/.05:Math.max(0,1-(b-.05)/.13)):A.mode==='hold'?.4:0,lift=on?ease((b-1)/.4)*TV*A.H*.42:0,flo=quiet||A.mode==='tear'||A.mode==='hold'?0:Math.sin(t*1.1)*3;
 const P=[0,A.cy-dip*10+lift+flo],R=[A.ty*.55+pull*.05,A.tx*.75,0],rgb=k=>hex(d[k]);
 const base={WH:[A.W,A.H],tl:[A.tx,A.ty],F:A.F,dir:A.dir,lit,holo:d.holo,ink:rgb('ink'),pap:rgb('pap'),fa:rgb('fa'),fb:rgb('fb'),glow:gl,tau:.61};
 G.clear();if(ray>.004)G.rays({ce:[X(A.dir>0?A.F*.6:1-A.F*.6)*(on?0:1),Y0()+lift],t,ray,glow:gl});
 const dev=on?(quiet?1.2:ss(.08,.72,b)*1.12):0;
 G.paper({...base,P,O:[0,0],R,sc:1,rad:A.W*.5,stub:0,dev:dev>=1.1?1.2:dev,op:1});
 if(lit>.01)G.gap({P,WH:[A.W,A.H],F:A.F,dir:A.dir,lit,t,glow:gl});
 if(!on||b<.62){const k=on?b/.6:0,e=on?k*k*(1.6-.6*k):0;G.paper({...base,P:[P[0]+A.dir*e*A.W*.34,P[1]+e*(A.h*.62+TV*A.H)+(A.mode==='hold'?3:0)],O:[0,(.5-TV/2)*A.H],R:[R[0]-e*1.5,R[1]+A.dir*e*.9,-A.dir*e*.75],sc:1+.16*Math.sin(Math.min(1,k)*3.14),rad:A.W*(.5+e*2.4),stub:1,dev:0,op:1-ss(.72,1,k)})}
 // 粒。紙の繊維は落ち、光は残る
 const dots=[];if(A.mode==='idle'&&!quiet){const c=(t%2.6)/1.5;if(c<1){const u=ss(0,1,c);dots.push(X(u),Y0()+flo,46*Math.sin(c*3.14),...gl,-1);dots.push(X(u),Y0()+flo,18*Math.sin(c*3.14),1,1,1,-1)}}
 if(on&&b>.78&&b<1.25&&!quiet){const c=(b-.78)/.47,q=Math.sin(c*3.14);dots.push(A.W*.41,P[1]+(.5-TV)*A.H-26,84*q,1,1,1,-q)}
 A.bits=A.bits.filter(p=>(p.l+=dt)<p.L);for(const p of A.bits){p.vy-=p.g*dt;p.vx*=1-dt*1.6;p.vy*=1-dt*1.6;p.x+=p.vx*dt;p.y+=p.vy*dt;const f=1-p.l/p.L;dots.push(p.x,p.y,p.s*(p.sp?.5+f*.5:1),...p.c,p.sp?-f:Math.min(1,f*2))}
 G.dots(dots);
 const busy=A.mode!=='torn'||A.bits.length||A.held||now<A.run;if(view==='enter'&&!document.hidden&&busy)A.raf=requestAnimationFrame(frame)}
const u01=e=>{const b=$('box').getBoundingClientRect();return[(e.clientX-b.left-(A.w-A.W)/2)/A.W,(e.clientY-b.top-(A.h/2-A.cy-A.H/2))/A.H]};
let grab=null;A.fy=0;
$('grip').onpointerdown=e=>{if(!canTear()||!G||A.auto||A.mode==='hold')return;e.preventDefault();$('grip').setPointerCapture(e.pointerId);const[u,v]=u01(e);if(A.F===0)A.dir=u<.5?1:-1;if(still.matches){auto();return}const s=cl(A.dir>0?u:1-u);grab={s:Math.min(s,.6),v,F:A.F,x:u};A.kick=.55;A.vx+=A.dir*-1.4;wake();$('hint').textContent='そのまま、向こう側まで'};
$('grip').onpointermove=e=>{if(!grab||S.torn)return;const[u,v]=u01(e),s=A.dir>0?u:1-u;A.fy=cl((v-TV)*A.H/42,-1,1);const side=(s-grab.s)*(1-grab.F)/(1-grab.s),up=(grab.v-v)*2.6;if(Math.max(side,up)>.012){A.mode='tear';A.to=Math.max(A.to,cl(grab.F+Math.max(side,up),0,1));$('grip').style.cursor='grabbing'}wake()};
const drop=()=>{if(!grab)return;const moved=A.F>.01||A.to>.01;grab=null;$('grip').style.cursor='';if(!S.torn){if(A.to>.82)A.to=1;hint(moved)}};$('grip').onpointerup=drop;$('grip').onpointercancel=drop;
const tilt=e=>{const[u,v]=u01(e);A.held=true;A.px=cl((u-.5)*2,-1,1);A.py=cl((v-.6)*2,-1,1);wake()},rest=()=>{A.held=false;wake()};
$('cv').onpointerdown=$('cv').onpointermove=e=>{if(e.type==='pointermove'&&e.pointerType!=='mouse'&&!e.buttons)return;tilt(e)};$('cv').onpointerup=$('cv').onpointerleave=$('cv').onpointercancel=rest;
function auto(){if(!canTear()||A.auto)return;if(!G||still.matches){S.torn=true;tornNow();A.F=1;A.mode='torn';A.no=S.no;if(G)G.edge(S.edge);tex();act();wake();return}A.mode='tear';A.auto=.001;A.fy=0;A.kick=.6;wake();$('hint').textContent=''}
function tap(k){if(S.taps.length>=99||KAI.closed)return;S.taps.push(k);sendSoon();if(!still.matches&&G){A.pop=1.13;A.popT=performance.now()+50;const p=SP[(S.taps.length-1)%10];A.vx+=(p[0]/CW-.5)*5;A.vy+=1.6;spray(X(p[0]/CW),A.cy+(.5-p[1]/CH)*A.H+TV*A.H*.42,9,190,hex(DESIGNS[S.p.d].glow))}thock(k);tex();mine();hint();wake()}
