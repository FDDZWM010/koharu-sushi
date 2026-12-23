'use strict';
// Upgrade only the old, untouched five-item opening menu, once per shop.
function migrateWishes22(){
 if(G.wish22)return;
 G.wish22=true;
 const r=G.recipes[0];
 if(G.opening17>=3&&G.recipes.length===9&&active().length<maxDishes()&&
    r.fish===0&&r.base===0&&r.extra===0&&r.name==='雪纹三文鱼'&&!r.sales&&
    G.recipes.every(d=>d.mode===2&&d.price===d.fair&&!!d.active===(d.extra>=5&&d.extra!==9)))r.active=true
}
function affordable22(r,g){
 return r.price<=r.fair*((matches(r,g.id)?1.30:1.14)+budget18(g.id))
}
// Same rules for the guest, the order board and the manual shortcut.
// A stock-only recipe must be served fresh on its own section's lower loop.
function localReach22(g,r,id){
 const i=guestZone(g),n=allZones()[i].route.length;
 return G.career.staff[id]>=dishRank(r)&&railRun(cookPost(id,i).drop,seats[g.si][3],n)<freshSeconds*sectionSpeed(i)
}
function wishPlan22(g){
 const id=g.id,i=guestZone(g),want=wishes(id);
 const exact=G.recipes.filter(r=>matches(r,id));
 const listed=exact.filter(r=>r.active),fair=listed.filter(r=>affordable22(r,g)),able=fair.filter(r=>kitchens(r).length);
 const possible=r=>isCustom(r)||zoneCrew(i).some(c=>localReach22(g,r,c));
 const options=able.filter(possible);
 if(options.length){
  const started=zoneCrew(i).map(c=>G.service.jobs?.[c]).filter(j=>j&&j.ticket==null&&j.progress<handRelease);
  return {recipe:options.find(r=>started.some(j=>G.recipes[j.recipe]===r))||options[0]}
 }
 let detail,go,label;
 if(!exact.length){
  detail=fishOpen(want.fish)?'还没有这份配方':'食材尚未解锁 · 店铺 Lv.'+lvReq[want.fish];
  if(fishOpen(want.fish)){go='wishCook22:'+id;label='研发配方'}
  else{go='growth';label='查看成长'}
 }else if(!listed.length){
  const r=exact.find(r=>kitchens(r).length)||exact[0],full=active().length>=maxDishes();
  detail=esc(r.name)+' 未上架'+(full?' · 菜单已满':'');
  go=full?'menu':'toggle:'+G.recipes.indexOf(r);label=full?'换菜':'上架'
 }else if(!fair.length){
  const r=listed[0];
  detail='定价偏高 · 客人预算 '+money(Math.floor(r.fair*(1.30+budget18(id))))+' / 盘';
  go='edit:'+G.recipes.indexOf(r);label='调整售价'
 }else if(!able.length){
  detail='本层缺少在岗的 Lv.'+Math.min(...fair.map(dishNeed))+' 厨师';
  go='station:'+i;label='派遣厨师'
 }else{
  detail=sectionName(i)+' 暂时吃不到这道回转菜 · 可改为两用';
  go='mode:'+G.recipes.indexOf(able[0])+':2';label='改为两用'
 }
 // Offer a base dish once, without credit for the missing exact topping.
 const substitute=g.count===0&&G.recipes.find(r=>r.fish===want.fish&&Menu19.market(r)&&!matches(r,id)&&r.active&&affordable22(r,g)&&kitchens(r).length&&possible(r));
 return {detail,go,label,substitute}
}
// A nearby normal plate remains normal. Hold it only while it is actually
// on its way. This is derived from the physical plates after loading a save.
const held22=new WeakMap();
function heldForOther22(p,g){
 const v=held22.get(p);
 return v&&v!==g&&v.state==='wait'&&!v.queued&&!v.liked&&guests.includes(v)&&!ticketOf(v)&&guestZone(v)===p.zone&&affordable22(p.r,v)
}
function arriving22(g,r){
 const i=guestZone(g),n=allZones()[i].route.length,speed=sectionSpeed(i),dest=seats[g.si][3];
 let found,eta=3;
 for(const p of plates){
  if(p.zone!==i||!isCommon(p.r)||heldForOther22(p,g))continue;
  if(p.r!==r&&!(matches(r,g.id)&&matches(p.r,g.id)&&affordable22(p.r,g)))continue;
  const dt=railGap(p.a,dest,n)<=.52?0:railRun(p.a,dest,n)/speed;
  if(dt<eta&&dt+p.age<freshSeconds){found=p;eta=dt}
 }
 return found
}
function dispatchWish22(g){
 if(g.liked||g.wait<.55||g.wait<(g.retry22||0)||inLesson())return;
 const a=wishPlan22(g),r=a.recipe||a.substitute;
 if(!r){g.retry22=g.wait+.6;return}
 const p=arriving22(g,r);
 if(p){held22.set(p,g);return p}
 if(G.elapsed<DAY-3)placeTicket(g,G.recipes.indexOf(r),false,null,!isCustom(r))
}
function wishStage22(t){
 if(t.step==='prep')return G.service.jobs?.[t.cook]?.ticket===t.id?'制作中':'等师傅';
 return {ready:'递盘中',travel:'传送中',transfer:'跨区中',serving:'送餐中'}[t.step]||'已送达'
}
function wishPanel22(g){
 if(!g||g.queued||g.state!=='wait'||g.liked)return '';
 const t=ticketOf(g),plan=wishPlan22(g),r=plan.recipe||plan.substitute;
 let status='',links='';
 if(t){
  const dish=G.recipes[t.recipe];
  status=(matches(dish,g.id)?'心愿菜':'本单')+' · '+esc(dish.name)+'<br>'+chefs[t.cook].name+' · '+wishStage22(t)+' · '+(t.stock22?'普通回转':dispatchNames[t.kind]);
  const job=G.service.jobs?.[t.cook];
  if(t.step==='prep'&&job&&job.ticket!==t.id&&job.progress<handRelease)status+='<br>正在做 '+esc(G.recipes[job.recipe].name)+'，完成后继续接单';
  if(matches(dish,g.id))return '<div class="wish22 ok22">'+info('已接单 #'+t.id,status)+btn('orders','追踪')+'</div>'
 }else if(r){
  status=arriving22(g,r)?'已有一盘即将转到座位':G.elapsed>=DAY-3?'即将打烊，停止新单':'正在安排'+(isCustom(r)?'师傅接单':'本区回转出餐');
  if(!plan.recipe)status+=' · 先上 '+esc(r.name)
 }
 if(plan.go)links=btn(plan.go,plan.label,'mint');
 return '<div class="wish22 '+(plan.detail?'warn22':'ok22')+'">'+info(plan.detail?'心愿暂缺':'心愿优先', [plan.detail,status].filter(Boolean).join('<br>'))+links+'</div>'
}
function waiting22(){return guests.filter(g=>!g.queued&&g.state==='wait'&&!g.liked)}
function wishesBoard22(){
 const list=waiting22().sort((a,b)=>b.wait-a.wait);
 const a='<div class="row">'+info((floorNo+1)+' 楼 · '+list.length+' 位等心愿菜','今日全店已满足 '+G.stats.hits+' 位客人')+btn('orders','实时配送','mint')+'</div>'+
  (list.map(g=>'<div class="wishGuest22"><div class="row">'+portrait(dinerFace(g.id),42)+info(dinerName(g.id)+' · '+wishName(g.id),sectionName(guestZone(g))+' · 已等 '+g.wait.toFixed(1)+' 秒')+btn('profile:'+g.id,'看客人')+'</div>'+wishPanel22(g)+'</div>').join('')||
  '<div class="notice">本层暂时没有人在等心愿菜。客人入座后，厨房会优先安排喜欢的料理。</div>')+
  '<div class="sub">先取即将到位的新鲜回转盘。没有现成的，就让合格师傅接单。指定配料缺货时，同食材的替代菜不会增加好感。</div>'+
  '<div class="wrap">'+btn('menu','店内菜单')+btn('station','派遣')+btn('talent','招聘')+'</div>';
 panel('wishes22','顾客心愿','heart',a)
}
