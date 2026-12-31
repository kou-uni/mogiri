// ── 入口：大きな券を、もぎる ─────────────────────
// もぎるたびに、次の絵柄の券が出てくる。場面の色も、券の色に変わる
const NOW=Date.now(),TURN=[0,4,1,3,2,5];
const HERE={by:'会場は、このページ',date:md(NOW)+hm(NOW),until:hm(NOW+3*36e5)},nth=n=>n<2?'はじめてのもぎり':n+'回目のもぎり';
const S={n:1,torn:false,taps:[],edge:edgeFrom(911)};
let D,RGB;
function wear(){D=DESIGNS[TURN[(S.n-1)%TURN.length]];HERE.title=nth(S.n);RGB=Object.fromEntries(['ink','pap','fa','fb','glow'].map(k=>[k,hex(D[k])]));
 for(const e of[$('enter'),!HALL.t&&$('hall')])if(e){e.style.setProperty('--bg',D.stage);e.style.setProperty('--fg',D.on)}// 黄色の場面では、ロゴの半券を赤に替える（地の色に溶けないように）
 const gold=D.stage==='#ffc21a';$('mark').style.setProperty('--stub',gold?'#ff4a2b':'#ffc21a');$('mark').style.setProperty('--stub-i',gold?'#fffdf6':'#10133a');document.querySelector('meta[name=theme-color]').content=D.stage}

const G=Stage($('cv')),A={w:0,h:0,W:1,H:1,mode:'load',F:0,to:0,dir:1,kick:0,t0:0,tx:0,ty:0,vx:0,vy:0,px:0,py:0,z:0,fy:0,raf:0,last:0,run:0,bits:[],hole:0,pop:1,popT:0,auto:0,zoom:0,out:0,in:0,rung:0,seen:true,how:'',I:null,T:null,C:null,at0:{x:0,y:0,s:1}};
const flat=el('div');if(!G){flat.id='flat';$('cv').replaceWith(flat)}
function tex(){const o={...HERE,taps:S.taps,pop:A.pop},c=sheet(D,o);if(!G){const p=S.torn?A.T:A.I,k=S.torn?half(c,S.edge,'body',CW):c,w=A.W*p.s,h=w*k.height/k.width;k.style.cssText=`width:${w}px;height:${h}px;left:${A.w/2+p.x-w/2}px;top:${S.torn?A.h/2-p.y+p.s*TV*A.H/2-h/2:A.h/2-p.y-h/2}px;transform:rotate(${-p.z}rad)`;flat.replaceChildren(k);return}
 G.image(0,c);const f=mk(CW,CH),x=f.getContext('2d');x.fillRect(0,0,CW,CH);if(D.fo)x.drawImage(D.fo,0,0,CW,CH);const m=sheet(D,o,'ts'),y=m.getContext('2d');y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='source-in';y.fillRect(0,0,m.width,m.height);x.drawImage(m,0,0,CW,CH);G.image(1,f)}
// 券の大きさは「ミシン目が、画面のどこを、どれだけの幅で横切るか」で決める。下は画面の外へはみ出してよい
// I＝もぎる前　C＝ボタンでもぎるときの大写し　T＝手元に残ったあと。cy(線の高さ, 倍率) は、券の中心の置き場
function size(){const b=$('stage').getBoundingClientRect(),w=b.width,h=b.height;if(!w)return;const wide=w/h>1.05&&(w>=900||h<500),cy=(line,s=1)=>h/2-line-(.5-TV)*A.H*s;A.w=w;A.h=h;let line,top;
 if(wide){A.H=Math.min(h*1.56,w*.59*CH/CW);A.W=A.H*CW/CH;const z=-.04;line=Math.max(TV*A.H+A.W*.02+10,h*.43);A.I={x:w/2-A.W/2-w*.012-line*.04,y:cy(line),z,s:1};
  top=Math.max(62,h*.135);const s=Math.min(1.1,(h-top-h*.05)/(A.H*(1-TV)),w*.46/A.W);A.T={x:w*.235,y:cy(top,s),z:.03,s};const c=Math.max(1.02,Math.min(w*.92/A.W,h*.52/(TV*A.H)));A.C={x:0,y:cy(h*.53,c),z:0,s:c}}
 else{const y0=$('lead').getBoundingClientRect().bottom-b.top+(h>600?18:12);A.H=Math.max(w*.6,Math.min(w*.94,(h*.68-y0)/TV*CW/CH))*CH/CW;A.W=A.H*CW/CH;line=y0+A.W*.015+TV*A.H;A.I={x:0,y:cy(line),z:-.03,s:1};
  const a=$('again').offsetHeight,low=$('s1').offsetTop-12;top=$('mark').getBoundingClientRect().bottom-b.top+a+18;const s=Math.min(1.2,w*.92/A.W,(low-top)/(A.H*(1-TV)));top+=Math.max(0,(low-top-A.H*(1-TV)*s)/2);A.T={x:0,y:cy(top,s),z:.025,s};A.C={x:0,y:cy(h*.47,1.1),z:0,s:1.1}}
 A.at0={...A.I};if(G)G.resize(w,h);const g=$('grip').style;g.left=w/2+A.I.x-A.W/2-30+'px';g.width=A.W+60+'px';g.top=Math.max(0,line-TV*A.H-10)+'px';g.height=Math.min(TV*A.H,line)+90+'px';
 $('hint').style.cssText=`left:${w/2+A.I.x}px;top:${line+(wide?26:18)}px;rotate:${-A.I.z}rad`;$('again').style.left=w/2+A.T.x+'px';$('again').style.top=top-16+'px'}
const wake=()=>{A.run=performance.now()+9000;if(!A.raf&&G&&A.seen&&A.mode!=='load'){A.last=performance.now();A.raf=requestAnimationFrame(frame)}};
const X=u=>A.at0.x+(u-.5)*A.W*A.at0.s,Y0=()=>A.at0.y+(.5-TV)*A.H*A.at0.s;
function spray(x,y,n,p){const paper=[.99,.965,.92],glow=RGB.glow;for(let i=0;i<n&&A.bits.length<420;i++){const a=Math.random()*6.283,s=p*(.3+Math.random()),sp=Math.random()<.62;A.bits.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s+p*.35,g:sp?160:620,l:0,L:.35+Math.random()*.6,s:sp?5+Math.random()*13:2.5+Math.random()*4,c:sp?glow:paper,sp})}}
function say(){root.classList.toggle('torn',S.torn);root.classList.remove('tearing','leaving');$('s0').inert=S.torn;$('s1').inert=$('again').inert=!S.torn}
const begun=how=>{if(!A.how){A.how=how;signal('mogiri_start',{how,n:S.n})}},done=()=>{S.torn=true;signal('mogiri_done',{how:A.how,n:S.n})};
function frame(now){A.raf=0;const dt=Math.min(.034,(now-A.last)/1000);A.last=now;const gl=RGB.glow,t=now/1000,quiet=still.matches;
 if(A.mode==='tear'){if(A.auto){A.auto+=dt;A.to=ss(0,.66,A.auto-.3)}
  const f0=A.F;A.F=Math.min(1,A.F+(A.to-A.F)*(1-Math.exp(-dt*30)));const n=Math.floor(A.F*30);if(A.F>.04)root.classList.add('tearing');
  if(n>A.hole){for(let i=A.hole;i<n;i++){const u=A.dir>0?(i+1)/30:1-(i+1)/30;spray(X(u),Y0(),3,130+190*A.F);rip(A.F)}A.hole=n;A.kick=Math.min(1,A.kick+.4);A.vy+=(Math.random()-.5)*.5;A.vx+=.35}
  const a=Math.floor(f0*(N-1)),b=Math.floor(A.F*(N-1));if(b>a||f0===0){for(let i=a;i<=b;i++){const j=A.dir>0?i:N-1-i,q=S.edge[A.dir>0?Math.max(0,j-1):Math.min(N-1,j+1)];S.edge[j]=cl(q*.72+A.fy*.34+(Math.random()-.5)*.62,-1,1)}G.edge(S.edge)}
  if(A.F>.965){A.F=1;A.mode='hold';A.t0=now;G.edge(S.edge)}}
 A.kick*=Math.exp(-dt*9);let b=(now-A.t0)/1000;
 if(A.mode==='hold'&&b>.067){A.mode='burst';A.t0=now;b=0;done();for(let i=0;i<16;i++)spray(X(i/15),Y0(),7,520);play('boom');voice('fresh')}
 const on=A.mode==='burst'||A.mode==='torn';if(A.mode==='torn')b=9;
 if(A.mode==='burst'){if(b>.62&&!A.rung){A.rung=1;play('chime')}if(b>.95&&A.rung<2){A.rung=2;play('ding');say();own();next()}if(b>1.7)A.mode='torn'}
 if(A.pop>1&&now>A.popT){A.pop=1;tex()}
 // もう一度：いまの半券が左へしまわれ、次の券が右から来る
 let ox=0,oy=0,oz=0;if(A.out){const k=(now-A.out)/190;if(k>=1){swap();now=performance.now();A.last=now}else ox=-k*k*A.w*1.15}
 if(A.in){const k=(now-A.in)/480,q=(1-cl(k))**3;if(k>=1)A.in=0;ox=q*A.w*.95;oy=-q*A.h*.22;oz=-q*.45}
 const live=S.torn||A.mode==='burst',I=A.I,T=A.T,C=A.C;
 // ボタンでもぎるときは、もぎる前に券が大写しになる。指のときは、指の下から動かさない
 if(!live){A.zoom+=((A.auto?1:0)-A.zoom)*(1-Math.exp(-dt*10));const k=A.zoom;A.at0={x:I.x+(C.x-I.x)*k,y:I.y+(C.y-I.y)*k,s:I.s+(C.s-I.s)*k}}
 const c0=A.at0,m=live&&on?ease((b-.95)/.6):0,p=cl(scrollY/(A.h*.7)),face=A.mode==='tear'||A.mode==='hold'||grab||(on&&b<.95);
 A.z+=((face?0:live&&on?T.z+p*.05:I.z)-A.z)*(1-Math.exp(-dt*(face?16:7)));
 const sway=quiet||A.mode==='tear'||A.mode==='hold'?0:1,gx=A.px*.4*sway+Math.sin(t*.9)*.12*sway,gy=A.py*.26*sway+Math.cos(t*.7)*.08*sway+(on?-p*.5*(quiet?0:1):0);
 A.vx+=((gx-A.tx)*90-A.vx*15)*dt;A.vy+=((gy-A.ty)*90-A.vy*15)*dt;A.tx+=A.vx*dt;A.ty+=A.vy*dt;
 const pull=A.mode==='tear'?A.F:0,pk=b<.05?1:Math.exp(-(b-.05)/.085),rk=on?Math.exp(-b/.3):0,lit=A.mode==='hold'?1.35:on?1.5*pk:pull*.85+A.kick*.35,ray=A.mode==='hold'?.8:on?.95*rk:pull**1.5*.55+A.kick*.1;
 const dip=on?(b<.05?b/.05:Math.max(0,1-(b-.05)/.13)):A.mode==='hold'?.4:0,flo=quiet||face?0:Math.sin(t*1.1)*4,sc=(c0.s+(T.s-c0.s)*m)*(1+(on?.035*pk:pull*.012));
 const P=[c0.x+(T.x-c0.x)*m+ox,c0.y+(T.y-c0.y)*m-dip*12+flo+oy],R=[A.ty*.55+pull*.05,A.tx*.75,A.z+oz];
 const base={WH:[A.W,A.H],tl:[A.tx,A.ty],F:A.F,dir:A.dir,lit,holo:D.holo,ink:RGB.ink,pap:RGB.pap,fa:RGB.fa,fb:RGB.fb,glow:gl,tau:.61};
 const at=(u,v)=>{const x=(u-.5)*A.W*sc,y=(.5-v)*A.H*sc,c=Math.cos(R[2]),s=Math.sin(R[2]);return[P[0]+c*x-s*y,P[1]+s*x+c*y]};A.at=at;
 G.clear();if(ray>.004)G.rays({ce:[X(A.dir>0?A.F*.6:1-A.F*.6)*(on?0:1)+(on?c0.x:0),Y0()],t,ray,glow:gl});
 const dev=on?(quiet?1.2:ss(.08,.72,b)*1.12):0;
 G.paper({...base,P,O:[0,0],R,sc,rad:A.W*.5,stub:0,dev:dev>=1.1?1.2:dev,op:1});
 if(lit>.01&&Math.abs(R[2])<.02)G.gap({P,WH:[A.W*sc,A.H*sc],F:A.F,dir:A.dir,lit,t,glow:gl});
 if(!on||b<.62){const k=on?b/.6:0,e=on?k*k*(1.6-.6*k):0;G.paper({...base,P:[P[0]+A.dir*e*A.W*.34,P[1]+e*(A.h*.62+TV*A.H)+(A.mode==='hold'?3:0)],O:[0,0],R,sc,rad:A.W*(.5+e*2.4),stub:1,dev:0,op:1-ss(.72,1,k),...(on?{O:[0,(.5-TV/2)*A.H],R:[R[0]-e*1.5,R[1]+A.dir*e*.9,R[2]-A.dir*e*.75],sc:sc*(1+.3*Math.sin(Math.min(1,k)*3.14))}:{})})}
 const dots=[];if(A.mode==='idle'&&!quiet&&!A.in){const c=(t%2.6)/1.5;if(c<1){const q=at(ss(0,1,c),TV);dots.push(...q,58*Math.sin(c*3.14),...gl,-1,...q,22*Math.sin(c*3.14),1,1,1,-1)}}
 A.bits=A.bits.filter(p=>(p.l+=dt)<p.L);for(const p of A.bits){p.vy-=p.g*dt;p.vx*=1-dt*1.6;p.vy*=1-dt*1.6;p.x+=p.vx*dt;p.y+=p.vy*dt;const f=1-p.l/p.L;dots.push(p.x,p.y,p.s*(p.sp?.5+f*.5:1),...p.c,p.sp?-f:Math.min(1,f*2))}
 G.dots(dots);if(A.seen&&!document.hidden&&(A.mode==='tear'||A.mode==='hold'||A.mode==='burst'||A.out||A.in||A.bits.length||now<A.run))A.raf=requestAnimationFrame(frame)}

// 指：ミシン目のどこからでも、横になぞる。半分を過ぎて離すか、勢いよく払えば、最後までもぎれる
let grab=null;const u01=e=>{const b=$('stage').getBoundingClientRect(),c=A.at0;return[(e.clientX-b.left-b.width/2-c.x)/(A.W*c.s)+.5,(e.clientY-b.top-b.height/2+c.y)/(A.H*c.s)+.5]};
const HINT=$('hint').textContent;
$('grip').onpointerdown=e=>{if(S.torn||!G||A.auto||A.mode==='hold'||A.mode==='load')return;A.in=0;$('grip').setPointerCapture(e.pointerId);const[u,v]=u01(e);if(A.F===0)A.dir=u<.5?1:-1;if(still.matches){auto('finger');return}grab={s:Math.min(cl(A.dir>0?u:1-u),.6),v,F:A.F,p:0,t:e.timeStamp,q:0};A.kick=.55;wake();$('hint').textContent='そのまま、向こう側まで'};
$('grip').onpointermove=e=>{if(!grab||S.torn)return;const[u,v]=u01(e),s=A.dir>0?u:1-u;A.fy=cl((v-TV)*A.H/42,-1,1);const side=(s-grab.s)*(1-grab.F)/(1-grab.s),up=(grab.v-v)*2.6,far=Math.max(side,up),d=e.timeStamp-grab.t;if(d>4){grab.q+=((far-grab.p)/d*1000-grab.q)*.5;grab.p=far;grab.t=e.timeStamp}
 if(far>.012){A.mode='tear';begun('finger');A.to=Math.max(A.to,cl(grab.F+far));$('grip').style.cursor='grabbing'}wake()};
$('grip').onpointerup=$('grip').onpointercancel=()=>{if(!grab)return;const g=grab;grab=null;$('grip').style.cursor='';if(!S.torn){if(A.to>.55||(A.to>.12&&A.to+g.q*.22>.62))A.to=1;else root.classList.remove('tearing');$('hint').textContent=A.to>.01?'続きから、もぎれます':HINT}wake()};
$('stage').onpointermove=e=>{if(e.pointerType!=='mouse')return;A.px=cl(e.clientX/A.w*2-1,-1,1);A.py=cl(e.clientY/A.h*2-1,-1,1);wake()};
function auto(how='button'){if(S.torn||A.auto||A.mode==='load'||grab)return;begun(how);if(!G||still.matches){A.F=1;A.mode='torn';A.z=A.T.z;A.tx=A.ty=0;done();if(G)G.edge(S.edge);tex();say();own();next();wake();return}root.classList.add('tearing');A.mode='tear';A.auto=.001;A.in=0;A.fy=0;A.kick=.6;wake()}
$('tear').onclick=()=>{auto();setTimeout(()=>{if(S.torn&&document.activeElement===document.body)$('again').focus({preventScroll:true})},2700)};
// 次の絵柄は、もぎった直後に用意しておく。押したらすぐに出てくる
let ready=null;const next=()=>{const d=DESIGNS[TURN[S.n%TURN.length]];ready=load(d,nth(S.n+1)+HERE.by).then(()=>new Promise(r=>setTimeout(()=>{KIND.forEach((_,k)=>plateOf(d,k,1));r()},60)))};
function swap(){A.out=0;S.n++;S.torn=false;S.taps=[];S.edge=edgeFrom(Date.now()&65535);Object.assign(A,{mode:'idle',F:0,to:0,kick:0,hole:0,auto:0,zoom:0,rung:0,how:'',bits:[],at0:{...A.I}});wear();$('hint').textContent=HINT;if(G)G.edge(S.edge);tex();keys();say();mine();A.z=A.I.z;if(G&&!still.matches)A.in=performance.now()}
$('again').onclick=async()=>{if(!S.torn||A.out||A.mode==='burst'&&A.rung<2)return;signal('mogiri_again',{n:S.n+1});skip=performance.now()+1200;if(scrollY>A.h*.2)scrollTo({top:0,behavior:still.matches?'instant':'smooth'});await ready;if(!S.torn||A.out)return;skip=performance.now()+900;if(!G||still.matches){swap();wake();return}A.mode='torn';A.out=performance.now();root.classList.add('leaving');wake()};
// もぎらずに読み進めた人も、入場できる
let skip=0;addEventListener('scroll',()=>{if(!S.torn&&scrollY>A.h*.22&&performance.now()>skip)auto('scroll');if(scrollY<A.h*1.8)wake()},{passive:true});

const mine=()=>{$('mine').textContent=S.taps.length?`${S.taps.length}回押しました。数えるのは1人です`:'押すと、あなたの半券に残ります'};
const STAMP=['michi','yaru','mata','kansha','henkaku'];
function tap(k){S.taps.push(k);signal('stamp_'+STAMP[k]);if(G&&!still.matches){A.pop=1.13;A.popT=performance.now()+50;const p=SP[(S.taps.length-1)%10];A.vx+=(p[0]/CW-.5)*5;A.vy+=1.6;if(A.at)spray(...A.at(p[0]/CW,p[1]/CH),9,190)}scratch(k);tex();mine();own();wake()}
const BR=[['知らない','世界','だった'],['やって','みたい'],['また','聞きたい'],['ありがとう'],['変革だ！']];
function keys(){$('keys').replaceChildren(...KIND.map((_,k)=>{const b=el('button'),c=mk(168,168),x=c.getContext('2d');b.type='button';b.id='k'+k;seal(x,D,k,84,84,0,1.12,1);const t=el('span');BR[k].forEach((w,i)=>{if(i)t.append(el('wbr'));t.append(w)});b.append(c,t);b.onclick=()=>tap(k);return b}))}
new IntersectionObserver(([e])=>{A.seen=e.isIntersecting;if(A.seen)wake()}).observe($('enter'));
$('cv')?.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(A.raf);A.raf=0;A.mode='load'});$('cv')?.addEventListener('webglcontextrestored',()=>location.reload());
