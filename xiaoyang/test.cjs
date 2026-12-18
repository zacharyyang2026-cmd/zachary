const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
const url=require('url').pathToFileURL(path.resolve('app/assets/index.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN'});
 const errors=[];
 p.on('pageerror',e=>errors.push(String(e)));
 p.setDefaultTimeout(3000);
 await p.goto(url);
 const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click(),field=(k,v)=>p.fill('[name="'+k+'"]',v);
 const radio=(k,v)=>p.check('input[name="'+k+'"][value="'+v+'"]');
 const shot=async s=>{await p.waitForTimeout(320);await p.screenshot({path:'build/'+s+'.png'})};
 const submit=()=>p.click('form .primary');
 const now=await p.evaluate(()=>current());
 const prev=await p.evaluate(()=>shift(current(),-1));
 for(const width of [320,390,430,600,800]){
   await p.setViewportSize({width,height:width===800?380:844});
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
   if(width<=390)await shot('home'+width);
 }
 await p.setViewportSize({width:390,height:844});
 await click('profile');await field('nickname','咩咩');await field('birth','2023-01-12');await submit();
 await p.reload();assert.match(await p.innerText('h1'),/咩咩/);
 async function add(c,t,title,date,amount,note=''){
   await p.click('nav .create');
   await radio('cat',c);await field('title',title);await field('date',date);
   await radio('type',t);
   if(t)await field('amount',amount);
   await field('note',note);await submit();
 }
 await add(0,1,'小小图书馆',prev+'-01','88');
 await add(1,2,'医保报销',now+'-01','77.89');
 await add(2,0,'初次散步',now+'-01','','草地 <b>快乐</b>');
 await add(0,1,'绘本',now+'-01','99.99','小羊的冒险');
 await p.reload();
 assert.deepEqual(await p.evaluate(()=>monthly(current())),[9999,7789,-2210]);
 await shot('populated');
 await click('cat:0');assert.deepEqual(await p.evaluate(()=>monthly(current())),[9999,0,-9999]);
 assert.match(await p.innerText('.compare'),/11.99/);
 await click('prev');assert.match(await p.innerText('#results'),/小小图书馆/);
 await click('next');await click('find');await p.fill('#query','冒险');await p.click('.rows .row');
 await click('edit');await field('amount','0');await submit();assert.equal(await p.locator('#price').isVisible(),true);
 await field('amount','66.55');await submit();assert.deepEqual(await p.evaluate(()=>monthly(current())),[6655,0,-6655]);
 await p.click('nav [data-a="stats"]');await p.waitForTimeout(2600);await shot('stats');
 await click('month');await field('month',prev);await submit();await click('next');
 await click('calendar');await click('day:'+now+'-01');assert.equal(await p.locator('.rows .row').count(),3);
 await click('filter:0');await p.click('.rows .row');assert.equal(await p.innerText('.note'),'草地 <b>快乐</b>');
 await click('remove');await click('delete');assert.equal(await p.locator('.rows .row').count(),0);
 await click('mine');await click('tips');await click('tip:1');assert.match(await p.innerText('.sheet'),/接种/);await click('close');
 const waiting=p.waitForEvent('download');await click('export');const file=await (await waiting).path();
 const data=JSON.parse(fs.readFileSync(file,'utf8'));assert.equal(data.items.length,3);
 await add(2,2,'红包',now+'-01','88.8');
 await p.setInputFiles('#backup',file);await click('restore');await p.reload();
 assert.equal(await p.evaluate(()=>db.items.length),3);
 await p.setInputFiles('#backup',{name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
 await p.waitForTimeout(100);assert.match(await p.innerText('#toast'),/无法读取/);
 await p.setViewportSize({width:320,height:640});
 await p.click('nav .create');await radio('type',2);await shot('edit');
 assert.equal(await p.evaluate(()=>document.querySelector('.sheet').scrollWidth),320);
 assert.deepEqual(errors,[]);
 console.log('PASS layout, persistence, add/edit/delete, search, comparisons, calendar, filtering, references, backup and restore');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
