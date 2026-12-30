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
  const session=await page.context().newCDPSession(page)
  const forward=button(/^Forward$/)
  async function move(name,key,until){
    const r=await button(name).boundingBox()
    assert.ok(r && r.y+r.height<=page.viewportSize().height)
    if(mobile) await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]})
    else await page.keyboard.down(key)
    try{await until()}finally{
      if(mobile) await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      else await page.keyboard.up(key)
    }
  }
  async function cross(){
    await forward.waitFor()
    await page.evaluate(()=>{
      window.framesSeen=0
      requestAnimationFrame(function count(){
        window.framesSeen++
        if(document.querySelector('canvas'))requestAnimationFrame(count)
      })
    })
    const start=Date.now()
    // Hold against the barricade, follow the right wall to its end, then turn left.
    const wait=ms=>()=>new Promise(resolve=>setTimeout(resolve,ms))
    await move('Forward','w',wait(1350))
    assert.match(await page.locator('output').innerText(),/28 m/)
    await move('Right','d',wait(1300))
    await move('Forward','w',wait(4450))
    console.log('End',await page.locator('output').innerText())
    await move('Left','a',()=>mobile?page.getByText(/Release to/i).waitFor():forward.waitFor({state:'hidden'}))
    await forward.waitFor({state:'hidden'})
    const frames=await page.evaluate(()=>window.framesSeen)
    console.log(mobile?'Touch':'Desktop',Date.now()-start,'ms',frames,'frames')
    assert.ok(frames>1)
  }
  await page.getByRole('button',{name:/Cathedral arcade/i}).click()
  await page.getByRole('button',{name:/Play arcade/i}).click()
  await button(/D.C. extraction/i).click()
  await cross()
  assert.deepEqual(await read(),before)
  await button(/Back to title/i).click()
  await button(/Choose survivors/i).click()
  for(let i=0;i<3;i++) await page.locator('section button').nth(i).click()
  await page.getByText('More options').click()
  await button(/Start run/i).click()
  await button(/Skip walk/i).click()
  await button(/Hold the amber keys/i).click()
  await button(/Press both banks/i).click()
  assert.equal((await read()).team.length,1)
  await button(/Replay the cyan record/i).click()
  const saved=await read()
  assert.equal(saved.id,1)
  await button(/Take the service tunnel/i).click()
  if(mobile) await button(/Skip walk/i).click()
  else await cross()
  await button(/Cross in real time/i).waitFor()
  const moon=await read()
  assert.equal(moon.id,2)
  assert.equal(moon.start,saved.start)
  assert.deepEqual(moon.team,saved.team)
  await page.reload()
  await button(/Cross in real time/i).waitFor()
  assert.deepEqual(await read(),moon)
  await page.evaluate(state=>localStorage.eyeRun4=JSON.stringify(state),saved)
  await page.reload()
  await button(/Enter the Metro/i).click()
  assert.equal((await read()).id,'loss')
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
