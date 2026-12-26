// Only embedded by the desktop preview builder.
function demoData(){
 const items=[],members=[{id:'dad',role:'爸爸',name:''},{id:'mom',role:'妈妈',name:''},{id:'gran',role:'外婆',name:''}];
 for(let n=0;n<6;n++){
  const m=shift(current(),n-5),last=n===5?+today().slice(-2):27;
  const entry=(cat,title,note,cost,day)=>{
   items.unshift({author:{...members[(items.length+1)%3]},date:m+'-'+pad(Math.max(1,Math.round(day*last/20))),id:100+items.length,cat,title,note,type:cost===0?0:cost<0?2:1,cents:Math.round(100*Math.abs(cost))})
  };
  entry(2,'家人的成长红包','外婆给团团的每月成长小金库。',-[600,300,520,400,600,500][n],2);
  entry(1,'门诊报销','记录本月到账金额。',-[70,110,30,125,80,60][n],4);
  entry(0,'图书券补贴','社区共读活动的图书补贴。',-[20,40,15,50,25,40][n],5);
  entry(2,['纯棉连体衣','小羊餐盘','学步鞋和棉袜','儿童餐椅','秋天的外套','小熊保温杯'][n],'团团自己挑的颜色。',[168,82,196,298,219,128][n],8);
  entry(0,['布艺绘本','亲子音乐课','洞洞书套装','亲子游泳课','彩色积木','动物绘本套装'][n],'一起认识森林里的小动物，团团最喜欢长耳朵的小兔子。',[56,180,79,260,135,89.9][n],14);
  entry(1,['儿保门诊','儿童体检','口腔检查','生长发育评估','健康随访','常规体检'][n],'把身高和体重写进成长册，和上个月的记录放在一起。',[128,185,70,210,95,146][n],17);
  entry(2,['第一次挥手','一起玩躲猫猫','会拍小手啦','扶着沙发站起来','自己用勺子','第一次独立走路'][n],n===5?'从地垫的一端走到爸爸怀里，摇摇晃晃走了三步。我们都为团团鼓掌！':'把今天的小进步留在成长日记里。',0,20)
 }
 const photos=[0,2,5,8,135,308,421].map((days,i)=>{
  const at=new Date();at.setDate(at.getDate()-days);
  const palette=['#fbe4c7','#cfebfa','#e6e0fc','#f9d9de','#cef2de','#f4e5b6','#bdecef'];
  const subject=['sheep.svg',demoPics[2],demoPics[0],demoPics[1]][i%4];
  const illustration=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><rect width="400" height="400" fill="${palette[i]}"/><circle cx="320" cy="70" r="35" fill="#fff6ce"/><path d="M0 290Q100 215 210 279T400 268V400H0" fill="#fff" opacity=".6"/><image x="68" y="62" width="264" height="264" href="${subject}"/><text x="200" y="365" fill="#756761" text-anchor="middle" font-size="20">相册示例</text></svg>`;
  return {id:String(i+1).repeat(64),added:at.getTime(),date:iso(at),author:{...members[i%3]},note:['小羊陪我去春游','抱着小熊睡午觉','第一次自己翻绘本','体检又长高啦','和小羊合影','最喜欢的玩具熊','第一本布书'][i],preview:'data:image/svg+xml;base64,'+btoa(unescape(encodeURIComponent(illustration)))}
 });
 return {version:1,photos,members,active:'dad',name:'团团',birth:shift(current(),-15)+'-01',items}
}
function resetDemo(empty){
 db=empty?{version:1,name:'',birth:'',items:[]}:demoData();
 month=current();tipId=0;selected=null;go('home');clearTimeout(timer);$('#toast').textContent='';
}
function field(name,value){
 const el=$(name);el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));
}
function pulse(el){
 const pos=el.getBoundingClientRect(),ring=document.createElement('div');
 ring.className='hintPulse';ring.style.left=pos.x+pos.width/2+'px';ring.style.top=pos.y+pos.height/2+'px';document.body.appendChild(ring);
 ring.animate([{opacity:.9,scale:'.4'},{opacity:0,scale:'1.4'}],{duration:590,fill:'forwards'});
 setTimeout(()=>ring.remove(),600);
}
function tap(q){
 const node=$(q);if(!node)throw Error(q);
 pulse(node);node.click()
}
let demoRecord;
const draftTitle='亲子绘画课';
function demoStep(n){
 clearTimeout(timer);$('#toast').textContent='';month=current();
 switch(n){
 case 0:go('home');break;
 case 1:case 2:case 3:go('category',n-1);break;
 case 4:go('home');tap('nav .create');field('[name=title]',draftTitle);tap('[name=type][value="1"]');field('[name=amount]','68');field('textarea','团团第一次用手指画出一朵小花。');break;
 case 5:go('records');field('#query',db.items.some(r=>r.title===draftTitle)?draftTitle:'绘本');break;
 case 6:go('stats');break;
 case 7:go('mine');tap('[data-a=family]');break;
 case 8:go('home');tap('.rows .row');break;
 case 10:go('album');break;
 case 9:go('mine');tap('[data-a=calendar]');break;
 }
}
function demoAction(a){
 switch(a){
 case 'photo':tap('.photoTile');break;
 case 'mom':tap('[data-a="switch:mom"]');break;
 case 'relation':tap('[data-a=identity]');break;
 case 'detail':tap('.rows .row');break;
 case 'close':tap('[data-a=close]');break;
 case 'edu':tap('[data-a="cat:0"]');break;
 case 'med':tap('[data-a="cat:1"]');break;
 case 'life':tap('[data-a="cat:2"]');break;
 case 'home':tap('nav [data-a=home]');break;
 case 'list':window.scrollTo({top:document.body.scrollHeight,behavior:'smooth'});break;
 case 'save':tap('form .primary');demoRecord=db.items[0].id;break;
 case 'found':tap('[data-a="detail:'+demoRecord+'"]');break;
 case 'edit':tap('[data-a=edit]');field('[name=amount]','58');break;
 case 'again':field('#query',draftTitle);break;
 case 'remove':tap('[data-a=remove]');break;
 case 'delete':if(selected.id===demoRecord)tap('[data-a=delete]');demoRecord=null;break;
 case 'prev':tap('[data-a=prev]');break;
 case 'next':tap('[data-a=next]');break;
 case 'table':tap('summary');break;
 case 'tips':tap('[data-a=tips]');break;
 case 'tip':tap('[data-a="tip:0"]');break;
 }
}
window.preview={step:demoStep,act:demoAction,reset(empty){demoRecord=null;resetDemo(empty)},returnHome(){go('home')},state(){return [db.items.length,page,dialog]}};
resetDemo(false);

