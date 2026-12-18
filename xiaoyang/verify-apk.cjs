// Browser checks against the exact assets extracted from the signed build.
const {chromium}=require('playwright');
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,deviceScaleFactor:2,locale:'zh-CN'});
  p.setDefaultTimeout(4500);
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{
    window.Lamb={read:()=>sessionStorage.getItem('test')||'',write:s=>{sessionStorage.setItem('test',s);return true}};
  });
  await p.goto(require('url').pathToFileURL(path.resolve('build/check/assets/index.html')).href);
  await p.waitForSelector('.cards');
  await p.screenshot({path:'dist/首页.png'});
  const stats=await p.evaluate(()=>{
   const items=Array.from({length:10000},(_,i)=>({
    id:i+1,cat:i%3,title:'测试记录 '+(i+1),date:shift(current(),-Math.floor(i/60))+'-'+pad(i%17+1),
    type:i%5===0?2:1,note:'测试',cents:1000+((i*731)%10000)
   }));
   const ok=commit({...db,items,name:'小咩',birth:'2010-01-23'});
   const t=performance.now();
   go('records');
   return [ok,document.querySelectorAll('.rows .row').length,Math.round(performance.now()-t)];
  });
  assert.equal(stats[0],true);assert.equal(stats[1],50);
  await p.click('[data-a="more"]');
  assert.equal(await p.locator('.rows .row').count(),100);
  await p.fill('#query','记录 10000');
  assert.equal(await p.locator('.rows .row').count(),1);
  await p.reload();
  assert.equal(await p.evaluate(()=>db.items.length),10000);
  await p.click('[data-a="cat:2"]');
  await p.waitForTimeout(380);
  await p.screenshot({path:'dist/生活统计示例.png'});
  assert.ok(await p.evaluate(()=>{
    return [0,1,2,-1].every(c=>{
     cat=c;return Array.from({length:6},(_,n)=>shift(month,-n)).every(m=>{
      let sum=[0,0,0];
      db.items.forEach(i=>{if((c===-1||i.cat===c)&&i.date.startsWith(m))sum[i.type-1]+=i.cents});
      sum[2]=sum[1]-sum[0];return monthly(m).every((n,i)=>n===sum[i]);
     });
    });
  }));
  assert.deepEqual(errs,[]);
  console.log('PASS extracted assets, simulated Android persistence, 10000 rows, pagination, search and 24 monthly totals. Initial render JS (ms)',stats[2]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
