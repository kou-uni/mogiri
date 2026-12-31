// ── 音：見た目は和、音は DJ ─────────────────────────
// 録音は使わない。声に似た短い音を1枚の「レコード」に作り、それを手で前後に動かしたときの音を計算する。
// 動かす速さが高さになり、フェーダーで切る。技の名前どおり：もぎる＝テア、変革＝トランスフォーマー、また＝巻き戻し
const OTO=(()=>{const R=44100,TAU=Math.PI*2,rnd=(s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x6D2B79F5|0)>>>0)/4294967296)(77),sec=t=>new Float32Array(Math.round(t*R));
// 帯だけ通す・低い所を切る・高い所を丸める
const bi=(a,ty,f,q)=>{const w=TAU*f/R,c=Math.cos(w),l=Math.sin(w)/(2*q),n=1+l,b=ty==='b'?[l,0,-l]:ty==='h'?[(1+c)/2,-1-c,(1+c)/2]:[(1-c)/2,1-c,(1-c)/2],o=new Float32Array(a.length);let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<a.length;i++){const x=a[i],y=(b[0]*x+b[1]*x1+b[2]*x2+2*c*y1-(1-l)*y2)/n;x2=x1;x1=x;y2=y1;y1=y;o[i]=y}return o};
const mix=(...L)=>{const n=Math.max(...L.map(([a,,t=0])=>a.length+Math.round(t*R))),o=new Float32Array(n);for(const[a,v=1,t=0]of L){const k=Math.round(t*R);for(let i=0;i<a.length;i++)o[i+k]+=a[i]*v}return o};
const norm=(a,p=1)=>{let m=0;for(const v of a)m=Math.max(m,Math.abs(v));return m?a.map(v=>v*p/m):a};
// レコード：出だしは息「シュ」、続いて「アー」
const REC=(()=>{const a=sec(.9),z=sec(.9);let p=0,q=0;for(let i=0;i<a.length;i++){const t=i/R,f=174.6*(1+.012*Math.sin(TAU*5.5*t));p=(p+f/R)%1;q=(q+f*1.498/R)%1;a[i]=(p*2-1)*.7+(q*2-1)*.4;z[i]=(rnd()*2-1)*(t<.09?1:.16)}
 const v=mix([bi(a,'b',720,5),1],[bi(a,'b',1240,7),.8],[bi(a,'b',2650,8),.5],[bi(z,'b',3900,1.1),.55]);return norm(v)})();
// 手の動き：[秒, どこから, どこまで, フェーダー（開いている区間の並び）]。両端で止まるので、高さが「ウィッ」と曲がる
const scr=(M,crush=.35)=>{const o=sec(M.reduce((s,m)=>s+m[0],0));let k=0,g=0,h=0,c=0;for(const[d,a,b,F=[[0,1]]]of M){const n=Math.round(d*R);for(let i=0;i<n&&k<o.length;i++,k++){const u=i/n,p=(a+(b-a)*(.5-.5*Math.cos(Math.PI*u)))*R,j=Math.min(REC.length-2,Math.max(0,p|0)),s=REC[j]+(REC[j+1]-REC[j])*(p-j),v=Math.abs(b-a)/d*Math.sin(Math.PI*u);
  g+=((F.some(([x,y])=>u>=x&&u<y)?1:0)-g)*.022;const y=s*g*Math.min(1,.12+v*.75);if(c--<=0){c=2;h=Math.round(y*14)/14}o[k]=y*(1-crush)+h*crush}}
 for(let i=0;i<90&&i<o.length;i++)o[o.length-1-i]*=i/90;return bi(bi(o,'h',230,.7),'l',7600,.6)};
const kick=(d,f,to,v=1)=>{const o=sec(d);let p=0;for(let i=0;i<o.length;i++){const t=i/R;p+=(to+(f-to)*Math.exp(-t*34))/R;o[i]=Math.tanh(Math.sin(TAU*p)*1.7)*Math.min(1,t*700)*Math.exp(-t*5/d)*v}return o};
const hat=(d,f=7200)=>{const o=sec(d);for(let i=0;i<o.length;i++)o[i]=(rnd()*2-1)*(1-i/o.length)**3;return bi(o,'b',f,1.4)};
// 都節の音（レ・ミ♭・ソ・ラ・シ♭）を、角ばったデジタルの音で。和の気配はここだけに残す
const N={d:293.66,e:311.13,g:392,a:440,b:466.16,D:587.33,E:622.25,G:783.99,A:880};
const stab=(fs,d,gate,open=2600)=>{const o=sec(d);fs.forEach((f,j)=>{let p=j*.31;for(let i=0;i<o.length;i++){p=(p+f/R)%1;o[i]+=(p<.32?1:-.47)/fs.length}});let g=0,l=0,m=0;for(let i=0;i<o.length;i++){const t=i/R,on=gate?gate.some(([x,y])=>t>=x&&t<y):1;g+=(on-g)*.02;const c=1-Math.exp(-TAU*(260+open*Math.exp(-t*7/d))/R);l+=(o[i]-l)*c;m+=(l-m)*c;o[i]=m*g*Math.exp(-t*3.2/d)}for(let i=0;i<200;i++)o[o.length-1-i]*=i/200;return o};
const echo=(a,t,fb,n)=>{let L=[[a,1]],w=a;for(let i=1;i<=n;i++){w=bi(w,'b',1500,.6);L.push([w,fb**i*1.5,t*i])}return mix(...L)};
// 作り置き。お礼は1回が短いひとフレーズ（t0〜t4）。手の1往復は 0.2 秒ほどで、本物のスクラッチと同じくらいの速さにする（速すぎると「チッ」としか聞こえない）
// 立て続けに押されたとき用に、同じ技のひと擦りだけの短い版（s0〜s4）も持つ。同じ技に3通り（手の速さと幅が少し違う）
const Q=i=>.116+.007*i,press=[kick(.13,150,62),.34];
const make={
 // 穴が1つ裂ける：盤を前、後ろ、と擦る。指が速いほど高い
 rip:i=>{const F=(i>>1)/4,w=.1+F*.13,p=.05+F*.2;return scr([[.088,i%2?p+w:p,i%2?p:p+w,[[.03,.88]]]],.45)},
 // もぎれる：低い一打 → テア・スクラッチ（一息を途中で刻んで引き裂く）→ 巻き戻し。0.62 秒で、箔の和音につながる
 boom:()=>mix([kick(.32,190,47),.8],[hat(.08),.3],[scr([[.1,.04,.17],[.07,.17,.21,[[.1,.8]]],[.13,.21,.48,[[0,.9]]],[.27,.62,.06,[[.04,.26],[.36,.56],[.66,.94]]]]),.95,.02]),
 // 箔が乗る：刻んだ和音がこだまで抜ける
 chime:()=>echo(mix([stab([N.d,N.a,N.D,N.E],.4,[[0,.06],[.1,.16],[.2,.4]],3800),.62],[scr([[.1,.05,.2,[[0,.75]]],[.1,.2,.08,[[.2,.8]]]]),.36]),.16,.42,3),
 // 番号が入る
 ding:()=>echo(mix([stab([N.G,N.A],.12,0,5200),.36],[scr([[.09,.05,.2,[[0,.75]]],[.08,.2,.09,[[.25,.85]]]]),.42]),.13,.35,2),
 // 会場で半券が落ちる：低い一打に「チュッ」
 land:i=>mix([kick(.2,140,50),.6],[scr([[.1+.008*i,.05,.2,[[0,.8]]],[.075,.2,.1,[[.2,.75]]]]),.5,.015]),
 // 未知：「チュクッ、チュクチュー」。基本の往復
 t0:i=>{const q=Q(i);return mix([scr([[q,.04,.2],[q*.9,.2,.07,[[.06,.8]]],[q*.4,.07,.07,[]],[q*.75,.07,.21],[q*.7,.21,.08,[[.06,.9]]],[q*1.5,.08,.34,[[.04,.86]]]]),.95],press,[stab([N.d,N.a],.22,0,900),.15,q*3.75])},
 // やる：チャープ。「チュッチュッ、チュッチュッ」と刻んで、前へ長く押し出す
 t1:i=>{const q=Q(i)*.92;return mix([scr([[q,.03,.23,[[0,.66]]],[q,.23,.03,[[.34,1]]],[q,.03,.23,[[0,.66]]],[q,.23,.03,[[.34,.94]]],[q*1.9,.03,.42,[[.02,.9]]]]),.95],press,[stab([N.g,N.D],.2,0,1500),.15,q*4])},
 // また：「キュルルルッ」と巻き戻して、頭から「チュクッ」
 t2:i=>{const q=Q(i);return mix([scr([[q*2.9,.8,.04,[[.03,.97]]],[q*.35,.04,.04,[]],[q,.04,.2],[q*.9,.2,.08,[[.08,.8]]]]),.92],press,[kick(.2,150,52),.45,q*3.25],[stab([N.e,N.b],.2,0,1200),.13,q*3.25])},
 // 感謝：ゆっくりした往復に、和音を長めに添える
 t3:i=>{const q=Q(i)*1.12;return echo(mix([scr([[q*1.3,.1,.27,[[.03,1]]],[q*1.2,.27,.12,[[0,.88]]],[q*.95,.12,.25,[[.05,1]]],[q*1.3,.25,.12,[[0,.8]]]],.2),.72],press,[stab([N.g,N.b,N.D],.42,0,1700),.32,q*1.3]),.2,.28,2)},
 // 変革：トランスフォーマー・スクラッチ。長く押しながらフェーダーで刻み、折り返して、低い一打と和音で決める
 t4:i=>{const q=Q(i);return echo(mix([scr([[q*3.6,.03,.6,[[0,.12],[.17,.29],[.34,.46],[.52,.64],[.7,.95]]],[q*1.5,.6,.32,[[.06,.42],[.54,.92]]]]),.95],press,[kick(.38,200,49),.72,q*5.2],[stab([N.d,N.a,N.D,N.E],.42,[[0,.07],[.115,.42]],3400),.42,q*5.2]),.16,.32,2)},
 s0:i=>mix([scr([[.1,.04,.2+.02*i,[[0,.8]]],[.08,.2,.1,[[.15,.75]]]]),.9],press),
 s1:i=>mix([scr([[.1,.03,.23+.02*i,[[0,.66]]],[.09,.23,.05,[[.34,.9]]]]),.9],press),
 s2:i=>mix([scr([[.18+.01*i,.5,.05,[[.03,.92]]]]),.9],press),
 s3:i=>mix([scr([[.12,.1,.26+.02*i,[[.03,1]]],[.1,.26,.14,[[0,.8]]]],.2),.7],press,[stab([N.g,N.b,N.D],.2,0,1500),.26,.03]),
 s4:i=>mix([scr([[.2+.01*i,.03,.36,[[0,.24],[.36,.58],[.7,.94]]]]),.9],press,[stab([N.d,N.a,N.E],.16,0,2600),.24,.1]),
};
const LV={rip:.17,boom:.28,chime:.19,ding:.16,land:.19,t0:.24,t1:.24,t2:.23,t3:.23,t4:.27,s0:.2,s1:.2,s2:.19,s3:.19,s4:.21},kept={};
const get=(n,i=0)=>kept[n+i]||=norm(make[n](i),1);
const names=[...Array(10)].map((_,i)=>['rip',i]).concat([['boom',0],['chime',0],['ding',0]],...['land',...'ts'].flatMap(c=>c==='land'?[c]:[0,1,2,3,4].map(k=>c+k)).map(n=>[0,1,2].map(i=>[n,i])));
return{R,LV,get,names}})();
