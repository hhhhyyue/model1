
// Shared renderer for the stage and the wardrobe. Only the camera and the
// stage pose change. Both passes consume one skinning palette.
;(()=>{
'use strict'
if(!gl)return
const box=el('wardrobe'),details=el('exhibit'),pad=el('turntable'),note=el('figure-note'),msg=el('f-state')
const local=el('figure-data')
// Sample the embedded glTF animations in local joint space. Only the preview
// removes horizontal root travel and stair elevation so the figure stays in frame.
const clipChoice=el('f-clip'),clipPlay=el('f-play'),scrubClip=el('f-time')
let playerClips=[],playingClip=false,clipTime=0,clipStamp=0
let previewBones=FeiyuRig.solve().palette
const clipNames=['平地走路','上台阶','下台阶','拾取项链','展开奏折','拾起折扇','衔起狗尾巴草','抛扇与接扇','右手牵绸','随音乐摇头','红月击鼓']
function readClips(model,skin,read){
 const copy=id=>{
  const a=model.accessors[id],v=read(a.bufferView)
  return new Float32Array(v.buffer,v.byteOffset,v.byteLength/4).slice()
 }
 const defaults=skin.joints.map(j=>model.nodes[j].translation)
 const {scale,sub,plus,prod,apply,bones,idx}=FeiyuRig
 playerClips=model.animations.map((clip,i)=>{
  const ch=clip.channels.map(({sampler,target})=>{
   const s=clip.samplers[sampler]
   return {j:skin.joints.indexOf(target.node),rotation:target.path==='rotation',keys:copy(s.output)}
  })
  const times=copy(clip.samplers[0].input),duration=times[times.length-1]
  return {duration,sample(t){
   const q=Math.min(t/duration,1)*(times.length-1),f=Math.min(Math.floor(q),times.length-2),a=q-f
   const translations=defaults.slice(),rotations=[]
   for(const {j,rotation,keys} of ch){
    const n=rotation?4:3,at=n*f
    const values=Array.from({length:n},(_,l)=>keys[at+l]*(1-a)+keys[at+n+l]*a)
    if(rotation){
     const length=Math.hypot(...values),[x,y,z,w]=values.map(v=>v/length)
     rotations[j]=[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]
    }else translations[j]=values
   }
   const result=new Float32Array(16*bones.length),globals=[]
   bones.forEach(({parent,pivot},j)=>{
    let r=rotations[j]||identity,v=translations[j].map(x=>x*scale)
    if(!j&&(i<=2||i===8))v=[v[0],v[1]-v[2]*(i===1?.17/.32:i===2||i===8?-.17/.32:0),0]
    if(parent){
     const p=globals[idx[parent]]
     r=prod(p.r,r);v=plus(p.v,apply(p.r,v))
    }
    globals.push({r,v})
    const delta=sub(v,apply(r,pivot))
    result.set([r[0],r[3],r[6],0,r[1],r[4],r[7],0,r[2],r[5],r[8],0,...delta,1],j*16)
   })
   return result
  }}
 })
 clipChoice.disabled=false
}
function clipStatus(){
 clipPlay.textContent=playingClip?'暂停':'播放'
 const active=clipChoice.selectedIndex>0
 clipPlay.disabled=scrubClip.disabled=!active
}
function resetClip(){
 clipChoice.selectedIndex=0;clipTime=clipStamp=0;playingClip=false
 previewBones=FeiyuRig.solve().palette;scrubClip.value=0;clipStatus()
}
clipChoice.onchange=()=>{
 const i=clipChoice.selectedIndex-1
 if(i<0)resetClip()
 else{
  clipTime=clipStamp=0;playingClip=true;scrubClip.value=0;clipStatus()
  if((i<3||i===8)&&az===10)az=61
  if(i===8)az=-45
 }
 schedule()
}
clipPlay.onclick=()=>{playingClip=!playingClip;clipStamp=0;clipStatus();schedule()}
scrubClip.oninput=()=>{
 const clip=playerClips[clipChoice.selectedIndex-1];if(!clip)return
 playingClip=false;clipTime=Number(scrubClip.value)*clip.duration/1000;clipStatus();schedule()
}
function sampleClip(now){
 const clip=playerClips[clipChoice.selectedIndex-1];if(!clip)return
 if(playingClip){
  clipTime+=clipStamp?Math.min(110,now-clipStamp)*.001:0
  clipStamp=now
  if(clipTime>=clip.duration){clipTime=clip.duration;playingClip=false;clipStamp=0;clipStatus()}
  scrubClip.value=Math.round(1000*clipTime/clip.duration)
 }
 previewBones=clip.sample(clipTime)
}
clipPlay.addEventListener('click',()=>{
 const clip=playerClips[clipChoice.selectedIndex-1]
 if(clip&&playingClip&&clipTime>=clip.duration)clipTime=0
})
clipNames.forEach((n,i)=>clipChoice.add(new Option(n,String(i))))
resetClip()

const constrained=matchMedia('(pointer:coarse)').matches||navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4
let renderer=null,fetching=false,err='',visible=true,expanded=false,frame=0,lastFrame=0,spin=false
const home=[10,3],axes={front:[0,0],left:[90,0],back:[180,0],right:[270,0]}
const pointers=new Map()
let az=10,elv=3,zoom=1,dx=0,dy=0
const limit=(v,min,max)=>Math.max(min,Math.min(max,v))
const vs=`
layout(location=0)in vec3 v;
layout(location=1)in vec3 normal;
layout(location=2)in vec2 st;
layout(location=3)in vec3 tint;
layout(location=4)in vec4 joints;
layout(location=5)in vec4 weights;
uniform mat4 palette[29];
uniform mat3 turn,cam;
uniform vec3 at,focus;
uniform vec2 magnify,shift;
uniform float distanceZ;
uniform int pass;
out vec3 normalV,normalW,vertexColor,coord;
out vec2 uv;
void main(){
 coord=v/.129600897-vec3(0.,.5,0.);
 vec3 p=v*(1.90/.129600897);
 vec3 n=normal;
 {
  mat4 skin=palette[int(joints.x)]*weights.x;
  if(weights.y>0.)skin+=palette[int(joints.y)]*weights.y;
  if(weights.z>0.)skin+=palette[int(joints.z)]*weights.z;
  if(weights.w>0.)skin+=palette[int(joints.w)]*weights.w;
  p=(skin*vec4(p,1.)).xyz;
  n=mat3(skin)*n;
 }
 vec3 P=at+turn*p;
 if(pass==1)gl_Position=vec4((P.x+.59*P.z)/15.,(P.y-5.-.88*P.z)/14.,-P.z/12.,1.);
 else if(pass==2){
  vec3 q=cam*(p/1.90-vec3(0.,.5,0.));
  gl_Position=vec4(q.xy*magnify+shift,-1.45*q.z,1.);
 }else{
  vec3 q=cam*(P-focus);
  float w=distanceZ-q.z;
  gl_Position=vec4(q.xy*magnify+shift*w,w*1.002-.2,w);
 }
 normalW=turn*n;normalV=cam*normalW;vertexColor=tint;uv=st;
}`
const fs=`
uniform int pass;
in vec3 normalV,normalW,vertexColor,coord;
in vec2 uv;
uniform vec4 factor;
uniform vec2 mr;
uniform sampler2D paint;
uniform bool textured;
out vec4 color;
const vec3 key=vec3(-.5635,.5495,.6168);
 vec3 srgb(vec3 c){
  c=max(c,vec3(0.));
  c=mix(c,.78+.22*(1.-exp(-max(vec3(0.),c-.78)/.22)),greaterThan(c,vec3(.78)));
  return mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,greaterThan(c,vec3(.0031308)));
 }
 float lobe(vec3 n,vec3 d,float exponent){return pow(max(dot(n,normalize(d)),0.),exponent);}
 float hash(vec3 p){
   p=fract(p*vec3(.1031,.103,.0973));
   p+=dot(p,p.yxz+33.33);
   return fract((p.x+p.y)*p.z);
 }
 float fleck(vec3 p){
   vec3 i=floor(p),v=fract(p);
   v=v*v*(3.-2.*v);
   return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),v.x),
                  mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),v.x),v.y),
              mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),v.x),
                  mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),v.x),v.y),v.z)-.5;
 }
 void main(){
  if(pass==1){color=vec4(1.);return;}
  vec4 texel=textured?texture(paint,uv):vec4(1.);
  if(texel.a*factor.a<.28)discard;
  vec3 base=texel.rgb*factor.rgb;
  vec3 n=normalize(normalV);
  float flip=n.z<0.?-1.:1.;
  n*=flip;
  float sky=normalize(normalW).y*flip;
  float metal=clamp(mr.x,0.,1.),rough=clamp(mr.y,.22,.98);
  float vis=1.,rim=1.-clamp(n.z,0.,1.);
  float ndl=dot(n,key);
  float lambert=(.5*(ndl+sqrt(ndl*ndl+.18))+.08)/1.1;
  float fill=max(0.,dot(n,vec3(.797,.056,.601)));
  float warmEdge=lobe(n,vec3(-.924,.2,-.27),2.8);
  float coolEdge=lobe(n,vec3(.825,.52,-.21),2.);
  vec3 warm=vec3(1.06,.993,.925),cool=vec3(.9,.962,1.065);
  vec3 ambient=vec3(.30,.293,.292)+.019*sky+.047*n.z;
  vec3 illumination=ambient+warm*( .826*lambert*(.37+.63*vis))+cool*(.219*fill);
  illumination+=.32*warmEdge*warm+.36*coolEdge*cool;
  float gloss=lobe(n,vec3(-.338,.288,1.),mix(47.,6.,rough));
  float sheen=lobe(n,vec3(.778,.364,.56),mix(35.,8.,rough));
  float broad=lobe(n,vec3(-.65,.684,.11),7.);
  float highlight=(.75*gloss+.45*broad)*(.43+.57*vis)+.31*sheen;
  vec3 lacquer=base*illumination+vec3(1.,.987,.976)*(highlight*mix(.033,.006,rough));
  vec3 gilt=base*(illumination*.73+highlight*1.04+.15)+vec3(.148,.123,.09)*gloss*gloss*vis;
  vec3 result=mix(lacquer,gilt,metal);
  result+=(.027*cool*coolEdge+.074*warm*warmEdge)*(.33+rim*.67);
  result*=vertexColor;
  float tooth=fleck(coord*916.)+.38*fleck(coord*372.)+.27*fleck(coord*158.);
  float dark=1.-smoothstep(.02,.34,base.r);
  result*=1.+tooth*(.045+.31*dark+.04*metal);
  vec3 c=srgb(result);
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
  color=vec4(c+grain*1.65/255.,1.);
 }
`
function compile(type,src){
 const s=gl.createShader(type)
 gl.shaderSource(s,'#version 300 es\nprecision highp float;precision highp int;\n'+src)
 gl.compileShader(s)
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
 return s
}
function pipeline(){
 const p=gl.createProgram()
 for(const [k,t] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
  const s=compile(k,t);gl.attachShader(p,s);gl.deleteShader(s)
 }
 gl.linkProgram(p)
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 const un={}
 for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
  const name=gl.getActiveUniform(p,i).name;un[name]=gl.getUniformLocation(p,name)
 }
 return {p,un}
}
async function decodeImage(blob){
 if(window.createImageBitmap)try{return await createImageBitmap(blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'})}catch{}
 const pic=new Image(),url=URL.createObjectURL(blob)
 try{await new Promise((ok,no)=>{pic.onload=ok;pic.onerror=no;pic.src=url});return pic}
 finally{URL.revokeObjectURL(url)}
}
async function loadMesh(raw){
 const head=new DataView(raw.buffer,raw.byteOffset,raw.byteLength)
 if(head.getUint32(0,true)!==0x46546c67||head.getUint32(4,true)!==2||head.getUint32(8,true)!==raw.length)throw Error('Invalid GLB')
 const end=20+head.getUint32(12,true),model=JSON.parse(new TextDecoder().decode(raw.subarray(20,end)))
 function read(id){
  const v=model.bufferViews[id],offset=end+8+v.byteOffset
  if(offset+v.byteLength>raw.length)throw Error('Invalid buffer')
  return raw.subarray(offset,offset+v.byteLength)
 }
 const skin=model.skins[0]
 if(skin.joints.length!==FeiyuRig.bones.length||skin.joints.some((j,i)=>model.nodes[j].name!==FeiyuRig.bones[i].name))throw Error('Rig mismatch')
 readClips(model,skin,read)
 const parts=model.meshes.flatMap(m=>m.primitives)
 if(parts.reduce((a,b)=>a+model.accessors[b.indices].count,0)!==3450378||model.materials.length!==41||model.images.length!==3)throw Error('Incomplete model')
 const imgs=await Promise.all(model.images.map(t=>decodeImage(new Blob([read(t.bufferView)],{type:t.mimeType}))))
 const {p,un}=pipeline(),batches=[]
 gl.activeTexture(gl.TEXTURE3)
 const textures=imgs.map(pic=>{
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.SRGB8_ALPHA8,gl.RGBA,gl.UNSIGNED_BYTE,pic)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.generateMipmap(gl.TEXTURE_2D);pic.close?.();return t
 })
 gl.activeTexture(gl.TEXTURE0)
 function upload(i,target){
  const a=model.accessors[i],buffer=gl.createBuffer()
  gl.bindBuffer(target,buffer);gl.bufferData(target,read(a.bufferView),gl.STATIC_DRAW)
  return a
 }
 for(const part of parts){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao)
  for(const [loc,name] of ['POSITION','NORMAL','TEXCOORD_0','COLOR_0','JOINTS_0','WEIGHTS_0'].entries()){
   const index=part.attributes[name];if(index===undefined)continue
   const ac=upload(index,gl.ARRAY_BUFFER)
   gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,loc>=4?4:loc===2?2:3,ac.componentType,false,0,0)
  }
  const ids=upload(part.indices,gl.ELEMENT_ARRAY_BUFFER)
  const m=model.materials[part.material].pbrMetallicRoughness
  batches.push({vao,ids,m,tex:m.baseColorTexture?textures[model.textures[m.baseColorTexture.index].source]:null})
 }
 gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,buf)
 if(gl.getError()!==gl.NO_ERROR)throw Error('GPU upload failed')
 return function render(pass,turn,cam,at,focus,scale,shift,distance){
  gl.useProgram(p)
  gl.uniformMatrix4fv(un['palette[0]'],false,pass===2?previewBones:rigFrame.palette)
  gl.uniform1i(un.pass,pass);gl.uniformMatrix3fv(un.turn,false,turn)
  gl.uniformMatrix3fv(un.cam,false,cam);gl.uniform3fv(un.at,at);gl.uniform3fv(un.focus,focus)
  gl.uniform2fv(un.magnify,scale);gl.uniform2fv(un.shift,shift);gl.uniform1f(un.distanceZ,distance)
  gl.activeTexture(gl.TEXTURE3);gl.uniform1i(un.paint,3);gl.bindTexture(gl.TEXTURE_2D,textures[0])
  let prev=textures[0]
  for(const {vao,ids,m,tex} of batches){
   gl.bindVertexArray(vao)
   if(pass!==1){
    if(tex&&tex!==prev){gl.bindTexture(gl.TEXTURE_2D,tex);prev=tex}
    gl.uniform1i(un.textured,!!tex);gl.uniform4fv(un.factor,m.baseColorFactor)
    gl.uniform2f(un.mr,m.metallicFactor,m.roughnessFactor)
   }
   gl.drawElements(gl.TRIANGLES,ids.count,ids.componentType,0)
  }
  gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);gl.useProgram(program)
 }
}
function updateNotice(value=''){
 for(const n of [note,msg]){
  n.replaceChildren()
  if(err){
   const pic=new Image();pic.alt='飞鱼服手办 · 静态参考图';pic.src=el('poster').content.firstElementChild.src
   const b=document.createElement('button');b.textContent='重试';b.onclick=load
   n.append(pic,'三维手办加载失败，当前为参考图。',b)
  }else n.textContent=value
 }
 note.hidden=!!renderer||expanded||suit!==0
}
async function load(){
 if(fetching||renderer)return
 err='';fetching=true;updateNotice('正在加载飞鱼服手办…')
 try{
  let raw
  if(local.textContent.trim()){
   const data=local.textContent.trim()
   raw=Uint8Array.fromBase64?Uint8Array.fromBase64(data):unpackGLB(data)
  }else{
   const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),90000)
   try{
    const response=await fetch('./assets/feiyu.bin',{signal:abort.signal})
    if(!response.ok)throw Error('HTTP '+response.status)
    raw=new Uint8Array(await response.arrayBuffer())
   }finally{clearTimeout(timer)}
  }
  if(raw[0]===31&&raw[1]===139)raw=await window.unpackFeiyu(raw)
  updateNotice('正在载入衣纹与材质…')
  renderer=await loadMesh(raw)
  window.figureLoaded=true;local.textContent=''
  updateNotice();draw();schedule()
 }catch(e){
  console.warn('Feiyu',e);err=String(e);gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(null);gl.useProgram(program)
  updateNotice()
 }finally{fetching=false}
}
const identity=[1,0,0,0,1,0,0,0,1],zero=[0,0,0]
window.paintFigure=(depth,cam,focus,scale,offset,distance)=>{
 if(!renderer||expanded||suit!==0)return
 const a=angle-PI,c=cos(a),s=sin(a)

 const axis=[c,0,s,0,1,0,-s,0,c]
 renderer(depth?1:0,axis,cam,pos,focus,scale,[0,offset],distance)
}
function schedule(){
 if(!frame&&expanded&&renderer&&visible&&!document.hidden)frame=requestAnimationFrame(paint)
}
function paint(t){
 frame=0
 if(!expanded||!renderer||!visible||document.hidden)return
 sampleClip(t)
 if(spin){
  if(lastFrame&&t-lastFrame<(constrained?40:28)){schedule();return}
  az+=Math.min(85,lastFrame?t-lastFrame:0)*.019;lastFrame=t
 }
 const a=cos(az*PI/180),b=sin(az*PI/180),c=cos(elv*PI/180),d=sin(elv*PI/180)
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height)
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 const aspect=cv.width/cv.height,k=1.78*zoom*Math.min(1,aspect*1.6)
 renderer(2,identity,[a,-b*d,b*c,0,c,d,-b,-a*d,a*c],zero,zero,[k/aspect,k],[dx,dy],0)
 gl.clearColor(.012,.017,.031,1)
 if(spin||playingClip)schedule()
}
function resizeTable(){
 if(!expanded)return
 const w=cv.clientWidth,h=cv.clientHeight
 if(!w||!h)return
 const ratio=Math.min(Math.max(constrained?1:1.5,devicePixelRatio),constrained?1.5:2,Math.sqrt(1700000/(w*h)))
 cv.width=Math.round(w*ratio);cv.height=Math.round(h*ratio);schedule()
}
function rotate(flag){
 spin=flag;lastFrame=0
 el('f-spin').setAttribute('aria-pressed',String(spin));el('f-spin').textContent=spin?'停止旋转':'自动旋转'
 if(spin)highlight('');schedule()
}
function highlight(name){
 for(const b of details.querySelectorAll('[data-camera]'))b.setAttribute('aria-pressed',String(b.dataset.camera===name))
}
function camera(name){
 rotate(false);[az,elv]=axes[name]||home;zoom=1;dx=dy=0;highlight(name);schedule()
}
el('f-home').onclick=()=>{resetClip();camera('')}
el('f-spin').onclick=()=>rotate(!spin)
for(const b of details.querySelectorAll('[data-camera]'))b.onclick=()=>camera(b.dataset.camera)
function sync(){
 const open=details.open&&box.open
 el('展签').textContent=open?'收起赏鉴':'展开赏鉴'
 if(open===expanded)return
 window.tableOpen=expanded=open
 keys.clear();releaseView();pointers.clear()
 if(open){
  pad.append(cv);cv.tabIndex=0;cv.setAttribute('aria-label','旋转飞鱼服手办')
  camera('');resizeTable();box.scrollTop=0
 }else{
  resetClip();rotate(false);cancelAnimationFrame(frame);frame=0;cv.removeAttribute('aria-label');cv.removeAttribute('tabindex')
  document.body.insertBefore(cv,el('cueLight'));onresize()
 }
 note.hidden=!!renderer||expanded||suit!==0
}
details.ontoggle=sync
box.addEventListener('close',()=>{details.open=false;sync()})
box.addEventListener('click',()=>setTimeout(sync,0))
el('wear').addEventListener('click',()=>{
 box.querySelectorAll('[data-suit]').forEach(b=>b.classList.toggle('active',+b.dataset.suit===suit))
 sync()
})
window.resizeTable=resizeTable
if(window.ResizeObserver)new ResizeObserver(resizeTable).observe(pad)
if(window.IntersectionObserver)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;clipStamp=lastFrame=0;schedule()}).observe(pad)
document.addEventListener('visibilitychange',()=>{lastFrame=0;if(!document.hidden&&!expanded)draw();schedule()})
function pan(x,y){
 const cap=.54+Math.max(0,zoom-1)
 dx=limit(dx+2*x/cv.clientWidth,-cap,cap);dy=limit(dy-2*y/cv.clientHeight,-cap,cap)
}
function scaleBy(f){
 const next=limit(zoom*f,.65,4.5)
 dx*=next/zoom;dy*=next/zoom;zoom=next;pan(0,0)
}
function pair(){
 const [a,b]=pointers.values()
 return [(a.x+b.x)/2,(a.y+b.y)/2,Math.max(1,hypot(a.x-b.x,a.y-b.y))]
}
function input(e){
 if(!expanded)return
 e.stopImmediatePropagation()
 const id=e.pointerId
 if(e.type==='pointerdown'){
  rotate(false);highlight('');cv.setPointerCapture(id)
  pointers.set(id,{x:e.clientX,y:e.clientY,pan:e.button!==0||e.shiftKey})
 }else if(e.type==='pointermove'){
  const p=pointers.get(id);if(!p)return
  const x=e.clientX-p.x,y=e.clientY-p.y,before=pointers.size>1&&pair()
  p.x=e.clientX;p.y=e.clientY
  if(before){const after=pair();scaleBy(after[2]/before[2]);pan(after[0]-before[0],after[1]-before[1])}
  else if(p.pan)pan(x,y)
  else{az-=x*230/cv.clientWidth;elv=limit(elv+y*170/cv.clientHeight,-90,90)}
 }else if(e.type==='wheel'){
  e.preventDefault();rotate(false);scaleBy(Math.exp(limit(-e.deltaY*(e.deltaMode?16:1)*.0016,-.8,.8)))
 }else if(e.type==='dblclick')camera('')
 else pointers.delete(id)
 schedule()
}
for(const type of ['pointerdown','pointerup','pointercancel','lostpointercapture','pointermove','wheel','dblclick'])cv.addEventListener(type,input,{capture:true,passive:false})
cv.addEventListener('webglcontextlost',e=>{
 e.preventDefault();renderer=null;window.figureLoaded=false;err='context lost';updateNotice()
 for(const b of document.querySelectorAll('#figure-note button,#f-state button'))b.onclick=()=>location.reload()
})
cv.addEventListener('webglcontextrestored',()=>location.reload())
window.figureState=()=>({expanded,az,elv,zoom,dx,dy,spin,visible,err,ready:!!renderer})
requestAnimationFrame(()=>setTimeout(load,0))
})()

