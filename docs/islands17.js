'use strict';
// Only fresh shops receive the fixtures below. Lesson zero may preview a layout,
// but no day, sale, staff roll or individual order is repeated on a preview.
const Islands17=(()=>{
 const names=['小环吧台','长席食堂','双岛分区'];
 function furnish(k=0,redraw=false){
  const items=[
   [2,0,'bamboo'],[1,1,'shelf'],[3,0,'soda'],[5,0,'tea'],[15,10,'sakura'],
   [13,0,'bamboo'],[14,1,'tank'],[4,0,'bench'],[6,0,'cat'],[0,6,'bamboo'],
   [5,1,'hedge'],[9,0,'till'],[10,1,'hedge'],[11,1,'screen'],[15,5,'lamp']
  ];
  G.estate.bounds.furniture=Object.fromEntries(items.map((p,i)=>[i,p]));
  G.props=Object.fromEntries(items.map((p,i)=>[i,p[2]]));
  G.lounge.flavor=0;
  G.opening17=k;choose(k,redraw)
 }
 function choose(k,redraw=true){
  if(G.lesson!==0||!Number.isInteger(k)||!names[k]||redraw&&G.opening17==null)return;
  if(G.opening17===-1)return furnish(k,true);
  const paths=k===0?[rectPath(5,4,10,7)]:k===1?[rectPath(3,3,12,7)]:[rectPath(3,4,6,7),rectPath(9,4,12,7)];
  const zones=paths.map((route,i)=>({route,phase:0,tier:1,crew:k===2?[i]:[0,1]}));
  const f=analyzeZones(G.estate.bounds,zones,G.seatCount);
  if(f.error){toast(f.error);return}
  G.estate.zones=zones;
  // Unused pieces remain available for the first renovation.
  G.estate.railOwned=26;
  const pair=k===2?[4,11]:k===0?[7,8]:[6,9];
  G.estate.posts=Object.fromEntries(pair.map((x,i)=>[i,{x,z:6,dir:'down'}]));
  G.opening17=k;
  if(redraw){
   setFloor();plates=[];belt=0;serviceRefresh(true);
   lessonStep(0)
  }
 }
 function picker(){
  if(G.lesson!==0||!Number.isInteger(G.opening17)||G.opening17< -1||G.opening17>2)return '';
  const k=G.opening17;
  const buttons=names.map((name,i)=>'<button type="button" data-go="learn:layout:'+i+'" aria-pressed="'+(k===i)+'"><i class="islandGlyph i'+i+'"></i>'+name+'</button>').join('');
  return '<div class="starter17">'+buttons+'</div><div class="starterNote17">'+
   (k<0?'保持原店面，或点选上方任一布局预览新店。':['两位师傅并排出餐，预留 10 格轨道供扩建。','一条 26 格长环线，共用两位师傅。','每区 12 格，各有一位师傅。跨区单点可由服务员送达。'][k])+'</div>'
 }
 function seat(open,id){
  // Seat the first student where both diner and hand-off are in frame.
  const preferred=G.opening17===2?2:G.opening17===0?9:8;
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
  return (p===undefined||Array.isArray(p)&&p.length<=4&&p.every(v=>v===null||v&&idx(v.mode,3)&&idx(v.dish+1,g.recipes.length+1)))&&
    s.guests.every(v=>v.state!=='checkout'||v.count>0&&Number.isFinite(v.checkoutAt)&&v.checkoutLeft>0&&v.checkoutLeft<=2.81)
 }
 function cap(i,part){
  const base=part.cap,mode=prefs(i).mode;
  if(inLesson())return base;
  if(mode===0)return Math.max(2,Math.floor(base*.40));
  if(mode===2)return base;
  const hungry=guests.reduce((n,g)=>n+Number(!g.queued&&g.state!=='out'&&g.state!=='checkout'&&guestZone(g)===i),0);
  return Math.min(base,Math.max(3,Math.ceil(base*.36))+hungry+(busyHour()?2:0))
 }
 function selection(i,list){
  const dish=G.recipes[prefs(i).dish];
  if(!dish||!list.includes(dish))return null;
  let total=0,same=0;
  for(const p of plates)if(p.zone===i){total++;if(p.r===dish)same++}
  for(const j of Object.values(G.service.jobs||{}))if(j.source===i&&j.ticket==null&&j.progress<handRelease){
   total++;if(G.recipes[j.recipe]===dish)same++
  }
  return same<Math.ceil((total+1)/2)?dish:null
 }
 function fresh(g,age){
  if(!Number.isFinite(age)||age<0)return 0;
  const a=G.service.areas[guestZone(g)],s=G.stats;
  a.taken17=(a.taken17||0)+1;
  a.age17=(a.age17||0)+age;
  if(age>6)return 0;
  a.fresh17=(a.fresh17||0)+1;s.fresh17=(s.fresh17||0)+1;
  s.ftips17=(s.ftips17||0)+20;
  return 20
 }
 function expire(p){
  const a=G.service.areas[p.zone],s=G.stats;
  const charge=G.day===1?0:Math.min(Math.max(0,G.cash),Math.round(foodCost(p.r)*.3));
  a.waste17=(a.waste17||0)+1;s.waste17=(s.waste17||0)+1;
  a.loss17=(a.loss17||0)+charge;s.loss17=(s.loss17||0)+charge;
  s.cost+=charge;G.cash-=charge
 }
 function mini(i){
  const p=prefs(i),r=G.recipes[p.dish],st=G.service.areas[i];
  return '<div class="row railMini17">'+info('回转备餐 · '+modes[p.mode],(r?'主推 '+esc(r.name):'按心愿补菜')+' · 鲜取 '+(st.fresh17||0)+' 盘 · 撤盘 '+(st.waste17||0)+' 盘')+btn('rail17:'+i,'调整备餐','mint')+'</div>'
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
  '<div class="row"><h3>本区主推</h3>'+btn('rail17:'+i+':dish:-1','自动',p.dish===-1?'mint':'')+'</div><p>先处理单点和顾客心愿，再优先将主推菜补到约半数，仍需合格师傅。</p>';
  for(const [d,r] of G.recipes.entries()){
   if(!r.active&&p.dish!==d)continue;
   const ready=isCommon(r)&&canMake(r,i);
   h+='<div class="item">'+food(r,45)+info(esc(r.name),!isCommon(r)?'未开放回转':!ready?'需要 Lv.'+dishNeed(r)+' 厨师':'带上 '+stock.filter(v=>v.r===r).length+' 盘')+
    btn('rail17:'+i+':dish:'+d,p.dish===d?(ready?'主推中':'已暂停'):'主推',p.dish===d?'mint':'',!ready)+'</div>'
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
   else if(op==='dish'&&(n===-1||G.recipes[n]&&isCommon(G.recipes[n])&&canMake(G.recipes[n],i)))p.dish=n;
   else return;
   (G.service.stock17??=[])[i]=p
  }
  page(i,!!op)
 }
 return {action,mini,cap,selection,valid,expire,fresh}
})();
