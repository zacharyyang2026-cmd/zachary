const crypto=require('node:crypto'),fs=require('node:fs');
const meta=require('./releases/latest.json');
const base='https://xiaoyang-update-zy26.nativejewel32.chatgpt.site';
async function publish(){
 const apk=fs.readFileSync('releases/'+meta.file);
 if(meta.sha256!==crypto.createHash('sha256').update(apk).digest('hex'))throw Error('Wrong APK for this manifest');
 const bytes=Buffer.concat([Buffer.from(JSON.stringify(meta)+'\n'),apk]);
 const signature=crypto.sign('sha256',bytes,fs.readFileSync('.signing/publisher.pem')).toString('base64');
 const response=await fetch(base+'/v1/publish',{method:'POST',redirect:'error',headers:{'X-Release-Signature':signature,'Content-Type':'application/octet-stream'},body:bytes});
 if(!response.ok||!['published','already uploaded'].includes(await response.text()))throw Error('Private update publication failed: HTTP '+response.status);
 console.log('Published',meta.file);
}
publish().catch(e=>{console.error(e.message);process.exitCode=1});
