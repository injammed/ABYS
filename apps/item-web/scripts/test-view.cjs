// Serve the static game and set EYE_URL to its directory.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
async function play(browser,mobile){
  const viewport=mobile?{width:390,height:844}:{width:960,height:540}
  const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(process.env.EYE_URL||'http://127.0.0.1:8077/')
  const read=()=>page.evaluate(()=>localStorage.eyeRun4)
  const before=await read()
  const button=name=>page.getByRole('button',{name})
  const press=name=>mobile?button(name).tap():button(name).click()
  await page.getByRole('button',{name:/Cathedral arcade/i}).click()
  await page.getByRole('button',{name:/Play arcade/i}).click()
  await press(/Walk the cathedral/i)
  await press('First person')
  const hud=page.locator('dialog output')
  await page.getByText(/34 m ↑.*Drag/).waitFor()
  if(process.env.VIEW_SCREEN)await page.screenshot({path:process.env.VIEW_SCREEN+mobile+'.png'})
  const session=await page.context().newCDPSession(page)
  const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  if(mobile){
    await touch('touchStart',[{x:70,y:300}])
    await touch('touchMove',[{x:265,y:350}])
    await touch('touchEnd',[])
  }else{
    await page.mouse.move(200,240)
    await page.mouse.down()
    await page.mouse.move(470,290)
    await page.mouse.up()
  }
  await page.getByText(/34 m ←/).waitFor()
  await press('Third person')
  await press('First person')
  await page.getByText(/34 m ↑.*Drag/).waitFor()
  const rect=await button('Forward').boundingBox()
  const start=Date.now()
  await page.evaluate(()=>{window.framesSeen=0;requestAnimationFrame(function check(){
    if(document.querySelector('dialog')){window.framesSeen++;requestAnimationFrame(check)}
  })})
  if(mobile){
    await touch('touchStart',[{x:rect.x+rect.width/2,y:rect.y+rect.height/2}])
    await page.getByText('Release to enter').waitFor({timeout:45000})
    await touch('touchEnd',[])
  }else await page.keyboard.down('w')
  await hud.waitFor({state:'hidden',timeout:45000})
  if(!mobile)await page.keyboard.up('w')
  console.log(mobile?'Touch':'Desktop',Date.now()-start,'ms',await page.evaluate(()=>window.framesSeen),'frames')
  assert.equal(await read(),before)
  assert.deepEqual(errors,[])
  await page.close()
}
async function main(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
  try {for(const mobile of [false,true])await play(browser,mobile)}
  finally {await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
