// The companion borrows focus only. Never redraw the stage or reload a checkpoint.
;(()=>{
 const panel=document.createElement('dialog')
 panel.id='echoPanel'
 panel.className='neural'
 panel.setAttribute('aria-label','Echo personal AI')
 const key=btn('Q · Echo',toggle)
 key.id='echoKey'
 key.setAttribute('aria-keyshortcuts','Q')
 let resume,host
 // Mirror the existing run clock, including stops, without introducing another timer.
 const clock=document.createElement('time')
 const watch=new MutationObserver(()=>{clock.textContent=timer.textContent})
 function guidance(readout){
  if(host?.matches('.flight')){
   if(readout.includes('Choose a memory'))return 'Read both memories before you commit.'
   if(readout.startsWith('Terminal'))return 'Take the center aisle to the terminal. The arcade cabinet is optional.'
   if(readout.startsWith('Service tunnel'))return 'Follow cyan into D.C. There are two barricades beyond the tunnel.'
   if(readout.includes('Flank'))return 'Stay along either curb until you clear both barricades.'
   if(readout.includes('F-49'))return 'Cut back to the center and approach Mara’s aircraft.'
   if(readout.includes('Follow cyan'))return 'Stay in the cyan trench. Return to cover before the lock counts down to save your armor.'
   if(readout.startsWith('Gold sails'))return 'Strafe to line up with a bay, then fly forward. Compare the sails before docking.'
  }
  if(host?.matches('.realm')){
   if(!host.querySelector('.yield').hidden)return 'Borrowed Time · 100 points buys one second, up to 30. Strike the core or drones, then sacrifice the shell to finish.'
   return 'Hold Strike or Space. When the firing lines appear, sidestep into a gap. Switch to melee within 7 m for heavier hits. Clearing a phase restores one heart up to your limit.'
  }
  if(host?.matches('.pilot')){
   if(s.id==='god')return 'Spare God to receive the Key of Heavens. Striking him costs a survivor.'
   if(s.id==='approach')return 'Hold Forward or W to reach the Forger with both relics.'
   if(s.id==='forge')return 'Tap Forge or press F to form '+(s.path==='Light'?'Celestial Inferno':'Divine Void Blade')+' and face Lucifer.'
   if(s.id==='inherit'||s.id==='core')return 'Tap the reward or press F to enter Borrowed Time. Your vessel can break. You will survive.'
   if(s.id===4)return 'Thrust along the violet thread. Adjust left or right to center the ship at the end.'
   if(s.id===5)return 'Select left or right before marking the crown.'
   if(s.id==='dragon'||s.id==='star')return 'Wait for OPEN. The Severer has only one shot.'
  }
 }
 function mount(){
  const target=[...document.querySelectorAll('dialog[open]:not(#echoPanel)')].at(-1)||document.querySelector('.pilot')
  if(host===target)return
  host=target
  key.remove()
  if(panel.open)leave()
  if(host&&!host.matches('.moon'))host.append(key)
 }
 new MutationObserver(mount).observe(document.body,{childList:true})
 mount()
 function leave(){
  watch.disconnect()
  panel.close()
  panel.remove()
  if(resume?.isConnected&&resume.textContent==='Resume'&&!document.hidden)resume.click()
  resume=null
 }
 function toggle(){
  if(panel.open)return leave()
  if(host?.matches('.moon')||host?.querySelector('nav button:last-child:disabled')||(!host&&loading))return
  const pause=host?.querySelector('.pause')
  resume=pause?.textContent==='Pause'?pause:null
  window.dispatchEvent(new Event('blur'))
  const back=btn('Return · Q',leave,'gold')
  back.id='echoReturn'
  const content=document.createElement('div')
  function line(value){
   const p=document.createElement('p')
   p.textContent=value
   content.append(p)
  }
  function show(name,render){
   const b=btn(name,()=>{
    content.replaceChildren()
    for(const item of panel.querySelectorAll('nav button'))item.setAttribute('aria-pressed',String(item===b))
    render()
    panel.scrollTop=0
   })
   return b
  }
  const nav=document.createElement('nav')
  const controls=show('Controls',()=>{
   const camera=host?.querySelector('[data-camera]')
   if(camera){
    line('WASD or arrows to move. Drag to look in first person. E interacts with the cabinet.')
    content.append(btn('Switch to '+camera.textContent.toLowerCase(),()=>{camera.click();leave()}))
   }else if(pause)line('WASD to dodge. Hold Space to strike. E switches weapon mode. P pauses.')
   else line(host?.querySelector('output,header')?.textContent||'Use the highlighted controls in your field of view.')
   line('Q opens and closes this link. Escape returns you to the field.')
  })
  const status=show('Mission',()=>{
   const hud=host?.querySelector('output,.top,header')
   const readout=hud?.textContent||stage.querySelector('h1')?.textContent||'Cathedral'
   line(readout.replace(/^ECHO · /,'').replace(/ · [0-9.]+ s$/,''))
   const hint=guidance(readout)
   if(hint)line(hint)
   line(s.team.join('  /  ')||'Choose your squad or start with the default team.')
   if(s.path||s.gear)line([s.path,s.gear].filter(Boolean).join(' · '))
   if(s.garden?.length)line(['Power','Speed','Vitality'].map((n,i)=>n+' +'+s.garden.filter(x=>x===i).length).join(' · '))
  })
  nav.append(status,controls,show('Records',()=>{
   for(const path of ['Light','Dark','Machine'])line(path+'  /  '+(board(path).map(seconds).join(' · ')||'No finishes yet'))
  }),show('Archive',()=>{
   const select=document.createElement('select'),image=new Image()
   select.setAttribute('aria-label','Archive plate')
   names.forEach((name,i)=>select.add(new Option((i+1)+' · '+name,i)))
   select.onchange=()=>{image.alt=names[select.value];image.src=pics[select.value]}
   select.onchange()
   content.append(select,image)
  }))
  panel.replaceChildren(back,nav,content)
  if(s.start&&!s.stop){
   const label=document.createElement('small')
   label.style.display='block'
   label.style.marginTop='10px'
   clock.textContent=timer.textContent
   clock.style.fontVariantNumeric='tabular-nums'
   label.append('Run clock active · ',clock)
   panel.insertBefore(label,nav)
   watch.observe(timer,{childList:true})
  }
  document.body.append(panel)
  status.click()
  panel.showModal()
 }
 panel.oncancel=e=>{e.preventDefault();leave()}
 let escaping=false
 function capture(e){
  if(escaping&&e.key==='Escape'){
   e.stopImmediatePropagation()
   e.preventDefault()
   if(e.type==='keyup')escaping=false
   return
  }
  const shortcut=e.code==='KeyQ'&&!e.ctrlKey&&!e.metaKey&&!e.altKey
  if(shortcut||panel.open&&e.key==='Escape'){
   e.preventDefault()
   e.stopImmediatePropagation()
   if(e.type==='keydown'&&!e.repeat){
    escaping=e.key==='Escape'
    toggle()
   }
  }else if(panel.open)e.stopImmediatePropagation()
 }
 addEventListener('keydown',capture,true)
 addEventListener('keyup',capture,true)
})()
