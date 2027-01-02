// FULL_RUN=Light,Dark,Machine runs desktop from spawn through credits without checkpoint injection.
// EYE_URL points at a local static game. FLOW_SCREEN optionally prefixes QA screenshots.
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
async function run(browser,mobile,route) {
  const viewport=mobile?{width:390,height:844}:{width:960,height:540}
  const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile})
  page.setDefaultTimeout(45000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('dialog',async d=>{errors.push(d.message());await d.dismiss()})
  const session=await page.context().newCDPSession(page)
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.eyeRun4))
  const button=name=>(/amber|cyan|Garden town/i.test(String(name))?page.locator('dialog'):page).getByRole('button',{name})
  const press=name=>mobile?button(name).tap():button(name).click()
  const snap=async name=>{
    if(process.env.FLOW_SCREEN)await page.screenshot({path:process.env.FLOW_SCREEN+name+mobile+'.png'})
  }
  const hud=pattern=>page.locator('dialog output').filter({hasText:pattern}).waitFor()
  async function hold(name,key,until){
    const box=await button(name).boundingBox()
    assert.ok(box && box.y+box.height<=viewport.height)
    if(mobile)await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]})
    else await page.keyboard.down(key)
    try{await until()}finally{
      if(mobile)await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      else await page.keyboard.up(key)
    }
  }
  await page.goto(process.env.EYE_URL||'http://127.0.0.1:8077/')
  await press(/Choose survivors/i)
  assert.ok(await button(/Start continuous run/i).isDisabled())
  for(let i=0;i<3;i++)await page.locator('section button').nth(i).click()
  await press(/Start continuous run/i)
  await hud(/Terminal/)
  const initial=await read()
  const canvas=await page.locator('dialog canvas').elementHandle()
  assert.equal(initial.id,0)
  assert.ok(initial.start)
  await snap('spawn')
  await page.evaluate(()=>{
    window.flowFrames=0
    requestAnimationFrame(function count(){
      if(document.querySelector('dialog canvas')){window.flowFrames++;requestAnimationFrame(count)}
    })
  })
  const start=Date.now()
  await hold('Forward','w',()=>mobile?hud(/Release/):button(/Replay the cyan record/i).waitFor())
  console.log(mobile?'Touch':'Desktop',Date.now()-start,'ms',await page.evaluate(()=>window.flowFrames),'frames')
  await snap('terminal')
  if(mobile){
    await press(/Hold the amber keys/i)
    assert.deepEqual((await read()).team,initial.team.slice(1))
  }
  await press(/Replay the cyan record/i)
  await hud(/Service tunnel.*17 m/i)
  await snap('tunnel')
  const tunnelStart=Date.now(), frames=await page.evaluate(()=>window.flowFrames)
  if(!mobile)await press('Third person')
  await hold('Forward','w',()=>hud(/F-49/))
  console.log('Tunnel',Date.now()-tunnelStart,'ms',await page.evaluate(()=>window.flowFrames)-frames,'frames')
  if(!mobile){
    // Reverse across the seam without replaying cyan or advancing the checkpoint.
    const checkpoint=await read()
    await hold('Back','s',()=>hud(/Service tunnel/i))
    await hold('Forward','w',()=>hud(/F-49/))
    assert.deepEqual(await read(),checkpoint)
    await press('First person')
  }
  assert.ok(await canvas.evaluate(el=>el===document.querySelector('dialog canvas')))
  await button('Third person').waitFor()
  const dc=await read()
  assert.equal(dc.start,initial.start)
  assert.equal(dc.id,1)
  assert.deepEqual(dc.team,initial.team.slice(mobile?1:0))
  await snap('dc')
  if(!mobile)await press('Third person')
  await hold('Forward','w',()=>hud(/28 m/))
  await hold('Right','d',()=>page.waitForTimeout(1700))
  await hold('Forward','w',async()=>{await hud(/\b8 m/);await page.waitForTimeout(900)})
  await hold('Left','a',()=>hud(mobile?/Release to enter/:/Ascent/i))
  await hud(/Ascent/i)
  await snap('ascent')
  await hud(/34 m.*◆◆◆.*Follow cyan/)
  assert.ok(await canvas.evaluate(el=>el===document.querySelector('dialog canvas')))
  const moon=await read()
  assert.equal(moon.id,2)
  assert.equal(moon.step,dc.step+1)
  assert.equal(moon.start,initial.start)
  assert.deepEqual(moon.team,dc.team)
  await snap('moon')
  await press(/Garden town/i)
  await page.locator('.grove').waitFor()
  await page.waitForTimeout(700)
  await snap('garden')
  await press(/Return to Moon/i)
  await hud(/34 m/)
  assert.ok(await canvas.evaluate(el=>el===document.querySelector('dialog canvas')))
  assert.deepEqual(await read(),moon)
  if(mobile){
    await press(/Withdraw/i)
    await button(/Cross in real time/i).waitFor()
    assert.deepEqual(await read(),moon)
  }else{
    // Sprint directly across the trench with no detours.
    await hold('Forward','w',()=>hud(/Gold sails/i))
    const fleet=await read()
    assert.equal(fleet.id,3)
    assert.equal(fleet.step,moon.step+1)
    assert.equal(fleet.start,initial.start)
    assert.deepEqual(fleet.team,moon.team)
    assert.ok(await canvas.evaluate(el=>el===document.querySelector('dialog canvas')))
    await snap('fleet')
    await hold('Left','a',()=>hud(/PORT/))
    await hold('Forward','w',()=>button(/Thrust/i).waitFor())
    const gate=await read()
    assert.equal(gate.id,4)
    assert.ok(await canvas.evaluate(el=>el===document.querySelector("#horizon")))
    assert.equal(gate.step,fleet.step+1)
    assert.equal(gate.start,initial.start)
    assert.deepEqual(gate.team,fleet.team)
    if(route){
      const pilot=name=>page.locator('.pilot').getByRole('button',{name})
      const cue=text=>page.locator('.pilot output').filter({hasText:text}).waitFor()
      const combat=text=>page.locator('.realm .top').filter({hasText:text}).waitFor()
      const key=k=>page.keyboard.press(k)
      const strike=async until=>{
        await page.keyboard.down('Space')
        try{await until()}finally{await page.keyboard.up('Space')}
      }
      console.log(route,'thread')
      await hold('Thrust','w',()=>pilot(/^Mark$/).waitFor())
      await key('d')
      await key('Space')
      await pilot(route==='Dark'?/Join APY0C/:/Stand with AETIMM/).click()
      await cue('SHIELDED')
      await cue('OPEN')
      if(route==='Machine')await cue('SHIELDED')
      await key('Space')
      await combat(route==='Machine'?/Relay towers/:route==='Light'?/Second flesh/i:/Michael/)
      assert.equal((await read()).path,route)
      console.log(route,'combat')
      await key('q')
      await page.locator('#echoPanel').waitFor()
      await key('q')
      if(route==='Light')await strike(()=>combat(/Satan/))
      const claim=pilot(/Wear the wings|Consume the heart|Board the Convergence Shell/i)
      if(route!=='Machine'){
        await strike(()=>page.locator('.pilot').waitFor({timeout:180000}))
        if(route==='Dark')await pilot(/Spare him/).click()
        await pilot(/Forward/).waitFor()
        const forge=pilot(/Forge Celestial|Forge Divine/)
        await hold('Forward','w',()=>forge.waitFor())
        await forge.click()
        await combat(/Lucifer/)
      }
      await strike(()=>claim.waitFor({timeout:180000}))
      await key('f')
      await combat(/∞/)
      assert.ok(await canvas.evaluate(el=>el===document.querySelector('.realm canvas')))
      await press(/Sacrifice shell/)
      const end=await read()
      assert.equal(end.id,'win')
      assert.equal(end.start,initial.start)
      assert.equal(end.path,route)
      assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('bt-'))),['bt-'+route])
      console.log(route,'credits',end.result.rank)
    }
  }
  const saved=await read()
  await page.reload()
  assert.deepEqual(await read(),saved)
  assert.deepEqual(errors,[])
  await page.close()
}
async function main(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
  try{
    if(process.env.FULL_RUN){
      for(const route of process.env.FULL_RUN.split(","))await run(browser,false,route)
    }else for(const mobile of [true,false])await run(browser,mobile)
  }
  finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
