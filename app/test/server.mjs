// サーバの試験。node test/server.mjs <URL> <発行用の鍵>
const B=process.argv[2],KEY=process.argv[3],H=3600e3;let ok=0,ng=0;
const t=(n,c,x='')=>{c?ok++:ng++;if(!c)console.log('FAIL',n,x)};
const post=(b,o=B)=>fetch(B+'/api/kai',{method:'POST',headers:{'content-type':'application/json',origin:o},body:JSON.stringify(b)}).then(async r=>({s:r.status,...await r.json().catch(()=>({}))}));
const hex=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
const edge=Array.from({length:64},(_,i)=>Math.sin(i)*.9);
class C{constructor(id,hi,origin=B){this.q=[];this.w=new WebSocket(`${B.replace('http','ws')}/api/kai/${id}/ws`,{headers:{origin}});this.closed=new Promise(r=>this.w.onclose=e=>r(e.code));this.w.onerror=()=>{};this.w.onopen=()=>this.say(hi);this.w.onmessage=e=>this.q.push(e.data==='pong'?{t:'pong'}:JSON.parse(e.data))}
 say(m){this.w.send(typeof m==='string'?m:JSON.stringify(m))}
 async get(type,ms=4000){const end=Date.now()+ms;while(Date.now()<end){const i=this.q.findIndex(m=>m.t===type);if(i>=0)return this.q.splice(i,1)[0];await new Promise(r=>setTimeout(r,20))}return null}}
const api0=(p,k)=>fetch(B+p,{headers:{origin:B,authorization:'Bearer '+k}}).then(r=>r.json());const made=[];const mk=async(o={})=>{const r=await post({d:1,title:'試験の会',host:'係',at:Date.now(),key:KEY,...o});if(r.id)made.push(r);return r};
// 発行の門
t('鍵なしは発行できない',(await post({d:1,title:'x',host:'y',at:Date.now()})).s===403);
t('違う鍵は発行できない',(await post({d:1,title:'x',host:'y',at:Date.now(),key:'nope'})).s===403);
t('よそのページからは発行できない',(await post({d:1,title:'x',host:'y',at:Date.now(),key:KEY},'https://evil.example')).s===403);
const a=await mk({title:'<img src=x onerror=alert(1)> 長い長い長い長い長い題名'});t('発行できる',!!a.id&&a.token?.length===32,JSON.stringify(a));
const info=await fetch(B+'/api/kai/'+a.id).then(r=>r.json());t('題名は24字まで',[...info.title].length<=24);t('鍵は外に出ない',!('tok'in info));t('終わる前は人数を出さない',info.people===null);
const html=await fetch(B+'/k/'+a.id).then(r=>r.text());t('題名のタグは無害',!html.includes('<img src=x'),'');
t('無い会は404',(await fetch(B+'/k/aaaaaaaaaa')).status===404);
// 入場・人数・スタンプ
const host=new C(a.id,{t:'hi',host:a.token}),h0=await host.get('host');t('主催者として入れる',h0?.stubs.length===0);
const m1=hex(),p1=new C(a.id,{t:'hi',me:m1});t('参加者として入れる',(await p1.get('me'))?.mine===null);
p1.say({t:'put',edge,taps:[]});const o1=await p1.get('ok');t('1人目',o1?.no===1);const s1=await host.get('stub');t('主催者に届く',s1?.s.no===1&&s1.s.edge.length===64);t('主催者に端末の番号は渡らない',!JSON.stringify(s1).includes(m1));
p1.say({t:'put',edge,taps:[0,0,0,1,2,3,3,3,3]});await p1.get('ok');const s2=await host.get('stub');t('9回押しても同じ1人',s2?.s.no===1&&s2.s.taps.length===9);
const p1b=new C(a.id,{t:'hi',me:m1});t('開き直しても続きから',(await p1b.get('me'))?.mine?.taps.length===9);
const many=await Promise.all(Array.from({length:30},async()=>{const c=new C(a.id,{t:'hi',me:hex()});await c.get('me');c.say({t:'put',edge,taps:[3]});return(await c.get('ok'))?.no}));t('同時に30人来ても番号が重ならない',new Set(many).size===30&&Math.max(...many)===31,many.join());
const h2=new C(a.id,{t:'hi',host:a.token});t('主催者の画面は31人',(await h2.get('host'))?.stubs.length===31);
h2.say({t:'put',edge,taps:[]});t('発行した人はちぎれない',await h2.get('ok',500)===null);
p1.say({t:'more'});t('参加者は延ばせない',await p1.get('k',500)===null);
host.q=[];host.say({t:'more'});const k1=await host.get('k');t('1時間のびる',k1&&k1.k.gate-info.gate===H);t('参加者にも伝わる',(await p1.get('k'))?.k.gate===k1?.k.gate);
p1.say('ping');t('生存確認に返事',!!await p1.get('pong'));
const bad=new C(a.id,{t:'hi',host:'0'.repeat(32)});t('違う合鍵は切られる',await bad.closed===1008);
const big=new C(a.id,{t:'hi',me:hex()});await big.get('me');big.say('x'.repeat(5000));t('大きすぎる送信は切られる',await big.closed===1009);
const evil=new C(a.id,{t:'hi',me:hex()},'https://evil.example');t('よそのページからはつなげない',await Promise.race([evil.closed.then(()=>evil.q.length===0),new Promise(r=>setTimeout(()=>r(evil.q.length===0),1500))]));
const odd=new C(a.id,{t:'hi',me:hex()});await odd.get('me');odd.say({t:'put',edge:[1,2],taps:[]});odd.say('{');odd.say({t:'put',edge:edge.map(()=>9),taps:[]});t('壊れた半券は数えない',await odd.get('ok',500)===null);
// 定員
const fu=await mk({title:'満員の会'}),fh=new C(fu.id,{t:'hi',host:fu.token});await fh.get('host');const early=new C(fu.id,{t:'hi',me:hex()}),wait=new C(fu.id,{t:'hi',me:hex()});await early.get('me');await wait.get('me');early.say({t:'put',edge,taps:[]});await early.get('ok');
for(let i=0;i<98;i+=14)await Promise.all(Array.from({length:Math.min(14,98-i)},async()=>{const c=new C(fu.id,{t:'hi',me:hex()});await c.get('me');c.say({t:'put',edge,taps:[1]});const o=await c.get('ok');c.w.close();return o?.no}));
const fk=await wait.get('k');t('99人目で、待っている人にも満員が伝わる',fk?.k.full===true,JSON.stringify(fk));t('主催者にも伝わる',(await fh.get('k'))?.k.full===true);
wait.say({t:'put',edge,taps:[]});t('100人目は入れない',(await wait.get('late'))?.k.full===true&&await wait.get('ok',400)===null);
early.say({t:'put',edge,taps:[2,2]});t('満員でも、入った人はお礼を押せる',(await early.get('ok'))?.n===2);
const fr=await api0(`/api/kai/${fu.id}/record`,fu.token);t('記録は99人ちょうど',fr.st?.length===99);t('空きのある会は満員ではない',(await fetch(B+'/api/kai/'+a.id).then(r=>r.json())).full===false);
// 時刻
const f=await mk({at:Date.now()+5*H}),pf=new C(f.id,{t:'hi',me:hex()});await pf.get('me');pf.say({t:'put',edge,taps:[]});t('始まる前は入れない',!!await pf.get('late'));
const hf=new C(f.id,{t:'hi',host:f.token});await hf.get('host');hf.say({t:'open'});await pf.get('k');pf.say({t:'put',edge,taps:[]});t('いま開けると入れる',(await pf.get('ok'))?.no===1);
const l=await mk({at:Date.now()-4*H}),pl=new C(l.id,{t:'hi',me:hex()});await pl.get('me');pl.say({t:'put',edge,taps:[]});t('3時間たつと入れない',!!await pl.get('late'));
const hl=new C(l.id,{t:'hi',host:l.token});await hl.get('host');hl.say({t:'more'});const kl=await hl.get('k');t('締めたあとに1時間あけられる',kl&&kl.k.gate>Date.now()+.9*H);await pl.get('k');pl.say({t:'put',edge,taps:[]});t('あけたら入れる',(await pl.get('ok'))?.no===1);
// つながり
const c1=await post({d:2,title:'次の会',host:'一人目',at:Date.now(),up:a.id,me:m1});t('半券があれば、鍵なしで次の会を開ける',!!c1.id,JSON.stringify(c1));if(c1.id)made.push(c1);
t('半券が無い人は開けない',(await post({d:2,title:'次の会',host:'だれか',at:Date.now(),up:a.id,me:hex()})).s===403);
const kid=await fetch(B+'/api/kai/'+a.id).then(r=>r.json());t('もとの会に、生まれた会が載る',kid.kids?.[0]?.title==='次の会'&&!('id'in kid.kids[0]));
// 記録・外に見せるページ・リンクの絵
const api=(p,o={})=>fetch(B+p,{...o,headers:{origin:B,...o.headers}}),bear=k=>({authorization:'Bearer '+k});
const s0=await mk({title:'見せる会',share:true}),s1i=await api('/api/kai/'+s0.id).then(r=>r.json());t('見せる会には別の番号',!!s1i.show&&s1i.show!==s0.id&&s1i.share===true,JSON.stringify(s1i).slice(0,200));
t('印のない会は見せない',(await api('/api/kai/'+a.id).then(r=>r.json())).share===false);
const sp=new C(s0.id,{t:'hi',me:hex()});await sp.get('me');sp.say({t:'put',edge,taps:[0,0,2,4,5,-1]});await sp.get('ok');
t('合鍵なしで記録は読めない',(await api(`/api/kai/${s0.id}/record`)).status===403);t('違う合鍵でも読めない',(await api(`/api/kai/${s0.id}/record`,{headers:bear(a.token)})).status===403);
const rec=await api(`/api/kai/${s0.id}/record`,{headers:bear(s0.token)}).then(r=>r.json());t('記録は1人74文字',rec.st?.length===1&&/^[0-9a-f]{74}$/.test(rec.st[0])&&rec.st[0].slice(64)==='0200010001',JSON.stringify(rec.st));
const sh=await api('/s/'+s1i.show),sb=await sh.text();t('外の人のページ',sh.status===200&&sb.includes('見せる会'));t('外のページに会の番号・合鍵は無い',!sb.includes(s0.id)&&!sb.includes(s0.token));
t('締める前は半券も出さない',!sb.includes(rec.st[0]));t('外の番号では入場できない',(await fetch(B+'/k/'+s1i.show)).status===404&&(await api('/api/kai/'+s1i.show)).status===404);
const jpg=new Uint8Array(2000);jpg.set([0xff,0xd8,0xff,0xe0]);jpg.set([0xff,0xd9],1998);const og=(k,b,h={})=>api(`/api/kai/${s0.id}/og`,{method:'PUT',headers:{...bear(k),'content-type':'image/jpeg',...h},body:b});
t('他人はリンクの絵を変えられない',(await og(a.token,jpg)).status===403);t('よそのページからは変えられない',(await og(s0.token,jpg,{origin:'https://evil.example'})).status===403);
t('JPEG以外は断る',(await og(s0.token,new TextEncoder().encode('<svg onload=alert(1)>'))).status>=400);t('大きすぎる絵は断る',(await og(s0.token,(()=>{const z=new Uint8Array(500e3);z.set([0xff,0xd8,0xff,0xe0]);return z})())).status>=400);
t('絵が無い間は絵柄の絵',(await api(`/og/s/${s1i.show}.jpg`)).status===200);const o2=await og(s0.token,jpg);t('主催者は絵を置ける',o2.status===200&&(await o2.json()).ogv>=1);const og2=await api(`/og/s/${s1i.show}.jpg`);t('置いた絵が返る',og2.headers.get('content-type')==='image/jpeg'&&(await og2.arrayBuffer()).byteLength===2000);
t('他人は公開を切れない',(await api(`/api/kai/${s0.id}/share?on=0`,{method:'PUT',headers:bear(a.token)})).status===403);t('主催者は切れる',(await api(`/api/kai/${s0.id}/share?on=0`,{method:'PUT',headers:bear(s0.token)})).status===200);
t('切ると外のページも絵も消える',(await api('/s/'+s1i.show)).status===404&&(await api(`/og/s/${s1i.show}.jpg`)).status===404);t('入場はそのまま',(await fetch(B+'/k/'+s0.id)).status===200);
await api(`/api/kai/${s0.id}/share?on=1`,{method:'PUT',headers:bear(s0.token)});t('もどせる',(await api('/s/'+s1i.show)).status===200);globalThis.SHOW=s1i.show;
// 取り消し
const del=(x,tok,o=B)=>fetch(B+'/api/kai/'+x,{method:'DELETE',headers:{origin:o,authorization:'Bearer '+tok}}).then(r=>r.status);
t('違う合鍵では消せない',await del(a.id,'0'.repeat(32))===403);
for(const m of made.reverse())t('消せる',await del(m.id,m.token)===200);
t('消えている',(await fetch(B+'/k/'+a.id)).status===404);t('取り消すと外のページも消える',(await fetch(B+'/s/'+SHOW)).status===404);
console.log(`PASS ${ok} FAIL ${ng}`);process.exit(ng?1:0);
