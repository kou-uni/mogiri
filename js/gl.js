// 紙の立体。券1枚を網にして、もぎる側だけ円柱に沿ってめくる
const VS=`attribute vec2 a;uniform vec2 C,WH,P,O;uniform vec3 R;uniform float sc,tv,F,dir,rad,tau,stub;varying vec2 uv;varying vec3 n;
void main(){uv=a;vec2 p=vec2((a.x-.5)*WH.x,(.5-a.y)*WH.y);float z=0.;n=vec3(0.,0.,1.);
if(stub>.5&&F>0.){vec2 f=vec2(dir*(F-.5)*WH.x,(.5-tv)*WH.y),d=vec2(-dir*cos(tau),-sin(tau));float u=dot(p-f,d);if(u>0.){float A=min(u/rad,1.85),e=u-A*rad;p+=d*(rad*sin(A)+e*cos(A)-u);z=rad*(1.-cos(A))+e*sin(A);n=vec3(-d*sin(A),cos(A));}}
p-=O;vec3 q=vec3(p,z);float s=sin(R.z),c=cos(R.z);q.xy=mat2(c,s,-s,c)*q.xy;n.xy=mat2(c,s,-s,c)*n.xy;
s=sin(R.x);c=cos(R.x);q.yz=mat2(c,s,-s,c)*q.yz;n.yz=mat2(c,s,-s,c)*n.yz;s=sin(R.y);c=cos(R.y);q.xz=mat2(c,-s,s,c)*q.xz;n.xz=mat2(c,-s,s,c)*n.xz;
q.xy+=O;q*=sc;gl_Position=vec4((P+q.xy/max(.25,1.-q.z/1150.))/(C*.5),0.,1.);}`;
const FS=`precision highp float;varying vec2 uv;varying vec3 n;uniform sampler2D T0,T1,TE;uniform vec2 WH,tl;uniform float tv,F,dir,stub,dev,lit,holo,dpr,amp,op;uniform vec3 ink,pap,fa,fb,glow;
float h(float x){return fract(sin(x*127.1)*43758.5453);}float ns(float x){float i=floor(x),f=fract(x);return mix(h(i),h(i+1.),f*f*(3.-2.*f));}
void main(){float s=dir>0.?uv.x:1.-uv.x,torn=F>=1.?1.:step(s,F);float e=(texture2D(TE,vec2(uv.x,.5)).r-.5)*2.*amp+(ns(uv.x*170.)-.5)*.0036;
float dy=(uv.y-tv-e*torn)*WH.y;if(stub>.5)dy=-dy;float al=mix(step(-1.,dy),clamp(dy*dpr+.5,0.,1.),torn);
float cx=(fract(s*30.)-.5)*WH.x/30.;float hd=length(vec2(cx,(uv.y-tv)*WH.y));al*=mix(clamp((hd-WH.x*.0088)*dpr+.5,0.,1.),1.,torn);
vec4 t=texture2D(T0,uv);al*=t.a*op;if(al<.004)discard;vec3 c=t.rgb;
float wave=dev*1.3-(uv.y-tv)/(1.-tv)-.09+.045*sin(uv.x*6.+dev*7.)+.022*sin(uv.x*15.-dev*11.);float dv=stub>.5?1.:smoothstep(0.,.07,wave);
float lum=dot(c,vec3(.3,.59,.11));c=mix(mix(ink,pap,smoothstep(.02,.95,lum)),c,dv);
float m=texture2D(T1,uv).r*dv;float k=uv.x*.8+uv.y*.75+tl.x*1.2-tl.y*.9+n.x*.55+n.y*.45;
vec3 rb=.5+.5*cos(6.2832*(k*1.5+vec3(0.,.33,.67)));vec3 mt=mix(fa,fb,.5+.5*sin(k*9.));float bd=pow(.5+.5*cos(6.2832*k*1.25),9.);
vec3 fo=mix(mt,mt*.3+rb*.9,holo)+bd*.45;fo+=(h(dot(floor(uv*vec2(420.,640.)),vec2(1.7,9.13)))-.5)*.07;c=mix(c,fo,m);
c+=glow*exp(-wave*wave*260.)*step(.001,dev)*step(dev,.999)*(1.-stub)*1.3;
float fe=1.6+2.4*ns(uv.x*96.+stub*31.);c=mix(c,vec3(.985,.965,.92),(1.-smoothstep(fe-.8,fe+.8,dy))*torn);
if(n.z<0.){c=vec3(.93,.90,.84)-.05*ns(uv.x*300.+uv.y*170.);}
vec3 L=normalize(vec3(-.35+tl.x,.6-tl.y,.95));float df=.6+.52*abs(dot(normalize(n),L));c*=min(df,1.12);
c+=glow*lit*torn*smoothstep(0.,.16,F>=1.?1.:F-s)*exp(-max(dy,0.)/30.)*.85;
gl_FragColor=vec4(min(c,1.)*al,al);}`;
// 裂け目の光（足し算で重ねる）
const VG=`attribute vec2 a;uniform vec2 C,P,WH;uniform float tv;varying vec2 q;void main(){q=vec2(a.x*2.-1.,a.y*2.-1.);vec2 p=vec2(q.x*WH.x*.95,(.5-tv)*WH.y+q.y*WH.y*.42);gl_Position=vec4((P+p)/(C*.5),0.,1.);q=vec2(q.x*.95,q.y*WH.y*.42);}`;
const FG=`precision highp float;varying vec2 q;uniform float F,dir,lit,t;uniform vec3 glow;uniform vec2 WH;
void main(){float s=.5+dir*q.x,f=clamp(F,0.,1.);float in1=smoothstep(-.05,.03,s)*(1.-smoothstep(f-.015,f+.03,s));float near=exp(-abs(s-f)*7.);
float w=3.+17.*lit*(.35+near);float y=abs(q.y);float I=in1*(exp(-y/w)*1.1+exp(-y/(w*4.5))*.3)*lit;
float px=(s-f)*WH.x;float sp=exp(-length(vec2(px,q.y))/(9.+15.*lit))*step(.001,F)*step(F,.999)*(.5+lit);
vec3 c=glow*(I+sp)+vec3(1.)*(in1*exp(-y/(w*.34))*lit*.9+sp*sp*1.4);gl_FragColor=vec4(c,0.);}`;
// 背中から差す光の筋
const VR=`attribute vec2 a;varying vec2 q;void main(){q=a*2.-1.;gl_Position=vec4(q,0.,1.);}`;
const FR=`precision highp float;varying vec2 q;uniform vec2 C,ce;uniform float t,ray;uniform vec3 glow;
void main(){vec2 d=q*C*.5-ce;float r=length(d),a=atan(d.y,d.x);float b=pow(.5+.5*sin(a*7.+t*.5+sin(a*3.-t*.35)*1.6),5.)+.7*pow(.5+.5*sin(a*13.-t*.7+sin(a*5.+t*.2)*1.2),7.);
float I=(b*exp(-r/(130.+190.*ray))+.55*exp(-r/(60.+110.*ray)))*ray;vec2 ed=smoothstep(vec2(0.),vec2(60.),C*.5-abs(q*C*.5));gl_FragColor=vec4(glow*I*ed.y,0.);}`;
const VP=`attribute vec3 a;attribute vec4 b;uniform vec2 C;uniform float dpr;varying vec4 c;varying float k;void main(){gl_Position=vec4(a.xy/(C*.5),0.,1.);gl_PointSize=a.z*dpr;c=vec4(b.rgb,abs(b.a));k=b.a<0.?1.:0.;}`;
const FP=`precision highp float;varying vec4 c;varying float k;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);if(k>.5){float g=exp(-r*r*5.)*(1.-smoothstep(.75,1.,r))+exp(-abs(p.y)*26.)*exp(-p.x*p.x*4.)*.8*(1.-smoothstep(.7,1.,abs(p.x)));gl_FragColor=vec4(c.rgb*g*c.a,0.);}else{float g=1.-smoothstep(.6,1.,r);gl_FragColor=vec4(c.rgb*g*c.a,g*c.a);}}`;
function Stage(cv){const g=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true});if(!g)return null;
 const prog=(v,f)=>{const p=g.createProgram();for(const[t,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(o));g.attachShader(p,o)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const u={},c={};p.set=(n,...x)=>{const l=n in u?u[n]:u[n]=g.getUniformLocation(p,n);if(!l)return;const a=x.length===1&&Array.isArray(x[0])?x[0]:x;g['uniform'+a.length+'f'](l,...a)};p.tex=(n,i)=>g.uniform1i(g.getUniformLocation(p,n),i);return p};
 let A,B,C_,E;try{A=prog(VS,FS);B=prog(VG,FG);C_=prog(VR,FR);E=prog(VP,FP)}catch(e){console.warn(e);return null}
 const NX=56,NY=30,v=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++)v.push(i/NX,j/NY);const ix=rev=>{const o=[];for(let q=0;q<NX;q++){const i=rev?NX-1-q:q;for(let j=NY-1;j>=0;j--){const a=j*(NX+1)+i,b=a+NX+1;o.push(a,b,a+1,a+1,b,b+1)}}return new Uint16Array(o)};
 const buf=(t,d)=>{const b=g.createBuffer();g.bindBuffer(t,b);g.bufferData(t,d,g.STATIC_DRAW);return b};const vb=buf(g.ARRAY_BUFFER,new Float32Array(v)),i0=buf(g.ELEMENT_ARRAY_BUFFER,ix(false)),i1=buf(g.ELEMENT_ARRAY_BUFFER,ix(true)),qb=buf(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1])),pb=g.createBuffer(),cnt=NX*NY*6;
 const tex=()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);for(const[k,x]of[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,k,x);return t};
 const T=[tex(),tex(),tex()];const at=(p,b,n,s,st=0,of=0)=>{const l=g.getAttribLocation(p,n);g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(l);g.vertexAttribPointer(l,s,g.FLOAT,false,st,of)};
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);let dpr=1,CX=[1,1];
 return{resize(w,h){dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=w+'px';cv.style.height=h+'px';CX=[w,h];g.viewport(0,0,cv.width,cv.height)},
 image(i,src){g.bindTexture(g.TEXTURE_2D,T[i]);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src)},
 edge(e){const d=new Uint8Array(N*4);for(let i=0;i<N;i++){d[i*4]=Math.round((e[i]*.5+.5)*255);d[i*4+3]=255}g.bindTexture(g.TEXTURE_2D,T[2]);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,N,1,0,g.RGBA,g.UNSIGNED_BYTE,d)},
 clear(){g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)},
 rays(o){g.useProgram(C_);at(C_,qb,'a',2);C_.set('C',CX);C_.set('ce',o.ce);C_.set('t',o.t);C_.set('ray',o.ray);C_.set('glow',o.glow);g.drawArrays(g.TRIANGLE_STRIP,0,4)},
 paper(o){g.useProgram(A);at(A,vb,'a',2);T.forEach((t,i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t)});g.activeTexture(g.TEXTURE0);A.tex('T0',0);A.tex('T1',1);A.tex('TE',2);A.set('C',CX);A.set('dpr',dpr);A.set('tv',TV);A.set('amp',AMP/CH);for(const k in o)A.set(k,o[k]);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,o.dir>0?i1:i0);g.drawElements(g.TRIANGLES,cnt,g.UNSIGNED_SHORT,0)},
 gap(o){g.useProgram(B);at(B,qb,'a',2);B.set('C',CX);B.set('tv',TV);for(const k in o)B.set(k,o[k]);g.drawArrays(g.TRIANGLE_STRIP,0,4)},
 dots(a){if(!a.length)return;g.useProgram(E);g.bindBuffer(g.ARRAY_BUFFER,pb);g.bufferData(g.ARRAY_BUFFER,new Float32Array(a),g.DYNAMIC_DRAW);at(E,pb,'a',3,28,0);at(E,pb,'b',4,28,12);E.set('C',CX);E.set('dpr',dpr);g.drawArrays(g.POINTS,0,a.length/7)}}}
