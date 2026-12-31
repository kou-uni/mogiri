// 声の入った3つの音を、素材（src/）から作り直す。node make.js [出す先]。ffmpeg が要る。出どころと権利は README.md
// 盤と太鼓は ../oto.js の部品をそのまま使い、載せるものだけを声に替える
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process'),OUT=process.argv[2]||__dirname;
const src=fs.readFileSync(path.join(__dirname,'../oto.js'),'utf8').replace('const make={','globalThis.K={R,bi,mix,norm,kick,echo,sec};\nconst make={');
new Function(src)();const{R,bi,mix,norm,kick,echo,sec}=K;
let sd=5;const rnd=()=>((sd=Math.imul(sd^sd>>>15,2246822519)+0x6D2B79F5|0)>>>0)/4294967296;
const load=n=>{const b=fs.readFileSync(path.join(__dirname,'src',n+'.wav')),k=b.indexOf('data')+8,a=new Float32Array((b.length-k)>>1);for(let i=0;i<a.length;i++)a[i]=b.readInt16LE(k+i*2)/32768;return a};
const cut=(a,s,d,fi=.004,fo=.03)=>{const o=a.slice(s*R|0,(s+d)*R|0),i1=fi*R,o1=fo*R;for(let i=0;i<o.length;i++)o[i]*=Math.min(1,i/i1,(o.length-1-i)/o1);return o};
const trim=a=>{let m=0;for(const v of a)m=Math.max(m,Math.abs(v));let i=0;while(i<a.length&&Math.abs(a[i])<m*.06)i++;return norm(a.slice(Math.max(0,i-200)))};
const sp=(a,r)=>{const o=new Float32Array(a.length/r|0);for(let i=0;i<o.length;i++){const p=i*r,k=p|0,f=p-k;o[i]=a[k]+((a[k+1]||0)-a[k])*f}return o};   // 速さを変える（高さも変わる）
const V={};for(const n of['yeah','hey','wooh','fresh','hooray'])V[n]=trim(load(n));const HR=norm(load('hurray'));
// 盤に声を載せて擦る。手の動きは oto.js の scr と同じ考え方で、声が分かるように荒らしは控えめ
const scr=(REC,M,crush=.12)=>{const o=sec(M.reduce((s,m)=>s+m[0],0));let k=0,g=0,h=0,c=0;for(const[d,a,b,F=[[0,1]],lin]of M){const n=Math.round(d*R);for(let i=0;i<n&&k<o.length;i++,k++){const u=i/n,p=(a+(b-a)*(lin?u:.5-.5*Math.cos(Math.PI*u)))*R,j=Math.min(REC.length-2,Math.max(0,p|0)),s=p>=REC.length-1?0:REC[j]+(REC[j+1]-REC[j])*(p-j),v=lin?1:Math.abs(b-a)/d*Math.sin(Math.PI*u);
  g+=((F.some(([x,y])=>u>=x&&u<y)?1:0)-g)*.022;const y=s*g*Math.min(1,.12+v*.9);if(c--<=0){c=2;h=Math.round(y*18)/18}o[k]=y*(1-crush)+h*crush}}
 for(let i=0;i<200&&i<o.length;i++)o[o.length-1-i]*=i/200;return bi(o,'h',150,.7)};
// 何人もの声：声ごとに速さと出だしを少しずつずらす
const crowd=(L,n,late=.07)=>norm(mix(...Array.from({length:n},(_,i)=>{const a=L[i%L.length];return[sp(a,.8+rnd()*.62),.5+rnd()*.5,i?rnd()*late:0]})));
const tail=(a,s,d)=>{const o=a.slice();for(let i=s*R|0;i<o.length;i++)o[i]*=Math.max(0,1-(i/R-s)/d);return o};
const room=a=>mix([a,1],[bi(a,'b',1300,.5),.3,.031],[bi(a,'b',1100,.5),.24,.057],[bi(a,'b',900,.5),.18,.093],[bi(a,'b',900,.5),.12,.14]);
const YEAH=trim(cut(HR,10.42,.82)),WOO=trim(cut(HR,7.4,1.25));
const C={
 // 「変革だ！」：18人ぶんの Yeah!
 yeah:()=>tail(room(mix([kick(.3,180,48),.6],[crowd([V.yeah,YEAH,V.wooh,V.yeah,V.hooray],18),1],[cut(HR,6.5,1.7,.02,.8),.55,.04],[WOO,.35,.16])),1.05,.75),
 // もぎれた瞬間：Fre-Fre-Fresh と擦る
 fresh:()=>echo(scr(V.fresh,[[.13,0,.2,[[0,.9]]],[.09,.2,.01,[[.1,.8]]],[.11,0,.18,[[0,.85]]],[.09,.18,0,[[.1,.8]]],[.56,0,.56,,1]]),.2,.25,2),
 // 会場の節目：拍手を巻き戻して Hey!
 hey:()=>{sd=501068538;const a=room(mix([cut(HR,6.45,1.7,.05,.2),1],[crowd([V.wooh,V.yeah,YEAH],12,.5),.6,.25])),b=norm(a);return mix([tail(b,1.25,.1),.9],[scr(b,[[.62,1.3,.02,[[0,.97]]]],.2),1,1.3],[kick(.4,190,46),.9,1.95],[scr(V.hey,[[.35,0,.35,,1]]),.8,1.95])}};
const wav=(a,p)=>{const b=Buffer.alloc(44+a.length*2);b.write('RIFF',0);b.writeUInt32LE(36+a.length*2,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(R,24);b.writeUInt32LE(R*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(a.length*2,40);a.forEach((v,i)=>b.writeInt16LE(Math.max(-1,Math.min(1,v))*32767|0,44+i*2));fs.writeFileSync(p,b)};
const lufs=p=>{const e=require('child_process').spawnSync('ffmpeg',['-nostdin','-i',p,'-af','apad=pad_dur=0.5,ebur128','-f','null','-'],{encoding:'utf8'}).stderr;return+e.slice(e.lastIndexOf('Integrated')).match(/I:\s*(-?[\d.]+)/)[1]};
for(const k in C){const t=path.join(OUT,k+'.wav');let a=norm(C[k]());a=norm(a.map(v=>Math.tanh(v*1.5)));if(a.some(v=>!Number.isFinite(v)))throw k;wav(a,t);const g=10**((-27-lufs(t))/20);wav(a.map(v=>v*g),t);
 const r=spawnSync('ffmpeg',['-nostdin','-y','-loglevel','error','-i',t,'-c:a','libmp3lame','-b:a','80k',path.join(OUT,k+'.mp3')]);if(r.status)throw String(r.stderr);if(!process.env.WAV)fs.unlinkSync(t);console.log(k)}
