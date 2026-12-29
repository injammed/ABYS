import * as T from './three.module.min.js'

export function center(z){ return 3*Math.sin((16-z)*Math.PI/17) }
const depth=(x,z)=>Math.min(1, Math.max(0,(Math.abs(x-center(z))-1.6)*1.5))
const height=(x,z)=>.68*depth(x,z)+.065*Math.sin(x*8)*Math.cos(z*3)

export function build(scene){
 scene.background=new T.Color(0x040919)
 scene.fog=new T.Fog(0x344260,28,93)
 scene.add(new T.HemisphereLight(0xbcdbff,0x685872,1.5))
 const sun=new T.DirectionalLight(0xffedda,3)
 sun.position.set(-12,7,-4)
 scene.add(sun)
 let seed=1249
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const grey=0x868da0,black=0x20253a,white=0xf0efda,cyan=0x52ffff,amber=0xff912c
 const rock=new T.IcosahedronGeometry(),box=new T.BoxGeometry()
 const steel=new T.MeshStandardMaterial({flatShading:true})
 const glow=new T.MeshBasicMaterial()
 function mesh(parent,g,c,x,y,z,w,h,d,lit=false){
  const m=new T.Mesh(g,lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,flatShading:true}))
  m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m)
  return m
 }
 const batches=new Map(),obj=new T.Object3D()
 function place(g,c,x,y,z,w,h,d,angle=0,lit=false){
  const mat=lit?glow:steel, key=g.id+'-'+mat.id
  if(!batches.has(key))batches.set(key,{g,mat,items:[]})
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,0,angle);obj.updateMatrix()
  batches.get(key).items.push([obj.matrix.clone(),new T.Color(c)])
 }
 const terrain=new T.PlaneGeometry(75,94,220,150)
 terrain.rotateX(-Math.PI/2);terrain.translate(0,0,-18)
 const points=terrain.attributes.position
 for(let i=0;i<points.count;i++){
  const x=points.getX(i),z=points.getZ(i)
  points.setY(i,height(x,z)+(rand()-.5)*.11+Math.max(0,Math.abs(x)-10,-z-26)*rand()*.23)
 }
 terrain.computeVertexNormals()
 scene.add(new T.Mesh(terrain,new T.MeshStandardMaterial({color:grey,flatShading:true})))
 for(let i=0;i<820;i++){
  const side=rand()<.5?-1:1,x=side*(8+rand()*24),z=24-rand()*74,r=rand()**4
  place(rock,grey,x,.64,z,r,r*(Math.abs(x)>17?8:1),r*1.5,rand())
 }
 for(const side of [-1,1]){
  for(let z=-19;z<=20;z++){
   place(box,cyan,center(z)+1.6*side,.15,z,.1,.14,.48,0,true)
  }
  for(const z of [-13,-2,11]){
   const x=side*6.55
   place(rock,black,x,.69,z,1.36,.16,1.4)
   for(let j=0;j<18;j++){
    const a=j*Math.PI/9
    place(rock,grey,x+1.34*Math.sin(a),.75,z+1.34*Math.cos(a),.45,.18+rand()*.34,.45)
   }
   place(box,black,side*10,1.15,z,3,1.6,4,side*.32)
   place(box,amber,side*10,1.9,z,3,.14,4.1,side*.32,true)
  }
  for(let z=-18;z<20;z+=3)place(box,amber,7.85*side,.86,z,.15,.38,.15,0,true)
  place(box,black,side*3,3,-19,1,6,2)
  place(box,cyan,side*3,3,-17.95,.16,5,.1,0,true)
 }
 const ring=mesh(scene,new T.TorusGeometry(2,.09,8,48),cyan,0,2,-18,1,1,1,true)
 place(box,white,0,6,-19,7,.45,2)
 const stars=[]
 for(let i=0;i<1100;i++)stars.push(rand()*160-80,rand()*58,-57-rand()*28)
 scene.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(stars,3)),new T.PointsMaterial({color:white,size:.12,fog:false})))
 const planet=new T.SphereGeometry(1,64,42),colors=[]
 const p=planet.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),v=Math.cos(10*x+4*y)+Math.sin(y*11-x*7)+rand()
  const c=new T.Color(Math.abs(y)>.85||Math.sin(34*y+v*2)>.78?white:v>1?0x59888c:0x2467b3)
  colors.push(c.r,c.g,c.b)
 }
 planet.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const earth=new T.Mesh(planet,new T.MeshStandardMaterial({vertexColors:true,fog:false}))
 earth.scale.setScalar(8);earth.position.set(-8,13,-48);scene.add(earth)
 const turret=new T.Group()
 turret.position.set(8,5,-11);scene.add(turret)
 place(box,black,8,2.6,-11,1,5,1)
 mesh(turret,box,grey,0,0,0,2,1.2,2)
 const eye=mesh(turret,box,amber,0,0,1.1,1,.42,.4,true)
 const beam=mesh(turret,box,0xff352c,0,0,0,.1,.1,1,true)
 for(const {g,mat,items} of batches.values()){
  const batch=new T.InstancedMesh(g,mat,items.length)
  items.forEach(([m,c],i)=>{batch.setMatrixAt(i,m);batch.setColorAt(i,c)})
  scene.add(batch)
 }
 const car=new T.Group();scene.add(car)
 mesh(car,box,white,0,.58,0,1.5,.55,2.25)
 mesh(car,box,black,0,1,-.28,1.26,.52,1.25)
 mesh(car,box,amber,0,1.29,-.28,1.38,.1,1.32)
 const panel=mesh(car,box,cyan,0,.65,1.14,1.17,.13,.05,true)
 const tire=new T.CylinderGeometry(.4,.4,.38,12).rotateZ(Math.PI/2)
 const wheels=[]
 for(const s of [-1,1])for(const z of [-.87,0,.87]){
  const wheel=mesh(car,tire,black,s*.86,.39,z,1,1,1)
  mesh(wheel,box,grey,s*.2,0,0,.04,.48,.09)
  wheels.push(wheel)
 }
 return (x,z,t,moving,warning,flash)=>{
  car.position.set(x,.68*depth(x,z)+.07,z)
  if(moving)wheels.forEach(w=>w.rotation.x=-t*17)
  ring.scale.setScalar(.96+.04*Math.sin(t*4))
  turret.lookAt(x,car.position.y+.9,z)
  beam.visible=!!(warning||flash)
  const length=turret.position.distanceTo(car.position)
  beam.position.z=length/2
  beam.scale.set(flash?.22:.035,flash?.22:.035,length)
  panel.material.color.set(warning||flash?0xff2727:cyan)
  eye.material.color.copy(panel.material.color)
 }
}
