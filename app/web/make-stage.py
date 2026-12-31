# 見本（../ticket/app.js）から「もぎる舞台」だけを取り出し、本物につなぐ。見本を直したら、これを流し直す
import os,re
d=os.path.dirname(os.path.abspath(__file__));s=open(os.path.join(d,'../../ticket/app.js'),encoding='utf-8').read()
a=s.index('const stageOf=');b=s.index('// ── 配る');s=s[a:b]
def r(x,y,n=1):
    global s
    assert s.count(x)==n,(s.count(x),x[:70]);s=s.replace(x,y)
r("no:S.torn?ME:0,","no:S.torn?S.no:0,acted:S.torn?1:0,rung:0,")
r("S.torn=true;for(let i=0;i<16;i++)","S.torn=true;tornNow();for(let i=0;i<16;i++)")
r("$('hint').textContent=(S.p.host||'だれか')+' さんに「来たよ」が伝わりました'}","hint()}")
r("if(b>.95&&!A.no){A.no=ME;A.noPop=1.13;tex();A.kick=.5;ding();act()}","if(b>.95&&!A.acted){A.acted=1;act()}if(b>.95&&!A.no&&S.no){A.no=S.no;A.noPop=1.13;tex();A.kick=.5;ding()}")
r("if(S.torn||!G||A.auto||A.mode==='hold')return;","if(!canTear()||!G||A.auto||A.mode==='hold')return;")
r("function auto(){if(S.torn||A.auto)return;","function auto(){if(!canTear()||A.auto)return;")
r("S.torn=true;A.F=1;A.mode='torn';A.no=ME;","S.torn=true;tornNow();A.F=1;A.mode='torn';A.no=S.no;")
r("function tap(k){S.taps.push(k);","function tap(k){if(S.taps.length>=99||KAI.closed)return;S.taps.push(k);sendSoon();")
i=s.index('const hint=');j=s.index('function tap(');s=s[:i]+s[j:]
i=s.index('function child(');s=s[:i]
assert 'ME' not in re.findall(r'\bME\b',s) and 'DAY' not in s
open(os.path.join(d,'stage.js'),'w',encoding='utf-8').write(s.rstrip()+'\n');print('stage.js',len(s))
