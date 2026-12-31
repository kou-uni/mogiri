# mogiri のロゴ。ドットの字を券に載せ、最後の i がもぎれて離れていく。ちぎり跡もドットの階段にする
import os,math
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
G={'m':['11111','10101','10101','10101','10101'],'o':['1111','1001','1001','1001','1111'],
   'g':['1111','1001','1001','1001','1111','0001','1111'],'r':['111','100','100','100','100'],'i':['1','1','1','1','1']}
# ドットの並び → 1本の輪郭（つなぎ目に細い線が出ないように、外周だけをたどる）
def outline(cells):
    cells=set(cells);E={}
    for x,y in cells:
        for a,b,n in(((x,y),(x+1,y),(x,y-1)),((x+1,y),(x+1,y+1),(x+1,y)),((x+1,y+1),(x,y+1),(x,y+1)),((x,y+1),(x,y),(x-1,y))):
            if n not in cells:E.setdefault(a,[]).append(b)
    d=''
    while E:
        s=next(iter(E));p=s;L=[s]
        while True:
            q=E[p].pop(0)
            if not E[p]:del E[p]
            if q==s:break
            L.append(q);p=q
        K=[c for i,c in enumerate(L) if not((L[i-1][0]==c[0]==L[(i+1)%len(L)][0])or(L[i-1][1]==c[1]==L[(i+1)%len(L)][1]))]
        d+='M'+'L'.join(f'{x} {y}' for x,y in K)+'z'
    return d
def word(t,x,y,dots=True):
    c=[]
    for ch in t:
        g=G[ch];c+=[(x+i,y+j) for j,r in enumerate(g) for i,v in enumerate(r) if v=='1']
        if ch=='i' and dots:c.append((x,y-2))
        x+=len(g[0])+1
    return c,x
INK,PAPER,GOLD,RED,BLUE='#10133a','#fffdf6','#ffc21a','#ff4a2b','#2b3a9e'
TEETH=[0,1,0,1,1,0,1,0,0,1,0,1,1,0,1];H=15
def shapes(t):
    c,x=word(t,3,5);w=x+1
    body=[(i,j) for j in range(H) for i in range(0 if 0<j<H-1 else 1,w+TEETH[j])]
    stub=[(i,j) for j in range(H) for i in range(TEETH[j],7 if 0<j<H-1 else 6)]
    return w,outline(body),outline(c),outline(stub),outline([(3,5+j) for j in range(5)]+[(3,3)])
# ang=0・gap=0 なら、まだもぎっていない券。LP では .stub に CSS の動きを付ける
def logo(body,ink,stub,sink,gap=1.7,up=-1,ang=11,inline=False):
    w,b,c,s,i=shapes('mogir')
    g=f'<g transform="translate({w} 0)"><g class="stub"'+('' if inline else f' transform="translate({gap} {up}) rotate({ang} 0 {H})"')+f'><path fill="{stub}" d="{s}"/><path fill="{sink}" d="{i}"/></g></g>'
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -3 {w+12} 19" role="img" aria-label="mogiri"><path fill="{body}" d="{b}"/><path fill="{ink}" d="{c}"/>{g}</svg>'
# 小さな印：m の券から、半券がもぎれる
def icon(bg,body,ink,stub,r=0):
    T=[0,1,1,0,1,0,0,1,0,1,1]
    b=outline([(i,j) for j in range(11) for i in range(0 if 0<j<10 else 1,9+T[j])]);m=outline(word('m',2,3)[0]);s=outline([(i,j) for j in range(11) for i in range(T[j],4 if 0<j<10 else 3)])
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><rect width="20" height="20" rx="{r}" fill="{bg}"/><g transform="translate(1.7 5.2)"><path fill="{body}" d="{b}"/><path fill="{ink}" d="{m}"/><g transform="translate(10.1 -.9) rotate(13 0 11)"><path fill="{stub}" d="{s}"/></g></g></svg>'
OUT={'logo-on-dark.svg':logo(PAPER,INK,GOLD,INK),'logo-on-light.svg':logo(INK,PAPER,RED,PAPER),'logo-one-color.svg':logo('#000','#fff','#000','#fff'),'icon.svg':icon(BLUE,PAPER,INK,GOLD),'icon-round.svg':icon(BLUE,PAPER,INK,GOLD,4.4)}
if __name__=='__main__':
    for n,s in OUT.items():open(HERE+n,'w').write(s+'\n')
    print(*OUT)
