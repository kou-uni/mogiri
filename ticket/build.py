# ここの部品を1枚の index.html にまとめる
import os
d=os.path.dirname(os.path.abspath(__file__));r=lambda n:open(os.path.join(d,n),encoding='utf-8').read()
h=r('page.html')
for k,n in(('ART','art.js'),('DRAW','draw.js'),('GL','gl.js'),('APP','app.js')):
    assert h.count(f'/*{k}*/')==1; h=h.replace(f'/*{k}*/',(r('oto.js')+r('koe.js') if n=='app.js' else '')+r(n))
open(os.path.join(d,'index.html'),'w',encoding='utf-8').write(h);print(len(h.encode()))
