import * as T from './three.module.min.js'
import {build,cabinet} from './cathedral.js?v=8'

import {link} from './link.js?v=10'
import {fleet} from './fleet.js?v=9'

export function walk(level,onExit,route,arcade){
 let lunar=level?.center, flight=null, view
 let dc=level&&!lunar&&!level.fleet, pilot=null, dock=null
 let armor=3, lock=0, flash=0
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(65,1,.08,160)
 let update=level?.fleet?null:(level?.build||build)(scene)
 const renderer=new T.WebGLRenderer({antialias:false})
 const layer=document.createElement('dialog')
 layer.style.cssText='position:fixed;inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;border:none;padding:0;margin:0;overflow:hidden;z-index:9999;background:black;color:white;touch-action:none;text-align:center'
 layer.innerHTML=`<div style="position:absolute;top:5%;width:100%;text-shadow:0 1px 5px black;pointer-events:none;letter-spacing:.15em">${lunar?'LUNAR DEPOT':dc?'WASHINGTON · D.C.':'LIBRARY–CATHEDRAL'}<br><output></output></div>
 <div style="position:absolute;bottom:6%;left:4%;display:grid;grid-template-columns:repeat(3,52px);gap:3px">
 <span></span><button aria-label="Forward">▲</button><span></span><button aria-label="Left">◀</button><button aria-label="Back">▼</button><button aria-label="Right">▶</button></div>
 <button style="position:absolute;right:4%;bottom:6%">${route?'Story route':lunar?'Withdraw':'Skip walk'}</button>`
 layer.append(renderer.domElement)
 document.body.append(layer)
 layer.showModal()
 layer.className='flight'
 layer.oncancel=finish
 const abort=new AbortController(), opts={signal:abort.signal}
 const held=new Set(), touch=new Map(), buttons=layer.querySelectorAll('button')
 const output=layer.querySelector('output')
 const directions=['w','a','s','d']
 const pad=Array.from(buttons).slice(0,4)
 function paintPad(){
  const pressed=new Set(touch.values())
  pad.forEach((button,i)=>{
   const active=pressed.has(directions[i])||held.has(directions[i])
   if(button.dataset.active===String(active))return
   button.dataset.active=String(active)
   button.style.background=active?'#91eaf4':'#100e14cc'
   button.style.color=active?'#071725':'#ffe6bb'
  })
 }
 directions.forEach((d,i)=>{
  const b=buttons[i]
  // Suppress the synthetic tap on the menu underneath when this hold ends the walk.
  b.addEventListener("touchstart",e=>e.preventDefault(),{passive:false})
  b.style.cssText='touch-action:none;user-select:none;padding:0;text-align:center;height:52px'
  b.onpointerdown=e=>{
   e.preventDefault()
   b.setPointerCapture(e.pointerId)
   touch.set(e.pointerId,d)
   paintPad()
  }
  b.onpointermove=e=>{
   if(!touch.has(e.pointerId))return
   const hit=document.elementFromPoint(e.clientX,e.clientY)
   const next=directions[pad.indexOf(hit)]||null
   if(next===touch.get(e.pointerId))return
   // Off-pad is neutral. Keep the contact until release so a slide cannot dock.
   touch.set(e.pointerId,next)
   paintPad()
  }
  b.onpointerup=b.onlostpointercapture=b.onpointercancel=e=>{
   if(touch.delete(e.pointerId))paintPad()
  }
 })
 paintPad()
 let visiting=false,gate
 if(route?.garden){
  gate=document.createElement('button')
  gate.textContent='Garden town'
  gate.hidden=true
  gate.style.cssText='position:absolute;right:4%;top:19%'
  layer.append(gate)
  gate.onclick=async()=>{
   visiting=true
   clear()
   try{await route.garden(renderer)}
   finally{clear();resize();last=performance.now();visiting=false}
  }
 }
 function key(e){
  if(visiting)return
  const d=({ArrowUp:'w',ArrowDown:'s',ArrowRight:'d',ArrowLeft:'a'})[e.key]||e.key.toLowerCase()
  if(!directions.includes(d))return
  e.preventDefault()
  if(e.type==='keydown')held.add(d)
  else held.delete(d)
  paintPad()
 }
 addEventListener('keydown',key,opts)
 addEventListener('keyup',key,opts)
 let first=false,yaw=0,pitch=0,drag=null
 const clear=()=>{held.clear();touch.clear();drag=null;paintPad()}
 if(!level&&!arcade){
  view=document.createElement('button')
  view.dataset.camera='true'
  const canvas=renderer.domElement
  view.style.cssText='position:absolute;right:4%;bottom:calc(6% + 64px);padding:10px;background:#100e14cc;color:#ffe6bb'
  view.textContent='First person'
  layer.append(view)
  view.onclick=()=>{
   first=!first
   yaw=pitch=0
   drag=null
   view.textContent=first?'Third person':'First person'
   canvas.style.cursor=first?'grab':''
  }
  if(route)view.click()
  canvas.onpointerdown=e=>{
   if(!first||drag||e.button!==0)return
   canvas.setPointerCapture(e.pointerId)
   drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  }
  canvas.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   const gain=Math.PI/Math.min(innerWidth,innerHeight)
   yaw-=(e.clientX-drag.x)*gain
   pitch=Math.max(-1.35,Math.min(1.35,pitch-(e.clientY-drag.y)*gain))
   drag.x=e.clientX
   drag.y=e.clientY
  }
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
   if(drag?.id===e.pointerId)drag=null
  }
 }
 addEventListener('blur',clear,opts)
 document.addEventListener('visibilitychange',clear,opts)
 let arrived=false,x=0,z=16,last=performance.now(),frame
 if(arcade){
  buttons[0].parentNode.remove()
  buttons[4].textContent='Back'
  buttons[4].style.cssText='position:absolute;left:4%;top:4%;padding:10px 18px'
  output.parentNode.hidden=true
  const play=document.createElement('button')
  play.textContent='Play arcade'
  play.style.cssText='position:absolute;bottom:5%;left:50%;transform:translateX(-50%);background:#ffda91;color:#180e1f;padding:14px 32px;font-weight:bold;white-space:nowrap'
  layer.append(play)
  play.onclick=()=>{if(!abort.signal.aborted){finish();arcade()}}
  addEventListener('keydown',e=>{if(e.key.toLowerCase()==='e'&&!e.repeat)play.click()},opts)
  play.focus()
 }
 const use=document.createElement('button')
 if(route){
  use.hidden=true
  use.textContent='E · Arcade · Clock runs'
  use.style.cssText='position:absolute;top:25%;left:50%;transform:translateX(-50%);white-space:nowrap'
  layer.append(use)
  use.onclick=()=>{
   if(use.hidden||abort.signal.aborted)return
   finish()
   route.arcade()
  }
  addEventListener('keydown',e=>{if(!use.hidden&&!e.repeat&&e.key.toLowerCase()==='e')use.click()},opts)
 }
 const terminal=document.createElement('div')
 if(route){
  terminal.style.cssText='position:absolute;top:19%;left:6%;width:min(88%,490px);max-height:62dvh;overflow:auto;padding:16px;box-sizing:border-box'
  terminal.hidden=true
  terminal.innerHTML='<div>Amber ages your companion. Cyan replays her memory and opens the service tunnel.</div><button style="color:#69ffec">Replay the cyan record</button><button style="color:#ffb850">Hold the amber keys</button>'
  terminal.className='neural'
  layer.append(terminal)
  const [cyan,amber]=terminal.querySelectorAll('button')
  amber.onclick=()=>{
   const state=route.choose(0)
   if(state.id==='loss')return finish()
   terminal.firstChild.textContent=state.note+' Cyan opens the service tunnel.'
  }
  cyan.onclick=()=>{
   if(dc||route.choose(1).id!==1)return
   clear()
   terminal.remove()
   disposeScene()
   scene.clear()
   dc=true
   update=route.city.build(scene,true)
   z=35.5
   arrived=false
   output.parentNode.firstChild.textContent='D.C. · SERVICE TUNNEL'
  }
 }
 function disposeScene(){
  const resources=new Set()
  scene.traverse(o=>{
   if(o.isInstancedMesh)o.dispose()
   resources.add(o.geometry)
   resources.add(o.material?.map)
   for(const m of [o.material].flat())resources.add(m)
  })
  resources.forEach(r=>r?.dispose())
 }
 function finish(){
  if(abort.signal.aborted)return
  abort.abort()
  cancelAnimationFrame(frame)
  layer.close()
  layer.remove()
  disposeScene()
  const connect=route?.connect||level?.connect
  const canvas=renderer.domElement
  canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=null
  if(connect&&pilot&&dock?.real&&dock.docked)connect(link(renderer))
  else renderer.dispose()
  onExit?.(pilot?(dock?.docked?(dock.real?'won':'lost'):'exit'):!armor?'lost':arrived?'won':'exit')
 }
 buttons[4].onclick=finish
 renderer.domElement.addEventListener('webglcontextlost',finish,opts)
 function resize(){
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(1.5,devicePixelRatio,Math.sqrt(580000/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight)
 }
 addEventListener('resize',resize,opts)
 resize()
 // Keep the run and renderer alive across a short orbital cut.
 function transit(now){
  const elapsed=(now-flight)/1000
  const descent=elapsed>=1.5
  if(descent&&!lunar){
   disposeScene()
   scene.clear()
   dc=false
   lunar=route.moon.center
   update=route.moon.build(scene)
   x=0
   z=16
  }
  if(elapsed>=3){
   flight=null
   clear()
   output.parentNode.firstChild.textContent='LUNAR DEPOT'
   return false
  }
  const u=descent?1-(elapsed-1.5)/1.5:elapsed/1.5
  const climb=u*u
  if(descent){
   camera.position.set(0,3.52+36*climb,20.6+8*climb)
   camera.lookAt(0,1,14-16*climb)
  }else{
   camera.position.set(0,3+36*climb,-11-9*u)
   camera.lookAt(0,2-12*climb,-22-12*u)
  }
  output.value=(descent?'Descent · Lunar depot':'Ascent · Washington')+' · '+((Date.now()-route.start)/1000).toFixed(1)+' s'
  update(x,z,now/1000,false,false,false,true)
  renderer.render(scene,camera)
  return true
 }
 function launch(){
  clear()
  arrived=false
  disposeScene()
  scene.clear()
  lunar=null
  pilot=fleet(scene)
  buttons[4].textContent='Withdraw'
  output.style.color='#ffdf99'
  output.parentNode.firstChild.textContent='FLEET · Dock above the shadow'
 }
 if(level?.fleet)launch()
 function tick(now){
  frame=requestAnimationFrame(tick)
  const dt=Math.min(.35,Math.max(0,(now-last)/1000))
  const linked=document.getElementById('echoPanel')?.open
  if(linked&&flight!==null)flight+=now-last
  last=now
  if(document.hidden||linked||visiting)return
  if(gate)gate.hidden=!(lunar&&flight===null&&!pilot&&z>10)
  if(arcade){
   update(0,16,now/1000,false,false,false,true)
   const distance=Math.max(2.85,1.56/camera.aspect)
   camera.position.set(cabinet.x-.05*distance,1.55,cabinet.z+distance)
   camera.lookAt(cabinet.x,.99,cabinet.z)
   renderer.render(scene,camera)
   return
  }
  if(flight!==null&&transit(now))return
  const down=d=>held.has(d)||[...touch.values()].includes(d)
  const side=down('d')-down('a'), longitudinal=down('s')-down('w')
  if(pilot){
   if(!dock?.docked)dock=pilot(camera,dt,side,-longitudinal,now/1000)
   if(dock.docked&&!touch.size)return finish()
   output.value=dock.docked?'Release to dock':'Gold sails · '+dock.label+' · '+dock.distance+' m · WASD / arrows'
   const start=route?.start||level?.start
   if(start)output.value+=' · '+((Date.now()-start)/1000).toFixed(1)+' s'
   renderer.render(scene,camera)
   return
  }
  const dx=side*Math.cos(yaw)+longitudinal*Math.sin(yaw)
  const dz=longitudinal*Math.cos(yaw)-side*Math.sin(yaw)
  const steps=Math.max(1,Math.ceil(dt/.04))
  const step=8*dt/steps/(Math.hypot(dx,dz)||1)
  function open(a,b){
   if(route&&dc&&b>18.6)return Math.abs(a)<=2.15&&b<=37
   if(Math.abs(a)>7.5||Math.abs(b)>19)return false
   if(lunar)return true
   if(dc)return Math.abs(a)>3.4||[8,-6].every(p=>Math.abs(b-p)>1)
   if(Math.abs(a-cabinet.x)<1.03&&Math.abs(b-cabinet.z)<1.09)return false
   return [-12,-4,4,12].every(p=>Math.hypot(Math.abs(a)-4,b-p)>1.15)
  }
  for(let i=0;i<steps&&!arrived&&armor;i++){
   if(open(x+step*dx,z))x+=step*dx
   if(open(x,z+step*dz))z+=step*dz
   if(lunar){
    flash=Math.max(0,flash-dt/steps)
    lock=Math.abs(x-lunar(z))>1.6?lock+dt/steps:0
    if(lock>=1.1){armor--;lock=0;flash=.3}
   }
   arrived=Math.hypot(x,z+18)<2
  }
  if(route)use.hidden=!!dc||!!lunar||Math.hypot(x-cabinet.x,z-cabinet.z)>2.05
  const distance=Math.hypot(x,z+18)
  if(arrived||!armor){
   if(route&&lunar&&armor&&!touch.size){
    if(!route.launch())return finish()
    launch()
    return
   }
   if(route&&dc&&!touch.size){
    if(!route.board())return finish()
    clear()
    arrived=false
    if(!first)view.click()
    view.remove()
    buttons[4].textContent='Withdraw'
    output.parentNode.firstChild.textContent='MARA · F-49'
    flight=now
    transit(now)
    return
   }
   if(route&&!dc&&!lunar&&!touch.size){
    output.value='Terminal · Choose a memory'
    terminal.hidden=false
    return
   }
   if(!touch.size)return finish()
   output.value=armor?'Release to enter':'Release to confirm loss'
   return
  }
  const tunnel=route&&dc&&z>18.6
  if(route&&dc)output.parentNode.firstChild.textContent=tunnel?'D.C. · SERVICE TUNNEL':'WASHINGTON · D.C.'
  const bypass=dc&&!tunnel&&z>-7
  const arrow=bypass?(Math.abs(x)<3.5?'←   →':'↑'):Math.abs(x)>1.5?(x>0?'←':'→'):'↑'
  output.value=(dc?'Mara’s F-49':'Terminal')+' · '+Math.ceil(distance)+' m '+arrow+
   (bypass?' · Flank the barriers':' · WASD / arrows')
  if(lunar){
   const offset=lunar(z)-x
   const status=flash?'HIT':lock?'LOCK '+(1.1-lock).toFixed(1)+'s '+(offset>0?'→':'←'):'COVER'
   output.style.color=flash||lock?'#ff996e':'#9effff'
   output.value=Math.ceil(distance)+' m · '+ '◆'.repeat(armor)+' · '+status+' · Follow cyan'
  }
  if(first&&!lunar){
   const bearing=(bypass?Math.abs(x)<3.5?Math.sign(x||1)*Math.PI/2:0:Math.atan2(-x,z+18))+yaw
   const direction='↑↗→↘↓↙←↖'[Math.round(bearing*4/Math.PI)&7]
   output.value=(dc?'Mara’s F-49':'Terminal')+' · '+Math.ceil(distance)+' m '+direction+
    (bypass?' · Flank the barriers':' · Drag to look')
  }
  if(tunnel){
   const direction='↑↗→↘↓↙←↖'[Math.round(yaw*4/Math.PI)&7]
   output.value='Service tunnel · '+Math.ceil(z-18.6)+' m '+direction+' · Follow cyan'
  }
  if(route)output.value+=' · '+((Date.now()-route.start)/1000).toFixed(1)+' s'
  update(x,z,now/1000,!!(dx||dz),lock>0,flash>0,first)
  if(first){
   camera.position.set(x,lunar?2.1:1.65,z)
   camera.rotation.set(pitch-(lunar?.18:0),yaw,0,'YXZ')
   renderer.render(scene,camera)
   return
  }
  let back=4.6
  if(route&&dc&&Math.abs(x)>2.15)back=Math.min(back,18.9-z)
  if(!level&&!dc&&!lunar)for(const p of [-12,-4,4,12])if(Math.abs(Math.abs(x)-4)<1.1&&p>z)back=Math.min(back,Math.max(.6,p-z-1))
  if(!level&&!dc&&!lunar&&Math.abs(x-cabinet.x)<1.03&&z<cabinet.z)back=Math.min(back,cabinet.z-z-.89)
  camera.position.set(x,2.6+back*.2,z+back)
  camera.lookAt(x,1,z-2)
  renderer.render(scene,camera)
 }
 tick(last)
}
