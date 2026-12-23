'use strict';
// The simulation uses shop tiles. The two renderers consume exactly the same scene.
const fishNames=['三文鱼','金枪鱼','玉子烧','甜虾','黄瓜','炙鳗','鲑鱼籽','帆立贝','海胆','和牛'],
bases=['握寿司','军舰','细卷'],extras=['原味','细香葱','蛋黄酱','辣味噌','樱花'],
costs=[90,115,55,105,42,150,165,185,210,240],lvReq=[1,1,1,1,1,7,14,26,40,58],
pairings=[[0,2],[0,1],[0,4],[0,2],[2,3],[0,1],[1,1],[0,4],[1,0],[0,3]],
seasons=['春','夏','秋','冬'], themes=['原木暖居','樱花小町','蓝染之夜'],
neighbours=['小铃','田中先生','橘太郎','团子','小海','柴丸','千代婆婆','阿律','小雪','花见','健太','狸福','小绘','源爷爷','团团','小葵','森野','墨墨','奈奈','阿冬','栗子','真司','翔太','桃吉'],
stories=['放学后总绕远路来看寿司。','赶末班车前，想好好吃一顿。','闻到鱼香就会从书店溜过来。','家里开和果子铺，最爱甜味。','刚打完棒球，能吃好多盘！','是商店街里最快的送信员。','她说这里像年轻时去的老店。','摘下耳机，听传送带的节奏。','最爱在靠窗的位置看落樱。','下了舞台，专门来吃宵夜。','课本里夹着自己画的菜单。','逛完夜市总要再吃点什么。','画册里藏着好多店长的速写。','退休的渔夫，看鱼的眼光很准。','一心想尝遍所有的素食卷。','练完田径，正好来补充体力。','背包里装着沿途收集的餐券。','有人说摸摸他的尾巴会走运。','会把最喜欢的那一盘留到最后。','从北边的雪国寄来过明信片。','冬眠前打算记住十种味道。','正研究米饭和配料的最佳比例。','乐队排练后爱来一口重口味。','每次都会数盘子，偶尔会数错。'],
faves=[0,1,0,2,3,2,5,1,4,6,3,5,7,1,4,0,8,6,3,7,5,8,9,9],
facilities={
 bamboo:['青竹盆栽',850,'等餐耐心 +3 秒'],cat:['招财猫',8500,'小费概率 +15%'],tea:['抹茶机',10500,'每位用餐客人 +¥60 茶饮'],
 tank:['水族箱',12400,'进店速度 +12%'],sakura:['八重樱',18000,'好评提升每日满意度经验'],lamp:['石灯笼',1600,'等餐耐心 +5 秒'],
 arcade:['扭蛋机',28900,'每位用餐客人 +¥100'],drum:['祭典太鼓',15600,'招揽冷却缩短 8 秒'],
 till:['前台',0,'收银员核对账单，按用餐内容发放寿司币'],shelf:['食器柜',0,'盛放每日食器']
};
// Seats and furnishing bays are derived from the layout. Never assume a rectangular loop.
const seats=[],slots=[];
const DAY=180;
const rand=a=>a[Math.floor(Math.random()*a.length)],money=n=>G?.opening17>=3?(Math.round(n)/100).toLocaleString('en-US',{maximumFractionDigits:2})+'G':'¥'+Math.round(n).toLocaleString('en-US'),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let G,guests=[],plates=[],uid=0,spawnIn=0,belt=0,simTime=0,fx=[],dispatch=()=>{};
function makeRecipe(fish,base=0,extra=0,name='',market=G?.market){
 const cost=Math.round((costs[fish]+[0,12,16][base]+[0,8,12,15,22][extra])*2.3);
 const [b,e]=pairings[fish],taste=64+(b===base?14:0)+(e===extra?17:0)+(extra?4:0);
 const fair=Math.round((cost*1.75+taste*4.5)/10)*10;
 const quality=Math.min(99,taste+(market?.grade[fish][0]||0));
 return {fish,base,extra,name:name||(extra?extras[extra]:'')+fishNames[fish]+bases[base],cost,taste:quality,fair,price:fair,sales:0,active:true};
}
function dayStats(){return {...newFigures(),sales:0,cost:0,tips:0,guests:0,hits:0,missed:0,tea:0,orders:0,newSales:0,top:{},likes:0,comp:0,bonus:0,invest:0,rent:0,invited:0}}
function newShop(){
 return {version:4,market:Market.init(),cash:Economy21.opening,rep:0,day:1,elapsed:0,recipes:[makeRecipe(0,0,0,'雪纹三文鱼',null),makeRecipe(1,0,1,'葱香金枪鱼',null),makeRecipe(2,0,0,'金黄玉子烧',null)],
 props:{0:'bamboo',1:'shelf',3:'tea',4:'sakura',5:'bamboo',6:'tank',8:'cat',9:'bamboo',11:'till',17:'lamp'},seatCount:10,shopName:'小春寿司',curtain:0,theme:0,skins:[0],cooldown:0,rush:0,
 book:Array.from({length:24},()=>({visits:0,hearts:0})),stats:dayStats(),history:[],claimed:[],daily:false,medals:0,builds:0,totalOrders:0,teach:0,loyalTea:0,pending:false,preferred:-1};
}
function level(){return xpLevel(G.rep)}
function has(t){return Object.keys(G.props).some(i=>G.props[i]===t&&!loungeBuilding(i))}
function active(){return G.recipes.filter(r=>r.active)}
function season(){return seasons[Math.floor((G.day-1)/7)%4]}
function trend(day=G.day){
 const pool=[0,1,3,2,4,5,6,7,8,9].filter(i=>fishOpen(i));
 const t=pool[(day-1)%pool.length];return day===G.day?(G.today??(G.today=t)):t;
}

function wishes(id){if(G.opening17>=3&&inLesson()&&id===0)return {fish:2,base:-1,extra:-1};if(traveller(id))return {fish:favouriteFish(id),base:-1,extra:-1};if(id>=24)return visitWish(id);const f=faves[id],n=G.book[id].hearts;return {fish:f,base:n>=1?pairings[f][0]:-1,extra:n>=2?pairings[f][1]:-1}}
function wishName(id){const w=wishes(id);return (w.extra<0?'':extras[w.extra])+fishNames[w.fish]+(w.base<0?'':bases[w.base])}
function matches(r,id){if(r.extra>=5)return Menu19.matches(r,id);let w=wishes(id);return r.fish===w.fish&&(w.base<0||r.base===w.base)&&(w.extra<0||r.extra===w.extra)}
function regulars(){return G.book.filter(p=>p.hearts>=3).length}
function tasks(){
 return [
 ['小春初味','研制第一道自创寿司',G.recipes.filter(r=>r.extra<5).length-3,1,900],
 ['给常客的茶','亲手为客人送茶 3 次',G.loyalTea,3,700],
 ['装修开张','添置 2 件设施或座位',G.builds,2,1500],
 ['街角新星','店铺升到 2 级',level(),2,1200],
 ['懂你的味道','获得 1 位三心常客',regulars(),1,2500],
 ['百盘纪念','累计卖出 100 盘寿司',G.totalOrders,100,3600],
 ['小镇名店','获得 1 枚比赛奖章',G.medals,1,4500],
 ['味觉收藏家','拥有 12 道寿司配方',G.recipes.length,12,6800],
 ['满堂欢笑','获得 8 位三心常客',regulars(),8,12000],
 ['和牛登场','店铺升到 58 级',level(),58,150000],
 ['全街的食堂','集齐 24 位三心常客',regulars(),24,88888],
 ['庭院新装','完成第一次扩建',G.estate.works,1,5000],
 ['专业伙伴','与 2 位顾问签约',G.career.partners.filter(n=>n===2).length,2,15500],
 ['料理长诞生','拥有一名 Lv.55 以上厨师',Math.max(...G.career.staff.map((x,i)=>x?chefLevel(i):0)),55,32000],
 ['港口之光','在世界赛进入前三',G.career.wins[4],1,240000],
 ['置业店主','买下第一块相邻地皮',atLevel(0).estate.plots,1,7500],
 ['长长的吧台','铺设至少 46 格传送带',lap,46,6500],
 ['整条街的香气','累计购入 3 块邻地',atLevel(0).estate.plots,3,20000],
 ['各显身手','让两个分区各有一位厨师',allZones().filter((_,i)=>zoneCrew(i).length).length,2,2200],
 ['远道而来','一天内完成 4 次跨区单点',G.stats.cross,4,4000],
 ['特急开通','安装双层传送带',Math.max(...G.service.licenses)-1,1,8500],
 ['邻里的客厅','添置 3 种休闲设施',new Set(Object.values(G.props).filter(isLounge)).size,3,6600],
 ['商店街的大掌柜','买下全部 15 块邻地',atLevel(0).estate.plots,15,120000],
 ['第一枚旅印','得到一位旅行客的家乡印章',stampCount(),1,6000],
 ['山海相逢','收集 12 枚旅人印章',stampCount(),12,24000],
 ['小店环游记','集齐 24 枚旅人印章',stampCount(),24,88000],
 ['市场的第一课','在菜单的港口朝市使用 1 件强化道具',G.market.uses,1,500],
 ['四时美味','完成 4 份当季委托',G.market.fulfilled,4,12000]];
}
function objective(){let a=G.day%4;return a===1?['满足心愿 6 次',G.stats.hits,6]:a===2?['卖出 8 盘自创寿司',G.stats.newSales,8]:a===3?['亲手送茶 5 次',G.stats.tea,5]:['卖出 36 盘寿司',G.stats.orders,36]}
// Returning diners order an extra plate and tolerate higher prices.
const fan18=id=>id<24&&(G.book[id]?.hearts||0)>=3;
const budget18=id=>(fan18(id)?.10:0)+Guest19.budget(id);
function addGuest(id,si,init=false){
 let [x,z,dir]=seats[si];
 const v={uid:++uid,id,si,x:init?x:8,z:init?z:.35,dir:init?dir:'down',act:init?'sit':'walk',state:init?'wait':'in',path:init?[]:route(si),wait:0,count:0,full:2+Guest19.appetite(id)+Number(fan18(id))+(Math.random()<.42?1:0),tea:false,liked:false,tip:0,flash:init?.8+Math.random()*3:0,timer:0,served:false};
 guests.push(v);if(traveller(id))G.stats.tourists=(G.stats.tourists||0)+1;if(id<24)G.book[id].visits++;G.stats.guests++;buzzSeat(v);
 return v;
}
function vacantDiners(ids){
 if(annex.length===1)return ids;
 const free=ids.filter(id=>!annex.some(a=>a&&(a.guests.some(v=>v.id===id)||a.lounge.queue.some(v=>v.id===id))));
 return free.length?free:ids
}
function spawn(){
 const open=streetFree();
 if(!open.length)return false;
 const queued=guests.find(g=>g.queued);
 if(queued){
  const si=rand(open);
  Object.assign(queued,{si,queued:false,x:8,z:.35,path:route(si),state:'in',act:'walk'});
  return true
 }
 if(seatVisitor(open))return true;
 if(admitWaiting(open))return true;
 const waiting=loungeIds();
 const pool=vacantDiners(customerPool().filter(i=>fishOpen(favouriteFish(i))&&!needSeat(i)&&!waiting.includes(i)&&!hiddenSeat(i)&&!guests.some(g=>g.id===i)));
 if(!pool.length)return false;
 if(!floorNo)return turnIn(pool,open);
 const hungry=pool.filter(id=>active().some(r=>r.fish===favouriteFish(id))),fans=pool.filter(id=>G.book[id]?.hearts>0);
 let id=pool.includes(G.preferred)?G.preferred:rand(Math.random()<.35&&fans.length?fans:Math.random()<.68&&hungry.length?hungry:pool);
 if(id===G.preferred)G.preferred=-1;
 addGuest(id,rand(open));return true;
}
function startScene(resume=false){
 guests=[];plates=[];G.service.areas=dailyAreas();G.service.tickets=[];fx=[];spawnIn=1.4;trend();
 if(!floorNo&&!resume)freshStreet();
 if(!resume&&floorNo){spawn();spawnIn=1.3}
 serviceRefresh(true);
}
function mote(g,text,type='cash'){fx.push({floorNo,x:g.x,z:g.z,life:1.65,text,type,uid:g.uid})}
function eat(g,r,hand=false,chef=null,price=r.price,custom=chef!=null,age){
 g.lastPrice=price;
 if(dishRank(r)>=3)G.stats.premium++;g.tried=false;delete g.retry22;
 g.longest=Math.max(g.longest||0,g.wait);g.lastDish=G.recipes.indexOf(r);

 let s=G.stats,special=matches(r,g.id)&&!g.liked,bargain=price<=r.fair,regular=g.id<24&&G.book[g.id].hearts>=3;
 const seasonal=Menu19.market(r)?Market.sale(r.fish):Menu19.inSeason(r)?12:0,fresh=Rail17.fresh(g,age);
 const bonus=(r.artisan18||0)+recipeBonus(r)+seasonal+(r.fish===trend()&&Menu19.market(r)?50+seasonTip(level()):0)+(special?90:0)+(hand?50:0)+(regular?60:0);
 const extra=ambiance17(g).tip;
 let tip=bonus+extra+fresh+(Math.random()<.07+(has('cat')?.15:0)+(g.tea?.15:0)+(bargain?.05:0)?50:0);
 if(g.count===0)tip+=(has('tea')?60:0)+(has('arcade')?100:0);
 if(partner(3))tip+=25;tip+=councilBonus('tip');
 // Old save files carry no maker on ordinary plates.
 const cooks=chef==null?zoneCrew(guestZone(g)).filter(i=>G.career.staff[i]>=dishRank(r)):[];
 const maker=chef??cooks[G.stats.orders%Math.max(1,cooks.length)];
 if(maker!=null)talentCook(maker,special,custom,G.recipes.indexOf(r));
 const chief=G.career.chief;
 if(maker===chief&&r.base===chefs[chief].special)tip+=G.career.staff[chief]*5;
 if(invitedGuest(g.id))visitorBite(g,r,maker,price);
 const earned=price+tip,cost=foodCost(r);
 // A save from an older release has prepaid plates in g.tip. Only new lines
 // enter the outstanding tab, even if prices or cooks change before checkout.
 const tab=g.bill18??={sales:0,tips:0,cost:0,plates:0,bonus:0};
 tab.marketTips=(tab.marketTips||0)+seasonal;tab.ftips17=(tab.ftips17||0)+fresh;
 tab.seatBonus17=(tab.seatBonus17||0)+extra;tab.labTips18=(tab.labTips18||0)+(r.artisan18||0);
 tab.sales+=price;tab.tips+=tip;tab.cost+=cost;tab.plates++;tab.bonus+=Number(special);
 const area=G.service.areas[guestZone(g)];area.plates++;
 s.orders++;r.sales++;G.totalOrders++;
 if(G.recipes.indexOf(r)>=3&&r.extra<5)s.newSales++;
 const index=G.recipes.indexOf(r);s.top[index]=(s.top[index]||0)+1;
 g.count++;g.tip+=earned;g.mealRoute=custom?(ticketOf(g)?.kind||'rail'):'rail';
 Receipts17.add(g,r,price,tip,custom,maker,g.mealRoute);
 g.wait=0;g.state='eat';g.timer=3.15+Math.random()*1.9;g.mealAt=simTime;g.mealLength=g.timer;g.act=special?'happy':'eat';g.flash=special?2.9:0;
 if(special){g.liked=true;s.hits++}
 if(special&&traveller(g.id))earnStamp(g.id);
 if(special&&g.id<24){G.book[g.id].last=r.name;G.book[g.id].hearts++;
 if(G.book[g.id].hearts===3){
  const n=G.book.filter(p=>p.hearts>=3).length;
  dispatch('up',neighbours[g.id]+' 成为常客！'+(n===1?'解锁「街坊带朋友」宣传':n===5?'解锁「常客推荐周」宣传':'下次多吃一盘，预算提高 10%'))
 }}

 mote(g,(special?'♥ ':'')+money(price)+' · '+g.count+' 盘');dispatch('sale',special);Guest19.bite(g);
}
function collect18(g){
 const bill=g.bill18;
 if(!bill)return;
 Guest19.credit(g);delete g.bill18;Cash19.credit(g,bill);
 const {sales,tips,cost,plates,bonus}=bill,s=G.stats;
 const coins=plates+bonus;
 G.cash+=sales+tips-cost;G.career.sales+=sales;
 s.sales+=sales;s.cost+=cost;s.tips+=tips;
 for(const key of ['marketTips','ftips17','seatBonus17','labTips18'])if(bill[key])s[key]=(s[key]||0)+bill[key];
 G.tokens18+=coins;s.tokens18=(s.tokens18||0)+coins;g.tokens18=(g.tokens18||0)+coins;
 const zone=G.service.areas[g.zone18??guestZone(g)]||G.service.areas[0];
 if(zone)zone.sales+=sales;
 parcelAlert(G.career.sales-sales,level());
 mote(g,'+'+money(sales+tips)+'  币 +'+coins);
}
function checkout17(g){
 if(!g.count){leave(g);return}
 if(Register18.start(g))return;
 Cash19.begin(g)
}
function leave(g){
 if(g.state==='out'||g.state==='fromTill')return;
 collect18(g);
 Receipts17.finish(g);
 g.longest=Math.max(g.longest||0,g.wait);
 if(invitedGuest(g.id))reviewVisit(g);else buzzLeave(g);
 const s=G.stats;
 if(!g.count){s.missed++;mote(g,'等太久了','bad')}
 else {
  const nice=g.liked||g.tea;
  if(nice)s.likes++;
  if(g.longest<=8)s.prompt=(s.prompt||0)+1;
  if(nice&&has('sakura'))s.blossom=(s.blossom||0)+1;
 }
 if(Register18.exit(g))return;
 g.state='out';g.path=route(g.si).reverse().slice(1).concat([[8,.18]]);g.act='walk';g.flash=0;
}
function maxWait(g){return 15+ambiance17(g).patience+(has('bamboo')?3:0)+(has('lamp')?5:0)+(g.tea?7:0)+(g.loungePatience||0)}
function tick(dt){
 simTime+=dt;G.elapsed+=dt;
 G.cooldown=Math.max(0,G.cooldown-dt);G.rush=Math.max(0,G.rush-dt);
 onLevels(i=>{
  if(!i){councilTick(dt);visitTick()}
  if(G.lab18?.floor===i||(!i&&G.labBuild18))Lab18.tick(dt);
  officeTick();tickFloor(dt)
 });
 if(G.elapsed>=DAY-1e-7)closeDay();
}
function stepWalker(g,dt){
   const [tx,tz]=g.path[0],dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz),step=dt*(2.65+g.id%3*.18);
   if(d<=step){g.x=tx;g.z=tz;g.path.shift();
    if(!g.path.length){
     if(g.state==='out'){streetDepart(g);guests.splice(guests.indexOf(g),1);return}
     g.state=g.count>=g.full?'eat':'wait';g.dir=seats[g.si][2];g.act='sit';g.flash=3;if(g.tea)g.teaAt=simTime;
    }
   }else{g.x+=dx/d*step;g.z+=dz/d*step;g.dir=Math.abs(dx)>Math.abs(dz)?(dx>0?'right':'left'):(dz>0?'down':'up')}
}
function tickFloor(dt){
 Cash19.tick(dt);
 if(!floorNo)streetTick(dt);
 serviceTick(dt);
 spawnIn-=dt;
 if(spawnIn<0&&G.elapsed<DAY-12){
  spawnIn=spawn()?nextInterval():.46;
 }
 for(const g of [...guests]){
  if(g.queued||Register18.tick(g,dt))continue;
  g.flash=Math.max(0,g.flash-dt);
  if(g.path.length){
   stepWalker(g,dt)
  }else if(g.state==='wait'){
   g.wait+=dt;
   const incoming=requestOrder(g);
   if(ticketOf(g))continue;
   const station=guestZone(g),loop=allZones()[station].route.length;
   let p=plates.find(p=>{
    if(p.zone!==station||incoming&&incoming!==p||heldForOther22(p,g))return false;
    const delta=Math.abs(p.a-seats[g.si][3]);
    if(delta>.52&&delta<loop-.52)return false;
    const r=p.r,ideal=matches(r,g.id),limit=1.08+budget18(g.id)+(ideal?.22:0)+(g.tea?.08:0)+g.id%4*.05;
    if(r.price>r.fair*limit||g.wait<.65)return false;
    if(incoming===p||ideal&&!g.liked)return true;
    return g.wait>(g.liked?1.45:4.8)+(r.price>r.fair?2:0);
   });
   if(p){plates.splice(plates.indexOf(p),1);eat(g,p.r,false,p.maker,p.r.price,false,p.age)}
   else if(!incoming&&g.wait>=maxWait(g))checkout17(g);
  }else if(g.state==='checkout'){
   g.checkoutLeft-=dt;if(g.checkoutLeft<=0)leave(g);
  }else if(g.state==='eat'){
   g.timer-=dt;if(g.timer<=0){if(g.count>=g.full||G.elapsed>DAY-5)checkout17(g);else{g.state='wait';g.act='sit';g.flash=g.liked?0:2.3}}
  }
 }
}
function closeDay(){
 if(G.pending||G.growth.settled===G.day)return;
 G.elapsed=DAY;
 onLevels(()=>{
 G.stats.dropped+=G.service.tickets.length;G.service.tickets=[];loungeClose();
 for(const g of guests)if(g.state!=='out'&&g.state!=='fromTill'){if(g.count||invitedGuest(g.id))leave(g);else {Receipts17.finish(g);G.stats.missed++}}
 });
 talentEnd();Almanac18.close();Rank19.close();const s=G.stats;
 Economy21.settle(s);
 finishContest();pressClose();councilClose();
 if(!G.daily&&objective()[1]>=objective()[2]){s.bonus+=1200;G.cash+=1200;G.daily=true}
 craftClose();settleShop(recipeClose());officeClosing();G.history.unshift({...s,day:G.day});G.history=G.history.slice(0,28);G.pending=true;
 if(G.office.on&&G.office.flags.next){nextDay();if(!offlineRun){save();toast(s.promotion?'店铺升至 Lv.'+s.promotion+' · '+unlockText(s.promotion):'副店长已开店 · 第 '+G.day+' 天')}}else dispatch('close');
}
function nextDay(){if(!G.pending)return;G.day++;Market.morning();G.growth.bonus=0;G.stats=dayStats();G.daily=false;G.elapsed=0;G.pending=false;G.today=null;G.cooldown=G.rush=0;officeMorning();onLevels(i=>{if(!i){pressDay();talentDay();buzzDay();campDay()}Cash19.morning();startScene();campCheck()})}
function scene(now){
 const people=guests.filter(g=>!g.queued).map(g=>({...g,id:dinerFace(g.id),dir:g.dir,notable:invitedGuest(g.id)&&!isUndercover(g.id)}));
 people.push(...lineCook(now),...loungePeople());
 const candidate=floorNo===0&&!(G.gentle&&G.day===1)&&talentVisitor();if(candidate)people.push(candidate);
 const dishes=plates.map(({a,r,zone})=>({...beltPos(a,allZones()[zone].route),zone,fish:r.fish,base:r.base,extra:r.extra}));
 orderSprites(people,dishes);
 dineTransfers(people,dishes,now);
 const zones=allZones().map((z,i)=>({index:i,t:now,tier:z.tier,route:z.route,inside:floorPlan.parts[i].inside,belt:z.phase,people:people.filter(p=>p.zone===i)}));
 return {t:now,zones,bounds:G.estate.bounds,lot:G.estate.lot,route:floorPlan.route,inside:floorPlan.inside,belt,shopName:G.shopName,curtain:G.curtain,night:G.elapsed>=126,theme:G.theme,people,
 props:[...Object.entries(G.props).map(([slot,type])=>({...slots[slot],type,slot:+slot,turn:G.estate.turn20?.[slot]})),...seats.map(([x,z],si)=>({x,z,type:'stool',...Seats18.prop(si)}))],
 plates:dishes};
}
