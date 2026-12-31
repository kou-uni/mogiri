// ── 計測（Google Analytics）──────────────────────
// 画面の部品が出す知らせ（base.js の signal）を聞いて、下の一覧にある名前だけを送る。このファイルを外しても、ページはそのまま動く
// 測定 ID は、公開するときに build.py が <meta name="ga-id" data-host="…"> で差し込む。無いとき・ホスト名が違うとき（手元・複製・フォーク）は、何も読み込まない
(()=>{try{
 const m=document.querySelector('meta[name="ga-id"]'),id=m?.content;
 if(!/^G-[A-Z0-9]+$/.test(id||'')||location.protocol!=='https:'||location.hostname!==m.dataset.host)return;
 // 知らせの名前 → 送る名前と、添えてよい値。題名のような、人が入れた文字は決して送らない
 const PLAIN=['stamp_michi','stamp_yaru','stamp_mata','stamp_kansha','stamp_henkaku','see_hall','see_host','see_next','see_yours','design_yako','design_shikimen','design_hamon','design_onshitsu','design_seigaiha','design_gogai','title_typed','sound_on','sound_off','go_github'];
 const HOW=['finger','button','scroll'],nth=d=>({nth:Math.min(99,d.n|0)});
 const pick=d=>PLAIN.includes(d.name)?[d.name,{}]:d.name==='mogiri_start'&&HOW.includes(d.how)?[d.name,{how:d.how,...nth(d)}]:d.name==='mogiri_done'&&HOW.includes(d.how)?['mogiri_'+d.how,nth(d)]:d.name==='mogiri_again'?[d.name,nth(d)]:null;
 // Google のタグは、こちらの page_location の指定より先に、住所欄をそのまま送ることがある（実測）。
 // だから読み込む前に、住所欄から広告の印（utm）以外の値を消しておく。#hall のような、ページの中の行き先は残す
 const q=new URLSearchParams([...new URLSearchParams(location.search)].filter(([k])=>/^utm_(source|medium|campaign|content|term)$/.test(k))).toString();
 history.replaceState(history.state,'',location.pathname+(q?'?'+q:'')+(/^#[a-z0-9]+$/.test(location.hash)?location.hash:''));
 const EU='AT BE BG HR CY CZ DE DK EE ES FI FR GR HU IE IS IT LI LT LU LV MT NL NO PL PT RO SE SI SK GB CH'.split(' '),off={ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
 window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
 gtag('consent','default',{...off,analytics_storage:'granted'});gtag('consent','default',{...off,analytics_storage:'denied',region:EU});
 gtag('js',new Date());gtag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false});
 // 1回の訪問で、同じ名前は20回まで（連打で数字があふれないように）
 const n={};document.addEventListener('mogiri',e=>{try{const p=pick(e.detail||{});if(p&&(n[p[0]]=(n[p[0]]||0)+1)<=20)gtag('event',p[0],p[1])}catch{}});
 const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(s);
 document.getElementById('privacy').hidden=false;
}catch{}})();
