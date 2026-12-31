import * as T from './three.module.min.js'

// The village's gold seed motif repeats below the temple as an opening eye.
export function buildGarden(scene,depth,portal=false){
 const tau=2*Math.PI, sin=Math.sin, cos=Math.cos
 let seed=1789+depth*19
 const random=()=> (seed=seed*16807%2147483647)/2147483647
 const gold=0xffcf78, ivory=0xffebc6, ink=0x100921, slate=0x394460
 const accent=[0x73ffda,0xb3fa62,0x70f5eb,0xf9bd54,0xfa5077,0xac8bff,0xff7834,0x7bdafa,0xff4287,0xff3329][depth]
 scene.background=new T.Color(depth?0x080415:0x182555)
 scene.fog=new T.FogExp2(depth?0x231633:0xa584ad,depth?.042:.021)
 scene.add(new T.HemisphereLight(depth?0xd3c5ff:0xfff2db,depth?0x733244:0x8ea6ae,1.65))
 const sun=new T.DirectionalLight(depth?accent:0xffddae,2.6)
 sun.position.set(-5,8,4)
 scene.add(sun)
 const box=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1,1)
 const spike=new T.ConeGeometry(1,1,7),ring=new T.TorusGeometry(1,.038,5,48)
 const lit=new T.MeshBasicMaterial(),stone=new T.MeshLambertMaterial({flatShading:true})
 const batches=new Map(),dummy=new T.Object3D()
 function put(parent,g,c,x,y,z,w,h=w,d=w,angle=0,glow=false,tilt=0){
  const m=glow?lit:stone,key=[parent.id,g.id,m.id].join('/')
  if(!batches.has(key))batches.set(key,{parent,g,m,list:[]})
  dummy.position.set(x,y,z)
  dummy.scale.set(w,h,d)
  dummy.rotation.set(tilt,0,angle)
  dummy.updateMatrix()
  batches.get(key).list.push([dummy.matrix.clone(),new T.Color(c)])
 }
 function group(parent,x,y,z){
  const o=new T.Group()
  parent.add(o);o.position.set(x,y,z)
  return o
 }
 function halo(p,c,x,y,z,r,flat=false){
  put(p,ring,c,x,y,z,r,r,r,0,true,flat?Math.PI/2:0)
 }
 const stage=group(scene,0,0,0)
 const motes=group(scene,0,0,0)
 for(let i=0;i<150;i++){
  put(motes,orb,i%4?gold:accent,random()*20-10,random()*10,random()*25-16,.013,.02,.013,0,true)
 }
 let animate=()=>{}
 if(!depth){
  put(stage,box,0x549877,0,-.16,0,45,.3,55)
  put(stage,orb,0x84b7dd,8,12,-32,8)
  halo(stage,ivory,8,12,-32,8.04)
  for(let i=0;i<25;i++){
   put(stage,orb,0x6674a1,i*2-24,-1,-21-random()*7,4,3+random()*5,5)
  }
  for(let j=0;j<23;j++){
   const z=12-j
   for(let k=-1;k<=1;k++)put(stage,box,(j+k)%2?0xc5ba9f:0xe0ceac,k*1.4,.012,z,1.37,.06,.97)
   for(const s of [-1,1]){
    put(stage,box,slate,s*2.18,.075,z,.16,.16,.99)
    for(let i=0;i<6;i++){
     const x=s*(2.35+random()*1.5),b=z+random()-.5,h=.18+random()*.36
     put(stage,orb,0x307257,x,h*.4,b,.18,h*.7,.16)
     put(stage,orb,[0xff7d97,ivory,gold,0xd28bfd][i%4],x,h,b,.096,.08,.096,0,true)
    }
   }
  }
  for(const s of [-1,1]){
   for(let i=0;i<4;i++){
    const x=s*(5.7+random()),z=8-i*5.5
    put(stage,box,ivory,x,1.2,z,3.5,2.4,3.6)
    put(stage,spike,i%2?0x497786:0xb8524d,x,3.5,z,3,2.4,3)
    put(stage,box,slate,x+.84,3.1,z-.66,.45,2.2,.45)
    for(const a of [-1,1]){
     put(stage,box,gold,x+a*.95,1.25,z+1.81,.75,.94,.05,0,true)
     put(stage,box,slate,x+a*.95,1.25,z+1.85,.065,.98,.05)
     put(stage,box,gold,x-1.76*s,1.3,z+a*.97,.06,.95,.78,0,true)
    }
    put(stage,box,slate,x,.86,z+1.81,.83,1.72,.07)
    put(stage,box,0x774b35,x-s*1.8,1.6,z-2.6,.26,3.2,.26)
    for(let j=0;j<12;j++)put(stage,orb,i%2?0xed9fbb:0x5fba86,x-s*1.8+sin(j),2.7+random()*1.7,z-2.6+cos(j),.94,.8,.96)
    put(stage,box,slate,s*2.36,.82,z,.09,1.64,.09)
    put(stage,orb,gold,s*2.36,1.65,z,.19,.32,.19,0,true)
    put(stage,spike,slate,s*2.36,2,z,.34,.24,.34)
   }
   for(let i=0;i<3;i++){
    const x=s*(1.65+i*.7)
    put(stage,box,ivory,x,2,-10,.52,4,1.4)
    put(stage,spike,gold,x,4.4,-10,.46,1.4,.46)
   }
  }
  put(stage,box,ink,0,2,-10.7,6.3,4,.5)
  put(stage,box,slate,0,4,-10,7,.36,1.75)
  put(stage,spike,0x28625e,0,5.3,-10,3.9,2.3,3.3)
  put(stage,orb,gold,0,6.5,-10,.21,.35,.21,0,true)
  for(let i=0;i<4;i++)halo(stage,i%2?accent:gold,0,1.8,-10+i*.1,1.32-i*.19)
  for(let i=0;i<9;i++)put(stage,box,gold,0,.07,-i-1,.11,.01,.45,0,true)
 }else{
  put(stage,box,0x19162c,0,-.15,0,28,.3,31)
  for(let i=0;i<8;i++){
   halo(stage,i%2?slate:accent,0,.025,0,1+i*1.5,true)
   for(const s of [-1,1]){
    const x=s*(5.4+random()),z=8-3*i
    put(stage,box,slate,x,4,z,1,9,1.3)
    put(stage,box,accent,x-.52*s,4,z,.06,7,.09,0,true)
    put(stage,spike,ink,x*.8,7,z,.72,5,.8,-s*.68)
   }
  }
  const sigil=group(scene,0,2.5,-5)
  for(let i=0;i<4;i++)halo(sigil,i%2?gold:accent,0,0,0,2+i*.63)
  for(let i=0;i<depth*3+3;i++){
   const a=tau*i/(depth*3+3)
   put(sigil,spike,accent,3.2*sin(a),3.2*cos(a),0,.14,1.7,.1,-a,true)
  }
  if(portal){
   const gate=group(scene,0,2,0)
   const teeth=group(gate,0,0,0)
   put(gate,orb,0x030106,0,0,0,1.84,1.84,.36,0,true)
   for(let i=0;i<8;i++)halo(gate,i===1?ivory:i%2?0x840521:accent,0,0,-.08*i,1.76+.07*i)
   for(let i=0;i<64;i++){
    const a=tau*i/64
    put(teeth,spike,i%4?0xff5320:gold,1.74*sin(a),1.74*cos(a),.23,.065,i%4?.24:.62,.09,Math.PI-a,true)
    put(teeth,spike,i%2?ink:0x802433,2.21*sin(a),2.21*cos(a),0,.16,.5+random()*1.4,.18,-a)
   }
   const iris=group(gate,0,0,.45)
   put(iris,orb,accent,0,0,0,.98,.41,.14,0,true)
   put(iris,orb,gold,0,0,.1,.38,.38,.11,0,true)
   put(iris,orb,ink,0,0,.19,.085,.38,.07,0,true)
   for(const s of [-1,1]){
    for(let i=0;i<13;i++){
     const t=i/12,r=.36*(1-t)+.05
     put(gate,orb,0x791323,s*(1.45+t+.36*sin(t*3.8)),1.06+1.6*t,.14,r,r+.09,r)
    }
   }
   animate=t=>{
    sigil.rotation.z=-.11*t
    teeth.rotation.z=.18*t
    iris.scale.y=1-.94*Math.pow(Math.max(0,cos(1.8*t)),30)
    iris.position.x=.23*sin(1.4*t)
    gate.scale.setScalar(1+.025*sin(4*t))
   }
  }else{
  const boss=group(scene,0,2,0)
  const flesh=[0,0x748646,0x276379,0x8f4831,0x8e2545,0x563d81,0x892818,0x28526f,0x802553,0x360916][depth]
  const shapes=[[0,0],[.86,.74],[.62,1.15],[1.33,.64],[.85,1.34],[1.24,1.1],[.72,1.62],[1.62,.75],[1.24,1.38],[1.6,1.5]]
  const [w,h]=shapes[depth]
  put(boss,orb,flesh,0,0,0,w,h,.84)
  function eye(x,y,r,z){
   put(boss,orb,ivory,x,y,z,r,r*.83,r*.36,0,true)
   put(boss,orb,accent,x,y,z+r*.22,r*.62,r*.72,r*.26,0,true)
   put(boss,orb,ink,x,y,z+r*.46,r*.14,r*.62,r*.1)
  }
  eye(0,.24,w*.38,.86)
  const jaws=group(boss,0,-h*.4,.88)
  put(jaws,orb,ink,0,0,0,w*.66,h*.36,.18)
  const limbs=[]
  for(const s of [-1,1]){
   for(let i=0;i<3+depth;i++){
    const a=i/(2+depth)*2-1
    put(jaws,spike,ivory,a*w*.52,s*h*.17,.17,.064,.18+random()*.21,.07,s>0?Math.PI:0)
   }
   for(let i=0;i<Math.ceil(depth/2);i++){
    const x=s*w*(.34+i*.18),y=h*(.96-i*.12)
    put(boss,spike,i%2?ink:ivory,x,y,0,.22,.7+depth*.093,.21,-s*(.24+i*.22))
    if(depth>2)eye(x,y-.29,.13,.7)
   }
   for(let i=0;i<1+Math.floor(depth/2);i++){
    const a=(i-(Math.floor(depth/2)*.5))*.74
    const limb=group(boss,s*w*.68,0,-.13)
    limbs.push({limb,s,a})
    const size=depth%2?.45:.36
    for(let j=0;j<4;j++){
     const x=s*size*(j+.45),y=-.062*j*j
     put(limb,orb,flesh,x,y,0,size*.77,.2-j*.021,.18,-s*j*.23)
     if(depth>=5)put(limb,spike,ivory,x,y+.2,0,.075,.38,.08,-s*.4)
    }
    put(limb,spike,ivory,s*size*4,-.93,0,.14,.88,.18,s*3.5)
    if(depth>=7)eye(s*size*3,-.41,.16,.18)
   }
  }
  animate=(t,hp,charge)=>{
   sigil.rotation.z=t*.095
   boss.position.y=1.87+.11*sin(2*t)
   boss.position.z=charge*charge*.8
   boss.rotation.z=.07*sin(t*2.3)
   boss.scale.setScalar(.9+.1*hp+.045*charge)
   jaws.scale.y=.63+.3*sin(t*6)+charge*.72
   for(const {limb,s,a} of limbs)limb.rotation.z=s*(a+.35*sin(t*3+a)+.6*charge)
  }
 }
 }
 for(const {parent,g,m,list} of batches.values()){
  const mesh=new T.InstancedMesh(g,m,list.length)
  list.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
  parent.add(mesh)
 }
 return (timeSeconds,hpFraction=1,attackCharge=0)=>{
  motes.position.y=.26*sin(timeSeconds*.8)
  motes.rotation.y=timeSeconds*.045
  animate(timeSeconds,hpFraction,attackCharge)
 }
}

export function buildPortal(scene){
 return buildGarden(scene,9,true)
}
