// Offline build step. Model in the APK is prebuilt. No network used by the app.
const fs=require('node:fs'),crypto=require('node:crypto');
const root='https://storage.googleapis.com/tfjs-models/tfjs/mobilenet_v1_0.25_224/';
const seq=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a);
const groups=[
 [443,809,909,910,...seq(923,957),...seq(959,965),968,987],
 [417,429,430,436,515,522,574,575,671,672,703,722,768,797,805,814,843,852,865,890,...seq(970,981),984,985,986],
 [418,453,454,563,709,710,917,918,921,526,549],
 [520,697,721,750],
 // Neutral examples help reject photos with no clear activity.
 [608,650,423,439,478,538,552,559,560,584,598,603,636,655,658,668,681,689,720,737,765,779,785,791,804,841,850,854,861,885,896,898,903,904,905,906,911,919,920,982,998]
];
async function read(file,cache){
 if(!fs.existsSync(cache)){
  const res=await fetch(root+file);if(!res.ok)throw Error(file);
  fs.writeFileSync(cache,Buffer.from(await res.arrayBuffer()));
 }
 return fs.readFileSync(cache)
}
async function pack(){
 fs.mkdirSync('build/mobile',{recursive:true});
 const model=JSON.parse(await read('model.json','build/mob-model.json')),t={};
 for(const g of model.weightsManifest){
  const buf=await read(g.paths[0],'build/mobile/'+g.paths[0]);
  let offset=0;
  for(const w of g.weights){
   const n=w.shape.reduce((a,b)=>a*b);
   t[w.name]=Float32Array.from({length:n},(_,i)=>buf.readFloatLE(offset+i*4));offset+=4*n
  }
  if(offset!==buf.length)throw Error('wrong weights')
 }
 const conv=model.modelTopology.model_config.config.layers.filter(l=>l.class_name.includes('Conv'));
 const layers=conv.map(({name,config:c})=>{
  const depth=name.startsWith('conv_dw'),head=name==='conv_preds',bn=name+'_bn/';
  let w=t[name+(depth?'/depthwise_kernel':'/kernel')],n=depth?t[bn+'beta'].length:c.filters;
  const labels=groups.flat();
  if(head){
   const all=w;n=labels.length;
   w=Float32Array.from({length:256*n},(_,i)=>all[Math.floor(i/n)*1000+labels[i%n]]);
  }
  const coef=Buffer.alloc(n*8),q=Buffer.alloc(w.length);
  for(let j=0;j<n;j++){
   const k=head?1:t[bn+'gamma'][j]/Math.sqrt(t[bn+'moving_variance'][j]+.001);
   const bias=head?t[name+'/bias'][labels[j]]:t[bn+'beta'][j]-t[bn+'moving_mean'][j]*k;
   let max=0;
   for(let i=j;i<w.length;i+=n)max=Math.max(max,Math.abs(w[i]));
   const scale=(max||1)/127;
   coef.writeFloatLE(scale*k,j*8);coef.writeFloatLE(bias,j*8+4);
   for(let i=j;i<w.length;i+=n)q.writeInt8(Math.round(w[i]/scale),i);
  }
  return [depth?1:0,c.kernel_size[0],c.strides[0],n,coef.toString('base64'),q.toString('base64')];
 });
 if(layers.length!==28)throw Error('model changed');
 const js='// TensorFlow MobileNet v1 0.25, quantized subset. See mobilenet-LICENSE.txt\nwindow.albumWeights='+JSON.stringify({layers,groups})+';\n';
 fs.writeFileSync('app/assets/weights.js',js);
 console.log('Model bytes',js.length,crypto.createHash('sha256').update(js).digest('hex'))
}
pack().catch(e=>{console.error(e);process.exitCode=1})
