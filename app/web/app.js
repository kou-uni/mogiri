// ── サーバの部屋とのやりとり ─────────────────────
let ws=null,tries=0,redial=0,live=false,stubs=[],saveT=0;
const say=m=>{if(live&&ws?.readyState===1)ws.send(JSON.stringify(m))};
const slim=k=>({id:k.id,d:k.d,title:k.title,host:k.host,at:k.at,up:k.up,kids:k.kids,closed:k.closed,people:k.people,share:k.share,show:k.show,ogv:k.ogv});
function save(){if(!ID||!KAI||!(S.torn||host))return;const b=bookOf();b[ID]=host?{k:slim(KAI),host:true,st:stubs.map(s=>s.l),seen:Date.now()}:{k:slim(KAI),torn:true,edge:S.edge,taps:S.taps,no:S.no,ok:S.ok,seen:Date.now()};LS.set('book',b)}
const put=()=>{if(S.torn&&!host)say({t:'put',edge:S.edge.map(x=>Math.round(x*100)/100),taps:S.taps})};
const sendSoon=()=>{save();clearTimeout(saveT);saveT=setTimeout(put,350)};
let bookT=0;const saveSoon=()=>{clearTimeout(bookT);bookT=setTimeout(save,800)};
function tornNow(){S.edge=dec(enc(S.edge));S.taps=[];S.no=0;S.ok=0;save();put()}
const net=()=>{$('net').hidden=live||gone||!ID||!KAI||KAI.closed||view==='keep'||view==='issue'||view==='see'};
function dial(){if(!ID||!KAI||gone||ws)return;clearTimeout(redial);const w=ws=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/api/kai/${ID}/ws`);
 w.onopen=()=>w.send(JSON.stringify(host?{t:'hi',host}:{t:'hi',me}));
 w.onmessage=e=>{if(e.data!=='pong'){tries=0;hear(JSON.parse(e.data))}};
 w.onclose=e=>{if(ws!==w)return;ws=null;live=false;if(host&&e.code===1008){LS.del('host:'+ID);location.reload();return}
  if(!gone&&!KAI.closed&&!document.hidden)redial=setTimeout(dial,Math.min(6e4,1000*2**tries++)*(.7+Math.random()*.6));setTimeout(net,2500)}}
setInterval(()=>{if(live&&ws?.readyState===1)ws.send('ping')},45e3);
function hear(m){if(m.k){KAI=S.p=m.k;skew=m.k.now-Date.now()}
 if(m.t==='gone'){gone=true;const b=bookOf();delete b[ID];LS.set('book',b);LS.del('host:'+ID);show();return}
 if(m.t==='host'){live=true;stubs=m.stubs.map(s=>({no:s.no,l:lineOf(s.edge,s.taps)})).sort((a,b)=>a.no-b.no);save();if(view==='arrive')arrive();if(view==='live')onair()}
 if(m.t==='me'){live=true;const was=S.torn;if(m.mine){S.torn=true;S.edge=m.mine.edge;S.no=m.mine.no;S.ok=m.mine.taps.length;if(m.mine.taps.length>=S.taps.length)S.taps=m.mine.taps;else put();save()}else if(S.torn)put();
  if(view==='enter'&&(A.mode==='idle'||A.mode==='torn')){if(was!==S.torn)setup();else{A.no=S.torn?S.no:0;tex();act();wake()}}}
 if(m.t==='k'){save();if(view==='arrive'){myTix();sums()}if(view==='live')airNum();if(view==='enter'&&(A.mode==='idle'||A.mode==='torn')){tex();act();wake()}}
 if(m.t==='stub'){const s={no:m.s.no,l:lineOf(m.s.edge,m.s.taps)},i=stubs.findIndex(x=>x.no===s.no);if(i<0)stubs.push(s);else stubs[i]=s;saveSoon();drop1(s)}
 if(m.t==='ok'){S.no=m.no;S.ok=m.n;save();if(view==='enter'){if(A.mode==='torn'&&!A.no){A.no=S.no;tex()}if(S.torn&&A.mode==='torn'){hint();mine()}wake()}}
 if(m.t==='late'){if(!S.no){S.torn=false;S.taps=[];const b=bookOf();delete b[ID];LS.set('book',b);if(view==='enter')setup()}else if(view==='enter')act()}
 net();if(KAI.closed&&ws){const w=ws;ws=null;live=false;w.close()}}

// ── 入る ─────────────────────────────
const gateMsg=()=>KAI.closed||T()>=KAI.gate?`入場は ${until(KAI)} で締まりました`:KAI.full?'満員になりました':`${day(KAI.open)!==day(T())?md(KAI.open):''}${hm(KAI.open)} から、もぎれます`;
const hint=part=>{const h=KAI.host+' さん';$('hint').textContent=trial&&S.torn?'おためしなので、人数には入りません':S.torn?KAI.closed?(KAI.people>1?`${h}の会に、${KAI.people}人が集まりました`:`${h}の会に行きました`):S.no&&S.ok>=S.taps.length?h+(S.taps.length?'に届きました':'に「来たよ」が伝わりました'):'届けています':!canTear()?gateMsg():part?'続きから、もぎれます':'ミシン目を、端からなぞる'};
const mine=()=>{const m=$('mine');if(m)m.textContent=S.taps.length?`スタンプ ${S.taps.length}回`:'いいなと思ったときに、何回でも。途中で抜けても大丈夫です'};
const fresh=()=>{S.torn=false;S.taps=[];S.no=S.ok=0;S.edge=edgeFrom(Math.random()*65535|0)};
const back=()=>{const r=el('div','row'),b=el('a','txt lnk','主催者の画面にもどる');b.id='back';b.href='#';if(S.torn){const g=el('button','txt','もう一度もぎる');g.id='again';g.onclick=()=>{fresh();setup()};r.append(g)}r.append(b);return r};
function act(){const a=$('act');a.replaceChildren();$('grip').hidden=!canTear();$('box').classList.toggle('torn',S.torn);hint();
 if(!S.torn){if(canTear()){const b=el('button','key wide','もぎって入る');b.id='tear';b.style.marginTop='8px';b.onclick=auto;a.append(b)}if(trial)a.append(back());return}
 const r=el('div','row'),n=el('a','txt lnk','わたしも会を開く');n.id='go-child';n.href='#issue';r.append(n);const sh=()=>poster({t:'one',k:entry(ID)});
 if(KAI.closed&&!trial){if(KAI.share){const p=el('button','key wide','シェアする');p.id='share';p.style.marginTop='12px';p.onclick=sh;a.append(p)}a.append(r);return}
 if(KAI.share&&!trial){const p=el('button','txt','シェアする');p.id='share';p.onclick=sh;r.append(p)}
 const g=el('div','keys');KIND.forEach(([t],k)=>{const b=el('button','key'),c=mk(144,144),x=c.getContext('2d');c.ariaHidden='true';seal(x,DESIGNS[KAI.d],k,72,72,0,.94,k);b.append(c,el('span','',t));b.id='k'+k;b.onclick=()=>tap(k);g.append(b)});const m=el('p');m.id='mine';m.style.cssText='text-align:center;margin-top:10px;font-size:15px';a.append(g,m,trial?back():r);mine()}
let could=false;setInterval(()=>{if(!KAI||gone)return;const c=canTear();if(view==='enter'&&A.mode==='idle'&&c!==could)act();could=c;if(view==='arrive')gate()},5000);

// ── 配る ─────────────────────────────
const child=()=>!!(ID&&KAI&&!gone&&(host||S.no)),allowed=()=>!!LS.get('key')||child();
const D={d:Math.random()*6|0,title:'',host:LS.get('name')||'',date:'',time:'',share:true};{const t=J(Math.round(Date.now()/18e5)*18e5);D.date=`${t.getUTCFullYear()}-${two(t.getUTCMonth()+1)}-${two(t.getUTCDate())}`;D.time=two(t.getUTCHours())+':'+two(t.getUTCMinutes())}
const start=()=>Date.parse(`${D.date}T${D.time}:00+09:00`);let snapT=0,quietScroll=0;
async function issue(){stageOf(DESIGNS[D.d]);const ok=allowed();$('i-form').hidden=!ok;$('pickbox').hidden=!ok;$('i-cap').textContent=!ok?'会を開くには、発行用リンクか、どこかの会の半券が要ります。':child()?`「${KAI.title}」から生まれた会として、つながりが残ります。`:'絵柄を選んで題名を入れると、Discord に貼る文ができます。';if(!ok)return;
 for(const k of['title','host','date','time'])$('f-'+k).value=D[k];
 const p=$('pick');if(!p.children.length)DESIGNS.forEach((d,i)=>{const b=el('button');b.id='d'+i;b.setAttribute('role','radio');b.setAttribute('aria-label',d.name);b.onclick=()=>choose(i,true);p.append(b)});
 mark();requestAnimationFrame(()=>center(D.d,'instant'));for(const[i,d]of DESIGNS.entries()){await load(d,D.title+D.host);if(view!=='issue')return;face(i)}}
const face=i=>{const t=start(),k={title:D.title,host:D.host,at:t,gate:t+3*36e5};$('d'+i).replaceChildren(thumb(DESIGNS[i],isNaN(t)?{title:D.title,host:D.host,date:'',until:''}:opt(k),392))};
const center=(i,b)=>{const p=$('pick'),e=$('d'+i);if(!e)return;quietScroll=performance.now()+(b==='instant'?80:500);p.scrollTo({left:e.offsetLeft-p.offsetLeft-(p.clientWidth-e.offsetWidth)/2,behavior:still.matches?'instant':b})};
function mark(){DESIGNS.forEach((d,i)=>{const b=$('d'+i);b.setAttribute('aria-checked',i===D.d);b.tabIndex=i===D.d?0:-1});$('d-name').textContent=DESIGNS[D.d].name}
function choose(i,go){if(D.d!==i){D.d=i;stageOf(DESIGNS[i])}mark();if(go)center(i,'smooth')}
$('pick').onscroll=()=>{if(performance.now()<quietScroll)return;const p=$('pick'),m=p.scrollLeft+p.clientWidth/2;let b=0,q=1e9;DESIGNS.forEach((_,i)=>{const e=$('d'+i),x=Math.abs(e.offsetLeft-p.offsetLeft+e.offsetWidth/2-m);if(x<q){q=x;b=i}});if(b!==D.d)choose(b)};
$('pick').onkeydown=e=>{const k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(k){e.preventDefault();const i=(D.d+k+6)%6;choose(i,true);$('d'+i).focus({preventScroll:true})}};
for(const k of['title','host','date','time'])$('f-'+k).oninput=()=>{D[k]=$('f-'+k).value;$('i-err').textContent='';clearTimeout(snapT);snapT=setTimeout(async()=>{await load(DESIGNS[D.d],D.title+D.host);if(view==='issue')DESIGNS.forEach((_,i)=>face(i))},180)};
$('f-share').onclick=()=>{D.share=!D.share;$('f-share').setAttribute('aria-checked',D.share)};
const WHY={key:'この端末では発行できません。発行用リンクを開き直してください。',busy:'続けて発行しすぎています。1分ほど待ってください。',time:'始まる日時を確かめてください。12時間より前の会は発行できません。',empty:'題名と名前を入れてください。'};
$('i-form').onsubmit=async e=>{e.preventDefault();for(const k of['title','host'])if(!D[k].trim()){$('f-'+k).focus();$('i-err').textContent=WHY.empty;return}
 const b=$('go');b.disabled=true;b.textContent='発行しています';let r={error:'net'};
 try{const x=await fetch('/api/kai',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({d:D.d,title:D.title,host:D.host,at:start(),share:D.share,key:LS.get('key')||'',...(child()?{up:ID,me,tok:host}:{})})});r=await x.json()}catch{}
 if(r.id){LS.set('name',D.host);LS.set('host:'+r.id,r.token);location.href='/k/'+r.id;return}
 b.disabled=false;b.textContent='発行する';$('i-err').textContent=WHY[r.error]||'発行できませんでした。少し待って、もう一度押してください。'};

// ── 届く（主催者の画面） ─────────────────────
const myTix=()=>$('t-pic').replaceChildren(thumb(DESIGNS[KAI.d],opt(KAI),420));
const mineP=()=>stubs.map((q,i)=>({k:KAI,id:ID,no:q.no,l:q.l,i})),heapName=n=>`半券が${n}枚、重なっている絵`;let P1=null,P2=null;
async function arrive(){const d=DESIGNS[KAI.d];stageOf(d);await load(d,KAI.title+KAI.host);if(view!=='arrive')return;myTix();sums();(P1||=Pile($('pile'))).set(mineP());linkPic()}
function drop1(q){const p={k:KAI,id:ID,no:q.no,l:q.l};if(view==='arrive'){sums();P1?.put(p)}if(view==='live'){airNum();P2?.put(p)}}
const auth=()=>({authorization:'Bearer '+host});
// リンクの絵（X や Discord に貼ったときに出る）。発行した直後・締めたあと・主催者がシェアするときに作り直す
let ogBusy=null;const linkPic=now=>{if(!host||ogBusy||!live&&!KAI.closed)return ogBusy;const n=stubs.length;if(!(now?LS.get('og:'+ID)!==n:!KAI.ogv||KAI.closed&&n&&LS.get('og:'+ID)!==n))return null;
 return ogBusy=(async()=>{try{const c=cardPic(KAI,mineP()),jpg=await new Promise(r=>c.toBlob(r,'image/jpeg',.86)),r=await fetch(`/api/kai/${ID}/og`,{method:'PUT',headers:{...auth(),'content-type':'image/jpeg'},body:jpg});if(r.ok){KAI.ogv=(await r.json()).ogv;LS.set('og:'+ID,n);save()}}catch{}ogBusy=null})()};
$('sh').onclick=async()=>{const on=!KAI.share,r=await fetch(`/api/kai/${ID}/share?on=${on?1:0}`,{method:'PUT',headers:auth()}).catch(()=>null);if(r?.ok){KAI=S.p=await r.json();save();sums()}};
const kindRows=r=>{const m=Math.max(1,...r.all),R=rows(r),em=f=>(Math.max(1,...R.map(q=>f(q).length))*.62+.55).toFixed(2)+'em',col=`minmax(0,9.5em) 1fr ${em(q=>nf(q[1])+'人')} ${em(q=>nf(q[2])+'回')}`;return R.map(([t,p,c])=>{const d=el('div'),b=el('i');b.style.width=c/m*100+'%';d.style.gridTemplateColumns=col;d.append(el('span','',t),b,el('span','',nf(p)+'人'),el('span','',nf(c)+'回'));return d})};
const msg=()=>`「${KAI.title}」の半券です。\nもぎって入ってください。途中で抜けても大丈夫です。\n${day(KAI.at)!==day(T())?md(KAI.at)+hm(KAI.at)+' から。':''}入場は ${until(KAI)} まで。\n${location.origin}/k/${ID}`;
function sums(){const r=num(stubs.map(q=>q.l)),n=r.n;$('a-title').textContent=KAI.title;$('a-num').hidden=!n;$('a-n').textContent=n;$('pile').hidden=!n;$('pile').setAttribute('aria-label',heapName(n));
 $('a-sum').textContent=!n?(KAI.closed?'おつかれさまでした。':'下の文を Discord に1回だけ貼ると、もぎられた上半分がここに届きます。'):KAI.closed?`締めくくりました。${r.sum?`スタンプは合わせて${nf(r.sum)}回でした。`:''}`:`${KAI.full?'満員になりました。':''}${r.sum?`スタンプは合わせて${r.sum}回。`:''}届いた上半分の枚数が、そのまま人数です。`;
 $('kinds').hidden=!r.sum;$('kinds').replaceChildren(...kindRows(r));$('air').hidden=KAI.closed&&!n;$('sh').setAttribute('aria-checked',!!KAI.share);
 $('kids').textContent=KAI.kids.length?`この会から生まれた会：${KAI.kids.map(x=>`「${x.title}」${x.host} さん`).join('、')}`:'';$('mytix').hidden=KAI.closed;$('post').hidden=KAI.closed||T()>=KAI.gate;$('msg').textContent=msg();$('a-next').hidden=!KAI.closed;$('a-poster').hidden=!n;gate()}
function gate(){$('gate').hidden=KAI.closed;const early=T()<KAI.open,shut=T()>=KAI.gate;$('g-t').textContent=shut?`入場は ${until(KAI)} で締めました`:early?`${day(KAI.open)!==day(T())?md(KAI.open):''}${hm(KAI.open)} から入れます`:`入場は ${until(KAI)} まで`;$('g-s').textContent=`入った人は、${md(KAI.dawn)}${hm(KAI.dawn)} までお礼を押せます。`;$('open').hidden=!early;$('more').hidden=early;$('more').textContent=shut?'1時間あける':'1時間のばす';$('more').disabled=Math.max(KAI.gate,T())+36e5>KAI.at+12*36e5}
$('more').onclick=()=>say({t:'more'});$('open').onclick=()=>say({t:'open'});
const copy=(b,text,label)=>async()=>{let ok=true;try{await navigator.clipboard.writeText(text())}catch{ok=false}b.textContent=ok?'コピーしました':'コピーできませんでした。文を長押ししてください';setTimeout(()=>b.textContent=label,1800)};
$('copy').onclick=copy($('copy'),msg,'この文をコピー');$('hostlink').onclick=copy($('hostlink'),()=>`${location.origin}/k/${ID}#h=${host}`,'主催者用リンクをコピー');
let sure=0;$('del').onclick=async()=>{if(Date.now()-sure>5000){sure=Date.now();$('del').textContent='もう一度押すと、消えて戻せません';setTimeout(()=>$('del').textContent='この会を取り消す',5000);return}
 const r=await fetch('/api/kai/'+ID,{method:'DELETE',headers:{authorization:'Bearer '+host}}).catch(()=>null);if(r?.ok){hear({t:'gone'})}else $('del').textContent='取り消せませんでした'};
$('a-poster').onclick=async()=>{save();await linkPic(true);save();poster({t:'own',k:entry(ID)})};

// ── 会場に映す ───────────────────────────
// 数字は、スタンプが押された瞬間に増える。人が多くて絵が追いつかない間は、届いた数をそのまま出す。減ることはない
// 節目の歓声：10人ごとと、満員になった瞬間。画面を開いた時点の人数では鳴らさない。締めくくりは翌朝8時に自動でするので、鳴らさない
let mile=null;const cheer=n=>{const v=[n/10|0,KAI.full?1:0];if(mile&&!KAI.closed&&(v[0]>mile[0]||v[1]>mile[1]))voice('hey');mile=v};
let airMax=KIND.map(()=>0);const airNum=()=>{const r=num((P2&&!P2.lag?P2.list.map(p=>p.l):stubs.map(q=>q.l)));airMax=r.all=r.all.map((v,k)=>Math.max(v,airMax[k]));r.n=stubs.length;cheer(r.n);const was=$('l-n').textContent;$('l-t').textContent=KAI.title;$('l-s').textContent=KAI.host+' さんの会';$('l-num').hidden=!r.n;$('l-n').textContent=r.n;$('l-wait').hidden=!!r.n;$('l-cv').setAttribute('aria-label',heapName(r.n));
 const pop=e=>{if(!still.matches)e.animate([{transform:'scale(1.13)'},{transform:'scale(1.13)',offset:.4},{transform:'none'}],{duration:120})};if(r.n&&was&&was!==String(r.n))pop($('l-num'));
 const old=new Map([...$('l-k').children].map(d=>[d.dataset.t,d]));$('l-k').replaceChildren(...rows(r).map(([t,,c])=>{let d=old.get(t);if(!d){d=el('div');d.dataset.t=t;d.append(el('span','',t),el('b'))}const b=d.lastChild;if(b.textContent!==String(c)){if(b.textContent)pop(b);b.textContent=c}return d}))};
let lock=null;const awake=async on=>{try{if(on){if(!document.hidden)lock=await navigator.wakeLock?.request('screen')}else{await lock?.release();lock=null}}catch{}};
async function onair(){const d=DESIGNS[KAI.d];stageOf(d);await load(d,KAI.title+KAI.host+KIND.map(k=>k[0]).join(''));if(view!=='live')return;$('l-pic').replaceChildren(thumb(d,opt(KAI),720));$('l-w').textContent=T()<KAI.open?`${hm(KAI.open)} から入れます`:T()<KAI.gate&&!KAI.closed?'リンクを開いて、もぎって入ってください':'';
 if(!P2){P2=Pile($('l-cv'),{pad:()=>{const a=$('v-live').getBoundingClientRect(),b=$('l-box').getBoundingClientRect();return[b.top-a.top,a.bottom-b.bottom]}});P2.onChange=()=>{if(view==='live')airNum()}}P2.set(mineP());mile=null;airNum();awake(true);stir()}
let stirT=0;const stir=()=>{$('v-live').classList.add('mv');clearTimeout(stirT);stirT=setTimeout(()=>$('v-live').classList.remove('mv'),2600)};$('v-live').onpointermove=$('v-live').onpointerdown=stir;
$('l-full').hidden=!document.documentElement.requestFullscreen;$('l-full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});
addEventListener('fullscreenchange',()=>$('l-full').textContent=document.fullscreenElement?'全画面をやめる':'全画面にする');
$('l-snd').onclick=()=>$('snd').onclick();
const offair=()=>{awake(false);if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})};

// ── 外の人に見せるページ ──────────────────────
let P5=null;async function see(){const k=SEE,d=DESIGNS[k.d],n=k.st.length;stageOf(d);await load(d,k.title+k.host);if(view!=='see')return;$('s-t').textContent=k.title;$('s-d').textContent=`${ymd(k.at)}　${k.host} さんの会`;$('s-cv').hidden=!n;$('s-pic').hidden=!!n;
 if(n){(P5||=Pile($('s-cv'))).set(pack(k,'',k.st));$('s-cv').setAttribute('aria-label',heapName(n))}else $('s-pic').replaceChildren(thumb(d,{title:k.title,host:k.host,date:md(k.at)+hm(k.at)},700));
 const r=num(k.st);$('s-num').hidden=n<2;$('s-n').textContent=n;$('s-k').replaceChildren(...kindRows(r));$('s-k').hidden=!r.sum}

// ── ためる ────────────────────────────
const ent=([id,b])=>({id,d:b.k.d,title:b.k.title,host:b.k.host,at:b.k.at,date:ymd(b.k.at),n:b.host?(b.st||[]).length||b.k.people||0:b.k.closed?b.k.people:0,st:b.st||[],share:!!b.k.share,show:b.k.show||'',ogv:b.k.ogv||0,closed:b.k.closed,taps:b.taps||[],no:b.no||0,e:b.edge,up:b.k.up,kids:b.k.kids||[],own:!!b.host});
const entries=()=>Object.entries(bookOf()).map(ent).sort((a,b)=>b.at-a.at),entry=id=>entries().find(x=>x.id===id);
const oOf=k=>({title:k.title,host:k.host,date:k.date,taps:k.taps,no:k.no}),pic=(k,w)=>k.own?thumb(DESIGNS[k.d],oOf(k),w):thumb(DESIGNS[k.d],oOf(k),w,'body',k.e);
async function refresh(){const b=bookOf(),want=Object.entries(b).filter(([,v])=>v.host&&!v.st||Date.now()-v.seen>(v.k.closed?864e5:6e4)).sort((x,y)=>y[1].k.at-x[1].k.at).slice(0,12);if(!want.length)return false;
 const got=await Promise.all(want.map(([id,v])=>fetch('/api/kai/'+id+(v.host?'/record':''),v.host?{headers:{authorization:'Bearer '+LS.get('host:'+id)}}:{}).then(r=>r.ok?r.json():null).catch(()=>null)));const n=bookOf();got.forEach((k,i)=>{const id=want[i][0];if(k&&n[id]){if(k.st)n[id].st=k.st;n[id].k=slim(k.st?k.k:k);n[id].seen=Date.now()}});LS.set('book',n);return got.some(Boolean)}
const ownP=L=>{const o=[];for(const k of L.slice().reverse())o.push(...pack(k,k.id,k.st,o.length));return bundle(o)},nf=n=>n.toLocaleString('ja-JP'),tabaName=n=>heapName(nf(n))+(tabaN(n)?`。100枚の束が${tabaN(n)}つ`:''),joinP=L=>L.slice().reverse().map((k,i)=>({k,id:k.id,no:k.no||1,l:'',i,body:{edge:k.e,taps:k.taps,no:k.no}}));
const stat=(e,L)=>e.replaceChildren(...L.filter(x=>x[1]).map(([t,v,u])=>{const d=el('div'),n=el('dd','',nf(v));n.append(el('small','',u));d.append(el('dt','',t),n);return d}));let P3=null,P4=null;
async function keep(again){const L=entries(),own=L.filter(k=>k.own),mineL=L.filter(k=>!k.own),all=own.flatMap(k=>k.st),r=num(all);if(KAI)stageOf(DESIGNS[KAI.d]);else if(L[0])stageOf(DESIGNS[L[0].d]);
 $('mk').hidden=!own.length;$('jk').hidden=!!own.length&&!mineL.length;$('k-h').textContent=mineL.length?`入った会の半券　${mineL.length}枚`:'半券帳';$('k-none').hidden=!!mineL.length;$('poster').hidden=!mineL.some(k=>k.share);$('k-t').hidden=!L.length;$('m-cv').hidden=$('m-poster').hidden=!all.length;$('j-cv').hidden=!mineL.length;
 stat($('m-n'),[['開いた会',own.length,'回'],['来た人（のべ）',r.n,'人'],['もらったスタンプ',r.sum,'回'],['ここから生まれた会',own.reduce((a,k)=>a+k.kids.length,0),'回']]);$('m-k').replaceChildren(...kindRows(r));$('m-k').hidden=!r.sum;
 stat($('j-n'),mineL.length?[['入った会',mineL.length,'回'],['押したスタンプ',mineL.reduce((a,k)=>a+k.taps.length,0),'回']]:[]);
 await Promise.all(L.map(k=>load(DESIGNS[k.d],k.title+k.host)));if(view!=='keep')return;
 if(all.length){(P3||=Pile($('m-cv'),{onHit:p=>p.id&&detail(p.id)})).set(ownP(own));$('m-cv').setAttribute('aria-label',tabaName(all.length))}if(mineL.length){(P4||=Pile($('j-cv'),{onHit:p=>detail(p.id)})).set(joinP(mineL));$('j-cv').setAttribute('aria-label',heapName(mineL.length))}
 tree(L);if(again!==true&&await refresh()&&view==='keep')keep(true)}
// 数字は、絵とは別に、会ごと・種類ごとの表で持ち出せる
function csv(){const q=v=>{v=String(v??'');if(/^[=+\-@\t]/.test(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v},own=entries().filter(k=>k.own);
 const R=[['日付','題名','開いた人','来た人','スタンプ合計',...KIND.map(k=>k[0]+'（人）'),...KIND.map(k=>k[0]+'（回）'),'ここから生まれた会','締めくくり'],...own.map(k=>{const r=num(k.st);return[ymd(k.at),k.title,k.host,r.n,r.sum,...r.ppl,...r.all,k.kids.length,k.closed?'済み':'まだ']})];return '\ufeff'+R.map(r=>r.map(q).join(',')).join('\r\n')+'\r\n'}
const saveAs=(blob,name)=>{const a=el('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2e4)};
$('csv').onclick=()=>saveAs(new Blob([csv()],{type:'text/csv;charset=utf-8'}),'半券の数字.csv');
$('m-poster').onclick=()=>poster({t:'owns',L:entries().filter(k=>k.own&&k.st.length)});
function tree(L){const ghost=(t,h)=>{const li=el('li'),n=el('div','node'),s=el('span');s.append(el('b','',t),el('span','',h+' さん'));n.append(el('span','void'),s);li.append(n);return li};
 const node=k=>{const li=el('li'),b=el('button','node'),t=el('span');t.append(el('b','',k.title),el('span','',(k.own?'わたしが開いた会':k.host+' さん')+(k.n?`　${k.n}人`:'')));b.append(pic(k,156),t);b.id='t-'+k.id;b.onclick=()=>detail(k.id);li.append(b);
  const own=L.filter(x=>x.up?.id===k.id).reverse(),kids=[...own.map(node),...k.kids.filter(x=>!own.some(o=>o.title===x.title&&o.host===x.host)).map(x=>ghost(x.title,x.host))];if(kids.length){const u=el('ul');u.append(...kids);li.append(u)}return li};
 const roots=new Map();for(const k of L){if(k.up&&L.some(x=>x.id===k.up.id))continue;const key=k.up?k.up.id:k.id;if(!roots.has(key))roots.set(key,k.up?{up:k.up,kids:[]}:k);if(k.up)roots.get(key).kids.push(k)}
 $('tree').replaceChildren(...[...roots.values()].map(r=>{if(!r.up||r.id)return node(r);const li=ghost(r.up.title,r.up.host),u=el('ul');u.append(...r.kids.map(node));li.append(u);return li}))}
function detail(id){const k=entry(id),b=$('d-b'),r=num(k.st),c=k.st.length?mk(900,640):pic(k,520),h=el('h3','',k.title),u=el('ul');c.className=k.st.length?'big heap':'big';if(k.st.length)heap(c.getContext('2d'),pack(k,k.id,k.st),0,0,900,640);h.id='d-h';h.style.cssText='text-align:center;margin-top:18px;font-size:22px';u.id='parts';
 [['開いた人',k.host+' さん'],['日',k.date],['集まった人',k.n?k.n+'人':''],['もらったスタンプ',r.sum?r.sum+'回':''],...rows(r).map(([t,p,n])=>['　'+t,`${p}人・${n}回`]),['押したスタンプ',!k.own&&k.taps.length?k.taps.length+'回':''],['もとになった会',k.up?.title],['ここから生まれた会',k.kids.map(x=>x.title).join('、')]].filter(x=>x[1]).forEach(([l,v])=>{const i=el('li');i.append(el('span','',l),el('b','',v));u.append(i)});
 const v=el('button','key wide','シェアする'),g=el('a','txt lnk','この会のページ');v.id='one';v.style.marginTop='16px';v.hidden=k.own?!k.st.length:!k.share;v.onclick=()=>poster({t:k.own?'own':'one',k});g.href='/k/'+k.id;const row=el('div','row');row.append(g);b.replaceChildren(c,h,u,v,row);open_()}
const open_=()=>{if(!$('dlg').open)$('dlg').showModal();$('dlg').scrollTop=0};$('d-x').onclick=()=>$('dlg').close();$('dlg').onclick=e=>{if(e.target===$('dlg'))$('dlg').close()};

// ── シェアする ───────────────────────────
// 投稿は 4:5、ストーリーズは 9:16。上下の、アプリの部品がかぶる所には文字を置かない
const lines=(x,f,size,X,y,lh)=>{f.forEach((l,i)=>x.fillText(l,X,y+i*size*lh));return y+(f.length-1)*size*lh};
function art(job,story){const W=1080,H=story?1920:1350,T0=story?300:112,B=story?1560:1262,c=mk(W,H),x=c.getContext('2d'),k=job.k||job.L[0],d=DESIGNS[k.d],F=(w,s)=>x.font=`${w} ${s}px ${UI}`;x.fillStyle=d.stage;x.fillRect(0,0,W,H);
 let head,sub,big='',L=null,r=null;
 if(job.t==='one'){head=k.title;sub=k.closed&&k.n>1?`${k.host} さんの会に、${k.n}人といっしょに。`:`${k.host} さんの会に行きました。`}
 if(job.t==='own'){head=k.title;sub=`${k.date}　${k.host} さんの会`;L=pack(k,k.id,k.st);r=num(k.st)}
 if(job.t==='set'){head=`半券 ${job.L.length}枚`;sub=`${new Set(job.L.map(q=>q.host)).size}人の会に行きました。`;L=joinP(job.L)}
 if(job.t==='owns'){head=`会を${job.L.length}回、開きました`;sub='来てくれた人の半券が、ここにあります。';L=ownP(job.L);r=num(job.L.flatMap(q=>q.st))}
 x.textBaseline='alphabetic';x.textAlign='left';const f=fit(x,`900 $ ${UI}`,head,936,230);F(900,f.s);const hy=T0+f.s*.5,ey=hy+(f.L.length-1)*f.s*1.2,sy=ey+68;
 const by=r?B-40:B,top=sy+34,bot=r?by-(rows(r).length>4?256:rows(r).length>2?208:176):by+(story?60:40);
 if(L)heap(x,L,-30,top,W+60,bot-top);else{const p=pic(k,820),q=Math.min(1,(bot-top)/p.height*.94);x.save();x.translate(W/2,(top+bot)/2);x.rotate(-.045);x.shadowColor='#0006';x.shadowBlur=34;x.shadowOffsetY=18;x.drawImage(p,-p.width*q/2,-p.height*q/2,p.width*q,p.height*q);x.restore()}
 x.fillStyle=d.on;F(900,f.s);lines(x,f.L,f.s,72,hy,1.2);F(700,34);x.fillText(sub,72,sy);
 if(r){const N=nf(r.n);let z=168;F(900,z);while(x.measureText(N).width>400)F(900,z-=4);x.fillText(N,66,by);const nw=x.measureText(N).width;F(900,56);x.fillText('人',66+nw+12,by);if(job.t==='owns'){F(900,40);x.fillText('のべ',72,by-z*.86)}const R=rows(r),a=R.length*48;F(900,36);const rw=Math.max(...R.map(q=>x.measureText(nf(q[2])+'回').width),0);R.forEach(([t,,n],i)=>{const y=by-a+48*(i+1)-2;x.textAlign='right';F(900,36);x.fillText(nf(n)+'回',1008,y);F(700,30);x.fillText(t,1008-rw-18,y)});x.textAlign='left'}
 return c}
// リンクの絵 1200×630。左に題名、右に半券。左下は X が題名を重ねるので空ける
function cardPic(k,L){const c=mk(1200,630),x=c.getContext('2d'),d=DESIGNS[k.d];x.fillStyle=d.stage;x.fillRect(0,0,1200,630);
 if(L.length)heap(x,L,540,-10,700,650);else{const p=thumb(d,opt(k),470);x.save();x.translate(900,345);x.rotate(.07);x.shadowColor='#0006';x.shadowBlur=30;x.shadowOffsetY=16;x.drawImage(p,-p.width/2,-p.height/2);x.restore()}
 x.fillStyle=d.on;x.textBaseline='alphabetic';const f=fit(x,`900 $ ${UI}`,k.title,470,280);x.font=`900 ${f.s}px ${UI}`;const e=lines(x,f.L,f.s,64,90+f.s*.7,1.2);x.font=`700 30px ${UI}`;x.fillText(k.host+' さんの会',64,e+66);x.fillText(md(k.at)+hm(k.at),64,e+110);return c}
const linkOf=k=>k?.share&&k.show?`${location.origin}/s/${k.show}${k.ogv>1?'?v='+k.ogv:''}`:'';
const words4=j=>j.t==='one'?`「${j.k.title}」に行ってきました。`:j.t==='own'?`「${j.k.title}」を開きました。${j.k.st.length}人が来てくれました。`:j.t==='set'?`半券が${j.L.length}枚になりました。`:`会を${j.L.length}回開いて、のべ${nf(j.L.reduce((a,k)=>a+k.st.length,0))}人が来てくれました。`;
async function poster(job){const L=job.L||[job.k];await Promise.all(L.map(k=>load(DESIGNS[k.d],k.title+k.host+KIND.map(q=>q[0]).join('')+'半券枚人といっしょに会を回開きました来てくれたのがここあります行のべ（）0123456789年月日、。')));
 const b=$('d-b'),h=el('h3','','シェアする'),seg=el('div','seg'),im=el('img'),go=el('button','key wide','画像をシェア'),link=linkOf(job.k),X=el('a','key line wide lnk','X に投稿'),sv=el('button','key line wide','画像を保存'),cap=el('p','cap');h.id='d-h';im.id='pic';im.alt=words4(job);go.id='p-go';X.id='p-x';sv.id='p-sv';cap.id='p-cap';
 X.target='_blank';X.rel='noopener';X.href=`https://x.com/intent/tweet?text=${encodeURIComponent(words4(job))}${link?'&url='+encodeURIComponent(link):''}`;
 let file=null;const draw=async story=>{file=null;[...seg.children].forEach((q,i)=>q.setAttribute('aria-pressed',!!i===story));const c=art(job,story);im.src=c.toDataURL('image/jpeg',.92);im.className=story?'story':'';const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.92));file=new File([blob],story?'hanken-story.jpg':'hanken.jpg',{type:'image/jpeg'});let can=false;try{can=!!navigator.canShare?.({files:[file]})}catch{}go.hidden=!can;
  cap.textContent=(can?'Instagram は「画像をシェア」から選びます。出てこないときは、画像を長押しして保存し、Instagram で選んでください。':'Instagram には、保存した画像を投稿してください。')+(link?'':' X にも、保存した画像を付けてください。')};
 [['投稿',false],['ストーリーズ',true]].forEach(([t,v],i)=>{const q=el('button','',t);q.id='p-'+(i?'story':'feed');q.onclick=()=>draw(v);seg.append(q)});
 go.onclick=()=>{if(file)navigator.share({files:[file]}).catch(()=>{})};sv.onclick=()=>{if(file)saveAs(file,file.name)};
 const box=el('div','acts');box.append(go,X,sv);b.replaceChildren(h,seg,im,box,cap);await draw(false);open_()}
$('poster').onclick=()=>poster({t:'set',L:entries().filter(k=>!k.own&&k.share)});

// ── 画面の切り替え ───────────────────────
const V={issue,enter:()=>setup(),arrive,live:onair,see,keep,none(){$('none-t').textContent=gone?'この会は取り消されました。':'この会は見つかりませんでした。リンクを確かめてください。'}};let view='';
function show(){const h=location.hash.slice(1);if(/(^|&)(hakko|h)=/.test(h)){location.reload();return}const home=SEE?'see':OUT?'none':ID?(KAI&&!gone?(host?'arrive':'enter'):'none'):allowed()?'issue':'keep',go=h==='try'&&home==='arrive'&&!KAI.closed,v=h==='issue'||h==='keep'?h:h==='live'&&home==='arrive'?h:go?'enter':home;if(view==='live'&&v!=='live')offair();document.documentElement.classList.toggle('air',v==='live');document.querySelector('footer').hidden=v==='see';trial=go;if(go)fresh();if($('dlg').open)$('dlg').close();view=v;
 for(const x in V)$('v-'+x).classList.toggle('on',x===v);$('n-this').hidden=!ID||!KAI||gone;$('n-issue').hidden=!allowed();$('n-keep').hidden=OUT&&!Object.keys(bookOf()).length;const cur=v==='issue'?'n-issue':v==='keep'?'n-keep':'n-this';document.querySelectorAll('nav a').forEach(a=>a.id===cur?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));could=KAI?canTear():false;V[v]();net();scrollTo(0,0)}
addEventListener('hashchange',show);let rs=0;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(view==='enter'){size();if(!G)tex();wake()}for(const p of[P1,P2,P3,P4,P5])p?.size()},60)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(view==='live')awake(true);wake();if(KAI&&!KAI.closed){tries=0;dial()}}});addEventListener('online',()=>{tries=0;dial()});
$('cv').addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(A.raf);A.raf=0});$('cv').addEventListener('webglcontextrestored',()=>location.reload());
$('net').hidden=true;show();dial();
