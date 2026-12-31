// ── 手元に残すもの ─────────────────────────
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const still=matchMedia('(prefers-reduced-motion:reduce)');
const LS={get(k){try{return JSON.parse(localStorage.getItem('hanken:'+k))}catch{return null}},set(k,v){try{localStorage.setItem('hanken:'+k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem('hanken:'+k)}catch{}}};
const HEX=/^[0-9a-f]{32}$/,ID=(location.pathname.match(/^\/k\/([a-z2-9]{10})$/)||[])[1]||'';
let me=LS.get('me');if(!HEX.test(me||'')){me=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');LS.set('me',me)}
// 発行用リンク（#hakko=…）と主催者用リンク（#h=…）は、覚えたら URL から消す
{const h=new URLSearchParams(location.hash.slice(1));let hit=0;if(h.get('hakko')){LS.set('key',h.get('hakko'));hit=1}if(ID&&HEX.test(h.get('h')||'')){LS.set('host:'+ID,h.get('h'));hit=1}if(hit)history.replaceState(null,'',location.pathname)}
// /s/… は、外の人に見せるページ。会の番号は入っていないので、ここからは入場できない
const BOOT=JSON.parse($('boot').textContent.trim()||'null'),SEE=BOOT?.see?BOOT:null,OUT=location.pathname.startsWith('/s/');
let KAI=SEE?null:BOOT,skew=KAI?KAI.now-Date.now():0,host=(ID&&LS.get('host:'+ID))||'',gone=false;
const T=()=>Date.now()+skew,bookOf=()=>LS.get('book')||{},mineRec=ID?bookOf()[ID]:null;
const S={p:KAI,torn:!!mineRec?.torn,edge:mineRec?.edge||edgeFrom(Math.random()*65535|0),taps:mineRec?.taps||[],no:mineRec?.no||0,ok:mineRec?.ok||0};

// ── 日時は、いつも日本時間 ──────────────────────
const J=t=>new Date(t+9*36e5),two=n=>String(n).padStart(2,'0'),day=t=>Math.floor((t+9*36e5)/864e5);
const hm=t=>J(t).getUTCHours()+':'+two(J(t).getUTCMinutes()),md=t=>`${J(t).getUTCMonth()+1}月${J(t).getUTCDate()}日（${'日月火水木金土'[J(t).getUTCDay()]}）`,ymd=t=>`${J(t).getUTCFullYear()}年${J(t).getUTCMonth()+1}月${J(t).getUTCDate()}日`;
const until=k=>(day(k.gate)!==day(k.at)?'翌':'')+hm(k.gate);
const opt=(k,o={})=>({title:k.title,host:k.host,date:md(k.at)+hm(k.at),until:until(k),...o});
// trial：主催者が自分の券をためす間だけ true。サーバには何も送らない
let trial=false;const canTear=()=>!S.torn&&(trial||!KAI.closed&&!KAI.full&&T()>=KAI.open&&T()<KAI.gate);
