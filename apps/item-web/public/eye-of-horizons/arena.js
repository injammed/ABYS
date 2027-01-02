import * as T from './three.module.min.js'
const angels=['Michael','Gabriel','Raphael','Uriel','Sariel','Raguel','Remiel']
const phases={Light:['Satan · The puppet','Lucifer · Archangel'],Dark:[...angels,'God · Break dominion','Lucifer · Arbiter'],Machine:['Relay towers','Fabricators','Distributed swarm','Adaptive machine','Exposed core']}
export function battle(path,part,finish,clock,world,grafts=[]){
 const ranks=i=>grafts.filter(v=>v===i).length
 const maxHP=6+ranks(2),haste=1+.07*ranks(1)
 const endless=part==='infinite',machine=path==='Machine',dark=path==='Dark'
 const rebirth=path==='Light'&&part==='rebirth'
 const line=rebirth?['APY0C · Second Flesh']:endless?['Unendēċe']:part==='trial'?[phases[path].at(-1)]:machine?phases.Machine:phases[path].slice(0,-1)
 const renderer=world?.borrow()||new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 const box=document.createElement('dialog')
 box.className='realm'
 box.innerHTML='<div class="top"></div><div class="read"></div><div class="pad"><button>▲</button><button>◀</button><button>▼</button><button>▶</button></div><div class="arms"><button>Strike</button><button>Switch</button></div><div class="tips"></div><button class="pause">Pause</button><button class="yield">Sacrifice shell</button>'
 box.prepend(renderer.domElement);document.body.append(box);box.showModal()
 const q=x=>box.querySelector(x),hud=q('.top'),read=q('.read'),tips=q('.tips'),seal=q('.yield')
 seal.hidden=!endless
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(53,1,.1,190),V=T.Vector3
 scene.background=new T.Color(0x090b18);scene.fog=new T.FogExp2(0x16132a,.019)
 const gold=0xffce83,red=0xff433b,ice=0x65eaff,accent=machine?ice:dark?red:gold
 const geo=new Map(),mats=new Map()
 function mesh(parent,shape,color,x,y,z,w,h,d,glow=false){
 const key=color+'-'+glow
 if(!geo.has(shape))geo.set(shape,shape==='gem'?new T.OctahedronGeometry():shape==='ring'?new T.TorusGeometry(1,.018,6,70):shape==='orb'?new T.SphereGeometry(1,20,14):new T.BoxGeometry())
 if(!mats.has(key))mats.set(key,glow?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,metalness:.52,roughness:.39}))
 const m=new T.Mesh(geo.get(shape),mats.get(key));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
 scene.add(new T.HemisphereLight(0xe1eaff,0x66415d,2))
 let sun=new T.DirectionalLight(0xffe6bd,3);sun.position.set(7,12,4);scene.add(sun)
 let light=new T.PointLight(accent,380,50);light.position.set(0,6,-9);scene.add(light)
 const ring=(p,x,y,z,r,c)=>mesh(p,'ring',c,x,y,z,r,r,r,true)
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)mesh(scene,'box',(i+j)%2?0x252338:0x343446,i*4,-.27,j*4,3.94,.5,3.94)
 for(let r of [5,10,16,20])ring(scene,0,.01,0,r,0x887458).rotation.x=1.57
 for(let i=0;i<40;i++){
 let a=i*Math.PI/20,x=26*Math.cos(a),z=26*Math.sin(a),h=6+i*13%15
 let g=group(scene,x,0,z);g.rotation.y=-a
 mesh(g,'box',0x29273d,0,h/2,0,1.8,h,2)
 mesh(g,'gem',0x534966,0,h,0,1.6,4,1.6)
 mesh(g,'box',gold,-.93,h/2,0,.05,h,.09,true)
 }
 const stars=new T.BufferGeometry().setFromPoints(Array.from({length:1700},()=>new V(Math.random()*160-80,Math.random()*80,Math.random()*-85)))
 const dust=new T.Points(stars,new T.PointsMaterial({size:.13,color:0xddd8ff}));scene.add(dust)
 const eye=group(scene,0,13,-34)
 mesh(eye,'orb',0x020208,0,0,0,6,6,6,true)
 for(let i=0;i<6;i++){let r=ring(eye,0,0,0,6.2+i*1.6,i%2?gold:0xab87ff);r.rotation.x=i*.38;r.rotation.y=i*.21}
 function vessel(parent,c,robot){
 let g=group(parent)
 mesh(g,'gem',0xa8a3a1,0,1.5,0,.62,.94,.46)
 mesh(g,'gem',0xe1d5b0,0,2.47,0,.33,.46,.34)
 ring(g,0,2.96,0,.49,c).rotation.x=1.31
 for(let d of [-1,1]){
 mesh(g,'box',0x67627c,d*.25,.62,0,.29,1.24,.36).rotation.z=d*.13
 mesh(g,'gem',c,d*.68,1.66,0,.24,.73,.3).rotation.z=d*.38
 for(let j=0;j<7;j++){
 let f=mesh(g,robot?'box':'gem',j%2?c:0xc4bdc8,d*(.88+j*.19),1.03+j*.26,.22,.14,.68+j*.099,.17,j%3===0)
 f.rotation.z=-d*(.23+j*.11)
 }}
 return g
 }
 const player=group(scene,0,0,11),body=vessel(player,accent,machine),boss=group(scene,0,0,-8)
 const figure=vessel(boss,dark?gold:red,machine);figure.scale.setScalar(2.4)
 const core=mesh(boss,'orb',0x070513,0,4,0,2,2,2,true)
 const horns=group(figure,0,2.6,0)
 for(let sign of [-1,1])mesh(horns,'gem',red,.35*sign,.33,0,.1,.55,.12,true).rotation.z=-sign*.48
 horns.visible=path==='Light'&&part==='route'
 const crown=group(figure,0,3,0)
 for(let j=0;j<7;j++)ring(crown,0,0,0,.75+j*.19,gold).rotation.x=.3*j
 const gears=group(boss,0,4,0)
 for(let i=0;i<4;i++){let r=ring(gears,0,0,0,2.2+i*.46,i%2?gold:ice);r.rotation.y=i*.72}
 for(let i=0;i<12;i++){let a=i*Math.PI/6;mesh(gears,'gem',0xcac6d3,4*Math.cos(a),4*Math.sin(a),0,.29,1.6,.35).rotation.z=a-1.57}
 figure.visible=!machine&&!endless;core.visible=gears.visible=!figure.visible
 // A stolen dragon folded around APY0C's singularity.
 const jaws=[],flames=[]
 let sigil
 if(rebirth){
  figure.visible=false
  const ink=0x060311,steel=0x382453,uv=0xb45aff
  light.color.setHex(uv)
  core.visible=true
  core.position.y=5.8
  core.scale.setScalar(1.04)
  for(let i=0;i<4;i++){
   const orbit=ring(boss,0,5.8,0,1.09+i*.19,i%2?uv:ice)
   orbit.rotation.x=i*.42
   orbit.rotation.z=i*.37
  }
  mesh(boss,'gem',steel,0,3,0,2.25,2.65,1.2)
  for(const side of [-1,1]){
   mesh(boss,'gem',ink,side*.86,1,0,.76,1.8,.8).rotation.z=side*.3
   for(let i=0;i<5;i++){
    const spine=mesh(boss,'gem',i%2?steel:ink,side*(1.4+i*.52),4.1-i*.33,-.7,.57,2.1+i*.14,.46)
    spine.rotation.z=-side*(.34+.16*i)
   }
  }
  // Three barrels in a triangular cluster and two smaller shoulder beasts.
  for(const [x,y,z,size] of [[-1.3,3.94,1.35,1],[-2,2.74,1.42,1],[-.6,2.74,1.42,1],[-2.36,4.9,.48,.68],[2.36,4.9,.48,.68]]){
   const head=group(boss,x,y,z)
   head.scale.setScalar(size)
   mesh(head,'gem',steel,0,.18,0,.9,.76,1.3)
   const jaw=group(head,0,-.19,0)
   jaws.push(jaw)
   mesh(jaw,'box',steel,0,0,.46,1,.16,1.35)
   for(const side of [-1,1]){
    mesh(head,'gem',ink,side*.46,.65,-.3,.16,.8,.19).rotation.z=-side*.42
    mesh(head,'gem',red,side*.31,.31,.83,.22,.09,.09,true).rotation.z=.34*side
    mesh(head,'gem',gold,side*.34,-.09,.86,.075,.24,.08,true)
   }
   const flame=group(head,0,-.2,.65)
   flames.push(flame)
   mesh(flame,'gem',uv,0,0,.61,.31,.28,1.03,true)
   mesh(flame,'gem',ink,0,0,.94,.26,.22,1.34,true)
  }
  const palm=group(boss,1.72,3,1.25)
  mesh(palm,'orb',ink,0,0,0,.94,.98,.48)
  for(let i=-2;i<=2;i++)mesh(palm,'gem',steel,i*.44,.87-.11*i*i,0,.19,1.1-.1*i*i,.26).rotation.z=-i*.29
  sigil=group(palm,0,0,.51)
  ring(sigil,0,0,0,.74,uv)
  ring(sigil,0,0,0,.45,ice)
  for(let i=0;i<3;i++)mesh(sigil,'box',uv,0,0,0,.055,1.24,.04,true).rotation.z=i*Math.PI/3
 }
 let weapon=mesh(body,'gem',accent,1.05,1.75,-.65,.11,1.65,.11,true);weapon.rotation.x=-.8
 const ray=mesh(scene,'box',accent,0,0,0,1,1,1,true);ray.visible=false
 let volley=0
 let keys={},phase=0,hp=maxHP,target=machine?650:540,damage=0,kills=0,t=0,last=0,cd=0,spawn=1,mode=0,frozen=true,closed=false,inv=0,objects=[],flash=0
 const modes=rebirth?['Pulse','Blade']:!endless&&part==='route'&&!machine?(dark?['Bled Death','Bayonet']:['Angel Rod','Lash']):machine?['Bastion · Rockets','Lancer · Laser','Reaver · Blades']:dark?['Rifle','Blade']:['Staff','Lance']
 // Predict the muzzle at launch. Both the floor projection and the volley
 // use this fixed point, so neither can follow the player after the lock.
 function patrol(time,pos){
  if(endless)return pos.set(6*Math.sin(time*.62),0,-10+2*Math.sin(time))
  if(machine)return pos.set(6*Math.tanh(1.8*Math.sin(time*.63)),0,-10+1.1*Math.sin(time*1.26))
  if(dark)return pos.set(7*Math.sin(time*.71),0,-10+2*Math.sin(time*1.42))
  return pos.set(5*Math.sin(time*.54),0,-12+4*Math.sin(time*.54)**6)
 }
 const warning=group(scene)
 const muzzle=new V()
 const lanes=Array.from({length:11},(_,i)=>mesh(warning,'box',i===5?0xffcf73:0xff6252,0,0,0,.14,.025,50,true))
 ring(warning,0,0,0,1.2,0xffcf73).rotation.x=Math.PI/2
 function clearLock(){
  warning.visible=false
  box.dataset.lanes='0'
 }
 clearLock()
 function lock(){
  patrol(spawn,muzzle)
  warning.position.set(muzzle.x,.09,muzzle.z)
  const angle=Math.atan2(player.position.x-muzzle.x,player.position.z-muzzle.z)
  const count=endless?Math.min(5,1+Math.floor(spawn/6)):1+phase%3
  lanes.forEach((lane,i)=>{
   lane.visible=Math.abs(i-5)<=count
   const a=angle+(i-5)*.27
   lane.rotation.y=a
   lane.position.set(25*Math.sin(a),0,25*Math.cos(a))
  })
  warning.visible=true
  box.dataset.lanes=String(count*2+1)
 }
 function add(x,z,vx,vz,mob=false){
 let obj=mesh(scene,'gem',mob?ice:rebirth?0xb45aff:red,x,1,z,mob?.68:.42,mob?1:.42,mob?.68:.42,true)
 if(rebirth){
  mesh(obj,'gem',0x060311,0,0,0,.78,.78,1.46,true)
 }
 objects.push({obj,vx,vz,mob})
 }
 function remove(o){scene.remove(o.obj);objects.splice(objects.indexOf(o),1)}
 function shoot(){
 if(cd>0||closed||frozen)return
 const close=mode===modes.length-1,range=close?7:40
 let aim=boss,dist=player.position.distanceTo(boss.position)
 for(let o of objects.slice())if(o.mob&&o.obj.position.distanceTo(player.position)<range){
 aim=o.obj;remove(o);kills++;break
 }
 cd=(close?.32:machine&&mode===0?.8:.42)/haste
 if(aim===boss&&dist>range){tips.textContent='Move closer or switch to ranged fire';return}
 let from=player.position.clone().add(new V(0,1.7,0)),to=aim.position.clone();if(aim===boss)to.y=3.6
 ray.position.copy(from).lerp(to,.5);ray.scale.set(.13,.13,from.distanceTo(to));ray.lookAt(to);flash=.115
 if(aim!==boss)return
 let hit=close?275:machine&&mode===0?190:100
 hit=Math.round(hit*(1+.1*ranks(0)))
 // Temple relics echo through the equipped story weapon.
 volley++
 if(grafts.length>=3&&volley%3===0)hit*=2
 if(grafts.length>=6&&volley%6===0)hp=Math.min(maxHP,hp+1)
 if(!endless&&grafts.length===9&&target-hit<=80)hit=Math.max(hit,target)
 damage+=hit;target-=hit
 if(!endless&&target<=0){
 phase++;if(phase===line.length){exit('clear');return}
 target=540+phase*55;hp=Math.min(maxHP,hp+1);objects.slice().forEach(remove);spawn=t+1.4;clearLock()
 }
 }
 function exit(reason){
 if(closed)return;closed=true
 window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',pause)
 box.close();box.remove();for(let a of [...geo.values(),...mats.values(),stars,dust.material])a.dispose()
 if(world)world.resume();else{renderer.dispose();renderer.forceContextLoss()}finish(reason,damage,kills)
 }
 function swap(){mode=(mode+1)%modes.length;weapon.scale.y=mode===modes.length-1?2.45:1.2}
 function pause(){keys={};frozen=true;q('.pause').textContent='Resume';tips.textContent=navigator.maxTouchPoints?'Hold Strike · Switch changes mode · Evade red fire':'WASD or arrows to move · Hold Space to strike · E switches mode · Evade red fire'}
 function toggle(){if(!frozen)return pause();frozen=false;tips.textContent='';q('.pause').textContent='Pause'}
 q('.pause').onclick=toggle;box.oncancel=e=>{e.preventDefault();if(!closed)pause()}
 seal.onclick=()=>{if(endless&&t>0)exit('sacrifice')}
 const mapping={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'}
 function down(e){let k=mapping[e.key]||e.key.toLowerCase();if(k===' ')e.preventDefault();keys[k]=true;if(!e.repeat&&k==='e')swap();if(!e.repeat&&k==='p')toggle()}
 function up(e){keys[mapping[e.key]||e.key.toLowerCase()]=false}
 window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',pause)
 box.querySelectorAll('.pad button,.arms button').forEach((b,i)=>{
 // A held strike can outlive this arena. Suppress its synthetic click on the next scene.
 b.addEventListener('touchstart',e=>e.preventDefault(),{passive:false})
 let k='wasd e'[i];b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);if(k==='e')swap();else keys[k]=true};b.onlostpointercapture=()=>keys[k]=false
 })
 if(world)toggle();else{pause();q('.pause').textContent='Begin'}
 function loop(now){
 if(closed)return
 const dt=Math.min(.06,(now-last)/1000);last=now
 let w=box.clientWidth,h=box.clientHeight
 if(cam.aspect!==w/h||w!==renderer.domElement.width||h!==renderer.domElement.height){renderer.setSize(w,h,true);cam.aspect=w/h;cam.updateProjectionMatrix()}
 if(!frozen){
 t+=dt;cd-=dt;inv-=dt;flash-=dt
 let move=new V((+!!keys.d)-(+!!keys.a),0,(+!!keys.s)-(+!!keys.w)).normalize()
 if(world)move.applyAxisAngle(new V(0,1,0),Math.atan2(player.position.x-boss.position.x,player.position.z-boss.position.z))
 player.position.addScaledVector(move,dt*10*haste);player.position.x=T.MathUtils.clamp(player.position.x,-16,16);player.position.z=T.MathUtils.clamp(player.position.z,-7,17)
 patrol(t,boss.position)
 player.lookAt(boss.position);body.rotation.y=Math.PI
 if(keys[' '])shoot();if(closed)return
 if(!warning.visible&&spawn-t<=.55)lock()
 if(t>=spawn){
 for(const lane of lanes)if(lane.visible){
  const a=lane.rotation.y
  add(muzzle.x,muzzle.z,Math.sin(a)*9,Math.cos(a)*9)
 }
 clearLock()
 if(endless&&objects.filter(o=>o.mob).length<3)add(boss.position.x+4,boss.position.z,0,0,true)
 spawn=t+Math.max(.56,1.85-t*.027)
 }
 for(let o of objects.slice()){
 let p=o.obj.position
 if(o.mob){let d=player.position.clone().sub(p);d.y=0;p.addScaledVector(d.normalize(),dt*4)}
 else{p.x+=o.vx*dt;p.z+=o.vz*dt}
 o.obj.rotation.y+=dt*4
 if(Math.hypot(p.x-player.position.x,p.z-player.position.z)<1.17){
 remove(o);if(inv<=0){inv=.85;hp--;if(!hp){exit(endless?'broken':'lost');return}}
 }else if(Math.abs(p.x)>24||Math.abs(p.z)>25)remove(o)
 }
 }
 if(rebirth){
  boss.rotation.y=Math.atan2(player.position.x-boss.position.x,player.position.z-boss.position.z)
  const charge=Math.max(0,1-(spawn-t)*1.6)
  sigil.rotation.z=t*1.8
  sigil.scale.setScalar(.78+charge*.55)
  jaws.forEach((jaw,i)=>{
   jaw.rotation.x=.24+.45*charge+.09*Math.sin(t*5+i)
   flames[i].scale.z=.47+charge*1.38+.16*Math.sin(t*9+i)
  })
 }
 ray.visible=flash>0;body.visible=inv<=0||Math.sin(t*25)>0
 crown.visible=dark&&part==='route';crown.children.forEach((r,i)=>r.visible=i<=phase)
 if(machine&&!endless){gears.scale.setScalar([.72,.96,1.24,1.05,.52][phase]);gears.rotation.y=t*(phase+1)*.24}
 if(endless){gears.scale.setScalar(1.25+Math.sin(t*.6)*.3);eye.scale.setScalar(1+Math.min(.7,t/45))}
 eye.rotation.z=t*.09;gears.rotation.z=t*.74;boss.position.y=.42*Math.sin(t*2)
 if(world){
  body.visible=false
  cam.position.copy(player.position);cam.position.y=1.85
  cam.lookAt(boss.position.x,2.55,boss.position.z)
 }else{
 cam.position.set(player.position.x*.82,8,player.position.z+12);cam.lookAt(player.position.x*.4,2.4,player.position.z-6)
 }
 hud.textContent=line[phase]+'  ·  '+(endless?'∞':Math.ceil(target))+'  /  '+path
 read.textContent='◆'.repeat(hp)+'   '+modes[mode]+'   '+(endless?clock(damage,kills):'')+(warning.visible?' · DODGE':'')
 seal.disabled=t===0;renderer.render(scene,cam);requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop)
}
