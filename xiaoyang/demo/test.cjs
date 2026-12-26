const {chromium}=require('playwright'),assert=require('assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1366,height:768},locale:'zh-CN'});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log(e)});
 page.setDefaultTimeout(3500);
 await page.goto(require('url').pathToFileURL(require('path').resolve('dist/小羊足迹-电脑验收演示.html')).href);
 await page.waitForTimeout(480);
 await page.screenshot({path:'build/pc.png'});
 const state=()=>page.evaluate(()=>model().state());
 assert.deepEqual(await state(),[42,'home','']);
 await page.click('#play');await page.click('#play');await page.click('#play');
 await page.evaluate(async()=>{clearTimeout(clock);while(playing){advance();clearTimeout(clock);await Promise.resolve();await Promise.resolve()}});
 assert.deepEqual(await state(),[42,'home','']);
 const app=page.frameLocator('#app');
 for(let i=0;i<11;i++){await page.locator('.menu button').nth(i).click()}
 assert.deepEqual(await state(),[42,'album','']);
 await app.locator('.photoTile img').first().evaluate(el=>el.decode());
 await page.click('#fresh');
 assert.deepEqual(await state(),[0,'home','']);
 await app.locator('.create').click();await app.locator('[name=title]').fill('验收测试');await app.locator('form .primary').click();
 assert.deepEqual(await state(),[1,'home','']);
 page.on('dialog',async d=>await d.accept());await page.click('#reset');
 assert.deepEqual(await state(),[42,'home','']);
 assert.deepEqual(errors,[]);
 console.log('PASS');
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
