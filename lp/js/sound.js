// ── 音（触れるまでは鳴らない。止めたら、この端末では次も止まったまま） ──
let AC=null,BUS=null,sound=true;try{sound=localStorage.getItem('mogiri-snd')!=='0'}catch{}
const heard=()=>sound&&AC?.state==='running',label=()=>{const on=heard();$('snd').setAttribute('aria-pressed',on);$('snd').textContent=on?'音を消す':'音を出す'};
async function rouse(){if(!sound)return;try{if(!AC){try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch{}AC=new(window.AudioContext||window.webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-10;c.ratio.value=8;c.attack.value=.002;c.release.value=.12;BUS=AC.createGain();const v=AC.createGain();v.gain.value=.18;BUS.connect(c).connect(v).connect(AC.destination);AC.onstatechange=label;KOE.load(AC)}if(AC.state!=='running')await AC.resume()}catch{}}
for(const n of['pointerdown','pointerup','click','keydown'])addEventListener(n,e=>{if(!e.target.closest?.('#snd'))rouse()},{capture:true,passive:true});
const POOL={},lastV={};let deck=[],ripT=0,flip=0;
function play(n,i=0,v=1){if(!heard())return;const k=n+i;let b=POOL[k];if(!b){const a=OTO.get(n,i);b=POOL[k]=AC.createBuffer(1,a.length,OTO.R);b.getChannelData(0).set(a)}const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=OTO.LV[n]*v;s.connect(g).connect(BUS);s.start();return{s,g,t:AC.currentTime,end:AC.currentTime+b.duration}}
const vary=(n,v)=>{let i=Math.random()*3|0;if(i===lastV[n])i=(i+1)%3;lastV[n]=i;return play(n,i,v)};
// 声（koe.js）。前の声が残っているうちは重ねない
let voiceT=0;const voice=n=>{const b=KOE.buf[n];if(!heard()||!b||AC.currentTime<voiceT)return;const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=.7;s.connect(g).connect(BUS);const at=AC.currentTime+KOE.at[n];s.start(at);voiceT=at+b.duration*.7};
const scratch=k=>{if(!heard())return;const t=AC.currentTime;if(k===4)voice('yeah');deck=deck.filter(d=>d.end>t);if(deck.some(d=>t-d.t<.16)){vary('s'+k,.7);return}while(deck.length>1){const d=deck.shift();d.g.gain.setTargetAtTime(0,t,.012);d.s.stop(t+.08)}const d=vary('t'+k,deck.length?.8:1);if(d)deck.push(d)};
const rip=F=>{const t=performance.now();if(t-ripT<66)return;ripT=t;play('rip',Math.round(cl(F)*4)*2+(flip^=1),.65+.35*F)};
// 会場の見本は、読むじゃまをしないように音を出さない（pile.js が呼ぶ）
const land=()=>{},thock=()=>{};
$('snd').onclick=async()=>{sound=!heard();try{localStorage.setItem('mogiri-snd',sound?'1':'0')}catch{}if(sound){await rouse();play('t0')}label();signal(sound?'sound_on':'sound_off')};
