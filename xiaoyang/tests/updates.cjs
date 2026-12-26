const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN',isMobile:true});
  p.setDefaultTimeout(3500);
  await p.addInitScript(()=>{
   window.Lamb={autoDownload:()=>sessionStorage.getItem("auto")==="true",setAutoDownload:value=>sessionStorage.setItem("auto",value),canAutoUpdate:()=>true,read:()=>'',installedVersion:()=>'1.6.2',update:(op,v)=>{
    window.lastOp=op;
    const states={check:'available\n1.6.3\n2027-01-03\n测试更新',download:'ready\n1.6.3',install:'permission\n需确认',permission:'opened\n安装确认'};
    if(op==='auto'&&!window.Lamb.autoDownload())window.autoUpdateResult(states.check);
    if(states[op])window.updateResult(states[op]);
   }};
  });
  await p.goto(require('url').pathToFileURL(require('path').resolve('build/check/assets/index.html')).href);
  const tap=a=>p.locator('[data-a="'+a+'"]').last().click();
  await p.getByText('稍后再说').waitFor();
  assert.equal(await p.evaluate(()=>window.lastOp),'auto');
  await p.getByText('稍后再说').click();
  await p.evaluate(()=>{sheet('edit','正在记录','<input value="草稿">');autoUpdateResult('available\n1.6.3\n2027-01-03\n测试更新')});
  assert.equal(await p.inputValue('.sheet input'),'草稿');
  await p.evaluate(()=>closeSheet());
  await tap('mine');assert.match(await p.innerText('.updateRow'),/1\.6\.3/);await tap('updates');await p.waitForTimeout(320);await p.screenshot({path:'dist/版本更新.png'});
  await p.evaluate(()=>updateResult('error\n网络不可用'));
  assert.match(await p.innerText('.sheet'),/重新检查/);
  await tap('upgrade:check');assert.match(await p.innerText('.sheet'),/2027-01-03/);
  for(const op of ['download','install','permission'])await tap('upgrade:'+op);
  assert.match(await p.innerText('.sheet'),/安装确认/);
  await tap('updates');assert.match(await p.innerText('.sheet'),/2026-12-26/);
  assert.doesNotMatch(await p.innerText('.sheet'),/令牌|更新码|GitHub|登录/);
  await p.evaluate(()=>updateResult('current\n1.6.2'));assert.match(await p.innerText('.sheet'),/最新版本/);
  await tap('updates');
  const toggle=p.getByRole('switch');
  assert.equal(await toggle.getAttribute('aria-checked'),'false');
  await toggle.click();
  await p.reload();await p.waitForFunction(()=>window.lastOp==='auto');await tap('mine');await tap('updates');
  assert.equal(await toggle.getAttribute('aria-checked'),'true');
  await p.setViewportSize({width:320,height:640});
  await p.evaluate(()=>downloadProgress('1.6.3\n102400\n409600\n76800'));
  assert.equal(await p.innerText('#percent'),'25%');
  assert.equal(await p.innerText('#downloadSpeed'),'75.0 KB/s');
  assert.equal(await p.evaluate(()=>document.body.scrollWidth<=innerWidth),true);
  await p.waitForTimeout(350);await p.screenshot({path:'build/update-progress.png'});
  await tap('close');await tap('updates');
  assert.equal(await p.innerText('#percent'),'25%');
  await p.evaluate(()=>downloadProgress('1.6.3\n409600\n409600\n1048576'));
  assert.match(await p.innerText('.sheet'),/1\.00 MB\/s/);
  await tap('close');await tap('home');await tap('add');
  await p.evaluate(()=>autoUpdateResult('ready\n1.6.3 · 2027-01-03\n新版说明'));
  assert.equal(await p.evaluate(()=>dialog),'edit');
  await tap('close');
  await p.getByText('稍后安装').waitFor();
  assert.equal(await p.evaluate(()=>window.lastOp),'auto');
  await p.getByText('稍后安装').click();await tap('mine');await tap('updates');
  await tap('upgrade:ready');assert.match(await p.innerText('.sheet'),/备份并安装/);
  await tap('close');await tap('updates');await toggle.click();
  assert.equal(await toggle.getAttribute('aria-checked'),'false');
  console.log('PASS simulated Android bridge, update UI states');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
