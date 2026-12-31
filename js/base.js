// どの部品からも使う、小さな道具。ほかの部品より先に読む
const $=i=>document.getElementById(i),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const root=document.documentElement,still=matchMedia('(prefers-reduced-motion:reduce)');
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=x=>1-(1-cl(x))**3,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const hex=h=>{h=h.slice(1);if(h.length===3)h=[...h].map(x=>x+x).join('');return[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255)};
const J=t=>new Date(t+9*36e5),hm=t=>J(t).getUTCHours()+':'+String(J(t).getUTCMinutes()).padStart(2,'0'),md=t=>`${J(t).getUTCMonth()+1}月${J(t).getUTCDate()}日（${'日月火水木金土'[J(t).getUTCDay()]}）`;
const load1=(d,t)=>Promise.race([Promise.all([[d.font.replace('$','60px'),t+'未知やるまた感謝変革'],[`900 30px "Zen Kaku Gothic New"`,t+'入場まで0123456789:'],[`700 30px "Zen Kaku Gothic New"`,t+'さんの会場は、このページ月日（土）0123456789:これから']].map(a=>document.fonts.load(...a).catch(()=>0))),new Promise(r=>setTimeout(r,2500))]);
async function load(d,t=''){await load1(d,t);d.im||=await svgImg(d.art);d.fo||=await svgImg('<rect width="600" height="920"/>'+d.foil)}
// 出来事の知らせ。画面の部品は「起きたこと」を言うだけで、誰が聞いているかは知らない（計測は analytics.js が聞く）
const signal=(name,o={})=>document.dispatchEvent(new CustomEvent('mogiri',{detail:{name,...o}}));
root.classList.add('js');
