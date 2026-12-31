// ── 半券の山 ───────────────────────────
// 1人分の記録は74文字（37バイト）：ちぎり跡 64点×4ビット ＋ 5種のスタンプの回数 各1バイト（4種だったころの72文字も、そのまま読める）。
// 絵は、この記録と「会の番号・何人目か」だけから決まる。だから、どこで描いても同じ山になる
const HX='0123456789abcdef',h2=n=>HX[n>>4]+HX[n&15];
const enc=e=>e.map(v=>HX[Math.round((cl(v,-1,1)+1)*7.5)]).join(''),dec=l=>[...l.slice(0,64)].map(h=>Math.round((parseInt(h,16)/7.5-1)*100)/100);
const lineOf=(edge,taps)=>enc(edge)+KIND.map((_,k)=>h2(taps.filter(t=>t===k).length)).join('');
const cnts=l=>KIND.map((_,k)=>parseInt(l.substr(64+k*2,2),16)||0),bump=(l,k)=>l.slice(0,64+k*2)+h2(Math.min(99,cnts(l)[k]+1))+l.slice(66+k*2);
// 数字は、絵とは別に数える。n＝人　all＝種類ごとの回数　ppl＝種類ごとの人数　sum＝回数の合計
const num=st=>{const r={n:st.length,all:KIND.map(()=>0),ppl:KIND.map(()=>0),sum:0};for(const l of st)cnts(l).forEach((c,k)=>{r.all[k]+=c;r.sum+=c;if(c)r.ppl[k]++});return r};
const rows=r=>KIND.map(([t],k)=>[t,r.ppl[k],r.all[k]]).filter(x=>x[2]);

const hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0};
const spot=(id,no,i)=>{const r=seeded(hash(id+':'+no)),a=r()*6.2832,q=Math.sqrt(r())*Math.min(1,.34+Math.sqrt(i)/8);return{x:Math.cos(a)*q,y:Math.sin(a)*q,r:(r()-.5)*1.15}};
const CAP=4,sealAt=(no,k,i)=>{const r=seeded(no*977+k*61+i*7+1);return i?{k,v:no+k+i,x:60+r()*480,y:58+r()*145,r:(r()-.5)*1.2,s:.78+r()*.24}:{k,v:no+k,x:74+k*96+(r()-.5)*26,y:(k%2?150:112)+(r()-.5)*26,r:(r()-.5)*.8,s:1.04}};
const sealsOf=(l,no)=>{const c=cnts(l),o=[];for(let i=CAP-1;i>=0;i--)for(let k=0;k<KIND.length;k++)if(c[k]>i)o.push(sealAt(no,k,i));return o};
// 少ないうちは、全員のスタンプが見えるように広げて並べる。14枚を超えるとだんだん重なり、34枚からは山になる
const mixOf=n=>{const u=cl((n-14)/20,0,1);return u*u*(3-2*u)};
const LAP=.9,rowsOf=(n,W,H,asp)=>{let b=null;for(let r=1;r<=n;r++){const c=Math.ceil(n/r),w=Math.min(W*.98/(1.03+LAP*(c-1)),H/(asp*(1.14+LAP*(r-1))),Math.sqrt(W*H/asp)*(asp<1?.38:.5));if(!b||w>b.w*1.001)b={r,c,w}}return b};
// n枚のときの1枚の幅。増えるほど小さくなり、机からあふれない
const wideOf=(n,W,H,asp)=>{const m=mixOf(n),a=pileW(n,W,H,asp);return n<1||m===1?a:a*m+rowsOf(n,W,H,asp).w*(1-m)};
const pileW=(n,W,H,asp)=>{const b=Math.min(64,2**Math.ceil(Math.log2(Math.max(8,n))));return Math.min(Math.sqrt(W*H/asp)*(asp<1?.38:.5),Math.sqrt(2.4*W*H/(b*asp)))};

const bases=new Map();
const baseOf=(k,on)=>{const key=[k.d,k.title,k.host,k.at,on].join('|');if(!bases.has(key)){if(bases.size>24)bases.clear();bases.set(key,sheet(DESIGNS[k.d],{title:k.title,host:k.host,date:md(k.at)+hm(k.at)},on))}return bases.get(key)};
// 山の1枚 p＝{k:会, id, no, l:記録, i:何枚目に積むか, body:手元の半分なら{edge,taps,no}}
function spriteOf(p,w){let c;if(p.taba)return tabaOf(p,w);if(p.body){c=half(sheet(DESIGNS[p.k.d],{title:p.k.title,host:p.k.host,date:md(p.k.at)+hm(p.k.at),taps:p.body.taps,no:p.body.no}),p.body.edge,'body',Math.round(w))}
 else{c=half(baseOf(p.k,'pt'),dec(p.l),'stub',Math.round(w));const x=c.getContext('2d'),s=w/CW,d=DESIGNS[p.k.d];x.setTransform(s,0,0,s,0,0);x.globalCompositeOperation='source-atop';for(const q of sealsOf(p.l,p.no))seal(x,d,q.k,q.x,q.y,q.r,q.s,q.v)}
 return shade(c,w)}
const shade=(c,w)=>{const g=Math.ceil(w*.05),r=mk(c.width+2*g,c.height+2*g),x=r.getContext('2d');x.shadowColor='#0008';x.shadowBlur=g*.85;x.shadowOffsetY=g*.3;x.drawImage(c,g,g);r.g=g;r.w=c.width;r.h=c.height;return r};
// 40枚を超えると見た目は変わらない。だから描くのは40枚まで。41枚目からは、40枚前の半券とまったく同じ場所にのせ、下に隠れたほうは描かない
const SEEN=40,slot=p=>p.i%SEEN,shown=L=>{const a=L.filter(p=>!p.taba);return a.length>SEEN?[...a.slice(-SEEN),...L.filter(p=>p.taba)]:L};
const aspOf=L=>L[0]?.body?(CH-TY+AMP+4)/CW:(TY+AMP+4)/CW;
// のべが100を超えるとき：古いものから100枚ずつ、帯を巻いた1束にする。ばらを40枚は残すので、束になった瞬間に山が小さくならない
const TABA=100,tabaN=n=>Math.max(0,Math.floor((n-SEEN)/TABA));
function bundle(L){const m=tabaN(L.length);if(!m)return L;const show=Math.min(m,12),loose=L.slice(m*TABA).map((p,i)=>({...p,i}));for(let j=0;j<show;j++){const o=(m-show+j)*TABA;loose.push({taba:TABA,j,m:show,k:L[o].k,parts:[0,20,40,60,80,99].map(q=>L[o+q])})}return loose}
const plain=new Map(),plainOf=(k,w)=>{const key=k.d+'|'+Math.round(w);if(!plain.has(key)){if(plain.size>24)plain.clear();plain.set(key,shade(half(sheet(DESIGNS[k.d],{title:'',host:'',date:''},'pt'),Array.from({length:64},(_,i)=>Math.sin(i*1.7)*.5),'stub',Math.round(w)),w))}return plain.get(key)};
function tabaOf(p,w){const th=w*.02,N=p.parts.length,first=half(baseOf(p.parts[0].k,'pt'),dec(p.parts[0].l),'stub',Math.round(w)),c=mk(Math.round(w+th*N),Math.round(first.height+th*N)),x=c.getContext('2d');
 p.parts.forEach((q,i)=>{const s=i<N-1?plainOf(q.k,w):spriteOf({k:q.k,no:q.no,l:q.l},w),o=(N-1-i)*th;x.save();x.translate(o+w/2,o+s.h/2);x.rotate(i<N-1?((i*37)%7-3)*.006:0);x.drawImage(s,-s.w/2-s.g,-s.h/2-s.g);x.restore()});
 const bw=w*.27,bx=(w-bw)/2,bh=first.height*.93;x.fillStyle='#d9d5cb';x.beginPath();x.moveTo(bx,bh);x.lineTo(bx+th*N,bh+th*N);x.lineTo(bx+bw+th*N,bh+th*N);x.lineTo(bx+bw,bh);x.fill();x.fillStyle='#fffdf6';x.fillRect(bx,0,bw,bh);x.fillStyle='#1c1a17';x.textAlign='center';x.textBaseline='middle';x.font=`900 ${w*.115}px ${UI}`;x.fillText(TABA,w/2,bh*.44);x.font=`900 ${w*.05}px ${UI}`;x.fillText('枚',w/2,bh*.68);return shade(c,w)}
const place=(p,W,H,w,asp,N)=>{if(p.taba){const row=p.m>5?Math.ceil(p.m/2):p.m,up=p.j>=row?1:0,n=up?p.m-row:row,i=p.j-up*row,q=p.q||=spot('taba',p.j,99),b=w*1.14,z=Math.min(1,W*.97/(b*(1+(row-1)*.86))),step=row>1?Math.min(b*z*1.04,(W*.97-b*z)/(row-1)):0;return{x:W/2+(i+.5-n/2)*step,y:H-w*asp*z*(.72+up*.8)+q.y*w*z*.05,r:q.r*(row>3?.06:.16),z}}const q=p.q||=spot(p.k.show||p.id,slot(p),slot(p)),c=Math.cos(q.r),n=Math.abs(Math.sin(q.r));const X=W/2+q.x*Math.max(W-w*(c+asp*n)*.95,W*.08)/2,Y=H/2+q.y*Math.max(H-w*(asp*c+n),H*.06)/2,m=mixOf(N);if(m===1)return{x:X,y:Y,r:q.r};
 // 広げて並べる：真ん中の段ほど多くして、少しずつずらし、少しだけ傾ける
 const g=rowsOf(N,W,H,asp),h=w*asp,i=slot(p),low=Math.floor(N/g.r),rest=N-low*g.r,mid=(g.r-rest)>>1;let row=0,j=i,k=low;for(;row<g.r-1;row++){k=low+(row>=mid&&row<mid+rest?1:0);if(j<k)break;j-=k}k=low+(row>=mid&&row<mid+rest?1:0);
 const sx=g.c>1?Math.min(w*.98,(W*.98-w*1.03)/(g.c-1)):0,sy=g.r>1?Math.min(h*.98,(H-h*1.14)/(g.r-1)):0,off=rest||g.r<2?0:(row%2-.5)*Math.min(w*.1,Math.max(0,W-w-sx*(g.c-1))*.5);
 const x=W/2+(j-(k-1)/2)*sx+off+q.x*w*.03,y=H/2+(row-(g.r-1)/2)*sy+q.y*h*.05;return{x:x+(X-x)*m,y:y+(Y-y)*m,r:q.r*(.2+.8*m)}};
const stamp1=(x,sp,X,Y,r,w,s=1)=>{x.save();x.translate(X,Y);x.rotate(r);const f=w/sp.w*s;x.scale(f,f);x.drawImage(sp,-sp.w/2-sp.g,-sp.h/2-sp.g);x.restore()};
// 止まった山を、x の (X,Y,W,H) に描く（共有する絵・詳細・リンクの絵）
function heap(x,L,X,Y,W,H){L=shown(L);const asp=aspOf(L),w=wideOf(L.length,W,H,asp);x.save();x.translate(X,Y);for(const p of L){const s=place(p,W,H,w,asp,L.length);stamp1(x,spriteOf(p,w),s.x,s.y,s.r,w*(s.z||1))}x.restore()}
const pack=(k,id,st,from=0)=>st.map((l,j)=>({k,id,no:j+1,l,i:from+j}));

// 動く山。落ちてくる・めくれて押される・もどる
// pad：山を置く範囲の、上と下の余白。描くのは画面全体なので、落ちてくる半券が途中で切れない
function Pile(cv,{onHit,pad}={}){const x=cv.getContext('2d'),bake=mk(1,1),bx=bake.getContext('2d');let W=1,H=1,PT=0,R=1,/* 全員分 */P=new Map(),/* いま見えている分 */L=[],asp=.462,w=1,goal=1,act=[],wait=[],flash=[],bits=[],raf=0,last=0,dirty=true,fallAt=0,thud=0,tick0=0;
 const quick=()=>still.matches||document.hidden||!cv.isConnected||!W;
 const aim=p=>place(p,W,H,goal,asp,L.length),at=p=>p.at||=aim(p);let still1=true;
 const sp=p=>p.sp&&p.sp.w<goal*R*1.9?p.sp:(p.sp=spriteOf(p,goal*R));
 const rebake=()=>{bx.setTransform(1,0,0,1,0,0);bx.clearRect(0,0,bake.width,bake.height);bx.setTransform(R,0,0,R,0,PT*R);for(const p of L)if(!p.a){const s=at(p);stamp1(bx,sp(p),s.x,s.y,s.r,w*(s.z||1))}dirty=false};
 const paint=()=>{if(dirty)rebake();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);x.drawImage(bake,0,0)};
 const top=p=>{const i=L.indexOf(p);if(i>=0)L.splice(i,1);L.push(p)},key=p=>p.taba?'taba'+p.j:p.id+':'+p.no;
 // 同じ場所では、いちばん上の1枚だけを残す
 const tidy=()=>{const on=new Set(),o=[];for(let i=L.length-1;i>=0;i--){const p=L[i];if(!p.a&&!p.taba){if(on.has(slot(p))){p.sp=null;continue}on.add(slot(p))}o.push(p)}if(o.length!==L.length){L=o.reverse();dirty=true}};
 const calm=()=>{for(const p of L)if(p.a){p.l=p.goal||p.l;p.sp=null;p.a=null}for(const[p,l]of wait){p.l=l;p.sp=null}act=[];wait=[];flash=[];bits=[];tidy();w=goal;for(const p of L)p.at=aim(p);still1=true;dirty=true;cancelAnimationFrame(raf);raf=0;paint();api.onChange?.()};
 const wake=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(tick)}};
 const spark=(X,Y,n,v,rgb)=>{for(let i=0;i<n&&bits.length<260;i++){const a=Math.random()*6.28,s=v*(.3+Math.random());bits.push({x:X,y:Y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:0,L:.3+Math.random()*.4,s:1.5+Math.random()*3.5,rgb})}};
 const begin=(p,o)=>{p.a={v:0,todo:[],next:0,hold:0,drop:0,...o};act.push(p);top(p);dirty=true};
 function feed(){while(wait.length&&(act.length<14||wait.length>60)){const[p,l]=wait.shift();if(act.length>=14&&!p.a){p.l=p.goal=l;p.sp=null;dirty=true}else press(p,l)}}
 function press(p,l){const a=cnts(p.goal||p.l),b=cnts(l),add=[];for(let i=0;i<99;i++)for(let k=0;k<KIND.length;k++)if(a[k]+i<b[k])add.push(k);p.goal=l;if(!add.length)return;if(!p.a)begin(p,{});p.a.up=true;p.a.todo.push(...add)}
 function tick(now){raf=0;if(document.hidden||!cv.isConnected)return calm();const dt=Math.min(.04,(now-last)/1000),t=now/1000;last=now;feed();
  if(Math.abs(w-goal)>.5){w+=(goal-w)*(1-Math.exp(-dt*9));dirty=true}else if(w!==goal){w=goal;dirty=true}
  // 新しい1枚が来ると、ほかの半券がすっと場所を空ける
  still1=true;{const f=1-Math.exp(-dt*9);for(const p of L){const g=aim(p),q=at(p),X=g.x-q.x,Y=g.y-q.y,A=g.r-q.r;if(!X&&!Y&&!A)continue;if(Math.abs(X)+Math.abs(Y)<.5)p.at=g;else{p.at={...g,x:q.x+X*f,y:q.y+Y*f,r:q.r+A*f};still1=false}dirty=true}}
  const done=[],draw=[];
  for(const p of act){const a=p.a,s=at(p);let X=s.x,Y=s.y,r=s.r,sc=1,al=1;
   if(a.drop){const u=(now-a.drop)/360;if(u<0)continue;if(u<1){const f=u*u;sc=2.1-1.1*f;Y-=(1-f)*H*.55;r+=(1-f)*(r>0?-1.1:1.1);al=Math.min(1,u*4)}else{a.drop=0;flash.push({x:X,y:Y,r:w*.75,t:now,rgb:DESIGNS[p.k.d].glow});spark(X,Y,12,w*1.5,DESIGNS[p.k.d].glow);if(now-thud>45){thud=now;land()}api.onChange?.()}}
   if(!a.drop){const want=a.up?1:0;a.v+=(want-a.v)*(1-Math.exp(-dt*(a.up?17:11)));const v=a.v,big=Math.max(1.3,Math.min(2.6,Math.min(W*.3,300)/w));sc=1+(big-1)*v;r*=1-.72*v;X+=(W/2-X)*.16*v;const hh=w*asp*big*.62;Y=Y+(cl(Y,hh,Math.max(hh,H-hh))-Y)*v;
    if(a.todo.length&&v>.86){if(!a.next)a.next=now;const gap=a.todo.length>6?60:105,u=(now-a.next)/gap;if(u>=1){const k=a.todo.shift(),c=cnts(p.l)[k],q=sealAt(p.no,k,Math.min(c,CAP-1));p.l=bump(p.l,k);p.sp=null;const f=w*sc/CW,dx=(q.x-CW/2)*f,dy=(q.y-(TY+AMP+4)/2)*f,gx=X+dx*Math.cos(r)-dy*Math.sin(r),gy=Y+dx*Math.sin(r)+dy*Math.cos(r);flash.push({x:gx,y:gy,r:w*sc*.34,t:now,rgb:DESIGNS[p.k.d].glow});spark(gx,gy,9,w*1.3,DESIGNS[p.k.d].glow);if(now-tick0>38){tick0=now;thock(k)}a.next=now;a.hold=now+620;a.kick=now;api.onChange?.(k)}else a.fly={k:a.todo[0],u,c:cnts(p.l)[a.todo[0]]}}else a.fly=null;
    if(!a.todo.length){a.fly=null;a.next=0;if(a.up&&now>a.hold)a.up=false;if(!a.up&&a.v<.012)done.push(p)}
    if(a.kick&&now-a.kick<40)sc*=.965}
   draw.push([p,X,Y,r,sc,al])}
  for(const p of done){p.a=null;p.goal=null;act.splice(act.indexOf(p),1);if(!dirty){const s=at(p);stamp1(bx,sp(p),s.x,s.y,s.r,w)}}
  if(done.length)tidy();paint();x.setTransform(R,0,0,R,0,PT*R);
  for(const[p,X,Y,r,sc,al]of draw.sort((a,b)=>(a[0].a?.v||0)-(b[0].a?.v||0))){x.globalAlpha=al;stamp1(x,sp(p),X,Y,r,w,sc);x.globalAlpha=1;const f=p.a?.fly;if(f){const q=sealAt(p.no,f.k,Math.min(f.c,CAP-1)),z=w*sc/CW;x.save();x.translate(X,Y);x.rotate(r);x.scale(z,z);x.globalAlpha=Math.min(1,f.u*2.5);seal(x,DESIGNS[p.k.d],q.k,q.x-CW/2,q.y-(TY+AMP+4)/2,q.r,q.s*(2.5-1.5*f.u*f.u),q.v);x.restore()}}
  // 光は一瞬で最大、ゆっくり消える
  x.globalCompositeOperation='lighter';flash=flash.filter(f=>now-f.t<320);for(const f of flash){const b=(now-f.t)/1000,a=b<.05?1:Math.exp(-(b-.05)/.085),g=x.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r);g.addColorStop(0,f.rgb+'ee');g.addColorStop(.35,f.rgb+'66');g.addColorStop(1,f.rgb+'00');x.globalAlpha=a;x.fillStyle=g;x.fillRect(f.x-f.r,f.y-f.r,2*f.r,2*f.r)}
  bits=bits.filter(b=>(b.l+=dt)<b.L);for(const b of bits){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=1-3*dt;b.vy*=1-3*dt;x.globalAlpha=1-b.l/b.L;x.fillStyle=b.rgb;x.beginPath();x.arc(b.x,b.y,b.s,0,7);x.fill()}
  x.globalAlpha=1;x.globalCompositeOperation='source-over';
  if(act.length||wait.length||flash.length||bits.length||w!==goal||!still1)raf=requestAnimationFrame(tick);else api.size()}
 const api={
  size(){const b=cv.getBoundingClientRect();if(!b.width||!b.height)return;const r=Math.min(devicePixelRatio||1,2,2400/b.width),[t,u]=pad?pad():[0,0],h=Math.max(80,b.height-t-u),ch=Math.round(b.height*r);if(b.width===W&&h===H&&t===PT&&r===R&&cv.height===ch)return;W=b.width;H=h;PT=t;R=r;cv.width=bake.width=Math.round(W*R);cv.height=bake.height=ch;goal=wideOf(L.length,W,H,asp);calm()},
  set(list){P=new Map(list.map(p=>[key(p),p]));L=shown(list).slice();asp=aspOf(L);act=[];wait=[];W=H=1;api.size()},
  // 新しい半券、または、スタンプが増えた半券
  put(q){if(W===1)api.size();let p=P.get(key(q));if(!p){p={...q,i:P.size};P.set(key(p),p);if(quick()){L.push(p);tidy();goal=wideOf(L.length,W,H,asp);calm();return}const full=p.l;p.l=full.slice(0,64)+'00'.repeat(KIND.length);L.push(p);goal=wideOf(L.length,W,H,asp);/* 大勢が一度に来たら、間をつめて降らせる */fallAt=Math.max(performance.now(),fallAt+Math.max(8,70-act.filter(y=>y.a?.drop).length));begin(p,{drop:fallAt});if(full!==p.l)press(p,full);wake();return}
   if(quick()){p.l=q.l;p.sp=null;p.goal=null;top(p);calm();return}const o=wait.find(y=>y[0]===p);if(p.a||act.length<14){if(o)wait.splice(wait.indexOf(o),1);press(p,q.l)}else{o?o[1]=q.l:wait.push([p,q.l])}wake()},
  hit(X,Y){Y-=PT;for(let i=L.length-1;i>=0;i--){const p=L[i],s=at(p),dx=X-s.x,dy=Y-s.y,c=Math.cos(-s.r),n=Math.sin(-s.r);if(Math.abs(dx*c-dy*n)<w/2&&Math.abs(dx*n+dy*c)<w*asp/2)return p}return null},
  get n(){return P.size},get drawn(){return L.length},get busy(){return!!raf},get lag(){return wait.length>0},get list(){return[...P.values()]}};
 cv.pile=api; // 試験から、描いた枚数を確かめる
 if(onHit){cv.onclick=e=>{const b=cv.getBoundingClientRect(),p=api.hit(e.clientX-b.left,e.clientY-b.top);if(p)onHit(p)};cv.style.cursor='pointer'}
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&raf)calm()});
 return api}
