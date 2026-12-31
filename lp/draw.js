// 券を1枚の画像に組み立てる（絵の部品 → 文字 → スタンプ）
const K=1.5,CW=600,CH=920,TY=260,AMP=13;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const svgImg=s=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1380" viewBox="0 0 600 920">${s}</svg>`)});
const KIND=[['知らない世界だった','未知'],['やってみたい','やる'],['また聞きたい','また'],['ありがとう','感謝'],['変革だ！','変革']];
const seg=typeof Intl!=='undefined'&&Intl.Segmenter?new Intl.Segmenter('ja',{granularity:'word'}):null;
const words=t=>(seg?[...seg.segment(t)].map(x=>x.segment):[...t]).reduce((a,w)=>{if(a.length&&([...w].length===1||/^[ぁ-んー]{2}$/.test(w)))a[a.length-1]+=w;else a.push(w);return a},[]);
// いちばん大きな字で入る割り方を選ぶ。語の途中では切らない
function fit(x,font,t,w,h){const W=words(t);let best=null;for(let n=1;n<=Math.min(3,W.length);n++)for(let s=88;s>=26;s-=2){if(best&&s<=best.s*1.08)break;x.font=font.replace('$',s+'px');if(n*s*1.16>h)continue;
  const m=W.map(q=>x.measureText(q).width),all=m.reduce((a,b)=>a+b,0),lim=Math.min(w,all/n*1.25+s*.5);const L=[''];let l=0;W.forEach((q,i)=>{if(l&&l+m[i]>lim&&L.length<n){L.push('');l=0}L[L.length-1]+=q;l+=m[i]});
  if(L.every(q=>x.measureText(q).width<=w)&&(L.length===1||x.measureText(L[L.length-1]).width>s*2.4)){best={s,L};break}}
 if(!best){let s=26;x.font=font.replace('$',s+'px');while(x.measureText(t).width>w&&s>12)x.font=font.replace('$',--s+'px');best={s,L:[t]}}return best}
function rr(x,a,b,w,h,q){x.beginPath();x.moveTo(a+q,b);x.arcTo(a+w,b,a+w,b+h,q);x.arcTo(a+w,b+h,a,b+h,q);x.arcTo(a,b+h,a,b,q);x.arcTo(a,b,a+w,b,q);x.closePath()}
const UI='"Zen Kaku Gothic New","Hiragino Sans",sans-serif';
// ── スタンプ：木版の小さな絵 ──────────────
// 未知＝夜にひらく窓　やる＝火の中の芽　また＝寄せてくる月の波　感謝＝花　変革＝羽化した蝶
// 朱（mark）と、券ごとの2色目（SUMI）で刷り、紙色（seal）を下に敷く。かすれは seeded だけで決めるので、どこで描いても同じになる
const SUMI={'夜行':'#27348a','色面':'#1c4aa6','波紋':'#8f6dff','温室':'#1b5c44','青海波':'#1c2f5c','号外':'#17101a'};
const mixc=(a,b,t)=>{const h=s=>{s=s.slice(1);if(s.length===3)s=[...s].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(s.substr(i,2),16))},p=h(a),q=h(b);return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const PS=2,PR=80,PW=PR*2*PS,TRY=3;
// なめらかな雑音（0〜1）
const haze=seed=>{const r=seeded(seed),g=Array.from({length:4096},r),at=(i,j)=>g[(i*57+j*131+4096*64)%4096],s=t=>t*t*(3-2*t);return(a,b=0)=>{const i=Math.floor(a),j=Math.floor(b),u=s(a-i),v=s(b-j);return(at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v}};
// かすれ：木目の筋、刷りむら、細かな抜け。不透明なところほど、インクが抜ける
const grains=[];const grainOf=v=>{if(grains[v])return grains[v];const c=mk(PW,PW),x=c.getContext('2d'),m=x.createImageData(PW,PW),n=haze(v*7919+11),a=(v-1)*.16;
 for(let j=0;j<PW;j++)for(let i=0;i<PW;i++){const p=(i*Math.cos(a)+j*Math.sin(a))/PS+400,q=(j*Math.cos(a)-i*Math.sin(a))/PS+400,wet=n(p/26,q/26),wood=n(p/34,q/1.7+n(p/30,q/22)*5),pit=n(p/1.15+90,q/1.15);
  const h=Math.max(0,pit*.55+wood*.45-(.56+wet*.24))*7;m.data[(j*PW+i)*4+3]=255*Math.min(.92,h)}
 x.putImageData(m,0,0);return grains[v]=c};
const leaf=(x,x0,y0,x1,y1,b)=>{const mx=(x0+x1)/2,my=(y0+y1)/2,nx=-(y1-y0)*b,ny=(x1-x0)*b;x.beginPath();x.moveTo(x0,y0);x.quadraticCurveTo(mx+nx,my+ny,x1,y1);x.quadraticCurveTo(mx-nx,my-ny,x0,y0);x.closePath()};
const cut=(x,w,p)=>{x.lineWidth=w;x.beginPath();p.forEach((q,i)=>i?q.length>2?x.quadraticCurveTo(...q):x.lineTo(...q):x.moveTo(...q));x.stroke()};
const ART=[
 // 未知：窓のむこうの夜。細い道が、のぼりかけの月まで続く
 (x,A,B,W)=>{const g=x.createLinearGradient(0,-62,0,30);g.addColorStop(0,B);g.addColorStop(1,mixc(B,W,.3));const arch=q=>{x.beginPath();x.arc(0,-18,46-q,Math.PI,0);x.lineTo(46-q,60-q);x.lineTo(-46+q,60-q);x.closePath()};
  x.fillStyle=B;arch(0);x.fill();x.strokeStyle=W;x.lineWidth=2.4;arch(5.5);x.stroke();x.save();arch(9);x.clip();x.fillStyle=g;x.fillRect(-60,-70,120,140);
  x.fillStyle=W;[[-20,-42,2.4],[4,-50,1.7],[22,-38,2.9],[-29,-22,1.6],[-6,-31,1.5],[29,-20,1.7],[-15,-14,1.2],[13,-24,1.3]].forEach(s=>{x.beginPath();x.arc(...s,0,7);x.fill()});cut(x,2,[[-8,-44],[-24,-32]].reverse());
  x.fillStyle=A;x.beginPath();x.arc(5,10,15,0,7);x.fill();
  x.fillStyle=B;x.beginPath();x.moveTo(-60,14);x.quadraticCurveTo(-28,2,-4,13);x.quadraticCurveTo(24,24,60,8);x.lineTo(60,70);x.lineTo(-60,70);x.closePath();x.fill();
  x.fillStyle=W;x.beginPath();x.moveTo(1,16);x.bezierCurveTo(18,24,-22,30,-16,38);x.bezierCurveTo(-11,45,6,46,4,62);x.lineTo(-24,62);x.bezierCurveTo(-24,48,-32,46,-28,36);x.bezierCurveTo(-24,27,6,24,1,16);x.fill();
  x.strokeStyle=mixc(B,W,.55);[[[-37,24],[-28,19,-20,21]],[[12,31],[22,27,38,26]],[[14,40],[26,36,38,36]]].forEach(p=>cut(x,1.6,p));x.restore()},
 // やる：火のかたちの中で、芽が立つ
 (x,A,B,W)=>{const g=x.createLinearGradient(0,-60,0,62);g.addColorStop(0,mixc(A,W,.34));g.addColorStop(.5,A);g.addColorStop(1,A);x.fillStyle=g;x.beginPath();x.moveTo(15,-68);x.bezierCurveTo(7,-49,19,-39,32,-27);x.bezierCurveTo(36,-32,38,-38,37,-46);x.bezierCurveTo(52,-26,55,0,50,20);x.bezierCurveTo(44,46,25,62,0,62);x.bezierCurveTo(-29,62,-52,43,-49,12);x.bezierCurveTo(-47,-8,-34,-17,-34,-38);x.bezierCurveTo(-24,-32,-18,-24,-16,-13);x.bezierCurveTo(-1,-24,-5,-50,15,-68);x.closePath();x.fill();
  x.strokeStyle=W;x.lineCap='round';[[[5,-41],[8,-30,20,-23]],[[43,-20],[46,-4,43,12]],[[-39,2],[-44,14,-40,28]],[[-29,-23],[-28,-16,-33,-7]],[[39,25],[34,38,25,46]],[[-34,38],[-29,46,-22,50]]].forEach(p=>cut(x,2.3,p));
  x.fillStyle=W;leaf(x,0,17,-31,-1,.36);x.fill();leaf(x,0,11,29,-17,.38);x.fill();cut(x,4.6,[[0,48],[-3,30,0,10]]);x.strokeStyle=A;cut(x,1.6,[[-3,15],[-14,9,-25,2]]);cut(x,1.6,[[3,8],[13,1,23,-11]]);
  x.strokeStyle=W;cut(x,3,[[-19,49],[0,42,19,49]])},
 // また：月が沈み、波がまた寄せる
 (x,A,B,W)=>{const g=x.createLinearGradient(0,-60,0,8);g.addColorStop(0,A);g.addColorStop(1,mixc(A,W,.38));x.fillStyle=g;x.beginPath();x.arc(0,-9,49,Math.PI*.94,Math.PI*.06);x.closePath();x.save();x.fill();x.clip();
  x.fillStyle=W;leaf(x,-60,-25,12,-27,.05);x.fill();leaf(x,-12,-12,58,-14,.05);x.fill();x.restore();
  const band=(y,w,h,s,c)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<=40;i++){const u=i/40,t=Math.sin(u*Math.PI);x[i?'lineTo':'moveTo'](-w+2*w*u+s,y-h*t**.5*.5+Math.sin(u*15+y)*1.9)}for(let i=40;i>=0;i--){const u=i/40,t=Math.sin(u*Math.PI);x.lineTo(-w+2*w*u+s,y+h*t**.5*.5+Math.sin(u*15+y+.7)*1.9)}x.closePath();x.fill()};
  band(4,68,11,0,B);band(17.5,57,10,6,B);band(17.5,19,5,-2,A);band(31,55,10,-6,B);band(31,14,4.6,6,A);band(44,38,9,7,B);band(56,22,7,-5,B)},
 // 感謝：ひらいた花と、こぼれた一枚
 (x,A,B,W)=>{const petal=()=>{x.beginPath();x.moveTo(0,-6);x.bezierCurveTo(-25,-19,-30,-47,-13,-59);x.quadraticCurveTo(-5,-63,0,-54);x.quadraticCurveTo(5,-63,13,-59);x.bezierCurveTo(30,-47,25,-19,0,-6);x.closePath()};
  x.fillStyle=W;x.beginPath();x.arc(0,0,34,0,7);x.fill();
  for(let i=0;i<5;i++){x.save();x.rotate(i*Math.PI*.4);const g=x.createRadialGradient(0,0,8,0,0,60);g.addColorStop(0,mixc(A,W,.62));g.addColorStop(.48,A);g.addColorStop(1,A);x.fillStyle=g;petal();x.fill();x.strokeStyle=W;x.lineWidth=2.2;x.stroke();x.lineCap='round';cut(x,1.5,[[-9,-32],[-12,-41,-10,-50]]);cut(x,1.5,[[9,-32],[12,-41,10,-50]]);cut(x,1.5,[[0,-36],[0,-46]]);x.restore()}
  x.lineCap='round';for(let i=0;i<15;i++){const a=i*Math.PI*2/15+.1,l=i%2?24:18;x.strokeStyle=W;cut(x,1.9,[[Math.cos(a)*5,Math.sin(a)*5],[Math.cos(a)*l,Math.sin(a)*l]]);x.fillStyle=B;x.beginPath();x.arc(Math.cos(a)*(l+1.5),Math.sin(a)*(l+1.5),2.5,0,7);x.fill()}
  x.fillStyle=B;x.beginPath();x.arc(0,0,5,0,7);x.fill();
  x.save();x.translate(51,50);x.rotate(2.2);x.scale(.36,.36);x.translate(0,34);x.fillStyle=A;petal();x.fill();x.restore()},
 // 変革：羽化した蝶。左の朱が、右へいくほど2色目に変わる
 (x,A,B,W)=>{x.save();x.translate(1,2);x.rotate(.16);x.scale(.88,.88);x.lineCap='round';
  const up=()=>{x.beginPath();x.moveTo(3,-6);x.bezierCurveTo(10,-34,36,-62,60,-55);x.bezierCurveTo(74,-50,66,-20,54,-5);x.bezierCurveTo(44,7,20,8,3,3);x.closePath()},lo=()=>{x.beginPath();x.moveTo(3,4);x.bezierCurveTo(20,8,44,10,49,24);x.bezierCurveTo(53,38,42,47,35,45);x.quadraticCurveTo(37,56,28,63);x.quadraticCurveTo(24,52,20,46);x.bezierCurveTo(10,38,4,20,3,4);x.closePath()};
  for(const m of[-1,1]){x.save();x.scale(m,1);const g=x.createLinearGradient(m<0?64:-10,0,m<0?-6:64,0);g.addColorStop(0,m<0?A:mixc(A,B,.45));g.addColorStop(m<0?.62:.4,m<0?A:B);g.addColorStop(1,m<0?mixc(A,B,.35):B);x.fillStyle=g;up();x.fill();lo();x.fill();
   x.strokeStyle=W;x.lineWidth=2.6;cut(x,2.6,[[4,3],[24,9,50,6]]);
   [[[9,-8],[22,-30,46,-46]],[[11,-5],[30,-20,57,-33]],[[12,-2],[32,-8,55,-17]]].forEach(p=>cut(x,2,p));[[[9,12],[24,18,40,26]],[[9,17],[18,28,30,40]]].forEach(p=>cut(x,1.8,p));
   x.fillStyle=W;[[56,-46,3],[60,-36,2.3],[58,-25,2.1],[43,33,2.6],[36,39,1.9]].forEach(s=>{x.beginPath();x.arc(...s,0,7);x.fill()});
   x.strokeStyle=B;cut(x,2.4,[[1,-14],[5,-34,19,-43]]);x.fillStyle=B;x.beginPath();x.arc(19.5,-43.5,2.8,0,7);x.fill();x.restore()}
  x.strokeStyle=W;x.fillStyle=W;x.beginPath();x.ellipse(0,5,6.6,25,0,0,7);x.fill();x.fillStyle=B;x.beginPath();x.ellipse(0,7,4.2,21,0,0,7);x.fill();x.beginPath();x.arc(0,-15,5,0,7);x.fill();x.restore()}];
// 名の小さな落款。左に置く：あとから押した印が右に重なっても、名は隠れない
const RAKU=[[-41,40],[-46,42],[-49,-38],[-47,43],[-44,40]];
const plates=new Map();
function plateOf(d,k,v){const f=(d.name==='号外'?`900 $ ${UI}`:d.font).replace('$','23px'),ok=!document.fonts||document.fonts.check(f,KIND[k][1]),key=d.name+k+v+ok;if(plates.has(key))return plates.get(key);
 const A=d.mark,B=SUMI[d.name]||d.ink,W=d.seal,lay=()=>{const c=mk(PW,PW),x=c.getContext('2d');return[c,x]},wide=x=>{x.setTransform(PS,0,0,PS,PW/2,PW/2)};
 let[a,x]=lay();wide(x);ART[k](x,A,B,W);const[l,lx]=lay();wide(lx);
 {const[cx,cy]=RAKU[k];lx.save();lx.translate(cx,cy);lx.rotate(.05);lx.fillStyle=W;rr(lx,-17,-29,34,58,5);lx.fill();lx.fillStyle=k%2?B:A;rr(lx,-14,-26,28,52,3.5);lx.fill();lx.fillStyle=W;lx.font=f;lx.textAlign='center';lx.textBaseline='middle';[...KIND[k][1]].forEach((g,i)=>lx.fillText(g,0,-11.5+i*24));lx.restore()}
 // 手で彫った線のゆらぎ：細い帯に分けて、少しずつずらす
 const n=haze(k*31+v*7+5);for(const dir of[0,1]){const[b,y]=lay();for(let i=0;i<PW;i+=2){const o=(n(i/PS/7,dir*9+.5)-.5)*1.9*PS;dir?y.drawImage(a,i,0,2,PW,i,o,2,PW):y.drawImage(a,0,i,PW,2,o,i,PW,2)}a=b;x=y}
 const[s,m]=lay();m.drawImage(a,0,0);m.drawImage(l,0,0);
 // 下に敷く紙色：絵の形を、少し太らせて
 const[u,z]=lay();for(let i=0;i<20;i++){const t=i*Math.PI/10;z.drawImage(s,Math.cos(t)*4.2*PS,Math.sin(t)*4.2*PS)}z.globalCompositeOperation='source-in';z.fillStyle=W;z.fillRect(0,0,PW,PW);
 x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='destination-out';x.drawImage(grainOf(v),0,0);lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation='destination-out';lx.globalAlpha=.45;lx.drawImage(grainOf(v),0,0);
 const[o,q]=lay();q.drawImage(u,1.6*(v-1)*PS*.6,1.3*PS*.6);q.drawImage(a,0,0);q.globalCompositeOperation='source-over';q.drawImage(l,0,0);plates.set(key,o);return o}
function seal(x,d,k,px,py,rot,sc=1,v=0){x.save();x.translate(px,py);x.rotate(rot);x.scale(sc,sc);x.imageSmoothingQuality='high';x.drawImage(plateOf(d,k,v%TRY),-PR,-PR,PR*2,PR*2);x.restore()}
const SP=[[118,356],[262,330],[404,372],[212,470],[356,498],[96,520],[486,470],[150,592],[300,588],[452,590]];
// on：描く部品。p＝地と絵　t＝文字　s＝スタンプ
function sheet(d,o,on='pts'){const c=mk(CW*K,CH*K),x=c.getContext('2d');x.scale(K,K);x.save();rr(x,0,0,CW,CH,26);x.clip();
 if(on.includes('p')){if(d.im)x.drawImage(d.im,0,0,CW,CH);else{x.fillStyle=d.pap;x.fillRect(0,0,CW,CH)}}
 if(d.glyph&&on.includes('p')){x.fillStyle=d.glyph;x.font=d.font.replace('$','560px');x.textAlign='center';x.textBaseline='middle';x.fillText([...(o.title||'会')][0],300,330)}
 if(on.includes('t')){const T=o.title||'（題名）',H=o.by||(o.host||'だれか')+' さんの会',W=o.date||'';x.textBaseline='alphabetic';
  // もぎる側
  const lab=(t,px,py,al,s)=>{x.font=`900 ${s}px ${UI}`;x.textAlign=al;const w=x.measureText(t).width+28,l=al==='left'?px:px-w;x.fillStyle=d.seal;rr(x,l,py-s-6,w,s+18,6);x.fill();x.fillStyle=d.mark;x.textAlign='left';x.fillText(t,l+14,py)};
  lab('入場',34,72,'left',34);if(o.until)lab(o.until+' まで',566,68,'right',24);
  if(d.vertical){let s=64,cols;const len=[...T].length;for(;s>26;s-=2){const per=Math.floor(500/(s*1.06));cols=Math.ceil(len/per);if(cols*s*1.15<=126)break}
   const per=Math.floor(500/(s*1.06)),ch=[...T];x.font=d.font.replace('$',s+'px');x.fillStyle=d.txt;x.textAlign='center';x.textBaseline='middle';const n=Math.ceil(ch.length/per);
   ch.forEach((g,i)=>{const col=Math.floor(i/per),row=i%per,px=472+((n-1)/2-col)*s*1.15,py=324+26+s/2+row*s*1.06;x.save();x.translate(px,py);if('ー〜（）「」…'.includes(g))x.rotate(Math.PI/2);x.fillText(g,0,0);x.restore()});
   x.textBaseline='alphabetic';x.textAlign='left';x.font=`700 24px ${UI}`;const w=Math.max(x.measureText(W).width,x.measureText(H).width)+32;x.fillStyle='#f5ecd8';x.fillRect(34,790,w,86);x.fillStyle=d.txt;x.fillText(W,50,826);x.fillText(H,50,860)}
  else{const{s,L}=fit(x,d.font,T,532,148);
   x.textAlign='left';x.font=`700 26px ${UI}`;x.fillStyle=d.sub;x.fillText(W,34,694);x.fillText(H,34,886);x.font=d.font.replace('$',s+'px');x.fillStyle=d.txt;const mid=779-(L.length-1)*s*.58;L.forEach((l,i)=>x.fillText(l,34,mid+i*s*1.16+s*.36))}}
 if(on.includes('s')){const t=o.taps||[],from=Math.max(0,t.length-10);t.slice(from).forEach((k,j)=>{const i=from+j,p=SP[i%10];seal(x,d,k,Math.min(p[0],d.vertical?350:560)+(i*7)%17-8,p[1]+(i*5)%15-7,((i*37)%31-15)*Math.PI/180,i===t.length-1?(o.pop||1):1,i)});
  if(o.no){const s=o.noPop||1;x.save();x.translate(d.vertical?104:508,d.vertical?736:876);x.rotate(-.12);x.scale(s,s);x.fillStyle=d.mark;rr(x,-66,-28,132,56,28);x.fill();x.fillStyle=d.seal;x.font=`900 32px ${UI}`;x.textAlign='center';x.textBaseline='middle';x.fillText(o.no+'人目',0,2);x.restore()}}
 x.restore();return c}
// ちぎり跡：64点。-1〜1。主催者の半分と参加者の半分は、同じ列を共有する
const N=64;function seeded(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function edgeFrom(seed){const r=seeded(seed),e=[];let v=0;for(let i=0;i<N;i++){v=v*.86+(r()-.5)*.85;e.push(Math.max(-1,Math.min(1,v)))}return e}
const eAt=(e,u)=>{const p=u*(N-1),i=Math.min(N-2,Math.floor(p));return e[i]+(e[i+1]-e[i])*(p-i)};
// 半分だけ切り抜く（一覧・主催者の画面用）
function half(src,e,part,w){const s=w/CW,top=part==='stub'?0:TY-AMP-4,h=part==='stub'?TY+AMP+4:CH-top,c=mk(Math.round(w),Math.round(h*s)),x=c.getContext('2d');x.scale(s,s);x.translate(0,-top);
 const r=seeded(7),pts=[];for(let i=0;i<=150;i++){const u=i/150;pts.push([u*CW,TY+eAt(e,u)*AMP+(r()-.5)*3.4])}
 const path=o=>{x.beginPath();const far=part==='stub'?-9:CH+9;x.moveTo(-9,far);x.lineTo(-9,pts[0][1]+o);pts.forEach(p=>x.lineTo(p[0],p[1]+o));x.lineTo(CW+9,pts[150][1]+o);x.lineTo(CW+9,far);x.closePath()};
 x.save();path(0);x.clip();rr(x,0,0,CW,CH,26);x.fillStyle='#fbf6ea';x.fill();path(part==='stub'?-4:4);x.clip();x.drawImage(src,0,0,CW,CH);x.restore();return c}
