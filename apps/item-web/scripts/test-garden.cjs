// Serve the game directory and run with EYE_URL and CHROMIUM_PATH.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
async function run(browser,mobile){
 const viewport=mobile?{width:390,height:844}:{width:960,height:540}
 const page=await browser.newPage({viewport,isMobile:mobile,hasTouch:mobile})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const cdp=await page.context().newCDPSession(page)
 const button=name=>page.getByRole('button',{name})
 const use=target=>mobile?target.tap():target.click()
 const read=()=>page.evaluate(()=>JSON.parse(localStorage.eyeRun4))
 async function hold(name,key,target){
  await button(name).waitFor()
  if(mobile){
   const r=await button(name).boundingBox()
   assert.ok(r&&r.y>=0&&r.y+r.height<=viewport.height&&r.x>=0&&r.x+r.width<=viewport.width)
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]})
  }else await page.keyboard.down(key)
  try{await target.waitFor({timeout:60000})}
  finally{
   if(mobile)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   else await page.keyboard.up(key)
  }
 }
 await page.goto(process.env.EYE_URL)
 const old={id:2,step:3,start:Date.now()-90000,team:['Aldric','Parallax'],note:''}
 await page.evaluate(save=>{localStorage.eyeRun4=JSON.stringify(save)},old)
 await page.reload()
 const begin=Date.now()
 const shot=async name=>{if(process.env.GARDEN_SCREEN)await page.screenshot({path:process.env.GARDEN_SCREEN+name+mobile+'.png'})}
 await shot('before')
 // Wait for dynamic import before starting movement.
 await use(button(/Garden town/i))
 await button(/Forward/i).waitFor()
 await shot('spawn')
 await hold(/Forward/i,'w',button(/Descend/i))
 await shot('town')
 await use(button(/Descend/i))
 for(let depth=1;depth<=9;depth++){
  if(depth===7){
   // Six Fang grafts and stationary fire used to win every floor.
   await shot('shield')
   await hold(/Strike/i,'Space',button(/Forward/i))
   assert.deepEqual((await read()).garden,Array(6).fill(0))
   await hold(/Forward/i,'w',button(/Descend/i))
   await use(button(/Descend/i))
  }
  if(depth>=7){
   const hud=page.locator('.grove header')
   await hud.filter({hasText:/Shield · Hold/}).waitFor()
   await hold(/Right/i,'d',hud.filter({hasText:'Shield broken · '+depth+' ·'}))
  }
  await hold(/Strike/i,'Space',page.locator(".grafts"))
  if(depth===9)await shot('tree')
  await use(page.locator('.grafts button').first())
  assert.equal((await read()).garden.length,depth)
  console.log(mobile?'Touch':'Desktop','cleared',depth)
 }
 await shot('portal')
 await use(button(/Demonic portal/i))
 await button(/Forward/i).waitFor()
 await use(button(/Return to Moon/i))
 await button(/Garden town/i).waitFor()
 const result=await read()
 assert.equal(result.garden.length,9)
 for(const key of ['id','step','start','team'])assert.deepEqual(result[key],old[key])
 await page.reload()
 await button(/Garden town/i).waitFor()
 assert.deepEqual(await read(),result)
 assert.deepEqual(errors,[])
 console.log(mobile?'Touch':'Desktop',Date.now()-begin,'ms',result.garden)
 await page.close()
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']})
 try{await Promise.all([true,false].map(m=>run(browser,m)))}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
