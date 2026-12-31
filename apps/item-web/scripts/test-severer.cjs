// Serve public/eye-of-horizons and set EYE_URL and CHROMIUM_PATH.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
async function run(browser,mobile){
 const viewport=mobile?{width:390,height:844}:{width:960,height:540}
 const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.eyeRun4))
 const button=name=>page.getByRole('button',{name})
 const press=name=>mobile?button(name).tap():button(name).click()
 const cue=text=>page.waitForFunction(t=>document.querySelector('.pilot output')?.textContent.includes(t),text)
 const capture=async label=>{
  if(process.env.SEVERER_SCREEN)await page.screenshot({path:process.env.SEVERER_SCREEN+label+mobile+'.png'})
 }
 await page.goto(process.env.EYE_URL)
 for(const light of [true,false])for(const hit of [true,false]){
  const old={id:'oath',step:7,team:['Aldric','Parallax'],start:Date.now()-90000,note:''}
  await page.evaluate(save=>{localStorage.eyeRun4=JSON.stringify(save)},old)
  await page.reload()
  const canvas=await page.waitForSelector('#horizon')
  if(light&&hit)await capture('before')

  await press(/Take oath/i)
  await page.locator(".pilot output").waitFor()
  if(light&&hit)await capture('oath')
  if(mobile)await page.locator(".pilot").getByRole("button",{name:light?/Stand with AETIMM/i:/Join APY0C/i}).tap()
  else{await page.keyboard.press(light?'a':'d');await page.keyboard.press('Space')}
  await button(/Fire Severer/i).waitFor()
  assert.equal((await read()).id,light?'dragon':'star')
  assert.ok(await canvas.evaluate(el=>el===document.querySelector('#horizon')))
  const elapsed=await page.evaluate(()=>new Promise(resolve=>{
   const t=performance.now()
   let n=0
   requestAnimationFrame(function count(){
    if(++n===10)resolve(performance.now()-t)
    else requestAnimationFrame(count)
   })
  }))
  if(hit)await capture(light?'dragon':'star')
  // Observe a full transition so the test fires early in a fresh window.
  const box=await button(/Fire Severer/i).boundingBox()
  await cue(hit?'SHIELDED':'OPEN')
  await cue(hit?'OPEN':'SHIELDED')
  if(mobile)await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
  else await page.keyboard.press('Space')
  await button(/Fire Severer/i).waitFor({state:'hidden'})
  const next=await read()
  assert.equal(next.id,hit?(light?'rebirth':'angels'):'singhul')
  assert.equal(next.path,hit?(light?'Light':'Dark'):'Machine')
  assert.equal(next.start,old.start)
  assert.equal(next.step,old.step+2)
  assert.deepEqual(next.team,old.team)
  assert.ok(await canvas.evaluate(el=>el===document.querySelector('#horizon')))
  await page.reload()
  await page.waitForSelector('#horizon')
  assert.deepEqual(await read(),next)
  assert.equal(await button(/Fire Severer|lit leg jets|Break the crown/i).count(),0)
  console.log(mobile?'Touch':'Desktop',light?'Light':'Dark',next.id,Math.round(elapsed),'ms / 10 callbacks')
 }
 assert.deepEqual(errors,[])
 await page.close()
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{for(const mobile of [true,false])await run(browser,mobile)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
