# 券・光・音・半券の山は、アプリと同じコードを写して使う。直すときは元を直して、これを流す
#   python3 build.py                  手元で見る用。計測は入らない
#   SITE=https://example.com/ GA_ID=G-… python3 build.py --public <出す先>
#                                     公開する用。測定 ID はリポジトリに置かず、ここで差し込む（どちらも無ければ計測なし）
import os,re,shutil,sys
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';L=R+'lp/'
for a,b in [('ticket/art.js','art.js'),('ticket/draw.js','draw.js'),('ticket/gl.js','gl.js'),('ticket/oto.js','oto.js'),('ticket/koe.js','koe.js'),('app/web/pile.js','pile.js')]:
    s=open(R+a,encoding='utf-8').read()
    if b=='draw.js':
        k="H=(o.host||'だれか')+' さんの会'"; assert s.count(k)==1
        s=s.replace(k,"H=o.by||(o.host||'だれか')+' さんの会'")  # このページの券だけ「会場は、このページ」と書く
    open(L+'js/'+b,'w',encoding='utf-8').write(s)
if '--public' in sys.argv:
    o=sys.argv[sys.argv.index('--public')+1].rstrip('/')+'/';gid,url=os.environ.get('GA_ID',''),os.environ.get('SITE','')
    at=re.fullmatch(r'https://([a-z0-9.-]+)/([\w.-]+/)*',url);assert at or not url,'SITE は https:// で始めて / で終えてください'
    assert not gid or at and re.fullmatch(r'G-[A-Z0-9]+',gid),'GA_ID と SITE をそろえてください'
    host=at[1] if at else ''
    os.makedirs(o+'js',exist_ok=True)
    h=open(L+'index.html',encoding='utf-8').read();assert h.count('<!--public-->')==1
    ga=' https://www.googletagmanager.com' if gid else '';col=' https://*.google-analytics.com https://*.google.com' if gid else ''
    csp=f"default-src 'none'; script-src 'self'{ga}; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:{ga}{' https://*.google-analytics.com' if gid else ''}; connect-src 'self'{ga}{col}; base-uri 'none'; form-action 'none'; object-src 'none'"
    m=[f'<meta http-equiv="Content-Security-Policy" content="{csp}">','<meta name="referrer" content="strict-origin-when-cross-origin">']
    if url:m+=[f'<link rel="canonical" href="{url}">','<meta property="og:type" content="website">','<meta property="og:title" content="mogiri｜もっと、勉強会の実績を残そう">','<meta property="og:description" content="オンライン勉強会で半券を配る道具です。来た人数とお礼が、開いた人の実績として残ります。">',f'<meta property="og:url" content="{url}">',f'<meta property="og:image" content="{url}og.jpg">','<meta name="twitter:card" content="summary_large_image">']
    if gid:m.append(f'<meta name="ga-id" content="{gid}" data-host="{host}">')
    open(o+'index.html','w',encoding='utf-8').write(h.replace('<!--public-->','\n'.join(m)))
    for f in ['lp.css','ken.webp','icon.svg','og.jpg']:
        if os.path.exists(L+f):shutil.copy(L+f,o+f)
    for f in os.listdir(L+'js'):shutil.copy(L+'js/'+f,o+'js/'+f)
    open(o+'.nojekyll','w').close()
    print('public →',o,'計測あり' if gid else '計測なし')
print('ok')
