import * as T from './three.module.min.js'

// The four jets go dark as the tail opens. The crown uses the same shot clock.
export function severer(chapter){
 const dragon=chapter==='dragon',tau=2*Math.PI
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.04,240)
 scene.background=new T.Color(dragon?0x10081c:0x070f24)
 scene.add(camera,new T.HemisphereLight(0xfff3dc,0x735181,1.9))
 const sun=new T.DirectionalLight(0xffebd1,3)
 sun.position.set(-4,5,6)
 scene.add(sun)
 const steel=color=>new T.MeshStandardMaterial({color,metalness:.42,roughness:.32})
 const light=color=>new T.MeshBasicMaterial({color})
 const armor=steel(dragon?0x445172:0xffb742),trim=steel(dragon?0xb5bed9:0xffedab)
 const black=steel(0x101528),ember=light(dragon?0xff6136:0xffd164),cyan=light(0x47ffff)
 const box=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),ring=new T.TorusGeometry(1,.034,6,64)
 const barrel=new T.CylinderGeometry(1,1,1,12).rotateX(Math.PI/2)
 function put(parent,geo,mat,x,y,z,w,h=w,d=w){
  const m=new T.Mesh(geo,mat)
  parent.add(m)
  m.position.set(x,y,z)
  m.scale.set(w,h,d)
  return m
 }
 function pivot(parent,angle){
  const p=new T.Group()
  parent.add(p)
  p.rotation.z=angle
  return p
 }
 const sky=new T.BufferGeometry()
 sky.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:7200},(_,i)=>i%3===2?-12-i%60:75*Math.sin(i*87.23)),3))
 scene.add(new T.Points(sky,new T.PointsMaterial({size:.082,color:0xb0c9ff})))
 const hull=pivot(scene,0),iris=pivot(scene,0),jets=[]
 put(hull,barrel,black,0,0,-.8,1.84,1.84,1.6)
 put(hull,ring,trim,0,0,.04,1.72)
 if(dragon){
  // Articulated tail segments recede toward the distant warship.
  for(let i=1;i<=9;i++){
   const x=3*Math.sin(i*.56),y=i*.48,z=-i*1.8
   put(hull,barrel,i%2?armor:black,x,y,z,1.65,1.65,2.4)
   put(hull,gem,trim,x,y+1.45,z,.34,1.24,.55)
  }
  for(const side of [-1,1])for(const lift of [-1,1]){
   const arm=pivot(hull,side*lift*.46)
   put(arm,box,armor,2.2*side,0,-1.3,3.1,.54,.9)
   put(arm,gem,trim,3.6*side,0,-1.5,1.75,.42,.7)
   put(arm,barrel,black,2.88*side,0,-.81,.56,.56,1.6)
   put(arm,ring,trim,2.88*side,0,.02,.52)
   jets.push(put(arm,gem,ember,2.88*side,0,.19,.45,.45,.95))
  }
 }else{
  for(let i=0;i<16;i++){
   const ray=pivot(hull,i*tau/16)
   put(ray,gem,i%2?trim:ember,0,2.1,-.6,.23,i%2?1:1.72,.24)
  }
  for(let i=0;i<3;i++)put(hull,ring,trim,0,0,-1,3.1+i*.35).rotation.x=.34*i
  for(let i=-3;i<=3;i++){
   const tip=pivot(hull,i*.3)
   put(tip,gem,armor,0,2.12,0,.32,1.6-Math.abs(i)*.19,.33)
   put(tip,gem,ember,0,3.68-Math.abs(i)*.19,0,.1)
  }
 }
 const leaf=new T.RingGeometry(.001,1.37,6,1,-tau/16,tau/8)
 const blades=[]
 for(let i=0;i<8;i++){
  const axis=pivot(iris,i*tau/8)
  const blade=put(axis,leaf,i%2?armor:trim,0,0,.28,1)
  put(blade,box,black,.84,0,.01,.98,.14,.04)
  put(blade,box,ember,.84,0,.05,.74,.04,.04)
  blades.push(blade)
 }
 const core=put(scene,new T.IcosahedronGeometry(.78,2),cyan,0,0,.14)
 const lock=put(scene,ring,cyan,0,0,.96,1.08)
 const gun=pivot(camera,-.14)
 gun.rotation.x=.16
 gun.rotation.y=.17
 put(gun,barrel,black,0,0,0,.14,.14,.78)
 for(let i=0;i<6;i++)put(gun,ring,i===4?ember:trim,0,0,.32-i*.13,.143)
 put(gun,box,armor,0,.127,0,.14,.06,.64)
 put(gun,box,ember,0,.162,0,.026,.01,.52)
 put(gun,ring,trim,0,.22,-.16,.072)
 let time=0
 function step(dt){
  time+=dt
  const cycle=time%4,open=cycle>=2
  camera.position.z=Math.max(8.6,8.35/camera.aspect)
  gun.position.set(.23*Math.min(1,camera.aspect),-.43+.003*Math.sin(time*2),-1)
  const spread=T.MathUtils.smoothstep(cycle,1.62,2)
  blades.forEach(b=>b.position.x=spread*1.11)
  iris.rotation.z=time*.15+spread*.36
  if(dragon)hull.rotation.z=.08*Math.sin(time)
  jets.forEach(j=>{j.visible=!open;j.scale.z=1.1+.27*Math.sin(34*time)})
  core.visible=lock.visible=open
  lock.scale.setScalar(1+.05*Math.sin(9*time))
  return open
 }
 function dispose(){
  const resources=new Set()
  scene.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.material)resources.add(o.material)})
  resources.forEach(r=>r.dispose())
 }
 step(0)
 return {scene,camera,step,dispose}
}
