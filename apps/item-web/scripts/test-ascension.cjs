// Serve the game at EYE_URL and set CHROMIUM_PATH.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const read=()=>p.evaluate(()=>JSON.parse(localStorage.eyeRun4))
  const resume=async()=>{
   await p.getByRole('button',{name:'Resume ascension'}).tap()
   await p.locator('.pilot output').waitFor()
  }
  await p.goto(process.env.EYE_URL)
  for(const [path,gear] of Object.entries({Light:'Pride of Heaven',Dark:'Blade of the Rebellion',Machine:'Convergence Shell'})){
   const save={id:path==='Machine'?'core':'inherit',path,team:['Seraphine'],step:15,garden:[0,1],start:Date.now()-90000}
   await p.evaluate(s=>localStorage.eyeRun4=JSON.stringify(s),save)
   await p.reload()
   await p.waitForSelector('#horizon')
   await resume()
   await p.keyboard.press('Space')
   await p.keyboard.press('Escape')
   assert.deepEqual(await read(),save)
   await resume()
   await p.keyboard.press('f')
   await p.keyboard.press('f')
   await p.keyboard.press('Escape')
   const claimed=await read()
   assert.equal(claimed.gear,gear)
   assert.equal(claimed.step,save.step+1)
   assert.equal(claimed.id,'arena')
   assert.equal(claimed.start,save.start)
   assert.deepEqual(claimed.garden,save.garden)
   await p.reload()
   await p.waitForSelector('#horizon')
   assert.deepEqual(await read(),claimed)
   console.log(path,'single claim and reload passed')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
