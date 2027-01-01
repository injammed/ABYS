import {forge} from './forge.js?v=18'

export function crossing(world,run,act,finish){
 const light=run.path==='Light',course=forge(run.path)
 const abort=new AbortController(),opts={signal:abort.signal}
 const renderer=world.borrow(),hud=document.createElement('div')
 renderer.domElement.id='horizon'
 document.body.classList.add('thread')
 hud.className='pilot'
 hud.innerHTML='<output></output><nav></nav>'
 document.body.append(hud)
 const nav=hud.lastChild
 let progress=run.id==='forge'?1:0,last=performance.now(),frame,key=false,finger=null
 function close(fused=false){
  if(abort.signal.aborted)return
  abort.abort()
  cancelAnimationFrame(frame)
  hud.remove()
  document.body.classList.remove('thread')
  course.dispose()
  world.resume()
  finish(fused)
 }
 function choose(i){
  if(abort.signal.aborted||run.id==='approach')return
  act(i)
  if(run.id==='approach')controls()
  else close(run.id==='final')
 }
 function button(label,action){
  const b=document.createElement('button')
  b.textContent=label
  b.onclick=action
  nav.append(b)
  return b
 }
 function controls(){
  key=false;finger=null
  nav.replaceChildren()
  if(run.id==='god'){
   button('Spare him and take the Key',()=>choose(0))
   button('Strike God',()=>choose(1))
  }else if(run.id==='approach'){
   const b=button('Forward',null)
   b.addEventListener('touchstart',e=>e.preventDefault(),{passive:false})
   b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);finger=e.pointerId}
   b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>{if(finger===e.pointerId)finger=null}
  }else button(light?'Forge Celestial Inferno':'Forge Divine Void Blade',()=>choose(0))
  button('Story route',()=>close())
 }
 function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(580000/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight)
  course.camera.aspect=innerWidth/innerHeight
  course.camera.updateProjectionMatrix()
 }
 function tick(now){
  const dt=Math.min(.15,(now-last)/1000)
  last=now
  if(run.id==='approach'&&(key||finger!==null)){
   progress=Math.min(1,progress+dt/3)
   if(progress===1){act(0);controls()}
  }
  const mercy=run.id==='god'
  const line=mercy?'God is mortal · M spare / X strike':
   progress===1?'The Forger · F to bind '+(light?'Angel Rod + Hell’s Crown':'Bled Death + Key of Heavens'):
   (light?'The Void King held Satan’s strings':'God spared · Key of Heavens')+' · W to forge · '+Math.ceil(30*(1-progress))+' m'
  hud.firstChild.textContent='ECHO · '+line+' · '+((Date.now()-run.start)/1000).toFixed(1)+' s'
  course.step(dt,progress,mercy)
  renderer.render(course.scene,course.camera)
  frame=requestAnimationFrame(tick)
 }
 addEventListener('keydown',e=>{
  if(e.repeat)return
  if(e.key==='Escape')return close()
  if(run.id==='god'&&['KeyM','KeyX'].includes(e.code))choose(Number(e.code==='KeyX'))
  else if(run.id==='forge'&&e.code==='KeyF')choose(0)
  else if(['KeyW','ArrowUp'].includes(e.code))key=true
 },opts)
 addEventListener('keyup',e=>{if(['KeyW','ArrowUp'].includes(e.code))key=false},opts)
 addEventListener('blur',()=>{key=false;finger=null},opts)
 addEventListener('resize',resize,opts)
 try{resize();controls();tick(last)}catch(error){close();throw error}
}
