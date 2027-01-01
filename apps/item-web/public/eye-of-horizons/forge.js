import * as T from './three.module.min.js'

export function forge(path){
 const king=path==='Light',gold=0xffba57,white=0xfff2c2,red=0xff3346
 const ink=0x090817,steel=0x393147,jade=0x49ffae,accent=king?0xa576ff:gold
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.06,100)
 scene.background=new T.Color(king?0x100922:0x14132d)
 scene.fog=new T.FogExp2(scene.background,.028)
 scene.add(new T.HemisphereLight(0xe2eaff,0xff7132,1.6))
 const lamp=new T.PointLight(gold,13,5)
 lamp.position.set(0,1.7,.3)
 scene.add(lamp)
 const box=new T.BoxGeometry(),gem=new T.OctahedronGeometry()
 const ball=new T.IcosahedronGeometry(1,2),cone=new T.ConeGeometry(1,1,10)
 const ring=new T.TorusGeometry(1,.027,4,56)
 const lit=new T.MeshBasicMaterial(),stone=new T.MeshLambertMaterial({flatShading:true})
 const state=new T.Object3D(),batches=new Map()
 function group(x,y,z){
  const p=new T.Group()
  p.position.set(x,y,z);scene.add(p)
  return p
 }
 function put(p,g,c,x,y,z,w,h=w,d=w,a=0,glow=false){
  const m=glow?lit:stone,key=p.id+'-'+g.id+'-'+m.id
  if(!batches.has(key))batches.set(key,{p,g,m,list:[]})
  state.position.set(x,y,z);state.scale.set(w,h,d);state.rotation.z=a
  state.updateMatrix()
  batches.get(key).list.push([state.matrix.clone(),new T.Color(c)])
 }
 function rim(p,c,x,y,z,r){put(p,ring,c,x,y,z,r,r,r,0,true)}
 const rain=group(0,0,0)
 let seed=147
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<23;i++){
  const z=17-i
  for(let j=-1;j<=1;j++)put(scene,box,(i+j)%2?steel:0x29223c,j*1.31,-.16,z,1.29,.32,.98)
  for(const s of [-1,1]){
   put(scene,box,gold,s*1.81,.01,z,.025,.015,.95,0,true)
   put(scene,box,jade,s*.32,.016,z,.03,.02,.48,s*.56,true)
   if(i%3===0){
    put(scene,box,steel,s*1.99,.46,z,.39,.95,.39)
    put(scene,gem,gold,s*1.99,1.15,z,.16,.32,.16,0,true)
   }
   const x=s*(3+rand()*7),y=rand()*12
   put(scene,box,steel,x,-3,z-6,1,y+5,1)
   put(scene,cone,ink,x,y/2+.7,z-6,.68,2.5)
   for(let j=0;j<17;j++){
    const dy=rand()*10-2
    put(rain,box,j%4?0x1aa575:jade,s*2.38,dy,z,.024,.11,.066,0,true)
    if(j%3===0)put(rain,box,jade,s*2.38,dy+.05,z,.024,.025,.18,0,true)
   }
  }
 }
 // The looming figure rises out of view as the pilot crosses the bridge.
 const lord=group(0,7,-6),halo=group(0,7,-7)
 for(let i=0;i<3;i++)rim(halo,accent,0,0,0,2.1+.43*i)
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12
  put(halo,gem,i%3?accent:white,3*Math.sin(a),3*Math.cos(a),0,.13,i%3?.38:1,.15,-a,true)
 }
 put(lord,ball,king?0x030108:white,0,0,0,1.56,1.75,1.56,0,true)
 rim(lord,king?accent:gold,0,0,.86,1.51)
 for(let i=-3;i<=3;i++)put(lord,cone,king?steel:gold,i*.42,1.76,1,.3,3-.47*Math.abs(i),.32,-i*.11)
 for(const s of [-1,1]){
  put(lord,gem,king?ink:white,s*1.8,-2.9,0,2.35,1.35,1.6,s*.22)
  put(lord,ball,king?steel:white,2.48*s,-2.6,2,.94,.49,.81)
  for(let i=0;i<5;i++){
   const x=s*(1.75+i*.37)
   put(lord,gem,king?steel:white,x,-2.74,2.65,.23,.69,.24,s*.25)
   if(king)put(lord,box,red,x,-4.92,2.76,.02,4,.02,0,true)
  }
 }
 function key(p,x,y,z,r){
  rim(p,gold,x,y,z,r)
  rim(p,white,x,y,z,r*.72)
  put(p,box,gold,x,y-r*2,z,r*.23,r*4,r*.21,0,true)
  for(let i=0;i<2;i++)put(p,box,gold,x+r*.35,y-r*(3+i*.65),z,r*.7,r*.28,r*.21,0,true)
 }
 const offer=group(0,4.85,-2.9)
 key(offer,0,0,0,.67)
 // Anvil, cowl, eye slits and hammer.
 put(scene,cone,ink,0,1.18,-.94,.78,2.75)
 put(scene,ball,steel,0,2.12,-.94,.46,.56,.49)
 put(scene,ball,ink,0,2.08,-.72,.36,.44,.36)
 rim(scene,gold,0,2.14,-1.4,.67)
 for(const s of [-1,1]){
  put(scene,gem,white,.12*s,2.13,-.37,.075,.023,.03,s*.19,true)
  put(scene,ball,steel,.51*s,1.61,-.75,.32,.31,.3)
  put(scene,box,gold,.4*s,.63,0,.045,1,.32)
 }
 put(scene,box,steel,0,.58,0,.75,1.14,.65)
 put(scene,box,ink,0,1.13,0,1.64,.28,.73)
 put(scene,box,gold,0,1.275,0,1.44,.035,.64,0,true)
 const hammer=group(-.68,1.42,-.31)
 put(hammer,box,gold,.28,0,0,.63,.08,.1)
 put(hammer,box,steel,.58,0,0,.25,.37,.32)
 const relic=group(.4,1.66,.35)
 if(king){
  rim(relic,red,0,0,0,.21)
  for(let i=-2;i<=2;i++)put(relic,cone,red,i*.1,.18,0,.05,.29,.05,-i*.26,true)
 }else key(relic,0,.17,0,.13)
 for(const {p,g,m,list} of batches.values()){
  const mesh=new T.InstancedMesh(g,m,list.length)
  list.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)})
  p.add(mesh)
 }
 let time=0
 function step(dt,progress,mercy){
  time+=dt
  offer.visible=!king&&!!mercy
  offer.position.y=4.85+.11*Math.sin(2*time)
  halo.rotation.z=time*.11
  rain.position.y=-time%1
  hammer.rotation.z=.74+.69*Math.sin(4*time)
  lamp.intensity=9+10*Math.pow(Math.max(0,-Math.sin(4*time)),6)
  relic.rotation.y=.6*Math.sin(2*time)
  const near=Math.max(2.35,1.52/camera.aspect)
  camera.position.set(0,1.68,near+(16-near)*(1-progress))
  camera.lookAt(0,1.78+2.73*(1-progress),0)
 }
 function dispose(){
  scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
  for(const r of [box,gem,ball,cone,ring,lit,stone])r.dispose()
 }
 return {scene,camera,step,dispose}
}
