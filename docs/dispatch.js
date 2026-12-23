'use strict';
// Central service board and per-zone routing controls.
const zoneTag=i=>'<b class="zoneTag" style="background:'+zoneColors[i]+'">'+sectionName(i)+'</b>';
function serviceTabs(op){
 return '<div class="wrap dispatchTabs">'+[['wishes22','顾客心愿'],['station','分区派遣'],['orders','单点追踪'],['camp','修行'+(campBadge()?' !':'')],['lounge','休闲区']].map(([id,label])=>btn(id,label,op===id?'mint':'')).join('')+'</div>'
}
function describeRecipe(r){
 const areas=kitchens(r),need=dishNeed(r);
 return '<span class="rankNeed">厨 Lv.'+need+'</span> '+(areas.length?'<span class="green">'+areas.map(i=>'ABCD'[i]).join('、')+' 区可做</span>':'<span class="red">暂无合格厨师</span>')
}
function menu(keep=false){
 const on=active().length;
 let a='<div class="wrap">'+btn('cook','研发新品','primary')+btn('station','分区派遣','mint')+btn('orders','查看单点')+'</div>';
 a+=Menu19.mini()+Rail17.mini(0)+Lab18.mini()+Market.promo();
 a+='<div class="notice">'+(towerCount()>1?'全店共用菜单，以下显示 '+(floorNo+1)+' 楼厨师的能力。':'')+'回转菜仅在有合格厨师的分区上带。单点可在同层跨区送达。两用菜同时接受这两种订单。<div class="sub">今日人气 · '+fishNames[trend()]+'每盘多赚 '+money(50+seasonTip(level()))+'。未上架时也可预设供应方式。</div></div>';
 const indices=G.recipes.map((r,i)=>i).sort((a,b)=>Number(G.recipes[b].active)-Number(G.recipes[a].active));
 for(let i of indices){
  const r=G.recipes[i];
  a+='<div class="recipeTicket '+(!r.active?'stored':'')+'"><div class="row">'+food(r,59)+info(esc(r.name)+(r.fish===trend()&&Menu19.market(r)?' <em class="tag">人气</em>':''),money(r.price)+' · 风味 '+r.taste+(r.artisan18?' · 试作 +'+money(r.artisan18):'')+(Menu19.market(r)&&Market.premium(r.fish)?' · 鲜味小费 +'+money(Market.premium(r.fish)):'')+' · 已售 '+r.sales+' 盘')+btn('edit:'+i,'编辑')+btn('toggle:'+i,r.active?'下架':'上架',r.active?'':'mint')+'</div>'+
   dishProgress(r)+'<div class="row recipeOptions"><div class="sub">'+describeRecipe(r)+'</div><div class="wrap">'+serviceModes.map((txt,k)=>btn('mode:'+i+':'+k,txt,r.mode===k?'mint':'')).join('')+'</div></div></div>'
 }
 panel('menu','菜单规划 · '+on+' / '+maxDishes(),'book',a,false,keep)
}
function areaSelector(i){
 return '<div class="dispatchAreas">'+allZones().map((z,j)=>btn('station:'+j,zoneTag(j)+'<span>'+floorPlan.parts[j].places.length+' 席</span>',i===j?'chosenZone':'')).join('')+'</div>'
}
function stationPage(i=0,keep=false){
 if(!allZones()[i])i=0;
 const z=allZones()[i],p=floorPlan.parts[i],c=G.career,s=G.service,rank=ability(i),staff=zoneCrew(i),next=z.tier+1;
 let a=serviceTabs('station')+areaSelector(i);
 const day=s.areas[i],occupied=guests.filter(g=>!g.queued&&g.state!=='out'&&!Register18.active(g)&&guestZone(g)===i).length;
 const items=G.recipes.filter(r=>isCommon(r)&&canMake(r,i)),x=G.recipes.filter(r=>isCustom(r)&&!canMake(r,i)&&kitchens(r).length);
 a+='<div class="stationBox"><div class="row">'+zoneTag(i)+info(tracks[z.tier]+' · '+z.route.length+' 格',(z.route.length/sectionSpeed(i)).toFixed(1)+' 秒一圈 · '+p.places.length+' 席 · '+staff.length+' 位在岗 · 带身维护 '+money(Economy21.rail([z]))+'/日')+btn('design:'+i,'改布局')+'</div>'+
   '<div class="sectionReport"><span>当前占座 <b>'+occupied+' / '+p.places.length+'</b>　已售 <b>'+day.plates+' 盘 · '+money(day.sales)+'</b></span><span>单点 <b>'+day.count+'</b>　跨区送入 <b>'+day.cross+'</b>　平均送达 <b>'+(day.count?(day.seconds/day.count).toFixed(1)+' 秒':'—')+'</b></span></div>'+
   '<div class="row"><div class="sub">'+(items.length?'本区回转　'+items.map(r=>esc(r.name)).join('、'):'<span class="red">本区暂时无回转菜</span>')+'<br>'+(x.length?'跨区点单　'+x.map(r=>esc(r.name)).join('、'):'客人可点 '+G.recipes.filter(r=>isCustom(r)&&kitchens(r).length).length+' 道菜')+'</div>'+btn('menu','配菜单','mint')+'</div>';
 a+=Rail17.mini(i);
 a+='<div class="stationUpgrade">'+icon('express',41)+info(z.tier===3?'跨区特急已开通':tracks[next]+' · 店铺 Lv.'+serviceTier[next],z.tier===1?'下层回转，上层专送本区单点。店铺 Lv.29 可再升级，接收跨区单点。':z.tier===2?'升级后，其他分区的厨师可把单点送上本区快轨。':'接收其他厨房的单点，再由上层送到客人面前。')+(z.tier<3?btn('upgrade:'+i,'升级 '+money(tierCost[next]),'primary',level()<serviceTier[next]||G.cash<tierCost[next]):'')+'</div>';
 a+='<div class="row sub">店铺 Lv.'+level()+'<b>可用资金 '+money(G.cash)+'</b></div></div>';
 a+='<div class="row"><b>派遣厨师 · '+z.crew.length+' / '+sectionCapacity(i)+' 人</b>'+'<div class="wrap">'+btn('talent','面试','mint')+btn('crew','职人名册')+'</div>'+'</div>';
 const pressure=stationPressure(i);
 if(pressure)a+='<div class="notice">'+pressure+'</div>';
 a+='<div class="staffRoster">'+chefs.map((h,j)=>{
  const lv=c.staff[j],here=z.crew.includes(j),from=cookArea(j),away=campAway(j),full=z.crew.length>=sectionCapacity(i);
  if(!lv)return '';
  const status=j===Lab18.chef()?'研究台试作中':away?'外出修行':foreignChef(j)?floorNameFor(j):from===-1?'待命':sectionName(from)+' · '+(here?'在岗 '+postArrow(cookPost(j,i).dir)+' '+(cookPost(j,i).drop+1)+' 号口':'可调动');
  return '<div class="item">'+portrait(chefFace(j),44)+info(h.name+' · Lv.'+chefLevel(j),status+' · 体力 '+chefEnergy(j)+'/20'+(workMood(j)?' · '+workMood(j):'')+(here&&!away?stationRhythm(j):''))+(here?btn('workpost:'+j,'站位','mint'):'')+btn('sendChef:'+i+':'+j,here?'待命':foreignChef(j)?'跨楼调入':full?'换班':'调入',here?'':'mint',away||here&&onDuty().length===1)+'</div>'
 }).join('')+'</div>';
 a+='<div class="sub">每名厨师只能在一个分区工作。换班会与本区等级最低的在岗厨师对调。空岗分区可由其他厨房接单。</div>';
 if(!staff.length||!rank)a+='<div class="notice">本站暂无厨师，建议调入一人或保证其他分区有可单点菜品。</div>';
 a+='<div class="row">'+btn('design:'+i,planIcon('belt',27)+'规划独立回路','mint')+btn('orders','配送策略与服务员')+'</div>';
 panel('station','分区调度','orders',a,false,keep)
}
function sendChef(i,j){
 const z=allZones()[i],from=cookArea(j);
 if(!z||!G.career.staff[j]||campAway(j))return;
 const other=staffFloor(j);
 if(other>=0&&other!==floorNo){
  if(z.crew.length>=sectionCapacity(i))return toast('本区满员，先调出一位厨师');
  if(!levelCanServe(j,other))return toast('原楼层还需要一位合格厨师');
  if(atLevel(other).service.tickets.some(t=>t.cook===j))return toast('请等原楼层订单完成');
  const here=floorNo;swapLevel(other);
  for(const p of allZones())p.crew=p.crew.filter(id=>id!==j);
  serviceRefresh();swapLevel(here)
 }
 const backup=allZones().map(z=>z.crew.slice());
 if(from>=0)allZones()[from].crew=allZones()[from].crew.filter(id=>id!==j);
 if(from!==i){
  if(z.crew.length>=sectionCapacity(i)){
   const replacement=zoneCrew(i).sort((a,b)=>chefLevel(a)-chefLevel(b))[0];
   if(replacement===undefined){
    allZones().forEach((p,k)=>p.crew=backup[k]);return toast('工位已由外出修行的厨师保留')
   }
   z.crew=z.crew.filter(k=>k!==replacement);
   if(from>=0)allZones()[from].crew.push(replacement)
  }
  z.crew.push(j)
 }
 if(!saleReady()){
  allZones().forEach((p,k)=>p.crew=backup[k]);return toast('请留下至少一位能做在售菜的厨师')
 }
 serviceRefresh();resetOrders();campCheck();stationPage(i,true);toast(chefs[j].name+(from===i?' 回到待命席':' 已调入 '+sectionName(i)))
}
function announceTicket(t){
 const job=t.step&&cookJob(t.cook);
 const working=job&&job.ticket===t.id;
 const r=G.recipes[t.recipe],stage={prep:working?craftStage(job.progress,job.recipe):'排队中',ready:'等候配送',transfer:'跨区接驳',serving:'跑堂中',travel:'传送中'};
 return '<div class="orderSlip">'+food(r,46)+info((t.stock22?'回转 ':'')+'#'+t.id+' '+esc(r.name)+' · '+dinerName(t.gid,t.id),chefs[t.cook].name+' Lv.'+chefLevel(t.cook)+'　'+sectionName(t.source)+' → '+sectionName(t.zone)+' · '+dispatchNames[t.kind]+(Number.isInteger(t.drop)&&postDirs.includes(t.dir)?'<br>'+postName(t.dir)+' · '+sectionName(t.source)+' '+(t.drop+1)+' 号出餐口':''))+
  '<div class="orderEta"><b>'+(t.step==='ready'&&t.carry>0?(t.slide?'滑台递送':working&&job.hold?'等候空位':'递盘中'):stage[t.step]||'已送达')+'</b><small>'+t.age.toFixed(1)+' 秒</small></div></div>'
}
function orderBody(){
 const s=G.service,t=G.stats;
 return '<div class="kpis">'+stat('今日单点',t.custom+' 盘')+stat('跨区送达',t.cross+' 盘')+stat('上层送达',t.express+' 盘')+'</div>'+
  '<div class="row"><b>进行中 · '+s.tickets.length+' 单</b><small>'+(paused?'已暂停':'营业中 · 实时更新')+'</small></div>'+
  (s.tickets.map(announceTicket).join('')||'<div class="sub">当前没有未完成订单。等餐客人会自行点单，也可点客人帮忙下单。</div>')+
  (s.recent.length?'<div class="line"></div><b>最近送达</b>'+s.recent.slice(0,5).map(announceTicket).join(''):'')
}
function ordersPage(keep=false){
 const s=G.service;let a=serviceTabs('orders');
 a+='<div class="stationBox"><div class="row">'+portrait(34,42)+'<div class="info" id="serverInfo">'+serverInfo()+'</div>'+(s.servers<2?btn('helper','增聘 '+money(9800),'mint',G.cash<9800):'')+'</div>';
 a+='<div class="wrap">'+[['auto','自动分配'],['rail','普通带优先'],['walk','人工送餐']].map(([key,label])=>btn('policy:'+key,label,s.policy===key?'mint':'')).join('')+'</div>';
 a+='<div class="sub">'+({auto:'同区优先走上层，未升级时走普通带。跨区默认由服务员送，接收区达到三级带后改走特急。',rail:'同区单点用下层带送。不同区之间仍需服务员或跨区特急带。',walk:'所有新单交给服务员，繁忙时须排队。普通回转菜照常供应。'})[s.policy]+'</div></div>';
 a+='<div id="orderLive">'+orderBody()+'</div>';
 panel('orders','单点与配送','orders',a,false,keep)
}
function serverInfo(){
 const s=G.service;
 return '<b>服务员 '+s.servers+' 人 · '+money(G.cash)+'</b><div class="sub">已送达 '+G.stats.manual+' 单 · 排队 '+s.tickets.filter(t=>t.kind==='walk'&&t.step==='ready').length+' 单 · 日薪每人 '+money(600)+'，一次送一单</div>'
}
function refreshOrderBoard(){
 if(modal!=='orders')return;
 const v=$('orderLive');if($('serverInfo'))$('serverInfo').innerHTML=serverInfo();
 const hire=$('body')?.querySelector?.('[data-go=helper]');if(hire)hire.disabled=G.cash<9800;if(v){v.innerHTML=orderBody();paintIcons(v)}
}
function guestTicket(g){
 const t=ticketOf(g),i=guestZone(g);
 if(t)return announceTicket(t);
 if(g.queued||g.state!=='wait')return '';
 const rs=G.recipes.map((r,k)=>[r,k]).filter(([r])=>isCustom(r));
 return '<div class="row"><b>'+sectionName(i)+' · 帮忙点单</b>'+btn('menu','规划菜单')+'</div>'+
 (rs.length?rs.map(([r,k])=>{
  const via=planTicket(r,i,g.si),expensive=r.price>r.fair*((matches(r,g.id)?1.3:1.14)+budget18(g.id));
  return '<div class="item">'+food(r,38)+info(esc(r.name)+' · '+money(r.price),via?chefs[via.cook].name+' · '+sectionName(via.source)+' · '+dispatchNames[via.kind]:'缺少 Lv.'+dishNeed(r)+' 厨师')+btn('takeOrder:'+k,expensive?'超预算':matches(r,g.id)?'心愿单':'下单','mint',!via||expensive)+'</div>'
 }).join(''):'<div class="sub">暂无可单点的在售菜品。</div>')
}
function serviceAction(code){
 const [op,a,b]=code.split(':'),i=+a||0,j=+b||0,s=G.service;
 switch(op){
  case 'mode':G.recipes[i].mode=j;stock(G.recipes[i]);menu(true);break;
  case 'orders':ordersPage();break;
  case 'station':stationPage(i);break;
  case 'design':openPlanner('belt');if(plot)switchTrack(i);break;
  case 'sendChef':sendChef(i,j);break;
  case 'policy':s.policy=a;ordersPage(true);break;
  case 'helper':if(s.servers===1&&spend(9800)){s.servers++;sound('up');ordersPage(true)}break;
  case 'upgrade':{
   const z=allZones()[i],n=z.tier+1;
   if(n<=3&&level()>=serviceTier[n]&&spend(tierCost[n])){
    z.tier=n;s.licenses[i]=n;stationPage(i,true);sound('up');toast(sectionName(i)+' · '+tracks[n]+'已安装')
   }
   break
  }
  case 'takeOrder':{
   const g=guests.find(v=>v.id===selectedGuest);
   if(placeTicket(g,i,true)){dismiss();toast('已交给 '+chefs[ticketOf(g).cook].name+' · '+dispatchNames[ticketOf(g).kind])}
   break
  }
  default:return false
 }
 return true
}
