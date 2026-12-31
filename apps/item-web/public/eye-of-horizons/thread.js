import * as T from './three.module.min.js'

// The thread weaves under the pilot and converges on the only solid pupil.
export function thread(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(72,1,.06,200)
 scene.background=new T.Color(0x040413)
 scene.fog=new T.FogExp2(0x190e32,.018)
 const violet=0xad6aff,gold=0xffcd86,ice=0xe1deff
 const resources=new Set()
 const own=o=>{resources.add(o);return o}
 const starField=own(new T.BufferGeometry())
 const positions=[]
 for(let i=0;i<2300;i++){
  const r=15+60*Math.sin(i*1.24)**2
  positions.push(r*Math.cos(i*73),r*Math.sin(i*73),25-i%128)
 }
 starField.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 scene.add(new T.Points(starField,own(new T.PointsMaterial({size:.117,color:ice,fog:false}))))
 const ring=own(new T.TorusGeometry(1,.008,5,100))
 const plate=own(new T.BoxGeometry())
 const mats=new Map()
 function material(color){
  if(!mats.has(color))mats.set(color,own(new T.MeshBasicMaterial({color})))
  return mats.get(color)
 }
 function halo(parent,r,color,z){
  const mesh=new T.Mesh(ring,material(color))
  mesh.scale.setScalar(r)
  mesh.position.z=z
  parent.add(mesh)
  return mesh
 }
 const dummy=new T.Object3D()
 const rotors=[]
 for(let gate=0;gate<6;gate++){
  const hub=new T.Group()
  hub.position.z=-7-8*gate
  scene.add(hub)
  rotors.push(hub)
  halo(hub,4.4,violet,.2)
  halo(hub,5.3,ice,-.15)
  halo(hub,6.5,gold,0)
  const blades=own(new T.InstancedMesh(plate,material(0xffffff),144))
  hub.add(blades)
  for(let i=0;i<72;i++){
   const a=i*Math.PI/36
   for(let j=0;j<2;j++){
    const r=j?7:4.92
    dummy.position.set(r*Math.cos(a),r*Math.sin(a),j?-.3:0)
    dummy.rotation.z=a
    dummy.scale.set(j?(i%6?1.5:4):.8,j?.09:.34,j?.2:.24)
    dummy.updateMatrix()
    blades.setMatrixAt(2*i+j,dummy.matrix)
    blades.setColorAt(2*i+j,new T.Color(j?(i%6?0x473470:gold):(i%3?0x201d41:violet)))
   }
  }
 }
 const strands=new T.Group()
 strands.position.y=-1.16
 scene.add(strands)
 for(let i=0;i<4;i++){
  const points=[]
  for(let k=0;k<=280;k++){
   const a=i*2.094+k*.19,r=i===3?0:.18*(1-k/280)
   points.push(new T.Vector3(r*Math.cos(a),r*Math.sin(a),1-k*.2))
  }
  const curve=new T.CatmullRomCurve3(points)
  strands.add(new T.Mesh(own(new T.TubeGeometry(curve,280,i===3?.034:.015,5)),material(i===3?ice:violet)))
 }
 const eye=new T.Group()
 eye.position.z=-56
 scene.add(eye)
 eye.add(new T.Mesh(own(new T.SphereGeometry(1.59,44,24)),material(0x010108)))
 for(let i=0;i<12;i++){
  const orbit=halo(eye,1.7+i*.18,i%3?violet:gold,0)
  if(i>3)orbit.rotation.x=1.24+.022*i
 }
 let x=0,z=0,time=0
 function step(dt,side,forward){
  time+=dt
  x=T.MathUtils.clamp(x+side*dt*5,-3,3)
  z=T.MathUtils.clamp(z-forward*dt*10,-50,0)
  if(z< -49.99999)z=-50
  camera.position.set(x,.035*Math.sin(time*3),z)
  camera.rotation.z=-.023*side
  strands.rotation.z=time*1.6
  eye.rotation.z=.28*Math.sin(time)
  rotors.forEach((hub,i)=>hub.rotation.z=(i%2?1:-1)*time*(.15+i*.03))
  return {steer:x>0?'left':'right',distance:Math.ceil(50+z),done:z===-50&&Math.abs(x)<=.9}
 }
 function dispose(){for(const resource of resources)resource.dispose();resources.clear()}
 return {scene,camera,step,dispose}
}
