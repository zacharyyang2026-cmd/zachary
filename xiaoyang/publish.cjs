// Sign locally. Commit the package, latest.json and latest.signed together.
const fs = require('node:fs');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const json = fs.readFileSync('releases/latest.json');
const m = JSON.parse(json);
assert.equal(m.packageName, 'cn.xiaoyang.footprints');
assert.match(m.versionName, /^\d+\.\d+\.\d+$/);
assert.match(m.releaseDate, /^\d{4}-\d\d-\d\d$/);
assert.equal(m.file, 'xiaoyang-' + m.versionName + '-' + m.releaseDate + '.apk');
const apk = fs.readFileSync('releases/' + m.file);
assert(apk.length <= 16*1024*1024 && json.length+384 <= 65536);
assert.equal(crypto.createHash('sha256').update(apk).digest('hex'), m.sha256);
const pub = fs.readFileSync('app/src/ReleaseChannel.java','utf8').match(/PUBLISHER="([^"]+)"/)[1];
const sig = crypto.sign('sha256', json, fs.readFileSync('.signing/publisher.pem'));
assert.equal(sig.length, 384);
assert(crypto.verify('sha256', json, {key:Buffer.from(pub,'base64'),format:'der',type:'spki'}, sig));
fs.writeFileSync('releases/latest.signed', Buffer.concat([sig,json]));
