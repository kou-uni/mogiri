# web と見本の絵の部品から dist/ を作る
import os,shutil
d=os.path.dirname(os.path.abspath(__file__));r=lambda p:open(os.path.join(d,p),encoding='utf-8').read();o=os.path.join(d,'dist');os.makedirs(o,exist_ok=True)
w=lambda n,s:open(os.path.join(o,n),'w',encoding='utf-8').write(s)
w('app.js','{\n'+'\n'.join(r(p) for p in('../ticket/art.js','../ticket/draw.js','../ticket/gl.js','../ticket/oto.js','web/core.js','web/stage.js','web/pile.js','web/app.js'))+'\n}\n')
w('index.html',r('web/page.html'))
w('icon.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#2b3a9e" d="M7 2h18v8l-3 1-3-1-3 1-3-1-3 1-3-1zM7 13l3 1 3-1 3 1 3-1 3 1 3-1v17H7z"/></svg>')
w('_headers',"""/
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
  Referrer-Policy: same-origin
/*
  X-Robots-Tag: noindex
  X-Content-Type-Options: nosniff
""")
if os.path.isdir(os.path.join(d,'web/og')): shutil.copytree(os.path.join(d,'web/og'),os.path.join(o,'og'),dirs_exist_ok=True)
print({f:os.path.getsize(os.path.join(o,f)) for f in os.listdir(o) if os.path.isfile(os.path.join(o,f))})
