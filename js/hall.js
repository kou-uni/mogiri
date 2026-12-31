// ── 会場：見本の23人と、あなた。人数とお礼を、その場で数える ─────────
const HALL={t:0,in:false,on:false,timers:[]};
const P=Pile($('pile'),{pad:()=>{const s=$('hall').getBoundingClientRect(),a=document.querySelector('#hall h2').getBoundingClientRect(),z=document.querySelector('.foot').getBoundingClientRect(),w=s.width>=900;return[a.bottom-s.top-(w?a.height*.3:-14),s.bottom-z.top-(w?z.height*.3:-14)]}});
const place0={host:'mogiri',at:Date.now()},rnd=seeded(23),pickK=()=>[3,0,2,3,1,4,0,3,2,1][rnd()*10|0],CROWD=Array.from({length:23},(_,i)=>({no:i+1,e:edgeFrom(40+i*17),t:[]}));
const put=(no,e,t)=>P.put({k:place0,id:'lp',no,l:lineOf(e,t)});
function kinds(){$('kinds').replaceChildren(...KIND.map(([name],k)=>{const li=el('li'),c=mk(120,120),b=el('b','',0);seal(c.getContext('2d'),D,k,60,60,0,.8,1);b.id='t'+k;li.title=name;li.append(c,b,el('span','',KIND[k][1]));return li}))}
// 記録になるのは、押した回数ではなく、お礼を押した人の数
function tally(){const r=num(P.list.map(p=>p.l));$('n').textContent=r.n;r.ppl.forEach((v,k)=>{const b=$('t'+k);if(b&&b.textContent!==String(v)){b.textContent=v;if(!still.matches)b.parentNode.animate([{transform:'scale(1.13)'},{transform:'none'}],{duration:130,easing:'cubic-bezier(.16,1,.3,1)'})}})}
P.onChange=tally;
const mineLine=()=>{if(HALL.t&&S.torn&&(HALL.in||still.matches||performance.now()>HALL.t+1200)){HALL.in=true;put(24,S.edge,S.taps);$('who').textContent='見本の23人と、あなたです';tally()}};
function begin(){if(HALL.t)return;HALL.t=performance.now();place0.d=DESIGNS.indexOf(D);place0.title=HERE.title;kinds();const quick=still.matches,later=(f,ms)=>HALL.timers.push(setTimeout(f,ms));$('who').textContent='見本の23人です';$('n').textContent=0;CROWD.forEach((c,i)=>{const go=()=>{put(c.no,c.e,c.t);tally()};c.t=[...Array(rnd()*3|0)].map(pickK);quick?go():later(go,120+i*150)});
 later(mineLine,quick?0:1900);if(quick)return;let left=26;const more=()=>{if(!left)return;if(!document.hidden&&HALL.on){left--;const c=CROWD[rnd()*23|0];c.t.push(pickK());put(c.no,c.e,c.t);tally()}later(more,650+rnd()*900)};later(more,4200)}
new IntersectionObserver(([e])=>{HALL.on=e.isIntersecting;if(e.isIntersecting&&A.mode!=='load'){if(!S.torn)auto('scroll');begin()}},{threshold:.3}).observe($('hall'));
