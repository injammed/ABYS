const {chromium}=require('playwright'), assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
try{for(let light of [true,false]){
const mobile=!light
const viewport=mobile?{width:390,height:844}:{width:960,height:540}
const p=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile})
const touch=await p.context().newCDPSession(p)
const pilot=name=>p.locator('.pilot').getByRole('button',{name})
const use=b=>mobile?b.tap():b.click()
const capture=async name=>{
 if(process.env.DIVINE_SCREEN)await p.screenshot({path:process.env.DIVINE_SCREEN+name+mobile+'.png'})
}
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.goto(process.env.EYE_URL)
await p.evaluate(()=>{localStorage.eyeRun4=JSON.stringify({id:'oath',step:7,start:Date.now(),team:['Seraphine','Aldric','Parallax']})})
await p.reload()
const c=await p.waitForSelector('#horizon')
const press=name=>p.getByRole('button',{name}).click()
const state=()=>p.evaluate(()=>JSON.parse(localStorage.eyeRun4))
async function fight(trial=false){
 if(!trial)await press(/Enter 3D arena/)
 await p.locator('.realm .top').filter({hasText:trial?/Lucifer/:/Light|Dark/}).waitFor()
 assert.ok(await c.evaluate(e=>e===document.querySelector('.realm canvas')))
 await p.keyboard.down('Space')
 await p.waitForSelector('#horizon',{timeout:180000})
 await p.keyboard.up('Space')
 assert.ok(await c.evaluate(e=>e===document.querySelector('#horizon')))
 console.log('After combat',(await state()).id)
}
if(light){await press(/Stand with AETIMM/);await press(/Wait for the tail/);await press(/Sever the palm/)}
else{await press(/Join APY0C/);await press(/Break the crown/)}
const initial=await state()
await fight()
await p.locator('.pilot').waitFor()
if(!light){
 assert.equal((await state()).id,'god')
 await capture('mercy')
 await use(pilot(/Spare him/))
}
const forward=pilot(/Forward/)
await forward.waitFor()
assert.equal((await state()).id,'approach')
assert.ok(await c.evaluate(e=>e===document.querySelector('#horizon')))
await capture('approach')
const forge=pilot(light?/Forge Celestial/:/Forge Divine/)
const start=Date.now()
if(mobile){
 const b=await forward.boundingBox()
 assert.ok(b.x>=0&&b.x+b.width<=viewport.width&&b.y+b.height<=viewport.height)
 await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]})
}else await p.keyboard.down('w')
try{await forge.waitFor()}finally{
 if(mobile)await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 else await p.keyboard.up('w')
}
console.log(mobile?'Touch':'Desktop',Date.now()-start,'ms to forge')
const saved=await state()
assert.equal(saved.id,'forge')
assert.equal(saved.start,initial.start)
assert.deepEqual(saved.team,initial.team)
assert.ok(await c.evaluate(e=>e===document.querySelector('#horizon')))
await capture('forge')
await use(forge)
await fight(true)
await press(light?/Wear the wings/:/Consume the heart/)
await press(/Enter 3D arena/)
await press(/Sacrifice shell/)
const end=await state()
assert.equal(end.id,'win')
assert.deepEqual(errors,[])
assert.equal(end.path,light?'Light':'Dark')
assert.equal(end.gear,light?'Pride of Heaven':'Blade of the Rebellion')
console.log(end.path,end.gear,end.result.rank)
await p.close()
}}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
