const find=s=>document.querySelector(s),app=find('#app');
const chapter=[
 ['成长首页','从团团的首页开始','点开教育、医疗或生活，查看本月收支。最近足迹里，藏着团团第一次独立走路的故事。'],
 ['教育记录','一起读过的绘本','查看近六个月的教育支出，向下滚动到记录明细。点开绘本条目，可以看到金额和当时的月龄。'],
 ['医疗明细','把体检和报销放在一起','橙色表示支出，绿色表示收入。在记录明细中选择收入，可以单独核对报销记录。'],
 ['生活点滴','留住第一次独立走路','点开生活记录，看当时写下的细节。选择“点滴”就能只记故事，不影响收支。'],
 ['新增足迹','记一笔亲子绘画课','这节课花了 68 元。点“保存足迹”，看看首页的教育记录和本月支出发生了什么变化。'],
 ['查询与修改','找到记录，再修改或删除','在搜索框里输入标题，点开记录即可编辑。删除需要再次确认，收支统计会同步更新。'],
 ['月度对比','对比每个月的收支','用月份两侧的箭头切换月份，也可以点折线上的月份。展开“逐月明细”查看具体金额。'],
 ['家庭共享','全家共享一本成长日记','添加成员并选择与宝宝的关系，或点“切换”使用已有身份。安卓手机还可以通过同一 Wi‑Fi 加入家庭。'],
 ['足迹创建者','看看这条足迹来自谁','每条足迹都会标注创建者。切换到妈妈的身份再编辑，原来爸爸写下的足迹仍显示“来自爸爸”。'],
 ['日历与备份','按天回看成长足迹','圆点标出有记录的日子。关闭日历后，在“我的”中可以查看育儿灵感，或导出和恢复备份。'],
 ['成长相册','左右滑动，翻看成长手帐','小羊吃完草，会跳到分类图标后捉迷藏。趁它吃草时点一个分类，看看它会躲到哪里。点开大图可以左右拖动，演示照片为 AI 生成。']
];
const tasks=[
 [0,3200],[0,2800,'detail','点开最近足迹，查看家庭故事和宝宝当时的月龄。'],[0,650,'close'],
 [1,2800,'edu'],[1,1600,'list'],[1,2000,'detail'],[1,600,'home'],
 [2,2600,'med'],[2,1900,'list'],[2,550,'home'],
 [3,1900,'life'],[3,1300,'list'],[3,2500,'detail'],[3,550,'home'],
 [4,3400],[4,2300,'save','已保存绘画课，首页的教育记录增加一条，支出增加 68 元。'],
 [5,1750,null,'输入“亲子绘画课”，在全部足迹里找到刚才的记录。'],[5,1500,'found'],[5,2300,'edit','实际只花了 58 元。点编辑，更正金额后保存。'],[5,1500,'save','保存后，列表中的绘画课支出变为 58 元。'],[5,650,'again'],[5,950,'found'],[5,1900,'remove','演示记录可以删除。确认前，请先核对足迹标题。'],[5,1400,'delete','绘画课已移除，统计金额也会同步扣除。'],
 [6,2450],[6,1950,'prev','切换到上个月，查看当月收支、结余以及前六个月的趋势。'],[6,900,'next'],[6,2750,'table','逐月明细列出每个月的支出和收入，可以直接核对金额。'],
 [7,2700],[7,2100,'mom','切换为妈妈后，可以查看全家的记录。接下来新增的足迹会显示“来自妈妈”。'],[7,1800,'relation','在“我与宝宝的关系”中选择称呼，也可以自定义关系。'],
 [8,2900],[8,1800,'close','最近足迹和各板块的记录明细都会显示创建者。'],
 [9,2600],[9,2350,'close','在“我的”导出备份，可以将成长记录保存为本地文件。'],[9,1100,'tips','育儿灵感收录了亲子互动和接种陪伴提示。'],[9,2500,'tip','点下方的来源链接，可以用浏览器打开参考资料。'],
 [10,3000],[10,2500,'photo']
];
const num=i=>String(i+1).padStart(2,'0');
let at=0,index=0,playing=false,clock,manualMode=false,paused=false,done=false;
const model=()=>app.contentWindow.preview;
function resize(){
 let scale=Math.min(1.05,(innerHeight-52)/898,(innerWidth<721?innerWidth-40:innerWidth<851?innerWidth-438:innerWidth*.46)/410);
 scale=Math.max(.5,scale);
 find('#viewport').style.width=410*scale+'px';find('#viewport').style.height=898*scale+'px';
 find('#phone').style.transform='scale('+scale+')';
}
resize();addEventListener('resize',resize);
function title(i,text){
 at=i;
 find('#part').textContent=num(i)+'   /   '+chapter.length;
 find('h1').textContent=chapter[i][1];find('#desc').textContent=text||chapter[i][2];
 document.querySelectorAll('.menu button').forEach((el,k)=>el.classList.toggle('sel',i===k));
 document.querySelectorAll('.track span').forEach((el,k)=>el.className=k===i?'current':k<i?'past':'');
}
const note='可直接操作手机。样例仅用于演示，刷新后恢复初始状态。';
function playLabel(){
 find('#play').innerHTML='<svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><path d="'+(playing?'M3 2h4v14H3zM11 2h4v14h-4z':'M4 2l12 7-12 7z')+'"/></svg>'+(playing?'暂停演示':paused?'继续演示':done?'重新播放':'自动演示');
}
function stop(){
 clearTimeout(clock);playing=paused=done=false;index=0;playLabel()
}
function takeOver(){
 if(playing||paused||done){stop();find('#note').textContent='已切换为手动体验。重新自动演示会载入初始样例。'}
}
function select(i){stop();title(i);model().step(i);find('#note').textContent=manualMode?'当前为手动体验，点“重置样例”可恢复演示数据。':note}
function advance(){
 if(index===tasks.length){
  stop();done=true;playLabel();model().returnHome();title(0);
  find('h1').textContent='演示完成，轮到你啦';find('#desc').textContent='直接操作手机，或选择下方任一步骤重新体验。点击“空白体验”可以从创建宝宝档案开始。';find('#note').textContent=note;return;
 }
 const [i,ms,action,text]=tasks[index++];
 title(i,text);
 if(action)model().act(action);else model().step(i);
 clock=setTimeout(advance,ms);
}
function confirmReset(){
 return !manualMode||confirm('这会清除本次手动体验的修改，是否继续？')
}
function start(){
 if(playing){clearTimeout(clock);playing=false;paused=true;playLabel();find('#note').textContent='已暂停。点“继续演示”接着播放，或直接操作手机。';return}
 if(!paused){if(!confirmReset())return;model().reset(false);manualMode=false;index=0}
 done=false;playing=true;paused=false;playLabel();find('#note').textContent='正在自动演示，点击手机即可接手操作。';advance()
}
app.onload=()=>{
 if(!model())return;
 chapter.forEach(([label],k)=>{
  const b=document.createElement('button');b.innerHTML='<span>'+num(k)+'</span>'+label;b.onclick=()=>select(k);
  find('.menu').append(b);find('.track').append(document.createElement('span'));
 });
 const doc=app.contentDocument;
 doc.addEventListener('pointerdown',takeOver,true);doc.addEventListener('wheel',takeOver,true);doc.addEventListener('keydown',takeOver,true);
 doc.addEventListener('submit',()=>{if(!playing)manualMode=true},true);
 doc.addEventListener('click',e=>{if(!playing&&e.target.closest('[data-a=delete],[data-a=restore]'))manualMode=true},true);
 find('#play').onclick=start;
 find('#back').onclick=()=>{takeOver();app.contentWindow.appBack()};
 find('#next').onclick=()=>select((at+1)%chapter.length);
 for(const name of ['fresh','reset'])find('#'+name).onclick=()=>{
  if(!confirmReset())return;
  const blank=name==='fresh';stop();manualMode=blank;model().reset(blank);title(0);
  find('#note').textContent=blank?'空白体验仅在本页有效，请勿填写真实隐私信息。':note;
  if(blank){find('h1').textContent='创建宝宝的第一条足迹';find('#desc').textContent='先点“设置宝宝生日”，再点底部加号添加一条成长记录。选择“重置样例”可返回演示档案。'}
 };
 playLabel();title(0);find('#note').textContent=note;
 if(location.hash==='#album'||document.body.hasAttribute('data-album'))select(10);
};
app.srcdoc=embedded;
