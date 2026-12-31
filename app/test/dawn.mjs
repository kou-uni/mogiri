// 翌朝の締めの試験。DAWN_MS を短くして起動したサーバに流す
const B=process.argv[2],KEY=process.argv[3],hex=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');
const r=await fetch(B+'/api/kai',{method:'POST',headers:{'content-type':'application/json',origin:B},body:JSON.stringify({d:0,title:'朝の試験',host:'係',at:Date.now(),key:KEY})}).then(r=>r.json());
const open=hi=>new Promise(ok=>{const w=new WebSocket(`${B.replace('http','ws')}/api/kai/${r.id}/ws`,{headers:{origin:B}});w.q=[];w.onmessage=e=>{w.q.push(JSON.parse(e.data));if(w.q.length===1)ok(w)};w.onopen=()=>w.send(JSON.stringify(hi))});
const m=hex(),a=await open({t:'hi',me:m}),b=await open({t:'hi',me:hex()}),edge=Array(64).fill(.1);for(const w of[a,b])w.send(JSON.stringify({t:'put',edge,taps:[3]}));
for(let i=0;i<120&&!a.q.some(x=>x.t==='k'&&x.k.closed);i++)await new Promise(r=>setTimeout(r,250));const k=a.q.filter(x=>x.t==='k').pop()?.k;a.q.length=0;a.send(JSON.stringify({t:'put',edge,taps:[3,3,3]}));await new Promise(r=>setTimeout(r,400));
const res={'自動で締まる':k?.closed===true,'人数が出る':k?.people===2,'締めたあとは増えない':a.q[0]?.t==='late','あとから開いても残る':(await fetch(B+'/api/kai/'+r.id).then(r=>r.json())).people===2,'半券は残る':(await open({t:'hi',me:m})).q[0].mine?.taps.length===1};
console.log(res);await fetch(B+'/api/kai/'+r.id,{method:'DELETE',headers:{origin:B,authorization:'Bearer '+r.token}});process.exit(Object.values(res).every(Boolean)?0:1);
