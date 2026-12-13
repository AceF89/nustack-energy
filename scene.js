'use strict'
const film=$('#film'),screenLayer=$('#render'),stage=$('.stage'),still=$('#poster')
const room=$('.scenery'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
const orbitPath=$('#orbit'),orb=$('#electron'),orb2=$('#electronBack'),lengthOfPath=orbitPath.getTotalLength()
const mirror=$('.reflection').getContext('2d'),display=screenLayer.getContext('2d')
const clamp=x=>Math.min(1,Math.max(0,x))
const ease=(x,start,end)=>{let k=clamp((x-start)/(end-start));return k*k*(3-2*k)}
const css=(k,n)=>stage.style.setProperty('--'+k,n)
let mx=0,my=0,tx=0,ty=0,painted=-1,failed=false,clock=0,last=0,pending=0
let paused=reduced.matches
let cameraTilt=.276,cameraZoom=.856
film.muted=true

// A pair of matching RGB and opacity passes keep the assembly independent of the scenic background.
const intermediate=document.createElement('canvas'),processor=intermediate.getContext('2d',{willReadFrequently:true})
function resize(){
 let w=Math.min(960,Math.max(448,Math.ceil(Math.min(innerWidth,innerHeight)*devicePixelRatio/16)*16))
 if(w===intermediate.width)return
 screenLayer.width=intermediate.width=w
 screenLayer.height=w*9/8
 intermediate.height=screenLayer.height*2
 painted=-1
 if(film.readyState>=2&&!failed)composite(film.currentTime)
}
function composite(time){
 if(!film.videoWidth||film.readyState<2||failed)return
 const w=screenLayer.width,h=screenLayer.height
 processor.drawImage(film,0,0,w,2*h)
 const raw=processor.getImageData(0,0,w,2*h)
 const pixels=raw.data,size=w*h*4
 for(let i=3;i<size;i+=4)pixels[i]=pixels[size+i-2]
 display.putImageData(raw,0,0,0,0,w,h)
 still.hidden=true
 painted=time
 grade(time)
}
function reflection(canvas,foot){
 mirror.setTransform(1,0,0,1,0,0);mirror.clearRect(0,0,480,270)
 mirror.setTransform(1,0,0,-1,0,(foot*2-.90)*540)
 mirror.drawImage(canvas,0,0,480,540)
}
function grade(t){
 // Frame metadata from the same camera that rendered the assembly.
 const [a,zoom,pan]=cameraFrames[Math.min(cameraFrames.length-1,Math.round(t*24))]
 cameraTilt=a;cameraZoom=zoom
 const b=Math.sqrt(1-a*a)
 const edge=z=>(540+pan+zoom*(383*b+z*a)*3000/(3000-z*b+383*a))/1080
 const head=edge(-402),foot=edge(402)
 if(still.hidden)reflection(screenLayer,foot)
 else if(still.complete&&still.naturalWidth)reflection(still,foot)
 css('shadowTop',((head-.02)*100)+'%')
 css('shadowHeight',((foot-head+.062)*100)+'%')
 css('size',zoom)
 const power=ease(t,16.28,18.12)*(1-ease(t,18.55,20))
 css('power',.66*power)
 css('reach',.74+.32*ease(t,17.5,19.2))
 css('light',.38*power*(1-ease(t,17.4,18.73)))
 let flare=0
 for(const [moment,y] of [[3.17,24],[6.94,41],[10.96,19],[15.92,77],[17.98,84]]){
  const delta=t-moment
  if(Math.abs(delta)<.59){
   flare=Math.exp(-delta*delta*22)*.68
   css('flareY',y+'%')
  }
 }
 css('spark',flare)
}
const steam=$('#steam').getContext('2d')
const vapor=new Image()
vapor.src='steam.webp'
const random=n=>{let a=Math.sin(n*73.91)*32345.65;return a-Math.floor(a)}
function plume(origin,y0,key,t){
 for(let row=0;row<2;row++){
  for(let j=0;j<34;j++){
   const n=key+row*50+j
   const life=t*(.13+.043*random(n))+j/34
   const age=life-Math.floor(life),id=n+Math.floor(life)*311
   const height=age*169
   const drift=height*(.11+.48*age)+height*(.08*Math.sin(t*.88+key-4*age)+.045*Math.sin(t*1.75-12*age))
   const x=origin+drift+(random(id+9)-.5)*(26+age*36)
   const y=y0+4-height+(random(id+7)-.5)*9
   const d=(.75+random(id+3)*.5)*(30+age*79)
   const k=Math.floor(random(id+25)*12)
   steam.save();steam.translate(x,y)
   steam.rotate(.45*Math.sin(id+age*3)+.22*Math.sin(age*4+t))
   steam.globalAlpha=(row===0?.96:.69)*ease(age,0,.046)*(1-ease(age,.25,.94))
   steam.drawImage(vapor,k%4*224,Math.floor(k/4)*224,224,224,-d/2,-d/2,d,d)
   steam.restore()
  }
 }
}
function clouds(t){
 if(!vapor.naturalWidth)return
 steam.setTransform(2,0,0,2,-1200,-360)
 steam.clearRect(600,180,415,195)
 // Keep the plumes behind the glass mullions and above the two tower rims.
 steam.save()
 steam.beginPath()
 steam.moveTo(648,203);steam.lineTo(822,220);steam.lineTo(822,355);steam.lineTo(648,346);steam.closePath()
 steam.moveTo(828,221);steam.lineTo(992,236);steam.lineTo(992,359);steam.lineTo(828,354);steam.closePath()
 steam.moveTo(650,348);steam.lineTo(822,357);steam.lineTo(822,371);steam.lineTo(731,373);steam.lineTo(650,375);steam.closePath()
 steam.clip()
 plume(690.6,375,37,t)
 plume(764.7,373,807,t*.91)
 steam.restore()
}
function atmosphere(now){
 const dt=Math.min(.085,Math.max(0,(now-last)/1000))
 if(!paused&&dt>.024&&!document.hidden){
  clock+=dt;last=now
  const orbit=(.06+clock*.15)%1
  const pos=orbitPath.getPointAtLength(orbit*lengthOfPath)
  const transform='translate('+pos.x+' '+pos.y+')'
  orb.setAttribute('transform',transform);orb2.setAttribute('transform',transform)
  orb.style.display=orbit<.53?'':'none';orb2.style.display=orbit>=.53?'':'none'
  clouds(clock)
  mx+=((dialog.open?0:tx)-mx)*.085;my+=((dialog.open?0:ty)-my)*.085
  const t=painted<0?0:painted
  // Carry the windows and steam together as the camera cranes up.
  // Keep the foreground fixed so pointer movement never shifts the base.
  const phase=2*Math.PI*t/22
  const moveX=.38*mx+.49*Math.cos(2*phase+.2)-.09*Math.sin(phase)
  const moveY=.25*my+(.275-cameraTilt)*5.4
  const zoom=1.015+.165*(cameraZoom-.85)
  room.style.transform='translate('+(-43.5+moveX)+'%,'+(-50+moveY)+'%) scale('+zoom+')'
  if(!film.requestVideoFrameCallback&&Math.abs(film.currentTime-painted)>.032)composite(film.currentTime)
 }
 if(!paused)pending=requestAnimationFrame(atmosphere)
}
function decoded(now,frame){
 if(!failed){
  composite(frame.mediaTime)
  film.requestVideoFrameCallback(decoded)
 }
}
function fallback(){
 failed=true;film.pause();still.hidden=false;screenLayer.hidden=true
 still.onload=()=>grade(18.4)
 still.src='installed.webp'
}
function motion(stop){
 $("#motion").textContent=stop?"Resume background motion":"Pause background motion";paused=stop;cancelAnimationFrame(pending)
 if(paused){film.pause();return}
 if(!failed)film.play().catch(e=>{if(e.name==="NotAllowedError")document.addEventListener("pointerdown",()=>{if(!paused)film.play().catch(fallback)},{once:true});else if(e.name!=="AbortError")fallback()})
 pending=requestAnimationFrame(atmosphere)
}
window.addEventListener('pointermove',e=>{tx=2*e.clientX/innerWidth-1;ty=2*e.clientY/innerHeight-1},{passive:true})
document.addEventListener('pointerleave',()=>tx=ty=0)
window.addEventListener('resize',resize)
film.addEventListener('error',fallback)
reduced.addEventListener('change',()=>motion(reduced.matches))
vapor.onload=()=>clouds(0)
still.addEventListener('load',()=>{if(!failed&&!still.hidden)grade(0)})
resize();grade(0);clouds(0)
if(film.error)fallback()
else if(film.requestVideoFrameCallback)film.requestVideoFrameCallback(decoded)
$("#motion").onclick=()=>motion(!paused)
motion(reduced.matches)
