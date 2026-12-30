// Serve the static export locally. Set EYE_URL to its eye-of-horizons/ URL.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const url = process.env.EYE_URL || 'http://127.0.0.1:8077/'
async function play(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? {width:360,height:640} : {width:640,height:360},
    isMobile:mobile, hasTouch:mobile
  })
  const errors = []
  page.on('pageerror', e=>errors.push(e.message))
  page.on('dialog', async d=>{errors.push(d.message()); await d.dismiss()})
  const button = name=>page.getByRole('button',{name})
  const read = ()=>page.evaluate(()=>JSON.parse(localStorage.eyeRun4))
  page.setDefaultTimeout(30000)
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
  async function cross(hit=false){
    if(!hit && (await read()).id==='home'){await page.getByRole('button',{name:/Cathedral arcade/i}).click()
  await page.getByRole('button',{name:/Play arcade/i}).click()
  }
    await button(/Lunar trench 3D/i).click()
    await forward.waitFor()
    await page.evaluate(()=>{
      window.framesSeen=0
      requestAnimationFrame(function count(){
        window.framesSeen++
        if(document.querySelector('canvas'))requestAnimationFrame(count)
      })
    })
    const start=Date.now()
    await move(hit?'Right':'Forward',hit?'d':'w',()=>mobile
      ? page.getByText(/Release to/i).waitFor({timeout:45000})
      : forward.waitFor({state:'hidden',timeout:45000}))
    await forward.waitFor({state:'hidden'})
    const frames=await page.evaluate(()=>window.framesSeen)
    console.log(mobile?'Touch':'Desktop',Date.now()-start,'ms',frames,'frames')
    assert.ok(frames>1)
  }
  await cross()
  assert.deepEqual(await read(),before)
  await button(/Back to title/i).click()
  await button(/Choose survivors/i).click()
  for(let i=0;i<3;i++) await page.locator('section button').nth(i).click()
  await page.getByText('More options').click()
  await button(/Start run/i).click()
  await button(/Skip walk/i).click()
  await button(/Replay the cyan record/i).click()
  await button(/Take the service tunnel/i).click()
  await button(/Skip walk/i).click()
  await button(/Cross in real time/i).waitFor()
  const moon=await read()
  assert.equal(moon.id,2)
  await button(/Lunar trench 3D/i).click()
  await button(/Withdraw/i).click()
  assert.deepEqual(await read(),moon)
  await cross(true)
  const lost=await read()
  assert.equal(lost.id,2)
  assert.deepEqual(lost.team,moon.team.slice(1))
  await cross()
  await button(/Dock above the shadow/i).waitFor()
  const fleet=await read()
  assert.equal(fleet.id,3)
  assert.equal(fleet.step,moon.step+1)
  assert.deepEqual(fleet.team,lost.team)
  assert.equal(fleet.start,moon.start)
  await page.reload()
  await button(/Dock above the shadow/i).waitFor()
  assert.deepEqual(await read(),fleet)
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
