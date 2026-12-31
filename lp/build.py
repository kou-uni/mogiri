# 券・光・音・半券の山は、公開中のもぎりと同じコードを写して使う。直すときは元を直して、これを流す
import os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
for a,b in [('ticket/art.js','art.js'),('ticket/draw.js','draw.js'),('ticket/gl.js','gl.js'),('ticket/oto.js','oto.js'),('app/web/pile.js','pile.js')]:
    s=open(R+a,encoding='utf-8').read()
    if b=='draw.js':
        k="H=(o.host||'だれか')+' さんの会'"; assert s.count(k)==1
        s=s.replace(k,"H=o.by||(o.host||'だれか')+' さんの会'")  # このページの券だけ「会場は、このページ」と書く
    open(R+'lp/'+b,'w',encoding='utf-8').write(s)
print('copied')
