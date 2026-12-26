'use strict';
let photoFilter={kind:'recent'},photoLimit=36,photoDraft=[],viewing='',savingPhoto=false;
const cameraArt=`<svg class="camera" viewBox="0 0 100 100" aria-hidden="true">
<g transform="rotate(-7 50 50)" stroke="#833f53" stroke-width="3.4" stroke-linejoin="round">
<rect x="19" y="22" width="17" height="13" rx="5" fill="#ffcc69"/>
<path fill="#fff5eb" d="M13 43Q13 29 26 29H39L45 20Q47 17 51 17H65Q69 17 71 21L76 30Q88 31 88 42V69Q88 82 75 82H26Q13 82 13 69Z"/>
<path fill="#ff95a7" d="M13 46H88V69Q88 82 75 82H26Q13 82 13 69Z"/>
<circle cx="51" cy="55" r="23" fill="#fff6dd"/><circle cx="51" cy="55" r="15" fill="#7accce"/>
<path fill="#fff" stroke="none" d="M51 63C31 50 47 45 51 51C56 44 70 51 51 63Z"/><circle cx="77" cy="39" r="3" fill="#ffcd62"/></g></svg>`;
function photos(){return db.photos||[]}
function recentStart(){
 const d=new Date();d.setDate(d.getDate()-29);return iso(d);
}
function isRecent(p){return p.date>=recentStart()&&p.date<=today()}
function albumEntry(){
 return btn('album',cameraArt+'<b>相册'+ic('right',15)+'</b><small>近期 '+photos().filter(isRecent).length+' 张</small>','albumCard','成长相册');
}
function stageAt(date){
 if(!db.birth)return '';
 if(date<db.birth)return '出生前';
 const born=new Date(db.birth+'T12:00:00'),at=new Date(date+'T12:00:00');
 const m=(at.getFullYear()-born.getFullYear())*12+at.getMonth()-born.getMonth()-(at.getDate()<born.getDate()?1:0);
 return m<3?'0–2 个月':m<6?'3–5 个月':m<12?'6–11 个月':Math.floor(m/12)+' 岁';
}
function albumList(){
 const f=photoFilter;
 return photos().filter(p=>f.kind==='all'||(f.kind==='recent'&&isRecent(p))||
  (f.kind==='range'&&p.date>=f.start&&p.date<=f.end)||(f.kind==='stage'&&stageAt(p.date)===f.value)||
  (f.kind==='month'&&p.date.slice(0,7)===f.value))
  .sort((a,b)=>b.date.localeCompare(a.date)||b.added-a.added);
}
function albumPage(){
 const list=albumList(),f=photoFilter;
 const title=f.kind==='recent'?'近 30 天':f.kind==='all'?'全部照片':f.kind==='range'?f.start+' 至 '+f.end:f.kind==='month'?monthText(f.value):f.value;
 let last='',grid='';
 for(const p of list.slice(0,photoLimit)){
  const m=p.date.slice(0,7);
  if(last!==m){grid+='</div><h2 class="monthLabel">'+monthText(m)+'</h2><div class="photoGrid">';last=m}
  grid+=btn('picView:'+p.id,`<img data-photo="${p.id}" alt="查看照片"><b>${p.date.slice(5).replace('-',' 月 ')} 日</b><small>${source(p)}</small>`,'photoTile');
 }
 return `<div class="wrap sub album"><div class="bar title">${btn('home',ic('left'),'icon','回到首页')}<h1>成长相册</h1>${btn('picAdd',ic('plus'),'icon','添加照片')}</div>
 <div class="albumBanner">${cameraArt}<div><strong>${esc(db.name||'小宝贝')}的时光</strong><p>按拍摄日期，收藏每一次长大</p></div>${btn('picAdd','存照片','savePic')}</div>
 <div class="tabs albumTabs">${[['recent','近30天'],['month','按月'],['stage','阶段'],['range','日期'],['all','全部']].map(([k,t])=>btn('picFilter:'+k,t,f.kind===k?'on':'')).join('')}</div>
 <div class="bar photoCount"><span>${esc(title)}</span><span>${list.length} 张</span></div>
 ${list.length?'<div>'+grid+'</div>'+(list.length>photoLimit?btn('picMore','加载更多','primary'):''):`<section class="photoEmpty">${cameraArt}<h2>${photos().length?'这段时间还没有照片':'第一张照片，从这里开始'}</h2><p>${photos().length?'试试其他月份或时间段':'从手机相册选取，存下宝宝的成长瞬间'}</p>${photos().length?btn('picFilter:all','查看全部 '+photos().length+' 张','link'):btn('picAdd','选择照片','link')}</section>`}</div>`;
}
function changePhotos(f){
 photoFilter=f;photoLimit=36;refresh();window.scrollTo(0,0)
}
function albumFilter(kind){
 const f=photoFilter;
 if(kind==='stage'){
  if(!db.birth)return sheet('stage','按成长阶段查看','请先填写宝宝生日，照片会按拍摄时的年龄自动分组。'+btn('profile','填写宝宝生日','primary'));
  const groups=new Map();
  for(const p of photos().slice().sort((a,b)=>b.date.localeCompare(a.date))){
   const s=stageAt(p.date);groups.set(s,(groups.get(s)||0)+1)
  }
  return sheet('stage','按成长阶段查看',Array.from(groups,([s,n])=>btn('picStage:'+s,'<b class="grow">'+s+'</b><small>'+n+' 张</small>'+arrow,'row')).join('')||'存入照片后会自动按年龄分组')
 }
 if(kind==='month'){
  const months=[...new Set(photos().map(p=>p.date.slice(0,7)))].sort().reverse();
  return sheet('picMonth','按月查看',`<form><label>拍摄月份<input name="month" type="month" max="${current()}" required value="${f.kind==='month'?f.value:current()}"></label><button class="primary">查看这个月</button></form><div class="monthsList">${months.map(m=>btn('picMonth:'+m,monthText(m),'month')).join('')}</div>`)
 }
 if(kind==='range')return sheet('picRange','按拍摄日期查看',`<form><label>开始日期<input name="start" type="date" max="${today()}" required value="${f.start||recentStart()}"></label><label>结束日期<input name="end" type="date" max="${today()}" required value="${f.end||today()}"></label><button class="primary">查看照片</button></form>`);
 changePhotos({kind})
}
// Only request visible images. Discard replies if the user has already left the view.
const imageQueue=[];
let loadingImages=false;
async function pumpImages(){
 if(loadingImages)return;
 loadingImages=true;
 while(imageQueue.length){
  const el=imageQueue.shift();
  if(!el.isConnected)continue;
  try{
   const id=el.dataset.photo,p=photos().find(p=>p.id===id);
   const src=native?'data:image/jpeg;base64,'+await request((linkMode===2?'remote':'local')+(el.classList.contains('fullPic')?'Full':'Thumb'),id):p.preview;
   if(el.isConnected&&src)el.src=src;
  }catch(e){el.alt='暂时无法读取'}
 }
 loadingImages=false;
}
let photoObserver;
function loadPictures(root){
 if(root===main&&photoObserver)photoObserver.disconnect();
 for(const el of root.querySelectorAll('[data-photo]')){
  if(el.classList.contains('fullPic')||!window.IntersectionObserver)imageQueue.unshift(el);
  else{
   if(!photoObserver)photoObserver=new IntersectionObserver(entries=>{
    for(const e of entries)if(e.isIntersecting){photoObserver.unobserve(e.target);imageQueue.push(e.target)}
    pumpImages()
   },{rootMargin:'150px'});
   photoObserver.observe(el)
  }
 }
 pumpImages()
}
function photoView(id){
 const list=albumList(),index=list.findIndex(p=>p.id===id),p=list[index];
 if(!p)return;
 viewing=id;
 sheet('picView','照片详情',`<img class="fullPic" data-photo="${id}" alt="正在读取照片">
 <div class="bar picNav">${index?btn('picView:'+list[index-1].id,ic('left'),'icon','上一张'):'<span></span>'}${index+1} / ${list.length}${index+1<list.length?btn('picView:'+list[index+1].id,ic('right'),'icon','下一张'):'<span></span>'}</div>
 <h2>${p.date}　${ageAt(p.date)}</h2><p class="picNote">${esc(p.note)}</p><p class="picBy">${source(p)} · ${esc(new Date(p.added).toLocaleString('zh-CN'))} 存入</p>
 <div class="buttons">${btn('picRemove','删除','danger')+btn('picEdit','编辑','primary')}</div>`);
 loadPictures(overlay)
}
function photoForm(rows,editing=false){
 photoDraft=rows;
 sheet(editing?'picEdit':'picNew',editing?'编辑照片':'存入 '+rows.length+' 张照片',`<form>
 <p class="picBy">存放者 · ${esc(who(editing?rows[0].author:me()))}</p>
 ${editing?'':'<p class="notice">请核对拍摄日期。无法识别时默认今天。相册保存高清副本，请保留原片。</p>'}
 ${rows.map((p,i)=>`<label class="picInput"><img ${editing?'data-photo="'+p.id+'"':'src="'+p.thumb+'"'} alt="">拍摄日期<input type="date" name="date${i}" min="1900-01-01" max="${today()}" required value="${validDate(p.date)&&p.date<=today()?p.date:today()}"></label>
 <label><input name="note${i}" maxlength="150" placeholder="写一句照片故事（选填）" value="${esc(p.note||'')}"></label>`).join('')}
 <button class="primary">${editing?'保存修改':'保存到相册'}</button></form>`);
 if(editing)loadPictures(overlay);
}
window.onPickedPhotos=raw=>{
 if(page!=='album'||dialog)return;
 toast('');
 const {rows,skipped}=JSON.parse(raw),seen=new Set(photos().map(p=>p.id));
 const fresh=rows.filter(p=>!seen.has(p.id)&&seen.add(p.id));
 if(fresh.length)photoForm(fresh);
 if(skipped||fresh.length!==rows.length)toast('已跳过 '+(skipped+rows.length-fresh.length)+' 张重复、无法读取或超出 12 张的照片');
};
function pickPhotos(){
 if(needRole)return showFamily();
 if(native)return native.pickPhotos();
 const picker=document.createElement('input');picker.type='file';picker.accept='image/*';picker.multiple=true;
 picker.onchange=async()=>{
  const rows=[];
  for(const file of [...picker.files].slice(0,12)){
   try{
    const url=URL.createObjectURL(file),im=new Image();im.src=url;
    try{await im.decode()}finally{URL.revokeObjectURL(url)}
    const c=document.createElement('canvas'),scale=Math.min(1,1200/Math.max(im.width,im.height));
    c.width=Math.max(1,Math.round(scale*im.width));c.height=Math.max(1,Math.round(scale*im.height));c.getContext('2d').drawImage(im,0,0,c.width,c.height);
    const thumb=c.toDataURL('image/jpeg',.86),bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(thumb));
    const id=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
    rows.push({id,thumb,date:today()});
   }catch(e){}
  }
  window.onPickedPhotos(JSON.stringify({rows,skipped:picker.files.length-rows.length}))
 };
 picker.click()
}
async function photoSubmit(f){
 if(dialog==='picRange'){
  if(f.start>f.end)return toast('开始日期不能晚于结束日期');
  return changePhotos({kind:'range',start:f.start,end:f.end})
 }
 if(dialog==='picMonth')return changePhotos({kind:'month',value:f.month});
 if(savingPhoto||busy||joining)return;
 savingPhoto=true;
 const editing=dialog==='picEdit',rows=photoDraft,author={...me()},now=Date.now();
 try{
  const added=rows.map((p,i)=>({
   ...(editing?p:{id:p.id,added:now,author,...(native?{}:{preview:p.thumb})}),
   date:f['date'+i],note:f['note'+i].trim()
  }));
  if(added.some(p=>!validDate(p.date)||p.date>today()))return toast('请核对拍摄日期');
  if(native&&!editing){
   for(const [i,p] of added.entries()){
    $('.sheet .primary').textContent='正在保存 '+(i+1)+' / '+added.length;
    if(await request(linkMode===2?'remoteSave':'localSave',p.id)!=='ok')throw Error()
   }
  }
  if(await commit({...db,photos:[...added,...photos().filter(p=>!editing||p.id!==added[0].id)]})){
   const visible=albumList();
   if(added.some(p=>!visible.includes(p))){
    const dates=added.map(p=>p.date).sort();
    photoFilter={kind:'range',start:dates[0],end:dates[dates.length-1]};photoLimit=36;
   }
   photoDraft=[];refresh();window.scrollTo(0,0);toast(editing?'修改已保存':'已存入 '+added.length+' 张照片')
  }
 }catch(e){toast('照片保存失败，请检查手机空间和共享连接')}
 finally{savingPhoto=false;if(dialog==='picNew')$('.sheet .primary').textContent='保存到相册'}
}
async function photoAction(a,v){
 const p=photos().find(x=>x.id===viewing);
 switch(a){
 case 'picFilter':return albumFilter(v);
 case 'picStage':return changePhotos({kind:'stage',value:v});
 case 'picMonth':return changePhotos({kind:'month',value:v});
 case 'picMore':photoLimit+=36;render();return;
 case 'picAdd':return pickPhotos();
 case 'picView':return photoView(v);
 case 'picEdit':return photoForm([p],true);
 case 'picRemove':return sheet('picRemove','从成长相册删除？','这张照片将从家庭相册中移除。手机系统相册中的原片不受影响。<div class="buttons">'+btn('picView:'+p.id,'取消')+btn('picDelete','确认删除','danger')+'</div>');
 case 'picDelete':if(await commit({...db,photos:photos().filter(x=>x.id!==viewing)})){refresh();toast('已从相册删除')}break;
 }
}
