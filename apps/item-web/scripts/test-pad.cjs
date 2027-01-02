// EYE_URL points to the served game directory. Run in mobile Chromium.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(process.env.EYE_URL)
  await page.getByRole('button',{name:/Start FPS/}).tap()
  const hud=page.locator('.flight output')
  await hud.filter({hasText:/34 m ↑/}).waitFor()
  const session=await page.context().newCDPSession(page)
  const touch=(type,...touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
  async function center(name){
   const b=await page.getByRole('button',{name,exact:true}).boundingBox()
   return {id:1,x:b.x+b.width/2,y:b.y+b.height/2}
  }
  const forward=await center('Forward'),right=await center('Right')
  const active=async name=>{
   await page.waitForFunction(expected=>{
    const pad=document.querySelectorAll('.flight button[data-active=true]')
    return expected?pad.length===1&&pad[0].getAttribute('aria-label')===expected:pad.length===0
   },name,{timeout:3000})
  }
  const distance=async()=>Number((await hud.textContent()).match(/(\d+) m/)[1])
  await touch('touchStart',forward)
  await active('Forward')
  await hud.filter({hasText:/3[0-2] m/}).waitFor()
  // Keep the left thumb down and rotate the camera 90 degrees with the other thumb.
  await touch('touchStart',forward,{id:2,x:310,y:340})
  await touch('touchMove',right,{id:2,x:115,y:340})
  await active('Right')
  await hud.filter({hasText:/m →/}).waitFor()
  const before=await distance()
  await page.waitForFunction(n=>Number(document.querySelector('.flight output').value.match(/(\d+) m/)[1])<=n-2,before,{timeout:4000})
  await touch('touchEnd')
  await active(null)
  const stopped=await distance()
  await page.waitForTimeout(500)
  assert.equal(await distance(),stopped)
  await touch('touchStart',right)
  await active('Right')
  await touch('touchMove',{id:1,x:240,y:540})
  await active(null)
  await touch('touchMove',forward)
  await active('Forward')
  await touch('touchCancel')
  await active(null)
  assert.deepEqual(errors,[])
  console.log('Touch steering, simultaneous look, release, re-entry and cancellation passed',before,stopped)
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
