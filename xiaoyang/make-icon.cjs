const sharp = require('sharp'),fs=require('fs');
const art=fs.readFileSync('app/assets/sheep.svg','utf8')
 .replace('0 0 200 200','-34 -39 268 268')
 .replace('<g stroke=', '<rect x="-34" y="-39" width="268" height="268" rx="58" fill="#a6edd7"/><g stroke=');
sharp(Buffer.from(art),{density:300}).resize(432,432).png().toFile('app/res/drawable/icon.png');
