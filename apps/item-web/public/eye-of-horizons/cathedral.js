import * as T from './three.module.min.js'

// Repeated stonework shares a draw call per geometry and finish.
export function build(scene) {
  scene.background = new T.Color(0x545376)
  scene.fog = new T.FogExp2(0x716a83, .034)
  scene.add(new T.HemisphereLight(0xffedd1, 0x675584, 1.8))
  const sun = new T.DirectionalLight(0xffd794, 2.7)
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
  place(box,basalt,0,-.36,0,16,.5,40)
  for (let i=0;i<160;i++) {
    const x=i%8, z=Math.floor(i/8)
    place(box,(x+z)%2 ? slate : 0x403d4c,x*2-7,-.1,z*2-19,1.97,.2,1.97)
  }
  place(box,0x512136,0,.012,0,3,.02,40)
  for (const side of [-1,1]) {
    for (const edge of [1.36,1.5]) place(box,brass,edge*side,.03,0,.035,.02,40)
    for (let z=-19;z<=19;z+=2) {
      const h=2+((z+21)*17+side*5)%9
      place(box,slate,side*8.4,h/2,z,1,h,2)
      place(spike,basalt,side*8.4,h+1,z,.65,2,.65)
      place(box,gold,side*8-.2*side,h*.5,z,.04,h*.6,.12,0,shine)
    }
    for (const z of [-12,-4,4,12]) {
      const x=4*side, broken=(z===4 && side===-1)||(z===-12 && side===1)
      const h=broken?2.5:8
      place(shaft,slate,x,h/2,z,.62,h,.62)
      for(const y of [.15,.53,h-.3,h]) {
        place(shaft,basalt,x,y,z,.75,.28,.75)
        place(shaft,brass,x,y+.15,z,.76,.04,.76)
      }
      if (!broken) {
        place(spike,slate,x,11,z,.9,6,.9)
        for(let i=0;i<10;i++) {
          const a=(i+.5)*.112
          const px=side*(4-7*(1-Math.cos(a)))
          place(box,slate,px,8+7*Math.sin(a),z,.75,.8,.9,side*a)
          place(box,brass,px-.38*side*Math.cos(a),8+6.62*Math.sin(a),z,.06,.77,.92,side*a)
        }
      }
      place(box,brass,x-side*.61,1.7,z,.23,.5,.22)
      place(spike,gold,x-side*.61,2.13,z,.14,.55,.14,0,shine)
    }
    for(let i=0;i<12;i++) {
      const h=4+(i*7)%13, x=side*(3+i*.76)
      place(box,basalt,x,h/2,-22-i%3,1.1,h,1.2)
      place(spike,slate,x,h+2,-22-i%3,.84,4,.84)
    }
  }
  for (let i=0;i<48;i++) {
    const a=i*Math.PI/24
    place(box,gold,-Math.sin(a)*2.74,2.5+Math.cos(a)*2.74,-18,.038,i%6?.28:1.42,.07,a,shine)
  }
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
  part(scene,new T.CircleGeometry(2.4,64),0x100b20,0,2.5,-18.1,1,1,1,false)
  for(const r of [1.94,2.32,2.47,2.94]) part(scene,new T.TorusGeometry(r,r===2.32?.073:.019,6,80),gold,0,2.5,-18,1,1,1,false)
  const lamp=new T.PointLight(0xffb850,35,10)
  lamp.position.set(0,1.8,-16.8)
  scene.add(lamp)
  const star=part(scene,spike,0xfffbe3,0,2.5,-17.9,.24,2,.24,false)
  part(scene,box,gold,0,2.1,-17.91,1.6,.025,.04,false)
  machine(scene,part,box)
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
    star.rotation.y=t*1.6
    lamp.intensity=36+6*Math.sin(t*2)
  }
}

// A single dedicated cabinet beside the nave. Artwork is drawn locally at boot.
export const cabinet={x:2.45,z:13.85}
function machine(scene,part,box){
  const body=new T.Group()
  scene.add(body)
  body.position.set(cabinet.x,0,cabinet.z)
  body.rotation.y=-.28
  const ink=0x110d20,gold=0xffc878,uv=0xb383ff
  const block=(color,x,y,z,w,h,d,lit=true)=>part(body,box,color,x,y,z,w,h,d,lit)
  const panel=(w,h,y,z,tilt,marquee)=>{
    const c=document.createElement('canvas')
    c.width=1024;c.height=marquee?210:640
    const g=c.getContext('2d'), mid=c.height/2
    g.fillStyle='#08051b';g.fillRect(0,0,1024,c.height)
    for(let i=0;i<340;i++){
      g.fillStyle=i%2?'#9383c8':'#ffd299'
      g.fillRect(i*733%1024,i*i*37%c.height,i%4,2)
    }
    for(const side of [-1,1]){
      g.save()
      g.translate(512+side*(marquee?406:220),mid)
      if(marquee)g.scale(.38,.38)
      const tone=side<0?'#ffcc75':'#c999ff'
      g.strokeStyle=tone
      g.shadowColor=side<0?'#ff7622':'#942bff'
      g.shadowBlur=36
      g.lineWidth=5
      for(const r of [121,146,186]){
        g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()
      }
      g.fillStyle=side<0?'#fffce1':'#030108'
      g.beginPath();g.arc(0,0,100,0,Math.PI*2);g.fill();g.stroke()
      if(side<0){
        for(let i=0;i<16;i++){
          g.rotate(Math.PI/8)
          g.beginPath();g.moveTo(-23,69);g.lineTo(0,i%4?165:237);g.lineTo(23,69);g.fill()
        }
      }else{
        g.rotate(-.25)
        for(const r of [22,35,53]){
          g.beginPath();g.ellipse(0,0,225,r,0,0,Math.PI*2);g.stroke()
        }
      }
      g.restore()
    }
    g.textAlign='center'
    g.fillStyle='#fff1cf'
    g.font=marquee?'bold 75px Georgia':'bold 40px monospace'
    if(marquee)g.fillText('AETIMM  ×  APY0C',512,132,648)
    else{
      g.fillText('C A T H E D R A L   /   A R C A D E',512,65)
      g.fillText('✦',512,560)
      g.fillStyle='#04000d48'
      for(let i=0;i<c.height;i+=6)g.fillRect(0,i,1024,2)
    }
    const map=new T.CanvasTexture(c)
    map.colorSpace=T.SRGBColorSpace
    const face=part(body,new T.PlaneGeometry(w,h),0xffffff,0,y,z,1,1,1,false)
    face.material.map=map
    face.rotation.x=tilt
  }
  block(ink,0,.51,0,1.08,1,.89)
  block(ink,0,1.55,-.19,1.08,1.12,.51)
  block(ink,0,2.09,0,1.14,.29,.96)
  block(ink,0,.98,.35,1.15,.15,.68).rotation.x=.13
  panel(1.04,.214,2.09,.484,0,true)
  panel(.99,.62,1.51,.173,-.27,false)
  const outline=new T.Shape()
  const points=[[-.47,0],[.45,0],[.45,.84],[.71,.9],[.71,1.07],[.28,1.22],[.19,1.8],[.49,1.97],[.49,2.25],[-.47,2.25]]
  points.forEach(([z,y],i)=>i?outline.lineTo(-z,y):outline.moveTo(-z,y))
  const sidewall=new T.ExtrudeGeometry(outline,{depth:.055,bevelEnabled:false}).rotateY(Math.PI/2)
  for(const s of [-1,1]){
    const tone=s<0?gold:uv
    part(body,sidewall,s<0?0x763537:0x38225a,.572*s-.028,0,0)
    for(let i=1;i<points.length;i++){
      const [z,y]=points[i-1],[a,b]=points[i]
      block(tone,s*.602,(b+y)/2,(z+a)/2,.015,Math.hypot(b-y,a-z),.014,false).rotation.x=Math.atan2(a-z,b-y)
    }
    block(tone,s*.28,.962,.7,.55,.017,.02,false)
    block(tone,s*.27,.075,.452,.52,.022,.02,false)
    const x=s*.27-.12
    block(0xaca2be,x,1.14,.46,.023,.19,.023)
    part(body,new T.SphereGeometry(.071,14,9),tone,x,1.23,.46)
    for(let i=0;i<3;i++)part(body,new T.CylinderGeometry(.045,.05,.036,12),i===1?0xff4665:tone,s*.27+i*.099,1.065,.48-i*.036,1,1,1,false)
    block(tone,s*.085,.62,.473,.088,.119,.019,false)
    block(ink,s*.085,.62,.488,.02,.083,.022)
  }
  block(0x34313c,0,.48,.454,.41,.54,.017)
  block(ink,0,.35,.466,.27,.124,.025)
}
