const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const p=await browser.newPage({viewport:{width:320,height:660},locale:'zh-CN'});
  p.setDefaultTimeout(4000);
  await p.goto(require('url').pathToFileURL(require('path').resolve('build/check/assets/index.html')).href);
  const tap=a=>p.locator('[data-a="'+a+'"]').first().click(),save=()=>p.click('form .primary');
  await tap('mine');await tap('identity');await tap('relation:爸爸');await save();
  await p.click('.create');await p.fill('[name=title]','绘本');await save();
  await tap('newMember');await p.fill('[name=relation]','小姨');await p.fill('[name=alias]','晴晴');await save();
  await p.reload();assert.equal(await p.evaluate(()=>me().role),'小姨');
  await p.click('.create');await p.fill('[name=title]','音乐课');await save();
  await tap('mine');await tap('family');await tap('switch:first');
  const waiting=p.waitForEvent('download');await tap('export');const path=await (await waiting).path();
  await tap('records');await p.fill('#query','晴晴');assert.equal(await p.locator('.rows .row').count(),1);
  await p.click('.rows .row');await tap('remove');await tap('delete');
  await tap('mine');await p.setInputFiles('#backup',path);await tap('restore');await p.reload();
  assert.match(await p.innerText('.rows'),/来自小姨（晴晴）/);assert.match(await p.innerText('.rows'),/来自爸爸/);
  assert.equal(await p.evaluate(()=>me().role),'爸爸');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),320);
  console.log('PASS same phone switch, custom role, creator search, backup restore and reload')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
