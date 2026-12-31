# koe/*.mp3（声の入った音）を、1つの koe.js にまとめる。作り方は koe/make.js、出どころは koe/README.md
import base64,os
d=os.path.dirname(os.path.abspath(__file__));b=lambda n:base64.b64encode(open(f'{d}/koe/{n}.mp3','rb').read()).decode()
open(f'{d}/koe.js','w').write('''// ── 声：koe.py が作る（手で直さない）。at は、組み合わせる音（oto.js）が鳴ってから声を出すまでの秒数 ──
// yeah＝「変革だ！」の低い一打に　fresh＝もぎれた直後に　hey＝会場の節目に
const KOE={at:{yeah:.6,fresh:.2,hey:.95},buf:{},mp3:{'''+','.join(f'{n}:"{b(n)}"' for n in('yeah','fresh','hey'))+'''},
 // 初めて音を出すときに1回だけ呼ぶ。mp3 の頭に付く無音は、読み込んだあとで切る
 load(ac){for(const[n,s]of Object.entries(this.mp3)){const u=Uint8Array.from(atob(s),c=>c.charCodeAt(0));new Promise((ok,no)=>{const p=ac.decodeAudioData(u.buffer,ok,no);p?.catch?.(()=>{})}).then(b=>{const a=b.getChannelData(0);let i=0;while(i<a.length&&Math.abs(a[i])<.002)i++;const o=ac.createBuffer(1,a.length-i,b.sampleRate);o.getChannelData(0).set(a.subarray(i));this.buf[n]=o}).catch(()=>{})}}};
''')
print(os.path.getsize(f'{d}/koe.js'))
