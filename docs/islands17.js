'use strict';
// Only fresh shops receive the fixtures below. Lesson zero may preview a layout,
// but no day, sale, staff roll or individual order is repeated on a preview.
const Islands17=(()=>{
 const names=['小环吧台','长席食堂','双岛分区','录像长席','录像双岛','录像开局'];
 function fixturesFor(k){
  if(k===5)return [
   [5,3,'till'],[5,2,'bamboo'],[5,4,'hedge'],
   [5,5,'soda'],[5,6,'soda'],[8,2,'hedge'],[9,2,'hedge'],
   ...Array.from({length:16},(_,z)=>[4,z,'screen'])
  ];
  if(k<3)return [
   [2,0,'bamboo'],[1,1,'shelf'],[3,0,'soda'],[5,0,'tea'],[15,10,'sakura'],
   [13,0,'bamboo'],[14,1,'tank'],[4,0,'bench'],[6,0,'cat'],[0,6,'bamboo'],
   [5,1,'hedge'],[9,0,'till'],[10,1,'hedge'],[11,1,'screen'],[15,5,'lamp']
  ];
  return [
   [0,10,'shelf'],[0,4,'soda'],[0,5,'tea'],[0,6,'tank'],
   [0,7,'library'],[0,8,'lab18'],[0,11,'snack'],
   [1,2,'hedge'],[1,1,'till'],[9,1,'hedge'],[10,1,'hedge'],[11,1,'hedge'],
   ...Array.from({length:10},(_,i)=>[12,i+4,'screen']),
   ...Array.from({length:k===3?6:8},(_,i)=>[3,i+(k===3?6:5),'hedge'])
  ]
 }
 function furnish(k=0,redraw=false){
  G.opening17=k;choose(k,redraw)
 }
 function choose(k,redraw=true){
  if(G.lesson!==0||!Number.isInteger(k)||!names[k]||redraw&&G.opening17==null)return;
  const items=fixturesFor(k);
  const furniture=Object.fromEntries(items.map((p,i)=>[i,p]));
  const paths=[
   [[5,4,10,7]],[[3,3,12,7]],[[3,4,6,7],[9,4,12,7]],
   [[6,4,9,13]],[[6,3,9,6],[6,10,9,13]],[[9,4,11,6]]
  ][k];
  const zones=paths.map((box,i)=>({route:rectPath(...box),phase:0,tier:1,crew:k===5?[0]:paths.length===2?[i]:[0,1]}));
  const bounds={...G.estate.bounds,furniture};
  if(k>=3)bounds.minSlots=32;else delete bounds.minSlots;
  const count=k===5?4:10;
  const f=analyzeZones(bounds,zones,count);
  if(f.error){toast(f.error);return}
  G.seatCount=count;
  G.estate.bounds=bounds;
  G.props=Object.fromEntries(items.map((p,i)=>[i,p[2]]));
  G.lounge.flavor=0;
  G.estate.zones=zones;
  G.estate.railOwned=k>=3?zones.reduce((n,z)=>n+z.route.length,0):26;
  const posts=[
   [[7,6],[8,6]],[[6,6],[9,6]],[[4,6],[11,6]],
   [[8,5,'up'],[8,11,'right']],[[8,4,'up'],[8,11,'right']],[[10,5,'right']]
  ][k];
  G.estate.posts=Object.fromEntries(posts.map(([x,z,dir='down'],i)=>[i,{x,z,dir}]));
  G.opening17=k;
  if(redraw){
   setFloor();plates=[];belt=0;serviceRefresh(true);
   lessonStep(0)
  }
 }
 function picker(){
  if(G.lesson!==0||!Number.isInteger(G.opening17)||G.opening17< -1||G.opening17>=names.length)return '';
  const k=G.opening17;
  const buttons=[5,3,4,0,1,2].map(i=>'<button type="button" data-go="learn:layout:'+i+'" aria-pressed="'+(k===i)+'"><i class="islandGlyph i'+i+'"></i>'+names[i]+'</button>').join('');
  return '<div class="starter17">'+buttons+'</div><div class="starterNote17">'+
   (k<0?'保持原店面，或点选上方任一布局预览新店。':['两位师傅并排出餐，预留 10 格轨道供扩建。','一条 26 格长环线，共用两位师傅。','每区 12 格，各有一位师傅。跨区单点可由服务员送达。','两位师傅分守长吧台，进门右侧是收银台。','一岛一位师傅，两岛间留出通道，后排设研究台。','一位师傅，四席小环。进门右手边是收银台。'][k])+'</div>'
 }
 function seat(open,id){
  // Seat the first student where both diner and hand-off are in frame.
  const preferred=[9,8,2,9,3,3][G.opening17]??8;
  if(inLesson())return open.includes(preferred)?preferred:open[0];
  if(open.length<2)return open[0];
  const fav=favouriteFish(id),ready=active().filter(r=>r.fish===fav&&isCommon(r));
  let top=open[0],best=-1;
  for(const si of open){
   const i=seats[si][4],setting=ambiance17({si});
   const value=Math.random()*4+(zoneCrew(i).length?2:0)+(ready.some(r=>canMake(r,i))?1.3:0)+
    (setting.tip ? .6 : 0)+(setting.patience ? .6 : 0);
   if(value>best){best=value;top=si}
  }
  return top
 }
 return {furnish,choose,picker,seat}
})();

// Each service board belongs to one floor. A signature dish is made by
// eligible chefs only, after honoring a guest's specific request.
const Rail17=(()=>{
 const modes=['少量勤补','随客流','铺满吧台'];
 const prefs=i=>G.service.stock17?.[i]??{mode:1,dish:-1};
 function valid(g,s){
  const p=g.service?.stock17,idx=(v,max)=>Number.isInteger(v)&&v>=0&&v<max;
  return (p===undefined||Array.isArray(p)&&p.length<=4&&p.every(v=>v===null||v&&idx(v.mode,3)&&idx(v.dish+1,g.recipes.length+1)&&(v.second===undefined||idx(v.second+1,g.recipes.length+1)&&(v.second===-1||v.second!==v.dish))))&&
    s.guests.every(v=>v.state!=='checkout'||v.count>0&&Number.isFinite(v.checkoutAt)&&v.checkoutLeft>0&&v.checkoutLeft<=(v.span19??2.81))
 }
 function cap(i,part){
  const base=part.cap,mode=prefs(i).mode;
  if(inLesson())return base;
  if(mode===0)return Math.max(2,Math.floor(base*.40));
  if(mode===2)return base;
  const hungry=guests.reduce((n,g)=>n+Number(!g.queued&&g.state!=='out'&&!Register18.active(g)&&g.state!=='checkout'&&guestZone(g)===i),0);
  return Math.min(base,Math.max(3,Math.ceil(base*.36))+hungry+(busyHour()?2:0))
 }
 const featured=i=>[prefs(i).dish,prefs(i).second].map(k=>G.recipes[k]).filter(Boolean);
 function selection(i,list){
  const picks=featured(i).filter(r=>list.includes(r));
  if(!picks.length)return null;
  let total=0;
  const counts=new Map(picks.map(r=>[r,0]));
  function add(r){total++;if(counts.has(r))counts.set(r,counts.get(r)+1)}
  for(const p of plates)if(p.zone===i)add(p.r);
  for(const j of Object.values(G.service.jobs||{}))if(j.source===i&&j.ticket==null&&j.progress<handRelease)add(G.recipes[j.recipe]);
  const least=Math.min(...counts.values());
  return least<Math.ceil((total+1)/(picks.length+1))?rand(picks.filter(r=>counts.get(r)===least)):null
 }
 function fresh(g,age){
  if(!Number.isFinite(age)||age<0)return 0;
  const a=G.service.areas[guestZone(g)],s=G.stats;
  a.taken17=(a.taken17||0)+1;
  a.age17=(a.age17||0)+age;
  if(age>6)return 0;
  a.fresh17=(a.fresh17||0)+1;s.fresh17=(s.fresh17||0)+1;
  // The premium is collected with the final bill.
  return 20
 }
 function expire(p){
  const a=G.service.areas[p.zone],s=G.stats;
  const charge=G.day===1?0:Math.round(foodCost(p.r)*.3);
  const due=Math.max(0,charge-G.cash);
  if(due){G.payable21=(G.payable21||0)+due;s.unpaidLoss21=(s.unpaidLoss21||0)+due}
  a.waste17=(a.waste17||0)+1;s.waste17=(s.waste17||0)+1;
  a.loss17=(a.loss17||0)+charge;s.loss17=(s.loss17||0)+charge;
  s.cost+=charge;G.cash-=charge-due
 }
 function mini(i){
  const p=prefs(i),names=featured(i).map(r=>esc(r.name)).join('、'),st=G.service.areas[i];
  return '<div class="row railMini17">'+info('回转备餐 · '+modes[p.mode],(names?'主推 '+names:'按心愿补菜')+' · 鲜取 '+(st.fresh17||0)+' 盘 · 撤盘 '+(st.waste17||0)+' 盘')+btn('rail17:'+i,'调整备餐','mint')+'</div>'
 }
 function page(i,keep=false){
  const z=allZones()[i],a=G.service.areas[i],p=prefs(i),part=floorPlan.parts[i];
  const stock=plates.filter(v=>v.zone===i).sort((x,y)=>y.age-x.age);
  const avg=a.taken17?(a.age17/a.taken17).toFixed(1)+' 秒':'—';
  const rt=z.route.length/sectionSpeed(i),count=cap(i,part);
  const badge17=zoneTag(i)+' '+(floorNo+1)+' 楼 · '+z.route.length+' 格 · 一圈 '+rt.toFixed(1)+' 秒';
  let h='<div class="row"><b>'+badge17+'</b>'+btn('station:'+i,'调度')+'</div>';
  if(allZones().length>1)h+='<div class="wrap">'+allZones().map((v,j)=>btn('rail17:'+j,sectionName(j),j===i?'mint':'')).join('')+'</div>';
  h+='<section class="rail17"><div class="railDeck17">'+(stock.length?stock.map(v=>{
   const old=v.age>16,smart=v.age<=6;
   return '<div class="'+(old?'late17':smart?'fresh17':'')+'">'+food(v.r,44)+'<b>'+Math.max(1,Math.ceil(freshSeconds-v.age))+' 秒</b></div>'
  }).join(''):'当前带上没有回转菜')+'</div><div class="sub">每盘下方显示剩余时间。调整时已暂停，原有菜品继续保留。</div>'+
  '<div class="kpis">'+stat('在带 / 补至',stock.length+' / '+count)+stat('平均取餐',avg)+stat('撤盘损耗',money(a.loss17||0))+'</div>'+
  '<h3>补盘节奏</h3><div class="railModes17">'+modes.map((v,k)=>btn('rail17:'+i+':mode:'+k,v,k===p.mode?'mint':'')).join('')+'</div>'+
  '<p>'+['控制在约四成。客少时减少撤盘，客多时可能等得更久。','随就餐人数补盘，午晚高峰各增加两盘余量。','按传送带容量备餐，空位多时也会补盘。'][p.mode]+'</p>'+
  '<div class="notice">6 秒内取走一盘多收 ¥20。回转 '+freshSeconds+' 秒仍无人取走就会撤盘。'+(G.day===1?'首日免损耗费，从第 2 天起':'')+'每撤一盘计入食材成本的 30%。单点另做。'+(rt>freshSeconds?'<p class="red">本区一圈超过保鲜时间。试试在另一侧安排厨师，或开启单点。</p>':'')+'</div>'+
  '<h3>本区推荐料理</h3><div class="pair18">'+['dish','second'].map((key,slot)=>{
   const r=G.recipes[p[key]];
   return '<div><b>推荐 '+(slot+1)+'</b>'+(r?food(r,50)+'<span>'+esc(r.name)+'</span>'+btn('rail17:'+i+':'+key+':-1','撤下'):'<span>留给顾客心愿</span>')+'</div>'
  }).join('')+'</div><p>优先接单和满足心愿。空闲时，师傅先补数量少的推荐菜。只选一道时约占一半，选两道时约各占三分之一。下架或缺少合格师傅会暂停推荐。</p>';
  for(const [d,r] of G.recipes.entries()){
   if(!r.active&&p.dish!==d&&p.second!==d)continue;
   const ready=isCommon(r)&&canMake(r,i);
   h+='<div class="item">'+food(r,40)+info(esc(r.name)+' · '+money(r.price),'风味 '+r.taste+' · '+(!isCommon(r)?'未开放回转':!ready?'需要 Lv.'+dishNeed(r)+' 厨师':'带上 '+stock.filter(v=>v.r===r).length+' 盘'))+
    '<div class="slotBtns18">'+['dish','second'].map((key,n)=>btn('rail17:'+i+':'+key+':'+(p[key]===d?-1:d),p[key]===d?'撤下':'荐 '+(n+1),p[key]===d?'mint':'',p[key]!==d&&!ready)).join('')+'</div></div>'
  }
  h+='</section>';
  panel('rail17','分区备餐','orders',h,false,keep)
 }
 function action(code){
  const [,id,op,val]=code.split(':'),i=Number(id),n=Number(val);
  if(!Number.isInteger(i)||!allZones()[i]||G.pending)return;
  if(op){
   if(!Number.isInteger(n))return;
   const p={...prefs(i)};
   if(op==='mode'&&modes[n])p.mode=n;
   else if(['dish','second'].includes(op)&&(n===-1||G.recipes[n]&&isCommon(G.recipes[n])&&canMake(G.recipes[n],i))){
    const other=op==='dish'?'second':'dish';
    if(n>=0&&p[other]===n)p[other]=p[op]??-1;
    p[op]=n
   }
   else return;
   (G.service.stock17??=[])[i]=p
  }
  page(i,!!op)
 }
 return {action,mini,cap,selection,valid,expire,fresh}
})();
