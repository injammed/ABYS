// Serve the game directory, then set EYE_URL and optionally CHROMIUM_PATH.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')

async function run(browser, mobile) {
  const viewport = mobile ? {width:390,height:844} : {width:960,height:540}
  const page = await browser.newPage({viewport, isMobile:mobile, hasTouch:mobile})
  const errors = []
  page.on('pageerror', e=>errors.push(e.message))
  page.on('dialog', async d=>{errors.push(d.message()); await d.dismiss()})
  const button = name=>page.getByRole('button',{name})
  const press = name=>mobile ? button(name).tap() : button(name).click()
  const read = ()=>page.evaluate(()=>localStorage.eyeRun4)
  async function snap(name){
    if(process.env.ARCADE_SCREEN)await page.screenshot({path:process.env.ARCADE_SCREEN+name+mobile+'.png'})
  }
  if(!mobile)await page.clock.install()
  await page.goto(process.env.EYE_URL||'http://127.0.0.1:8077/')
  const before = await read()
  const games = [/Walk the cathedral/i,/D.C. extraction/i,/Lunar training/i,/Lunar trench 3D/i]
  for(const game of games)assert.equal(await button(game).count(),0)
  await snap('title')
  await press(/Cathedral arcade/i)
  await button(/Play arcade/i).waitFor()
  await page.locator('dialog canvas').waitFor()
  await snap('machine')
  if(mobile)await press(/Play arcade/i)
  else await page.keyboard.press('e')
  await button(/Back to title/i).waitFor()
  for(const game of games)assert.ok(await button(game).isVisible(),String(game))
  await snap('catalog')
  await press(/Lunar training/i)
  await press(/Exit training/i)
  for(const name of [/Satan/i,/Seven Archangels/i,/Singhul/i])assert.ok(await button(name).isVisible())
  assert.equal(await button(/Borrowed Time/i).count(),3)
  await press(/Back to title/i)
  await button(/Choose survivors/i).waitFor()
  assert.equal(await read(),before)
  await press(/Choose survivors/i)
  assert.ok(await button(/Start continuous run/i).isDisabled())
  assert.equal(await button(/Start run/i).count(),0)
  await press(/Back to title/i)
  await press(/Start FPS speedrun/i)
  await button(/Third person/i).waitFor()
  await page.locator("dialog output").filter({hasText:/Terminal.*Drag to look/}).waitFor()
  const run=JSON.parse(await read())
  assert.deepEqual(run.team,["Seraphine","Aldric","Parallax"])
  assert.equal(run.id,0)
  assert.equal(run.step,1)
  assert.ok(run.start>0)
  if(!mobile){
    // A fixed diagonal step prevents software rendering delays from carrying us past the cabinet.
    await page.clock.pauseAt(new Date(Date.now()+1000))
    await page.keyboard.down('w')
    await page.keyboard.down('d')
    await page.clock.fastForward(250)
    await button(/Arcade · Clock runs/i).waitFor({timeout:10000})
    await page.keyboard.press('e')
    await page.keyboard.up('w')
    await page.keyboard.up('d')
    await page.clock.resume()
    await press(/Resume at cathedral entrance/i)
    await button(/Third person/i).waitFor()
    await page.locator('dialog output').filter({hasText:/Terminal.*34 m/}).waitFor()
    assert.deepEqual(JSON.parse(await read()),run)
  }
  assert.deepEqual(errors,[])
  await page.close()
  console.log(mobile?'Touch':'Desktop','arcade and title passed')
}

async function main(){
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
  try { for (const mobile of [false,true]) await run(browser,mobile) }
  finally { await browser.close() }
}
main().catch(e=>{console.error(e);process.exitCode=1})
