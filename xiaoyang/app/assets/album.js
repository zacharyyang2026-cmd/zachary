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

let albumTopic='any';
const topics={
 any:['全部','#fce0d0',`<rect x="7" y="6" width="22" height="24" rx="4" fill="#fff" transform="rotate(-12 18 18)"/><rect x="10" y="7" width="23" height="24" rx="4" fill="#fff5db" transform="rotate(7 21 19)"/><path d="M21 25Q8 16 16 13Q19 12 21 16Q26 10 29 16Q31 20 21 25" fill="#ff826c"/>`],
 meal:['吃饭','#ffedcb',`<path d="M6 20Q5 13 10 13Q11 8 16 9Q20 4 24 10Q31 10 30 19" fill="white"/><path d="M4 18H32Q31 27 23 29V31H13V29Q5 26 4 18Z" fill="#ffa956"/><path d="M14 22v1m8-1v1m-6 2q2 2 4 0M24 14l5-11m-2 11 7-9"/>`],
 play:['游玩','#d7eee1',`<path d="M18 4Q22 8 30 8Q29 22 17 26Q9 21 6 12Z" fill="#ff9073"/><path d="M18 4L17 26L6 12Z" fill="#ffe178"/><path d="M6 12L30 8L17 26Z" fill="#79cfc4"/><path d="M17 26C31 22 24 35 13 31L9 28L8 34L13 31"/>`],
 study:['学习','#dfeaff',`<path d="M3 9Q11 6 18 12Q23 6 33 9V29Q25 26 18 31Q10 26 3 29Z" fill="#83b7fa"/><path d="M5 6Q12 4 18 9Q24 4 31 6V25Q23 23 18 28Q13 23 5 25Z" fill="#fffdf2"/><path d="M18 10V27M9 12l5 1M9 17l5 1M22 13l5-1M22 18l5-1"/>`],
 sleep:['睡觉','#ede3fc',`<path d="M22 5A13 13 0 1 0 32 22Q11 26 22 5Z" fill="#ffd770"/><path d="M28 4v9m-4-5h8M11 18q2 2 4 0"/>`],
 daily:['日常','#ffe1e9',`<path d="M18 9C23 -3 34 6 27 13C40 14 34 28 25 24C26 37 11 36 12 25C1 31 -1 15 9 14C2 5 15 0 18 9Z" fill="#ff98b1"/><circle cx="18" cy="18" r="6" fill="#fff092"/>`]
};
function topicArt(k){
 return `<svg viewBox="0 0 36 36" fill="none" stroke="#623f35" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${topics[k][2]}</svg>`
}
function noteTopic(note){
 if(/吃|饭|面条|用餐|辅食|喝奶|早餐|午餐|晚餐|水果|草莓|蛋糕|奶瓶|好香|美食|饺子/.test(note))return 'meal';
 if(/学习|看书|读|绘本|画画|涂鸦|写字|拼图|认字|数数|上课|积木|钢琴|蜡笔/.test(note))return 'study';
 if(/睡|午休|入梦|晚安|打盹|做梦|哈欠/.test(note))return 'sleep';
 if(/玩|游|公园|出门|旅行|动物园|散步|郊外|秋千|沙滩|海边|露营|野餐|踏青|花田/.test(note))return 'play';
 return ''
}
function topicOf(p){return p.topic||noteTopic(p.note)||'daily'}
function topicBadge(p){
 const k=topicOf(p);
 return `<span class="picTag" style="--chip:${topics[k][1]}">${topicArt(k)}${topics[k][0]}</span>`
}
function topicChoice(k,active,action){
 const label=topics[k][0];
 return btn(action+':'+k,`<span style="--chip:${topics[k][1]}">${topicArt(k)}</span>${label}`,active===k?'picked':'',label)
}
function albumList(){
 const f=photoFilter;
 return photos().filter(p=>(albumTopic==='any'||topicOf(p)===albumTopic)&&
  (f.kind==='all'||(f.kind==='recent'&&isRecent(p))||
  (f.kind==='range'&&p.date>=f.start&&p.date<=f.end)||(f.kind==='stage'&&stageAt(p.date)===f.value)||
  (f.kind==='month'&&p.date.slice(0,7)===f.value)))
  .sort((a,b)=>b.date.localeCompare(a.date)||b.added-a.added);
}
function timeName(){
 const f=photoFilter;
 return f.kind==='recent'?'近 30 天':f.kind==='all'?'全部时间':f.kind==='range'?f.start+' 至 '+f.end:f.kind==='month'?monthText(f.value):f.value
}
const sprig=`<svg viewBox="0 0 44 44" fill="none" stroke="#46876a" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M9 42Q24 30 23 20M15 36Q4 36 4 25Q16 25 15 36M18 33Q33 36 36 26Q24 23 18 33" fill="#9ad68a"/><path d="M24 8C30 -3 41 8 33 14C46 19 34 29 28 22C25 36 13 25 17 19C4 21 7 7 16 11C12 3 23 -2 24 8Z" fill="white" stroke="#ae7045"/><circle cx="24" cy="15" r="5" fill="#ffcf49" stroke="#c6762f"/></svg>`;
function photoTile(p,lead){
 const when=p.date.slice(5).replace('-','.');
 return btn('picView:'+p.id,`<span class="photoFrame"><img data-photo="${p.id}" alt="${esc(p.note||'查看照片')}">${topicBadge(p)}
 <span class="dateInk">${when}</span></span>
 <span class="picLabel"><b>${esc(p.note||ageAt(p.date)||topics[topicOf(p)][0]+'的瞬间')}</b><small>${source(p)}</small></span>
 ${lead?'<i class="tape"></i><i class="paperFlower">'+sprig+'</i>':''}`,'photoTile'+(lead?' leadPic':''))
}
function timeButton(){
 const range=photoFilter.kind==='range';
 const label=range?'<span class="timeRange">自 '+esc(photoFilter.start)+'<br>至 '+esc(photoFilter.end)+'</span>':ic('cal',16)+esc(timeName());
 return btn('picTime',label+ic('down',14),'timeChoice','筛选时间')
}
function albumPage(){
 const list=albumList(),groups=new Map();
 for(const p of list.slice(0,photoLimit)){
  const m=p.date.slice(0,7);if(!groups.has(m))groups.set(m,[]);groups.get(m).push(p)
 }
 const grid=Array.from(groups,([m,rows])=>`<section class="albumMonth">
 <div class="monthLabel"><strong>${+m.slice(5)}<em>月</em></strong><span>${m.slice(0,4)}</span><i></i></div>
 <div class="photoGrid">${rows.map((p,i)=>photoTile(p,(i===0&&rows.length!==2)||(i===rows.length-1&&rows.length%2===0&&rows.length!==2))).join('')}</div></section>`).join('');
 return `<div class="wrap sub album"><div class="albumPlay">${playArt}
 <div class="bar title">${btn('home',ic('left'),'icon','回到首页')}<h1>成长相册</h1>${btn('picAdd',ic('plus',18)+'存照片','savePic','添加照片')}</div>
 <div class="sceneTopics">${Object.keys(topics).map(k=>topicChoice(k,albumTopic,'picTopic')).join('')}</div>
 <div class="bar photoCount">${timeButton()}<button type="button" class="pasture" data-a="picPlay" aria-label="和小羊捉迷藏"><picture><source media="(prefers-reduced-motion: reduce)" srcset="grazing.svg#still"><img src="grazing.svg" alt="" draggable="false"></picture></button><span>${albumTopic==='any'?'':topics[albumTopic][0]+' · '}${list.length} 张</span></div></div>
 ${list.length?grid+(list.length>photoLimit?btn('picMore','加载更多','primary'):''):`<section class="photoEmpty">${cameraArt}<h2>${photos().length?'这里还没有照片':'第一张照片，从这里开始'}</h2><p>${photos().length?'换个分类或时间段看看':'从手机相册选取，存下宝宝的成长瞬间'}</p>${photos().length?btn('picReset','查看全部 '+photos().length+' 张','link'):btn('picAdd','选择照片','link')}</section>`}</div>`
}
function chooseTime(){
 sheet('picTime','按时间查看',[['recent','近 30 天'],['month','按月份'],['stage','宝宝年龄阶段'],['range','指定日期范围'],['all','全部时间']].map(([key,title])=>btn('picFilter:'+key,'<b class="grow">'+title+'</b>'+(photoFilter.kind===key?'✓':arrow),'row')).join(''))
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
function rootImageLoaded(el){
 if(el.classList.contains('fullPic'))return false;
 const match=Array.from(overlay.querySelectorAll('[data-photo]')).find(other=>other!==el&&other.dataset.photo===el.dataset.photo&&other.src);
 if(match){el.src=match.src;return true}
 return false
}
async function pumpImages(){
 if(loadingImages)return;
 loadingImages=true;
 while(imageQueue.length){
  const el=imageQueue.shift();
  if(!el.isConnected)continue;
  if(rootImageLoaded(el))continue;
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
 for(const el of root.querySelectorAll('[data-photo]:not([data-loaded])')){
  if(el.classList.contains('fullPic'))imageQueue.unshift(el);
  else if(root===overlay||!window.IntersectionObserver)imageQueue.push(el);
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
 viewing=id;dialog='picView';overlay.hidden=false;document.body.classList.add('locked');
 const before=overlay.querySelector('.filmStage'),cache=new Map();
 for(const el of document.querySelectorAll('img[data-photo]'))if(el.src&&el.complete)cache.set(el.dataset.photo,el.src);
 const tiles=list.slice(Math.max(0,index-3),index+4);
 overlay.innerHTML=`<section class="viewer" role="dialog" aria-modal="true" aria-label="照片详情">
 <div class="bar viewBar">${btn('close',ic('close'),'icon','关闭')}<span aria-live="polite">${index+1} / ${list.length}</span>${btn('picEdit','编辑','viewEdit')}</div>
 <div class="filmStage" tabindex="0" aria-label="左右滑动查看照片">
 <div class="filmStrip">${[-1,0,1].map(d=>{
   const t=list[index+d];if(!t)return '<div></div>';
   return `<img class="${d===0?'fullPic':'neighbor'}" data-photo="${t.id}" draggable="false" alt="正在读取照片">`
 }).join('')}</div></div>
 <div class="filmStory"><div class="bar">${topicBadge(p)}<span>${p.date}　${ageAt(p.date)}</span></div>
 ${p.note?'<p class="picNote">'+esc(p.note)+'</p>':''}
 <div class="bar filmInfo"><p>${source(p)} · ${esc(new Date(p.added).toLocaleDateString('zh-CN'))} ${pad(new Date(p.added).getHours())}:${pad(new Date(p.added).getMinutes())} 存入</p>${btn('picRemove','删除','viewDelete')}</div>
 </div>
 ${list.length>1?`<div class="negativeStrip">${tiles.map(t=>btn('picView:'+t.id,`<img data-photo="${t.id}" alt="查看 ${t.date} 的照片" draggable="false">`,t===p?'selected':'')).join('')}</div>`:''}
 </section>`;
 const stage=overlay.querySelector('.filmStage'),strip=stage.firstElementChild;
 for(const el of overlay.querySelectorAll('[data-photo]')){
  const url=cache.get(el.dataset.photo);
  if(url){el.src=url;if(!el.classList.contains('fullPic'))el.dataset.loaded='true'}
 }
 if(!before&&list.length>1){
  const hint=document.createElement('div');hint.className='swipeTip';hint.textContent='左右滑动看照片';stage.append(hint)
 }
 loadPictures(overlay);
 let drag=null,animating=false;
 function finish(step){
  if(animating)return;
  if(!list[index+step])step=0;
  const target=step?list[index+step]:null;
  const ms=matchMedia('(prefers-reduced-motion: reduce)').matches?0:210;
  strip.style.transition='transform '+ms+'ms cubic-bezier(.22,.7,.22,1)';
  strip.style.transform='translate3d('+(-step*stage.clientWidth)+'px,0,0)';
  if(!target)return;
  animating=true;
  setTimeout(()=>{if(stage.isConnected&&dialog==='picView'&&viewing===id)photoView(target.id)},ms)
 }
 stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||animating)return;
  stage.setPointerCapture(e.pointerId);
  strip.style.transition='none';
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};
 };
 stage.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.locked&&(Math.abs(dx)<6||Math.abs(dx)<Math.abs(dy)))return;
  drag.locked=true;
  const edge=!list[index+Math.sign(-dx)];
  strip.style.transform='translate3d('+Math.sign(dx)*Math.min(stage.clientWidth,Math.abs(dx)*(edge ? .18 : 1))+'px,0,0)';
 };
 stage.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y,elapsed=performance.now()-drag.t;
  drag=null;
  finish(Math.abs(dx)>Math.abs(dy)&&Math.abs(dx)>Math.min(stage.clientWidth*.2,elapsed<320?32:82)?-Math.sign(dx):0)
 };
 stage.onlostpointercapture=stage.onpointercancel=()=>{if(drag){drag=null;finish(0)}};
 stage.turn=finish;
}
document.addEventListener('keydown',e=>{
 if(dialog==='picView'&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();$('.filmStage').turn(e.key==='ArrowLeft'?-1:1)
 }
});
function setTopicChoice(block,key,message){
 block.querySelector('input[type=hidden]').value=key;
 block.querySelectorAll('button').forEach(b=>b.classList.toggle('picked',b.dataset.a.split(':')[1]===key));
 block.querySelector('small').textContent=message;
}
function sceneField(p,i){
 const k=topicOf(p);
 return `<div class="topicField"><input type="hidden" name="topic${i}" value="${k}">
 <div class="bar"><b>照片分类</b><small>${p.topic?'已保存的分类':'正在本机识别…'}</small></div>
 <div>${Object.keys(topics).slice(1).map(t=>topicChoice(t,k,'picChoose')).join('')}</div></div>`
}
async function suggestTopics(rows){
 const blocks=[...overlay.querySelectorAll('.topicField')];
 for(const [i,b] of blocks.entries()){
  if(!b.isConnected)return;
  if(rows[i].topic)continue;
  const note=b.previousElementSibling.querySelector('input');
  const update=()=>{
   if(!b.isConnected||b.dataset.pinned)return;
   const text=noteTopic(note.value);
   setTopicChoice(b,text||b.dataset.visual||'daily',text?'根据说明推荐，可修改':b.dataset.visual?'根据照片推荐，可修改':'请选择合适的分类')
  };
  note.oninput=update;
  const img=b.parentNode.querySelectorAll('.picInput img')[i];
  try{
   if(!img.getAttribute('src'))await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;setTimeout(rej,6000)});
   b.dataset.visual=await recognizeScene(img)
  }catch(e){b.dataset.visual=''}
  update()
 }
}
function photoForm(rows,editing=false){
 photoDraft=rows;
 sheet(editing?'picEdit':'picNew',editing?'编辑照片':'存入 '+rows.length+' 张照片',`<form>
 <p class="picBy">存放者 · ${esc(who(editing?rows[0].author:me()))}</p>
 ${editing?'':'<p class="notice">请核对拍摄日期。无法识别时默认今天。相册保存高清副本，请保留原片。</p>'}
 ${rows.map((p,i)=>`<label class="picInput"><img ${editing?'data-photo="'+p.id+'"':'src="'+p.thumb+'"'} alt="">拍摄日期<input type="date" name="date${i}" min="1900-01-01" max="${today()}" required value="${validDate(p.date)&&p.date<=today()?p.date:today()}"></label>
 <label><input name="note${i}" maxlength="150" placeholder="写一句照片故事（选填）" value="${esc(p.note||'')}"></label>${sceneField(p,i)}`).join('')}
 <button class="primary">${editing?'保存修改':'保存到相册'}</button></form>`);
 if(editing)loadPictures(overlay);
 suggestTopics(rows);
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
   topic:f['topic'+i],date:f['date'+i],note:f['note'+i].trim()
  }));
  if(added.some(p=>!validDate(p.date)||p.date>today()))return toast('请核对拍摄日期');
  if(native&&!editing){
   for(const [i,p] of added.entries()){
    $('.sheet .primary').textContent='正在保存 '+(i+1)+' / '+added.length;
    if(await request(linkMode===2?'remoteSave':'localSave',p.id)!=='ok')throw Error()
   }
  }
  if(await commit({...db,photos:[...added,...photos().filter(p=>!editing||p.id!==added[0].id)]})){
   if(albumTopic!=='any'&&added.some(p=>topicOf(p)!==albumTopic))albumTopic='any';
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
async function photoAction(a,v,button){
 const p=photos().find(x=>x.id===viewing);
 switch(a){
 case 'picTime':return chooseTime();
 case 'picPlay':if(lambPlayer)lambPlayer.play(-1);return;
 case 'picTopic':if(lambPlayer)lambPlayer.play(Object.keys(topics).indexOf(v));albumTopic=v;return changePhotos(photoFilter);
 case 'picReset':albumTopic='any';return changePhotos({kind:'all'});
 case 'picChoose':{
  const block=button.closest('.topicField');block.dataset.pinned='yes';setTopicChoice(block,v,'已手动选择');return
 }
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
