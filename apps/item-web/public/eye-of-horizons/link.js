import * as T from './three.module.min.js'

// Own the flight canvas between encounters. Combat borrows it and returns it.
export function link(renderer){
 const canvas=renderer.domElement
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.1,160)
 const iris=new T.Group()
 scene.add(iris)
 scene.background=new T.Color(0x050914)
 const cold=new T.MeshBasicMaterial({color:0x92daff})
 const warm=new T.MeshBasicMaterial({color:0xffce83})
 const dark=new T.MeshBasicMaterial({color:0x020309})
 const rim=new T.TorusGeometry(4,.025,6,120)
 const blade=new T.OctahedronGeometry(1)
 const core=new T.Mesh(new T.SphereGeometry(3.85,48,32),dark)
 iris.add(core)
 for(let i=0;i<9;i++){
  const ring=new T.Mesh(rim,i%3?cold:warm)
  ring.scale.setScalar(1+i*.108)
  ring.rotation.x=i>4?1.37:0
  ring.rotation.z=i*.1
  iris.add(ring)
 }
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24
  const shard=new T.Mesh(blade,i%4?cold:warm)
  shard.position.set(5*Math.cos(a),5*Math.sin(a),0)
  shard.rotation.z=a
  shard.scale.set(i%4?.21:.74,.038,.1)
  iris.add(shard)
 }
 const stars=new T.BufferGeometry()
 stars.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:4200},(_,i)=>i%3===2?-5-i%91:65*Math.sin(i*145.1)),3))
 const dust=new T.Points(stars,new T.PointsMaterial({size:.13,color:0xb9ceff}))
 scene.add(dust)
 let frame,route,then=0
 function paint(now){
  frame=requestAnimationFrame(paint)
  if(document.hidden||now-then<33)return
  then=now
  const w=innerWidth,h=innerHeight
  if(canvas.clientWidth!==w||canvas.clientHeight!==h||camera.aspect!==w/h){
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(580000/(w*h))))
   renderer.setSize(w,h)
   camera.aspect=w/h
   camera.updateProjectionMatrix()
  }
  iris.position.set(w>760?5:0,w>760?1:7,-12)
  iris.scale.setScalar(w>760?1:.54)
  iris.rotation.z=.05*now/1000
  iris.rotation.y=.17*Math.sin(now/2800)
  dust.position.z=now/650%20
  renderer.render(scene,camera)
 }
 function resume(){
  document.body.prepend(canvas)
  canvas.id='horizon'
  camera.aspect=0
  then=-100
  paint(performance.now())
 }
 resume()
 return {
  borrow(){cancelAnimationFrame(frame);canvas.removeAttribute('id');renderer.setPixelRatio(1);return renderer},
  resume,
  set(state){
   if(route!==state.id){route=state.id;dust.rotation.z=state.step*.3}
   cold.color.set(state.path==='Dark'?0xff3659:state.path==='Light'?0xffedc4:state.path==='Machine'?0x46fff1:0xad8aff)
  },
  close(){
   cancelAnimationFrame(frame)
   for(const r of [cold,warm,dark,rim,blade,core.geometry,stars,dust.material])r.dispose()
   renderer.dispose()
   canvas.remove()
  }
 }
}

export function restore(){
 return link(new T.WebGLRenderer({antialias:false}))
}
