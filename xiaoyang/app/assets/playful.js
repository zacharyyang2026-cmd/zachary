'use strict';
// The meadow stays in the date row. The lamb and butterfly share the entire header.
const playArt=`<svg class="lambStage" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round" focusable="false">
 <g class="lawn"><ellipse class="shade" fill="#7ba858" cx="116" cy="62" rx="36" ry="3"/><g fill="#84be4f" stroke="#568b3c" stroke-width="1.5">
   <path d="M62 62Q60 55 55 54Q63 53 66 62M71 62Q74 57 80 57L74 63"/>
   <path class="blade" d="M67 63Q65 53 60 49Q67 48 69 57Q70 48 76 46Q73 52 72 62Z"/>
  </g>
</g>
 <g class="sheepRig" stroke="#643e2b" stroke-width="2.3" fill="#fffdf3">
  <g fill="#f6c696">
   <path class="legFar" d="M109 46L108 58Q109 62 116 60L118 47"/>
   <path class="legBackFar" d="M122 47L123 58Q126 62 131 59L131 46"/>
   <g class="legFront"><path d="M99 46L98 59Q100 64 107 61L110 46" fill="#ffe0b4"/><path fill="#8b5331" d="M99 58h8l-1 3q-8 2-7-3"/></g>
   <g class="legBack"><path d="M134 46L136 60Q140 64 145 60L143 44" fill="#ffe0b4"/><path fill="#8b5331" d="M136 58h8v3q-7 2-8-3"/></g>
  </g>
  <g class="breathe">
   <path class="wag" d="M143 32Q144 22 151 23Q160 22 158 30Q159 37 147 38Z"/>
   <path d="M92 32Q89 23 101 21Q105 12 116 17Q123 10 132 18Q144 15 145 25Q155 30 149 38Q153 48 142 50Q139 57 130 53Q121 60 115 54Q104 58 100 50Q87 51 92 41Z"/>
   <path fill="#f6e7ce" stroke="none" d="M101 46Q131 53 147 33Q149 35 146 38Q150 45 140 48Q138 54 130 50Q122 57 115 51Q104 55 101 46Z"/>
   <path fill="none" stroke="#e7cead" stroke-width="1.8" d="M126 27q5-6 9 0q2 6-4 5"/>
   <path fill="#ff9351" d="M101 23Q114 27 112 39L125 44L119 47L120 51L108 45L99 50L94 42Z" stroke-width="1.9"/>
   <g class="bell"><circle cx="103" cy="50" r="4" fill="#ffca33" stroke-width="1.6"/><path d="M103 52v2" stroke-width="1.4"/></g>
  </g>

  <g class="head">
   <path d="M65 28Q58 23 65 16Q62 7 73 8Q79 1 86 6Q96 2 99 11Q108 9 108 19Q116 24 110 30Q113 39 104 41Q101 49 93 46Q88 52 80 47Q68 49 68 41Q58 36 65 28Z"/>
   <path fill="#ffdaac" d="M70 27Q58 21 57 29Q58 37 70 33Z"/>
   <path class="ear" fill="#ffdaac" d="M102 26Q116 21 117 29Q116 37 104 33Z"/>
   <path fill="#ffdfb3" d="M69 24Q72 28 78 24Q83 29 89 24Q95 28 99 24Q108 37 94 43Q75 50 67 39Q62 32 69 24Z"/>
   <path fill="none" stroke-width="1.65" d="M81 15q1-5 6-3q3 3-1 4"/>
   <path fill="#f7b16d" stroke-width="2" d="M71 16C63 9 55 18 60 24C64 30 72 26 70 21Q68 17 65 21M100 14C109 9 116 19 110 25C103 31 94 24 98 18Q102 14 105 19Q106 23 102 22"/>
   <g stroke="none" fill="#fd9984"><ellipse cx="71" cy="36" rx="3.9" ry="2.1"/><ellipse cx="94" cy="36" rx="4.4" ry="2.1"/></g>
   <g class="eyes" fill="#583428" stroke="none"><ellipse cx="74" cy="31.7" rx="2.1" ry="2.9"/><ellipse class="rightEye" cx="90" cy="31.7" rx="2.1" ry="2.9"/></g>
   <path class="lids" d="M71 33q3-4 6 0m10 0q3-4 6 0" fill="none" stroke-width="1.9"/>
   <path d="M79 35q1.5 1.5 3 0" stroke-width="1.7" fill="none"/>
   <path class="wink" d="M87 33q3-4 6 0" fill="none" stroke-width="1.8"/><g class="jaw">
    <path d="M77 39q3 3 7 0" fill="none" stroke-width="1.8"/>
    <path class="bite" d="M81 40Q73 40 65 35Q74 33 78 38Q69 36 62 42Q72 44 81 40Z" stroke="#568b3c" fill="#9ad04c" stroke-width="1.55"/>
   </g>
  </g>
 
 </g>
 <g class="fly" stroke="#b56549" stroke-width="1.2">
  <path class="wing" fill="#ffb67d" d="M165 20Q155 9 156 19Q156 23 161 22Q156 28 165 24Q173 29 170 22Q177 21 175 16Q173 10 165 20Z"/>
  <path d="M165 24v-5l-2-3m2 3 2-4" fill="none"/>
 </g>

 <path class="heart" d="M48 29C35 22 44 15 48 21C52 15 61 22 48 29" fill="#ff8b7a" stroke="#cd6054" stroke-width="1.25"/>
 <g class="glints" fill="#ffc642" stroke="#dc8830" stroke-width="1.1">
  <path d="M-35-9Q-34-2-29-1Q-34 0-35 6Q-36 0-41-1Q-36-2-35-9Z"/>
  <path d="M34-16Q35-11 39-10Q35-9 34-4Q33-9 29-10Q33-11 34-16Z"/>
 </g>
 <g class="puff" fill="#fffef8" stroke="#ba986c" stroke-width="1"><circle cx="-22" cy="-6" r="3"/><circle cx="-29" cy="-11" r="1.8"/><circle cx="22" cy="-3" r="3.5"/><circle cx="29" cy="-8" r="2"/></g>
</svg>
<svg class="peekFeet" aria-hidden="true" focusable="false"><g class="hooves" stroke-linejoin="round" fill="#ffda9f" stroke="#704127" stroke-width="1.8">
 <path d="M-17 2c-1-11 12-11 11 0q-5 7-11 0M6 2c-1-11 12-11 11 0q-5 7-11 0"/>
 <path d="M-16 1q5 2 9 0v3q-4 4-9 0ZM7 1q5 2 9 0v3q-4 4-9 0Z" fill="#92583b"/>
</g></svg>`;


let lambPlayer;
function mountLamb(area){
 // Filters redraw the album. Keep the current route and time across those redraws.
 if(!area){if(lambPlayer)lambPlayer.stop();lambPlayer=null;return}
 if(lambPlayer){lambPlayer.attach(area);return}
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const random=(lo,hi)=>lo+Math.random()*(hi-lo);
 const choose=a=>a[Math.floor(Math.random()*a.length)];
 const clamp=n=>Math.min(1,Math.max(0,n));
 const ease=n=>{const x=clamp(n);return x*x*(3-2*x)};
 const rise=(t,start,end)=>ease((t-start)/(end-start));
 const bump=(t,a,b,c,d)=>rise(t,a,b)*(1-rise(t,c,d));
 const lerp=(a,b,t)=>a+(b-a)*t;
 const sin=Math.sin,pi=Math.PI;
 const matrix=(x,y,s,angle=0)=>'translate('+x+' '+y+') rotate('+angle+') scale('+s+')';
 const scale=(x,y,w,h)=>'translate('+x+' '+y+') scale('+w+' '+h+') translate('+(-x)+' '+(-y)+')';
 const rotate=(a,x,y)=>'rotate('+a+' '+x+' '+y+')';
 let field,parts,slots,home,topLimit,raf=0,time=0,last=0,blinkAt=1.4,earAt=.6,visible=true;
 let plan=[],beat,previousRoute=[],lastDir=1,invite=-1,found=null;
 const transform=(part,value)=>parts[part].setAttribute('transform',value);
 const show=(part,alpha)=>parts[part].setAttribute('opacity',clamp(alpha));
 const anchor=i=>i<0?home:slots[i];
 function route(first){
  // Alternate sides, cross a gap, occasionally double back for a second look.
  let start=invite>=0?invite:choose([0,1,2,4,5].filter(i=>i!==previousRoute[0]));
  invite=-1;
  let stops=[start];
  const count=first?3:choose([2,3,3,4]);
  while(stops.length<count){
   const from=stops[stops.length-1];
   const options=[0,1,2,3,4,5].filter(i=>!stops.includes(i)&&Math.abs(i-from)<=3);
   stops.push(choose(options.length?options:[0,1,2,3,4,5].filter(i=>!stops.includes(i))));
  }
  previousRoute=stops;
  for(let i=0;i<stops.length;i++){
   const target=stops[i];
   plan.push({kind:'jump',from:i?stops[i-1]:-1,to:target,duration:i?random(.58,.8):random(.79,.94),arc:random(.86,1)});
   plan.push({kind:'peek',from:target,to:target,duration:random(1.22,1.94),
    side:target===0?1:target===5?-1:choose([-1,1]),shy:Math.random()<.4,wink:Math.random()<.55});
  }
  plan.push({kind:'jump',from:stops[stops.length-1],to:-1,duration:random(.82,.99),arc:random(.84,.98)});
  plan.push({kind:'settle',from:-1,to:-1,duration:.52});
 }
 function meal(first=false){
  const bites=first?1:choose([1,2,2,3]);
  for(let i=0;i<bites;i++)plan.push({kind:'nibble',from:-1,to:-1,duration:first?2.85:random(2.35,3.65),
   chews:choose([2,3,4]),depth:random(33,38),happy:first||Math.random()<.45});
  plan.push({kind:'look',from:-1,to:-1,duration:random(.46,.8)});
  route(first);
 }
 function next(){
  if(!plan.length)meal();
  beat=plan.shift();
  if(beat.kind==='jump')lastDir=anchor(beat.from).x>=anchor(beat.to).x?1:-1;
  field.dataset.motion=beat.kind;
 }
 function measure(){
  const rect=field.getBoundingClientRect(),box=field.querySelector('.pasture').getBoundingClientRect();
  const unit=Math.min(box.width/204,box.height/72);
  home={x:box.x-rect.x+box.width/2+unit*5,y:box.y-rect.y+box.height/2+unit*26,s:unit};
  slots=[...field.querySelectorAll('.sceneTopics button span')].map(node=>{
   const r=node.getBoundingClientRect(),size=node.offsetWidth;
   const top=r.y-rect.y+(r.height-size)/2;
   return {x:r.x-rect.x+r.width/2,top,y:top+size*.74,w:size,s:size/116}
  });
  topLimit=field.querySelector('.title').getBoundingClientRect().bottom-rect.top-3;
  if(!beat){meal(true);next()}
  draw();
 }
 function draw(){
  const still=reduce.matches,t=still ? .27 : clamp(time/beat.duration),kind=still?'nibble':beat.kind;
  const from=still?home:anchor(beat.from),to=still?home:anchor(beat.to);
  const clock=still?0:elapsed;
  const breath=sin(clock*4.5),flutter=sin(clock*12);
  let x=from.x,y=from.y,s=from.s,dir=kind==='nibble'||kind==='look'?1:lastDir;
  let pitch=0,stretch=1,head=-2+breath*2,hx=0,hy=0,eyeX=0;
  let lid=still?1:bump(clock,blinkAt,blinkAt+.055,blinkAt+.088,blinkAt+.16);
  let ear=-3+3*breath-24*bump(clock,earAt,earAt+.11,earAt+.13,earAt+.3);
  let tail=-6+7*flutter,legs=0,kick=0,bell=4*breath,jaw=0,leaf=0;
  let heart=0,glint=0,feet=0,wink=0,shadow=0,blade=1,peek=0,dust=0;
  let flyX=home.x+65*home.s,flyY=home.y-46*home.s;
  let nod=0,turn=0;
  if(kind==='nibble'){
   const down=bump(t,.035,.25,.38,.54),n=(still?3:beat.chews);
   const munch=clamp((t-.49)/.43);
   jaw=(1-Math.cos(munch*n*2*pi))*.5;
   nod=down*(1+.045*sin(t*49));
   head=-(still?36:beat.depth)*nod+3*breath-5*jaw;
   hx=-10*nod-1.5*jaw;hy=2*nod+jaw;
   lid=Math.max(lid,bump(t,.16,.22,.39,.47),bump(t,.69,.73,.78,.82));
   tail-=16*down*sin(t*31);bell+=-15*down+7*jaw;
   leaf=rise(t,.33,.39)*(1-munch)*1.12;
   blade=1-.85*bump(t,.35,.43,.76,.99);
   heart=!still&&beat.happy?bump(t,.58,.67,.8,.96):0;
   shadow=1;eyeX=-.5;
  }else if(kind==='look'){
   const notice=rise(t,.04,.35);
   head=14*notice+4*sin(t*8);ear-=20*notice;tail-=16*notice;
   const goal=anchor(plan[0].to);
   eyeX=Math.sign(goal.x-home.x)*notice;
   flyX=lerp(flyX,goal.x,ease(t)*.55);flyY-=42*ease(t);
   stretch=1+.07*notice-.27*rise(t,.7,1);shadow=1;
   turn=goal.x>home.x?rise(t,.36,1):0;
   if(turn>.5)dir=-1;
  }else if(kind==='jump'){
   // A ballistic arc with fixed feet at landing, and tucked and extended legs in flight.
   const arc=4*t*(1-t),fromHome=beat.from<0,goingHome=beat.to<0;
   const speed=Math.abs(to.x-from.x);
   const airSize=Math.min(.59,from.w?from.w/83:to.w/83);
   const apex=topLimit+airSize*63+2+(fromHome||goingHome?7:0)+(1-beat.arc)*30;
   const height=(from.y+to.y)*.5-apex;
   x=lerp(from.x,to.x,t);y=lerp(from.y,to.y,t)-arc*height;
   s=lerp(lerp(from.s,to.s,t),airSize,arc);
   pitch=dir*(19-39*t)*sin(pi*t)**.55;
   legs=sin(pi*t);kick=sin(2*pi*t);tail=-27*legs;ear+=23*kick;
   stretch=1-.2*(1-rise(t,0,.14))+.08*kick;
   head=9*kick;bell=26*kick;eyeX=-.75;
   if(fromHome){shadow=1-rise(t,0,.25);dust=bump(t,0,.08,.13,.31)}
   if(goingHome)shadow=rise(t,.71,1);
   // The butterfly goes first, like a moving target.
   const guide=fromHome?lerp(.55,1,ease(t*1.55)):ease(t*1.6);
   const goalX=goingHome?home.x+65*home.s:to.x+(to.x>fieldWidth/2?-1:1)*39;
   flyX=lerp(fromHome?home.x+65*home.s:from.x+(from.x>fieldWidth/2?-1:1)*39,goalX,guide);
   flyY=lerp(fromHome?home.y-46*home.s:from.top-13,goingHome?home.y-46*home.s:to.top-13,guide)-sin(guide*pi)*15;
  }else if(kind==='peek'){
   const up=bump(t,.14,.37,.72,.94);
   peek=up*(beat.shy?1-.42*bump(t,.39,.49,.51,.61):1);
   const side=beat.side,tip=sin(pi*rise(t,.32,.79));
   // The head moves independently of the hidden body. Hooves rest on the rim.
   const headSize=Math.min(.65,from.w/71);
   const lean=side*((beat.shy?6:3.5)+tip*(beat.shy?5:3.5));
   const faceX=from.x+peek*lean;
   const faceY=lerp(from.y-from.w*.25,from.top-12,peek)-1.2*breath;
   s=from.s*(1-.18*up);
   const goal=anchor(plan[0].to);
   turn=dir!==(goal.x>from.x?-1:1)?rise(t,.93,1):0;
   head=side*(7+10*tip)*peek;
   const z=lerp(from.s,headSize,peek)/s;
   hx=(faceX-x)/s*dir+24;hy=(faceY-y)/s+34;
   transform('head','translate('+(83+hx)+' '+(28+hy)+') rotate('+head+') scale('+z+') translate(-83 -28)');
   feet=bump(t,.28,.36,.75,.86);
   transform('hooves',matrix(from.x+side*2,from.top+1,headSize*feet));
   lid=Math.max(lid,bump(t,0,.1,.16,.28));
   wink=beat.wink?bump(t,.47,.53,.61,.68):0;eyeX=dir*side*sin(t*8);
   glint=bump(t,.29,.39,.45,.65);
   transform('glints',matrix(faceX,faceY,headSize*(.8+.55*tip)));
   flyX=from.x+(from.x>fieldWidth/2?-1:1)*39;flyY=from.top-13;
   stretch=1-.17*rise(t,.86,1);
  }else{
   const spring=sin(t*3*pi)*(1-t)**2;
   shadow=1;stretch=1-.34*spring;
   head=-15*spring;bell=28*spring;dust=bump(t,0,.18,.28,.83);
   if(dir===-1){turn=rise(t,.3,.91);if(turn>.5)dir=1}
  }
  // All coordinates are local to this header. No per-frame layout reads.
  transform('lawn',matrix(home.x,home.y,home.s)+' translate(-107 -62)');
  transform('shade',scale(116,62,.45+.55*shadow,1));show('shade',shadow*.84);
  transform('blade',scale(68,62,1,blade));
  transform('sheepRig',matrix(x,y,s,pitch)+' scale('+(dir*(1-.52*sin(turn*pi)))+' '+stretch+') translate(-107 -62)');
  transform('breathe',scale(121,54,1,1+.025*breath-.055*nod));
  if(kind!=='peek')transform('head','translate('+hx+' '+hy+') '+rotate(head,103,32));
  transform('legFront',rotate(36*legs+23*kick,105,47));
  transform('legFar',rotate(-26*legs-12*kick,113,48));
  transform('legBack',rotate(-49*legs+16*kick,137,48));
  transform('legBackFar',rotate(21*legs+24*kick,126,49));
  transform('ear',rotate(ear,103,27));transform('bell',rotate(bell,104,45));transform('wag',rotate(tail,144,34));
  transform('eyes','translate('+eyeX+' 0) '+scale(81,32,1,1-lid));show('lids',rise(lid,.6,.92));
  show('rightEye',1-wink);show('wink',wink*(1-lid));
  transform('jaw','translate('+(1.2*jaw)+' '+(jaw*1.2)+') '+scale(80,40,1-.28*jaw,1));
  transform('bite',rotate(13*jaw,80,40)+' '+scale(80,40,leaf,leaf));
  transform('heart',matrix(home.x-58*home.s,home.y-(27+22*t)*home.s,home.s*heart,-13)+' translate(-48 -23)');
  if(found&&!still){
   const age=(elapsed-found.at)/.79,spot=slots[found.i];
   heart=bump(age,0,.18,.65,1);
   transform('heart',matrix(spot.x+(spot.x>fieldWidth/2?-1:1)*24,spot.top-7-21*age,heart,-10)+' translate(-48 -23)');
   if(age>=1)found=null;
  }
  show('heart',heart);show('hooves',feet);show('glints',glint);
  const dustPhase=kind==='jump'?t*3:t;
  transform('puff',matrix(home.x,home.y,home.s*(.8+.75*dustPhase)));show('puff',dust);
  const bx=Math.max(11,Math.min(fieldWidth-11,flyX+sin(clock*3.6)*5));
  transform('fly',matrix(bx,Math.max(topLimit+4,flyY+5*sin(clock*4.1)),Math.max(.62,home.s),18*sin(clock*4.3))+' translate(-165 -20)');
  transform('wing',scale(165,20,.68+.32*sin(clock*24),1));
 }
 let elapsed=0,fieldWidth=0;
 function frame(now){
  raf=0;
  if(!field.isConnected||!visible||document.hidden||reduce.matches)return;
  const dt=last?Math.min(.075,(now-last)/1000):0;
  last=now;
  if(!dialog){
   time+=dt;elapsed+=dt;
   if(elapsed>blinkAt+.2)blinkAt=elapsed+random(.85,3.4);
   if(elapsed>earAt+.4)earAt=elapsed+random(.6,2.8);
   if(time>=beat.duration){time-=beat.duration;next()}
   draw()
  }
  raf=requestAnimationFrame(frame)
 }
 function sync(){
  cancelAnimationFrame(raf);raf=0;last=0;
  field.querySelector('.pasture').disabled=reduce.matches;
  if(reduce.matches){draw();return}
  if(visible&&!document.hidden)raf=requestAnimationFrame(frame)
 }
 function layout(){fieldWidth=field.clientWidth;measure()}
 const resize=window.ResizeObserver?new ResizeObserver(layout):null;
 const visibility=window.IntersectionObserver?new IntersectionObserver(items=>{
  for(const entry of items)if(entry.target===field){visible=entry.isIntersecting;sync()}
 }):null;
 function attach(node){
  if(resize)resize.disconnect();if(visibility)visibility.disconnect();
  field=node;visible=true;parts={};
  field.querySelectorAll('svg.lambStage [class],svg.peekFeet [class]').forEach(e=>parts[e.getAttribute('class')]=e);
  layout();field.dataset.motion=beat.kind;
  field.querySelector('.pasture').disabled=reduce.matches;
  if(resize)resize.observe(field);
  if(visibility)visibility.observe(field);
  sync()
 }
 function stop(){
  cancelAnimationFrame(raf);if(resize)resize.disconnect();if(visibility)visibility.disconnect();
  window.removeEventListener('resize',layout);document.removeEventListener('visibilitychange',sync);reduce.removeListener(sync)
 }
 function play(i){
  if(reduce.matches)return;
  if(beat.kind==='nibble'){
   invite=i;plan=[];route(true);
   beat={kind:'look',duration:.5,from:-1,to:-1};time=0;field.dataset.motion='look'
  }else if(i>=0&&(beat.kind==='peek'||beat.kind==='jump')){
   const current=beat.to;
   if(current<0){invite=i;return}
   if(i===current){
    found={at:elapsed,i};
    const peek=beat.kind==='peek'?beat:plan[0];
    peek.wink=true;peek.shy=false;
    if(beat.kind==='peek'&&time<.23*beat.duration)time=.23*beat.duration;
   }else{
    // Redirect only the upcoming jump, never move an airborne lamb abruptly.
    const start=beat.kind==='peek'?0:1;
    if(plan[start]?.to<0)return;
    const old=plan[start].to;
    for(const p of plan.slice(start))for(const k of ['from','to']){
     if(p[k]===old)p[k]=i;else if(p[k]===i)p[k]=old
    }
   }
  }else if(i>=0)invite=i;
 }
 window.addEventListener('resize',layout);document.addEventListener('visibilitychange',sync);reduce.addListener(sync);
 attach(area);
 lambPlayer={stop,attach,play}
}
