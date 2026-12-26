const publisher='MIIBojANBgkqhkiG9w0BAQEFAAOCAY8AMIIBigKCAYEAqiMPatpfVByx2ih6New5uv3eNvzi5CRBenxsH94UHzwmj04l+nTSGTflDnVivxWZoe4ZiirBKKJy5GvCgXu7PjXgZU/l48rEKji97J4ZxhQVZdWilwKOIQMVcbKZaInUeTw4DnUK9Qq0avNtrT5cm27MuVz1sQ84qOuILgFhlv+SmNMWXT3z5Afqvb2RYRbKF6gg69qsFOz5runeU+bKmWobwD0/GARjt/L7frVRRcb0wCWaWtpNr9Te9oodzChvGWnZVEqS+A/5ltiQMJAm2XmxQYeBLft2PDU/yaNq3YWRl+Go6uifX9MSw5DHL4jTrCxNsoBD38mdlc87zAwxcLeB8vhQYhO4GsrUkBr3QYYR4QNIBKcWcuycIyL28OH0TjSe4qv82yBnekuarPPs84b7rOZ/4WKOQHPA+kZlJ4ZsQq0kbyXRInvVUzVlsOENDrXI+b98HIMxPZsNqJMlrW+46hvt82zdWts2TnPttflGG7Bi+AV33mH2emhVtLuPAgMBAAE=';
const utf=s=>new TextEncoder().encode(s);
const unpack=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
const hex=a=>Array.from(new Uint8Array(a),v=>v.toString(16).padStart(2,'0')).join('');
const sha=async d=>crypto.subtle.digest('SHA-256',d);
const response=(body,status=200,mime='text/plain')=>new Response(body,{status,headers:{'Content-Type':mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
const deny=()=>response('Access denied',403);
async function publish(req,bucket){
 const auth=req.headers.get('X-Release-Signature');
 if(!auth||auth.length!==512||Number(req.headers.get('Content-Length'))>16*1024*1024)return deny();
 const bytes=await req.arrayBuffer();
 const key=await crypto.subtle.importKey('spki',unpack(publisher),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
 if(!await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,unpack(auth),bytes))return deny();
 
 // The signed envelope binds the version, release notes, and package bytes.
 const cut=new Uint8Array(bytes).indexOf(10);
 if(cut<1||cut>30000)return deny();
 const info=JSON.parse(new TextDecoder().decode(bytes.slice(0,cut)));
 const apk=bytes.slice(cut+1);
 if(!Number.isSafeInteger(info.versionCode)||info.versionCode<4||info.packageName!=='cn.xiaoyang.footprints'||info.sha256!==hex(await sha(apk)))return deny();
 const last=await bucket.get('current');
 const before=last&&await last.json();
 if(before&&before.versionCode>=info.versionCode)return response(before.sha256===info.sha256?'already uploaded':'older version',before.sha256===info.sha256?200:409);
 const proof=await sha(await new Blob(['xiaoyang-reader-v1:',apk]).arrayBuffer());
 await bucket.put('packages/'+info.sha256,apk);
 await bucket.put('readers/'+info.versionCode,proof);
 const saved=await bucket.put('current',JSON.stringify(info),{onlyIf:last?{etagMatches:last.etag}:{etagDoesNotMatch:'*'}});
 return response(saved?'published':'conflict',saved?200:409);
}
// Optional sealed release for first publication. The ordinary signed upload
// validator still checks the publisher and APK before accepting it into R2.
const staged=null;
async function seedBucket(env,bucket){
 if(!staged||!env[staged.binding])return;
 const active=await bucket.get('current');
 if(active&&(await active.json()).versionCode>=staged.versionCode)return;
 const key=await crypto.subtle.importKey('raw',unpack(env[staged.binding]),'AES-GCM',false,['decrypt']);
 const body=await crypto.subtle.decrypt({name:'AES-GCM',iv:unpack(staged.iv)},key,unpack(staged.payload));
 const upload=new Request('https://internal.invalid/v1/publish',{method:'POST',headers:{'X-Release-Signature':staged.signature},body});
 const r=await publish(upload,bucket);
 if(!r.ok&&r.status!==409)throw Error('Staged update rejected');
}
export default {async fetch(req,env){
 try{
 const path=new URL(req.url).pathname,bucket=env.BUCKET;
 if(req.method!=='POST')return response('Private application update service',404);
 if(path==='/v1/publish')return await publish(req,bucket);
 if(!['/v1/check','/v1/download'].includes(path)||Number(req.headers.get('Content-Length'))>1024)return deny();
 const {version,time,nonce,proof}=await req.json();
 if(!Number.isSafeInteger(version)||!Number.isSafeInteger(time)||Math.abs(Date.now()-time)>600000||!/^[a-f0-9]{32}$/.test(nonce)||typeof proof!=='string'||proof.length!==44)return deny();
 if(staged&&version>=4&&version<=staged.versionCode){
   try{await seedBucket(env,bucket)}catch(e){console.error('Unable to stage the signed release')}
 }
 const k=await bucket.get('readers/'+version);
 const seeds=[['XY_RELEASE','XY_APK_'],['XY_NEXT','XY_NEW_']]
   .filter(([name])=>env[name]).map(([name,prefix])=>({info:JSON.parse(env[name]),prefix}))
   .sort((a,b)=>b.info.versionCode-a.info.versionCode);
 async function packageBytes(seed){
   const bytes=unpack(Array.from({length:seed.info.parts},(_,i)=>env[seed.prefix+i]).join(''));
   if(hex(await sha(bytes))!==seed.info.sha256)throw Error('Release file mismatch');
   return bytes;
 }
 let meta=seeds[0]?.info,secret;
 // Previously staged installations may predate the first write to R2.
 if(!k&&env['XY_READER_'+version])secret=unpack(env['XY_READER_'+version]);
 if(!k&&!secret){
   const reader=seeds.find(s=>s.info.versionCode===version);
   if(!reader)return deny();
   secret=await sha(await new Blob(['xiaoyang-reader-v1:',await packageBytes(reader)]).arrayBuffer());
 }
 const key=await crypto.subtle.importKey('raw',(secret||await k.arrayBuffer()),{name:'HMAC',hash:'SHA-256'},false,['verify']);
 if(!await crypto.subtle.verify('HMAC',key,unpack(proof),utf([path,version,time,nonce].join('\n'))))return deny();
 const active=await bucket.get('current');
 if(active){
   const remote=await active.json();
   if(!meta||remote.versionCode>meta.versionCode){meta=remote;}
 }
 if(!meta)return deny();
 if(path==='/v1/check')return response(JSON.stringify(meta),200,'application/json; charset=utf-8');
 if(meta===seeds[0]?.info)return response(await packageBytes(seeds[0]),200,'application/vnd.android.package-archive');
 const file=await bucket.get('packages/'+meta.sha256);
 return response(file.body,200,'application/vnd.android.package-archive');
 }catch(e){return deny()}
}};
