// 絵柄6種。座標は 600×920、ミシン目は y=260。どの絵も、主役がミシン目をまたぐ。
// art＝色の部品、foil＝箔をのせる場所（白で描く）。文字は別に描く。
const TV=260/920;
const DESIGNS=(()=>{
const r=(x,y,w,h,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${e}/>`,c=(x,y,q,f)=>`<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`;
const out=[];
/* 0 夜行 */
{const moon=c(300,248,168,'#f0b23a'),win=[...Array(12)].map((_,i)=>r(-20+i*56,404,36,40,i==4||i==9?'#ff5a36':'#fbe9c6',' rx="5"')).join('');
 const hills='<path d="M-10 440L90 330 170 400 260 300 380 410 470 320 610 430V640H-10z" fill="#1b2160"/>';
 const train=`<g transform="rotate(-4 300 430)"><rect x="-60" y="386" width="760" height="92" fill="#080a24"/>${win}<rect x="-60" y="458" width="760" height="5" fill="#ff5a36"/></g>`;
 const rail=[506,520,540,568,604].map((y,i)=>r(0,y,600,2+i*1.6,'#f0b23a')).join('');
 const stars='<path d="M64 150h14M71 143v14M150 66h10M155 61v10M470 72h16M478 64v16M540 170h10M545 165v10M96 250h8M100 246v8M520 262h12M526 256v12M232 40h8M236 36v8" stroke="#fbe9c6" stroke-width="2.4"/>';
 out.push({name:'夜行',font:'800 $ "Shippori Mincho B1"',stage:'#2b3a9e',on:'#fff',txt:'#fbe9c6',sub:'#c9c3d8',ink:'#141845',pap:'#d9d6e6',seal:'#fbe9c6',mark:'#c22d12',fa:'#8a5a10',fb:'#ffe6a0',holo:.12,glow:'#ffc65c',
 art:r(0,0,600,920,'#10133a')+moon+stars+hills+train+rail,foil:c(300,248,168,'#fff')+hills.replace('#1b2160','#000')+train.replace(/fill="#[^"]+"/g,'fill="#000"')+rail.replace(/#f0b23a/g,'#fff')});}
/* 1 色面 */
{const B='#1f3fd6',R='#f03a24',Y='#ffc21a',P='#ff9fc2',K='#15120f',W='#f6f0e2';
 const q=(x,y,k,f)=>`<path d="M0 0h150a150 150 0 0 1-150 150z" fill="${f}" transform="translate(${x} ${y})${k?` rotate(${k*90} 75 75)`:''}"/>`;
 const t=(i,j,bg,s)=>r(i*150,j*150,150,150,bg)+s(i*150,j*150);
 const disc=f=>(x,y)=>c(x+75,y+75,52,f),qq=(k,f)=>(x,y)=>q(x,y,k,f),half=f=>(x,y)=>`<path d="M${x} ${y+75}a75 75 0 0 1 150 0z" fill="${f}"/><path d="M${x} ${y+150}a75 75 0 0 1 150 0z" fill="${f}"/>`,bar=f=>(x,y)=>[0,1,2].map(i=>r(x,y+12+i*50,150,25,f)).join('');
 const art=r(0,0,600,920,W)+t(0,0,R,qq(0,Y))+t(1,0,B,disc(P))+t(2,0,W,bar(K))+t(3,0,Y,qq(1,R))+t(0,1,P,half(K))+t(1,1,Y,qq(2,B))+t(2,1,R,qq(3,W))+t(3,1,B,half(W))+t(0,2,K,qq(3,W))+t(1,2,W,disc(R))+t(2,2,P,qq(0,B))+t(3,2,K,disc(Y))+t(0,3,B,bar(P))+t(1,3,K,qq(1,Y))+t(2,3,Y,half(R))+t(3,3,W,qq(2,K));
 out.push({name:'色面',font:'900 $ "Zen Kaku Gothic New"',stage:'#ffc21a',on:'#1d1503',txt:K,sub:'#54493a',ink:'#2a2622',pap:'#efe8d8',seal:'#f6f0e2',mark:'#d42410',fa:'#8f97a3',fb:'#ffffff',holo:.45,glow:'#ffb02e',art,
 foil:q(0,0,0,'#fff')+q(150,150,2,'#fff')+c(525,375,52,'#fff')+q(300,150,3,'#fff')+q(150,450,1,'#fff')});}
/* 2 波紋 */
{const ring=(x,y,n,f,w)=>`<g fill="none" stroke="${f}" stroke-width="${w}">${[...Array(n)].map((_,i)=>`<circle cx="${x}" cy="${y}" r="${12+i*21}"/>`).join('')}</g>`;
 out.push({name:'波紋',font:'400 $ "DotGothic16"',stage:'#5a2fe0',on:'#fff',txt:'#14130c',sub:'#3f4410',ink:'#3b3f1a',pap:'#e6ecc0',seal:'#14130c',mark:'#d9fa44',fa:'#c9b8ff',fb:'#ffffff',holo:1,glow:'#b8ff5c',
 art:r(0,0,600,920,'#d4f53c')+ring(170,120,30,'#14130c',9)+c(372,300,214,'#d4f53c')+ring(372,300,10,'#5a2fe0',11)+r(0,628,600,292,'#d4f53c'),foil:ring(372,300,10,'#fff',11)});}
/* 3 温室 */
{const L=(x,y,a,s,f)=>`<use href="#l" transform="translate(${x} ${y})rotate(${a})scale(${s})" fill="${f}"/>`,def='<defs><path id="l" d="M0 0C62-46 66-150 0-230-66-150-62-46 0 0z"/></defs>';
 const back=[[300,640,-72,1.5,'#14543f'],[300,640,70,1.5,'#14543f'],[300,640,-38,2,'#1a6a4c'],[300,640,36,2,'#1a6a4c'],[40,-30,160,1.3,'#1a6a4c'],[560,-40,200,1.4,'#14543f']],mid=[[300,640,-56,1.6,'#2f9163'],[300,640,54,1.55,'#2f9163'],[300,640,-19,2.05,'#48b37b'],[300,640,20,2.1,'#2f9163'],[300,650,2,1.75,'#b9dc8c'],[180,-40,172,1.1,'#48b37b'],[430,-40,188,1,'#b9dc8c']];
 const vein=mid.map(([x,y,a,s])=>`<path d="M0-12V-205M0-60L24-92M0-60L-24-92M0-100L26-132M0-100L-26-132M0-140L18-168M0-140L-18-168" transform="translate(${x} ${y})rotate(${a})scale(${s})"/>`).join('');
 const fl=[[118,300,40],[476,250,48],[300,196,30],[402,470,26]].map(([x,y,s])=>[0,72,144,216,288].map(a=>`<ellipse cx="${x}" cy="${y-s*.62}" rx="${s*.42}" ry="${s*.62}" fill="#ff7a59" transform="rotate(${a} ${x} ${y})"/>`).join('')+c(x,y,s*.26,'#ffe08a')).join('');
 out.push({name:'温室',font:'700 $ "Kaisei Decol"',stage:'#f4a58f',on:'#21120d',txt:'#fff3e2',sub:'#b9dcc3',ink:'#123f31',pap:'#d6e5d2',seal:'#fff3e2',mark:'#c23c1c',fa:'#a5512c',fb:'#ffd9b0',holo:.1,glow:'#ffd27a',
 art:def+r(0,0,600,920,'#0c3528')+[...back,...mid].map(a=>L(...a)).join('')+`<g fill="none" stroke="#e79a6a" stroke-width="2.4">${vein}</g>`+fl+r(0,640,600,280,'#0c3528'),
 foil:`<g fill="none" stroke="#fff" stroke-width="2.4">${vein}</g>`+fl.replace(/#ff7a59/g,'#000').replace(/#ffe08a/g,'#fff')+r(0,640,600,280,'#000')});}
/* 4 青海波 */
{const N='#17306b',V='#d23a22',W='#f5ecd8',G='#d9a441';const sc=(id,a,b,e='')=>`<g id="${id}">${c(0,0,75,W)+c(0,0,69,a)+c(0,0,52,W)+c(0,0,46,b)+c(0,0,29,W)+c(0,0,23,a)}${e}</g>`;
 const rows=(f)=>{let s='';for(let j=0;j<27;j++)for(let i=0;i<5;i++){const x=i*150+(j%2?75:0),y=j*37.5+10,k=(i*3+j*5+(i*j)%4)%9;s+=f(x,y,k<1?'g':k<3?'v':'n')}return s};
 out.push({name:'青海波',font:'400 $ "Zen Antique"',stage:'#b02a1c',on:'#fff',txt:'#1d1a16',sub:'#6b2a1c',ink:'#1c2f5c',pap:'#ece3cf',seal:'#f5ecd8',mark:'#b82a14',fa:'#8c5f14',fb:'#ffe9ae',holo:.05,glow:'#ffd98a',vertical:true,
 art:`<defs>${sc('n',N,N)+sc('v',V,V)+sc('g',G,G)}</defs>`+rows((x,y,k)=>`<use href="#${k}" x="${x}" y="${y}"/>`)+r(392,316,160,560,V)+r(400,324,144,544,W),
 foil:`<defs>${sc('n','#000','#000').replace(/#f5ecd8/g,'#000')+sc('v','#000','#000').replace(/#f5ecd8/g,'#000')+sc('g','#fff','#fff').replace(/#f5ecd8/g,'#000')}</defs>`+rows((x,y,k)=>`<use href="#${k}" x="${x}" y="${y}"/>`)+r(392,316,160,560,'#000')});}
/* 5 号外 */
{let d='';for(let j=0;j<15;j++)for(let i=0;i<19;i++){const q=Math.max(0,11.5-Math.hypot(i*32+(j%2)*16-40,j*28+250-620)*.026);if(q>1.4)d+=`<circle cx="${i*32+(j%2)*16}" cy="${j*28+240}" r="${q.toFixed(1)}"/>`}
 out.push({name:'号外',font:'400 $ "Dela Gothic One"',stage:'#087f7b',on:'#fff',txt:'#fff',sub:'#ff9cc0',ink:'#4a1029',pap:'#f3cfdc',seal:'#fff',mark:'#e0115f',fa:'#ffd0e2',fb:'#ffffff',holo:.9,glow:'#ff6fa8',glyph:'#17101a',
 art:r(0,0,600,920,'#ff4d8d')+`<g fill="#ffe14a">${d}</g>`+r(0,650,600,270,'#17101a'),foil:`<g fill="#fff">${d}</g>`+r(0,650,600,270,'#000')});}
return out;
})();
