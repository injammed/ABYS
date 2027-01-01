import * as T from './three.module.min.js'
import {buildGarden,buildPortal} from './garden-art.js?v=14'

const names=['Bellflower','Rootling','Glass Tick','Chapel Maw','The Flayed Orchard','Choir of Teeth','Cradle Eater','The Inverted Saint','Mother of Nerves','God Under the Garden']
const weapons=['Seed pistol','Thorn repeater','Marrow cannon','Eclipse heart']
function lattice(path){
 let lines='',nodes='',prev='86,300'
 for(let i=0;i<9;i++){
  const y=269-i*30,r=18+i*6
  for(let j=-2;j<=2;j++)lines+='<ellipse cx="86" cy="'+y+'" rx="'+r+'" ry="26" transform="rotate('+j*17+' 86 '+y+')" />'
  for(let k=0;k<3;k++){
   const x=86+(k-1)*r*.8,active=path[i]===k
   if(active){
    nodes+='<polyline points="'+prev+' '+x+','+y+'" stroke="#ffcf71" stroke-width="2"/>'
    prev=x+','+y
   }
   nodes+='<circle cx="'+x+'" cy="'+y+'" r="'+(active?5:3)+'" fill="'+(active?'#ffcf71':i===path.length?'white':'#617481')+'"/>'
  }
 }
 return '<svg viewBox="0 -45 172 365" aria-label="Graft path from 1R to 100R"><g fill="none" stroke="#95e6e7" stroke-width=".65" opacity=".56">'+lines+'</g>'+nodes+'<text x="86" y="315" fill="white" text-anchor="middle">1R</text><text x="86" y="-27" fill="white" text-anchor="middle">100R</text></svg>'
}

export function garden(run,save,shared){
 const renderer=shared||new T.WebGLRenderer(),canvas=renderer.domElement,parent=canvas.parentNode
 const camera=new T.PerspectiveCamera(63,1,.1,150),box=document.createElement('dialog')
 box.style.cssText='position:fixed;inset:0;margin:0;padding:0;border:0;max-width:none;max-height:none;width:100vw;height:100dvh;overflow:hidden;background:#080815;color:white;text-align:center;touch-action:none'
 box.innerHTML=`<style>
 .grove button{margin:2px;padding:10px;min-height:44px;background:#100c1fe8;color:#ffe8ae;border:1px solid #c89b61;font:14px system-ui;touch-action:none}
 .grove canvas{display:block;width:100%;height:100%}
 .grove header,.grove footer{position:absolute;left:0;width:100%;padding:6px;background:#07061db5;font:14px/1.5 system-ui}
 .grove header,.grove footer{display:block;min-height:0;letter-spacing:normal}
 .grove header{top:0}.grove footer{bottom:0;padding-bottom:max(8px,env(safe-area-inset-bottom))}
 .grove section{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#040317cc;overflow:auto}
 .grove button[hidden],.grove section:empty{display:none}.grove svg{width:34%;max-height:92dvh}
 .grafts{width:60%;max-width:310px}.grafts button{display:block;width:100%;margin:6px 0}
 </style><header></header><footer></footer><section></section>`
 box.className='grove'
 box.prepend(canvas);document.body.append(box);box.showModal()
 const hud=box.querySelector('header'),pad=box.querySelector('footer'),tree=box.querySelector('section')
 const path=run.garden||[],rank=k=>path.filter(v=>v===k).length
 const keys=new Set(),abort=new AbortController(),opts={signal:abort.signal}
 let scene,animate,d,x,z,hp,max,life,charge,lane,delay,frame,last=performance.now(),resolve
 const result=new Promise(done=>resolve=done)
 function resize(){
  camera.aspect=box.clientWidth/box.clientHeight
  camera.updateProjectionMatrix()
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(520000/(box.clientWidth*box.clientHeight))))
  renderer.setSize(box.clientWidth,box.clientHeight)
 }
 function release(){
  scene?.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();o.material?.dispose()})
 }
 function leave(){
  if(abort.signal.aborted)return
  abort.abort();cancelAnimationFrame(frame);release()
  if(shared)parent.append(canvas)
  else renderer.dispose()
  box.close();box.remove();resolve()
 }
 box.oncancel=leave
 canvas.addEventListener('webglcontextlost',leave,opts)
 addEventListener('resize',resize,opts);resize()
 addEventListener('blur',()=>keys.clear(),opts)
 addEventListener('keydown',e=>{
  if(!tree.childElementCount&&['KeyW','KeyS','KeyA','KeyD','Space'].includes(e.code)){
   e.preventDefault();keys.add(e.code)
  }
 },opts)
 addEventListener('keyup',e=>keys.delete(e.code),opts)
 function button(label,action,key){
  const b=document.createElement('button')
  b.textContent=label;pad.append(b)
  if(action)b.onclick=action
  if(key){
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(key)}
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(key)
   b.ontouchstart=e=>e.preventDefault()
  }
  return b
 }
 let beam,volley,descend,shield
 function enter(n){
  keys.clear();tree.replaceChildren();pad.replaceChildren();release()
  d=n;scene=new T.Scene()
  animate=d===10?buildPortal(scene):buildGarden(scene,d)
  x=0;z=d?8:10;life=4+rank(2);hp=max=55+20*d;charge=delay=lane=0
  volley=0
  shield=null
  if(d>=7&&d<=9){
   shield=new T.Mesh(new T.IcosahedronGeometry(2.32,1),new T.MeshBasicMaterial({
    wireframe:true,transparent:true,opacity:.62,color:0xff493e,depthWrite:false
   }))
   shield.position.set(0,2,0)
   scene.add(shield)
  }
  if(d>0&&d<10){
   beam=new T.Mesh(new T.CylinderGeometry(.035,.012,1,6),new T.MeshBasicMaterial({color:[0xffed94,0x61ffff,0xff4760][Math.floor(path.length/3)]}))
   scene.add(beam)
  }
  if(d===10){
   hud.textContent='IX · God Under the Garden slain · 100R'
   button('Demonic portal · Surface',()=>enter(0))
   return
  }
  if(!d){
   button('Forward',null,'KeyW');button('Back',null,'KeyS')
   descend=button('Descend · '+(path.length+1),()=>enter(path.length+1))
   descend.hidden=true
  }else{
   button('Left',null,'KeyA');button('Strike',null,'Space');button('Right',null,'KeyD')
  }
  button('Return to Moon',leave)
 }
 function choose(){
  keys.clear();pad.replaceChildren()
  tree.innerHTML=lattice(path)+'<div class="grafts">Choose a graft · '+d+'/9<br>'+ (d%3?'Run only':weapons[d/3]+['',' · Double every third hit',' · Heal every sixth hit',' · Execute bosses at 80 HP'][d/3])+'</div>'
  const menu=tree.lastElementChild
  ;['Fang · +10% weapon damage','Phase boots · +7% speed & fire rate','Bone veil · +1 armor'].forEach((label,i)=>{
   const b=button(label+' · '+rank(i),()=>{
    path.push(i);run.garden=path;save();enter(d+1)
   })
   menu.append(b)
  })
 }
 function tick(now){
  frame=requestAnimationFrame(tick)
  const dt=Math.min(.2,(now-last)/1000),has=k=>Number(keys.has(k)),speed=1+.07*rank(1)
  last=now
  if(tree.childElementCount||document.hidden||document.getElementById("echoPanel")?.open)return
  if(d<10){
   x=T.MathUtils.clamp(x+(has('KeyD')-has('KeyA'))*dt*6*speed,-2.9,2.9)
   const clock=((Date.now()-run.start)/1000).toFixed(1)+' s'
   if(!d){
    z=T.MathUtils.clamp(z+(has('KeyS')-has('KeyW'))*dt*6*speed,-7,10)
    descend.hidden=z>-5||path.length===9
    hud.textContent='Bellflower · '+clock+' · '+(path.length===9?'Temple cleared': 'W to temple · '+Math.ceil(z+7)+' m · Optional')
   }else{
    delay-=dt;charge+=dt/(2.1-.1*d)
    if(!shield?.visible&&has('Space')&&delay<=0){
     delay=.29/speed
     volley++
     hp-=12*(1+.1*rank(0))*(path.length>=3&&volley%3===0?2:1)
     if(path.length>=6&&volley%6===0)life=Math.min(life+1,4+rank(2))
     if(hp<=0)return choose()
    }
    beam.visible=delay>.29/speed-.105
    if(beam.visible){
     const v=new T.Vector3(x+.45,1.34,z-.6),end=new T.Vector3(0,2,0)
     beam.position.copy(v).lerp(end,.5);beam.scale.y=v.distanceTo(end)
     beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(v).normalize())
    }
    if(charge>=1){
     if(Math.abs(x-lane)<1.3&&--life===0){
      enter(0);hud.textContent='Repelled · Grafts retained';return
     }
     if(shield?.visible&&Math.abs(x-lane)>=1.3){
      shield.visible=false
      hp-=Math.floor(max*.2)
     }
     lane=x;charge=0
    }
    if(shield?.visible){
     const safe=Math.abs(x-lane)>=1.3
     shield.material.color.setHex(safe?0x5dffec:0xff493e)
     shield.rotation.y+=dt*(1+charge*3)
     shield.scale.setScalar(1.14-charge*.14)
     const move=lane>1.6?'Left (A)':lane< -1.6?'Right (D)':'Left or Right (A/D)'
     hud.textContent=d+' · '+names[d]+' · '+clock+' · '+'◆'.repeat(life)+' · Shield · '+(safe?'Clear · Stay here':'Hold '+move)+' · Impact '+Math.floor(charge*100)+'%'
    }else hud.textContent=(shield?'Shield broken · ':'')+d+' · '+names[d]+' · '+Math.ceil(hp)+' HP · '+clock+' · '+weapons[Math.floor(path.length/3)]+' · '+'◆'.repeat(life)+' · '+(Math.abs(x-lane)<1.3?'Dodge A/D ':'Clear ')+Math.floor(charge*100)+'% · Hold Space'
   }
  }
  camera.position.set(x,1.7,z);camera.lookAt(d?0:x,d?2:1.7,d?0:-12)
  animate(now/1000,hp/max,charge);renderer.render(scene,camera)
 }
 enter(0);frame=requestAnimationFrame(tick)
 return result
}
