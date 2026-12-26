const {chromium}=require('playwright'),path=require('path'),assert=require('assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},locale:'zh-CN'});
 p.setDefaultTimeout(4000);
 await p.addInitScript(()=>{
  window.Lamb={read:()=>sessionStorage.getItem('diary')||'',write:text=>{sessionStorage.setItem('diary',text);return true},hasSnapshot:()=>true,recoverSnapshot:()=>receiveBackup(sessionStorage.getItem('snapshot'))};
 });
 const open=dir=>p.goto(require('url').pathToFileURL(path.resolve('build',dir,'assets/index.html')).href);
 await open('previous');
 await p.evaluate(()=>{
   const members=[{id:'p',role:'爸爸',name:''},{id:'m',role:'妈妈',name:'小桃'}];
   const items=Array.from({length:84},(_,i)=>({id:i+1234,cat:i%3,author:members[i%2],title:'记录'+i,note:'这是一条旧记录'+i,type:i%3,cents:i%3?i*100:0,date:shift(current(),-Math.floor(i/7))+'-01'}));
   if(!commit({version:1,name:'咩咩',birth:'2024-01-01',active:'p',members,items}))throw Error('old save');
   sessionStorage.setItem('snapshot',native.read());
 });
 const state=()=>p.evaluate(()=>JSON.stringify([db,Array.from({length:12},(_,i)=>monthly(shift(current(),-i)))]));
 const old=await state();await open('check');assert.equal(await state(),old);
 await p.evaluate(()=>{if(!commit({...db,items:[]}))throw Error('simulation');go('mine')});
 await p.click('[data-a=updates]');await p.click('[data-a=recover]');await p.click('[data-a=restore]');
 await p.reload();assert.equal(await state(),old);
 console.log('PASS v1.3.0 -> v1.4.0 persistent bridge simulation, 84 records, members, creators, 12 totals and snapshot recovery');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
