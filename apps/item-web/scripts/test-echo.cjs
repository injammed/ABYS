// Serve the exported game at EYE_URL. Optionally set ECHO_SCREEN for captures.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
async function play(browser,mobile){
 const viewport=mobile?{width:390,height:844}:{width:960,height:540}
 const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',msg=>{
  // The local module-only fixture can omit gallery images.
  if(msg.type()==='error'&&!/(?:\d+\.webp|favicon\.ico)$/.test(msg.location().url))errors.push(msg.text())
 })
 page.setDefaultTimeout(30000)
 const press=locator=>mobile?locator.tap():locator.click()
 const button=name=>page.getByRole('button',{name})
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.eyeRun4))
 await page.goto(process.env.EYE_URL||'http://127.0.0.1:8077/')
 await press(button(/Choose survivors/i))
 for(let i=0;i<3;i++)await press(page.locator('section button').nth(i))
 await press(button(/Start continuous run/i))
 const hud=page.locator('dialog output').filter({hasText:/Terminal/})
 await hud.waitFor()
 const initial=await read()
 const canvas=await page.locator('dialog canvas').elementHandle()
 const panel=page.locator('#echoPanel')
 const key=page.locator('#echoKey')
 const toggle=()=>mobile?key.tap():page.keyboard.press('q')
 assert.equal(await panel.isVisible(),false)
 if(mobile)await toggle()
 else{
  await page.keyboard.down('q')
  await panel.waitFor()
  await page.keyboard.down('q')
  await page.keyboard.up('q')
 }
 await panel.waitFor()
 assert.match(await panel.innerText(),/center aisle/i)
 const clock=panel.locator('time')
 const elapsed=async()=>parseFloat(await clock.innerText())
 const first=await elapsed()
 if(process.env.ECHO_SCREEN)await page.screenshot({path:process.env.ECHO_SCREEN+mobile+'.png'})
 await page.keyboard.down('w')
 await page.waitForTimeout(650)
 await page.keyboard.up('w')
 assert.ok(await elapsed()>first,'Echo must keep the speedrun clock moving')
 await page.keyboard.press('Escape')
 await panel.waitFor({state:'hidden'})
 await hud.waitFor()
 assert.match(await hud.textContent(),/34 m/)
 await toggle()
 await panel.waitFor()
 for(const name of [/Records/i,/Archive/i]){
  const section=panel.getByRole('button',{name})
  await press(section)
  assert.equal(await section.getAttribute('aria-pressed'),'true')
  if(name.test('Records'))assert.match(await panel.innerText(),/Light[\s\S]*Dark[\s\S]*Machine/)
  else{
   const plates=panel.getByLabel('Archive plate')
   assert.equal(await plates.locator('option').count(),74)
   await plates.selectOption('73')
   assert.match(await panel.locator('img').getAttribute('src'),/73\.webp$/)
  }
 }
 await press(panel.getByRole('button',{name:'Mission'}))
 assert.ok(await elapsed()>first,'Mission must show the current elapsed time after re-entry')
 if(mobile)await page.locator('#echoReturn').tap()
 else await toggle()
 await panel.waitFor({state:'hidden'})
 assert.ok(await canvas.evaluate(el=>el===document.querySelector('dialog canvas')))
 assert.deepEqual(await read(),initial)
 const session=await page.context().newCDPSession(page)
 if(mobile){
  const box=await button('Forward').boundingBox()
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]})
 }else await page.keyboard.down('w')
 try{
  await hud.filter({hasText:/\b(?:3[0-3]|2\d) m/}).waitFor()
 }finally{
  if(mobile)await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  else await page.keyboard.up('w')
 }
 assert.deepEqual(errors,[])
 console.log(mobile?'Touch':'Desktop',await hud.textContent())
 await page.close()
}
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{for(const mobile of [true,false])await play(browser,mobile)}
 finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
