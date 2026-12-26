const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN',isMobile:true});
  p.setDefaultTimeout(3500);
  await p.addInitScript(()=>{
   window.Lamb={canAutoUpdate:()=>true,read:()=>'',installedVersion:()=>'1.6.0',update:(op,v)=>{
    window.lastOp=op;
    const states={check:'available\n1.6.1\n2027-01-03\n测试更新',download:'ready\n1.6.1',install:'permission\n需确认',permission:'opened\n安装确认'};
    if(op==='auto')window.autoUpdateResult(states.check);
    if(states[op])window.updateResult(states[op]);
   }};
  });
  await p.goto(require('url').pathToFileURL(require('path').resolve('build/check/assets/index.html')).href);
  const tap=a=>p.locator('[data-a="'+a+'"]').last().click();
  await p.getByText('稍后再说').waitFor();
  assert.equal(await p.evaluate(()=>window.lastOp),'auto');
  await p.getByText('稍后再说').click();
  await p.evaluate(()=>{sheet('edit','正在记录','<input value="草稿">');autoUpdateResult('available\n1.6.1\n2027-01-03\n测试更新')});
  assert.equal(await p.inputValue('.sheet input'),'草稿');
  await p.evaluate(()=>closeSheet());
  await tap('mine');assert.match(await p.innerText('.updateRow'),/1\.6\.1/);await tap('updates');await p.waitForTimeout(320);await p.screenshot({path:'dist/版本更新.png'});
  await p.evaluate(()=>updateResult('error\n网络不可用'));
  assert.match(await p.innerText('.sheet'),/重新检查/);
  await tap('upgrade:check');assert.match(await p.innerText('.sheet'),/2027-01-03/);
  for(const op of ['download','install','permission'])await tap('upgrade:'+op);
  assert.match(await p.innerText('.sheet'),/安装确认/);
  await tap('updates');assert.match(await p.innerText('.sheet'),/2026-12-26/);
  assert.doesNotMatch(await p.innerText('.sheet'),/令牌|更新码|GitHub|登录/);
  await p.evaluate(()=>updateResult('current\n1.6.0'));assert.match(await p.innerText('.sheet'),/最新版本/);
  console.log('PASS simulated Android bridge, update UI states');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
