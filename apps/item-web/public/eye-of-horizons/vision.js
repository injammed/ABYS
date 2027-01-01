// A single retinal afterimage. The pilot HUD and the aim clock stay independent.
export function vision(canvas,dragon){
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const layer=document.createElement('canvas')
 layer.className='vision'
 layer.style.cssText='position:fixed;left:50%;top:50%;width:145vmax;height:145vmax;z-index:-1;pointer-events:none;transform:translate(-50%,-50%)'
 layer.setAttribute('aria-hidden','true')
 layer.width=layer.height=1024
 const ctx=layer.getContext('2d')
 const agent=dragon?'APY0C':'AETIMM'
 const palette=dragon?['#783dfd','#ff63b3','#61efff']:['#ff6733','#4edfe3','#ffe895']
 const turn=2*Math.PI,sign=dragon?-1:1
 let time=0,done=false
 const original=canvas.style.transform,filter=canvas.style.filter
 function dispose(){
  if(done)return
  done=true
  layer.remove()
  canvas.style.transform=original
  canvas.style.filter=filter
 }
 if(!ctx||motion.matches)dispose()
 else{
  // Paint once, then move the whole pattern as a single composited layer.
  ctx.translate(512,512)
  const glow=ctx.createRadialGradient(0,0,0,0,0,480)
  glow.addColorStop(0,dragon?'#030114ed':'#ffe096ce')
  glow.addColorStop(.28,dragon?'#8422f386':'#ff76135e')
  glow.addColorStop(1,'#09001bab')
  ctx.fillStyle=glow
  ctx.fillRect(-512,-512,1024,1024)
  for(let ring=0;ring<4;ring++){
   const count=12+ring*6
   const radius=64+ring*99
   ctx.save()
   ctx.rotate(ring*.35)
   for(let j=0;j<count;j++){
    ctx.rotate(turn/count)
    ctx.save()
    ctx.translate(radius,0)
    ctx.scale(1,sign)
    const path=new Path2D()
    path.moveTo(-13,0)
    if(dragon)path.bezierCurveTo(7,-22,25,45,82,32)
    else path.bezierCurveTo(22,24,40,-26,j%2?73:110,0)
    for(let i=0;i<=72;i++){
     const a=i*.153,r=18*(1-i/74)
     path.lineTo(64+r*Math.cos(a),r*Math.sin(a)+(dragon?32:0))
    }
    for(let k=0;k<5;k++){
     ctx.lineWidth=11-2.5*k
     ctx.strokeStyle=k===0||k===4?'#100523':palette[k-1]
     ctx.stroke(path)
    }
    ctx.restore()
   }
   ctx.restore()
  }
  for(let i=0;i<6;i++){
   ctx.beginPath()
   ctx.ellipse(0,0,44+4*i,dragon?16+4*i:44+4*i,dragon?-.4:0,0,turn)
   ctx.strokeStyle=palette[i%3]
   ctx.lineWidth=2
   ctx.stroke()
  }
  canvas.after(layer)
 }
 function step(dt,open){
  if(done)return
  time+=dt
  if(open||motion.matches||time>=1.95)return dispose()
  const p=Math.max(0,(time-.35)/1.6)
  const strength=Math.min(1,p*7)*(1-p)**1.4
  if(p>0)layer.dataset.agent=agent
  layer.style.opacity=String(.19*Math.min(1,time/.35)*(1-p)+strength)
  layer.style.transform='translate(-50%,-50%) rotate('+sign*p*.52+'rad) scale('+(dragon?1.17-.3*p:.87+.3*p)+')'
  if(p>0){
   canvas.style.transform='scale('+(1+.19*strength)+') rotate('+sign*.095*strength+'rad) skewX('+sign*.064*strength+'rad)'
   canvas.style.filter='saturate('+(1+3*strength)+') hue-rotate('+sign*94*strength+'deg) brightness('+(1+(dragon?-.38:.52)*strength)+')'
  }
 }
 return {step,dispose,get active(){return !done}}
}
