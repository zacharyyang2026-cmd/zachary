
'use strict';
const $=s=>document.querySelector(s);
const icons={
 home:'M3 10 12 3l9 7v9q0 2-2 2h-5v-7h-4v7H5q-2 0-2-2Z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
 chart:'M4 4v15q0 1 1 1h16M8 15l4-5 4 2 5-7',
 user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0Z',
 plus:'M5 12h14M12 5v14',close:'M6 6l12 12M6 18 18 6',
 cal:'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3M7 3v4m10-4v4M3 10h18M8 15h1m4 0h3',
 left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',down:'M6 9l6 6 6-6',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 edit:'M14 5l5 5M4 20l5-1L21 7l-4-4L5 15Z',
 wallet:'M20 8H5a2 2 0 0 1 0-4h12v4M3 6v12q0 2 2 2h15V8M21 12h-6v4h6Z',
 heart:'M12 21C-9 8 7-2 12 7 17-2 33 8 12 21Z',
 save:'M12 3v12M7 10l5 5 5-5M3 16v5h18v-5',
 upload:'M12 15V3M7 8l5-5 5 5M3 16v5h18v-5',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
 bulb:'M9 21h6m-6-4c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Z',
};
const ic=(key,size=22)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${icons[key]}"/></svg>`;
const cats=['教育','医疗','生活'],pics=['education','health','life'],types=['点滴','支出','收入'];
const tips=[
 [0,'和宝宝一起读绘本','让宝宝挑一本书，指着画里的小动物，换个声音模仿它们。停下来，听听宝宝怎么回应。','联合国儿童基金会','https://www.unicef.org/parenting/child-care/teach-your-child-to-love-reading'],
 [1,'带上熟悉的小伙伴','接种前，把接种证和宝宝喜欢的玩偶一起装进包里。到现场后，可以边抱抱宝宝，边给他讲熟悉的故事。','美国疾控中心','https://www.cdc.gov/vaccines-children/before-during-after-shots/'],
 [2,'把今天唱给宝宝听','睡前，把宝宝的名字和今天最开心的小事编进一首短歌。宝宝最喜欢哪一句？','联合国儿童基金会','https://www.unicef.org/parenting/child-care/4-easy-parenting-tips-baby-development'],
 [0,'跟宝宝轮流说话','学一学宝宝发出的声音，等他回应。哪怕只有一声咿呀，也是你们的小对话。','联合国儿童基金会','https://www.unicef.org/zh/成长早期/育儿小贴士'],
 [1,'把问题写在一起','准备接种时，可以先记好想咨询的问题，见到接种人员时逐一询问。具体安排请听取当地医护人员的建议。','美国疾控中心','https://www.cdc.gov/vaccines-children/before-during-after-shots/'],
 [2,'家里也有寻宝游戏','和孩子一起在房间里找圆形，看看杯口、钟面和小皮球有什么共同点。再让孩子出题，你来找一找。','联合国儿童基金会','https://www.unicef.org/parenting/child-development/baby-tips']
];
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>iso(new Date()), current=()=>today().slice(0,7);
const shift=(m,i)=>iso(new Date(+m.slice(0,4),+m.slice(5)-1+i,1)).slice(0,7);
const monthText=m=>m.slice(0,4)+'年'+Number(m.slice(5))+'月';
const money=c=>'¥'+(c/100).toFixed(2).replace(/\B(?=(\d{3})+\.)/g,',');
const compact=c=>c>=10000000000?(c/1e10).toFixed(2)+'亿':c>=1000000?(c/1e6).toFixed(2)+'万':money(c).slice(1);
const key='lambDiary1',native=window.Lamb;
let db={version:1,name:'',birth:'',items:[]}, readError=false;
const validDate=d=>typeof d==='string'&&/^(19|20)\d\d-\d\d-\d\d$/.test(d)&&iso(new Date(d+'T12:00:00'))===d;
function check(d){
 const str=(x,n)=>typeof x==='string'&&x.length<=n;
 if(!d||d.version!==1||!str(d.name,12)||!(d.birth===''||(validDate(d.birth)&&d.birth<=today()))||!Array.isArray(d.items)||
 d.items.some(i=>!i||!Number.isSafeInteger(i.id)||i.id<=0||i.id>1e14||!validDate(i.date)||![0,1,2].includes(i.cat)||![0,1,2].includes(i.type)||!Number.isSafeInteger(i.cents)||i.cents<0||i.cents>9999999999||!!i.type!==!!i.cents||!str(i.title,60)||!i.title.trim()||!str(i.note,3000))||
 new Set(d.items.map(i=>i.id)).size!==d.items.length)throw Error('备份格式不正确');
 return family(d);
}
try{let raw=native?native.read():localStorage.getItem(key);if(raw)db=check(JSON.parse(raw))}catch(e){readError=true}
function commit(next){
 if(joining){toast('请等待连接完成');return false}
 if(linkMode)return syncSave(next);
 try{
  if(readError&&next!==pending)throw Error();
  const raw=JSON.stringify(check(next));
  if(new Blob([raw]).size>33554432){toast('记录已超过 32 MB，请先导出备份');return false}
  if(native){if(!native.write(raw))throw Error()}else localStorage.setItem(key,raw);
  db=next;return true;
 }catch(e){toast('保存失败，请检查存储空间或备份文件');return false}
}
let page='home',cat=-1,month=current(),filter=-1,query='',period='',focusDay='',dialog='',selected=null,tipId=0,pending,timer;
const main=$('main'),overlay=$('#overlay');
function toast(t){$('#toast').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',2600)}
const btn=(a,s,cl='',label='')=>`<button type="button" data-a="${a}" class="${cl}" ${label?'aria-label="'+label+'"':''}>${s}</button>`;
const arrow=ic('right',16);
const art=c=>`<img alt="" src="${pics[c]}.svg">`;
function age(){
 if(!db.birth)return '设置宝宝生日';
 const a=new Date(db.birth+'T12:00:00'),b=new Date(today()+'T12:00:00');
 const days=Math.round((b-a)/86400000);
 return days===0?'今天出生啦':days<365?'已经出生 '+days+' 天':'已陪伴 '+days.toLocaleString('zh-CN')+' 天';
}
let indexed=null,sorted=[],ledger=new Map(),limit=50;
function indexEntries(){
 if(indexed===db.items)return;
 sorted=db.items.slice().sort((a,b)=>b.date.localeCompare(a.date)||b.id-a.id);
 ledger=new Map();
 for(const i of sorted){
  if(!i.type)continue;
  for(const c of [i.cat,-1]){
   const k=c+'|'+i.date.slice(0,7),t=ledger.get(k)||[0,0,0];
   t[i.type-1]+=i.cents;t[2]=t[1]-t[0];ledger.set(k,t);
  }
 }
 indexed=db.items;
}
function all(){indexEntries();return cat===-1?sorted:sorted.filter(i=>i.cat===cat)}
function monthly(m){indexEntries();return ledger.get(cat+'|'+m)||[0,0,0]}
function sumBox(t){
 return '<div class="sums">'+['支出','收入','结余'].map((s,j)=>`<div><small>${s} (元)</small><strong class="n${j}">${t[j]<0?'-':''}${compact(Math.abs(t[j]))}</strong></div>`).join('')+'</div>';
}
const roles=['爸爸','妈妈','爷爷','奶奶','外公','外婆','哥哥','姐姐','家长'];
let linkMode=0;
function family(d){
 if(d.members===undefined){d.members=[{id:'first',role:'家长',name:''}];d.active='first'}
 const valid=m=>m&&typeof m.id==='string'&&/^[a-z0-9_-]{1,48}$/i.test(m.id)&&typeof m.role==='string'&&m.role.trim()&&m.role.length<=10&&typeof m.name==='string'&&m.name.length<=12;
 if(!Array.isArray(d.members)||!d.members.every(valid)||!d.members.some(m=>m.id===d.active)||new Set(d.members.map(m=>m.id)).size!==d.members.length||d.items.some(i=>i.author!==undefined&&!valid(i.author)))throw Error('家庭信息不完整');
 if(d.photos!==undefined&&(!Array.isArray(d.photos)||d.photos.some(p=>!p||typeof p.id!=='string'||!/^[a-f0-9]{64}$/.test(p.id)||!validDate(p.date)||!valid(p.author)||typeof p.note!=='string'||p.note.length>150||(p.topic!==undefined&&!['meal','play','study','sleep','daily'].includes(p.topic))||!Number.isSafeInteger(p.added)||p.added<=0||(!native&&(!p.preview||!/^data:image\/(jpeg|svg\+xml|png);base64,[a-zA-Z0-9+/=]+$/.test(p.preview))))||new Set(d.photos.map(p=>p.id)).size!==d.photos.length))throw Error('照片信息不完整');
 return d;
}
function me(){if(!db.members)family(db);return db.members.find(m=>m.id===db.active)}
function who(m){return m?m.role+(m.name?'（'+m.name+'）':''):'未记录'}
function source(i){return i.author?'来自'+esc(who(i.author)):'创建者未记录'}
function avatar(m){return '<span class="face tone'+((roles.indexOf(m.role)+3)%3)+'">'+esc(m.role.slice(0,1))+'</span>'}
let invite='',revision=0,hostIdentity='',localDiary=null,joining=false,offline=false,busy=false,epoch=0,sequence=0,needRole=false;
const calls=new Map();
window.onFamilyReply=message=>{
 const p=message.indexOf('\n'),key=message.slice(0,p),finish=calls.get(key);
 if(finish){calls.delete(key);finish(message.slice(p+1))}
};
function request(op,payload=''){
 return new Promise((resolve,reject)=>{
  const key=String(++sequence);
  calls.set(key,r=>r==='error'?reject(Error('connection')):resolve(r));
  native.familyRequest(key,op,payload);
 });
}
function shareControls(){
 if(!native||!native.familyRequest)return '<p class="notice">电脑可切换成员体验共享账本。手机之间请在安卓版使用同一 Wi‑Fi 共享。</p>';
 if(linkMode)return '<div class="buttons">'+(linkMode===1?btn('invite','查看邀请','primary'):'')+btn('leave',linkMode===1?'结束共享':'退出共享','danger')+'</div>';
 return '<div class="buttons">'+btn('host','发起共享','primary')+btn('join','加入家庭','primary')+'</div><p class="notice">跨手机使用时，请连接同一 Wi‑Fi。加入者能查看和修改全部档案、记录和相册。仅把邀请码交给信任的家人。</p>';
}
function inviteSheet(){
 sheet('invite','邀请家人','<p class="note">请家人在同一 Wi‑Fi 下打开「我的 → 家庭共享 → 加入家庭」，粘贴下方邀请码。</p><div class="code">'+esc(invite)+'</div>'+btn('copyCode','复制邀请码','primary')+'<p class="notice">请保持本机应用开启。持码人可读写所有记录，结束共享后邀请码失效。</p>'+btn('leave','结束共享','danger'));
}
async function openRoom(){
 if(busy||joining||linkMode)return;
 me();if(!commit(db))return;
 joining=true;toast('正在开启共享…');
 try{
  invite=await request('host',JSON.stringify(db));linkMode=1;revision=1;epoch++;offline=false;
  toast('');render();inviteSheet()
 }catch(e){toast('无法开启共享，请连接家庭 Wi‑Fi 后重试')}
 finally{joining=false}
}
function joinPrompt(){
 sheet('join','加入家庭','<form><label>家庭邀请码<textarea name="code" required maxlength="100" rows="2" placeholder="粘贴家人发来的邀请码"></textarea></label><p class="notice">连接同一 Wi‑Fi 后加入。共享期间操作的是家人的档案，退出后会回到自己的本机档案。</p><button class="primary">加入并选择身份</button></form>');
}
function absorb(data){
 const split=data.indexOf('\n'),r=Number(data.slice(0,split)),body=data.slice(split+1);
 if(split<1||!Number.isSafeInteger(r)||r<1)throw Error();
 if(body){
  const d=check(JSON.parse(body));hostIdentity=d.active;
  if(linkMode===2){
   if(!needRole&&d.members.some(m=>m.id===db.active))d.active=db.active;
   else needRole=true;
  }
  db=d;
 }
 revision=r;
 return !!body;
}
async function joinFamily(code){
 if(busy||joining||linkMode)return;
 joining=true;toast('正在连接家人的手机…');
 try{
  const reply=await request('join',code.trim());
  localDiary=db;linkMode=2;needRole=true;absorb(reply);
  epoch++;offline=false;toast('');go('mine');showFamily();
 }catch(e){
  linkMode=0;needRole=false;localDiary=null;
  request('leave').catch(()=>{});
  toast('连接失败，请检查邀请码及 Wi‑Fi，确认家人仍在共享')
 }finally{joining=false}
}
async function leaveRoom(){
 if(busy||joining)return toast('正在保存，请稍后再试');
 if(!linkMode)return;
 joining=true;epoch++;
 try{await request('leave')}catch(e){joining=false;return toast('请重试或关闭应用以断开连接')}
 linkMode=0;needRole=false;offline=false;invite='';revision=0;
 if(localDiary)db=localDiary;
 else db=check(JSON.parse(native.read()));
 localDiary=null;joining=false;month=current();go('mine');toast('已返回本机档案')
}
async function syncSave(next){
 if(busy||joining){toast('正在同步，请稍后再试');return false}
 busy=true;
 try{
  const raw=JSON.stringify(check(linkMode===2?{...next,active:hostIdentity}:next));
  if(new Blob([raw]).size>33554432){toast('档案超过容量上限');return false}
  const reply=await request('exchange',revision+'\n'+raw);
  if(reply==='conflict\n'){
   absorb(await request('exchange','0\n'));
   if(dialog==='edit'&&!selected){
    toast('家人更新了档案，请再次确认保存这条新足迹');return false
   }
   closeSheet();render();
   toast('家人已更新记录，本次未保存。请核对最新内容后再操作');return false
  }
  if(reply==='failed\n'){toast('保存失败，请检查发起手机的可用空间');return false}
  absorb(reply);db=next;offline=false;return true
 }catch(e){offline=true;toast('连接中断，未确认保存，请重连核对');return false}
 finally{busy=false}
}
let polling=false;
async function poll(){
 if(polling||!linkMode||busy||joining||dialog||document.hidden||document.activeElement.tagName==='INPUT')return;
 polling=true;
 const previous=revision,session=epoch;
 try{
  const reply=await request('exchange',previous+'\n');
  if(session!==epoch||busy||dialog||joining||previous!==revision)return;
  const changed=absorb(reply),wasOffline=offline;offline=false;
  if(changed||wasOffline)render();
 }catch(e){
  if(session===epoch&&!offline&&!joining){offline=true;render();toast('连接中断，正在重试，可在家庭共享中退出')}
 }finally{polling=false}
}
if(native&&native.familyRequest)setInterval(poll,3000);
function statusText(){
 if(!linkMode)return '';
 const s=offline?'连接中断 · 重试中':linkMode===1?'正在共享 · 本机保存':'已加入家人的共享';
 return '<div class="linkStatus">'+s+'</div>';
}
function familyBox(){
 const person=me();
 return '<section class="box familyCard">'+statusText()+btn('family',ic('heart',20)+'<b class="grow">家庭共享</b><small>'+db.members.length+' 位成员</small>'+arrow,'row')+
 btn('identity',avatar(person)+'<span class="grow"><b>'+(needRole?'请选择身份':esc(who(person)))+'</b><small>我与宝宝的关系</small></span>'+ic('edit',18),'row')+
 '<div class="bar">'+btn('family','切换成员','link')+btn('newMember',ic('plus',16)+'添加成员','link')+'</div></section>';
}
function showFamily(){
 const person=me();
 sheet('family',needRole?'选择你的身份':'家庭共享',statusText()+'<p class="notice">家庭成员共享宝宝的档案、三类明细和统计。切换身份后，新足迹会标注当前创建者。</p>'+
 db.members.map(m=>btn('switch:'+m.id,avatar(m)+'<span class="grow"><b>'+esc(who(m))+'</b><small>创建了 '+db.items.filter(i=>i.author&&i.author.id===m.id).length+' 条足迹</small></span>'+(!needRole&&m.id===person.id?'<span class="tag">当前身份</span>':'切换'),'row')).join('')+
 btn('newMember',ic('plus',18)+'添加成员','primary')+shareControls());
}
function roleOptions(role){
 return '<div class="roleOptions">'+roles.map(r=>btn('relation:'+r,r,r===role?'chosen':'')).join('')+'</div>';
}
function identity(add=false){
 const person=add?{role:'',name:''}:me();
 sheet(add?'newMember':'identity',add?'添加家庭成员':'我与宝宝的关系','<form><label>与宝宝的关系</label>'+roleOptions(person.role)+
 '<input aria-label="与宝宝的关系" class="relation" name="relation" required maxlength="10" value="'+esc(person.role)+'" placeholder="选择上方关系，也可以自定义">'+
 '<label>成员昵称（选填）<input name="alias" maxlength="12" value="'+esc(person.name)+'" placeholder="同一关系可用昵称区分"></label>'+
 '<p class="notice">'+(add?'保存后切换为新成员，可查看和编辑所有足迹。':'修改只影响今后创建的足迹，之前的署名会保留。')+'</p>'+
 '<button class="primary">'+(add?'添加并切换':'保存关系')+'</button></form>');
}
async function saveMember(f,add){
 const role=f.relation.trim(),name=f.alias.trim();
 if(!role)return toast('请选择或填写关系');
 const id=add?'m'+Date.now().toString(36)+Math.random().toString(36).slice(2,9):me().id;
 if(db.members.some(m=>m.id!==id&&m.name===name&&m.role===role))return toast('已有这位成员，请直接切换或填写不同昵称');
 const person={id,role,name},members=add?[...db.members,person]:db.members.map(m=>m.id===id?person:m);
 if(await commit({...db,members,active:id})){needRole=false;refresh();toast('当前身份 · '+who(person))}
}
async function chooseMember(id){
 const m=db.members.find(m=>m.id===id);
 if(m&&(linkMode===2||await commit({...db,active:id}))){db.active=id;needRole=false;refresh();toast('已切换为'+who(m))}
}

function row(i){
 return btn('detail:'+i.id,`<span class="thumb c${i.cat}">${art(i.cat)}</span><span class="grow"><b>${esc(i.title)}</b><small>${cats[i.cat]} · ${i.date.replace(/-/g,'.')}</small><span class="byline">${source(i)}</span></span>${i.type?`<strong class="n${i.type-1}">${i.type===1?'−':'+'}${money(i.cents)}</strong>`:ic('heart',18)}`,'row');
}
function empty(text='还没有足迹'){
 return `<div class="empty">${text}${btn('add',ic('plus',16)+' 记一笔','link')}</div>`;
}
function home(){
 const recent=all().slice(0,3);
 const t=tips[tipId];
 return `<header class="scene">
 <img class="lamb" src="sheep.svg" alt="戴着橙色围巾的小羊">
 <div class="brand"><img src="sheep.svg" alt="">小羊足迹</div>
 ${btn('calendar',ic('cal',21),'calendar','足迹日历')}
 <div class="hello"><h1>嗨，${esc(db.name||'小宝贝')}<em>!</em></h1>
 <p>陪你记录每一步成长</p>
 ${btn('profile',ic(db.birth?'heart':'plus',15)+age()+arrow,'birthday')}</div>
 </header>
 <div class="wrap home">
 <section class="cards">${cats.map((s,c)=>btn('cat:'+c,art(c)+`<b>${s}${ic('right',15)}</b><small>${db.items.filter(i=>i.cat===c).length} 条记录</small>`,'c'+c)).join('')}${albumEntry()}</section>
 <section class="box summary"><div class="bar"><h2>${ic('wallet',20)}${month===current()?'本月收支':'月度收支'}</h2>${btn('month',monthText(month)+ic('down',14),'month')}</div>
 ${btn('stats',sumBox(monthly(month)),'full','查看收支趋势')}</section>
 <div class="bar heading"><h2>最近足迹</h2>${btn('records','全部记录'+arrow,'link muted')}</div>
 ${recent.length?'<section class="box rows">'+recent.map(row).join('')+'</section>':btn('add',`<span class="bookArt">${ic('edit',22)}</span><span class="grow"><b>记下第一条足迹</b><small>今天有什么值得纪念的小事？</small></span><span class="roundPlus">${ic('plus',19)}</span>`,'box row welcome')}
 <div class="bar heading"><h2>育儿灵感</h2>${btn('nextTip','换一条','link muted')}</div>
 ${btn('tip:'+tipId,`<div class="tipImage">${art(t[0])}</div><div class="grow"><b>${t[1]}</b><p>${t[2]}</p></div>${arrow}`,'box tip')}
 </div>`;
}
function monthNav(){return `<div class="period">${btn('prev',ic('left'),'icon','上个月')}${btn('month',monthText(month)+ic('down',16),'link')}${btn('next',ic('right'),'icon','下个月')}</div>`}
function graph(){
 const months=Array.from({length:6},(_,i)=>shift(month,i-5)),tt=months.map(monthly),cur=tt[5],prev=tt[4];
 const max=Math.max(100,...([].concat(...tt))),step=Math.ceil(max/200)*100;
 const x=j=>51+j*52,y=n=>134-n/step*55;
 const line=k=>{
  const pts=tt.map((t,i)=>x(i)+','+y(t[k])).join(' '),color=['#ff8966','#22af91'][k];
  return `<polyline fill="none" stroke="${color}" stroke-width="2.8" points="${pts}"/>${tt.map((t,i)=>`<circle cx="${x(i)}" cy="${y(t[k])}" r="${k?3:4.8}" stroke="${color}" fill="white" stroke-width="2"/>`).join('')}`;
 };
 return `<div class="box graph"><div class="bar"><h2>收支趋势</h2><small>近六个月 · 元</small></div>
 <div class="legend"><span>支出</span><span>收入</span></div>
 <svg viewBox="0 0 328 166" class="plot" aria-label="近六个月收支折线图">
 ${[0,step,2*step].map(n=>`<path d="M46 ${y(n)}H318" stroke="#deeae5" stroke-dasharray="4 4"/><text x="40" y="${y(n)+4}" text-anchor="end">${compact(n).replace('.00','')}</text>`).join('')}
 ${line(0)+line(1)}
 ${months.map((m,i)=>`<text x="${x(i)}" y="157" text-anchor="middle">${+m.slice(5)}月</text><rect data-a="pick:${m}" x="${x(i)-24}" width="48" height="165" fill="transparent"/>`).join('')}</svg>
 <div class="compare">${['支出','收入'].map((s,j)=>`<div>${s}较上月 <b class="n${j}">${cur[j]===prev[j]?'持平':(cur[j]>prev[j]?'+':'−')+money(Math.abs(cur[j]-prev[j]))}</b></div>`).join('')}</div>
 <details><summary>逐月明细</summary><table><thead><tr><th>月份</th><th>支出</th><th>收入</th></tr></thead><tbody>${tt.map((t,i)=>`<tr><td>${months[i]}</td><td>${money(t[0])}</td><td>${money(t[1])}</td></tr>`).join('')}</tbody></table></details></div>`;
}
function tabs(arr,value,action){return '<div class="tabs">'+arr.map((s,i)=>btn(action+':'+(i-1),s,i-1===value?'on':'')).join('')+'</div>'}
function matches(){
 const term=query.trim().toLowerCase();
 return all().filter(i=>(filter<0||filter===i.type)&&i.date.startsWith(focusDay||period)&&(!term||(i.title+' '+i.note+' '+i.date+' '+cats[i.cat]+' '+who(i.author)).toLowerCase().includes(term)));
}
function results(){
 const items=matches();
 return `<div class="bar"><small>共 ${items.length} 条</small>${btn('add',ic('plus',16)+' 添加记录','link')}</div><div class="box rows">${items.length?items.slice(0,limit).map(row).join('')+(items.length>limit?btn('more','查看更多 · 还剩 '+(items.length-limit)+' 条','link full'):''):empty(query||filter!==-1?'没有匹配的记录':'暂无记录')}</div>`
}
function list(){
 return `<div class="bar heading"><h2>${page==='stats'?'收支与点滴':'记录明细'}</h2>${btn('scope',(focusDay||period||'全部时间')+ic('down',15),'link muted')}</div>
 <div class="search">${ic('search',19)}<input id="query" value="${esc(query)}" type="search" placeholder="搜索标题、日期、详情或创建者"></div>
 ${tabs(['全部',...types],filter,'filter')}<div id="results">${results()}</div>`;
}
function stats(){
 return `${page==='stats'?tabs(['全部',...cats],cat,'choose'):''}${monthNav()}
 <div class="box totals">${sumBox(monthly(month))}</div>${graph()}${list()}`;
}
const appVersion=native&&native.installedVersion?native.installedVersion():'1.6.2';
const releaseDate='2026-12-26';
let suggestedVersion='',readyUpdate='',pendingNotice='',transfer=null,speedTimer;
const canConfigure=!!(native&&native.autoDownload&&native.setAutoDownload);
let autoDownload=canConfigure&&native.autoDownload();
let launchTimer;
function checkAtLaunch(){
 if(!native||!native.update||!native.canAutoUpdate||!native.canAutoUpdate()||readError||linkMode||joining||transfer||readyUpdate)return;
 native.update('auto','');
}
function updateLabel(){
 if(transfer)return '下载中 '+transfer.percent;
 if(readyUpdate)return '待安装 v'+esc(suggestedVersion);
 return suggestedVersion?'发现新版 v'+esc(suggestedVersion):'v'+esc(appVersion)+' · '+releaseDate;
}
function refreshVersion(){
 const field=$('.updateRow small');
 if(field)field.innerHTML=updateLabel();
}
function transferCard(){
 return '<div class="downloadCard"><div><b id="transferTitle"></b><strong id="percent"></strong></div>'+
 '<div class="downloadTrack" role="progressbar" aria-label="下载进度" aria-valuemin="0" aria-valuemax="100"><i></i></div>'+
 '<div><span id="downloadBytes"></span><span id="downloadSpeed"></span></div></div>';
}
function bytes(n){
 if(n<1024)return Math.round(n)+' B';
 return n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(2)+' MB';
}
function paintTransfer(){
 refreshVersion();
 if(!transfer||!$('#transferTitle'))return;
 const {version,done,total,speed,percent}=transfer;
 $('#transferTitle').textContent=(done&&done===total?'正在校验':'正在下载')+' v'+version;
 $('#percent').textContent=percent;
 $('#downloadBytes').textContent=bytes(done)+(total?' / '+bytes(total):'');
 $('#downloadSpeed').textContent=done?bytes(speed)+'/s':'正在连接…';
 const track=$('.downloadTrack');
 track.firstElementChild.style.width=percent||'0%';
 if(percent)track.setAttribute('aria-valuenow',parseInt(percent));
}
window.downloadProgress=message=>{
 const [version,d,t,s]=message.split('\n'),done=+d,total=Math.max(0,+t);
 readyUpdate=pendingNotice='';suggestedVersion=version;
 transfer={version,done,total,speed:+s,percent:total?Math.min(100,Math.floor(100*done/total))+'%':''};
 if(dialog==='updates'&&!$('#transferTitle'))updateMenu();
 if(dialog==='updateStatus'&&!$('#transferTitle'))sheet('updateStatus','下载新版本',transferCard()+'<p class="notice">关闭面板后仍会继续下载，完成后会提醒你。</p>'+btn('close','继续使用小羊足迹','link full'));
 paintTransfer();
 clearTimeout(speedTimer);
 speedTimer=setTimeout(()=>{if(transfer){transfer.speed=0;paintTransfer()}},1800);
};
function updateMenu(){
 const demo=!native||!native.update;
 sheet('updates','版本更新','<div class="versionHead"><img src="sheep.svg" width="70" alt=""><b>小羊足迹</b><small>当前版本 v'+esc(appVersion)+' · '+releaseDate+'</small></div>'+
 (demo?'<p class="notice">电脑演示仅供预览，安装更新请使用安卓手机。</p>':'')+
 (transfer?transferCard():readyUpdate?btn('upgrade:ready','安装已下载的 v'+esc(suggestedVersion),'primary')+btn('upgrade:check','检查其他新版本','link full'):btn('upgrade:check',suggestedVersion?'查看新版 v'+esc(suggestedVersion):'检查更新','primary'))+
 '<button class="autoOption" data-a="upgrade:toggle" role="switch" aria-label="自动下载新版本" aria-checked="'+autoDownload+'"><span><b>自动下载新版本</b><small>启动时通过 Wi-Fi 或手机流量下载</small></span><i></i></button>'+
 '<p class="notice">下载完成后提醒你，确认后才会备份并安装。</p>'+
 (transfer?'':btn('upgrade:pick',ic('save')+'<span class="grow">选择本地安装包</span>'+arrow,'row'))+
 (native&&native.hasSnapshot&&native.hasSnapshot()?btn('recover',ic('upload')+'<span class="grow">恢复升级前的备份</span>'+arrow,'row'):''));
 paintTransfer();
}
function updateAction(op){
 clearTimeout(launchTimer);
 if(op==='toggle'){
  autoDownload=!autoDownload;
  $('.autoOption').setAttribute('aria-checked',String(autoDownload));
  if(!canConfigure)return toast('电脑演示仅预览开关');
  native.setAutoDownload(autoDownload);
  if(autoDownload&&!transfer&&!readyUpdate)checkAtLaunch();
  return toast(autoDownload?'已开启自动下载':transfer?'已关闭自动下载，本次下载将继续':'已关闭自动下载');
 }
 if(op==='ready'&&readyUpdate)return window.updateResult(readyUpdate);
 if(!native||!native.update)return toast('请在安卓手机上检查更新');
 if(['install','permission'].includes(op)&&linkMode)return toast('请先结束家庭共享再安装');
 native.update(op,'');
}
function showNotice(){
 if(!pendingNotice||document.hidden||busy||joining||linkMode||readError)return;
 if(!['updates','updateStatus'].includes(dialog)&&(dialog||!['home','mine'].includes(page)))return;
 const message=pendingNotice;
 pendingNotice='';
 window.updateResult(message,true);
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)return;
 if(readyUpdate&&!dialog)pendingNotice=readyUpdate;
 showNotice();
});
window.autoUpdateResult=message=>{
 const [state,line]=message.split('\n');
 if(state==='error'){
  transfer=null;refreshVersion();
  if(dialog==='updates'||dialog==='updateStatus')window.updateResult(message);
  return;
 }
 if(state!=='available'&&state!=='ready')return;
 transfer=null;
 suggestedVersion=line.split(' ')[0];
 if(state==='ready')readyUpdate=message;
 pendingNotice=message;
 refreshVersion();showNotice();
 if(state==='available')pendingNotice='';
};
window.updateResult=(message,automatic=false)=>{
 const [state,...lines]=message.split('\n'),info=esc(lines.join('\n'));
 const action=(op,s)=>btn('upgrade:'+op,s,'primary');
 const back=btn('updates','返回版本更新','link full');
 if(state==='error'||state==='ready')transfer=null;
 if(state==='ready'){readyUpdate=message;suggestedVersion=lines[0].split(' ')[0];pendingNotice=''}
 if(state==='current'){suggestedVersion=readyUpdate=pendingNotice=''}
 if(state==='available'){suggestedVersion=lines[0];readyUpdate=''}
 refreshVersion();
 if(!automatic&&!['updates','updateStatus'].includes(dialog)&&state!=='permission'){
  if(state==='ready'){pendingNotice=message;showNotice()}
  else if(state!=='wait')toast('请打开「我的 → 版本更新」重新查看');
  return;
 }
 let title='版本更新',text=info,controls=back;
 switch(state){
  case 'wait':controls='';break;
  case 'error':title='更新提示';readyUpdate='';refreshVersion();controls=action('check','重新检查')+back;break;
  case 'current':title='已是最新版本';text='当前版本 v'+info+' · '+releaseDate;break;
  case 'available':title='发现新版 v'+esc(lines[0]);text='发布日期 '+esc(lines[1])+'\n\n'+esc(lines.slice(2).join('\n'));controls=action('download','下载新版本')+(automatic?btn('close','稍后再说','link full'):back);break;
  case 'ready':title='新版已下载';text='v'+esc(lines[0])+' 已通过校验。安装前会自动备份。'+(lines[1]?'\n\n'+esc(lines.slice(1).join('\n')):'');controls=action('install','备份并安装')+btn('close','稍后安装','link full');break;
  case 'permission':title='需要安装权限';controls=action('permission','前往安卓设置')+back;break;
  case 'opened':title='已打开系统安装程序';break;
 }
 sheet('updateStatus',title,'<p class="note">'+text+'</p>'+controls);
}
;

function mine(){
 return `<button data-a="profile" class="box row me"><img width="70" src="sheep.svg" alt=""><span class="grow"><b>${esc(db.name||'小宝贝')}</b><small>${db.birth?db.birth+' 出生':'设置昵称和生日'}</small></span>${ic('edit',20)}</button>
 ${familyBox()}${btn('updates',ic('upload')+'<b class="grow">版本更新</b><small>'+updateLabel()+'</small>'+arrow,'row box updateRow')}<div class="box menu">${[['calendar','cal','足迹日历'],['tips','bulb','育儿灵感'],['export','save','导出备份'],['import','upload','恢复备份']].map(([a,i,s])=>btn(a,ic(i)+`<span class="grow">${s}</span>`+arrow,'row')).join('')}</div>
 <p class="notice">${linkMode===2?'正在查看家人共享的档案':'档案保存在本机'}，共 ${db.items.length} 条足迹、${photos().length} 张照片。文字档案上限 32 MB，安卓版照片单独存放。有照片时手机会导出 ZIP 备份。卸载或清除应用数据前，请先导出备份。备份文件含有明文的家庭记录，请妥善保管。</p>`;
}
function render(animate=false){
 const labels={records:'全部足迹',category:cats[cat],stats:'收支统计',mine:'我的'};
 main.innerHTML=page==='album'?albumPage():page==='home'?home():`<div class="wrap sub"><div class="bar title">${btn('home',ic('left'),'icon','回到首页')}<h1>${page==='category'?art(cat):''}${labels[page]}</h1>${btn(page==='category'?'find':'calendar',ic(page==='category'?'search':'cal'),'icon',page==='category'?'搜索记录':'足迹日历')}</div>
 ${page==='records'?tabs(['全部',...cats],cat,'choose')+list():page==='mine'?mine():stats()}</div>`;
 mountLamb(main.querySelector('.albumPlay'));
 loadPictures(main);
 $('nav').innerHTML=[['home','首页'],['records','足迹'],['add',page==='album'?'存照片':'记录'],['stats','统计'],['mine','我的']].map(([k,s],i)=>btn(k,ic(['home','book','plus','chart','user'][i],i===2?32:23)+(i===2?'':s),i===2?'create':k===page?'active':'',s)).join('');
 if(animate){window.scrollTo(0,0);main.animate([{opacity:.45,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:210,easing:'ease-out'})}
}

function sheet(kind,title,html){
 dialog=kind;overlay.hidden=false;document.body.classList.add('locked');
 overlay.innerHTML=`<section class="sheet" role="dialog" aria-modal="true" aria-label="${title}"><div class="bar sheetTop"><h2>${title}</h2>${btn('close',ic('close'),'icon','关闭')}</div>${html}</section>`;
}
function closeSheet(){photoDraft=[];dialog='';overlay.hidden=true;overlay.innerHTML='';document.body.classList.remove('locked');if(pendingNotice)setTimeout(showNotice,0)}
function go(p,c=-1){
 if(p==='album'){albumTopic='any';photoFilter={kind:'recent'};photoLimit=36}
 closeSheet();limit=50;page=p;cat=c;query=focusDay='';filter=-1;
 period=p==='category'||p==='stats'?month:'';
 render(true);showNotice();
}
function edit(i){
 if(needRole)return showFamily();
 selected=i||null;
 const date=focusDay||((period&&period!==current())?period+'-01':today());
 const v=i||{title:'',date,cat:cat<0?0:cat,type:0,note:'',cents:0};
 const radios=(k,arr,idx)=>`<div class="radio">${arr.map((s,j)=>`<label><input type="radio" name="${k}" value="${j}" ${idx===j?'checked':''}><span>${k==='cat'?art(j):''}${s}</span></label>`).join('')}</div>`;
 sheet('edit',i?'编辑足迹':'记录足迹',`<form>
 <div class="authorHint">${i?source(i):'创建者 · '+esc(who(me()))}</div>
 ${radios('cat',cats,v.cat)}
 <label>标题<input name="title" maxlength="60" required placeholder="例如，第一次自己翻书" value="${esc(v.title)}"></label>
 <label>日期<input type="date" name="date" required min="1900-01-01" max="${today()}" value="${v.date}"></label>
 ${radios('type',types,v.type)}
 <label id="price" ${v.type?'':'hidden'}>金额（元）<input inputmode="decimal" name="amount" placeholder="0.00" maxlength="11" value="${v.cents?(v.cents/100).toFixed(2):''}"></label>
 <label>详细内容<textarea name="note" rows="4" maxlength="3000" placeholder="写下当时的小细节…">${esc(v.note)}</textarea></label>
 <button class="primary">保存足迹</button></form>`);
}
function ageAt(date){
 if(!db.birth||date<db.birth)return '';
 const first=new Date(db.birth+'T12:00:00'),at=new Date(date+'T12:00:00');
 let months=(at.getFullYear()-first.getFullYear())*12+at.getMonth()-first.getMonth();
 if(at.getDate()<first.getDate())months--;
 if(!months)return '出生第 '+(Math.round((at-first)/86400000)+1)+' 天';
 return (months>=12?Math.floor(months/12)+' 岁 ':'')+(months%12?months%12+' 个月':'');
}
function detail(i){
 selected=i;
 sheet('detail','足迹详情',`<div class="row"><span class="thumb c${i.cat}">${art(i.cat)}</span><div class="grow"><b class="long">${esc(i.title)}</b><small>${i.date} · ${cats[i.cat]} · ${types[i.type]}</small></div></div>
 <div class="authorHint">${source(i)}</div>
 ${ageAt(i.date)?`<p class="atAge">当时的宝宝 · ${ageAt(i.date)}</p>`:''}
 ${i.type?`<h2 class="n${i.type-1}">${money(i.cents)}</h2>`:''}
 <p class="note">${esc(i.note)||'暂无详细内容'}</p><div class="buttons">${btn('remove','删除','danger')}${btn('edit',ic('edit',18)+'编辑','primary')}</div>`);
}
function profile(){
 sheet('profile','宝宝档案',`<form><label>昵称<input name="nickname" maxlength="12" placeholder="小宝贝" value="${esc(db.name)}"></label>
 <label>出生日期<input name="birth" type="date" min="1900-01-01" max="${today()}" value="${db.birth}"></label><button class="primary">保存档案</button></form>`);
}
function monthPicker(scope){
 sheet('month',scope?'按时间筛选':'选择月份',`<form><label>月份<input name="month" type="month" required min="1900-01" max="${current()}" value="${month}"></label>
 <button class="primary">查看这个月</button>${scope?btn('unlimit','全部时间','link full'):''}</form>`);
}
let calMonth='';
function calendar(m){
 calMonth=m;
 const dates=new Set(db.items.map(i=>i.date)),start=new Date(m+'-01T12:00:00').getDay(),end=new Date(+m.slice(0,4),+m.slice(5),0).getDate();
 sheet('calendar','足迹日历',`<div class="period">${btn('calPrev',ic('left'),'icon','上个月')}<label class="calPicker">${monthText(m)}${ic('down',15)}<input type="month" value="${m}" id="cm" min="1900-01" max="${current()}"></label>${btn('calNext',ic('right'),'icon','下个月')}</div>
 <div class="grid">${[...'日一二三四五六'].map(d=>'<small>'+d+'</small>').join('')}${'<span></span>'.repeat(start)}
 ${Array.from({length:end},(_,i)=>{
  const d=m+'-'+pad(i+1);return `<button data-a="day:${d}" class="${dates.has(d)?'dot ':''}${d===today()?'on':''}" ${d>today()?'disabled':''}>${i+1}</button>`
 }).join('')}</div><p class="notice">圆点表示当天有记录，点选日期查看或补记。</p>`);
}
function showTip(id){
 const [c,title,txt,source,url]=tips[id];
 sheet('tip',title,`<div class="centerArt">${art(c)}</div><p class="note">${txt}</p><a href="${url}"  rel="noopener">参考资料 · ${source} ↗</a>${btn('tips','更多育儿灵感','primary')}`)
}
function restore(raw){
 try{
  pending=check(JSON.parse(raw));
  sheet('restore','恢复备份',`<p class="note">将用备份中的档案和 ${pending.items.length} 条记录、${(pending.photos||[]).length} 张照片替换本机档案和 ${db.items.length} 条记录、${photos().length} 张照片。此操作无法撤销。</p><div class="buttons">${btn('close','取消')+btn('restore','确认替换','danger')}</div>`);
 }catch(e){toast('无法读取此备份，请选择小羊足迹导出的文件')}
}
window.receiveBackup=restore;
window.notifyUser=toast;
$('#backup').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';
 if(f)try{restore(await f.text())}catch(e){toast('读取失败')}
};
function setMonth(m){
 limit=50;
 if(m>current()||m<'1900-01'){toast('请选择 1900 年至本月之间的月份');return}
 closeSheet();month=m;focusDay='';period=month;render();
}
function refresh(){render();closeSheet()}
function back(){
 if(busy||joining||savingPhoto)return true;
 if(dialog){closeSheet();return true}
 if(page!=='home'){go('home');return true}
 return false
}
window.appBack=back;
document.addEventListener('keydown',e=>{if(e.key==='Escape')back()});
document.addEventListener('input',e=>{if(e.target.name==='relation')document.querySelectorAll('.roleOptions button').forEach(x=>x.classList.toggle('chosen',x.textContent===e.target.value));if(e.target.id==='query'){limit=50;query=e.target.value;$('#results').innerHTML=results()}});
document.addEventListener('change',e=>{
 if(e.target.name==='type')$('#price').hidden=e.target.value==='0';
 if(e.target.id==='cm'&&e.target.value&&e.target.validity.valid)calendar(e.target.value);
});
document.addEventListener('submit',async e=>{
 e.preventDefault();const f={};new FormData(e.target).forEach((v,k)=>f[k]=v);
 if(dialog.startsWith('pic'))return photoSubmit(f);
 if(dialog==='identity'||dialog==='newMember')return saveMember(f,dialog==='newMember');
 if(dialog==='join')return joinFamily(f.code);
 if(dialog==='profile'){
  if(await commit({...db,name:f.nickname.trim(),birth:f.birth})){refresh();toast('宝宝档案已更新')}
 }else if(dialog==='month')setMonth(f.month);
 else if(dialog==='edit'){
  const type=+f.type,cents=type?Math.round(Number(f.amount)*100):0;
  if(!f.title.trim())return toast('请填写标题');
  if(type&&(!/^\d{1,8}(\.\d{1,2})?$/.test(f.amount.trim())||!cents))return toast('请输入正数金额，最多两位小数');
  const i={author:selected?selected.author:{...me()},id:selected?selected.id:Math.max(Date.now(),db.items.reduce((n,r)=>Math.max(n,r.id),0)+1),date:f.date,cat:+f.cat,title:f.title.trim(),note:f.note.trim(),cents,type};
  if(await commit({...db,items:[i,...db.items.filter(t=>t.id!==i.id)]})){
   if(cat!==-1)cat=i.cat;
   if(focusDay)focusDay=i.date;
   if(period)period=i.date.slice(0,7);
   month=i.date.slice(0,7);query='';filter=-1;
   refresh();toast(selected?'修改已保存':'足迹已保存')
  }
 }
});
document.addEventListener('click',async e=>{
 if(e.target===overlay){if(!busy&&!joining&&!savingPhoto)closeSheet();return}
 const b=e.target.closest('[data-a]');if(!b)return;
 const [a,v]=b.dataset.a.split(':');
 if(busy||joining||savingPhoto)return toast('请等待保存完成');
 if(a==='album')return go('album');
 if(a.startsWith('pic'))return photoAction(a,v,b);
 switch(a){
 case 'home':case 'mine':case 'stats':case 'records':go(a);break;
 case 'cat':go('category',+v);break;
 case 'find':period=focusDay='';render();$('#query').focus();$('#query').scrollIntoView({behavior:'smooth',block:'center'});break;
 case 'more':limit+=50;$('#results').innerHTML=results();break;
 case 'choose':limit=50;cat=+v;render();break;
 case 'filter':limit=50;filter=+v;render();break;
 case 'close':closeSheet();break;
 case 'add':if(page==='album')pickPhotos();else edit();break;
 case 'detail':detail(db.items.find(i=>i.id===+v));break;
 case 'edit':edit(selected);break;
 case 'remove':sheet('delete','删除足迹？',`<p class="note">“${esc(selected.title)}”将从记录和统计中移除，删除后无法撤销。</p><div class="buttons">${btn('close','取消')+btn('delete','确认删除','danger')}</div>`);break;
 case 'delete':if(await commit({...db,items:db.items.filter(i=>i.id!==selected.id)})){refresh();toast('已删除')}break;
 case 'profile':profile();break;
 case 'updates':updateMenu();break;
 case 'recover':if(linkMode)toast('请先结束家庭共享');else native.recoverSnapshot();break;
 case 'upgrade':updateAction(v);break;
 case 'family':showFamily();break;
 case 'newMember':identity(true);break;
 case 'identity':if(needRole)showFamily();else identity();break;
 case 'switch':chooseMember(v);break;
 case 'relation':$('.relation').value=v;document.querySelectorAll('.roleOptions button').forEach(x=>x.classList.toggle('chosen',x===b));break;
 case 'host':openRoom();break;
 case 'invite':inviteSheet();break;
 case 'join':joinPrompt();break;
 case 'leave':leaveRoom();break;
 case 'copyCode':native.copyInvite();toast('邀请已复制，请只发给信任的家人');break;
 case 'month':case 'scope':monthPicker(a==='scope');break;
 case 'prev':case 'next':setMonth(shift(month,a==='prev'?-1:1));break;
 case 'pick':setMonth(v);break;
 case 'unlimit':period=focusDay='';refresh();break;
 case 'calendar':calendar(month);break;
 case 'calPrev':case 'calNext':{
  const m=shift(calMonth,a==='calPrev'?-1:1);
  if(m<=current()&&m>='1900-01')calendar(m);else toast('已到可选月份边界');break;
 }
 case 'day':month=v.slice(0,7);go('records');focusDay=v;render();break;
 case 'nextTip':tipId=(tipId+1)%tips.length;render();break;
 case 'tip':showTip(+v);break;
 case 'tips':sheet('tips','育儿灵感',tips.map(([c,title],j)=>btn('tip:'+j,art(c)+`<span class="grow">${title}</span>`+arrow,'row')).join(''));break;
 case 'export':if(linkMode===2){toast('请在发起共享的手机导出备份');break}if(native)native.exportData();else{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='小羊足迹-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 }break;
 case 'import':if(linkMode){toast('请先结束共享再恢复备份');break}if(native)native.importData();else $('#backup').click();break;
 case 'restore':if(await commit(pending)){readError=false;month=current();go('home');toast('备份已恢复')}break;
 }
});
render();
if(native&&native.canAutoUpdate)launchTimer=setTimeout(checkAtLaunch,600);
if(readError)sheet('error','无法读取数据','为保留原记录，已暂停写入。请检查设备存储空间后重启。'+(native&&native.hasSnapshot&&native.hasSnapshot()?btn('recover','查看升级前的备份','primary'):''));

