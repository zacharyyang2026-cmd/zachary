'use strict';
// Convolutions with folded batch normalization. Only a 224px RGB crop is
// sent to the local worker. Neither the name nor the photo leaves this device.
function sceneNetwork(model){
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const layers=model.layers.map(([depth,k,stride,n,stats,weights])=>{
  const s=new DataView(bytes(stats).buffer),w=new Int8Array(bytes(weights).buffer);
  const f=Float32Array.from(w,(x,i)=>x*s.getFloat32(i%n*8,true));
  const bias=Float32Array.from({length:n},(_,i)=>s.getFloat32(i*8+4,true));
  return {depth,k,stride,n,f,bias}
 });
 return rgba=>{
  let size=224,channels=3,x=new Float32Array(size*size*channels);
  for(let i=0,j=0;i<rgba.length;i+=4){x[j++]=rgba[i]/127.5-1;x[j++]=rgba[i+1]/127.5-1;x[j++]=rgba[i+2]/127.5-1}
  for(const [index,{depth,k,stride,n,f,bias}] of layers.entries()){
   const head=index===layers.length-1;
   if(head){
    const pool=new Float32Array(channels);
    for(let i=0;i<x.length;i++)pool[i%channels]+=x[i]/(size*size);
    x=pool;size=1;
   }
   const side=size/stride,out=new Float32Array(side*side*n),pad=k===3&&stride===1?1:0;
   for(let row=0,base=0;row<side;row++)for(let col=0;col<side;col++,base+=n){
    out.set(bias,base);
    for(let r=0;r<k;r++)for(let c=0;c<k;c++){
     const y=row*stride+r-pad,z=col*stride+c-pad;
     if(y<0||z<0||y>=size||z>=size)continue;
     const src=(y*size+z)*channels;
     if(depth){
      const off=(r*k+c)*n;
      for(let j=0;j<n;j++)out[base+j]+=x[src+j]*f[off+j];
     }else{
      let off=(r*k+c)*channels*n;
      for(let i=0;i<channels;i++,off+=n){
       const a=x[src+i];if(!a)continue;
       for(let j=0;j<n;j++)out[base+j]+=a*f[off+j]
      }
     }
    }
    if(!head)for(let j=base;j<base+n;j++)out[j]=Math.min(6,Math.max(0,out[j]))
   }
   x=out;channels=n;size=side;
  }
  let i=0;
  return model.groups.flatMap((group,g)=>group.map(id=>({id,g,score:x[i++]}))).sort((a,b)=>b.score-a.score);
 }
}
function sceneSuggestion(scores){
 const best=scores[0];
 if(best.id===697&&!scores.slice(0,3).some(t=>t.id===520||t.id===721)){
  if(scores.slice(0,5).filter(t=>t.g===0).length>=3)return 'meal';
  return '';
 }
 if(best.g===4||best.score<8.3)return '';
 if(best.g===0&&best.score<9&&scores.slice(0,4).some(t=>t.g===2||t.g===1))return '';
 const other=scores.find(t=>t.g!==best.g);
 if(best.score-other.score<.6)return '';
 return ['meal','play','study','sleep'][best.g]
}
let workerInit=null,sceneSerial=0,localInference=null;
function startSceneWorker(){
 if(workerInit)return workerInit;
 workerInit=new Promise((resolve,reject)=>{
  function start(){
   try{
    const code='const infer=('+sceneNetwork.toString()+')('+JSON.stringify(window.albumWeights)+');onmessage=e=>postMessage({id:e.data.id,scores:infer(e.data.pixels)})';
    const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
    const w=new Worker(url);URL.revokeObjectURL(url);resolve(w)
   }catch(e){reject(e)}
  }
  if(window.albumWeights)return start();
  const tag=document.createElement('script');tag.src='weights.js';tag.onload=start;tag.onerror=reject;document.head.appendChild(tag)
 });
 return workerInit
}
async function recognizeScene(img){
 await img.decode();
 const canvas=document.createElement('canvas');canvas.width=canvas.height=224;
 const ctx=canvas.getContext('2d'),w=img.naturalWidth,h=img.naturalHeight,s=Math.min(w,h);
 ctx.drawImage(img,(w-s)/2,(h-s)/2,s,s,0,0,224,224);
 const pixels=ctx.getImageData(0,0,224,224).data,id=++sceneSerial;
 try{
 const worker=await startSceneWorker();
 return await new Promise((resolve,reject)=>{
  const failed=()=>done();
  function done(e){
   if(e&&e.data.id!==id)return;
   clearTimeout(timer);worker.removeEventListener('message',done);worker.removeEventListener('error',failed);
   if(e)resolve(sceneSuggestion(e.data.scores));else reject(Error('scene timeout'))
  }
  const timer=setTimeout(done,8000);
  worker.addEventListener('error',failed);worker.addEventListener('message',done);worker.postMessage({pixels,id});
 })
 }catch(e){
  if(!window.albumWeights)throw e;
  if(!localInference)localInference=sceneNetwork(window.albumWeights);
  await new Promise(r=>setTimeout(r,0));return sceneSuggestion(localInference(pixels))
 }
}
