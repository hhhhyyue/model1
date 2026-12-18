
function elPoster(){const p=document.getElementById('poster').content.firstElementChild.cloneNode();p.alt='手办静态参考图';p.style='display:block;margin:auto;height:55vh;max-width:88vw;object-fit:contain';return p}
let gl=cv.getContext('webgl2',{alpha:true,antialias:!((window.navigator?.deviceMemory||8)<=3),preserveDrawingBuffer:true})
if(!gl){const poster=elPoster();document.body.innerHTML='<p style="margin:10vh 8vw">此浏览器无法启动 WebGL 2。请在支持硬件加速的 Chrome 或 Edge 中打开舞台。</p>';document.body.append(poster);throw Error('WebGL 2 unavailable')}
let program=gl.createProgram()
function shader(type,s){let h=gl.createShader(type);gl.shaderSource(h,'#version 300 es\nprecision highp float;\n'+s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(program,h)}
shader(gl.VERTEX_SHADER,`
layout(location=0)in vec3 p;layout(location=1)in vec3 n;
uniform float focusY;uniform mat3 basis;uniform vec3 center;uniform vec2 scale;uniform float dist;
layout(location=2)in vec2 tex;out vec2 UV;uniform float lift;uniform float person,cloth,depthPass; uniform mat3 shape;uniform vec3 origin;out vec3 P,N;
uniform float kind,haul,travel,pinch;
uniform vec3 clasp;
out vec2 dyeUV;
uniform vec3 walker;
uniform float hung,moonRig;
uniform vec3 suspension[96];
vec3 gatherSilk(vec3 rest){
 float v=(rest.z+3.8)/5.12;
 float u=rest.x/(2.435+5.84*pow(min(1.,clamp(v,0.,1.)*1.067+.021),1.85));
 float t=clamp((rest.z+4.06624)/6.27643,0.,1.);
 float behind=walker.z-rest.z;
 // A trailing fold can move only once the support boot has passed it.
 float passed=smoothstep(.42,1.14,behind);
 // A stationary ridge at the upper hem meets the lowered hand before the first step.
 float crest=length((rest.xz-vec2(-.344,-3.68))/vec2(.182,.302));
 float hem=1.-smoothstep(.17,1.,crest);
 rest.y=mix(rest.y,2.988,hem);
 float grip=pinch*max(hem,(1.-smoothstep(.00,.055,t))*(1.-smoothstep(.04,.27,abs(u))));
 float load=max(grip,passed*haul);
 float w=smoothstep(.0,.13,t);
 float ridge=sin(19.*u+5.*t+sin(13.*t))+.21*sin(44.*u-13.*t);
 float loose=smoothstep(.005,.18,abs(u)+t);
 float width=.024+(.48+1.03*t)*smoothstep(0.,.27,t);
 float x=clasp.x+u*width+(.14*sin(13.*t)+.009*ridge)*w;
 float drop=(1.65+1.28*travel-.78*smoothstep(.72,1.,travel))*t;
 float z=clasp.z-drop-.29*w-.018*ridge*loose;
 float floorY=clamp((1.32-z)*.53125,0.,2.72);
 float pooled=floorY+.148-.034*smoothstep(1.32,1.68,z)+.024*ridge+.013*cos(27.*t+u*6.);
 float h=mix(clasp.y-.012,pooled,smoothstep(0.,.169,t))+.012*ridge*w;
 vec3 train=vec3(x,h,z);
 train=mix(train,clasp+vec3(.017*u,-.009,-.018*t),1.-smoothstep(0.,.025,t+abs(u)*.034));
 train=mix(train,clasp+vec3(.012*u,-.018,-.015),hem*(1.-haul));
 vec3 result=mix(rest,train,load);
 // Stabilise the ramp under the soles, but leave the material texture and side creases intact.
 float under=clamp((1.32-result.z)*.53125,0.,2.72);
 result.y=mix(result.y,under+.121+.033*ridge,4.*load*(1.-load)*passed);
 float track=(1.-smoothstep(.14,.45,abs(rest.x)))*(1.-smoothstep(.13,.45,abs(behind)));
 float ramp=clamp((1.32-rest.z)*.53125,0.,2.72);
 float base=ramp+.094*(1.-smoothstep(1.8,2.13,rest.z));
 result.y=mix(result.y,base,track*(1.-load)*(1.-hem));
 return result;
}

void main(){P=p;dyeUV=vec2(p.x/6.24+.5,(p.z+3.8)/5.57);
if(kind==15.)P=gatherSilk(p);
 if(hung>0.){
   vec3 shift=suspension[gl_VertexID/int(hung)];
   if(hung>100.||p.y<10.59)P+=shift;
 }
 if(kind==12.){
  dyeUV=p.xy-vec2(0,5.11);
  P.yz+=vec2(-.31,.99)*moonRig;
 }
 P.y+=lift;UV=tex;N=n;if(kind==28.){P=origin+shape*p;N=shape*n;}if(cloth>.5)P.y*=smoothstep(3.4,5.75,abs(p.x))-.01;if(person>.5&&person<1.5){P=origin+shape*p;N=transpose(inverse(shape))*p;}if(depthPass>.5){gl_Position=vec4((P.x+.59*P.z)/15.,(P.y-5.-.88*P.z)/14.,-P.z/12.,1.);return;}vec3 v=basis*(P-center);float w=dist-v.z;gl_Position=vec4(v.xy*scale+vec2(0.,focusY*w),w*1.002-.2,w);}`)
shader(gl.FRAGMENT_SHADER,`
in vec2 dyeUV;uniform float haul;uniform sampler2D paper;in vec2 UV;uniform float sceneE;uniform vec3 strike;uniform float wing;uniform vec3 walker,eye;in vec3 P,N;uniform vec3 base,emit;uniform float clean,moon,floorMat,person,kind,depthPass;
uniform sampler2D shadowTex,art;uniform float ledScene,customArt;uniform vec2 size;
out vec4 col;
float hash(vec2 q){vec3 p=fract(q.xyx*vec3(.1031,.103,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float sq(float a){return a*a;}
float beam(vec3 src,vec3 dir,vec3 ray,float spread){
 vec3 v=src-eye;vec3 side=cross(ray,dir);float denom=max(.0001,dot(side,side));
 float t=dot(cross(v,dir),side)/denom;
 vec3 w=eye+ray*t-src;float h=dot(w,dir);float rad=.09+spread*max(h,0.);
 float l=length(w-dir*h)/rad;
 return exp(-l*l*1.85)*smoothstep(-rad,rad,length(P-eye)-t)*smoothstep(-.23,.18,h)*exp(-.176*h)*(1.+.16*sin(26.*l));
}
vec3 proj(vec3 a){return vec3((a.x+.59*a.z)/15.,(a.y-5.-.88*a.z)/14.,-a.z/12.);}
void main(){
 if(depthPass>.5){col=vec4(1);return;}
 if(floorMat>.5){
 float shade=exp(-dot((P.xz-walker.xz)*vec2(2.2,3.7),(P.xz-walker.xz)*vec2(2.2,3.7)))*exp(-abs(P.y-walker.y)*7.);
 if(ledScene>.5){
   vec2 delta=vec2(max(0.,abs(P.x)-3.),P.z-3.72);
   float shadow=exp(-dot(delta,delta)*4.5);
   float leg=exp(-sq((abs(fract(P.x/1.6)-.5)-.43)*12.)-sq((abs(delta.y)-.35)*13.));
   shade=max(shade,shadow*(.58+.47*leg));
  }
  col=vec4(vec3(.052,.071,.104)*(1.-.79*shade),1.);return;}
 if(kind==28.){
   vec3 axis=normalize(N),view=normalize(eye-P);
   float f=max(0.,dot(axis,normalize(vec3(-.48,.83,.55))));
   float v=max(0.,dot(axis,view));
   float grain=sin(37.7*UV.y+.73*sin(22.*UV.x)+sin(14.*UV.y+22.*UV.x));
   float weave=sin(UV.x*1780.)*sin(UV.y*502.);
   vec3 color=UV.x>.562?vec3(.99,.935,.781)*(.97+.04*weave+.018*grain):mix(vec3(.67,.394,.155),vec3(.99,.779,.438),.59+.16*grain);
   col=vec4(color*(.54+.32*f+.27*v)+vec3(.085,.031,.02)*pow(1.-v,2.),1.);return;
 }
 if(kind==16.){
 vec3 ink=texture(art,UV).rgb;
 float bright=ink.r*(.84+.16*sin(25.13274*UV.x));
 vec3 jade=vec3(.01,1.02,.54)*bright;
 col=vec4(jade*(.78+.22*smoothstep(3.,7.,P.y)),1.);return;}
 if(kind==26.){
  float x=UV.x*18.;
  float crease=abs(fract(x)*2.-1.);
  float side=step(.5,fract(x));
  vec3 fiber=texture(paper,UV).rgb;
  float shade=.86+.105*crease+.055*side-.09*exp(-crease*18.);
  col=vec4(fiber*shade+vec3(.046,.039,.023)*pow(crease,12.),1.);
  return;
 }
 if(kind==21.){col=vec4(texture(paper,UV).rgb,1.);return;}
 if(person==1. && kind>=22.){
  vec3 n=normalize(N),v=normalize(eye-P);
  float nv=dot(n,v);
  if(nv<0.) discard;
  vec3 r=reflect(-v,n);
  float key=max(0.,dot(r,normalize(vec3(-.48,.63,.61))));
  float edge=pow(1.-nv,2.);
  float flash=pow(key,95.)+.44*pow(key,16.)+.7*pow(max(0.,dot(r,normalize(vec3(.72,.48,.5)))),140.);
  float band=exp(-42.*abs(r.y-.22));
  vec3 c=base*(.43+.5*nv+.24*n.y)+vec3(.18,.24,.34)*edge;
  if(kind==23.) c=vec3(.022,.026,.049)+vec3(.13,.16,.20)*(edge+band);
  if(kind==24.) c=mix(vec3(.38,.135,.048),vec3(1.,.78,.33),.48+.42*sin(7.*r.y)+.1*r.x)+band*.36;
  if(kind==25.){
   float glow=exp(-7.*abs(r.y+.63));
   c=mix(vec3(.63,.103,.17),vec3(1.,.55,.42),.63-.33*r.y+.12*r.x)+vec3(.22,.26,.13)*glow;
   c+=edge*vec3(.32,.54,.47)+.10*band;
  }
  col=vec4(c+vec3(1.,.97,.9)*flash,kind==25.?min(1.,.72+edge+flash):1.);return;
 }
 if(kind==14.){
  vec2 st=vec2(.5+P.x/16.6,(10.49-P.y)/10.4);
  vec2 src=mix(vec2(226.+1050.*st.x,217.-10.*st.x),vec2(209.+1077.*st.x,877.+10.*st.x),st.y)/vec2(1439.,1080.);
  vec3 pixel=texture(art,mix(src,st,customArt)).rgb;
  col=vec4(mix(clamp((pixel-.037)*1.22,0.,1.),pixel,customArt),1.);return;
 }
 vec3 V=normalize(eye-P),n=normalize(N);if(kind==15.&&haul>0.)n=normalize(cross(dFdx(P),dFdy(P)));if(dot(n,V)<0.)n=-n;
 vec3 L=normalize(vec3(-.59,.88,1));
 float key=max(0.,dot(n,L)),x=abs(P.x);
 vec3 uv=proj(P+n*.012)*.5+.5;
 float vis=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)vis+=step(uv.z-.00068,texture(shadowTex,uv.xy+vec2(i,j)/2048.).r)/9.;
 float sh=mix(.19,1.,vis);
 vec3 m=base;
 float fiber=noise(vec2(P.x*2.+.1*sin(P.y*28.),P.y*144.+P.z*43.));
 float rough=noise(P.xy*27.+P.z*18.);
 float edge=pow(max(0.,1.-abs(dot(n,V))),3.);
 float spec=pow(max(0.,dot(normalize(L+V),n)),36.);
 float rim=pow(max(0.,dot(normalize(vec3(sign(P.x)*.85,1.,-.55)),n)),3.);
 vec3 ice=mix(vec3(.14,.77,1.),vec3(.28,.56,1.),moon);
 vec3 fire=vec3(1.,.057,.019);
 float pool=exp(-.052*sq(x-6.))*(.28+.72*exp(-.044*P.z*P.z));
 vec3 light=vec3(.09,.095,.164)+sh*key*vec3(1.23,.865,.64)+ice*(.32+rim*2.)*pool;
 light+=fire*(.18+1.9*exp(-sq((P.y-6.)*.68))+.6*moon)*(.19+.81*abs(n.y));
 vec3 c=m*light+emit*.45;
 if(kind==29.){
  float panel=abs(fract((P.x+.00001)/1.6)-.5);
  float seam=smoothstep(.484,.5,panel);
  float seat=smoothstep(.754,.78,P.y);
  float ground=.55+.45*smoothstep(.0,.42,P.y);
  vec2 d=(P.xz-walker.xz)*vec2(3.6,4.8);
  float contact=exp(-dot(d,d)-abs(walker.y-.88)*6.)*seat;
  c=base*(.58+key*sh+.23*seat)*ground*(.79+.25*fiber+.09*rough);
  c+=vec3(.34,.167,.1)*spec*sh+vec3(.113,.025,.017)*rim;
  c*=(1.-.58*seam*seat)*(1.-.68*contact);
 }
 if(kind==6.){float r=fract(P.y/.17+.001);float grain=.6+.52*fiber+.08*rough;
 c=m*grain*light*(.44+.56*smoothstep(.0,.28,r))*(1.-.55*moon);
 if(abs(n.z)>.9){
 float dx=abs(fract(x*3.7)-.5),dy=abs(r-.4);
 float motif=abs(dx+.64*dy-.158);
 c+=vec3(.095,.038,.012)*(.4+.6*sh)*(1.-smoothstep(.008,.047,motif))*(1.-smoothstep(.12,.26,fwidth(r)));
 c*=.75+.25*smoothstep(.01,.165,r);
 }
 c+=fire*(.026+.19*moon)*smoothstep(.4,1.,r)+ice*.08*max(0.,n.y);}
 if(kind==3.||kind==4.||kind==5.){c*=.54+.7*fiber+.13*rough;c+=(vec3(1.,.65,.3)*spec*sh+ice*rim*.18)*(.55+rough);
 if(kind==3.&&abs(P.x)<8.15&&P.z<1.08)c=mix(c,vec3(.57,.032,.022),.67*moon);}
 if(kind<=2.){c*=.43+.42*rough+.13*fiber;c+=fire*(.018+.24*max(0.,-n.y)+.08*edge)*(.22+.78*vis);c+=vec3(.9,.25,.085)*sh*spec*.58;}
 if(kind==8.){c=vec3(.002,.0024,.006)+ice*.024*exp(-.17*sq(x-7.)-.06*sq(P.y-6.));c+=moon*fire*.22*exp(-.94*abs(length(P.xy-vec2(0,5.11))-1.7))*step(P.z,-5.);}
 if(kind==9.){col=vec4(.42,.327,.247,1.);return;}
 if(kind==12.){float r=length(dyeUV)/1.72;
 c=mix(vec3(3.25,.146,.062),vec3(1.44,.011,.012),smoothstep(.24,1.,r))*(.73+.2*noise(P.xy*4.)+.12*rough+.08*fiber);c+=vec3(.65,.15,.03)*smoothstep(.982,1.,r);
 float ring=length(vec2(strike.y==0.?abs(P.x)-.782:P.x-.782*strike.y,P.y-3.918));
 c+=vec3(2.1,.95,.23)*strike.x*(exp(-4.*ring)+.5*exp(-110.*sq(ring-strike.z*3.6)));
 }
 if(kind==13.||kind==11.){float fold=kind==13.?.55+.45*sin(17.*x):.41+.35*key+.24*sin(28.*(P.z+.24*P.x)+sin(P.x*7.));c=base*(.13+fold*fold*1.14)*(.44+.76*sh)*(.7+.37*rough)+vec3(.36,.044,.028)*edge;
 if(kind==13.){float trim=P.y-7.55-1.96*pow(max(0.,1.-max(0.,x-.38)/4.08),1.63)-.026*cos(11.*x);c*=.23;c+=vec3(.20,.065,.021)*(.24+.76*fold)*(1.-smoothstep(.006,.022,abs(trim-.064)));}}
 if(kind==15.){
 vec2 texUV=dyeUV;
 vec3 dye=texture(art,texUV).rgb;
 float stroke=smoothstep(.1,.68,dye.r);
 float fold=clamp(dot(n,normalize(vec3(.16,.21,1.))),0.,1.);
 float pool2=exp(-.065*P.x*P.x-.18*sq(P.z+1.1));
 pool2=mix(pool2,.94,haul);
  float crease=noise(vec2(P.x*1.4,51.*P.z+sin(P.x*3.)));
 c=mix(vec3(.006,.0013,.002),vec3(.56,.004,.002),stroke)*(.12+.9*pool2)*(.13+1.27*fold*fold)*(.8+.18*crease+.07*rough)*(.54+.46*vis);
 c+=vec3(.083,.005,.003)*pow(fold,5.)*stroke;
 }
 if(moon>.5&&P.z< -1.5&&kind<=2.&&P.y>5.4){
 float fall=1.-.991*smoothstep(8.24,10.31,P.y);
 c*=fall*vec3(.91,.48,.42);
 }
 if(kind==5.&&P.y>5.9&&P.z<-.2)c=vec3(.044,.001,.003)*(.24+.52*key);if(kind==10.)c=vec3(4.,.27,.012);
 if(kind==27.){
  vec3 thread=texture(paper,UV).rgb;
  vec3 warp=m*(.92+.15*fiber+.12*rough);
  vec3 ink=mix(warp,emit,thread.r);
  ink=mix(ink,vec3(.88,.49,.105),thread.g);
  ink=mix(ink,vec3(1.,.83,.45),thread.b);
  col=vec4(pow(max(vec3(.0001),ink*(.41+.71*key*sh)+vec3(.22,.28,.38)*edge*.5+vec3(.95,.74,.32)*spec*(.06+.33*thread.r)),vec3(.48)),1.);
  return;
 }
 if(person>.5){c=m*(vec3(.24,.26,.34)+sh*key*vec3(1.28,1.14,.94))+ice*edge*.35+vec3(1.,.23,.09)*rim*.19+c*.09;}
 c*=1.-.88*exp(-dot(P.xz-walker.xz,P.xz-walker.xz)*7.-abs(P.y-walker.y)*4.);
 vec3 haze=vec3(0);
 for(int i=0;i<2;i++){
 float s=float(i*2-1);vec3 src=vec3(s*8.12,10.65,.75);
 haze+=ice*(.51*beam(src,normalize(vec3(-s*.35,-1.,.17)),-V,.185)+.37*beam(src+vec3(s*.85,0,0),normalize(vec3(-s*.095,-1.,.29)),-V,.125)+.18*beam(src,normalize(vec3(-s*.78,-1.,.08)),-V,.116));
 float d=length(cross(src-eye,V));haze+=ice*.58*exp(-d*2.6)*step(length(src-eye)-.8,length(P-eye));}
 if(ledScene>.5&&person<.5){c*=kind==10.?1.:kind==29.?.53:.27;haze*=.065;}if(wing>.5){
 float patina=.34+.44*noise(P.xy*vec2(35.,6.))+.25*noise(P.xy*vec2(84.,19.))+.15*rough;
 vec3 amber=vec3(1.,.37,.065);
 vec3 blue=vec3(.004,.42,1.);
 float wash=exp(-.46*P.y);
 float bounce=pow(max(0.,dot(n,normalize(vec3(-sign(P.x)*.39,.84,-.5)))),2.);
 vec3 wood=base*vec3(1.,.9,.68)*patina;
 c=wood*(.058+.38*key*sh)+amber*wood.r*(.36+.67*key)*wash*2.3*(.16+.84*vis);
 c+=blue*(.004+1.72*bounce+.17*edge)*(.32+.68*patina)*(.39+.61*sh);
 c+=.18*spec*vec3(1.,.77,.53);
 if(kind==5.)c*=.48;
 if(kind==8.)c*=.11;
 if(kind==10.)c=vec3(3.1,.009,.014);
 if(kind==2.||kind==1.||kind==0.)c=base*(.15+.72*key*sh+.49*wash)+blue*bounce*.36;
 if(kind==3.||kind==4.){
 float vertical=noise(vec2((x+P.y*.204)*68.,P.y*1.6));
 c*=.59+.46*vertical;
 if(n.y>.75)c=mix(c,blue*(.32+1.7*sh),.75);
 }
 if(kind==5.)c+=blue*.55*edge;
 haze*=.27;
 }
 if(kind==15.)haze*=.16;c+=haze*(.77+.25*noise(V.xy*42.));
 vec2 st=gl_FragCoord.xy/size-.5;
 c*=1.-.68*dot(st,st);
 if(sceneE>.5&&person<.5){
 // Keep the stairs and both wings readable in the emerald cue.
 float wash=exp(-.045*sq(x-5.)-.035*sq(P.y-2.6));
 c=c*vec3(.39,.56,.55)+base*vec3(.094,.118,.112)*(.53+.47*key)
   +vec3(.004,.032,.023)*wash*(.3+edge+.52*key);
 if(kind==8.)c*=.32;
 }
 c=mix(c,(kind==15.?pow(texture(art,dyeUV).rgb,vec3(2.2)):base)*(.31+.9*key*sh+.2*abs(n.y))+emit,clean);
 c=max(c,vec3(0));c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 col=vec4(pow(c,vec3(.45455))+(hash(gl_FragCoord.xy)-.5)*.016,1.);
}
`)
gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.clearColor(.012,.017,.031,1)
function unpackGLB(base64){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(base64)
 const raw=atob(base64),bytes=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
 return bytes
}
let bytes=window.stageData,len=new DataView(bytes.buffer).getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(bytes.slice(20,20+len))),buf=gl.createBuffer()
gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,bytes.subarray(28+len),gl.STATIC_DRAW)
let mode=location.hash=='#A'?0:location.hash=='#B'?1:location.hash=='#C'?2:location.hash=='#D'?3:location.hash=='#E'?4:0,clean=false,u=s=>gl.getUniformLocation(program,s),yaw,pitch,dist,center
let progress=0,direction=0
let follow=false,auto=0,keys=new Set(),pos=[0,0,5.64],feet=[pos,pos],swing=0,step=null,angle=Math.PI,hip=.88,clock=0
const {sin,cos,PI,hypot}=Math,add=(a,b,t=1)=>a.map((v,i)=>v+t*b[i]),sub=(a,b)=>add(a,b,-1),mul=(a,t)=>a.map(v=>v*t),unit=a=>mul(a,1/(hypot(...a)||1)),mix=(a,b,t)=>add(a,sub(b,a),t),cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a],clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
const names=['四海之泪','奏折','折扇','狗尾巴草'],spots=[[-3.84,0,7.24],[-1.28,0,3.72],[1.28,0,3.4],[2.88,0,3.72]]
let worn=[false,false,false,false],goal=-1,pick=-1,phase=0,toss=-1,portrait=false,turn0=0,near=-1,voice=null,clips=[],blocked=false,playing=-1
const el=id=>document.getElementById(id)
const player=el('player')
function reportSong(message){el('songState').textContent=message}
let armed=false,serial=0,savedVolume=1
let playingTitle='',trackId=-1,lastLine=-99,lyricOpen=true,headTilt=0,lastTilt=0
const tracks=[{"title": "四海之泪", "artist": "毛二", "cue": 0, "bpm": 88, "lines": [[3.81, "（风舞阳：哎，我还是想要我的极品红棺材头！）"], [11.67, "本想着"], [12.36, "名扬四海升官发达"], [15.27, "一桩美差换来前程潇洒"], [18.87, "没想卷入这场风波 繁缛复杂"], [26.22, "无奈何老天从不顾我挣扎"], [29.79, "船到桥头它也没有办法"], [33.66, "只求今夜过去后"], [36.84, "柳暗明花"], [43.65, "人不得外财不富"], [45.48, "马不吃夜草不肥啊"], [47.31, "大有来头 四海之泪"], [50.94, "我不如把它卖了"], [52.77, "银子换成堆"], [58.47, "哎，算了！无福消受啊！"], [61.02, "只怕有钱没命花"], [63.21, "一切都白搭"], [65.04, "村口小儿哪管心系天下"], [69.99, "换回虫儿面圣 回返家"], [74.13, "无名之草也能锦绣如花"]], "path": "./assets/track0.mp3"}, {"title": "宣德", "artist": "邵玎", "cue": 0, "bpm": 77, "lines": [[8.43, "血亲相争"], [10.38, "皇位不做真"], [15.93, "偷得龙袍"], [17.94, "此朝怎配盛"], [23.52, "乱世留下的遗恨"], [27.18, "世人言语纷"], [30.99, "如何抚平"], [32.94, "山河的伤痕"], [41.46, "都说幼龙困池中"], [45.27, "金风玉露"], [47.34, "不值一提"], [49.35, "而我在等"], [51.51, "等那风云起"], [53.64, "临驾山河图"], [55.35, "扶摇九万里"], [58.92, "脚下何来真盛世"], [62.64, "浮云苍狗"], [64.65, "满目疮痍"], [66.45, "唯有赌一场"], [68.52, "赌一场乱世之局"], [72.99, "换来黎明"], [74.76, "长久太平"]], "path": "./assets/track1.mp3"}, {"title": "笼中斗", "artist": "吴志军 · 赵钱龙", "cue": 120.84, "bpm": 84, "lines": [[2.28, "风舞阳：促织甲天下"], [7.95, "蜈蚣钳 狮子嘴"], [10.95, "朱瞻基：锅底黑 千斤背"], [13.89, "风舞阳：白牙青 两眼灰"], [16.77, "朱瞻基：蚂蚱腿 花色美"], [19.38, "风舞阳：客官您瞧好了"], [22.5, "看它铁头麒麟臂"], [23.91, "看它叫声如天雷"], [25.35, "看它一身将军气"], [26.79, "看它如同天神坠"], [29.28, "合：哎 麒麟臂 如天雷 将军气 天神坠"], [34.14, "风舞阳：看它力拔山兮 轻功如飞"], [36.87, "看它拔山逐日 面似恶鬼"], [39.69, "天下名“蟀”您错过准后悔"], [43.02, "物美价廉咯"], [45.81, "全靠咱们诸位"], [49.74, "朱瞻基：你这贪狼是吧？这甲天下是吧？"], [53.73, "好啊！那我倒要瞧瞧，是你这贪狼英勇，还是我手中这只鲲鹏威武啊，走你！"], [72.0, "村民们：斗！斗！斗！斗！斗！"], [72.6, "风舞阳：诶诶诶……别起哄啊！"], [75.93, "朱瞻基：诶，起哄，都给我起哄！"], [78.0, "村民们：斗！斗！斗！斗！"], [79.11, "斗！斗！斗！斗！斗！"], [82.41, "风舞阳：斗就斗！布场！"], [86.13, "看官们：一隅天地化作战场风沙"], [88.98, "一对鸣虫便是千军万马"], [91.83, "金戈狼烟谁能浩然叱咤"], [94.74, "哪位将军可一战惊天下"], [97.68, "人间万物都在瓮里厮杀"], [100.8, "斧钺剑戟就是利齿尖牙"], [103.38, "引纤一摆杀个地陷天塌"], [106.32, "成王败寇何人才是赢家"], [112.38, "朱瞻基：都别看别人呀，这咱们的仗还没打完呢！"], [120.84, "千斤坠！"], [122.43, "风舞阳、看官们：暗箭藏！"], [123.75, "刀出鞘！回马枪！"], [126.66, "飞索现！拳脚忙！"], [129.54, "连环套！紧提防！"], [132.51, "看官们：金戈狼烟谁能浩然叱咤"], [135.42, "哪位将军可一战惊天下"], [138.3, "千斤坠！暗箭藏！刀出鞘！回马枪！"], [141.21, "飞索现！拳脚忙！连环套！紧提防！"], [144.12, "败者寇！胜者王！人头落！戏散场！"], [146.97, "败者寇！胜者王！人头落！戏散场！"]], "path": "./assets/track2.mp3"}, {"title": "风·舞·阳", "artist": "张智涵 · 黄圣淇", "cue": 0, "bpm": 107, "lines": [[11.13, "风舞阳：日复一日 菜汤窝头疯老爹"], [15.39, "戏码上演 左刺右砍没危险"], [20.01, "没有一亩良田大宅院"], [24.54, "只有一老一少相为伴"], [28.86, "破瓦漏雨 破衣烂衫"], [31.89, "柴湿不燃 潦倒饥寒"], [35.67, "风树：反王朱棣！就算你诛我九族，本官也要剁了你！"], [39.75, "风舞阳：别别别，爹爹爹…您吓死我了！要剁出去剁，别弄的屋子里都是灰，这个您拿好了！"], [47.37, "风舞阳：一枝梅花 做您的尚方宝剑"], [51.81, "板凳做马 这床榻是金銮殿"], [56.85, "大宅大院 棉衣布鞋"], [61.35, "风树：大鱼大肉 白米白面"], [65.46, "风舞阳：你我把酒言欢赏炊烟"], [69.84, "总有那么一天会实现"], [76.32, "怪盛世太大"], [78.15, "身影太渺小"], [80.79, "藏在田野中"], [82.74, "无人来寻找"], [86.07, "天不生无用之人"], [88.26, "地不长无名之草"], [90.36, "笑谈穷潦倒"], [92.64, "花落谁能知多少"], [96.24, "怪广厦万间"], [98.22, "却少我一遭（却少我一遭）"], [100.83, "独坐村口望"], [102.78, "盼那炊烟袅（盼那炊烟袅）"], [106.23, "燕雀不知鸿鹄志"], [108.18, "只因雀鸟飞不高"], [110.46, "若有青天招"], [112.38, "我也上一次九霄"]], "path": "./assets/track3.mp3"}, {"title": "升天", "artist": "叶麒圣", "bpm": 88, "cue": 0, "lines": [[5.52, "当夜晚笼罩世界"], [8.46, "影子便有机会杀虐"], [11.04, "静悄悄吸干你的血"], [17.25, "当与你身影重叠"], [20.13, "仙人还是弄权的妖孽"], [23.79, "在你背后"], [25.23, "无数次"], [26.4, "想将你撕裂"], [33.69, "皮囊下的骨在发笑"], [36.48, "眼眶里的肉在燃烧"], [39.3, "盯着你褶皱的喉咙"], [42.06, "恨不得撕咬"], [45.15, "皮囊下的我在咆哮"], [47.88, "脸上却有谄媚的笑"], [50.67, "拿好你送来的冥界刀"], [53.94, "将你送入阴曹"], [56.04, "（好爹爹，天下马上就要大乱了，你没用了。）"], [68.49, "哪有什么无上天"], [70.98, "那是罪人前往的世界"], [74.04, "我用力翻找"], [75.42, "却找不到他肉里藏着的仙道"], [81.06, "哪有什么老神仙"], [83.58, "那是污秽的灵魂"], [85.74, "给自己的加冕"], [89.37, "他流出的血"], [90.87, "还未冷却"], [92.19, "真该给愚昧的信徒品尝"], [97.5, "是腥臭还是甘甜"], [101.73, "一颗颗丹药邪物捏造"], [104.04, "一个个信徒鬼迷心窍"], [106.44, "不足月的婴儿 瓮火中烧"], [109.08, "寻无稽的长生 夜夜笙箫"], [115.92, "皮囊下的骨在发笑"], [118.77, "眼眶里的肉在燃烧"], [121.68, "割开你褶皱的喉咙"], [124.53, "现在就让你魂飞胆消"], [128.94, "皮囊下的我在咆哮"], [131.79, "脸上却有放肆的笑"], [134.73, "拿好你送来的冥界刀"], [137.97, "此地就是阴曹"], [143.85, "皮囊剥开仍有心跳"], [146.37, "听听你的长生不老"], [149.07, "千刀万剐不足道"], [152.79, "过刀山 下火海"], [155.1, "跪在奈何桥"], [162.48, "血海深仇还未得报"], [166.23, "碎骨的风还在呼啸"], [169.47, "拿着被血淬的冥界刀"], [174.39, "将你们送入阴曹"]], "path": "./assets/track4.mp3"}, {"title": "醉灯", "artist": "李秋盟 · 宗雪健", "cue": 41, "bpm": 94, "lines": [[9.18, "马醉灯：醉里挑灯看剑"], [15.36, "梦回吹角连营"], [19.38, "……"], [21.39, "马作的卢飞快"], [24.6, "弓如霹雳弦惊"], [29.16, "了却君王天下事"], [33.18, "赢得生前身后名"], [37.26, "可怜白发生"], [54.63, "风树：狂风莫停 酆都鼓声擂"], [61.32, "盖世功名 三尺黄土灰"], [66.96, "吾有一刀 穿过冥河水"], [72.84, "奉天子令 判尔滔天罪"], [81.66, "群：赌过太平 赢来一身愧"], [87.81, "饮过沙场 敬过刀下鬼"], [93.63, "懒抬眼 望这生死场"], [99.03, "亡魂的殇 饮一碗孟婆汤"], [108.57, "马醉灯：舞阳 风莫村 皇上"], [115.98, "马醉灯：忠过君王 斩过千刃剑"], [122.04, "守过江山 看那万场醉"], [127.41, "今日退场 此生已无悔"], [133.08, "锦衣飞鱼 保江山太平"], [142.95, "风树：喂马的，老子来鬼门关接你了！反贼听好了，杀锦衣卫者，罪同谋逆，当夷三族。现给尔等机会束手就擒，如若不然……"], [164.16, "风树：南镇抚司风树！"], [166.11, "马醉灯：北镇抚司马醉灯！"], [169.35, "二人：前来，杀敌！"], [175.5, "风树：青天！黑墨！千户所！"], [180.72, "马醉灯：锦衣！飞鱼！镇山河！"], [185.88, "合唱：镇山河"], [188.31, "风树、马醉灯：绣春刀 斩尽天下罪恶！"], [196.98, "合唱：保江山 谁敢掀起风波！"], [224.73, "众人：青天！黑墨！千户所！"], [229.62, "锦衣！飞鱼！镇山河！镇山河！"], [237.36, "绣春刀 斩尽天下罪恶！"], [245.28, "保江山 谁敢掀起风波！"]], "path": "./assets/track5.mp3"}, {"title": "影子", "artist": "张泽", "cue": 22, "bpm": 90, "lines": [[24.39, "示弱的笑脸伺候"], [28.47, "灵魂的伤痛依旧"], [32.55, "按捺心中恨意残留"], [36.42, "装作毫不在意伤口"], [40.44, "绝不轻易说出口"], [45.66, "将刀紧握在手"], [55.08, "影子里的我在求饶"], [58.95, "剜心的疼痛快疯掉"], [62.88, "为了苟活到那一天"], [66.84, "学会了讨好"], [71.07, "影子里的我在哭嚎"], [74.94, "满身尽是污秽味道"], [78.9, "强撑着学会了微笑"], [83.55, "等着有一天"], [85.5, "影子会把你吃掉"]], "path": "./assets/track6.mp3"}]
const costumeTitles=['原装','靛蓝云海','玄黑鎏金','绯红织锦']
let suit=0,fitting=false
function selectSuit(i){
 if(silkBusy()||pick>=0||toss>=0||returning>=0||goal>=0)return
 suit=i
 fitting=true;portrait=true;follow=false;mx=my=aimX=aimY=0;zoomFactor=zoomGoal=1
 angle=PI;el('wardrobe').close()
 el('wear').textContent=i?'试衣 · '+costumeTitles[i]:'试衣';el('figure-note').hidden=!!i||!!window.figureLoaded
 draw()
}
// Operate directly on the single media element used to prime each action.
const deck=el('stageMusic'),seekInput=el('songSeek'),volInput=el('songVolume'),verse=el('verse')
let lyricNodes=[],nowCaption='',unmutedLevel=1,viewKey='',lastProgress=-1
function mediaClock(t){
 t=Math.floor(Math.max(0,t||0))
 return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
}
function setCaption(b,s){
 b.title=s;b.setAttribute('aria-label',s)
}
function paintLevel(input,bar,value,max,caption){
 const ratio=100*value/(max||1)+'%'
 input.style.setProperty('--filled',ratio)
 bar.style.setProperty('--progress',ratio)
 bar.querySelector('output').textContent=caption
 input.setAttribute('aria-valuetext',caption)
}
function sliderMotion(input){
 let down=null
 input.addEventListener('pointerdown',e=>{
  down=input.getBoundingClientRect()
  input.setPointerCapture(e.pointerId)
 })
 input.addEventListener('pointermove',e=>{
  if(!down||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  const d=Math.max(0,down.left-e.clientX,e.clientX-down.right)
  input.style.setProperty('--from',e.clientX<down.left?'right':'left')
  input.style.setProperty('--stretch',1+Math.min(24,down.width*.12)*Math.tanh(d/78)/down.width)
 })
 const release=()=>{down=null;input.style.removeProperty('--stretch')}
 for(const name of ['pointerup','pointercancel','lostpointercapture','blur'])input.addEventListener(name,release)
}
sliderMotion(volInput);sliderMotion(seekInput)
function adjustVolume(v){
 savedVolume=Math.min(1,Math.max(0,v))
 if(savedVolume>0)unmutedLevel=savedVolume
 if(!armed)player.volume=savedVolume
 musicUI()
}
function switchMute(){adjustVolume(savedVolume===0?unmutedLevel:0)}
function seekTo(t){
 if(playing<0||armed||!Number.isFinite(player.duration))return
 player.currentTime=Math.min(player.duration,Math.max(0,t))
 lastProgress=-1;updateLyrics()
}
function jumpSong(d){seekTo(player.currentTime+d)}
seekInput.oninput=()=>seekTo(Number(seekInput.value))
volInput.oninput=()=>adjustVolume(Number(volInput.value)/100)
seekInput.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();jumpSong((e.key==='ArrowLeft'?-1:1)*(e.shiftKey?10:5))
 }
})
function musicUI(){
 const show=playing>=0&&!armed
 const action=armed?'等待动作':blocked?'点击播放':player.ended?'重播':player.paused?'继续播放':'暂停'
 const run=show&&!blocked&&!player.ended&&!player.paused
 const key=[playing,show,playingTitle,action,savedVolume,lyricOpen,player.duration].join('|')
 if(viewKey!==key){
  viewKey=key
  if(deck.hidden===show){deck.hidden=!show;dragChanged=true}
  deck.classList.toggle('running',run)
  deck.classList.toggle('compact',!lyricOpen)
  el('words').hidden=!lyricOpen
  el('panelToggle').disabled=!show
  el('panelToggle').textContent=show?action:'暂停'
  el('retryScore').hidden=!blocked||!show
  if(!show){trackId=-1;lastLine=-99;lastProgress=-1;return}
  setCaption(el('scoreToggle'),action)
  el('playShape').setAttribute('d',run?'M6 4h4v16H6zm8 0h4v16h-4z':'M6 3v18l15-9z')
  const muted=savedVolume===0
  setCaption(el('muteScore'),muted?'取消静音':'静音')
  el('soundShape').setAttribute('d',muted?'M16 9l6 6m0-6-6 6':savedVolume<.5?'M16 8q4 4 0 8':'M16 8q4 4 0 8M19 5q7 7 0 14')
  volInput.value=Math.round(savedVolume*100)
  paintLevel(volInput,el('volumeBar'),savedVolume,1,volInput.value+'%')
  const duration=Number.isFinite(player.duration)?player.duration:0
  seekInput.disabled=!duration;seekInput.max=duration||1
  el('total').textContent=duration?mediaClock(duration):'--:--'
  lastProgress=-1
 }
 if(show)updateLyrics()
}
function toggleWords(){
 lyricOpen=!lyricOpen
 const b=el('wordsToggle')
 setCaption(b,lyricOpen?'收起歌词':'展开歌词')
 b.setAttribute('aria-expanded',String(lyricOpen))
 if(lyricOpen&&playing>=0&&!armed)loadLyrics(tracks[playing])
 musicUI();dragChanged=true
}
function centerLyric(){
 const line=lyricNodes[lastLine+1]
 if(!line||!lyricOpen||deck.hidden)return
 verse.style.transform='translateY('+(-(line.offsetTop+line.offsetHeight/2))+'px)'
}
new ResizeObserver(centerLyric).observe(el('words'))
function loadLyrics(song){
 trackId=playing;lastLine=-99;nowCaption=playingTitle
 el('songName').textContent=playingTitle
 el('songName').title=playingTitle
 el('singer').textContent=song.replacement?'本地音频':song.artist
 const rows=song.replacement?[[null,'暂无同步歌词']]:[[null,'前奏'],...song.lines,[null,'尾奏']]
 lyricNodes=rows.map(([at,words])=>{
  const b=document.createElement(at===null?'div':'button')
  b.className='lyric';b.textContent=words
  if(at!==null){
   b.type='button';b.tabIndex=-1;b.title='跳到 '+mediaClock(at)
   b.onclick=()=>seekTo(at)
  }
  return b
 })
 verse.replaceChildren(...lyricNodes)
}
function updateLyrics(){
 if(playing<0||armed)return
 const song=tracks[playing],lines=song.lines,t=player.currentTime||0
 if(trackId!==playing||nowCaption!==playingTitle)loadLyrics(song)
 const frame=Math.floor(t*10)
 if(frame!==lastProgress){
  lastProgress=frame
  seekInput.value=t
  const ts=mediaClock(t)
  if(el('elapsed').textContent!==ts)el('elapsed').textContent=ts
  paintLevel(seekInput,el('seekBar'),t,Number(seekInput.max),ts)
 }
 if(!lyricOpen)return
 let k=-1
 if(!song.replacement){
  while(k+1<lines.length&&lines[k+1][0]<=t+.001)k++
  if(k===lines.length-1&&t-lines[k][0]>12&&player.duration-lines[k][0]>19)k++
 }
 if(lastLine===k)return
 const was=lastLine
 if(was!==-99){
  lyricNodes[was+1]?.classList.remove('current')
  lyricNodes[was+1]?.style.removeProperty('font-size')
 }
 lastLine=k
 const active=lyricNodes[k+1]
 active.classList.add('current')
 // A seek or song change should never scroll through the intervening verses.
 const instant=Math.abs(was-k)>1||player.seeking
 if(instant)verse.style.transition='none'
 active.style.removeProperty('font-size')
 const available=el('words').clientHeight
 if(available&&active.offsetHeight>available*.88){
  active.style.fontSize=Math.max(12,Math.min(18,Math.floor(available*.75/3)))+'px'
 }
 centerLyric()
 if(instant){void verse.offsetHeight;verse.style.removeProperty('transition')}
}

function loadTrack(i){
 let song=tracks[i]
 if(!clips[i]&&song.path)clips[i]=new URL(song.path,document.baseURI).href
 if(!clips[i]){
  let raw=song.data,bytes
  if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(raw)
  else{
   let str=atob(raw);bytes=new Uint8Array(str.length)
   for(let n=0;n<bytes.length;n++)bytes[n]=str.charCodeAt(n)
  }
  clips[i]=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}))
 }
 playingTitle=song.replacement||song.title
 if(player.src!==clips[i])player.src=clips[i]
}
function linkSongs(){
 player.onloadedmetadata=player.ondurationchange=player.ontimeupdate=player.onseeked=musicUI
 player.onvolumechange=()=>{if(!armed){savedVolume=player.volume;musicUI()}}
 player.onplay=player.onpause=player.onplaying=()=>{
  if(voice!==player)return
  if(!player.paused)blocked=false
  reportSong(playingTitle+' · '+(armed?'等待动作开始':player.paused?'已暂停':'正在播放'))
  musicUI()
 }
 player.onended=()=>{if(voice===player){reportSong('播放完毕');musicUI()}}
 player.onerror=()=>{if(voice===player){blocked=true;reportSong('加载失败，请重试');musicUI()}}
}
linkSongs()
function silence(){
 serial++
 if(voice){voice.pause();voice.currentTime=0;voice.volume=savedVolume;reportSong('已停止')}
 armed=false;voice=null;playing=-1;blocked=false;el('soundRetry').hidden=true
 musicUI()
}
function requestPlayback(){
 let id=++serial
 blocked=false
 player.play().catch(()=>{
  if(id!==serial||!voice)return
  blocked=true;reportSong('请点击播放');hud()
 })
}
function prepareSong(i){
 silence()
 loadTrack(i)
 armed=true;playing=i;voice=player
 savedVolume=player.volume
 player.volume=0;player.muted=player.volume>0;player.currentTime=0
 requestPlayback();musicUI()
}
function startScore(i){
 if(!armed||playing!==i)return
 player.currentTime=tracks[i].replacement?0:tracks[i].cue
 armed=false;player.volume=savedVolume;player.muted=false
 if(player.paused||blocked)requestPlayback()
 reportSong(playingTitle+' · 正在播放');musicUI()
}
function toggleScore(){
 if(armed||playing<0)return
 if(player.ended){playAt(playing);return}
 if(blocked||player.paused){player.muted=false;player.volume=savedVolume;requestPlayback()}
 else{serial++;player.pause()}
 musicUI()
}
function playAt(i){
 silence()
 if(i<0)return
 loadTrack(i);playing=i;voice=player
 player.currentTime=tracks[i].replacement?0:tracks[i].cue
 player.volume=savedVolume;player.muted=false;requestPlayback();hud()
}
function audioFile(e,i){
 let file=e.target.files[0];if(!file)return
 if(playing===i)silence()
 if(clips[i])URL.revokeObjectURL(clips[i])
 clips[i]=URL.createObjectURL(file)
 tracks[i].replacement=file.name
 el('track'+i).textContent=file.name
}
function proximity(){
 if(!propsEnabled()||silkBusy()||returning>=0||goal>=0||pick>=0||toss>=0){near=-1;return}
 let best=-1,d=1.03
 spots.forEach(([x,,z],i)=>{let r=hypot(pos[0]-x,pos[2]-z);if(r<d){best=i;d=r}})
 if(near>=0&&hypot(pos[0]-spots[near][0],pos[2]-spots[near][2])<1.16&&best<0)return
 near=best
}
function resetProps(){silence();clearTrip();goal=pick=toss=near=-1;worn.fill(false);phase=0;portrait=false}
// The route uses the same 32 cm stride and foot IK as keyboard walking.
const gripZ=-3.64, centerZ=3.40
let silk='covered', silkTime=0, silkTurn=0, pulled=0
const atSilk=()=>mode===3&&silk==='covered'&&Math.abs(pos[0])<.49&&Math.abs(pos[2]-gripZ)<.49
// The visible cloth extends from the upper fold to the draped apron.
function onDrape(){
 if(mode!==3||silk!=='covered')return false
 const v=(pos[2]+3.8)/5.12
 return v>=-.052&&v<=1.162&&Math.abs(pos[0])<=2.435+5.84*Math.pow(clamp(v*1.067+.021),1.85)
}
const silkBusy=()=>silk!=='covered'
const carryingSilk=()=>silk==='down'||silk==='held'
function clearSilk(){silk='covered';silkTime=pulled=0}
function pullSilk(){
 if(mode!==3)return
 if(silkBusy()){resetWalk();mx=my=aimX=aimY=0;zoomGoal=zoomFactor=1;view(0,.081);return}
 if(pick>=0||toss>=0)return
 fitting=portrait=follow=false;goal=-1;auto=0;keys.clear()
 worn[1]=worn[2]=false;mx=my=aimX=aimY=0;zoomGoal=zoomFactor=1
 silk='up';silkTime=pulled=0;near=-1
 prepareSong(4);draw()
}
function silkRoute(){
 if(silk==='held')return [0,0]
 if(silk==='up'&&Math.abs(pos[0])>.1)return [-Math.sign(pos[0]),0]
 let delta=(silk==='down'?centerZ:gripZ)-pos[2]
 if(Math.abs(delta)>.1)return [0,Math.sign(delta)]
 if(feet[swing]===pos){
  silkTurn=angle;silkTime=0
  silk=silk==='down'?'held':'grab'
 }
 return [0,0]
}
function kneel(){
 if(silk==='grab')return ease((silkTime-.33)/.65)
 return silk==='down'?1-ease((pos[2]-gripZ)/.49):0
}
// The exact same solver drives live theatre cues and offline glTF keyframes.
// Reference coordinates are in stage units, +Y up, +Z forward, +X actor's left.
const FeiyuRig=(()=>{
 const scale=1.90/.129600897,PI=Math.PI,{sin,cos,sqrt,hypot}=Math
 const plus=(a,b,q=1)=>a.map((v,i)=>v+b[i]*q),sub=(a,b)=>plus(a,b,-1)
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0)
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const mul=(v,x)=>v.map(i=>x*i),len=v=>hypot(...v),unit=v=>mul(v,1/Math.max(len(v),1e-9))
 const mix=(a,b,t)=>plus(a,sub(b,a),t)
 const clamp=(v,m=0,M=1)=>Math.min(M,Math.max(m,v))
 function rise(v,l=0,h=1){const q=clamp((v-l)/(h-l));return q*q*(3-2*q)}
 const I=[1,0,0,0,1,0,0,0,1],O=[0,0,0]
 const rx=a=>[1,0,0,0,cos(a),-sin(a),0,sin(a),cos(a)]
 const ry=a=>[cos(a),0,sin(a),0,1,0,-sin(a),0,cos(a)]
 const rz=a=>[cos(a),-sin(a),0,sin(a),cos(a),0,0,0,1]
 const apply=(r,[x,y,z])=>[r[0]*x+r[1]*y+r[2]*z,r[3]*x+r[4]*y+r[5]*z,r[6]*x+r[7]*y+r[8]*z]
 const tr=r=>[r[0],r[3],r[6],r[1],r[4],r[7],r[2],r[5],r[8]]
 const prod=(r,b)=>tr([0,1,2].flatMap(i=>apply(r,[b[i],b[i+3],b[i+6]])))
 const point=(m,v)=>plus(apply(m.r,v),m.t)
 function align(a,b){
  a=unit(a);b=unit(b)
  const [x,y,z]=cross(a,b),c=dot(a,b),k=1/Math.max(1+c,.000001)
  if(c<-.999999)return rx(PI)
  return [c+x*x*k,x*y*k-z,x*z*k+y,x*y*k+z,c+y*y*k,y*z*k-x,x*z*k-y,y*z*k+x,c+z*z*k]
 }
 const bones=[],idx={},rest={}
 function bone(n,p,x,y,z){idx[n]=bones.length;rest[n]=[x,y,z];bones.push({name:n,parent:p,pivot:rest[n]})}
 bone('Root',null,0,0,0)
 bone('Pelvis','Root',0,.418,0)
 bone('Spine','Pelvis',0,.47,0)
 bone('Chest','Spine',0,.605,0)
 bone('Neck','Chest',0,.851,0)
 bone('Head','Neck',0,.895,0)
 for(let s of [-1,1]){
  const k=s<0?'.R':'.L'
  bone('Thigh'+k,'Pelvis',s*.104,.418,0)
  bone('Shin'+k,'Thigh'+k,s*.104,.24,.012)
  bone('Foot'+k,'Shin'+k,s*.104,.076,0)
  bone('Toe'+k,'Foot'+k,s*.104,.05,.148)
  bone('Guard'+k,'Chest',s*.195,.795,0)
  bone('Arm'+k,'Chest',s*.191,.797,-.002)
  bone('Forearm'+k,'Arm'+k,s*.246,s<0?.619:.601,.006)
  bone('Hand'+k,'Forearm'+k,s*(s<0?.269:.278),s<0?.426:.379,s<0?.047:.064)
  bone('HemFront'+k,'Pelvis',s*.15,.355,.09)
  bone('HemBack'+k,'Pelvis',s*.15,.355,-.09)
 }
 bone('SilkTop','Hand.L',.276,.37,.061)
 bone('SilkMiddle','SilkTop',.293,.216,.149)
 bone('SilkEnd','SilkMiddle',.337,.052,.13)
 function solve(o={}){
  const {pick=-1,phase=0,toss=-1,worn=[],tilt=0,kneel=0,carry=0,feet=[[0,0,0],[0,0,0]],sway=0,stepLift=0}=o
  const m={},hands=[],ankles=[]
  function set(n,r=I,dest=rest[n]){m[n]={r,t:sub(dest,apply(r,rest[n]))}}
  function child(n,parent,r=I){set(n,prod(m[parent].r,r),point(m[parent],rest[n]))}
  const bend=pick>=0?rise(phase,.105,.36)*(1-rise(phase,.395,.735)):0
  const load=pick>=0?rise(phase,.12,.36):0
  const {squat=0,air=0,balance=0}=o
  const scoop=o.drum?.scoop||0
  const crouch=Math.max(bend,kneel,scoop,squat)
  const hold=i=>pick===i?load:worn[i]?1:0
  const raise=pick>=0?rise(phase,.375,.715):1
  const forward=(feet[0][0]+feet[1][0])/2
  const level=o.level??(feet[0][1]+feet[1][1])/2
  const stride=feet[1][0]-feet[0][0],pace=clamp(Math.abs(stride)/.32)
  const down=.098*squat+.179*scoop+.079*crouch+.063*kneel+.013*pace-.024*stepLift
  const dr=o.drum||{raise:0,hit:[0,0]}
  const lean=.28*squat+.085*air+1.068*scoop+(pick===0?.35:pick===3?.435:.54)*bend+.54*kneel+.047*pace+.084*carry-.042*dr.raise
  const root=[.026*sway,level-down,forward-.045*crouch]
  set('Root',I,root)
  set('Pelvis',prod(ry(-.21*stride),rz(-.022*sway)),plus(rest.Pelvis,root))
  child('Spine','Pelvis',rx(lean*.66))
  child('Chest','Spine',prod(ry(.48*stride),rx(lean*.34)))
  child('Neck','Chest',rx(-lean*.24))
  const look=toss<0?0:rise(toss,.05,.29)*(1-rise(toss,.65,.92))
  child('Head','Neck',prod(rz(tilt-.017*sway),prod(ry(-.115*look),rx(-.14*look-.19*lean))))
  const flick=toss<0?0:-.04*sin(PI*clamp(toss/.115))+.246*rise(toss,.09,.235)*(1-rise(toss,.26,.48))+.177*rise(toss,.56,.795)*(1-rise(toss,.795,.96))-.046*sin(PI*clamp((toss-.80)/.2))
  for(let i=0;i<2;i++){
   const s=i?1:-1,k=i?'.L':'.R'
   const [z,y,a=0]=feet[i]
   const foot=rest['Foot'+k],hip=point(m.Pelvis,rest['Thigh'+k])
   // The ankle takes its target from the support surface, never from the swinging pelvis.
   const ankle=plus(foot,[0,y+.21*Math.max(0,a)+.106*Math.max(0,-a),z])
   ankles.push(ankle)
   const leg=sub(ankle,hip),axis=unit(leg),l=len(leg)
   const pole=unit(sub([0,0,1],mul(axis,axis[2])))
   const knee=plus(mix(hip,ankle,.178/.342),pole,.012+Math.min(.103,sqrt(Math.max(0,.171**2-(l*.5)**2-1e-10))))
   set('Thigh'+k,align(sub(rest['Shin'+k],rest['Thigh'+k]),sub(knee,hip)),hip)
   set('Shin'+k,align(sub(foot,rest['Shin'+k]),sub(ankle,knee)),knee)
   set('Foot'+k,rx(a),ankle);child('Toe'+k,'Foot'+k)
   for(let front of [1,-1]){
    const name=(front>0?'HemFront':'HemBack')+k
    const dy=y-root[1],dz=z-root[2]
    const flare=clamp(front*dz/.2),lift=Math.max(0,dy)
    const liftGate=rise(lift,.02,.112)
    const shift=[s*(.012*(pace+crouch)+.024*liftGate),Math.min(.081,.47*lift+.010*flare),front*(.056*flare+.023*stepLift+.034*liftGate)]
    set(name,rx(-front*(.16*flare+.09*stepLift)),plus(plus(rest[name],root),shift))
   }
   const arm=rest['Arm'+k],elbow=rest['Forearm'+k],palm=rest['Hand'+k],shoulder=point(m.Chest,arm)
   const sw=(forward-z)*.61
   let goal=plus(point(m.Chest,palm),[s*(.011*pace+.012*crouch),.016*pace,sw])
   const local=(x,y,z)=>plus(root,[s*x,y,z])
   // Pick-up, presentation, and return use distinct targets in the same hand space.
   if(hold(0)){
    const gesture=pick===0?load*(1-rise(phase,.70,.98)):0
    goal=mix(goal,local(.185,.535+.19*raise,.355),gesture)
   }
   if(hold(1))goal=mix(goal,local(.276,.34+.185*raise,.365),hold(1))
   if(hold(2)&&!i)goal=mix(goal,local(.38,.30+.052*raise+flick+.088*look,.37+.14*look),hold(2))
   if(pick===3&&!i){
    const gesture=load*(1-rise(phase,.635,.958))
    goal=mix(goal,local(.208,.426+.264*raise,.349),gesture)
   }
   const pull=Math.max(carry,kneel)
   if(pull>0&&!i){
    // Anatomical right hand, behind the right hip. The free arm keeps its natural gait.
    goal=mix(goal,local(.423,.59-.33*kneel+.019*pace,-.36+.296*kneel),pull)
   }
   if(balance)goal=mix(goal,local(.52,.645+.123*air-.115*squat,.046+.135*air+.36*sw),balance)
   if(scoop)goal=mix(goal,[s*.29,.044,.22],scoop)
   if(dr.raise){
    const hit=dr.hit[i]
    goal=mix(goal,local(.521-.104*hit,.924-.089*hit,.003+.239*hit),dr.raise)
   }
   const long=len(sub(elbow,arm)),short=len(sub(palm,elbow))
   const dir=unit(sub(goal,shoulder)),length=clamp(len(sub(goal,shoulder)),Math.abs(long-short)+.01,long+short-.00002)
   const hand=plus(shoulder,dir,length)
   const d=(long*long-short*short+length*length)/(2*length)
   const v=[s*.53,-.7,-1],out=unit(sub(v,mul(dir,dot(v,dir))))
   const mid=plus(plus(shoulder,dir,d),out,sqrt(Math.max(0,long*long-d*d)))
   // Blend back exactly to the sculpted rest pose when the reach ends.
   const diff=clamp(len(sub(goal,point(m.Chest,palm)))/.073)
   const joint=mix(point(m.Chest,elbow),mid,diff)
   const wrist=mix(point(m.Chest,palm),hand,diff)
   const A=align(sub(elbow,arm),sub(joint,shoulder)),B=align(sub(palm,elbow),sub(wrist,joint))
   set('Arm'+k,A,shoulder);set('Forearm'+k,B,joint)
   const guardAim=mix(apply(m.Chest.r,[0,-1,0]),apply(A,[0,-1,0]),.27)
   set('Guard'+k,prod(align(apply(m.Chest.r,[0,-1,0]),guardAim),m.Chest.r),point(m.Chest,rest['Guard'+k]))
   const handRot=prod(rx(-.20*diff),B)
   set('Hand'+k,handRot,wrist)
   hands.push(wrist)
  }
  // Keep the top pinch in the left palm while the free end follows gravity.
  const lift=sub(hands[1],rest['Hand.L'])
  const restMotion=clamp((Math.abs(lift[2])+Math.abs(lift[1])+pace+crouch)*7)
  const tailY=Math.max(lift[1]-.02*restMotion,feet[1][1]+.015*restMotion,level)
  const open=.046*restMotion+.065*pace+.037*stepLift
  const drift=[Math.max(lift[0],open),tailY,lift[2]-.034*pace]
  // Sweep the short silk outboard around its pinch point as the left palm takes the book.
  const clothTurn=ry(.75*hold(1)+.9*scoop),pin=rest['Hand.L']
  for(const [joint,offset] of [['SilkTop',lift],['SilkMiddle',mix(lift,drift,.68)],['SilkEnd',drift]]){
   set(joint,clothTurn,plus(plus(pin,offset),apply(clothTurn,sub(rest[joint],pin))))
  }
  const palette=new Float32Array(bones.length*16)
  for(let j=0;j<bones.length;j++){
   const {r,t}=m[bones[j].name]
   palette.set([r[0],r[3],r[6],0,r[1],r[4],r[7],0,r[2],r[5],r[8],0,...t,1],16*j)
  }
  return {m,hands,ankles,palette,root}
 }
 return {solve,scale,point,bones,idx,rest,rise,clamp,apply,sub,plus,prod,tr}
})()
if(typeof module!=='undefined')module.exports=FeiyuRig



// Relative placement of both feet. Contact positions come directly from the
// original stage route, whose grid is 0.32 deep and 0.17 high.
function feiyuGait(step,swing,feet,pos,bearing,ramp=false,flat=false){
 const {rise,clamp}=FeiyuRig
 const forward=[Math.sin(bearing),-Math.cos(bearing)]
 const along=v=>(v[0]-pos[0])*forward[0]+(v[2]-pos[2])*forward[1]
 const sample=v=>[along(v),v[1]-pos[1],0]
 const targets=feet.map(sample)
 const flatLevel=(targets[0][1]+targets[1][1])*.5
 const clearance=(v,dir)=>ramp||flat?0:(v[1]>.04||Math.abs(v[2]-1.16)<.025)?-.053:0
 if(!step){
  for(let i=0;i<2;i++)targets[i][0]+=clearance(feet[i])
  return {feet:targets,level:flatLevel+.21*Math.abs(targets[0][1]-targets[1][1])}
 }
 const {start,to,foot}=step
 const u=clamp(step.time/step.len),s=Math.sin(Math.PI*u),v=rise(u),d=to[1]-foot[1]
 const stance=1-swing,side=swing?1:-1
 const z0=along(foot)+clearance(foot),z1=along(to)+clearance(to)
 const support=feet[stance]
 targets[stance][0]+=clearance(support)
 const stair=Math.abs(d)>.10&&!ramp
 const stride=stair?(d>0?rise(u,.177,.907):rise(u,.093,.823)):rise(u,.115,.885)
 const travel=(z1-z0)*stride
 let y=foot[1]+d*stride
 if(stair){
  const count=Math.round(Math.abs(d)/.17)
  if(d>0)y=foot[1]+.17*(rise(u,0,.225)+(count>1?rise(u,.28,.54):0))
  else y=foot[1]-.17*(rise(u,.775,1)+(count>1?rise(u,.46,.72):0))
 }
 const lift=(stair?.052:.074)*s*s
 const angle=(stair?.075:.14)*Math.sin(2*Math.PI*u)*s
 targets[swing]=[z0+travel,y-pos[1]+lift,angle]
 // Shift weight onto the high foot gradually before the low boot passes under the hem.
 const startHeight=(foot[1]+support[1])*.5+.21*Math.abs(foot[1]-support[1])
 const endHeight=(to[1]+support[1])*.5+.21*Math.abs(to[1]-support[1])
 const level=startHeight+(endHeight-startHeight)*v-pos[1]+(stair?.024*s*s:0)
 return {feet:targets,level,sway:-side*s,stepLift:s}
}
if(typeof module!=='undefined')module.exports=feiyuGait


// Bind stage choreography to the actual hand, chest and head frames.
let rigFrame=null
function updateRig(){
 if(suit){rigFrame=null;return}
 const gait=feiyuGait(step,swing,feet,pos,angle,mode===3,mode===2)
 if(bridgeActive())Object.assign(gait,bridgePose)
 // Tilt the soles down the cloth ramp, preserving support and heel clearance.
 if(mode===3){
  for(const foot of gait.feet){
   const z=pos[2]-cos(angle)*foot[0]
   const a=-cos(angle)*.426*ease((z+3.95)/.27)*ease((1.49-z)/.3)
   const toe=q=>.21*Math.max(0,q)+.106*Math.max(0,-q)
   foot[1]+=toe(foot[2])-toe(foot[2]+a)+.018*Math.abs(a)/.426
   foot[2]+=a
  }
 }
 const pull=silk==='grab'?ease((silkTime-.76)/.215):carryingSilk()?1:0
 const pose=FeiyuRig.solve({...gait,pick,phase,toss,worn,tilt:headTilt,kneel:kneel(),carry:pull,drum:drumPose()})
 const xAxis=[-cos(angle),0,-sin(angle)],zAxis=[sin(angle),0,-cos(angle)]
 const vector=v=>[v[0]*xAxis[0]+v[2]*zAxis[0],v[1],v[0]*xAxis[2]+v[2]*zAxis[2]]
 const world=v=>add(pos,vector(v))
 const locate=(n,q)=>world(FeiyuRig.point(pose.m[n],q))
 const hands=pose.hands.map(world)
 const handMid=mix(hands[0],hands[1],.5)
 rigFrame={...pose,world,vector,locate,grip:hands,mid:handMid}
}

// Automatic and manual steps share the same obstacles and stage boundaries.
// A hand prop owns both hands for choreography purposes, including the open fan.
const inHand=()=>worn[1]?1:worn[2]?2:-1
const handProp=i=>i===1||i===2
let returning=-1,turnBack=0,walkPlan=null
function clearTrip(){goal=returning=-1;turnBack=0;walkPlan=null}
function mark(i){
 const [x,,z]=spots[i]
 return [x+(i===2||i===3?.32:0),z-.64]
}
// Extents of the four displays including the fan rims and the grass tip.
const propBounds=[[-.29,.29,-.12,.14],[-.43,.43,-.07,.13],[-.59,.59,-.025,.06],[-.70,.06,-.035,.16]]
function clearance(x,z,i){
 const b=propBounds[i],dx=x-spots[i][0],dz=z-spots[i][2]
 return hypot(Math.max(0,b[0]-dx,dx-b[1]),Math.max(0,b[2]-dz,dz-b[3]))
}
function freeAt(x,z){
 if(!propsEnabled())return true
 const hand=inHand()
 for(let i=0;i<4;i++){
  if(i===hand)continue
  // Keep the wearable display slots free, so taking one off never spawns it in the actor.
  const radius=hand>=0?.855:.505
  if(clearance(x,z,i)<radius)return false
 }
 return true
}
function planSteps(id){
 const [tx,tz]=mark(id),sx=pos[0],sz=pos[2]
 const ix=Math.round((tx-sx)/.32),iz=Math.round((tz-sz)/.32)
 const queue=[],best=new Map()
 const dirs=[[0,1],[1,0],[-1,0],[0,-1]]
 function push(x,z,last,cost,prev){
  const key=(x+64)*640+(z+64)*5+last
  if(best.has(key)&&best.get(key)<=cost)return
  best.set(key,cost)
  const rank=cost+Math.abs(ix-x)+Math.abs(iz-z)
  let k=queue.length
  while(k&&queue[k-1].rank<rank)k--
  queue.splice(k,0,{x,z,last,cost,rank,prev,key})
 }
 push(0,0,4,0,null)
 while(queue.length){
  let a=queue.pop()
  if(a.cost>best.get(a.key))continue
  if(a.x===ix&&a.z===iz){
   let path=[]
   for(;a.prev;a=a.prev)path.push(dirs[a.last])
   return path.reverse()
  }
  for(let d=0;d<4;d++){
   const [dx,dz]=dirs[d],x=a.x+dx,z=a.z+dz
   const fromX=sx+a.x*.32,fromZ=sz+a.z*.32
   // Descend first, avoid diagonals at corners and avoid turning through the display.
   if(fromZ<1.8&&dz!==1)continue
   if(fromZ>=1.8&&sz+z*.32<1.79)continue
   if(!stepTarget(fromX,fromZ,dx,dz))continue
   push(x,z,d,a.cost+1+(a.last===4||d===a.last?0:.65)+(x===ix&&z===iz&&d!==0?.5:0),a)
  }
 }
 return null
}
function visit(i){
 i=Number(i)
 if(!propsEnabled()||silkBusy()||toss>=0||!Number.isInteger(i)||i<0||i>3)return
 if(pick>=0&&returning<0)return
 if(worn[i]&&!handProp(i)){
  if(playing===i)silence()
  worn[i]=false
  if(goal<0&&returning<0&&!worn.some(Boolean))view(0,.081);else draw()
  return
 }
 if(armed||playing===inHand()&&playing>=0)silence()
 aimX=aimY=0;zoomGoal=1;fitting=false;auto=0;keys.clear()
 returning=inHand()
 goal=i===returning?-1:i
 walkPlan=null
 if(goal>=0&&goal!==2)prepareSong(goal)
 if(pick>=0){draw();return}
 if(returning>=0&&!step&&atMark(returning)){beginTransfer(returning);draw()}
 else view(0,.16)
}
function atMark(i){
 const [x,z]=mark(i)
 return Math.abs(pos[0]-x)<.01&&Math.abs(pos[2]-z)<.01
}
function beginTransfer(i){
 pick=i;turn0=angle;portrait=true;follow=false;walkPlan=null
 if(returning>=0){
  phase=1
  turnBack=Math.abs(Math.atan2(sin(PI-angle),cos(PI-angle)))>.01?.42:0
 }else{
  phase=0;goal=-1
  if(pick===0)startScore(0)
 }
}
function route(){
 const id=returning>=0?returning:goal
 if(!atMark(id)){
  if(!walkPlan)walkPlan=planSteps(id)
  if(!walkPlan?.length){clearTrip();if(armed)silence();draw();return [0,0]}
  const [x,z]=walkPlan[0]
  // Bring the trailing foot in before a sharp change in direction.
  if(feet[swing]!==pos&&sin(angle)*x-cos(angle)*z<.8)return [0,0]
  return walkPlan.shift()
 }
 if(feet[swing]===pos)beginTransfer(id)
 return [0,0]
}
function putBack(dt){
 if(turnBack>0){
  turnBack=Math.max(0,turnBack-dt)
  angle=turn0+Math.atan2(sin(PI-turn0),cos(PI-turn0))*ease(1-turnBack/.42)
  return true
 }
 // Reverse the same grip, reach and bend, restoring the display before walking away.
 phase=clamp(phase-dt/1.62)
 if(phase===0){
  worn[returning]=false
  returning=pick=-1;walkPlan=null;near=-1
  if(goal>=0||!worn.some(Boolean))view(0,.14)
 }
 return true
}

// Stage cues share the scene clock, player, navigation and skinned actor.
const propsEnabled=()=>mode===0
let chairTime=0,drum='idle',drumTime=0,beatIndex=0,moonLift=0
const strikes=[55,...([0,1.01,2.02,3.03,4.04,5.05,6.05,7.06,8.07,9.08,10.09,11.16,12.22,12.68,13.05,13.69,14.27,14.63,15.45,16.22,16.91,17.56,17.98,18.59,19.21,19.69,20.25,20.73,21.45,22.23,22.68,23.2,23.82,24.19,24.59,25.11,25.45,25.81,26.35,26.75,27.09,27.53,27.89,28.26,28.84,29.21,29.6,30.07,30.68,31.2,31.71,32.14,32.76,33.38,34.01,34.44,34.89,35.46,36.19,36.71,37.18,37.59,37.98,38.32,38.72,39.29,39.85,40.24,40.6,41.03,41.46,41.81,42.42,42.81,43.72,44.31,44.9,45.35,45.71,46.06,46.43,46.81,47.74,48.21,48.72,49.25,49.63,50.38,50.9,51.75,52.59,53.05,53.63,54.08,54.67,55.14,55.56,56.33,57.03,57.59,58.22,58.84,59.55,60.05,60.51,60.86,61.24,61.61,62.02,62.6,62.96,63.33,63.7,64.04,64.4,64.82,65.16,65.51,65.93,66.55,67.24,67.81,68.87,69.43,70.01,70.42,70.77,71.48,71.91,72.3,72.69,73.33,73.78,74.13,74.81,75.23,75.75,76.33,77.13,77.72,79.28,80.78,81.23,81.79,82.18,82.88,83.22,83.63,83.99,84.34,84.79,85.39,86.12,86.5,86.9,87.26,87.61,88.01,88.65,89.05,89.39,89.77,90.12,90.57,91.02,91.41,91.9,92.28,92.63,92.98,93.4,93.82,94.26,94.86,95.22,95.68,96.31,96.67,97.03,97.41,98.11,98.74,99.17,99.59,100.07,100.65,101.02,101.38,102.08,102.43,103.04,103.53,103.94,104.5,104.96,105.94,106.75,107.14,108.09,109.04,110.27,111.49,112.09,113.63,114,114.34,114.69,115.24,115.74,116.26,116.64,117.34,117.69,118.06,118.43,119.31,119.79,120.17,120.87,121.28,121.92,122.29,122.64,122.99,123.34,123.69,124.05,124.73,125.09,125.47,125.81,126.22,126.69,127.23,127.59,128.27,128.94,129.38,130.03,130.43,130.8,131.14,132.17,132.71,133.25,133.93,134.29,134.63,135,135.89,136.79,137.68,138.43,138.93,139.42,139.84,140.49,141.41,142.12,142.98,143.45,143.83,144.19,144.55,145.27,145.62,145.97,146.31,146.65,147.01,147.38,147.74,148.13,148.5,149.09,149.46,149.8,150.18,150.52,150.92,151.37,151.95,152.29,152.66,153.01,153.38,153.83,154.22,154.78,155.24,155.7,156.05,156.41,157.1,157.48,157.9,158.52,158.87,159.36,159.73,160.11,160.86,161.34,161.69,162.05,162.56,163.26,163.6,164.06,164.5,164.87,165.38,165.79,166.19,166.72,167.43,168.03,168.6,169.04,169.7,170.07,170.79,171.19,171.73,172.08,172.47,173.1,173.8,174.15,174.77,175.4,175.78,176.35,176.78,177.36,177.99,178.64,179.28,179.63,180.26,180.73,181.21,181.56,182.03,182.53,182.89,183.43,184.12,184.79,185.42,186.1,186.71,187.36,188.01,188.41,188.94,189.28,189.69,190.25,190.74,191.19,191.53,191.87,192.53,193.16,193.82,194.45,194.93,195.29,195.69,196.36,196.74,197.33,197.96,198.3,198.92,199.28,199.62,200.25,200.9,201.55,202.19,202.84,203.24,203.64,204.1,204.76,205.29,205.75,206.41,207.05,207.39,207.73,208.36,208.98,209.44,209.93,210.61,211.22,211.7,212.2,212.56,213.23,213.71,214.3,214.73,215.08,215.58,216.08,216.47,216.93,217.39,217.96,218.31,218.66,219,219.37,219.98,220.42,220.84,221.58,222.22,222.83,223.17,223.58,224.11,224.62,225.28,225.67,226.39,226.76,227.26,227.68,228.03,228.7,229.29,229.67,230.07,230.56,231.25,231.86,232.2,232.85,233.22,233.57,234.15,234.49,235.13,235.73,236.12,236.73,237.3,238.04,238.41,238.79,239.27,239.62,240.06,240.58,240.94,241.49,241.9,242.24,242.78,243.16,243.75,244.23,244.79,245.44,245.78,246.22,246.57,246.98,247.34,248.01,248.54,248.98,249.51,249.92,250.38,250.84,251.2,251.62,252.18,253.14,254.1,254.47,255.13,255.66,256.13,256.6,256.96,257.67,258.3,258.65,258.99,259.5,259.94,260.33,260.87,261.54,262.04,262.53,262.87,263.44,263.81,264.15,264.69,265.12,265.47,266.06,266.69,267.35,267.69,268.07,268.52,268.98,269.33,270.03,270.51,270.86]).filter(t=>t>=55.36)]
const activeDrum=()=>drum!=='idle'
function restartChairs(){
 if(mode!==0)return
 chairTime=0;aimX=aimY=mx=my=0;zoomGoal=zoomFactor=1
 if(pick<0&&toss<0)view(0,.081)
}
// The score is the only clock. Sample the route afresh even on a backward seek.
let moonRoute
const entrance=41,firstBeat=55,topMark=[0,2.72,-4.28]
function planMoon(){
 let from=step?step.to:pos,facing=step?step.end:angle,leg=swing,plants=feet.slice(),total=0
 moonRoute=[]
 function append(move,remaining){
  moonRoute.push({move,plants:plants.slice(),leg,at:total,duration:remaining})
  total+=remaining
  plants[leg]=move.to;leg=1-leg;from=move.to;facing=move.end
 }
 if(step)append({...step},step.len-step.time)
 function stride(to,end,d){
  append({start:from,to,turn:facing,end,foot:plants[leg],time:0,len:d},d)
 }
 // First face the path, then join the centre aisle before taking the stairs.
 const pivot=end=>{
  const turn=Math.abs(Math.atan2(sin(end-facing),cos(end-facing)))
  if(turn>.01||plants[leg]!==from)stride(from,end,.23+.105*turn)
 }
 for(const a of [0,2]){
  const dir=Math.sign(topMark[a]-from[a])
  if(Math.abs(topMark[a]-from[a])<.1)continue
  const end=a===0?dir*PI/2:dir>0?PI:0
  pivot(end)
  while(Math.abs(topMark[a]-from[a])>.1){
   const next=stepTarget(from[0],from[2],a===0?dir:0,a===2?dir:0)
   if(!next)throw Error('顶阶走位被阻挡')
   stride(next,end,next[1]===from[1]?.265:.405)
  }
 }
 pivot(0)
 const moonArrive=Math.min(11.28,total*1.24)
 for(const s of moonRoute)s.startAt=total?s.at*moonArrive/total:0
 for(const s of moonRoute)s.seconds=s.duration*moonArrive/total
}
function startMoon(){
 if(mode!==1)return
 if(activeDrum()){resetWalk();view(0,.081);return}
 keys.clear();auto=0;portrait=fitting=follow=false;near=-1
 aimX=aimY=mx=my=0;zoomGoal=zoomFactor=1
 planMoon()
 drum='walk';drumTime=entrance;beatIndex=0
 playAt(5);moonAction(0);draw()
}
function moonAction(dt){
 if(player.ended){
  if(drum!=='end'){drum='end';drumTime=0}
  drumTime+=dt
  moonLift=1-ease(drumTime/.78)
  if(drumTime>2.05){drum='idle';drumTime=0;silence()}
  return true
 }
 drumTime=Math.max(entrance,player.currentTime||0)
 const time=drumTime-entrance
 const lane=moonRoute.find(s=>time<s.startAt+s.seconds)
 if(lane){
  const {move,leg,plants,duration,startAt,seconds}=lane
  swing=leg;feet=plants.slice()
  step={...move,time:move.time+duration*clamp((time-startAt)/seconds)}
  const t=step.time/step.len
  angle=step.turn+Math.atan2(sin(step.end-step.turn),cos(step.end-step.turn))*ease(t*(step.to===step.start?1:1.6))
  pos=mix(step.start,step.to,t)
 }else{
  step=null;angle=0;pos=topMark;feet=[pos,pos];swing=0
 }
 drum=lane?'walk':drumTime<52.34?'ready':drumTime<53.98?'pick':drumTime<firstBeat?'raise':'play'
 moonLift=ease((drumTime-53.77)/.94)
 return true
}
function drumPose(){
 const out={raise:0,scoop:0,held:false,hit:[0,0],flash:0}
 if(!activeDrum())return out
 const end=drum==='end'
 const t=end?55.2-drumTime*1.5:drumTime
 out.scoop=ease((t-52.34)/.72)*(1-ease((t-53.22)/.86))
 out.held=t>=53.13
 out.raise=ease((t-53.93)/.77)
 if(end)return out
 if(t<firstBeat){
  const x=ease((t-54.71)/.29)
  return {...out,hit:[x,x]}
 }
 while(beatIndex>0&&strikes[beatIndex]>t)beatIndex--
 while(beatIndex+1<strikes.length&&strikes[beatIndex+1]<=t)beatIndex++
 for(let j=beatIndex;j<=Math.min(strikes.length-1,beatIndex+1);j++){
  const delta=t-strikes[j],v=1-ease(delta<0?-delta/.216:(delta-.047)/.25)
  if(!j)out.hit[0]=out.hit[1]=v
  else out.hit[j%2]=Math.max(out.hit[j%2],v)
 }
 const age=t-strikes[beatIndex]
 return {...out,flash:Math.exp(-age*6),age,side:!beatIndex?0:beatIndex%2?-1:1}
}

function sceneButtons(){
 bridgeHUD()
 document.body.classList.toggle('moonScene',mode===1)
 document.body.classList.toggle('swords',mode===4)
 el('dropChairs').hidden=mode!==0
 el('drum').hidden=mode!==1
 el('drum').textContent=activeDrum()?'结束击鼓':'E 登阶击鼓'
 if(mode===1)el('hint').textContent=({idle:'',walk:'登上顶阶',ready:'准备',pick:'拾起鼓槌',raise:'举槌',play:'醉灯',end:'收势'})[drum]
}
function startKnife(){
 if(mode!==4)return
 progress=0;direction=1
 if(lyricOpen)toggleWords()
 playAt(6);view(0,.081)
}
function liftKnife(){
 direction=-1;silence();draw()
}
function sceneTick(dt){
 if(mode===0&&chairTime<5.8){chairTime+=dt;return true}
 if(mode===1){
  if(activeDrum()||!moonLift)return false
  moonLift=Math.max(0,moonLift-dt*.85);return true
 }
 if(mode!==4||!direction)return false
 if(direction>0&&playing===6)progress=clamp((player.currentTime-(tracks[6].replacement?0:tracks[6].cue))/4.2)
 else progress=clamp(progress+direction*dt/4.2)
 if(progress>=1||progress<=0&&direction<0)direction=0
 return true
}
// The glTF stores 11 timber blocks per chair, 12 triangles per block.
// For the upper tiers add suspension lines to the highest point of each chair.
function makeFlyBars(){
 const bars=new Map()
 for(const mesh of doc.meshes){
  if(!/^(A1|05)/.test(mesh.name))continue
  for(const part of mesh.primitives){
   if(part.material===9)continue
   const acc=doc.accessors[part.attributes.POSITION],view=doc.bufferViews[acc.bufferView]
   const data=new Float32Array(bytes.buffer,bytes.byteOffset+28+len+view.byteOffset,acc.count*3)
   const lower=mesh.name.startsWith('A1'),pieces=[]
   for(let k=0;k<data.length;k+=1188){
    let top=k
    for(let j=k;j<k+1188;j+=3)if(data[j+1]>data[top+1])top=j
    const [x,y,z]=data.slice(top,top+3)
    pieces.push({x,y,z,drop:10.38-y,delay:(lower?.05:.10)+.085*Math.abs(x)+.095*(1+sin(x*9+z*5))})
   }
   const bar={fixed:!lower,pieces,offsets:new Float32Array(3*pieces.length)}
   bars.set(part,bar)
   if(lower)bars.set(mesh.primitives[1],bar)
   else{
    let wire=[]
    for(const {x,y,z} of pieces){
     for(const [dx,dz] of [[.006,0],[0,.006]]){
      const a=[x-dx,y,z-dz],b=[x+dx,y,z+dz],c=[x-dx,10.6,z-dz],d=[x+dx,10.6,z+dz]
      wire.push(...a,...b,...c,...b,...d,...c)
     }
    }
    bar.wire=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bar.wire)
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(wire),gl.STATIC_DRAW)
   }
  }
 }
 return bars
}
const flyBars=makeFlyBars()
function moveChairs(){
 for(const bar of new Set(flyBars.values()))if(!bar.fixed)bar.pieces.forEach(({x,y,z,drop,delay},i)=>{
  let t=Math.max(0,chairTime-delay),fall=.34+Math.sqrt(2*drop/13),q=Math.min(1,t/fall),tail=Math.max(0,t-fall)
  const spring=drop*.143*Math.exp(-2.36*tail)*Math.sin(10.9*tail)
  let h=drop*(1-q*q)-spring
  const swing=.095*q*Math.sin(3.55*t+x)*Math.exp(-1.1*tail)
  bar.offsets.set([swing,h,.045*q*Math.sin(4*t+z)*Math.exp(-1.6*tail)],i*3)
 })
}
function chairLines(bar){
 gl.uniform1f(u('hung'),12);gl.uniform1f(u('kind'),9)
 gl.bindBuffer(gl.ARRAY_BUFFER,bar.wire)
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)
 gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0)
 gl.drawArrays(gl.TRIANGLES,0,bar.pieces.length*12)
 gl.bindBuffer(gl.ARRAY_BUFFER,buf)
}

// Turned beech handles, stitched cotton pads and a wrapped collar.
// Model axes: Y along the stick, origin at the middle of the grip.
const malletLength=.675,padRadius=.089
let stickMesh
function turnMallet(){
 const data=[],slices=40
 function turn(rows,cloth){
  function vertex(j,k){
   const [y,r]=rows[j],p=rows[Math.max(0,j-1)],q=rows[Math.min(rows.length-1,j+1)]
   const a=2*PI*k/slices,c=cos(a),s=sin(a)
   const radius=r*(cloth?1+.018*cos(12*a)*ease((.67-y)/.074):1)
   const normal=unit([c*(q[0]-p[0]),p[1]-q[1],s*(q[0]-p[0])])
   data.push(c*radius,y,s*radius,...normal,y,k/slices)
  }
  for(let j=1;j<rows.length;j++)for(let k=0;k<slices;k++){
   vertex(j-1,k);vertex(j,k);vertex(j,k+1)
   vertex(j-1,k);vertex(j,k+1);vertex(j-1,k+1)
  }
 }
 turn([[-.129,0],[-.128,.016],[-.125,.022],[-.12,.025],[-.105,.0255],[.01,.023],[.39,.0205],[.53,.024],[.569,.032],[.589,.033],[.61,.028],[.62,0]],false)
 for(let y of [.568,.575,.582])turn([[y-.004,.031],[y,.035],[y+.004,.032]],true)
 turn([[.584,0],[.587,.034],[.596,.057],[.609,.073],[.628,.084],[.648,.088],[.675,.089],[.702,.088],[.728,.079],[.745,.064],[.757,.045],[.763,.021],[.765,0]],true)
 const buffer=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
 return {buffer,count:data.length/8}
}
function malletFrame(i,pose){
 const sign=i?-1:1
 const anchor=[sign*.29,2.757,-4.50]
 const grip=pose.held?mix(rigFrame.grip[i],anchor,ease((pose.scoop-.975)/.025)):anchor
 const flat=unit([sign*.94,.081,-.329])
 const raised=unit([sign*.495,.85,.18])
 const impactX=sign*.782-grip[0],impactZ=-5+padRadius-grip[2]
 const strike=[impactX,Math.sqrt(Math.max(0,malletLength**2-impactX**2-impactZ**2)),impactZ]
 const arc=unit(mix(raised,unit(strike),pose.hit[i]))
 const lift=pose.held?(1-pose.scoop)*.38+.62*pose.raise:0
 const axis=unit(mix(flat,arc,lift))
 return {grip,axis,head:add(grip,axis,malletLength)}
}
function playMallets(){
 if(!stickMesh)stickMesh=turnMallet()
 const pose=drumPose()
 gl.bindBuffer(gl.ARRAY_BUFFER,stickMesh.buffer)
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,32,12)
 gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.FLOAT,false,32,24)
 gl.uniform1f(u('person'),2);gl.uniform1f(u('kind'),28)
 for(let i=0;i<2;i++){
  const {grip,axis}=malletFrame(i,pose)
  const side=unit(cross(axis,[0,0,1]))
  gl.uniform3fv(u('origin'),grip)
  gl.uniformMatrix3fv(u('shape'),false,[...side,...axis,...cross(side,axis)])
  gl.drawArrays(gl.TRIANGLES,0,stickMesh.count)
 }
 gl.disableVertexAttribArray(2)
}

// The first A1 prop contains 11 timber pieces (396 vertices). Undo its hanging
// orientation, fit the feet to y=0, and tile four copies by the seat edges.
const bench={span:1.6,height:.88,depth:.60,z:3.72,end:2.88,front:4.68}
let benchBuffer
function buildBenches(){
 const primitive=doc.meshes.find(m=>m.name.startsWith('A1')).primitives.find(p=>p.material===2)
 function points(index){
  const a=doc.accessors[index],v=doc.bufferViews[a.bufferView]
  const src=new Float32Array(bytes.buffer,bytes.byteOffset+28+len+v.byteOffset+(a.byteOffset||0),396*3)
  return Array.from({length:396},(_,i)=>Array.from(src.subarray(i*3,i*3+3)))
 }
 const xyz=points(primitive.attributes.POSITION),normal=points(primitive.attributes.NORMAL)
 const x=unit(sub(xyz[2],xyz[1])),y=unit(sub(xyz[1],xyz[0])),axes=[x,y,unit(cross(x,y))]
 const project=v=>axes.map(a=>a.reduce((s,k,j)=>s+k*v[j],0))
 const p=xyz.map(project),n=normal.map(project),seat=p.slice(0,36)
 const min=(arr,i)=>Math.min(...arr.map(a=>a[i])),max=(arr,i)=>Math.max(...arr.map(a=>a[i]))
 const center=[(min(seat,0)+max(seat,0))/2,min(p,1),(min(seat,2)+max(seat,2))/2]
 const scale=[bench.span/(max(seat,0)-min(seat,0)),bench.height/(max(seat,1)-center[1]),bench.depth/(max(seat,2)-min(seat,2))]
 const data=[]
 for(let k=0;k<4;k++){
  const origin=[(k-1.5)*bench.span,0,bench.z]
  p.forEach((v,i)=>{
   const q=sub(v,center).map((a,j)=>a*scale[j])
   data.push(...add(origin,q),...unit(n[i].map((a,j)=>a/scale[j])))
  })
 }
 const buffer=gl.createBuffer()
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW)
 return {buffer,count:data.length/6}
}
function drawBenches(){
 if(!benchBuffer)benchBuffer=buildBenches()
 gl.bindBuffer(gl.ARRAY_BUFFER,benchBuffer.buffer)
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12)
 gl.uniform1f(u('kind'),29);gl.uniform1f(u('floorMat'),0);gl.uniform1f(u('wing'),0);gl.uniform1f(u('cloth'),0)
 gl.uniform3fv(u('base'),[.68,.014,.01]);gl.uniform3fv(u('emit'),[.05,.001,0])
 gl.drawArrays(gl.TRIANGLES,0,benchBuffer.count)
}

let bridge='idle',bridgeTime=0,bridgeFacing=0,bridgePose={},bridgeStop=false,exitX=0
const firstStride=11,benchAudience=PI+.21
const bridgeActive=()=>bridge!=='idle'
function clearBridge(){
 bridge='idle';bridgeTime=0;bridgePose={};bridgeStop=false
}
function bridgeHUD(){
 document.body.classList.toggle('bridgeScene',mode===2)
 const b=el('bridge')
 b.hidden=mode!==2
 if(mode!==2)return
 const leaving=bridge==='exit'||bridgeStop
 b.textContent=leaving?'正在下凳':bridge==='approach'?'取消走近':bridgeActive()?'E 跳下长凳':'E 跳上长凳'
 b.disabled=leaving
 el('hint').textContent=({idle:'',approach:'走向凳边',jump:'起跳',intro:'',walk:'',exit:''})[bridge]
}
function toggleBridge(){
 if(mode!==2)return
 if(bridge==='approach'){clearBridge();silence();draw();return}
 if(bridgeActive()){bridgeStop=true;draw();return}
 keys.clear();auto=0;portrait=fitting=follow=false;near=-1
 aimX=aimY=mx=my=0;zoomGoal=zoomFactor=1
 bridge='approach';prepareSong(3);draw()
}
function bridgeRoute(){
 const [x,,z]=pos,dx=bench.end-x
 // From behind the bridge go around the nearest end first.
 if(z<bench.z-.1&&Math.abs(x)<3.73)return [Math.sign(x)||1,0]
 if(Math.abs(z-bench.front)>.1)return [0,Math.sign(bench.front-z)]
 if(Math.abs(dx)>.1)return [Math.sign(dx),0]
 if(feet[swing]===pos){
  bridge='jump';bridgeTime=0;bridgeFacing=angle
 }
 return [0,0]
}
function setLanding(q){
 pos=q;feet=[pos,pos];swing=0;step=null;clock=0
}
function pivotSteps(t){
 const pulse=sin(PI*t*2)**2
 const feet=[[0,0,0],[0,0,0]]
 feet[t<.5?0:1][1]=.048*pulse
 return {feet,level:.018*pulse,sway:.42*sin(PI*2*t),balance:.55}
}
// 18 strides plus a closing step. Three subdivisions at each end for the turn.
// Sample the song clock so pause, resume and seeking also control the feet.
function benchStride(seconds){
 // The audience's right is +X. Stay planted through the intro, including on a seek.
 if(seconds<firstStride){
  bridge='intro'
  setLanding([bench.end,bench.height,bench.z])
  const ready=ease((seconds-firstStride+.56)/.56)
  angle=benchAudience+(1.5*PI-benchAudience)*ready
  bridgePose={balance:.55*ready}
  return
 }
 bridge='walk'
 const phase=(seconds-firstStride)*tracks[3].bpm/30
 const cycle=Math.floor(phase/22),t=phase-cycle*22
 const sign=cycle%2?1:-1
 const direction=sign>0?PI/2:1.5*PI
 const spot=j=>[sign*(Math.max(0,Math.min(18,j))*.32-bench.end),bench.height,bench.z]
 angle=direction
 if(t>=19){
  const u=(t-19)/3
  setLanding(spot(18))
  angle=direction+sign*PI*ease(u)
  bridgePose=pivotSteps(u)
  return
 }
 const j=Math.floor(t),u=t-j,begin=spot(j),end=spot(j+1),foot=spot(j-1)
 swing=j%2;feet=[begin,begin];feet[swing]=foot
 step={start:begin,to:end,foot,time:u,len:1,turn:angle,end:angle}
 pos=mix(begin,end,u);bridgePose={balance:.55}
}
function bridgeAction(dt){
 if(bridge==='approach')return false
 if(bridge==='intro'||bridge==='walk'){
  if(!bridgeStop&&!player.ended){benchStride(player.currentTime||0);return true}
  bridge='exit';bridgeTime=0;bridgeFacing=angle;exitX=pos[0]
  silence();setLanding(pos)
 }
 bridgeTime+=dt
 const down=bridge==='exit',t=bridgeTime,face=down?PI:0
 const rotation=Math.atan2(sin(face-bridgeFacing),cos(face-bridgeFacing))
 angle=bridgeFacing+rotation*ease(t/.43)
 if(down&&t<.52)setLanding([exitX+(.32*Math.round(exitX/.32)-exitX)*ease(t/.43),bench.height,bench.z])
 if(t<.43){bridgePose=pivotSteps(t/.43);return true}
 // Same ballistic path in reverse when dismounting. Knees flex before and after flight.
 const f=clamp((t-.71)/.76),q=down?1-f:f
 const air=sin(PI*f)**2
 const squat=ease((t-.43)/.18)*(1-ease((t-.61)/.12))+ease((t-1.43)/.12)*(1-ease((t-1.55)/.22))
 const y=bench.height*q+.5*9.81*.76*.76*q*(1-q)
 const z=bench.front+(bench.z-bench.front)*q
 setLanding([pos[0],y,z])
 const lift=.092*air
 bridgePose={squat,air,balance:.55+.45*air,feet:[[.071*air,lift,-.14*air],[-.071*air,lift,.16*air]],level:0}
 if(!down&&t>1.65){
  const turn=clamp((t-1.65)/.72)
  angle=(benchAudience-2*PI)*ease(turn)
  if(t>=1.77){
   bridgePose=pivotSteps(clamp((t-1.77)/.60))
   bridgePose.balance*=1-ease(turn)
  }
 }
 if(down&&t>=1.77){
  clearBridge();angle=PI;setLanding([pos[0],0,bench.front])
 }else if(!down&&t>=2.37){
  if(!bridgeStop)startScore(3)
  benchStride(0)
 }
 return true
}

const fanFlight=[.205,.795].map(toss=>FeiyuRig.solve({worn:[false,false,true,false],toss}).hands[0])
function holdPoint(){
 if(!suit&&rigFrame)return rigFrame.grip[0]
 const bend=kneel()
 return [pos[0]-.39,pos[1]+.61-.46*bend,pos[2]-.32+.31*bend]
}
function actSilk(dt){
 const before=silkTime
 silkTime+=dt
 if(silk!=='grab')return false
 angle=silkTurn+Math.atan2(sin(PI-silkTurn),cos(PI-silkTurn))*ease(silkTime/.51)
 if(before<.98&&silkTime>=.98)startScore(4)
 pulled=0
 if(silkTime>=1.16){
  silk='down';silkTime=0;pos=[0,clothHeight(0,gripZ),gripZ];feet=[pos,pos];angle=PI
 }
 return true
}
function silkHUD(){
 const active=silkBusy(),b=el('pull')
 document.body.classList.toggle('silkOnly',mode===3)
 b.hidden=mode!==3
 b.textContent=!active?'5  扯下红绸':silk==='held'?'5  重铺红绸':'5  取消扯绸'
 b.disabled=pick>=0||toss>=0
 if(mode===3){
  if(active){
   el('act').hidden=el('cast').hidden=true
   el('hint').textContent=silk==='up'?'上阶取绸':silk==='grab'?'俯身牵绸':silk==='down'?'持绸下阶':'台中持绸'
  }else{
   el('hint').textContent=''
  }
 }
 for(let id of ['item0','item1','item2','item3','wear'])el(id).disabled=!propsEnabled()||active||(id==='wear'&&(goal>=0||pick>=0||toss>=0||returning>=0))
}

function throwFan(){
 if(!propsEnabled()||returning>=0||!worn[2]||pick>=0||toss>=0||step||goal>=0||auto)return
 fitting=false;prepareSong(2);keys.clear();turn0=angle;toss=0;portrait=true;follow=false;draw()
}
function perform(dt){
 if(bridgeActive())return bridgeAction(dt)
 if(activeDrum())return moonAction(dt)
 if(silkBusy())return actSilk(dt)
 if(pick>=0){
  if(returning>=0)return putBack(dt)
  let before=phase
  phase=clamp(phase+dt/2.35)
  if(pick!==0&&pick!==2&&before<.72&&phase>=.72)startScore(pick)
  angle=turn0+Math.atan2(sin(PI-turn0),cos(PI-turn0))*ease(phase*5)
  if(phase==1){worn[pick]=true;pick=-1}
  return true
 }
 if(toss>=0){
  const prior=toss; toss=clamp(toss+dt/1.95)
  if(prior<.50&&toss>=.50)startScore(2)
  angle=turn0+Math.atan2(sin(PI-turn0),cos(PI-turn0))*ease(toss*6)
  if(toss==1)toss=-1
  return true
 }
 return false
}
function steer(){if(bridgeActive()||activeDrum()||silkBusy()||pick>=0||toss>=0)return false;fitting=false;if(armed)silence();clearTrip();auto=0;if(portrait)view(0,.14);return true}
function hud(){
 names.forEach((n,i)=>{let b=el('item'+i);b.className=worn[i]?'on':i==near||i==goal?'near':'';b.title=worn[i]?'放回'+n:'走近并拾取'+n})
 el('act').hidden=returning>=0||near<0||pick>=0||goal>=0||toss>=0
 el('act').textContent='E '+(worn[near]?'放回':'拾取')+(names[near]||'')
 el('cast').hidden=returning>=0||!worn[2]||pick>=0||toss>=0
 el('soundRetry').hidden=true
 el('soundRetry').onclick=()=>playAt(playing)
 musicUI()
 el('hint').textContent=returning>=0?'放回'+names[returning]+(goal>=0?'，再取'+names[goal]:''):goal>=0?'走向'+names[goal]:pick>=0?['佩戴四海之泪','展开奏折','拾起折扇','衔起狗尾巴草'][pick]:toss>=0?'抛扇':worn.some(Boolean)?'再按道具可放回':'点选走近 · E 拾取'
 silkHUD();sceneButtons()
}
function portraitCam(){
 if(fitting){dist=suit?4.66:5.5;center=[pos[0],pos[1]+.96,pos[2]];yaw=.04;pitch=.075;return}
 let id=pick>=0?pick:toss>=0?2:playing>=0&&worn[playing]?playing:worn[2]?2:worn[1]?1:worn[3]?3:0
 let zoom=pick>=0?ease((phase-.46)/.51):1
 let air=toss<0?0:ease(toss/.19)*ease((1-toss)/.16)
 let viewDist=suit?[2.65,4.1,4.55,3.4][id]:5.8
 dist=6.1+(viewDist-6.1)*zoom+air*2.85
 center=[pos[0]+(id===2?.14:0),pos[1]+.92+([1.35,1.29,1.25,1.54][id]-.92)*zoom+.66*air,pos[2]+.15]
 if(!suit)center[1]=pos[1]+.98+.66*air
 yaw=id==3?-.24:.047;pitch=.10
}

function clothHeight(x,z){
 let t=(z+3.8)/5.12,q=clamp(t)
 if(Math.abs(x)<.14&&z>=-3.8)return 2.72*(1-q)+.094*(1-ease((z-1.8)/.33))
 if(t<-.052)return 2.72
 if(t>1.162)return 0
 let wave=65*t+1.35*sin(13*t+1.2*x)+.69*sin(31*t-.41*x)+.72*sin(2.6*x+12*t)+.42*x+1.2*sin(.77*x-5*t)
 let r=(.012+.009*cos(x*2.4+21*t))*sin(wave)+.005*sin(2*wave+.8*x)+.009*cos(12*x+6*t)+.006*sin(106*t+2*sin(3*x+t*8))
 return .005+2.72*(1-q)+(.064+r)*clamp((t+.052)*26)*clamp((1.09-t)*12)+clamp((t-.975)*23)*(.024+.038*(1+sin(105*t+1.9*sin(3*x)+.24*x)))*clamp((1.162-t)*15)
}
function target(dx,dz){return stepTarget(pos[0],pos[2],dx,dz)}
function stepTarget(x0,z0,dx,dz){
 let x=x0+dx*.32,z=z0+dz*.32,j=Math.round((1.16-z)/.32),level=Math.max(0,Math.min(16,j))
 if(!freeAt(x,z)||!freeAt((x+x0)/2,(z+z0)/2))return null
 if(z>2.7&&Math.abs(x)>Math.max(5.68,7.48-.45*(z-2.7)))return null
 if(mode===1&&z< -4.37)return null // Keep the approach clear of the two mallets.
 if(mode===2&&Math.abs(x)<3.68&&Math.abs(z-bench.z)<.78)return null
 if(mode==2)return Math.abs(x)>6.18||z>7.9||z< -1.31?null:[x,0,z]
 if(mode==3){
  let t=clamp((z+3.8)/5.12)
  if(Math.abs(x)>1.78+5.44*t**1.85||z>7.9||z< -5.38)return null
  return [x,clothHeight(x,z),z]
 }
 let width=level?2.425+5.65*(1-(level-1)/15)**1.85-.38:7.25
 if(Math.abs(x)>width||z>7.9||z< -5.38)return null
 return [x,level*.17,z]
}
function choose(m){
 if(m!==mode){
  const wasBlade=mode===4
  aimX=aimY=mx=my=0;zoomGoal=zoomFactor=1;resetWalk()
  if(wasBlade&&lyricOpen!==beforeBlade)toggleWords()
  mode=m
  if(mode===0)chairTime=0
  if(mode===4)beforeBlade=lyricOpen
  if(mode===1||mode===2||mode===3){if(savedSuit===null)savedSuit=suit;suit=0}
  else if(savedSuit!==null){suit=savedSuit;savedSuit=null}
  view(0,.081)
 }
 if(m===4)startKnife();else draw()
}
let beforeBlade=true,savedSuit=null
function resetWalk(){clearBridge();drum="idle";drumTime=moonLift=0;direction=0;clearSilk();fitting=false;resetProps();keys.clear();pos=[0,0,5.64];feet=[pos,pos];step=null;swing=0;angle=suit?0:PI;hip=.88;auto=0;clock=0}
function closeup(){portrait=false;follow=true;yaw=.055;pitch=.24;dist=9.95;draw()}
function demo(){if(auto){auto=0;draw();return}resetWalk();auto=1;if(mode==2)view(0,.081);else closeup()}
const dirs={w:[0,-1],s:[0,1],a:[-1,0],d:[1,0],arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}
onkeydown=e=>{if(el('sounds').open||el('wardrobe').open||e.target?.type==='range'&&e.key.startsWith('Arrow')||e.altKey||e.metaKey||e.ctrlKey)return;let k=e.key.toLowerCase();if(!e.repeat){if(['1','2','3','4'].includes(k))visit(+k-1);if(mode===2&&k==='e')toggleBridge();else if(mode===1&&k==='e')startMoon();else if(k=='5'||k=='e'&&onDrape())pullSilk();else if(k=='e'&&near>=0)visit(near);if(k=='f')throwFan()}if(k=='escape')cinema(false);if(dirs[k]){e.preventDefault();if(steer())keys.add(k)}if(k=='r'){resetWalk();aimX=aimY=mx=my=0;zoomGoal=zoomFactor=1;view(0,.081)}}
onkeyup=e=>keys.delete(e.key.toLowerCase());onblur=()=>{keys.clear();releaseView()}
for(let el of document.querySelectorAll('[data-key]')){
 el.onpointerdown=e=>{e.preventDefault();if(!steer())return;el.setPointerCapture(e.pointerId);auto=0;keys.add(el.dataset.key)}
 el.onlostpointercapture=()=>keys.delete(el.dataset.key)
}
function advance(dt){
 if(!step){
  if(auto==1&&pos[2]<(mode==2?4.72:mode==1?-4.18:-4.75))auto=2
  if(auto==2&&pos[2]>5.55)auto=0
  let [dx,dz]=bridgeActive()?bridgeRoute():silkBusy()?silkRoute():returning>=0||goal>=0?route():auto?[0,auto==1?-1:1]:dirs[[...keys].pop()]||[0,0]
  let next=(dx||dz)?target(dx,dz):null
  if(!next&&feet[swing]===pos)return pick>=0||silk==='grab'||silk==='held'&&silkTime===0
  let to=next||pos
  step={start:pos,to,foot:feet[swing],time:0,len:!next?.27:to[1]!=pos[1]?.42:.27,turn:angle,end:next?Math.atan2(dx,-dz):angle}
 }
 let s=step;s.time+=dt
 let t=clamp(s.time/s.len),v=ease(t),f=s.foot,b=s.to
 angle=s.turn+Math.atan2(sin(s.end-s.turn),cos(s.end-s.turn))*ease(t*1.6)
 pos=mix(s.start,b,t)
 if(silk==='down')pulled=ease((pos[2]-gripZ-.12)/.76)
 let leg=mix(f,b,ease((t-.16)/.68))
 leg[1]=f[1]+(b[1]-f[1])*(b[1]>f[1]?ease(t/.38):ease((t-.62)/.38))+.105*sin(PI*t)
 feet[swing]=leg;clock=sin(PI*t)*(swing?1:-1)
 hip=.88+.026*Math.abs(clock)-.06*Math.abs(b[1]-s.start[1])/.17*sin(t*PI)
 if(t>=1){pos=feet[swing]=b;swing=1-swing;step=null;clock=0}
 return true
}
let sphere=gl.createBuffer(),verts=[]
function point(i,j){let a=PI*i/14,b=PI*j/12;return [sin(a)*cos(b),cos(a),sin(a)*sin(b)]}
for(let i=0;i<14;i++)for(let j=0;j<24;j++)for(let p of [[i,j],[i+1,j],[i,j+1],[i+1,j],[i+1,j+1],[i,j+1]])verts.push(...point(...p))
let mainCount=verts.length/3
for(let i=0;i<7;i++)for(let j=0;j<12;j++)for(let p of [[i,j],[i+1,j],[i,j+1],[i+1,j],[i+1,j+1],[i,j+1]])verts.push(...point(p[0]*2,p[1]*2))
gl.bindBuffer(gl.ARRAY_BUFFER,sphere);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW)
let garmentBuffer=gl.createBuffer()
const fabrics=[null,
 [[.012,.049,.13],[.18,.5,.78],[.012,.024,.05],[.054,.205,.33]],
 [[.009,.009,.015],[.69,.28,.064],[.013,.013,.018],[.61,.54,.41]],
 [[.29,.009,.02],[.99,.42,.075],[.046,.008,.015],[.051,.018,.012]]]
function garment(H,F,S,Y,shoulder,ivory,navy,gold,red){
 const data=[]
 function pt(r,a){
  let [y,w,d,offset,fold=0]=r
  let q=1+fold*(.62*cos(12*a)+.29*cos(21*a)+.24*sin(7*a))
  return add(add(add(H,Y,y),S,w*sin(a)*q),F,offset+d*cos(a)*q)
 }
 function surface(rows,color,start=0,end=2*PI,res=56,panel=0){
  function vertex(i,a){
   let v=pt(rows[i],a),n=unit(cross(sub(pt(rows[i],a+.003),pt(rows[i],a-.003)),sub(pt(rows[Math.min(i+1,rows.length-1)],a),pt(rows[Math.max(0,i-1)],a))))
   if(panel){
    let t=(rows[i][0]-rows[0][0])/(rows[rows.length-1][0]-rows[0][0])
    return [...v,...n,.25+a/(2*PI),(.5*panel-.004)-.492*t]
   }
   return [...v,...n]
  }
  let grid=rows.map((_,i)=>Array.from({length:res+1},(_,j)=>vertex(i,start+(end-start)*j/res)))
  for(let i=1;i<rows.length;i++)for(let j=0;j<res;j++){
   let a=start+(end-start)*j/res,b=start+(end-start)*(j+1)/res
   let A=grid[i-1][j],B=grid[i-1][j+1],C=grid[i][j+1],D=grid[i][j]
   data.push(...A,...B,...C,...C,...D,...A)
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,garmentBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW)
  let stride=panel?32:24
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,stride,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,stride,12)
  if(panel){
   gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,propTex[2]);gl.activeTexture(gl.TEXTURE0)
   gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.FLOAT,false,stride,24);gl.uniform1f(u('kind'),27)
  }
  gl.uniform1f(u('person'),2);gl.uniform3fv(u('base'),color);gl.uniform3fv(u('emit'),panel?fabrics[suit][1]:[0,0,0])
  gl.drawArrays(gl.TRIANGLES,0,data.length/(stride/4));data.length=0
  if(panel){gl.disableVertexAttribArray(2);gl.uniform1f(u('kind'),20)}
 }
 if(suit){
  const [silk,thread,leather,binding]=fabrics[suit]
  surface([[.104,.173,.131,.01],[.19,.18,.14,.017,.015],[.31,.196,.143,.025,.01],[.397,.212,.139,.034],[.50,.227,.117,.042],[.55,.164,.09,.04],[.575,.085,.074,.04]],silk,0,2*PI,88,1)
  surface([[.55,.107,.09,.04],[.608,.078,.078,.04]],leather)
  surface([[.035,.19,.152,.009],[.145,.182,.148,.016]],leather)
  for(let y of [.038,.133])surface([[y,.192,.155,.012],[y+.007,.192,.155,.012]],gold)
  let crouch=clamp((.85-(H[1]-pos[1]))/.46)
  let stride=.15*Math.abs(clock)+.215*crouch,bottom=[0,-.55,-.62,-.58][suit]+.30*crouch
  surface([[bottom,.295,.247+stride,-.029,.075],[bottom*.725,.28,.264+stride,.008,.07],[bottom*.45,.253,.225+stride,.017,.06],[bottom*.18,.22,.17+stride*.7,.01,.046],[.043,.185,.15,.01,.012]],suit===3?[.205,.006,.01]:silk,0,2*PI,108,2)
 }else{
 surface([[.04,.173,.127,0],[.16,.169,.13,.016,.035],[.225,.184,.144,.019,.045],[.397,.214,.142,.034,.016],[.502,.233,.117,.042],[.552,.164,.09,.04],[.575,.085,.074,.04]],ivory)
 surface([[.558,.113,.088,.041],[.599,.084,.079,.04]],navy)
 surface([[.044,.187,.15,.009],[.146,.18,.143,.016]],red)
 for(let y of [.048,.13])surface([[y,.19,.153,.011],[y+.009,.19,.153,.011]],gold)
 let flare=.055*Math.abs(clock)
 let hem=[[-.43,.274,.233+flare,-.072,.095],[-.345,.251,.21+flare,-.062,.084],[-.12,.218,.171,-.019,.056],[.012,.187,.148,0,.026],[.052,.182,.141,.009]]
 surface(hem,navy,1.04,5.243)
 surface([[-.425,.276,.236+flare,-.072,.095],[-.411,.272,.233+flare,-.071,.095]],gold,1.04,5.243)
 for(let sign of [-1,1]){
  let a=PI+sign*.36
  surface(hem.map(([y,w,d,z,f])=>[y,w+.005,d+.005,z,f]),red,a-.09,a+.09,5)
 }
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,sphere);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);gl.uniform1f(u('person'),1)
}

const propTex=[]
function initPic(i,src){
 let tex=gl.createTexture();propTex.push(tex)
 function set(pic){
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tex)
  if(pic)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pic)
  else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([240,216,162,255]))
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0)
 }
 set(null);let pic=new Image();pic.onload=()=>{set(pic);draw()};pic.src=src
}
gl.uniform1i(u('paper'),2)
initPic(0,'./assets/book.png');initPic(1,'./assets/fortune.png');initPic(2,'./assets/brocade.png')
function sheet(i,rows){
 let data=[]
 for(let j=1;j<rows.length;j++){
  let [a,b]=rows[j-1],[c,d]=rows[j]
  for(let v of [a,b,c,c,b,d])data.push(...v)
 }
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,propTex[i]);gl.activeTexture(gl.TEXTURE0)
 gl.bindBuffer(gl.ARRAY_BUFFER,garmentBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW)
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,20,0);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.FLOAT,false,20,12)
 gl.uniform1f(u('person'),2);gl.uniform1f(u('kind'),i?26:21);gl.drawArrays(gl.TRIANGLES,0,data.length/5)
 gl.disableVertexAttribArray(2);gl.uniform1f(u('kind'),20);gl.uniform1f(u('person'),1)
 gl.bindBuffer(gl.ARRAY_BUFFER,sphere);for(let j of [0,1])gl.vertexAttribPointer(j,3,gl.FLOAT,false,0,0)
}

function actor(){gl.uniform1f(u('wing'),0);gl.uniform1f(u('kind'),20);
 gl.bindBuffer(gl.ARRAY_BUFFER,sphere);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,0,0);gl.uniform1f(u('person'),1);gl.uniform1f(u('floorMat'),0);gl.uniform1f(u('cloth'),0)
 const upright=[0,1,0],ahead=[sin(angle),0,-cos(angle)],squat=kneel(),lean=.76*squat
 let F=add(mul(ahead,cos(lean)),upright,-sin(lean)),S=[cos(angle),0,sin(angle)],Y=add(mul(upright,cos(lean)),ahead,sin(lean))
 let H=add(add(pos,upright,hip-.564*squat-(pick>=0?.496*ease((phase-.12)/.235)*(1-ease((phase-.39)/.24)):0)),ahead,-.062*squat)
 let ivory=[.76,.72,.57],navy=[.014,.03,.063],gold=[.7,.29,.043],black=[.012,.019,.031],skin=[.69,.397,.24]
 let movingHead=false
 function tiltDir(v){
  let x=v[0]*S[0]+v[2]*S[2],y=v[0]*Y[0]+v[1]*Y[1]+v[2]*Y[2],a=cos(headTilt),b=sin(headTilt)
  return add(add(v,S,x*(a-1)-y*b),Y,x*b+y*(a-1))
 }
 function tiltPt(v){return add(neck,tiltDir(sub(v,neck)))}
 function oval(o,x,y,z,color,U=S,V=Y,W=F){
  if(movingHead&&suit){o=tiltPt(o);U=tiltDir(U);V=tiltDir(V);W=tiltDir(W)}
  gl.uniformMatrix3fv(u('shape'),false,[...mul(U,x),...mul(V,y),...mul(W,z)])
  gl.uniform3fv(u('origin'),o);gl.uniform3fv(u('base'),color);gl.uniform3fv(u('emit'),mul(color,.21));gl.drawArrays(gl.TRIANGLES,x<.04?mainCount:0,x<.04?verts.length/3-mainCount:mainCount)
 }
 function bone(a,b,r,color){
  let D=sub(b,a),V=unit(D),U=unit(cross(V,Math.abs(V[2])>.95?S:[0,0,1]))
  if(hypot(...U)<.1)U=unit(cross(V,Y))
  oval(mix(a,b,.5),r,hypot(...D)/2+r*.48,r,color,U,V,cross(U,V))
 }
 let shoulder=add(add(H,Y,.498),F,.04),neck=add(shoulder,Y,.119),head=add(add(neck,Y,.121),F,.052*(pick==1?ease((phase-.54)/.4):worn[1]?1:0))
 const dye=fabrics[suit],coal=[.006,.009,.015],brass=[.62,.325,.098]
 function offsetPt(v,x,y,z){return add(add(add(v,S,x),Y,y),F,z)}
 if(suit){
 garment(H,F,S,Y,shoulder,ivory,navy,gold,[.47,.009,.013])
 let belt=add(add(H,Y,.096),F,.017),red=[.54,.009,.013]
 movingHead=true
 if(suit){
  let cap=offsetPt(head,0,.177,-.04)
  oval(cap,.118,.129,.103,coal)
  oval(offsetPt(head,0,.107,-.007),.134,.091,.141,black)
  oval(offsetPt(head,0,.074,-.003),.132,.042,.14,coal)
  if(suit!==2){
   oval(offsetPt(head,0,.079,.138),.021,.021,.005,brass)
   oval(offsetPt(head,0,.079,.144),.011,.012,.004,dye[3])
  }
  for(let sign of [-1,1]){
   let edge=offsetPt(head,.109*sign,.034,.01)
   bone(edge,offsetPt(head,sign*.083,-.085,.054),.0045,black)
   bone(offsetPt(head,sign*.083,-.085,.054),offsetPt(head,0,-.142,.07),.0045,black)
  }
 }else{
 let bun=add(add(head,Y,.169),F,-.069)
 oval(bun,.068,.078,.071,black);oval(add(bun,Y,-.041),.067,.017,.072,gold)
 bone(add(bun,S,-.116),add(add(bun,S,.116),Y,.028),.008,gold)
 }
 for(let side of [-1,1]){
 movingHead=false
 let neckTop=add(add(add(H,S,side*.079),Y,.559),F,.117),crossing=add(add(H,Y,.39),F,.179)
 if(suit){
  let lap=dye[3],a=add(neckTop,F,.003)
  bone(a,crossing,.020,lap)
  bone(add(a,F,.017),add(crossing,F,.016),.004,brass)
  if(side==1)bone(crossing,offsetPt(H,-.132,.149,.109),.017,lap)
 }else bone(neckTop,crossing,.021,navy)
 if(!suit&&side==1)bone(crossing,add(add(add(H,Y,.151),S,-.134),F,.11),.019,navy)
 movingHead=true
 oval(add(add(head,S,side*.104),Y,-.009),.018,.034,.019,skin)
 if(suit){
  let eyePt=offsetPt(head,side*.044,-.004,.109)
  oval(eyePt,.014,.018,.008,black)
  oval(offsetPt(eyePt,-.004,.006,.008),.004,.004,.002,ivory)
  bone(offsetPt(head,side*.027,.031,.111),offsetPt(head,side*.065,.025,.096),.004,black)
 }else bone(add(add(head,F,.108),S,side*.032),add(add(head,F,.097),S,side*.063),.007,black)
 }
 bone(shoulder,neck,.065,skin);oval(head,.11,.143,.118,skin)
 oval(add(add(head,Y,.04),F,-.039),.118,.127,.119,black)
 oval(add(add(head,Y,-.009),F,.114),suit?.009:.015,suit?.011:.017,suit?.009:.015,skin)
 oval(add(add(head,Y,-.052),F,.109),.026,.004,.004,[.39,.1,.077])
 movingHead=false
 if(suit){
  for(let i=0;i<16;i++){
   let a=i*PI/8
   let pin=offsetPt(belt,.19*sin(a),0,.153*cos(a))
   oval(pin,.019,.021,.015,brass)
   oval(add(pin,add(mul(F,cos(a)),S,sin(a)),.011),.012,.012,.009,coal)
  }
  let clasp=add(belt,F,.158)
  oval(clasp,.052,.045,.013,brass);oval(add(clasp,F,.012),.039,.033,.008,coal)
  oval(add(clasp,F,.019),.026,.023,.008,brass)
  if(suit===2){
   let a=offsetPt(H,.16,.513,.125),b=offsetPt(H,-.14,.151,.123),mid=offsetPt(H,.035,.354,.18)
   for(let dir of [-1,1]){
    let x=mul(S,.018*dir)
    bone(add(a,x),add(mid,x),.016,black);bone(add(mid,x),add(b,x),.016,black)
    for(let k of [.2,.65])oval(add(add(mix(a,mid,k),x),F,.014),.007,.007,.007,brass)
   }
  }
 }
 }else{
  // Live skinned attachment points.
  F=ahead;Y=upright
  H=rigFrame.world(rigFrame.root)
  neck=rigFrame.locate('Chest',[0,.85,0])
  head=rigFrame.locate('Head',[-.050,.961,.352])
 }
 let X=mul(S,-1),Z=F,world=[1,0,0],front=[0,0,1],grips=[null,null],weights=[0,0]
 const pearl=[.84,.9,1],rose=[.95,.135,.163],honey=[1,.54,.083],straw=[.96,.58,.235]
 const place=(p,x,y,z)=>add(add(add(p,X,x),Y,y),Z,z)
 const bead=(p,r,c)=>oval(p,r,r,r,c)
 function grip(i,pt,w){grips[i]=pt;weights[i]=w}
 for(let id=0;propsEnabled()&&id<4;id++){
  let live=id===pick,have=worn[id],carry=live||have
  let lift=live?ease((phase-.36)/.36):have?1:0
  let reach=live?ease((phase-.16)/.2):have?1:0
  let relax=live?1-ease((phase-.8)/.19):0
  let anchor=add(spots[id],upright,[.79,.44,.25,.46][id])
  if(silkBusy()&&!carry&&id!==0)anchor[0]+=(id===1?-3:3)*pulled
  let sc=1+(1-lift)*[.64,.24,.34,.58][id]
  let U=carry&&(!live||phase>=.20)?X:world,W=carry&&(!live||phase>=.20)?Z:front,V=carry?Y:upright
  let o=anchor
  const approach=live?ease((phase-.22)/.16):have?1:0
  function p(x,y,z=0){return add(add(add(o,U,x*sc),V,y*sc),W,z*sc)}
  if(id===0){
   let settle=live?ease((phase-.68)/.2):have?1:0
   o=suit?mix(anchor,mix(place(neck,0,.22,.234),neck,settle),lift):mix(anchor,mix(add(add(rigFrame.mid,Y,.07),F,.055),neck,settle),approach)
   if(!suit&&settle>0){
    const axis=(v,a)=>unit(mix(v,rigFrame.vector(FeiyuRig.apply(rigFrame.m.Chest.r,a)),settle))
    U=axis(U,[1,0,0]);V=axis(V,[0,1,0]);W=axis(W,[0,0,1])
   }
   if(!suit&&approach>0)sc=1+.64*(1-approach)
   const mat=n=>gl.uniform1f(u('kind'),n)
   function chest(x,y){
    let h=-y
    if(!suit)return .222+.086*h-1.35*x*x
    return .153-.51*Math.max(0,.174-h)-.21*Math.max(0,h-.28)-1.74*x*x
   }
   function chainPoint(x,y,z=chest(x,y)){
    return p(x*(1+.36*(1-settle)),y,(1-settle)*.055+settle*z)
   }
   for(let loop=0;loop<2;loop++){
    let points=[],lengths=[0],len=0
    for(let j=0;j<=128;j++){
     let a=j*PI/64,t=cos(a),f=Math.max(t,0),x=(.112-loop*.014)*sin(a)
     let y=-.026-(.225-loop*.084)*f*f
     let z=t<0?.088*t:chest(x,y)*Math.min(1,f*3.1)
     let freeY=-.091+loop*.022-(.16-loop*.062)*t
     let q=p(x*(1+.35*(1-settle)),freeY+(y-freeY)*settle,(1-settle)*(.055*t+.012*loop)+z*settle)
     if(j){len+=hypot(...sub(q,points[j-1]));lengths.push(len)}
     points.push(q)
    }
    let count=loop?38:46,k=1
    for(let j=0;j<count;j++){
     let l=j*len/count
     while(lengths[k]<l)k++
     let q=mix(points[k-1],points[k],(l-lengths[k-1])/(lengths[k]-lengths[k-1]))
     let dark=j==0||j==Math.round(count*.31)||j==Math.round(count*.69)
     mat(dark?23:22);bead(q,sc*(dark?.015:.0115)*(loop?.86:1),dark?black:pearl)
    }
   }
   let gem=chainPoint(0,-.306),at=(x,y,z)=>add(add(add(gem,U,x*sc),V,y*sc),W,z*sc)
   mat(24)
   bone(chainPoint(0,-.251),gem,.005*sc,honey)
   oval(gem,.061*sc,.046*sc,.009*sc,honey,U,V,W)
   for(let j=0;j<32;j++){
    let t=j*PI/16
    bead(at(.056*cos(t),.041*sin(t),.005),sc*(j%4?.0045:.006),honey)
   }
   mat(22);oval(at(0,0,.007),.05*sc,.036*sc,.004*sc,[1,.49,.39],U,V,W)
   mat(25);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
   oval(at(0,0,.009),.05*sc,.036*sc,.018*sc,rose,U,V,W)
   gl.disable(gl.BLEND)
   for(let i=-2;i<=2;i++){
    let a=Math.abs(i),x=i*.044,y=a==0?-.345:a==1?-.216:-.135
    for(let j=1;j<=5;j++){
     mat(j==5?23:22)
     bead(chainPoint(x*(1+j*.025),y-j*.018),sc*(j==5?.014:.0095),j==5?black:j%2?[1,.345,.44]:[1,.74,.64])
    }
   }
   mat(20)
   if(live)for(let i=0;i<2;i++)grip(i,p((1-2*i)*.122,-.067,.052),reach*relax)
  }
  if(id===1){
   o=suit?mix(anchor,place(H,0,.364,.376),lift):mix(anchor,rigFrame.mid,approach)
   if(!suit)sc=1+.24*(1-approach)
   let rows=[]
   for(let j=0;j<5;j++){
    let x=(j-2)*.166,z=(j%2)*.047
    if(!suit&&approach>0){
     let across=mix(rigFrame.grip[0],rigFrame.grip[1],.040+.902*j/4)
     const crease=(j%2)*.024+.084*(1-Math.abs(j-2)/2)
     rows.push([1,-1].map(k=>[...mix(p(x,.19*k,z-.054*k),add(add(across,Y,.145*k),F,crease+.050+.007*k),approach),[.137,.254,.435,.61,.772][j],k>0?[.36,.323,.34,.32,.351][j]:[.981,.938,.96,.938,.977][j]]))
     continue
    }
    rows.push([[-1,1]].flat().map(k=>[...p(x,.19*k,z-.054*k),[.137,.254,.435,.61,.772][j],k>0?[.36,.323,.34,.32,.351][j]:[.981,.938,.96,.938,.977][j]]))
   }
   sheet(0,rows)
   if(carry)for(let i=0;i<2;i++)grip(i,p((1-2*i)*.338,-.036,.016),reach)
  }
  if(id===2){
   let t=clamp((toss-.205)/.59),air=4*t*(1-t),spin=2*PI*ease(t)
   let flick=toss<0?0:-.112*sin(PI*clamp(toss/.18))+.18*sin(PI*clamp((toss-.12)/.26))-.108*sin(PI*clamp((toss-.79)/.21))
   let h=suit?place(H,.361,.235+flick,.327):place(H,-.269,.406+flick,.164)
   if(carry)grip(0,mix(anchor,h,lift),reach)
   let base=mix(anchor,suit?place(H,.361,.235,.327):place(H,-.269,.406,.164),lift)
   o=add(base,Y,t>0&&t<1?1.39*air+.18*sin(PI*.085/.26)*(1-t)-.108*sin(PI*.005/.21)*t:flick)
   if(!suit){
    const [launch,land]=fanFlight
    const inAir=t>0&&t<1
    let q=rigFrame.grip[0]
    if(inAir){
     const path=add(mix(launch,land,t),[-.285,1.35,.28],air)
     q=rigFrame.world(path)
    }
    o=mix(anchor,add(q,F,.049),approach)
    // Tip the open leaf away from the chin while reaching. Keep the centre rib vertical in front view.
    const dip=live?ease((phase-.19)/.14)*(1-ease((phase-.41)/.30)):0
    const rake=(.256*approach+.57*dip+.145*(toss<0?0:ease(toss/.125)*ease((1-toss)/.125)))*(1-ease(air*4))
    V=add(mul(Y,cos(rake)),F,sin(rake));W=add(mul(F,cos(rake)),Y,-sin(rake))
    sc=1+.34*(1-approach)
   }
   function fan(x,y,z=0){
    const v=y-.214,nx=x*cos(spin)-v*sin(spin),ny=.214+x*sin(spin)+v*cos(spin)
    return p(nx,ny,z)
   }
   let rows=[],lacquer=[.024,.014,.021],rim=[.83,.394,.073]
   for(let j=0;j<=36;j++){
    let u=j/36,a=(u-.5)*2.54
    function pt(r,d=0){return fan(.446*r*sin(a),.446*r*cos(a),r*(j%2?-.009:.009)+d)}
    rows.push([.365,1].map(r=>[...pt(r),.002+.996*u,r==1?.004:.996]))
    if(j%2===0){
     bone(fan(0,0),pt(.385),.006*sc,lacquer)
     bone(pt(.18,.005),pt(.364,.005),.0013*sc,rim)
    }
    if(j)bone(rows[j-1][1].slice(0,3),pt(1),.0045*sc,rim)
    if(j==0||j==36){
     bone(fan(0,0,.005),pt(1.01,.006),.012*sc,lacquer)
     bone(pt(.04,.017),pt(.995,.017),.0019*sc,honey)
     bead(pt(1,.014),.005*sc,honey)
    }
   }
   sheet(1,rows)
   bead(fan(0,0,.009),.026*sc,lacquer)
   gl.uniform1f(u('kind'),24);bead(fan(0,0,.026),.015*sc,honey)
   gl.uniform1f(u('kind'),20);bead(fan(0,0,.038),.006*sc,rose)
  }
  if(id===3){
   movingHead=lift===1; o=mix(anchor,suit?place(head,-.018,-.052,.113):head,lift)
   if(!suit){
    const settle=live?ease((phase-.425)/.25):have?1:0
    const palm=add(rigFrame.grip[0],F,.036)
    o=mix(anchor,mix(palm,head,settle),approach)
    // Carry the grass in the mouth, with the tip outside the book and the fan's swept arc.
    const axis=(v,a)=>unit(mix(v,rigFrame.vector(FeiyuRig.apply(rigFrame.m.Head.r,a)),settle))
    const side=axis(X,[1,0,0]),up=axis(Y,[0,1,0]),out=axis(F,[0,0,1])
    const rise=.213*settle
    U=add(mul(side,cos(rise)),up,-sin(rise))
    V=add(mul(up,cos(rise)),side,sin(rise));W=out
    sc=1+.58*(1-approach)
   }
   const tuck=suit?0:live?ease((phase-.425)/.25):have?1:0
   bone(p(.024,.003,.001),p(-.165,-.016,.032-.04*tuck),.0045*sc,[.24,.092,.017])
   let prev=p(-.165,-.016,.032-.04*tuck)
   for(let i=1;i<=28;i++){
    let t=i/28,q=p(-.165-.237*t,-.016-.128*t*t,.032+.043*t-(.04+.131*t)*tuck)
    let r=sc*(.008+.014*sin(t*PI))
    bone(prev,q,r,straw);bead(q,r,straw)
    for(let s of [-1,1])bone(q,add(add(q,V,s*r*(1.09+.29*sin(i*31.1))),U,-.017),.003*sc,ivory)
    prev=q
   }
   if(live&&suit)grip(1,movingHead?tiltPt(p(-.09,-.01,.028)):p(-.09,-.01,.028),reach*relax)
   movingHead=false
  }
 }

 if(suit)for(let i=0;i<2;i++){
  if(silk==='grab'||carryingSilk()){
   const reached=carryingSilk()?1:ease((silkTime-.38)/.58)
   grip(i,add(holdPoint(),S,(i?1:-1)*.178),reached)
  }
  let side=i?1:-1,A=add(H,S,.097*side),foot=add(feet[i],S,.104*side),B=add(foot,upright,.085)
  let D=sub(B,A),L=hypot(...D),axis=unit(D),bend=unit(sub(ahead,mul(axis,ahead[0]*axis[0]+ahead[2]*axis[2])))
  let knee=add(mix(A,B,.5),bend,Math.sqrt(Math.max(.001,.423**2-L**2/4)))
  if(suit){
   let shin=add(mix(A,B,.51),bend,.052+.09*Math.abs(clock))
   bone(shin,B,.072,black)
   bone(mix(shin,B,.45),mix(shin,B,.50),.068,dye[2])
  }else{bone(A,knee,.094,navy);oval(knee,.074,.074,.074,navy);bone(knee,B,.069,navy)}
  oval(add(add(foot,upright,.053),ahead,.023),.071,.053,.13,black,S,upright,ahead)
  oval(add(add(foot,upright,.016),ahead,.023),.072,.016,.131,ivory,S,upright,ahead)
  let arm=add(shoulder,S,side*.194),sw=side*clock
  let elbow=add(add(add(arm,Y,-.269),S,side*.039),F,-.056-.124*sw)
  let hand=add(add(elbow,Y,-.224+.052*Math.abs(sw)),F,.111-.128*sw)
  if(grips[i]){
   hand=mix(hand,grips[i],weights[i])
   let axis=unit(sub(hand,arm)),bend=add(add(mul(S,side*.58),Y,-1),F,-.35)
   let normal=unit(sub(bend,mul(axis,axis.reduce((v,x,j)=>v+x*bend[j],0))))
   elbow=add(mix(arm,hand,.49),normal,Math.sqrt(Math.max(.001,.285**2-hypot(...sub(hand,arm))**2/4)))
  }
  if(suit){
   let shell=suit===1?[.275,.129,.037]:suit===2?black:dye[2]
   bone(arm,elbow,.093,dye[0]);oval(elbow,.081,.083,.081,dye[0])
   bone(elbow,hand,.065,dye[2])
   for(let k of [.16,.24,.75,.83])bone(mix(elbow,hand,k),mix(elbow,hand,k+.035),.068,k===.24||k===.83?brass:coal)
   for(let k=0;k<3;k++){
    let at=offsetPt(mix(arm,elbow,.045+.113*k),side*.016,0,0)
    oval(at,.103-.006*k,.066-.007*k,.103-.005*k,shell)
    oval(offsetPt(at,0,-.014,.003),.104-.006*k,.043,.104-.005*k,k===0?brass:dye[2])
    oval(offsetPt(at,side*.037,-.018,.095-.004*k),.009,.009,.009,gold)
   }
   oval(hand,.049,.076,.049,skin)
  }else{
  bone(arm,elbow,.091,ivory);bone(elbow,mix(elbow,hand,.7),.079,ivory);bone(mix(elbow,hand,.67),hand,.058,navy);bone(mix(elbow,hand,.65),mix(elbow,hand,.7),.065,gold);oval(hand,.049,.076,.049,skin)
  }
 }
 if(mode===1&&rigFrame)playMallets()
 gl.uniform1f(u('person'),0);gl.bindBuffer(gl.ARRAY_BUFFER,buf)
}
let last=0
let lastAuto=false,mx=0,my=0,aimX=0,aimY=0,zoomFactor=1,zoomGoal=1
let drag=null,dragChanged=false
cv.onpointerdown=e=>{
 if(e.button!==0||e.isPrimary===false||drag)return
 e.preventDefault()
 cv.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 aimX=mx;aimY=my
 cv.style.cursor='grabbing'
}
function releaseView(e){
 if(!drag||e&&e.pointerId!==drag.id)return
 let id=drag.id
 drag=null
 cv.style.cursor=''
 if(cv.hasPointerCapture(id))cv.releasePointerCapture(id)
}
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=releaseView
cv.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 if(!(e.buttons&1)){releaseView(e);return}
 let r=cv.getBoundingClientRect(),gain=Math.min(1,zoomFactor)**.62
 mx=aimX=Math.max(-1,Math.min(1,mx+2.4*gain*(e.clientX-drag.x)/r.width))
 my=aimY=Math.max(-1,Math.min(1,my+2.4*gain*(e.clientY-drag.y)/r.height))
 drag.x=e.clientX;drag.y=e.clientY;dragChanged=true
}
cv.onwheel=e=>{
 e.preventDefault()
 let ticks=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?480:1)
 zoomGoal=Math.max(.22,Math.min(2.35,zoomGoal*Math.exp(.00165*ticks)))
}
cv.ondblclick=()=>{if(pick<0&&toss<0){aimX=aimY=mx=my=0;zoomGoal=zoomFactor=1;view(0,.081)}}
function tick(ms){if(!bridgeActive()&&!activeDrum()&&!silkBusy()&&armed&&pick<0&&goal<0&&toss<0)silence();let dt=Math.min(.08,(ms-last)/1000);last=ms;let looking=dragChanged||Math.abs(mx-aimX)+Math.abs(my-aimY)+Math.abs(zoomGoal-zoomFactor)>.0002
 dragChanged=false
 let f=1-Math.exp(-10*dt)
 mx+=(aimX-mx)*f;my+=(aimY-my)*f;zoomFactor+=(zoomGoal-zoomFactor)*f
 let musicOn=playing>=0&&!armed&&!player.paused&&!player.ended&&!blocked&&!player.seeking
 let beat=musicOn?player.currentTime*tracks[playing].bpm*PI/60:0
 let targetTilt=musicOn?.087*sin(beat)+.013*sin(2*beat+.25):0
 if(bridge==='intro')targetTilt*=1+.55*ease((firstStride-player.currentTime)/.56)
 headTilt+=(targetTilt-headTilt)*(1-Math.exp(-10*dt))
 if(Math.abs(headTilt-lastTilt)>.001){lastTilt=headTilt;looking=true}
 if(musicOn)updateLyrics()
 let moving=sceneTick(dt);let busy=perform(dt);let walked=!busy&&advance(dt);proximity();if(!document.hidden&&(busy||walked||moving||lastAuto!=!!auto||looking))draw();requestAnimationFrame(tick)}
requestAnimationFrame(tick)

function wingView(side){portrait=false;follow=false;yaw=-.145*side;pitch=.31;dist=19.6;center=[side*7.94,3.15,4.4];draw()}
function view(y,p){fitting=false;portrait=false;follow=false;yaw=y;pitch=p;dist=31;center=[0,4.69,0];draw()}
const shadow=gl.createTexture(),fb=gl.createFramebuffer()
gl.bindTexture(gl.TEXTURE_2D,shadow)
gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,2048,2048,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null)
for(let p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST)
for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadow,0)
gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
const artwork=gl.createTexture(),inkTex=gl.createTexture(),scenic=gl.createTexture()
gl.uniform1i(u('art'),1)
function upload(pic,custom,ink=false){
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,ink==2?scenic:ink?inkTex:artwork)
 if(pic)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pic)
 else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([16,16,20,255]))
 for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.generateMipmap(gl.TEXTURE_2D)
 if(!ink)gl.uniform1f(u('customArt'),+custom);gl.activeTexture(gl.TEXTURE0)
}
upload(null,false)
let original=doc.bufferViews[doc.images[0].bufferView],start=28+len+original.byteOffset
let stock=new Blob([bytes.subarray(start,start+original.byteLength)],{type:'image/png'})
function loadArt(file){
 let img=new Image(),url=URL.createObjectURL(file)
 img.onload=()=>{upload(img,file!==stock);URL.revokeObjectURL(url);draw()}
 img.onerror=()=>{URL.revokeObjectURL(url);alert('无法读取这张图片，请选择 PNG 或 JPG。')}
 img.src=url
}
artFile.onchange=()=>{if(artFile.files[0])loadArt(artFile.files[0]);artFile.value=''}
loadArt(stock)
upload(null,false,true)
let iv=doc.bufferViews[doc.images[1].bufferView],io=28+len+iv.byteOffset,inkPic=new Image()
inkPic.onload=()=>{upload(inkPic,false,true);URL.revokeObjectURL(inkPic.src);draw()}
inkPic.src=URL.createObjectURL(new Blob([bytes.subarray(io,io+iv.byteLength)],{type:'image/png'}))
upload(null,false,2)
let sv=doc.bufferViews[doc.images[2].bufferView],so=28+len+sv.byteOffset,scenicPic=new Image()
scenicPic.onload=()=>{upload(scenicPic,false,2);URL.revokeObjectURL(scenicPic.src);draw()}
scenicPic.src=URL.createObjectURL(new Blob([bytes.subarray(so,so+sv.byteLength)],{type:'image/png'}))
function layers(depth){
 gl.uniform1f(u('depthPass'),+depth)
 gl.bindFramebuffer(gl.FRAMEBUFFER,depth?fb:null)
 gl.bindTexture(gl.TEXTURE_2D,depth?null:shadow)
 gl.viewport(0,0,depth?2048:cv.width,depth?2048:cv.height)
 gl.clear(gl.DEPTH_BUFFER_BIT|(depth?0:gl.COLOR_BUFFER_BIT))
 gl.bindBuffer(gl.ARRAY_BUFFER,buf)
for(let mesh of doc.meshes){
if('ABCDE'.includes(mesh.name[0])&&mesh.name[0]!='ABCDE'[mode])continue
if(mode==2&&['02','03','04','05','06'].includes(mesh.name.slice(0,2)))continue
for(let p of mesh.primitives){
gl.uniform1f(u('wing'),['07','08','09'].includes(mesh.name.slice(0,2))?1:0);let m=doc.materials[p.material];gl.uniform1f(u('kind'),p.material);if(depth&&(m.name=='curtain'||m.name=='wire'))continue;gl.uniform1f(u('cloth'),+(m.name=='silk'));gl.uniform3fv(u('base'),m.pbrMetallicRoughness.baseColorFactor.slice(0,3));gl.uniform3fv(u('emit'),m.emissiveFactor);gl.uniform1f(u('floorMat'),+(m.name=='floor'))

if(m.name=='flat'){
 gl.uniform1f(u('lift'),10*(1-ease(progress)))
 gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.FLOAT,false,0,doc.bufferViews[doc.accessors[p.attributes.TEXCOORD_0].bufferView].byteOffset)
}
let i=0;for(let idx of [p.attributes.POSITION,p.attributes.NORMAL]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i++,3,gl.FLOAT,false,0,doc.bufferViews[doc.accessors[idx].bufferView].byteOffset)}
const bar=mode===0?flyBars.get(p):null
if(bar){
 gl.uniform3fv(u('suspension[0]'),bar.offsets)
 gl.uniform1f(u('hung'),m.name==='wire'?48:396)
}
gl.drawArrays(gl.TRIANGLES,0,doc.accessors[p.attributes.POSITION].count)
if(bar){
 if(bar.wire&&!depth)chairLines(bar)
 gl.uniform1f(u('hung'),0)
}
if(m.name=='flat'){gl.disableVertexAttribArray(2);gl.uniform1f(u('lift'),0)}
}}
 if(mode===2)drawBenches()
 actor()
}
function draw(){hud();if(window.tableOpen)return;if(portrait)portraitCam();
document.getElementById('eBtn').className=mode==4?'on':''
document.getElementById('cues').hidden=mode!=4
document.getElementById('scrub').value=Math.round(progress*1000)
if(mode===0)moveChairs()
gl.uniform1f(u('sceneE'),+(mode==4));gl.uniform1f(u('moonRig'),moonLift);let rhythm=drumPose();gl.uniform3f(u('strike'),rhythm.flash,rhythm.side||0,rhythm.age||0)

gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,mode==4?scenic:mode==3?inkTex:artwork);gl.activeTexture(gl.TEXTURE0)
if(follow)center=[pos[0],pos[1]+1.02,pos[2]]
gl.uniform3fv(u('walker'),pos)
lastAuto=!!auto
info.textContent=mode==3?(pos[2]<-3.8?'上平台':pos[2]<2.15?'红绸':'台前')+'　↑ '+pos[1].toFixed(2)+' m':mode==2?'距屏 '+(pos[2]+1.8).toFixed(2)+' m':(pos[1]<.001?'台前':pos[2]<-3.8?'上平台':'台阶 '+Math.round(pos[1]/.17)+' / 16')+'　↑ '+pos[1].toFixed(2)+' m'

document.getElementById('dBtn').className=mode==3?'on':'';aBtn.className=mode?'':'on';bBtn.className=mode==1?'on':'';ledBtn.className=mode==2?'on':'';swapArt.hidden=mode!=2;cBtn.className=clean?'on':''
let w=cv.width,h=cv.height,k=Math.min(w/12.75,h/7.42)*31
gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
let home=[yaw,pitch,dist,center]
 // The camera stays behind the walker. Only its sightline rotates.
 let eyePoint
  const hasScore=playing>=0&&!armed&&!document.body.classList.contains('focus')
  const stacked=innerWidth<=680&&innerHeight>=481
  const room=hasScore&&!stacked?1:0
  const below=hasScore&&stacked
  const raised=below?(lyricOpen?.31:.15):0
  gl.uniform1f(u('focusY'),raised)
  if(below&&(portrait||silkBusy()))k=Math.min(k,h*(lyricOpen?1.85:2.55))
  if(!suit&&portrait&&!hasScore)k=Math.min(h*3.95,w*6.6)
  if(portrait){
   let relax=toss<0?0:ease(toss/.18)*ease((1-toss)/.18)
  let framing=Math.max(.48,Math.min(1.4,zoomFactor))
  k/=framing+(1-framing)*relax
   const bias=room*dist*w/k*.30
   center=add(center,[-cos(yaw),0,sin(yaw)],bias)
   eyePoint=add(center,[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)],dist)
  yaw-=mx*.17*(1-relax)
  pitch+=my*.13*(1-relax)
 }else{
  let wide=ease((zoomFactor-1)/1.35)
  let nearEye=[pos[0],pos[1]+(suit?2.52:1.86),pos[2]+6.6]
  eyePoint=mix(nearEye,[0,7.2,30.9],wide)
  let field=suit?Math.min(h*2.04,w*1.52):Math.min(h*2.53,w*(w/h>1.65?1.15:3.24))
  k=(field+(k-field)*wide)/Math.min(1,zoomFactor)
  let bearing=Math.atan2(8.55-Math.sign(mx)*eyePoint[0],eyePoint[2]-5.95)
  yaw=-mx*Math.min(1.30,bearing)
  pitch=(suit?.14-.059*wide:.069+.012*wide)+(my<0?.75:.36)*my*(1-.65*wide)
  dist=6.6+24.4*wide
 }
 // Theatre framing. Reserve the left or lower area for the score on compact screens.
function frameStage(focus,az,elv,distance,pan,vertical){
 yaw=az-mx*.39;pitch=elv+my*.22;dist=distance*Math.max(.63,Math.min(1.8,zoomFactor))
 focus=add(focus,[-cos(yaw),0,sin(yaw)],pan*dist*w/k)
 focus[1]+=vertical
 eyePoint=add(focus,[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)],dist)
}
if(mode===0&&!portrait&&!auto&&!step&&goal<0&&returning<0&&chairTime<5.8&&Math.abs(pos[2]-5.64)<.01&&Math.abs(pos[0])<.01){
 const a=1-ease((chairTime-3.85)/1.95)
 const prev=eyePoint,oldYaw=yaw,oldPitch=pitch,oldK=k,oldDist=dist
 k=Math.min(h*3.11,w*2.2)
 frameStage([0,4.74,-1],.024,.068,25.2,0,0)
 eyePoint=mix(prev,eyePoint,a);yaw=oldYaw+(yaw-oldYaw)*a;pitch=oldPitch+(pitch-oldPitch)*a
 k=oldK+(k-oldK)*a;dist=oldDist+(dist-oldDist)*a
}else if(mode===2){
 const compact=innerWidth<=840,anticipate=bridge==='jump'?ease((bridgeTime-1.44)/.91):0
 const scoreSpace=stacked||document.body.classList.contains('focus')?0:room||anticipate||(bridge==='exit'?1-ease(bridgeTime/.87):0)
 const side=(compact?.39:.32)*scoreSpace
 const behind=ease((3.4-pos[2])/1.9)
 const followX=Math.max(behind,clamp((Math.abs(pos[0])-2.95)/3),.107*scoreSpace)
 k=Math.min(h*4.94,w*(3.94-1.36*scoreSpace-(compact?.32:0)*scoreSpace))
 frameStage([pos[0]*followX,1.57,3.86+behind*(pos[2]-3.86)],Math.atan(side*w/k),.225,14.25,side,0)
}else if(mode===4){
 const expanded=room&&lyricOpen
 k=Math.min(h*3.38,w*(expanded?1.05:below?1.90:1.56))
 frameStage([0,4.84,1.6],.026,.134,24.6,expanded?.378:0,below?.22:0)
}else if(mode===1){
 const close=activeDrum()?ease((1.5-pos[2])/5.7):0
 const scoop=activeDrum()&&drum!=='end'?ease((drumTime-50.2)/1.9)*(1-ease((drumTime-53.26)/1.39)):0
 const point=mix([pos[0],pos[1]+2.19,pos[2]-1.22],[0,4.29-.84*scoop,-4.83],close)
 k=Math.min(h*(below?1.50:2.92),w*(room?2.4:3.9))
 const frontal=Math.atan((room?.31:0)*w/k)
 frameStage(point,.04*(1-close)+frontal*close+.46*scoop,.1+.047*close+.32*scoop,10.72-4.45*close-1.11*scoop,room?.31:0,0)
}else if(silkBusy()){
 const close=silk==='up'?0:silk==='grab'?ease(silkTime/1.16):1
 k=Math.min(h*(below?1.84:3.41),w*3.55)
 frameStage([pos[0]-.17,pos[1]+1.04-.23*kneel(),pos[2]-.53],-.09-.58*close,.208+.083*close,10.7-3.59*close,room?.296:0,0)
}

 let a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch)
 center=add(eyePoint,[b*c,d,a*c],-dist)
if(cv.getBoundingClientRect){
 let halo=el('cueLight'),label=el('takeProp'),i=near
 const silkHint=onDrape()
 let show=silkHint||returning<0&&goal<0&&i>=0&&!silkBusy()&&!worn[i]&&pick<0&&toss<0
 if(show){
  let rect=cv.getBoundingClientRect()
  function project(pt){
   let [x,y,z]=sub(pt,center),D=dist-b*c*x-d*y-a*c*z,scale=rect.width*k/(2*D*w)
   return [rect.left+rect.width/2+(a*x-b*z)*scale,rect.top+rect.height*(1-raised)/2-(-b*d*x+c*y-a*d*z)*scale,scale]
  }
  let [x,y,m]=project(silkHint?add(pos,[0,.92,0]):add(spots[i],[i==3?-.22:0,[.48,.44,.49,.36][i],0]))
  show=m>0&&x>0&&x<rect.right&&y>rect.top&&y<rect.bottom
  if(show){
   let r=silkHint?.55*m:[.35,.51,.57,.4][i]*m
   Object.assign(halo.style,{left:x+'px',top:y+'px',width:3*r+'px',height:(silkHint?1:[1.62,1.12,1.02,.69][i])*m+'px'})
   label.textContent=silkHint?'扯下红绸':'拾取'+names[i]+'道具'
   let half=label.offsetWidth/2+6,side=project(pos)[0]>x?-1:1
   if(silkHint&&r+2*half>Math.max(x,rect.right-x)){r=-half;y-=1.02*m+15}
   if(x+side*(r+2*half)>rect.right||x+side*(r+2*half)<0)side=-side
   let tx=Math.max(half,Math.min(rect.right-half,x+side*(r+half)))
   label.style.left=tx+'px';label.style.top=Math.min(rect.bottom-20,Math.max(rect.top+20,y-(m<110&&i>0?.35*m+19:.14*m)))+'px'
  }
 }
 label.className=show?'show':'';halo.className=show&&!silkHint?'show':''
}
gl.uniformMatrix3fv(u('basis'),false,[a,-b*d,b*c,0,c,d,-b,-a*d,a*c])
gl.uniform3fv(u('center'),center);gl.uniform2f(u('scale'),k/w,k/h);gl.uniform1f(u('dist'),dist);gl.uniform1f(u('clean'),+clean);gl.uniform1f(u('moon'),+(mode==1));gl.uniform1f(u('ledScene'),+(mode==2))

gl.uniform2f(u('size'),w,h);gl.uniform3fv(u('eye'),add(center,[b*c,d,a*c],dist))
updateRig();gl.uniform1f(u('haul'),pulled);gl.uniform3fv(u('clasp'),holdPoint())
gl.uniform1f(u('pinch'),carryingSilk()?ease((pos[2]-gripZ-.04)/.22):0)
gl.uniform1f(u('travel'),clamp((pos[2]-gripZ)/(centerZ-gripZ)))
const paint=depth=>window.paintFigure?.(depth,[a,-b*d,b*c,0,c,d,-b,-a*d,a*c],center,[k/w,k/h],raised,dist)
layers(true);paint(true);layers(false);paint(false)
;[yaw,pitch,dist,center]=home
}
function cinema(flag){document.body.classList.toggle('focus',flag);onresize()}
onresize=()=>{if(window.tableOpen){window.resizeTable();return}lastLine=-99;if(playing>=0&&!armed)loadLyrics(tracks[playing]);let ratio=Math.min(matchMedia("(pointer:coarse)").matches?1.4:1.75,devicePixelRatio,2200/innerWidth);cv.width=(cv.clientWidth||innerWidth)*ratio;cv.height=(cv.clientHeight||innerHeight)*ratio;draw()}
cv.oncontextmenu=e=>e.preventDefault()
view(0,.081);onresize();if(mode===4)startKnife()

window.stageIsReady=true
