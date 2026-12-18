const {chromium}=require('playwright'),{spawn}=require('child_process'),path=require('path'),assert=require('assert/strict');
const fs=require('fs'),url=require('url');
const bin=path.resolve('.tools',fs.readdirSync('.tools').find(s=>s.startsWith('zulu')&&!s.endsWith('.zip')),'bin');
const server=spawn(path.join(bin,'java.exe'),['-cp','build/harness','FamilyHarness'],{stdio:['pipe','pipe','inherit'],windowsHide:true});
const fifo=[];
require('readline').createInterface({input:server.stdout}).on('line',s=>fifo.shift()(Buffer.from(s,'base64').toString()));
const call=(name,op,value)=>new Promise(resolve=>{fifo.push(resolve);server.stdin.write([name,op,Buffer.from(value).toString('base64')].join(' ')+'\n')});
const errors=[];
async function newDevice(browser,role){
 const p=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN',isMobile:true});
 p.setDefaultTimeout(4000);p.on('pageerror',e=>errors.push(e.message));
 await p.exposeFunction('bridge',(op,value)=>call(role,op,value));
 await p.addInitScript(role=>{
  let local=JSON.stringify({version:1,birth:'',name:role,items:[{id:123,cat:0,cents:0,type:0,date:'2025-05-01',note:'',title:'旧记录'}]});
  window.Lamb={read:()=>local,write:v=>{local=v;return true},familyRequest:(id,op,v)=>window.bridge(op,v).then(r=>window.onFamilyReply(id+'\n'+r))};
 },role);
 await p.goto(url.pathToFileURL(path.resolve('build/check/assets/index.html')).href);
 return p
}
const tap=(p,a)=>p.locator('[data-a="'+a+'"]:visible').first().click();
const submit=async p=>{await p.click('form .primary');await p.waitForFunction(()=>!busy&&!dialog)};
const mine=async p=>{await p.click('nav [data-a=mine]');await tap(p,'family')};
const refresh=async p=>{await p.evaluate(async()=>await poll());};
const add=async(p,title)=>{await p.click('nav .create');await p.fill('[name=title]',title);await submit(p)};
const photo=async(p,file)=>{await p.waitForTimeout(350);await p.screenshot({path:'dist/'+file+'.png'})};
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  const dad=await newDevice(browser,'团团'),mom=await newDevice(browser,'妈妈本机'),gran=await newDevice(browser,'外婆本机');
  assert.match(await dad.innerText('.rows'),/创建者未记录/);
  await tap(dad,'mine');await tap(dad,'identity');await tap(dad,'relation:爸爸');await submit(dad);
  await add(dad,'第一次走路');await mine(dad);await tap(dad,'host');
  await dad.waitForSelector('.code');const invite=await dad.innerText('.code');
  await tap(dad,'close');
  const wrong=invite.replace(/\/(.)/,(_,c)=>'/'+(c==='N'?'A':'N'));assert.equal(await call('bad','join',wrong),'error');
  for(const [device,role] of [[mom,'妈妈'],[gran,'外婆']]){
   await mine(device);await tap(device,'join');await device.fill('[name=code]',invite);await device.click('form .primary');
   await device.waitForSelector('.sheet [data-a=newMember]');
   await device.click('.sheet [data-a=newMember]');await tap(device,'relation:'+role);await submit(device);
   assert.equal(await device.evaluate(()=>me().role),role);
  }
  await refresh(dad);await refresh(mom);
  await tap(dad,'family');await photo(dad,'家庭共享');await tap(dad,'close');
  await add(mom,'小熊玩偶');await refresh(gran);await refresh(dad);
  await tap(gran,'home');assert.match(await gran.innerText('.rows'),/来自妈妈/);
  await gran.locator('.rows .row').nth(1).click();await tap(gran,'edit');await gran.fill('[name=note]','外婆补记');await submit(gran);
  await refresh(mom);await refresh(dad);
  await tap(dad,'home');await dad.locator('.rows .row').nth(1).click();
  assert.match(await dad.innerText('.sheet'),/来自爸爸/);assert.match(await dad.innerText('.note'),/外婆补记/);
  await photo(dad,'创建者署名');
  await tap(dad,'edit');await dad.fill('[name=note]','未提交修改');
  await add(mom,'亲子阅读');await submit(dad);
  assert.match(await dad.innerText('#toast'),/未保存/);
  assert.equal(await dad.evaluate(()=>db.items.length),4);
  assert.equal(await dad.evaluate(()=>me().role),'爸爸');
  await mine(mom);await tap(mom,'leave');await mom.waitForFunction(()=>!linkMode);assert.equal(await mom.evaluate(()=>db.name),'妈妈本机');
  await mine(dad);await tap(dad,'leave');await dad.waitForFunction(()=>!linkMode);
  assert.equal(await call('gran','exchange','0\n'),'error');
  assert.deepEqual(errors,[]);console.log('PASS legacy data, three peers, invite, authorship, editing, conflict, isolation and revocation')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.stdin.end())

