// Sign locally. Commit the package, latest.json and latest.signed together.
const fs = require('node:fs');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
let json = fs.readFileSync('releases/latest.json');
const m = JSON.parse(json);
assert.equal(m.packageName, 'cn.xiaoyang.footprints');
assert.match(m.versionName, /^\d+\.\d+\.\d+$/);
assert.match(m.releaseDate, /^\d{4}-\d\d-\d\d$/);
assert.equal(m.file, 'xiaoyang-' + m.versionName + '-' + m.releaseDate + '.apk');
const apk = fs.readFileSync('releases/' + m.file);
if(m.size!=null)assert.equal(m.size,apk.length);
assert(apk.length <= 16*1024*1024 && json.length+384 <= 65536);
assert.equal(crypto.createHash('sha256').update(apk).digest('hex'), m.sha256);
const pub = fs.readFileSync('app/src/ReleaseChannel.java','utf8').match(/PUBLISHER="([^"]+)"/)[1];
const key = crypto.createPrivateKey(fs.readFileSync('.signing/publisher.pem'));
// v1.6.0 reads a raw 384-byte signature. Keep the file recognizable as binary
// to text-detecting transports by varying only trailing JSON whitespace.
let sig = crypto.sign('sha256', json, key);
for (let n=0; !sig.includes(0) && n<32; n++) {
  json = Buffer.concat([json, Buffer.from('\n')]);
  sig = crypto.sign('sha256', json, key);
}
assert(sig.includes(0) && json.length + sig.length <= 65536);
assert.deepEqual(JSON.parse(json), m);
assert.equal(sig.length, 384);
assert(crypto.verify('sha256', json, {key:Buffer.from(pub,'base64'),format:'der',type:'spki'}, sig));
fs.writeFileSync('releases/latest.json', json);
fs.writeFileSync('releases/latest.signed', Buffer.concat([sig,json]));
