import * as T from './three.module.min.js'

// Repeated structures shares a draw call per geometry and finish.
export function build(scene, tunnel=false) {
  scene.background = new T.Color(0xff9975)
  scene.fog = new T.FogExp2(0xb87579, .023)
  scene.add(new T.HemisphereLight(0xa2caff, 0x564563, 1.8))
  const sun = new T.DirectionalLight(0xff9755, 2.7)
  sun.position.set(-9, 12, -8)
  scene.add(sun)
  const box = new T.BoxGeometry(), shaft = new T.CylinderGeometry(.92, 1, 1, 10)
  const spike = new T.ConeGeometry(1, 1, 6)
  const stone = new T.MeshStandardMaterial({roughness:.74})
  const shine = new T.MeshBasicMaterial({fog:false})
  const batches = new Map(), dummy = new T.Object3D()
  function place(geo, color, x,y,z, w,h,d, roll=0, mat=stone) {
    const key = geo.uuid + mat.uuid
    if (!batches.has(key)) batches.set(key, {geo, mat, items:[]})
    dummy.position.set(x,y,z)
    dummy.rotation.z = roll
    dummy.scale.set(w,h,d)
    dummy.updateMatrix()
    batches.get(key).items.push([dummy.matrix.clone(),new T.Color(color)])
  }
  const slate = 0x323045, basalt = 0x171824, brass = 0xb58347, gold = 0xffda88
  const cyan=0x69ffec, amber=0xff9630, steel=0x536070
  place(box,basalt,0,-.22,-3,20,.42,52)
  place(box,slate,0,5.8,12,17,.6,23)
  for(const side of [-1,1]){
    place(box,steel,8.35*side,2.75,12,.72,5.5,23)
    place(box,basalt,8.25*side,.48,-10,.7,.96,21)
    place(box,brass,.15*side,0,0,.08,.02,40)
    place(box,steel,6.8*side,0,0,.17,.02,40)
    for(let i=0;i<6;i++){
      const z=2+i*4
      place(box,basalt,7.9*side,2.5,z,.35,5,.6)
      place(box,basalt,4*side,5.25,z,8,.5,.6)
      place(box,cyan,4.3*side,4.98,z,2,.04,.28,0,shine)
      place(box,amber,7.7*side,1.5,z,.15,.13,3.9,0,shine)
    }
    for(let z=-18;z<=18;z+=3){
      for(const dir of [-1,1])place(box,cyan,4*side+.26*dir,.01,z,.12,.02,.8,0,shine)
      if(z<=0){
        const h=4+Math.abs((z*5+side*3)%14)
        place(box,basalt,12*side,h/2,z,5,h,2.99)
        place(box,steel,11*side,h,z,2,3,.8,side*.32)
        for(let y=2;y<h;y+=1.6)place(box,y<5?amber:steel,9.45*side,y,z,.14,.48,1.28)
        place(box,slate,9*side,.8,z,1.6,2,1.9,side*.34)
      }
    }
  }
  if(tunnel){
    // Tiled utility vault. Its open end shares the avenue floor at z=19.
    const pipe=new T.CylinderGeometry(1,1,1,10).rotateX(Math.PI/2)
    const chevron=new T.BoxGeometry(.72,.025,.12).rotateY(-.48)
    const run=23, mid=30.5
    place(box,basalt,0,-.22,mid,6,.42,run)
    place(box,basalt,0,4.84,mid,6,.32,run)
    place(box,steel,0,2.36,42,6,4.8,.4)
    place(box,slate,0,5.1,19.25,16,.8,.5)
    for(const side of [-1,1]){
      place(box,slate,side*5.4,2.35,19.25,5.2,4.7,.5)
      place(box,slate,side*2.92,2.35,mid,.24,4.7,run)
      place(box,basalt,side*2.5,.31,mid,.56,.62,run)
      place(box,cyan,side*2.21,.43,mid,.04,.055,run,0,shine)
      for(let i=0;i<3;i++)
        place(pipe,[brass,steel,basalt][i],side*2.55,1+i*.36,mid,.135,.135,run)
      for(let i=0;i<8;i++){
        const z=19.4+3*i
        place(box,steel,side*2.59,2.35,z,.39,4.7,.21)
        place(box,steel,side*2.02,3.94,z,.26,1.92,.21,side*.77)
        place(box,amber,side*2.37,2.42,z,.05,.56,.13,0,shine)
        place(box,basalt,side*1.4,4.45,z,2.8,.41,.42)
        place(box,cyan,side*.46,4.22,z,.9,.05,.16,0,shine)
        place(box,steel,side*1.5,.002,z,.08,.02,2.88)
        place(box,steel,side*.72,.002,z,1.4,.014,.055)
        place(chevron,cyan,side*.32,.025,z+1.46,1,1,1,side<0?Math.PI:0,shine)
      }
    }
  }
  for(const z of [8,-6]){
    place(box,steel,0,.6,z,6,1.2,1.2)
    place(box,basalt,0,.65,z+.61,6,.84,.05)
    for(let i=-5;i<=5;i++) place(box,amber,i*.51,.65,z+.65,.25,.81,.03,i<0?-.38:.38,shine)
    for(const side of [-1,1])place(box,0xff4722,side*2.7,1.28,z,.24,.16,.3,0,shine)
  }
  // Monument behind the evacuation pad
  place(shaft,0xeac9aa,-6,9,-36,1.05,18,1.05)
  place(spike,0xeac9aa,-6,19,-36,1,2,1)
  place(new T.CircleGeometry(4,48),0xffdfa5,7,10,-45,1,1,1,0,shine)
  // F-49 seen from the rear, lift turbines glowing
  const fuselage=new T.OctahedronGeometry(1)
  place(fuselage,steel,0,2.2,-22,2,1.6,6)
  place(fuselage,basalt,0,3.2,-23,1,1,2.5)
  const engine=new T.CylinderGeometry(1,.8,1,16).rotateX(Math.PI/2)
  for(const side of [-1,1]){
    const wing=new T.BoxGeometry(5,.26,2.6).rotateY(-side*.41)
    place(wing,steel,side*3.2,2.3,-21.6,1,1,1)
    place(box,slate,side*2.35,3.52,-20,.23,3.2,1.6,-side*.38)
    place(box,cyan,side*2.77,4.58,-20,.26,.17,1.65,-side*.38,shine)
    place(engine,basalt,side*1.88,2,-20,.99,.99,4)
    place(engine,cyan,side*1.88,2,-18,.73,.73,.13,0,shine)
    place(engine,steel,side*1.88,2,-17.92,.5,.5,.13)
    place(shaft,steel,side*1.88,.56,-19,.17,1.12,.17)
  }
  // Mara
  place(shaft,brass,-1.25,.91,-16.5,.32,.94,.21)
  place(fuselage,slate,-1.25,1.61,-16.5,.31,.35,.32)
  for(const s of [-1,1])place(box,basalt,-1.25+s*.14,.36,-16.5,.2,.72,.21)
  place(box,basalt,-1.25,1.04,-16.24,1.14,.15,.15,.34)
  for (const {geo,mat,items} of batches.values()) {
    const group=new T.InstancedMesh(geo,mat,items.length)
    items.forEach(([matrix,c],i)=>{group.setMatrixAt(i,matrix); group.setColorAt(i,c)})
    scene.add(group)
  }
  function part(parent,geo,color,x,y,z,w=1,h=1,d=1,lit=true) {
    const mesh=new T.Mesh(geo,lit?new T.MeshStandardMaterial({color}):new T.MeshBasicMaterial({color,fog:false}))
    mesh.position.set(x,y,z)
    mesh.scale.set(w,h,d)
    parent.add(mesh)
    return mesh
  }
  const ring=part(scene,new T.TorusGeometry(1.9,.06,5,48),cyan,0,.06,-18,1,1,1,false)
  ring.rotation.x=Math.PI/2
  const lamp=new T.PointLight(cyan,28,9)
  lamp.position.set(0,1.3,-16)
  scene.add(lamp)
  const pilot=new T.Group()
  scene.add(pilot)
  const legs=[]
  for(const side of [-1,1]) {
    legs.push(part(pilot,shaft,basalt,side*.14,.4,0,.11,.76,.12))
    part(pilot,shaft,slate,side*.34,1.07,0,.105,.63,.13).rotation.z=side*.2
    part(pilot,shaft,brass,side*.33,1.36,0,.18,.18,.21)
  }
  part(pilot,shaft,basalt,0,1,0,.31,.83,.23)
  part(pilot,shaft,0x662340,0,.97,.18,.37,.91,.14).rotation.x=-.22
  part(pilot,new T.DodecahedronGeometry(.24),slate,0,1.62,0,1,1.13,1)
  part(pilot,box,gold,0,1.03,.335,.045,.45,.04,false).rotation.x=-.22
  part(pilot,box,gold,0,1.12,.32,.21,.04,.04,false)
  part(pilot,shaft,brass,.51,1.15,0,.035,2.22,.035).rotation.z=-.13
  part(pilot,new T.TorusGeometry(.14,.022,6,24),gold,.65,2.25,0,1,1,1,false)
  return function update(x,z,t,moving,lock,flash,first) {
    pilot.visible=!first
    const stride=moving?Math.sin(t*11):0
    pilot.position.set(x,.035+Math.abs(stride)*.05,z)
    legs.forEach((leg,i)=>{leg.rotation.x=(i?1:-1)*stride*.58;leg.position.z=-.35*leg.rotation.x})
    ring.scale.setScalar(.9+.1*Math.sin(t*3))
    lamp.intensity=36+6*Math.sin(t*2)
  }
}
