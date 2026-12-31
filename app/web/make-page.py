# 見本の CSS に、本物用の骨組みを合わせて page.html を作る
import os,re
d=os.path.dirname(os.path.abspath(__file__));s=open(os.path.join(d,'../../ticket/page.html'),encoding='utf-8').read()
css=s[s.index('<style>')+7:s.index('</style>')];links=re.findall(r'<link [^>]+>',s);assert len(links)==3
css+='''.lnk{display:grid;place-items:center}.big{display:block;width:min(230px,62vw);margin:6px auto 0;filter:drop-shadow(0 6px 7px #0004)}
.pair{display:grid;grid-template-columns:1.25fr 1fr;gap:12px}#net{position:sticky;top:0;z-index:4;text-align:center;font-weight:700;font-size:14px;background:var(--on);color:var(--stage);border-radius:10px;padding:4px 10px}
#i-err{min-height:26px;margin-top:8px;font-weight:700}#kids{margin-top:16px;font-weight:700}#post{margin-top:14px}#a-end{display:grid;gap:10px;margin-top:20px}
#mytix{display:flex;align-items:center;gap:20px;margin-top:16px}#mytix[hidden]{display:none}#t-pic{flex:none}#t-pic canvas{display:block;width:138px;height:auto;filter:drop-shadow(0 6px 7px #0004)}#mytix .key{margin-top:12px;text-decoration:none}.keys .key{display:flex;align-items:center;gap:6px;padding:5px 10px 5px 6px;text-align:left;font-size:15px}.keys canvas{flex:none;width:48px;height:48px}.keys .key:nth-child(5){justify-content:center;font-size:20px;gap:8px}@media(max-width:359px){.keys .key{font-size:13px;gap:4px;padding-right:4px}.keys canvas{width:40px;height:40px}.keys .key:nth-child(5){font-size:19px}}
.heapcv{display:block;width:calc(100% + 32px);margin:12px -16px 0;height:clamp(280px,46svh,460px)}#v-see .heapcv{height:clamp(300px,54svh,560px)}canvas.big.heap{width:min(450px,100%)}
.kinds div{grid-template-columns:9.5em 1fr 2.8em 3.4em}.kinds span:nth-last-child(2){text-align:right}
.st{display:flex;flex-wrap:wrap;gap:10px 28px;margin:14px 0 0}.st dt{font-size:14px;font-weight:700}.st dd{margin:0;font-size:38px;font-weight:900;line-height:1.1}.st small{font-size:16px;margin-left:2px}#jk{margin-top:34px}#mk[hidden]+#jk{margin-top:0}
.acts{display:grid;gap:10px;margin:14px 0}.acts a,.go{text-decoration:none}.seg{display:grid;grid-template-columns:1fr 1fr;margin:12px 0 10px;border-radius:12px;box-shadow:inset 0 0 0 2px var(--on);overflow:hidden}.seg button{min-height:44px;font-weight:700}.seg [aria-pressed=true]{background:var(--on);color:var(--stage)}#pic{border-radius:6px;box-shadow:0 0 0 1px #0003,0 10px 24px #0004}#pic.story{width:min(100%,300px);margin-inline:auto}
#s-t{font-size:clamp(28px,7vw,48px);font-weight:900;line-height:1.25;margin-top:8px}#s-pic canvas{display:block;width:min(290px,72vw);height:auto;margin:22px auto 8px;filter:drop-shadow(0 12px 16px #0005)}#s-num{margin-top:14px}
html.air{overflow:hidden}#v-live.on{position:fixed;inset:0;z-index:5;display:flex;flex-direction:column;background:var(--stage);padding:clamp(12px,2.4vmin,34px) clamp(16px,3vw,56px)}
.lh{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;position:relative;z-index:1}#l-t{font-size:clamp(24px,4.2vw,76px);font-weight:900;line-height:1.15}#l-s{font-size:clamp(15px,1.6vw,28px);font-weight:700;margin-top:.3em}#l-num{flex:none;font-size:clamp(60px,10.5vw,190px);font-weight:900;line-height:.85;font-variant-numeric:tabular-nums;transform-origin:100% 50%}#l-num small{font-size:.3em;margin-left:.08em}#l-num[hidden]{display:block;visibility:hidden}
#l-box{position:relative;flex:1;min-height:0;margin:0 calc(clamp(16px,3vw,56px)*-1)}#l-cv{position:absolute;inset:0;width:100%;height:100%}#l-wait{position:absolute;inset:0;display:grid;grid-template-rows:minmax(0,1fr) auto;justify-items:center;gap:14px;padding:10px 0}#l-wait[hidden]{display:none}#l-pic{min-height:0;height:100%}#l-pic canvas{display:block;height:100%;width:auto;filter:drop-shadow(0 14px 20px #0005)}#l-w{font-size:clamp(17px,2vw,34px);font-weight:900}
#l-k{display:flex;flex-wrap:wrap;gap:2px clamp(18px,3vw,60px);position:relative;z-index:1;min-height:2.6em;font-size:clamp(15px,1.8vw,32px);font-weight:700;align-items:baseline}#l-k b{display:inline-block;font-size:1.7em;font-weight:900;margin-left:.3em;font-variant-numeric:tabular-nums}
.lb{display:flex;flex-wrap:wrap;gap:0 22px;justify-content:flex-end;position:relative;z-index:1;font-size:15px}.lb a{display:grid;place-items:center}@media(hover:hover){.lb{transition:opacity .3s var(--snap)}#v-live:not(.mv) .lb:not(:focus-within){opacity:0}#v-live:not(.mv){cursor:none}}
'''
body='''<main><p id="net" role="status" hidden>つなぎ直しています</p>
<header><h1>半券</h1><nav aria-label="画面"><a id="n-this" href="#">この会</a><a id="n-issue" href="#issue">配る</a><a id="n-keep" href="#keep">半券帳</a></nav></header>

<section id="v-issue"><div class="two"><div id="pickbox">
<div id="pick" role="radiogroup" aria-label="絵柄"></div><p id="d-name" style="text-align:center;font-weight:900" aria-live="polite"></p></div>
<div><p class="cap" id="i-cap"></p><form id="i-form" novalidate>
<label>会の題名<input type="text" id="f-title" maxlength="24" autocomplete="off" enterkeyhint="next"></label>
<label>開く人の名前<input type="text" id="f-host" maxlength="12" autocomplete="nickname"></label>
<div class="pair"><label>始まる日<input type="date" id="f-date"></label><label>時刻（日本時間）<input type="time" id="f-time"></label></div>
<button type="button" class="sw" id="f-share" role="switch" aria-checked="true" aria-describedby="f-s"><i></i>外に見せてよい会にする</button><p class="cap" id="f-s">参加した人がシェアすると、題名・名前・日時が外の人にも見えます。外の人は入場できません。</p>
<p class="cap" style="margin-top:10px">1つの会に入れるのは、99人までです。</p><p id="i-err" role="alert"></p><button class="key wide" id="go">発行する</button></form></div></div></section>

<section id="v-enter"><div class="two">
<div id="box"><button id="snd" aria-pressed="false">音を出す</button><canvas id="cv" aria-hidden="true"></canvas><div id="grip"></div></div>
<div><p id="hint" aria-live="polite"></p><div id="act"></div></div></div></section>

<section id="v-arrive"><div class="head"><div><p id="a-title" style="font-weight:700"></p><p class="num" id="a-num"><span id="a-n"></span><small>人</small></p></div><p class="cap" id="a-sum"></p></div>
<div id="mytix"><a id="t-pic" href="#try" aria-label="ためしにもぎる"></a><div><p>リンクを開いた人には、この券が出ます。</p><a class="key line lnk" id="try" href="#try">ためしにもぎる</a></div></div>
<div id="post"><div id="msg"></div><button class="key wide" id="copy">この文をコピー</button></div>
<canvas id="pile" class="heapcv" role="img"></canvas><div class="kinds" id="kinds"></div>
<a class="key wide lnk go" id="air" href="#live" style="margin-top:16px">会場に映す</a><p id="kids"></p>
<div class="gate" id="gate"><p><b id="g-t"></b><br><span id="g-s"></span></p><button class="key" id="open">いま開ける</button><button class="key" id="more">1時間のばす</button></div>
<div id="a-end"><div><button class="sw" id="sh" role="switch" aria-checked="false" aria-describedby="sh-s"><i></i>外に見せてよい会にする</button><p class="cap" id="sh-s">切ると、参加した人のシェアと、外の人が見るページが止まります。</p></div><button class="key line wide" id="a-poster">シェアする</button><a class="key line wide lnk go" id="a-next" href="#issue">次の会を開く</a></div>
<div class="row" style="margin-top:20px"><button class="txt" id="hostlink">主催者用リンクをコピー</button><button class="txt" id="del">この会を取り消す</button></div></section>

<section id="v-live" aria-label="会場に映す画面"><canvas id="l-cv" role="img"></canvas><div class="lh"><div><p id="l-t"></p><p id="l-s"></p></div><p id="l-num"><span id="l-n"></span><small>人</small></p></div>
<div id="l-box"><div id="l-wait"><div id="l-pic"></div><p id="l-w"></p></div></div>
<div id="l-k"></div><div class="lb"><button class="txt" id="l-full">全画面にする</button><button class="txt" id="l-snd" aria-pressed="false">音を出す</button><a class="txt" id="l-x" href="#">とじる</a></div></section>

<section id="v-see"><h2 id="s-t"></h2><p id="s-d" style="font-weight:700;margin-top:6px"></p><canvas id="s-cv" class="heapcv" role="img"></canvas><div id="s-pic"></div><p class="num" id="s-num"><span id="s-n"></span><small>人</small></p><div class="kinds" id="s-k"></div><p class="cap" style="margin-top:20px">半券は、会に入るときにもぎって、よかったところにスタンプを押せる券です。</p></section>

<section id="v-keep"><div id="mk"><h2>集めた半券</h2><canvas id="m-cv" class="heapcv" role="img"></canvas><dl class="st" id="m-n"></dl><div class="kinds" id="m-k"></div><div class="acts"><button class="key wide" id="m-poster">シェアする</button><button class="key line wide" id="csv">数字を表で保存（CSV）</button></div></div>
<div id="jk"><h2 id="k-h"></h2><p class="cap" id="k-none" style="margin-top:10px">会のリンクを開いてもぎると、半券がここにたまります。</p><canvas id="j-cv" class="heapcv" role="img"></canvas><dl class="st" id="j-n"></dl><div class="acts"><button class="key wide" id="poster">シェアする</button></div></div>
<div id="k-t"><h2 style="margin-top:34px">会のつながり</h2><ul class="tree" id="tree"></ul></div></section>

<section id="v-none"><p id="none-t" style="font-weight:700;margin-top:24px"></p></section>
<footer>半券帳は、この端末のブラウザの中に残ります。</footer></main>
<dialog id="dlg" aria-labelledby="d-h"><div class="in"><div class="bar"><button class="txt" id="d-x">とじる</button></div><div id="d-b"></div></div></dialog>
<script type="application/json" id="boot">null</script><script src="/app.js"></script>'''
open(os.path.join(d,'page.html'),'w',encoding='utf-8').write('<!DOCTYPE html>\n<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta name="format-detection" content="telephone=no,date=no,address=no,email=no"><link rel="icon" href="/icon.svg">\n<title>mogiri</title>\n'+'\n'.join(links)+'\n<style>'+css+'</style></head><body>'+body+'</body></html>\n');print('page.html ok')
