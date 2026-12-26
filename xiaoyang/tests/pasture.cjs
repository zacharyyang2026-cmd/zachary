const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,locale:'zh-CN'});
 p.setDefaultTimeout(5000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const open=f=>p.goto(require('url').pathToFileURL(path.resolve(f)).href);
 await open('build/check/assets/index.html');
 await p.click('[data-a=album]');
 const scene=p.locator('.pasture img');
 await scene.evaluate(el=>el.decode());
 await p.waitForTimeout(400);
 const first=await scene.screenshot();
 await p.waitForTimeout(900);
 assert.ok(!first.equals(await scene.screenshot()),'pasture should animate');
 await p.emulateMedia({reducedMotion:'reduce'});await p.reload();await p.click('[data-a=album]');
 await p.waitForTimeout(600);
 const still=await scene.screenshot({path:'build/reduced.png'});
 await p.waitForTimeout(500);assert.ok(still.equals(await scene.screenshot({path:'build/reduced2.png'})),'reduce motion');
 await p.emulateMedia({reducedMotion:'no-preference'});
 for(const width of [320,355,360,390,430,600]){
  await p.setViewportSize({width,height:844});
  for(const filter of [{kind:'recent'},{kind:'month',value:'2026-12'},{kind:'stage',value:'6–11 个月'},{kind:'range',start:'2025-12-26',end:'2026-12-26'}]){
   const row=await p.evaluate(f=>{
    albumTopic=f.kind==='recent'?'any':'meal';changePhotos(f);
    const [time,art,count]=[...document.querySelector('.photoCount').children].map(el=>el.getBoundingClientRect());
    return {w:document.documentElement.scrollWidth,gap:art.width,safe:time.right<=art.left+.1&&art.right<=count.left+.1&&count.right<=innerWidth}
   },filter);
   assert.equal(row.w,width);assert.ok(row.safe,JSON.stringify({width,filter,row}));
   assert.ok(row.gap>=(filter.kind==='recent'?120:70),JSON.stringify({width,filter,row}));
   if(width===320&&filter.kind==='range')await p.screenshot({path:'build/pasture-narrow.png',clip:{x:0,y:0,width,height:260}})
  }
 }
 await p.click('[data-a=picTime]');await p.click('[data-a="picFilter:recent"]');await p.click('[data-a="picTopic:any"]');
 await p.setViewportSize({width:1366,height:902});
 await open('dist/小羊足迹-相册体验.html');
 const frame=p.frames()[1];await frame.waitForSelector('.pasture img');
 await frame.locator('.pasture img').evaluate(e=>e.decode());
 await p.waitForTimeout(420);
 assert.ok(await frame.evaluate(()=>document.querySelector('.pasture img').src.startsWith('data:image/svg+xml')));
 await p.locator('#app').screenshot({path:'build/grazing-album.png'});
 assert.deepEqual(errors,[]);
 console.log('PASS live motion, reduced motion, phone layouts, date selectors and embedded desktop animation');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
