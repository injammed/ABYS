import * as T from './three.module.min.js'

// A shared cockpit for the campaign and the cabinet. The central beacon
// is louder, but only the port carrier occludes the solar collector.
export function fleet(scene){
 scene.background=new T.Color(0x05091a)
 scene.fog=new T.FogExp2(0x222147,.008)
 scene.add(new T.HemisphereLight(0xb0ceff,0x78465a,1.75))
 const sun=new T.DirectionalLight(0xffde9e,3.4)
 sun.position.set(4,9,6)
 scene.add(sun)
 const plate=new T.BoxGeometry(), hoop=new T.TorusGeometry(1,.038,6,40)
 const metal=new T.MeshStandardMaterial({roughness:.56,metalness:.18})
 const lit=new T.MeshBasicMaterial({fog:false})
 const batches=new Map(), dummy=new T.Object3D()
 function put(color,x,y,z,w,h,d,glow=false,angle=0,shape=plate){
  const mat=glow?lit:metal,key=shape.uuid+mat.uuid
  if(!batches.has(key))batches.set(key,{shape,mat,items:[]})
  dummy.position.set(x,y,z)
  dummy.scale.set(w,h,d)
  dummy.rotation.z=angle
  dummy.updateMatrix()
  batches.get(key).items.push([dummy.matrix.clone(),new T.Color(color)])
 }
 const navy=0x142039,grey=0x526581,ivory=0xc0c9cf,gold=0xffbe56,ice=0x65efff
 const stars=new T.BufferGeometry(),pos=[]
 for(let i=0;i<1150;i++)pos.push(105*Math.sin(i*97),57*Math.sin(i*31.51),-65+20*Math.sin(i*16))
 stars.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 scene.add(new T.Points(stars,new T.PointsMaterial({color:0xe3eaff,size:.15})))
 put(0x8974dc,16,11,-47,12,12,12,false,0,new T.SphereGeometry(1,32,20))
 for(let i=0;i<4;i++)put(i%2?0xaaa6ef:0x706ca8,16,11,-47,16+i,2+i*.16,1,true,.31,hoop)
 for(let i=0;i<24;i++){
  const x=(i%2?1:-1)*(17+(i*11)%37),y=(i*7)%27-10,z=-22-i
  put(grey,x,y,z,5,.64,6)
  put(gold,x,y,z+3,4,.09,.12,true)
  put(navy,x,y+.4,z,1,1,4)
 }
 for(const x of [-7,0,7]){
  // Twin engine nacelles, armoured spine and recessed hangar.
  put(navy,x,3,-13,4,3,15)
  put(grey,x,4.6,-14,3,.4,14)
  put(ivory,x,5.3,-11,1.6,1.4,2)
  put(ice,x,5.6,-9.97,1.5,.14,.08,true)
  put(0x050916,x,2.6,-5.35,3.3,2.06,.4,true)
  for(const side of [-1,1]){
   const wing=x+side*2.45
   put(grey,wing,2.65,-10,.97,2.7,11)
   put(ivory,wing,3.65,-5,.9,.48,1.6)
   put(gold,wing,2.17,-4.45,.66,.09,.06,true)
   put(ice,wing,2.78,-4.43,.35,.35,.35,true,0,hoop)
   put(grey,x+side*1.74,3,-5.2,.28,2.8,.92)
   put(ice,x+side*1.48,2.6,-5,.07,1.85,.1,true)
   put(navy,x+side*1.22,5.7,-10,.08,3.1,.08)
   put(gold,x+side*1.22,7.24,-10,.11,.11,.11,true)
   for(let j=0;j<6;j++){
    put(ivory,wing,4,-7-j*2,.81,.22,1.78)
    put(j%2?ice:gold,x+side*(.22+j*.23),4.13,-5.45,.13,.1,.2,true)
   }
  }
  put(grey,x,1.52,-4,3.6,.18,4)
  put(ice,x,1.65,-2,3.45,.06,.1,true)
  // Project the solid carrier's silhouette onto a segmented gold sail.
  for(let j=0;j<20;j++){
   const z=j*.85-2
   for(let k=-3;k<=3;k++){
    const dark=x===-7&&j<14&&Math.abs(k)<(j<6?3.5:j<11?2.5:1.5)
    put(dark?0x35243a:(j+k)%2?0xd78322:0xf9b842,x+k*.84,0,z,.81,.06,.81,true)
   }
  }
 }
 for(const {shape,mat,items} of batches.values()){
  const mesh=new T.InstancedMesh(shape,mat,items.length)
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  scene.add(mesh)
 }
 const beacon=new T.Mesh(hoop,new T.MeshBasicMaterial({color:0xff7044}))
 beacon.position.set(0,2.6,-5)
 scene.add(beacon)
 let x=0,z=27
 return (camera,dt,side,forward,time)=>{
  x=T.MathUtils.clamp(x+side*dt*9,-7,7)
  z=T.MathUtils.clamp(z-forward*dt*7,0,27)
  const lane=Math.round(x/7)
  const aligned=Math.abs(x-lane*7)<=1.5
  const label=aligned?['PORT','CENTER','STARBOARD'][lane+1]:'Align with a bay'
  beacon.scale.setScalar(.5+.2*Math.sin(time*4))
  const pull=Math.max(0,15/camera.aspect-30)
  camera.position.set(x,3.2+z*.13,z+pull*z/27)
  camera.lookAt(x,2.55,-5)
  camera.rotateZ(-side*.045)
  return {label,distance:Math.ceil(z),docked:aligned&&z===0,real:lane===-1}
 }
}
