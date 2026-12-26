const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),url=require('url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
 await page.goto(url.pathToFileURL(path.resolve('build/check/assets/index.html')).href);
 const tap=a=>page.locator('[data-a="'+a+'"]:visible').first().click();
 const wait=ms=>page.waitForTimeout(ms);
 const shot=async name=>{await wait(400);await page.screenshot({path:'build/'+name+'.png'})};
 await tap('album');
 const pending=page.waitForEvent('filechooser');await tap('picAdd');
 await (await pending).setFiles([0,1,2,3,4].map(i=>path.resolve('demo/moment-'+i+'.jpg')));
 await page.waitForFunction(()=>document.querySelectorAll('.topicField small').length===5&&Array.from(document.querySelectorAll('.topicField small')).every(el=>!el.textContent.includes('正在')));
 console.log('Visual suggestions',await page.locator('.topicField input').evaluateAll(els=>els.map(el=>el.value)));
 assert.equal(await page.locator('[name=topic4]').inputValue(),'play');
 await shot('sceneSave');
 await page.locator('[name=note2]').fill('最爱的绘本');
 assert.equal(await page.locator('[name=topic2]').inputValue(),'study');
 await page.locator('[data-a="picChoose:meal"]').nth(1).click();
 await page.locator('[name=note1]').fill('去公园野餐');
 assert.equal(await page.locator('[name=topic1]').inputValue(),'meal');
 await page.click('form .primary');await page.waitForSelector('.photoTile');
 await page.reload();await tap('album');
 await tap('picTopic:study');assert.equal(await page.locator('.photoTile').count(),1);
 await tap('picTime');await tap('picFilter:all');assert.equal(await page.locator('.photoTile').count(),1);
 await tap('picTopic:any');await page.click('.photoTile');
 assert.equal(await page.locator('.viewer [aria-label="下一张"]').count(),0);
 const box=await page.locator('.filmStage').boundingBox();
 const cdp=await page.context().newCDPSession(page);
 const swipe=async dir=>{
  const touch=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:box.y+box.height/2}]:[]});
  const start=dir===1?70:320;
  await touch('touchStart',start);
  for(let i=1;i<=6;i++)await touch('touchMove',start+i*38*dir);
  await touch('touchEnd');await wait(350)
 };
 const pos=()=>page.locator('.viewBar span').innerText();
 await swipe(1);assert.equal(await pos(),'1 / 5');
 await swipe(-1);assert.equal(await pos(),'2 / 5');
 assert.match(await page.innerText('.filmStory'),/去公园野餐/);
 await swipe(1);assert.equal(await pos(),'1 / 5');
 await tap('close');await page.setViewportSize({width:1366,height:900});
 await page.goto(url.pathToFileURL(path.resolve('dist/小羊足迹-电脑验收演示.html')).href);
 const app=page.frames()[1];await app.click('[data-a=album]');
 await app.waitForFunction(()=>document.querySelector('.photoTile img')?.naturalWidth>0);
 const frameShot=async name=>{await wait(460);await page.locator('#app').screenshot({path:'build/'+name+'.png'})};
 await frameShot('book');await app.click('.photoTile');await frameShot('film');
 const r=await app.locator('.filmStage').boundingBox();
 await page.mouse.move(r.x+r.width*.86,r.y+160);await page.mouse.down();
 await page.mouse.move(r.x+r.width*.16,r.y+150,{steps:10});await page.mouse.up();await wait(370);
 assert.match(await app.innerText('.viewBar span'),/^2 \//);
 await app.click('[data-a=close]');await app.click('[data-a="picTopic:play"]');await frameShot('filterPlay');
 assert.deepEqual(errors,[]);console.log('PASS offline suggestions, manual override, filters, actual touch both directions, edge and desktop drag');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
