import * as T from './three.module.min.js'

// Both agents wear the same diadem. The particles reveal which way light travels.
export function crowns(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.05,240)
 scene.background=new T.Color(0x050419)
 const gold=0xffc55d,pearl=0xfff7cb,uv=0xc385ff
 const ring=new T.TorusGeometry(1,.011,6,96)
 const gem=new T.OctahedronGeometry(1)
 const orb=new T.SphereGeometry(1,40,28)
 const metal=new T.MeshStandardMaterial({color:gold,metalness:.42,roughness:.32})
 scene.add(new T.HemisphereLight(0xffefcd,0x532466,1.9))
 const sun=new T.DirectionalLight(0xfff1bd,3.2)
 sun.position.set(-3,5,4)
 scene.add(sun)
 function shape(parent,geo,color,r){
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({color}))
  m.scale.setScalar(r)
  parent.add(m)
  return m
 }
 const points=(parent,array,size,color)=>{
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(array,3))
  const cloud=new T.Points(geo,new T.PointsMaterial({size,color}))
  parent.add(cloud)
  return geo.attributes.position
 }
 const stars=[]
 for(let i=0;i<3200;i++)stars.push(Math.sin(i*73)*53,Math.sin(i*132.8)*53,-7-i%65)
 points(scene,stars,.06,0xb7b7f5)
 const heads=[]
 for(const side of [-1,1]){
  const head=new T.Group()
  scene.add(head)
  head.position.x=side*2.45
  const dark=side>0
  const crown=new T.Group()
  head.add(crown)
  crown.position.y=1.02
  crown.rotation.x=.18
  for(let i=0;i<3;i++){
   const band=shape(crown,ring,i===1?pearl:gold,.85+i*.04)
   band.position.y=i*.085
   band.rotation.x=Math.PI/2
  }
  const spires=new T.InstancedMesh(gem,metal,16)
  const dummy=new T.Object3D()
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,h=i%2?.26:.49
   dummy.position.set(.96*Math.sin(a),h*.64,.96*Math.cos(a))
   dummy.rotation.set(.27*Math.cos(a),0,-.27*Math.sin(a))
   dummy.scale.set(.15,h,.15)
   dummy.updateMatrix()
   spires.setMatrixAt(i,dummy.matrix)
  }
  crown.add(spires)
  const core=shape(head,orb,dark?0x000001:pearl,.73)
  for(let i=0;i<3;i++){
   shape(head,ring,i===0?pearl:dark?uv:gold,.76+i*.068)
   const orbit=shape(head,ring,i%2?gold:dark?uv:pearl,1.27+i*.18)
   orbit.rotation.set(1.33+i*.08,.15*side,0,'YXZ')
  }
  if(!dark){
   for(let i=0;i<8;i++){
    const ray=shape(head,gem,i%2?gold:pearl,1)
    ray.scale.set(.085,i%2?1.05:1.49,.05)
    ray.rotation.z=Math.PI*i/8
   }
  }
  heads.push({side,head,crown,core,flow:points(head,new Float32Array(240*3),.035,dark?uv:gold)})
 }
 const target=shape(scene,new T.TorusGeometry(1,.018,6,96,1.2),0x59faff,1.79)
 for(let i=1;i<4;i++){
  const arc=new T.Mesh(target.geometry,target.material)
  arc.rotation.z=i*Math.PI/2
  target.add(arc)
 }
 let t=0
 function step(dt,side){
  t+=dt
  camera.position.z=Math.max(7.1,9.35/camera.aspect)
  for(const h of heads){
   h.crown.rotation.y=t*.35*h.side
   h.head.position.y=.07*Math.sin(t*1.8+h.side)
   h.core.scale.setScalar(h.side>0?.73:.7+.037*Math.sin(5*t))
   for(let i=0;i<h.flow.count;i++){
    const f=(i*.618+t*.47)%1
    const r=.8+1.18*(h.side>0?1-f:f)
    const a=i*19.81+f*f*h.side*1.8
    h.flow.setXYZ(i,r*Math.cos(a),r*Math.sin(a),.18*Math.sin(i))
   }
   h.flow.needsUpdate=true
  }
  target.visible=side!==0
  target.position.set(side*2.45,.07*Math.sin(t*1.8+side),.26)
  target.rotation.z=t*.45
 }
 function dispose(){
  const resources=new Set()
  scene.traverse(o=>{
   if(o.isInstancedMesh)o.dispose()
   if(o.geometry)resources.add(o.geometry)
   if(o.material)resources.add(o.material)
  })
  for(const r of resources)r.dispose()
 }
 step(0,0)
 return {scene,camera,step,dispose}
}
