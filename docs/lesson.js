'use strict';
let practiceReturn=null;
function inLesson(){return Number.isInteger(G?.lesson)}
// Trial service uses the same guest, path, ticket, till and friendship systems.
// Only the requested motion runs. Reading never consumes a minute of the day.
function drawLesson(){
 const card=$('lesson'),n=G.lesson;
 card.hidden=!inLesson();document.body.classList.toggle('learning',!card.hidden);
 if(card.hidden){card.innerHTML='';return}
 let title,copy,action,face=chefFace(0);
 const next=(label,go,emoji='')=>btn('learn:'+go,emoji+label,'primary');
 const watching=t=>'<span class="watching">'+t+'<i></i><i></i><i></i></span>';
 switch(n){
  case 0:
   title='早安，店长！';copy=G.opening17!=null?'我是春树。点布局看看店里怎么摆，选好后挂上喜欢的暖帘就能迎客啦。':'我是春树，站在回转带旁边的白帽师傅。先选一幅暖帘挂在门口，让街坊知道我们开张啦。';
   action=['靛青','桃红','竹绿'].map((name,i)=>btn('learn:open:'+i,'<i class="cloth dye'+i+'"></i>'+name,'choose')).join('');
   break;
  case 1:
   title='第一位客人来了';copy=G.waitForMe?'看门口那个想吃三文鱼的女孩，她叫小铃。点她打个招呼，请她进来吧。':'小铃正穿过暖帘。其他街坊也会自己走进来，不用每位都去招呼。';
   action=G.waitForMe?next('招呼小铃进店','greet',icon('bell',26)):watching('等小铃入座');face=0;break;
  case 2:
   title='给小铃倒杯热茶';copy='点一下客人就能招待她。送茶会让她愿意多等 7 秒，也更容易留下小费。';
   face=0;action=next('给小铃送茶','tea',icon('tea',26));break;
  case 3:
   title='认一认客人的心愿';copy='小铃说「好想吃三文鱼呀！」帮她选一盘，师傅会按单现做。';face=0;
   action=(G.opening17>=3?[4,3,6]:[2,0,1]).map(i=>btn('learn:dish:'+i,food(G.recipes[i],33)+(i>=3?G.recipes[i].name:fishNames[i]),'choose sushi')).join('');break;
  case 4:
   title=G.waitForMe?'第一份单点订单':'看师傅捏寿司';copy='师傅站在回转带边，伸手就能放盘。跟着小红旗，看看这盘三文鱼从哪个出餐口送到小铃面前。';
   action=G.waitForMe?next('交给师傅制作','send',food(G.recipes[G.opening17>=3?3:0],32)):watching('正在制作和配送');break;
  case 5:
   title='第一笔生意，赚了 '+money(balance(G.stats));
   copy='菜价 '+money(G.stats.sales)+'，小费和茶饮 '+money(G.stats.tips)+'，食材花了 '+money(G.stats.cost)+'。这次得到 '+(G.stats.tokens18||0)+' 枚寿司币。用它改善客席，集满三颗心还能留住常客。';
   action=next('看看自家的地皮','yard',icon('build',25));break;
  case 6:
   title='从 B1 开始扩店';copy='全街区有 16 块地。首次扩建需要 Lv.'+landSteps[0].lv+'、累计菜款 '+money(landSteps[0].sales)+'，购地和施工共 '+money(landSteps[0].price+landSteps[0].cost)+'。先在店内加座、延长回转带，点余额看进度。';
   action=next(practiceReturn?'回到我的店':'半速开始营业','finish',icon('sun',25));break;
 }
 const paying=n===4&&guests.some(g=>g.id===0&&g.count);
 const demo=n===4&&!G.waitForMe&&!paying;
 if(paying){
  face=0;title='跟小铃去买单';copy='小铃起身后就能腾出座位。收银员'+Cash19.person().name+'会在前台核对盘数、收款、递小票，这时店里才收到菜款和寿司币。';action=watching('等小铃吃完结账')
 }
 if(demo){title='看师傅捏寿司';copy='从取料到递盘，都在这里看。';action='<b class="watching" id="demoPhase">准备接单</b>'}
 if(G.opening17>=3)copy=copy.replaceAll('三文鱼','鸡蛋');
 const step=[1,2,3,4,4,5,6][n];
 card.innerHTML='<div class="lesson-bar"><b>'+(practiceReturn?'练习开店':'开店第一课')+'</b><span>'+step+' / 6</span><span class="lesson-progress" aria-hidden="true">'+[1,2,3,4,5,6].map(k=>'<i class="'+(k<=step?'on':'')+'"></i>').join('')+'</span><button data-go="learn:skip">'+(practiceReturn?'退出练习':'跳过教学')+'</button></div>'+
 '<div class="lesson-body">'+(demo?'<canvas id="demoCam" width="400" height="210" aria-label="单点制作特写"></canvas>':'<div class="lesson-face">'+portrait(face,64)+'</div>')+'<div><h2>'+title+'</h2><p id="lessonCopy">'+copy+'</p></div></div>'+
 Islands17.picker()+'<div class="lesson-buttons">'+action+'</div>';
 paintIcons(card)
}
function lessonStep(n){
 G.lesson=n;
 drawLesson();fit();hud();save()
}
function startPractice(){
 if(practiceReturn||inLesson()||placement||offlineRun)return;
 delete G.guideOffer;save();
 practiceReturn={snap:snapshot(),paused,mult,view3,cam:{...cam},magnify,pan,panY};
 modal='';$('shade').hidden=true;$('walkHelp').hidden=true;
 paused=false;view3=false;mult=1;pan=panY=0;magnify=1;resetKeys();
 startFresh();time=simTime;viewLabel();lessonStep(0)
}
function finishLesson(){
 if(!inLesson())return;
 if(practiceReturn){
  const prev=practiceReturn;restore(JSON.parse(prev.snap));
  practiceReturn=null;paused=prev.paused;mult=prev.mult;view3=prev.view3;cam=prev.cam;
  magnify=prev.magnify;pan=prev.pan;panY=prev.panY;
  time=simTime;viewLabel();toast('已回到第 '+G.day+' 天，练习不会改变店铺')
 }else{
  delete G.lesson;delete G.waitForMe;mult=.5;G.pace=mult;
  // Keep an in-flight greeting or ticket if the player skips mid-animation.
  spawnIn=guests.length||needSeat(0)?8:1.6;pan=panY=0;magnify=1;fx=[];
  toast(G.opening17>=3?'已开启半速 · 点时间切速，点天气暂停':'已开启半速 · 点左上角 0.5× 可切换速度')
 }
 resetKeys();drawLesson();hud();fit();last=performance.now();
 if(G.pending)endPanel();save()
}
function lessonAction(op,i){
 const g=guests.find(g=>g.id===0);
 if(op==='layout'&&G.lesson===0&&Number.isInteger(i)&&i>=0&&i<=5){G.cash=Economy21.opening;G.tokens18=i===3||i===4?10:0;Menu19.layout(i);return Islands17.choose(i)}
 if(op==='skip'||op==='finish'&&G.lesson===6){finishLesson();return}
 if(G.lesson===0&&op==='open'&&[0,1,2].includes(i)){
  G.curtain=i;
  const a=G.street.people;
  // Start just inside the frame, leaving space around the first visitor.
  G.street.people=a.filter(p=>p.id!==0&&(Math.abs(p.x-240)>47||p.y<-42));
  const p=passing(0,240,1,-16);p.mode='enter';p.v=53;G.street.people.push(p);
  G.waitForMe=true;lessonStep(1)
 }else if(G.waitForMe&&(op==='greet'&&G.lesson===1||op==='send'&&G.lesson===4)){
  delete G.waitForMe;if(op==='greet')sound('call');lessonStep(G.lesson)
 }else if(G.lesson===2&&op==='tea'&&g){
  offerTea(g);mote(g,'热茶 +7 秒');lessonStep(3)
 }else if(G.lesson===3&&op==='dish'&&g){
  if(i!==(G.opening17>=3?3:0)){
   $('lessonCopy').textContent=G.opening17>=3?'小铃想吃上面包着海苔的金黄色鸡蛋。':'小铃指了指橙色、有白色花纹的那盘。再找找「三文鱼」吧。';return
  }
  if(placeTicket(g,i,true)){G.waitForMe=true;fx=[];lessonStep(4)}
 }else if(G.lesson===5&&op==='yard')lessonStep(6)
}
function lessonTick(dt){
 simTime+=dt;time=simTime;
 streetTick(dt);
 // Keep the belt turning in the idle scene, but don't spoil any plates.
 const moving=!G.waitForMe&&(G.lesson===1||G.lesson===4);
 const speeds=allZones().map((_,i)=>sectionSpeed(i));
 const delta=dt*(moving?1:.66);
 for(const [i,z] of allZones().entries())z.phase=(z.phase+speeds[i]*delta)%z.route.length;
 belt=allZones()[0].phase;
 for(const p of plates)p.a=(p.a+speeds[p.zone]*delta)%allZones()[p.zone].route.length;
 const g=guests.find(v=>v.id===0);
 if(!(G.lesson===4&&g&&!G.waitForMe))kitchenDemo(delta,speeds);
 if(G.lesson===1&&g){
  if(g.path.length)stepWalker(g,dt);
  if(!g.path.length)lessonStep(2)
 }else if(G.lesson===4&&g&&!G.waitForMe){
  // Bring the order to her seat through the regular kitchen, without
  // advancing the wait timers, wages or opening hours.
  if(!g.count){
   ticketTick(dt,speeds);
   if(g.count){g.full=1;lessonStep(4)}
  }else if(!Register18.tick(g,dt)){
   if(g.state==='eat'&&(g.timer-=dt)<=0)checkout17(g);
   else if(g.state==='checkout'&&(g.checkoutLeft-=dt)<=0)leave(g)
  }
  if(['fromTill','out'].includes(g.state)){sound('up');lessonStep(5)}
 }
 for(const f of fx)f.life-=dt;
 fx=fx.filter(f=>f.life>0)
}
function lessonPointer(x,y){
 const bob=Math.round(Math.sin(time*5)*2);
 y+=bob;
 for(let i=0;i<2;i++){
  const c=i?'#ffde56':ink,dx=i?0:2;
  rect(x-4-dx,y-13-dx,8+2*dx,11+dx,c);
  for(let j=0;j<5;j++)rect(x-10-dx+2*j,y-3+2*j,20+dx*2-4*j,2+dx,c)
 }
}
function lessonMarks(){
 if(!inLesson())return;
 const g=guests.find(g=>g.id===0);
 if(G.lesson===0)lessonPointer(320,-6);
 else if(G.lesson===1&&G.waitForMe)lessonPointer(240,-85);
 else if(G.lesson===2&&g)lessonPointer(px(g.x)-5,py(g.z)-49);
 else if(G.lesson===4){
  const t=G.service.tickets[0];
  if(t?.step==='travel'){
   const q=beltPos(t.a,allZones()[0].route);
   lessonPointer(px(q.x),py(q.z)-38)
  }
 }else if(G.lesson===6){
  for(const {x,y,i} of lotSigns()){signArt(x,y,i);lessonPointer(x,y-24)}
 }
}
function offerTea(g){
 if(g.tea)return;
 g.tea=true;g.teaAt=simTime;g.flash=2;G.stats.tea++;G.loyalTea++
}
function openingHelp(){
 return '<div class="box learn-again">'+portrait(chefFace(0),40)+info('开店第一课','独立练习，保留当前进度。')+btn('practice','体验教学','mint')+'</div>'
}
function nextFirstJob(){
 const jobs=[
  [G.stats.invited||G.day>1,'招呼一位路人','点街上的人试着邀请。有人想吃还没解锁的食材，换个街坊再试试。','close','回到街边'],
  [G.loyalTea>=3,'试着送三杯茶','点吧台旁的客人，再点送茶。已送 '+Math.min(3,G.loyalTea)+' 杯。','close','回店试试'],
  [G.service.stock17?.some(v=>v&&(v.dish>=0||v.second>=0)),'选一道推荐菜','点推荐栏位，师傅空闲时会优先补这道菜。每条回转带最多可以推荐两道。','rail17:0','调备餐'],
  [G.recipes.filter(r=>r.extra<5).length>3,'做一道新寿司','从甜虾开始，选饭底和配料，研发后在菜单上架。','cook','去研发'],
  [G.arranged,'安排厨师站位','点师傅，选择紧贴回转带的绿色工位。转角处点相邻的带面，就能选出餐方向。','workpost','去排工位'],
  [Object.keys(G.service.seating18?.tiles||{}).length>0,'升级一个座位','用寿司币换道具，再选座位使用。抹茶会延长等餐时间，魅力高了椅子会变样。','seat18','看客席'],
  [G.builds>0,'添一件设施','选好设施后点地板格预览，确认后才扣款。先留够今天的租金。','build','去装修'],
  [G.estate.works>0,'第一次扩店','在地契图上挑一块共边的邻地，先看地价和日租，再决定是否施工。','planner','看规划']
 ];
 return jobs.find(j=>!j[0])
}
function firstSteps(){
 if(!G.gentle||G.day>5)return '';
 const t=nextFirstJob();
 return t?'<div class="box">'+portrait(chefFace(0),44)+info('春树的建议 · '+t[1],t[2])+btn(t[3],t[4],'mint')+'</div>':''
}
