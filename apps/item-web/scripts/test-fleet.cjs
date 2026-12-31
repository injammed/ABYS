// Exercise cabinet isolation and a pre-existing fleet save in Chromium.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
async function exercise(browser,mobile){
  const viewport=mobile?{width:390,height:844}:{width:960,height:540}
  const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile})
  page.setDefaultTimeout(30000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('dialog',async d=>{errors.push(d.message());await d.dismiss()})
  const session=await page.context().newCDPSession(page)
  const button=name=>page.getByRole('button',{name})
  const press=name=>mobile?button(name).tap():button(name).click()
  const read=()=>page.evaluate(()=>JSON.parse(localStorage.eyeRun4))
  const hud=pattern=>page.locator('dialog output').filter({hasText:pattern}).waitFor()
  const done=()=>page.locator('dialog canvas').waitFor({state:'hidden'})
  async function hold(name,key,until){
    const r=await button(name).boundingBox()
    assert.ok(r && r.y+r.height<=viewport.height)
    if(mobile)await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]})
    else await page.keyboard.down(key)
    try{await until()}finally{
      if(mobile)await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      else await page.keyboard.up(key)
    }
  }
  async function launch(){
    await press(/Fleet docking/i)
    await hud(/Gold sails.*CENTER/i)
  }
  async function dock(){
    await hold('Forward','w',()=>mobile?hud(/Release to dock/i):done())
    await done()
  }
  await page.goto(process.env.EYE_URL||'http://127.0.0.1:8077/')
  const home=await read()
  await press(/Cathedral arcade/i)
  await press(/Play arcade/i)
  await launch()
  if(process.env.FLEET_SCREEN)await page.screenshot({path:process.env.FLEET_SCREEN+mobile+'.png'})
  await dock()
  await button(/Back to title/i).waitFor()
  assert.deepEqual(await read(),home)
  await press(/Back to title/i)
  const old={id:3,step:4,start:Date.now()-60000,team:['Seraphine','Aldric','Parallax'],note:''}
  await page.evaluate(save=>{localStorage.eyeRun4=JSON.stringify(save)},old)
  await page.reload()
  await launch()
  await press(/Withdraw/i)
  await done()
  assert.deepEqual(await read(),old)
  await launch()
  await dock()
  const loss=await read()
  assert.deepEqual(loss.team,old.team.slice(1))
  assert.equal(loss.id,3)
  assert.equal(loss.step,old.step)
  assert.equal(loss.start,old.start)
  await page.reload()
  assert.deepEqual(await read(),loss)
  await launch()
  await hold('Left','a',()=>hud(/PORT/))
  await page.evaluate(()=>{
    window.framesSeen=0
    requestAnimationFrame(function count(){
      if(document.querySelector('dialog canvas')){window.framesSeen++;requestAnimationFrame(count)}
    })
  })
  const start=Date.now()
  await dock()
  await button(/Sever the shared thread/i).waitFor()
  const frames=await page.evaluate(()=>window.framesSeen)
  console.log(mobile?'Touch':'Desktop',Date.now()-start,'ms',frames,'frames')
  assert.ok(frames>1)
  const next=await read()
  assert.equal(next.id,4)
  assert.equal(next.step,old.step+1)
  assert.deepEqual(next.team,loss.team)
  assert.equal(next.start,old.start)
  await page.reload()
  assert.deepEqual(await read(),next)
  assert.deepEqual(errors,[])
  await page.close()
}
async function main(){
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
  try{for(const mobile of [true,false])await exercise(browser,mobile)}
  finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
