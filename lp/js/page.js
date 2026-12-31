// ── つながり ───────────────────────────
const LINE=[[5,'Discordの歩き方','ミナ','10月4日（日）20:00',[3,0,4],5],[3,'週末の植物観察','ソウ','11月7日（土）10:00',[0,1,1,2],21],[2,'はじめての電子工作','カイ','11月28日（土）14:00',[1,4,3],33]];
const slots=document.querySelectorAll('#line li div');let ownT=0;
function own(){if(!S.torn)return;mineLine();$('ownT').textContent=HERE.title;clearTimeout(ownT);ownT=setTimeout(()=>{slots[3].replaceChildren(half(sheet(D,{...HERE,taps:S.taps}),S.edge,'body',760));$('own').textContent=S.taps.length?`いまのあなたの半券。お礼を${S.taps.length}回`:'いま、あなたが持っている半券'},120)}
async function line(){for(const[i,[d,title,host,date,taps,e]]of LINE.entries()){await load(DESIGNS[d],title+host+date);slots[i].replaceChildren(half(sheet(DESIGNS[d],{title,host,date,taps}),edgeFrom(e),'body',[520,600,700][i]))}}

// ── あなたの会 ──────────────────────────
let Y={d:4,t:''};const TITLES=['夜の読書会','はじめてのAI家計簿','電子工作の夜','週末の植物観察','海の話をしよう','Discordの歩き方'];
const DKEY=['yako','shikimen','hamon','onshitsu','seigaiha','gogai'];let faceN=0,typed=false;async function face(move){const n=++faceN,d=DESIGNS[Y.d],title=Y.t.trim()||TITLES[Y.d];$('yours').style.setProperty('--bg',d.stage);$('yours').style.setProperty('--fg',d.on);$('title').placeholder=TITLES[Y.d];[...$('tabs').children].forEach((b,i)=>{b.setAttribute('aria-checked',i===Y.d);b.tabIndex=i===Y.d?0:-1});
 await load(d,title);if(n!==faceN)return;const c=sheet(d,{title,host:'あなた',date:'日どりはこれから'});if(move)c.className='in';$('ticket').replaceChildren(c);$('ticket').setAttribute('aria-label',`${d.name}の絵柄の券。題名は「${title}」`)}
DESIGNS.forEach((d,i)=>{const b=el('button','',d.name);b.type='button';b.id='d'+i;b.setAttribute('role','radio');b.onclick=()=>{if(Y.d!==i){Y.d=i;face(true);signal('design_'+DKEY[i])}};$('tabs').append(b)});
$('tabs').onkeydown=e=>{const k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(k){e.preventDefault();Y.d=(Y.d+k+6)%6;face(true);signal('design_'+DKEY[Y.d]);$('d'+Y.d).focus({preventScroll:true})}};
let typeT=0;$('title').oninput=e=>{Y.t=e.target.value;if(!typed&&Y.t.trim()){typed=true;signal('title_typed')}clearTimeout(typeT);typeT=setTimeout(face,90)};

// ── 場面の境目 ──────────────────────────
['hall','host','next','yours'].forEach((id,j)=>{const e=edgeFrom(7+j*31),r=seeded(3+j),w=1200,p=[];for(let i=0;i<=240;i++)p.push(`${i*5} ${(15+eAt(e,i/240)*11+(r()-.5)*2.6).toFixed(1)}`);const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('class','edge');s.setAttribute('viewBox',`0 0 ${w} 30`);s.setAttribute('preserveAspectRatio','none');s.setAttribute('aria-hidden','true');s.innerHTML=`<path d="M-20 40V15L${p.join('L')}L1220 15V40z"/>`;$(id).prepend(s)});

// ── はじめる ───────────────────────────
let rs=0;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{const w=A.w,h=A.h;size();if(w!==A.w||h!==A.h){if(!G)tex();wake()}if($('pile').clientWidth)P.size()},80)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)wake()});
// どこまで読まれたか。場面ごとに1回だけ
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){seen.unobserve(e.target);signal('see_'+e.target.id)}}),{threshold:.35});['hall','host','next','yours'].forEach(i=>seen.observe($(i)));
$('github').addEventListener('click',()=>signal('go_github'));

(async()=>{wear();say();label();const hot=window.claude?.hot;hot?.snapshot?.(()=>Y);const back=d=>{if(d&&typeof d.t==='string'&&DESIGNS[d.d]){Y={d:d.d,t:d.t};$('title').value=d.t}};hot?.ready?hot.ready(back):back(hot?.data);
 await Promise.all([load(D,HERE.title+HERE.by),document.fonts.load('400 40px "Dela Gothic One"',document.querySelector('h1').textContent+'お礼は、聞きながら。').catch(()=>0)]);
 keys();size();A.z=A.I.z;A.mode='idle';if(G)G.edge(S.edge);tex();root.classList.add('ready');wake();own();line();face();
 OTO.names.forEach(([n,i],j)=>setTimeout(()=>OTO.get(n,i),1200+j*50))})();
