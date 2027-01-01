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
 const action=(name,key)=>mobile?press(name):page.keyboard.press(key)
 const launch=async()=>{
  await press(/Scan crowns/i)
  await button(/^Mark$/i).waitFor()
 }
 await page.goto(process.env.EYE_URL)
 const old={id:5,step:6,team:['Aldric','Parallax'],start:Date.now()-90000,note:''}
 await page.evaluate(save=>{localStorage.eyeRun4=JSON.stringify(save)},old)
 await page.reload()
 const canvas=await page.waitForSelector('#horizon')
 const capture=async label=>{
  if(process.env.CROWN_SCREEN)await page.screenshot({path:process.env.CROWN_SCREEN+label+mobile+'.png'})
 }
 await capture('before')
 await launch()
 await action(/^Story route$/i,'Escape')
 await button(/Scan crowns/i).waitFor()
 assert.deepEqual(await read(),old)
 await launch()
 await action(/^Mark$/i,"Space")
 assert.deepEqual(await read(),old)
 await action(/^Left$/i,'a')
 await action(/^Mark$/i,'Space')
 await button(/Scan crowns/i).waitFor()
 const loss=await read()
 assert.equal(loss.id,5)
 assert.equal(loss.step,6)
 assert.equal(loss.start,old.start)
 assert.deepEqual(loss.team,['Parallax'])
 await launch()
 await action(/^Right$/i,'d')
 const elapsed=await page.evaluate(()=>new Promise(resolve=>{
  const start=performance.now()
  let frames=0
  requestAnimationFrame(function count(){
   if(++frames===10)resolve(performance.now()-start)
   else requestAnimationFrame(count)
  })
 }))
 console.log(mobile?'Touch':'Desktop',Math.round(elapsed),'ms for ten callbacks')
 await capture('after')
 await action(/^Mark$/i,'Space')
 await page.locator('.pilot').getByRole('button',{name:/Stand with AETIMM/i}).waitFor()
 assert.ok(await canvas.evaluate(el=>el===document.querySelector('#horizon')))
 const oath=await read()
 assert.equal(oath.id,'oath')
 assert.equal(oath.step,7)
 assert.deepEqual(oath.team,loss.team)
 assert.equal(oath.start,old.start)
 await press(/Stand with AETIMM/i)
 await button(/Fire Severer/i).waitFor()
 await press(/^Story route$/i)
 await press(/lit leg jets/i)
 const missed=await read()
 assert.equal(missed.path,'Machine')
 assert.equal(missed.id,'singhul')
 await page.reload()
 await button(/Machine succession/i).waitFor()
 assert.deepEqual(await read(),missed)
 assert.equal(await button(/lit leg jets/i).count(),0)
 assert.deepEqual(errors,[])
 await page.close()
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{for(const mobile of [true,false])await run(browser,mobile)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
