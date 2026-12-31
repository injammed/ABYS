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
 const launch=async()=>{
  const start=button(/Fly the thread/i)
  if(mobile)await start.tap()
  else await start.click()
  await button(/Thrust/i).waitFor()
 }
 await page.goto(process.env.EYE_URL)
 const old={id:4,step:5,team:['Aldric','Parallax'],start:Date.now()-90000,note:''}
 await page.evaluate(save=>{localStorage.eyeRun4=JSON.stringify(save)},old)
 await page.reload()
 const canvas=await page.waitForSelector('#horizon')
 if(process.env.THREAD_SCREEN)await page.screenshot({path:process.env.THREAD_SCREEN+'before'+mobile+'.png'})
 await launch()
 await page.keyboard.press('Escape')
 await button(/Fly the thread/i).waitFor()
 assert.deepEqual(await read(),old)
 await launch()
 assert.ok(await canvas.evaluate(el=>el.isConnected&&el===document.querySelector('canvas')))
 if(process.env.THREAD_SCREEN)await page.screenshot({path:process.env.THREAD_SCREEN+'after'+mobile+'.png'})
 const cdp=await page.context().newCDPSession(page)
 const r=await button(/Thrust/i).boundingBox()
 assert.ok(r&&r.y>=0&&r.y+r.height<=viewport.height)
 await page.evaluate(()=>{
  window.threadFrames=0
  requestAnimationFrame(function tick(){
   if(JSON.parse(localStorage.eyeRun4).id===4){window.threadFrames++;requestAnimationFrame(tick)}
  })
 })
 const start=Date.now()
 if(mobile){
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]})
  await page.getByText(/Release to sever/i).waitFor({timeout:60000})
  assert.deepEqual(await read(),old)
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 }else await page.keyboard.down('w')
 await button(/swallows light/i).waitFor({timeout:60000})
 if(!mobile)await page.keyboard.up('w')
 const frames=await page.evaluate(()=>window.threadFrames)
 assert.ok(frames>1)
 console.log(mobile?'Touch':'Desktop',Date.now()-start,'ms',frames,'callbacks')
 assert.ok(await canvas.evaluate(el=>el===document.querySelector('#horizon')))
 const next=await read()
 assert.deepEqual(next,{...old,id:5,step:6})
 await page.reload()
 await button(/swallows light/i).waitFor()
 assert.deepEqual(await read(),next)
 assert.deepEqual(errors,[])
 await page.close()
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{for(const mobile of [true,false])await run(browser,mobile)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
