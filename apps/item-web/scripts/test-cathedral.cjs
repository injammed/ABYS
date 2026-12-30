// Serve the static export locally. Set EYE_URL to its eye-of-horizons/ URL.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const url = process.env.EYE_URL || 'http://127.0.0.1:8077/'
async function play(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? {width:390,height:844} : {width:960,height:540},
    isMobile:mobile, hasTouch:mobile
  })
  const errors = []
  page.on('pageerror', e=>errors.push(e.message))
  page.on('dialog', async d=>{errors.push(d.message()); await d.dismiss()})
  const button = name=>page.getByRole('button',{name})
  const read = ()=>page.evaluate(()=>JSON.parse(localStorage.eyeRun4))
  page.setDefaultTimeout(12000)
  await page.goto(url)
  const before = await read()
  await page.getByRole('button',{name:/Cathedral arcade/i}).click()
  await page.getByRole('button',{name:/Play arcade/i}).click()
  await button(/Walk the cathedral/i).click()
  const forward = button(/Forward/i)
  await forward.waitFor()
  const rect = await forward.boundingBox()
  assert.ok(rect && rect.x >= 0 && rect.y+rect.height <= page.viewportSize().height)
  await page.evaluate(()=>{
    window.framesSeen=0
    requestAnimationFrame(function count(){
      window.framesSeen++
      if (document.querySelector('canvas')) requestAnimationFrame(count)
    })
  })
  const start=Date.now()
  const session = await page.context().newCDPSession(page)
  if (mobile) await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{
    x:rect.x+rect.width/2,y:rect.y+rect.height/2
  }]})
  else await page.keyboard.down('w')
  if (mobile) await page.getByText("Release to enter").waitFor({timeout:45000})
  else await forward.waitFor({state:"hidden",timeout:45000})
  if (mobile) await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  else await page.keyboard.up('w')
  await forward.waitFor({state:"hidden"})
  const frames = await page.evaluate(()=>window.framesSeen)
  console.log(mobile?'Touch':'Desktop', Date.now()-start, 'ms', frames, 'frames')
  assert.ok(frames>1)
  assert.deepEqual(await read(),before)
  await button(/Back to title/i).click()
  await button(/Choose survivors/i).click()
  for(let i=0;i<3;i++) await page.locator('section button').nth(i).click()
  await page.getByText('More options').click()
  await button(/Start run/i).click()
  await forward.waitFor()
  await button(/Skip walk/i).click()
  await forward.waitFor({state:'hidden'})
  await button(/Replay the cyan record/i).click()
  const saved = await read()
  assert.equal(saved.id,1)
  assert.equal(saved.team.length,3)
  await page.reload()
  await button(/Take the service tunnel/i).waitFor()
  assert.deepEqual(await read(),saved)
  assert.deepEqual(errors,[])
  await page.close()
}
async function main(){
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,
    args:['--enable-unsafe-swiftshader']
  })
  try { for (const mobile of [true,false]) await play(browser,mobile) }
  finally {await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
