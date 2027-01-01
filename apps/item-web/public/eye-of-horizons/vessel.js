import * as T from './three.module.min.js'

export function vessel(path){
 const light=path==='Light',dark=path==='Dark'
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.03,180)
 const accent=light?0xffc859:dark?0xff214b:0x48ebff
 const trim=light?0xffffdc:dark?0xff984d:0xe4ffff
 const metal=light?0xcf823f:dark?0x430e26:0x62758a
 const ink=0x121022,tau=2*Math.PI
 scene.background=new T.Color(light?0x1b1126:dark?0x100314:0x030e21)
 scene.add(new T.HemisphereLight(0xfff9fa,0x392556,1.9))
 const key=new T.DirectionalLight(0xfff0db,2.2)
 key.position.set(3,6,4);scene.add(key)
 const rim=new T.PointLight(accent,22,10)
 rim.position.set(-2,0,2);scene.add(rim)
 const box=new T.BoxGeometry(),stone=new T.IcosahedronGeometry(1,1)
 const blade=new T.OctahedronGeometry(),ring=new T.TorusGeometry(1,.013,5,72)
 const solid=new T.MeshStandardMaterial({roughness:.46,metalness:.18,flatShading:true})
 const glow=new T.MeshBasicMaterial()
 const batches=new Map(),pose=new T.Object3D()
 function group(parent){
  const g=new T.Group();parent.add(g);return g
 }
 function put(parent,geo,c,x,y,z,w,h=w,d=w,rz=0,lit=false,rx=0){
  const mat=lit?glow:solid,id=parent.id+'-'+geo.id+'-'+mat.id
  if(!batches.has(id))batches.set(id,{parent,geo,mat,items:[]})
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,0,rz)
  pose.updateMatrix()
  batches.get(id).items.push([pose.matrix.clone(),new T.Color(c)])
 }
 const relic=group(scene),seal=group(relic),core=group(relic),orbit=group(relic)
 const wings=[]
 for(const r of [1.63,1.72,2.1])put(seal,ring,r===1.63?trim:accent,0,0,-.9,r,r,.7,0,true)
 for(let i=0;i<64;i++){
  const a=tau*i/64
  put(seal,blade,i%4?metal:accent,-1.93*Math.sin(a),1.93*Math.cos(a),-.9,.036,i%4?.08:.28,.04,a,true)
 }
 if(light){
  for(const s of [-1,1]){
   const wing=group(relic);wings.push(wing)
   for(let k=0;k<3;k++)for(let i=0;i<15-k*2;i++){
    const p=i/(14-k*2),a=s*(.97+1.65*p)
    const x=s*(.28+(1.24-.18*k)*(1-p)),y=.53+.78*(1-p)-p*.98
    const len=(1.65-.39*k)*(1-.44*p)
    const dx=Math.sin(a)*len*.84,dy=Math.cos(a)*len*.84
    put(wing,blade,k===2?0xffdf96:i%2?0xfff5dc:0xffe5ba,x+dx,y+dy,k*.15,.235,len,.138,-a)
    put(wing,blade,accent,x+dx,y+dy,k*.15+.135,.018,len*.84,.018,-a,true)
   }
  }
  put(core,ring,trim,0,1.4,.3,.72,.72,1,0,true,1.27)
  for(let i=0;i<4;i++)put(core,blade,accent,0,.28,.42,.12,1,.15,i*tau/8,true)
  put(core,stone,trim,0,.28,.62,.27,.27,.27,0,true)
 }else if(dark){
  // Layered facets follow the heart curve around a hot inner seam.
  for(let k=0;k<5;k++)for(let i=0;i<40;i++){
   const a=tau*i/40,r=1-k*.19
   const x=1.41*Math.sin(a)**3,y=.087*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))
   put(core,stone,[0x720728,0xa80c2a,0xe61239,0xbd1437,0x790c2e][k],r*x,r*y,.12*k,.24,.23,.28)
   if(k===0&&i%2===0){
    put(core,blade,ink,x*1.27,y*1.27,.15,.15,.68,.19,-Math.atan2(x,y))
    put(core,blade,accent,x,y,.38,.045,.11,.04,a,true)
   }
  }
  put(core,stone,ink,0,0,.82,.56)
  put(core,ring,accent,0,0,1,.56,.56,2,0,true)
  put(core,blade,accent,0,0,1.4,.14,.48,.08,0,true)
 }else{
  put(core,stone,ink,0,0,0,1.35)
  put(core,ring,accent,0,0,1.2,.76,.76,2,0,true)
  put(core,blade,trim,0,0,1.4,.42,.55,.35,0,true)
  for(let i=0;i<12;i++){
   const a=tau*i/12
   put(core,box,i%2?metal:0xb4c0cf,-1.2*Math.sin(a),1.2*Math.cos(a),.55,.56,.72,.92,a)
   put(core,box,accent,-1.2*Math.sin(a),1.2*Math.cos(a),1.03,.26,.07,.06,a,true)
  }
  for(let i=0;i<6;i++){
   const a=tau*i/6,x=-2.47*Math.sin(a),y=2.47*Math.cos(a)
   put(orbit,blade,metal,x,y,0,.42,.82,.34,a)
   put(orbit,box,ink,x,y,.4,.37,.36,1.2,a)
   put(orbit,ring,accent,x,y,1.02,.17,.17,3,a,true)
  }
 }
 const sparks=group(scene)
 for(let i=0;i<400;i++){
  const a=i*2.39996,r=3+(i*17%83)*.17
  put(sparks,blade,i%3?trim:accent,r*Math.sin(a),r*Math.cos(a),-i%16,.018,.036,.018,a,true)
 }
 const meshes=[]
 for(const {parent,geo,mat,items} of batches.values()){
  const mesh=new T.InstancedMesh(geo,mat,items.length)
  items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
  parent.add(mesh);meshes.push(mesh)
 }
 let time=0
 function step(dt,progress=0){
  time+=dt
  const p=progress*progress
  camera.position.z=Math.max(8,(light?6.9:dark?4.8:6.5)/camera.aspect)*(1-.94*p)
  camera.position.y=1.8*p
  relic.position.y=.11*Math.sin(time*2)
  seal.rotation.z=time*.14+p*.8
  orbit.rotation.z=-time*.57-p*1.25
  sparks.rotation.z=.018*time
  core.rotation.y=.18*Math.sin(time*1.4)
  if(dark)core.scale.setScalar(1+.089*Math.max(0,Math.cos(time*7))**4)
  wings.forEach((wing,i)=>{wing.rotation.y=(i?1:-1)*(.23*Math.sin(time*2)-p*.62)})
 }
 function dispose(){
  for(const resource of [...meshes,stone,box,blade,ring,solid,glow])resource.dispose()
 }
 step(0)
 return {scene,camera,step,dispose}
}
