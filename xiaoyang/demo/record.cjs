const {chromium}=require('playwright'),{spawn}=require('child_process'),{once}=require('events'),path=require('path');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 let encoder;
 try{
  const p=await browser.newPage({viewport:{width:1600,height:900},locale:'zh-CN'});
  p.on('pageerror',console.error);
  await p.goto(require('url').pathToFileURL(path.resolve('dist/小羊足迹-电脑验收演示.html')).href);
  await p.waitForSelector('.menu button');
  await p.waitForTimeout(400);
  await p.screenshot({path:'dist/电脑演示预览.png'});
  const duration=await p.evaluate(()=>tasks.reduce((a,t)=>a+t[1],0));
  encoder=spawn('.tools/encoder/package/ffmpeg.exe',['-y','-loglevel','error','-f','image2pipe','-framerate','20','-vcodec','mjpeg','-i','pipe:0','-an','-vcodec','libx264','-threads','3','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart','dist/小羊足迹-验收演示.mp4'],{windowsHide:true,stdio:['pipe','ignore','inherit']});
  const exit=once(encoder,'exit');
  await p.evaluate(()=>start());
  let tick=0,images=0;
  const t=Date.now();
  while(Date.now()-t<duration+3000){
    const pic=await p.screenshot({type:'jpeg',quality:95});
    images++;
    while(tick*50<Date.now()-t){
     if(!encoder.stdin.write(pic))await once(encoder.stdin,'drain');
     tick++
    }
    if(tick*50>Date.now()-t+10)await p.waitForTimeout(tick*50-(Date.now()-t)-10);
  }
  console.log('Ended:',await p.evaluate(()=>[done,model().state()]),'Frames:',tick,'Screens:',images);
  encoder.stdin.end();
  if((await exit)[0]!==0)throw Error('ffmpeg failed');
 }finally{if(encoder&&!encoder.stdin.destroyed)encoder.stdin.end();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
