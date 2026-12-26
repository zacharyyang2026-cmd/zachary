const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(6000);
  await p.goto(require('url').pathToFileURL(path.resolve('build/check/assets/index.html')).href);
  const tap=a=>p.locator('[data-a="'+a+'"]:visible').first().tap();
  await tap('album');
  await tap('picTopic:study');
  const waitFor=state=>p.waitForFunction(s=>document.querySelector('.albumPlay').dataset.motion===s,state);
  await waitFor('jump');
  await waitFor('peek');
  await p.waitForFunction(()=>Number(document.querySelector('.hooves').getAttribute('opacity'))>.9);
  const diff=await p.evaluate(()=>{
   const box=document.querySelector('.hooves').getBoundingClientRect(),icon=document.querySelector('[data-a="picTopic:study"] span').getBoundingClientRect();
   return Math.abs((box.x+box.width/2)-(icon.x+icon.width/2))
  });
  assert.ok(diff<6,'paws align with target');
  await tap('picTopic:study');
  await p.waitForFunction(()=>+document.querySelector('.heart').getAttribute('opacity')>.55);
  assert.equal(await p.evaluate(()=>albumTopic),'study');
  await tap('picTime');
  await p.waitForTimeout(200);
  const pos=()=>p.locator('.sheepRig').getAttribute('transform');
  const frozen=await pos();await p.waitForTimeout(320);assert.equal(await pos(),frozen);
  await tap('close');
  await p.setViewportSize({width:320,height:720});
  await waitFor('jump');
  await p.locator('.albumPlay .title [data-a="home"]').tap();
  assert.ok(await p.evaluate(()=>!lambPlayer));
  await tap('album');await tap('picPlay');await waitFor('jump');
  assert.equal(await p.evaluate(()=>albumTopic),'any');
  await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(350);
  const staticPos=await pos();await p.waitForTimeout(300);assert.equal(await pos(),staticPos);
  await tap('picTopic:sleep');assert.equal(await p.evaluate(()=>albumTopic),'sleep');
  assert.deepEqual(errors,[]);
  console.log('PASS interactive hide and seek, target alignment, heart, pause, rotation, cleanup, grass tap, reduced motion');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
