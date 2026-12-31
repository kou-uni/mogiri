// このページ自体が、1つの会。入口でちぎって入り、読みながらお礼を押し、最後に自分の券を作る
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const root=document.documentElement,still=matchMedia('(prefers-reduced-motion:reduce)');
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>1-(1-cl(x))**3,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const hex=h=>{h=h.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255)};
const J=t=>new Date(t+9*36e5),hm=t=>J(t).getUTCHours()+':'+String(J(t).getUTCMinutes()).padStart(2,'0'),md=t=>`${J(t).getUTCMonth()+1}月${J(t).getUTCDate()}日（${'日月火水木金土'[J(t).getUTCDay()]}）`;
root.classList.add('js');

// ── この会 ────────────────────────────
const NOW=Date.now(),D=DESIGNS[0],HERE={title:'はじめてのもぎり',by:'会場は、このページ',date:md(NOW)+hm(NOW),until:hm(NOW+3*36e5)};
const S={torn:false,taps:[],edge:edgeFrom(911)};
const fontsFor=(d,t)=>Promise.race([Promise.all([[d.font.replace('$','60px'),t+'未知やるまた感謝変革'],[`900 30px "Zen Kaku Gothic New"`,t+'入場まで0123456789:'],[`700 30px "Zen Kaku Gothic New"`,t+'さんの会場は、このページ月日（土）0123456789:これから']].map(a=>document.fonts.load(...a).catch(()=>0))),new Promise(r=>setTimeout(r,2500))]);
async function load(d,t=''){await fontsFor(d,t);d.im||=await svgImg(d.art);d.fo||=await svgImg('<rect width="600" height="920"/>'+d.foil)}

// ── 音（触れるまでは鳴らない。止めたら、この端末では次も止まったまま） ──
let AC=null,BUS=null,sound=true;try{sound=localStorage.getItem('mogiri-snd')!=='0'}catch{}
const heard=()=>sound&&AC?.state==='running',label=()=>{const on=heard();$('snd').setAttribute('aria-pressed',on);$('snd').textContent=on?'音を消す':'音を出す'};
async function rouse(){if(!sound)return;try{if(!AC){try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch{}AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-10;c.ratio.value=8;c.attack.value=.002;c.release.value=.12;BUS=AC.createGain();const v=AC.createGain();v.gain.value=.5;BUS.connect(c).connect(v).connect(AC.destination);AC.onstatechange=label}if(AC.state!=='running')await AC.resume()}catch{}}
for(const n of['pointerdown','pointerup','click','keydown'])addEventListener(n,e=>{if(!e.target.closest?.('#snd'))rouse()},{capture:true,passive:true});
const POOL={},lastV={};let deck=[],ripT=0,flip=0;
function play(n,i=0,v=1){if(!heard())return;const k=n+i;let b=POOL[k];if(!b){const a=OTO.get(n,i);b=POOL[k]=AC.createBuffer(1,a.length,OTO.R);b.getChannelData(0).set(a)}const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=OTO.LV[n]*v;s.connect(g).connect(BUS);s.start();return{s,g,t:AC.currentTime,end:AC.currentTime+b.duration}}
const vary=(n,v)=>{let i=Math.random()*3|0;if(i===lastV[n])i=(i+1)%3;lastV[n]=i;return play(n,i,v)};
const scratch=k=>{if(!heard())return;const t=AC.currentTime;deck=deck.filter(d=>d.end>t);if(deck.some(d=>t-d.t<.16)){vary('s'+k,.7);return}while(deck.length>1){const d=deck.shift();d.g.gain.setTargetAtTime(0,t,.012);d.s.stop(t+.08)}const d=vary('t'+k,deck.length?.8:1);if(d)deck.push(d)};
const rip=F=>{const t=performance.now();if(t-ripT<66)return;ripT=t;play('rip',Math.round(cl(F)*4)*2+(flip^=1),.65+.35*F)};
// 会場の見本は、読むじゃまをしないように音を出さない（pile.js が呼ぶ）
const land=()=>{},thock=()=>{};
$('snd').onclick=async()=>{sound=!heard();try{localStorage.setItem('mogiri-snd',sound?'1':'0')}catch{}if(sound){await rouse();play('t0')}label()};

// ── 入口の券 ───────────────────────────
const G=Stage($('cv')),A={w:0,h:0,W:1,H:1,mode:'load',F:0,to:0,dir:1,kick:0,t0:0,tx:0,ty:0,vx:0,vy:0,px:0,py:0,z:0,fy:0,raf:0,last:0,run:0,bits:[],hole:0,pop:1,popT:0,auto:0,rung:0,seen:true,I:null,T:null};
const flat=el('div');if(!G){flat.id='flat';$('cv').replaceWith(flat)}
function tex(){const o={...HERE,taps:S.taps,pop:A.pop},c=sheet(D,o);if(!G){const p=S.torn?A.T:A.I,k=S.torn?half(c,S.edge,'body',CW):c,w=A.W*p.s,h=w*k.height/k.width;k.style.cssText=`width:${w}px;height:${h}px;left:${A.w/2+p.x-w/2}px;top:${S.torn?A.h/2-p.y+p.s*TV*A.H/2-h/2:A.h/2-p.y-h/2}px;transform:rotate(${-p.z}rad)`;flat.replaceChildren(k);return}
 G.image(0,c);const f=mk(CW,CH),x=f.getContext('2d');x.fillRect(0,0,CW,CH);if(D.fo)x.drawImage(D.fo,0,0,CW,CH);const m=sheet(D,o,'ts'),y=m.getContext('2d');y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='source-in';y.fillRect(0,0,m.width,m.height);x.drawImage(m,0,0,CW,CH);G.image(1,f)}
// 広い画面では券を画面より大きく置いて下を切る。縦の画面では、文の上の空きにちょうど入れる
function size(){const b=$('stage').getBoundingClientRect(),w=b.width,h=b.height;if(!w)return;const wide=w/h>1.05&&(w>=900||h<500);A.w=w;A.h=h;const body=1-TV;
 if(wide){A.H=Math.min(h*1.12,w*.46*CH/CW);A.W=A.H*CW/CH;const z=-.1,hw=(A.W+A.H*.1)/2,x=w/2-hw-w*.025,s=Math.min(1.08,h*.84/(A.H*body));A.I={x,y:h/2-(h*.075+A.H/2),z,s:1};A.T={x,y:s*TV*A.H/2-h*.015,z:.05,s}}
 else{const top=Math.max(48,Math.min(56,h*.075)),free=h-top-$('s0').offsetHeight-Math.max(14,h*.024)-18;A.H=Math.max(150,Math.min(free,w*.8*CH/CW));A.W=A.H*CW/CH;A.I={x:0,y:h/2-(top+free/2),z:-.055,s:1};
  const f1=h-top-$('s1').offsetHeight-Math.max(14,h*.024)-14,s=Math.min(1.5,w*.86/A.W,f1/(A.H*body));A.T={x:0,y:h/2-(top+f1/2)+s*TV*A.H/2,z:.03,s}}
 if(G)G.resize(w,h);const g=$('grip').style,p=A.I;g.left=w/2+p.x-A.W/2-30+'px';g.width=A.W+60+'px';g.top=Math.max(0,h/2-p.y-A.H/2-10)+'px';g.height=TV*A.H+70+'px'}
const wake=()=>{A.run=performance.now()+9000;if(!A.raf&&G&&A.seen&&A.mode!=='load'){A.last=performance.now();A.raf=requestAnimationFrame(frame)}};
const X=u=>A.I.x+(u-.5)*A.W,Y0=()=>A.I.y+(.5-TV)*A.H;
function spray(x,y,n,p){const paper=[.99,.965,.92],glow=hex(D.glow);for(let i=0;i<n&&A.bits.length<420;i++){const a=Math.random()*6.283,s=p*(.3+Math.random()),sp=Math.random()<.62;A.bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s+p*.35,g:sp?160:620,l:0,L:.35+Math.random()*.6,s:sp?5+Math.random()*13:2.5+Math.random()*4,c:sp?glow:paper,sp})}}
const RGB=Object.fromEntries(['ink','pap','fa','fb','glow'].map(k=>[k,hex(D[k])]));
function say(){root.classList.toggle('torn',S.torn);$('s0').inert=S.torn;$('s1').inert=!S.torn}
function frame(now){A.raf=0;const dt=Math.min(.034,(now-A.last)/1000);A.last=now;const gl=RGB.glow,t=now/1000,quiet=still.matches;
 if(A.mode==='tear'){if(A.auto){A.auto+=dt;A.to=ss(0,.62,A.auto-.12)}
  const f0=A.F;A.F=Math.min(1,A.F+(A.to-A.F)*(1-Math.exp(-dt*30)));const n=Math.floor(A.F*30);
  if(n>A.hole){for(let i=A.hole;i<n;i++){const u=A.dir>0?(i+1)/30:1-(i+1)/30;spray(X(u),Y0(),3,120+150*A.F);rip(A.F)}A.hole=n;A.kick=Math.min(1,A.kick+.4);A.vy+=(Math.random()-.5)*.5;A.vx+=.35}
  const a=Math.floor(f0*(N-1)),b=Math.floor(A.F*(N-1));if(b>a||f0===0){for(let i=a;i<=b;i++){const j=A.dir>0?i:N-1-i,q=S.edge[A.dir>0?Math.max(0,j-1):Math.min(N-1,j+1)];S.edge[j]=cl(q*.72+A.fy*.34+(Math.random()-.5)*.62,-1,1)}G.edge(S.edge)}
  if(A.F>.965){A.F=1;A.mode='hold';A.t0=now;G.edge(S.edge)}}
 A.kick*=Math.exp(-dt*9);let b=(now-A.t0)/1000;
 if(A.mode==='hold'&&b>.067){A.mode='burst';A.t0=now;b=0;S.torn=true;for(let i=0;i<16;i++)spray(X(i/15),Y0(),7,430);play('boom');$('grip').style.pointerEvents='none'}
 const on=A.mode==='burst'||A.mode==='torn';if(A.mode==='torn')b=9;
 if(A.mode==='burst'){if(b>.62&&!A.rung){A.rung=1;play('chime')}if(b>.95&&A.rung<2){A.rung=2;play('ding');say();own()}if(b>1.7)A.mode='torn'}
 if(A.pop>1&&now>A.popT){A.pop=1;tex()}
 // 場面が変わるときだけ、置き場所と角度を変える。ちぎる間は、まっすぐ正面を向く
 const m=on?ease((b-.95)/.6):0,I=A.I,T=A.T,p=cl(scrollY/(A.h*.7)),face=A.mode==='tear'||A.mode==='hold'||grab||(on&&b<.95);
 A.z+=((face?0:on?T.z+p*.05:I.z)-A.z)*(1-Math.exp(-dt*(face?16:7)));
 const sway=quiet||A.mode==='tear'||A.mode==='hold'?0:1,gx=A.px*.45*sway+Math.sin(t*.9)*.13*sway,gy=A.py*.3*sway+Math.cos(t*.7)*.09*sway+(on?-p*.5*(quiet?0:1):0);
 A.vx+=((gx-A.tx)*90-A.vx*15)*dt;A.vy+=((gy-A.ty)*90-A.vy*15)*dt;A.tx+=A.vx*dt;A.ty+=A.vy*dt;
 const pull=A.mode==='tear'?A.F:0,pk=b<.05?1:Math.exp(-(b-.05)/.085),rk=on?Math.exp(-b/.3):0,lit=A.mode==='hold'?1.35:on?1.5*pk:pull*.85+A.kick*.35,ray=A.mode==='hold'?.8:on?.95*rk:pull**1.5*.55+A.kick*.1;
 const dip=on?(b<.05?b/.05:Math.max(0,1-(b-.05)/.13)):A.mode==='hold'?.4:0,flo=quiet||face?0:Math.sin(t*1.1)*4,sc=I.s+(T.s-I.s)*m;
 const P=[I.x+(T.x-I.x)*m,I.y+(T.y-I.y)*m-dip*10+flo],R=[A.ty*.55+pull*.05,A.tx*.75,A.z];
 const base={WH:[A.W,A.H],tl:[A.tx,A.ty],F:A.F,dir:A.dir,lit,holo:D.holo,ink:RGB.ink,pap:RGB.pap,fa:RGB.fa,fb:RGB.fb,glow:gl,tau:.61};
 const at=(u,v)=>{const x=(u-.5)*A.W*sc,y=(.5-v)*A.H*sc,c=Math.cos(A.z),s=Math.sin(A.z);return[P[0]+c*x-s*y,P[1]+s*x+c*y]};A.at=at;
 G.clear();if(ray>.004)G.rays({ce:[X(A.dir>0?A.F*.6:1-A.F*.6)*(on?0:1)+(on?I.x:0),Y0()],t,ray,glow:gl});
 const dev=on?(quiet?1.2:ss(.08,.72,b)*1.12):0;
 G.paper({...base,P,O:[0,0],R,sc,rad:A.W*.5,stub:0,dev:dev>=1.1?1.2:dev,op:1});
 if(lit>.01&&Math.abs(A.z)<.02)G.gap({P,WH:[A.W,A.H],F:A.F,dir:A.dir,lit,t,glow:gl});
 if(!on||b<.62){const k=on?b/.6:0,e=on?k*k*(1.6-.6*k):0;G.paper({...base,P:[P[0]+A.dir*e*A.W*.34,P[1]+e*(A.h*.62+TV*A.H)+(A.mode==='hold'?3:0)],O:[0,0],R,sc,rad:A.W*(.5+e*2.4),stub:1,dev:0,op:1-ss(.72,1,k),...(on?{O:[0,(.5-TV/2)*A.H],R:[R[0]-e*1.5,R[1]+A.dir*e*.9,R[2]-A.dir*e*.75],sc:1+.16*Math.sin(Math.min(1,k)*3.14)}:{})})}
 const dots=[];if(A.mode==='idle'&&!quiet){const c=(t%2.6)/1.5;if(c<1){const q=at(ss(0,1,c),TV);dots.push(...q,46*Math.sin(c*3.14),...gl,-1,...q,18*Math.sin(c*3.14),1,1,1,-1)}}
 A.bits=A.bits.filter(p=>(p.l+=dt)<p.L);for(const p of A.bits){p.vy-=p.g*dt;p.vx*=1-dt*1.6;p.vy*=1-dt*1.6;p.x+=p.vx*dt;p.y+=p.vy*dt;const f=1-p.l/p.L;dots.push(p.x,p.y,p.s*(p.sp?.5+f*.5:1),...p.c,p.sp?-f:Math.min(1,f*2))}
 G.dots(dots);if(A.seen&&!document.hidden&&(A.mode==='tear'||A.mode==='hold'||A.mode==='burst'||A.bits.length||now<A.run))A.raf=requestAnimationFrame(frame)}

let grab=null;const u01=e=>{const b=$('stage').getBoundingClientRect();return[(e.clientX-b.left-b.width/2-A.I.x)/A.W+.5,(e.clientY-b.top-b.height/2+A.I.y)/A.H+.5]};
const HINT=$('hint').textContent;
$('grip').onpointerdown=e=>{if(S.torn||!G||A.auto||A.mode==='hold'||A.mode==='load')return;$('grip').setPointerCapture(e.pointerId);const[u,v]=u01(e);if(A.F===0)A.dir=u<.5?1:-1;if(still.matches){auto();return}grab={s:Math.min(cl(A.dir>0?u:1-u),.6),v,F:A.F};A.kick=.55;wake();$('hint').textContent='そのまま、向こう側まで'};
$('grip').onpointermove=e=>{if(!grab||S.torn)return;const[u,v]=u01(e),s=A.dir>0?u:1-u;A.fy=cl((v-TV)*A.H/42,-1,1);const side=(s-grab.s)*(1-grab.F)/(1-grab.s),up=(grab.v-v)*2.6;if(Math.max(side,up)>.012){A.mode='tear';A.to=Math.max(A.to,cl(grab.F+Math.max(side,up)));$('grip').style.cursor='grabbing'}wake()};
$('grip').onpointerup=$('grip').onpointercancel=()=>{if(!grab)return;grab=null;$('grip').style.cursor='';if(!S.torn){if(A.to>.82)A.to=1;$('hint').textContent=A.to>.01?'続きから、ちぎれます':HINT}wake()};
$('stage').onpointermove=e=>{if(e.pointerType!=='mouse')return;A.px=cl(e.clientX/A.w*2-1,-1,1);A.py=cl(e.clientY/A.h*2-1,-1,1);wake()};
function auto(){if(S.torn||A.auto||A.mode==='load'||grab)return;if(!G||still.matches){S.torn=true;A.F=1;A.mode='torn';A.z=A.T.z;A.tx=A.ty=0;if(G)G.edge(S.edge);tex();say();own();wake();return}A.mode='tear';A.auto=.001;A.fy=0;A.kick=.6;wake()}
$('tear').onclick=()=>{auto();setTimeout(()=>{if(S.torn&&document.activeElement===document.body)$('k3').focus({preventScroll:true})},2600)};
$('again').onclick=()=>{S.torn=false;S.taps=[];S.edge=edgeFrom(Date.now()&65535);Object.assign(A,{mode:'idle',F:0,to:0,kick:0,hole:0,auto:0,rung:0,bits:[]});$('grip').style.pointerEvents='';$('hint').textContent=HINT;scrollTo({top:0,behavior:still.matches?'instant':'smooth'});if(G)G.edge(S.edge);tex();say();mine();wake();skip=performance.now()+900};
// ちぎらずに読み進めた人も、入場できる
let skip=0;addEventListener('scroll',()=>{if(!S.torn&&scrollY>A.h*.22&&performance.now()>skip)auto();if(scrollY<A.h*1.8)wake()},{passive:true});

const mine=()=>{$('mine').textContent=S.taps.length?`${S.taps.length}回押しました。数えるのは1人です`:'押すと、あなたの半券に残ります'};
function tap(k){S.taps.push(k);if(G&&!still.matches){A.pop=1.13;A.popT=performance.now()+50;const p=SP[(S.taps.length-1)%10];A.vx+=(p[0]/CW-.5)*5;A.vy+=1.6;if(A.at)spray(...A.at(p[0]/CW,p[1]/CH),9,190)}scratch(k);tex();mine();own();wake()}
const BR=[['知らない','世界','だった'],['やって','みたい'],['また','聞きたい'],['ありがとう'],['変革だ！']];
function keys(){$('keys').replaceChildren(...KIND.map((_,k)=>{const b=el('button'),c=mk(168,168),x=c.getContext('2d');b.type='button';b.id='k'+k;seal(x,D,k,84,84,0,1.12,1);const t=el('span');BR[k].forEach((w,i)=>{if(i)t.append(el('wbr'));t.append(w)});b.append(c,t);b.onclick=()=>tap(k);return b}))}

// ── 会場：見本の23人と、あなた ─────────────────────
const P=Pile($('pile'),{pad:()=>{const s=$('hall').getBoundingClientRect(),a=document.querySelector('#hall h2').getBoundingClientRect(),z=document.querySelector('.foot').getBoundingClientRect(),w=s.width>=900;return[a.bottom-s.top-(w?a.height*.3:-14),s.bottom-z.top-(w?z.height*.3:-14)]}});
const hall={d:0,title:HERE.title,host:'もぎり',at:NOW},rnd=seeded(23),pickK=()=>[3,0,2,3,1,4,0,3,2,1][rnd()*10|0],CROWD=Array.from({length:23},(_,i)=>({no:i+1,e:edgeFrom(40+i*17),t:[]}));
const put=(no,e,t)=>P.put({k:hall,id:'lp',no,l:lineOf(e,t)});let started=false,mineIn=false,timers=[];
function tally(){const L=P.list,r=num(L.map(p=>p.l));$('n').textContent=r.n}
P.onChange=tally;
const mineLine=()=>{if(started&&S.torn&&(mineIn||still.matches||performance.now()>started+1200)){mineIn=true;put(24,S.edge,S.taps);$('who').textContent='見本の23人と、あなたです';tally()}};
function begin(){if(started)return;started=performance.now();const quick=still.matches;$('who').textContent='見本の23人です';$('n').textContent=0;CROWD.forEach((c,i)=>{const go=()=>{put(c.no,c.e,c.t);tally()};c.t=[...Array(rnd()*3|0)].map(pickK);quick?go():timers.push(setTimeout(go,120+i*150))});
 timers.push(setTimeout(mineLine,quick?0:1900));if(quick)return;let left=26;const more=()=>{if(!left)return;if(!document.hidden&&A.hall){left--;const c=CROWD[rnd()*23|0];c.t.push(pickK());put(c.no,c.e,c.t);tally()}timers.push(setTimeout(more,650+rnd()*900))};timers.push(setTimeout(more,4200))}
new IntersectionObserver(([e])=>{A.hall=e.isIntersecting;if(e.isIntersecting&&A.mode!=='load'){if(!S.torn)auto();begin()}},{threshold:.3}).observe($('hall'));
new IntersectionObserver(([e])=>{A.seen=e.isIntersecting;if(A.seen)wake()}).observe($('enter'));

// ── つながり ───────────────────────────
const LINE=[[5,'Discordの歩き方','ミナ','10月4日（日）20:00',[3,0,4],5],[3,'週末の植物観察','ソウ','11月7日（土）10:00',[0,1,1,2],21],[2,'はじめての電子工作','カイ','11月28日（土）14:00',[1,4,3],33]];
const slots=document.querySelectorAll('#line li div');let ownT=0;
function own(){mineLine();clearTimeout(ownT);ownT=setTimeout(()=>{slots[3].replaceChildren(half(sheet(D,{...HERE,taps:S.taps}),S.edge,'body',760));$('own').textContent=S.taps.length?`いまのあなたの半券。お礼を${S.taps.length}回`:'いま、あなたが持っている半券'},120)}
async function line(){for(const[i,[d,title,host,date,taps,e]]of LINE.entries()){await load(DESIGNS[d],title+host+date);slots[i].replaceChildren(half(sheet(DESIGNS[d],{title,host,date,taps}),edgeFrom(e),'body',[520,600,700][i]))}}

// ── あなたの会 ──────────────────────────
let Y={d:4,t:''};const TITLES=['夜の読書会','はじめてのAI家計簿','電子工作の夜','週末の植物観察','海の話をしよう','Discordの歩き方'];
let faceN=0;async function face(move){const n=++faceN,d=DESIGNS[Y.d],title=Y.t.trim()||TITLES[Y.d];$('yours').style.setProperty('--bg',d.stage);$('yours').style.setProperty('--fg',d.on);$('title').placeholder=TITLES[Y.d];[...$('tabs').children].forEach((b,i)=>{b.setAttribute('aria-checked',i===Y.d);b.tabIndex=i===Y.d?0:-1});
 await load(d,title);if(n!==faceN)return;const c=sheet(d,{title,host:'あなた',date:'日どりはこれから'});if(move)c.className='in';$('ticket').replaceChildren(c);$('ticket').setAttribute('aria-label',`${d.name}の絵柄の券。題名は「${title}」`)}
DESIGNS.forEach((d,i)=>{const b=el('button','',d.name);b.type='button';b.id='d'+i;b.setAttribute('role','radio');b.onclick=()=>{if(Y.d!==i){Y.d=i;face(true)}};$('tabs').append(b)});
$('tabs').onkeydown=e=>{const k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(k){e.preventDefault();Y.d=(Y.d+k+6)%6;face(true);$('d'+Y.d).focus({preventScroll:true})}};
let typeT=0;$('title').oninput=e=>{Y.t=e.target.value;clearTimeout(typeT);typeT=setTimeout(face,90)};

// ── 場面の境目 ──────────────────────────
['host','next','yours'].forEach((id,j)=>{const e=edgeFrom(7+j*31),r=seeded(3+j),w=1200,p=[];for(let i=0;i<=240;i++)p.push(`${i*5} ${(15+eAt(e,i/240)*11+(r()-.5)*2.6).toFixed(1)}`);const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','edge');s.setAttribute('viewBox',`0 0 ${w} 30`);s.setAttribute('preserveAspectRatio','none');s.setAttribute('aria-hidden','true');s.innerHTML=`<path d="M-20 40V15L${p.join('L')}L1220 15V40z"/>`;$(id).prepend(s)});

// ── はじめる ───────────────────────────
let rs=0;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{const w=A.w,h=A.h;size();if(w!==A.w||h!==A.h){if(!G)tex();wake()}if($('pile').clientWidth)P.size()},80)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
$('cv')?.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(A.raf);A.raf=0;A.mode='load'});$('cv')?.addEventListener('webglcontextrestored',()=>location.reload());
(async()=>{say();label();const hot=window.claude?.hot;hot?.snapshot?.(()=>Y);const back=d=>{if(d&&typeof d.t==='string'&&DESIGNS[d.d]){Y={d:d.d,t:d.t};$('title').value=d.t}};hot?.ready?hot.ready(back):back(hot?.data);
 await Promise.all([load(D,HERE.title+HERE.by),document.fonts.load('400 40px "Dela Gothic One"','オンラインの会に、半券を。お礼は、聞きながら押す。').catch(()=>0)]);
 keys();size();A.z=A.I.z;A.mode='idle';if(G)G.edge(S.edge);tex();root.classList.add('ready');wake();own();line();face();
 OTO.names.forEach(([n,i],j)=>setTimeout(()=>OTO.get(n,i),1200+j*50))})();
