const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN',isMobile:true});
  p.setDefaultTimeout(3500);
  await p.addInitScript(()=>{
   window.Lamb={read:()=>'',installedVersion:()=>'1.2.0',update:(op,v)=>{
    window.lastOp=op;
    const states={check:'available\n1.3.0\n测试更新',download:'ready\n1.3.0',install:'permission\n需确认',permission:'opened\n安装确认',send:'share\nXY-test',receive:'error\n安装包签名不一致',stop:'stopped\n关闭'};
    if(states[op])window.updateResult(states[op]);
   }};
  });
  await p.goto(require('url').pathToFileURL(require('path').resolve('build/check/assets/index.html')).href);
  const tap=a=>p.locator('[data-a="'+a+'"]').last().click();
  await tap('mine');await tap('updates');await p.waitForTimeout(320);await p.screenshot({path:'dist/版本更新.png'});
  await tap('upgrade:check');assert.match(await p.innerText('.sheet'),/1.3.0/);
  for(const op of ['download','install','permission'])await tap('upgrade:'+op);
  assert.match(await p.innerText('.sheet'),/安装确认/);
  await tap('updates');await tap('upgrade:send');await tap('upgrade:stop');
  await tap('upgrade:receive');await p.fill('[name=code]','XY-test');await p.click('form .primary');
  assert.match(await p.innerText('.sheet'),/签名不一致/);await tap('updates');
  await p.evaluate(()=>updateResult('current\n1.2.0'));assert.match(await p.innerText('.sheet'),/最新版本/);
  console.log('PASS simulated Android bridge, update UI states');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
