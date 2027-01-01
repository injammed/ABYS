import {vessel} from './vessel.js?v=19'

export function ascend(world,run,commit,finish){
 const label={Light:'Wear the wings',Dark:'Consume the heart',Machine:'Board the Convergence Shell'}[run.path]
 const model=vessel(run.path),renderer=world.borrow()
 const abort=new AbortController(),opts={signal:abort.signal}
 const hud=document.createElement('div')
 hud.className='pilot'
 hud.innerHTML='<output></output><nav><button class="gold"></button><button>Story route</button></nav>'
 const [claim,echo]=hud.querySelectorAll('button')
 claim.textContent=label
 renderer.domElement.id='horizon'
 document.body.classList.add('thread')
 document.body.append(hud)
 let frame,last=performance.now(),accepted=false,start
 function close(ready){
  if(abort.signal.aborted)return
  abort.abort()
  cancelAnimationFrame(frame)
  hud.remove()
  document.body.classList.remove('thread')
  model.dispose()
  world.resume()
  finish(ready)
 }
 function take(){
  if(accepted||abort.signal.aborted)return
  accepted=true
  claim.disabled=echo.disabled=true
  start=performance.now()
  commit()
 }
 claim.onclick=take
 echo.onclick=()=>close(false)
 addEventListener('keydown',e=>{
  if(e.repeat||accepted)return
  if(e.key==='Escape')close(false)
  if(e.code==='KeyF')take()
 },opts)
 function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(580000/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight)
  model.camera.aspect=innerWidth/innerHeight
  model.camera.updateProjectionMatrix()
 }
 addEventListener('resize',resize,opts)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 function tick(now){
  const progress=accepted?Math.max(0,(now-start)/850):0
  if(progress>=1)return close(true)
  try{
   const message=accepted?run.gear+' · Borrowed Time':(run.path==='Machine'?'Singhul falls':'Lucifer yields')+' · F to claim'
   hud.firstChild.textContent='ECHO · '+message+' · '+((Date.now()-run.start)/1000).toFixed(1)+' s'
   model.step(reduced.matches?0:Math.min(.15,(now-last)/1000),reduced.matches?0:progress)
   renderer.render(model.scene,model.camera)
   last=now
   frame=requestAnimationFrame(tick)
  }catch(error){console.error(error);close(false)}
 }
 try{resize();tick(last)}catch(error){close(false);throw error}
}
