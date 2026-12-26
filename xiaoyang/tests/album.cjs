const {chromium}=require('playwright'),assert=require('assert/strict'),path=require('path'),url=require('url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN',isMobile:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(4000);
 const tap=a=>page.locator('[data-a="'+a+'"]:visible').first().click();
 const time=async kind=>{await tap('picTime');await tap('picFilter:'+kind)};
 const fill=(name,value)=>page.fill('[name="'+name+'"]',value);
 const submit=()=>page.click('form .primary');
 const count=()=>page.locator('.photoTile').count();
 await page.goto(url.pathToFileURL(path.resolve('build/check/assets/index.html')).href);
 const dates=await page.evaluate(()=>{
  const days=n=>{let d=new Date();d.setDate(d.getDate()-n);return iso(d)};
  const members=[{id:'p',role:'爸爸',name:'杨'},{id:'m',role:'妈妈',name:''}];
  if(!commit({...db,birth:days(400),members,active:'p'}))throw Error('save');
  return [today(),days(29),days(30),days(390)]
 });
 await tap('album');assert.equal(await count(),0);
 async function select(){
  const pending=page.waitForEvent('filechooser');await tap('picAdd');
  const files=['sheep','education','health','life'].map(n=>path.resolve('app/assets',n+'.svg'));
  await (await pending).setFiles(files);
 }
 await select();
 for(let i=0;i<dates.length;i++)await fill('date'+i,dates[i]);
 await fill('note3','第一次和爸爸合影');await submit();await page.waitForSelector('.photoTile');
 await page.reload();await tap('album');assert.equal(await count(),2);
 await time('range');await fill('start',dates[2]);await fill('end',dates[2]);await submit();assert.equal(await count(),1);
 await time('month');await tap('picMonth:'+dates[3].slice(0,7));assert.equal(await count(),1);
 await time('stage');await tap('picStage:0–2 个月');assert.equal(await count(),1);
 await page.evaluate(()=>commit({...db,active:'m'}));
 await page.click('.photoTile');assert.match(await page.innerText('.filmStory'),/第一次和爸爸合影/);
 await tap('picEdit');await fill('note0','改过的说明');await submit();
 await page.click('.photoTile');assert.match(await page.innerText('.filmStory'),/来自爸爸（杨）/);
 assert.match(await page.innerText('.filmStory'),/改过的说明/);await tap('close');
 await time('all');assert.equal(await count(),4);
 for(const width of [320,390,600]){
  await page.setViewportSize({width,height:844});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
 }
 await select();await page.waitForFunction(()=>document.querySelector('#toast').textContent.includes('跳过 4'));
 await page.click('.photoTile');await tap('picRemove');await tap('picDelete');assert.equal(await count(),3);
 await page.reload();await tap('album');assert.equal(await count(),1);
 await page.goto(url.pathToFileURL(path.resolve('dist/小羊足迹-电脑验收演示.html')).href);
 await page.setViewportSize({width:1366,height:900});await page.waitForFunction(()=>typeof model==='function'&&model());
 const app=page.frames()[1];await app.click('[data-a=album]');await app.waitForFunction(()=>document.querySelector('.photoTile img').naturalWidth>0);
 await page.waitForTimeout(420);await page.locator('#app').screenshot({path:'build/album.png'});
 assert.deepEqual(errors,[]);console.log('PASS album batch, 30-day boundary, reload, month/range/age, author, edits, duplicates, removal and demo');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
