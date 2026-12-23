'use strict';
// A transparent, local decision engine. The advice screen is read-only. All its
// links lead to existing management screens, never directly to a purchase.
;(()=>{
 const topics={now:'当务之急',store:'店面',food:'出餐',team:'人事',city:'口碑',goal:'发展'};
 const pace=n=>n.toFixed(1)+' 秒';
 const label=r=>'「'+r.name+'」';
 const high=76;
 function readShop(){
  const s=G.stats,orders=G.service.tickets,c=G.career,env=G.estate,zones=allZones(),menu=active();
  const live=guests.filter(g=>!g.queued&&g.state!=='out'&&!Register18.active(g)),count=live.length,seatsN=capacity(),room=seatsN-count;
  const margin=s.sales+s.tips-s.cost,bill=rent(),remaining=Math.max(0,bill-margin);
  const localRent=floorRent(env.bounds,G.seatCount),floor=towerIndex(),stories=towerCount();
  const available=G.cash-bill-(G.payable21||0),task=objective(),bar=level(),traffic=footfall(env.bounds),top=onDuty();
  const wait=live.filter(g=>g.state==='wait'&&g.wait>=9).sort((a,b)=>b.wait-a.wait);
  const notes=[],add=(type,score,title,why,go,name)=>notes.push({type,score,title,why,go,name});
  const d=G.talent,b=G.buzz,p=G.press,marks=p.signed.filter(Boolean).length;
  const employees=c.staff.map((r,i)=>i).filter(i=>c.staff[i]),spare=employees.filter(i=>!campAway(i)&&staffFloor(i)<0);
  const workable=menu.filter(r=>kitchens(r).length),missing=menu.filter(r=>!kitchens(r).length);
  const pricey=workable.filter(r=>r.price>r.fair*1.14).sort((a,b)=>b.price/b.fair-a.price/a.fair);
  const waiting=G.lounge.queue.filter(v=>v.ready).length;
  const pressure=room===0||waiting>1||count>=seatsN*.85&&G.elapsed>30;
  const filled=seatAllowance(env.bounds,G.seatCount),idle=filled-seatsN;
  const stamp=G.elapsed>DAY*.75;
  // The rent reserve and the day's income balance are separate. Do not
  // confuse yesterday's cash with today's ability to pay for a renovation.
  const short=available<0,today=margin-bill;
  const per=s.orders?(s.sales-s.cost)/s.orders:0;
  const near=remaining&&per>0?'按目前每盘毛利，还需约 '+Math.ceil(remaining/per)+' 盘。':'';
  if(short)add('store',stamp?94:80,'先把每日固定开支留出来','现金还差 '+money(-available)+' 才够付每日固定开支。先缓一缓扩店和招聘，看看有没有可领的奖励。','ledger','查账本');
  else if(remaining)add('store',stamp?79:39,'今天还差 '+money(remaining)+' 回本','每日固定开支 '+money(bill)+'，已赚 '+money(margin)+'（含小费，已扣食材）。'+near,'ledger','查账本');
  else add('store',20,'今天已经赚回每日固定开支','卖出 '+s.orders+' 盘，扣掉进货和每日固定开支后还剩 '+money(today)+'。装修和签约费另算。','ledger','看明细');
  if(idle>0)add('store',pressure?85:53,'先用上闲置的 '+idle+' 把椅子','已有 '+filled+' 把椅子，当前回路只能用 '+seatsN+' 把。挪动吧台，留出一条能走到椅子旁的过道，再考虑买地。','planner:belt','改回路');
  else if(pressure&&canBuyStool()){
   const price=seatCost();
   add('store',available>=price?65:38,'先比较加座和扩建','现在用了 '+count+' / '+seatsN+' 席。加一席需 '+money(price)+'，每日固定开支多 '+money(seatFee19())+'。'+(available<price?'预留每日固定开支后还差 '+money(price-available)+'。':'先加一席，观察翻台情况。'),'build','看座位')
  }
  const land=parcels.map((_,i)=>({...zoning(i),i}));
  const step=land.filter(t=>t.room).sort((a,b)=>a.cost-b.cost)[0];
  const lot=land.filter(t=>!floorNo&&!t.owned&&t.adjacent).sort((a,b)=>Number(b.ready)-Number(a.ready)||a.p.lv-b.p.lv)[0];
  if(step){
   const need=step.cost+extension21(step).daily+bill+(G.payable21||0);
   const doNow=G.cash>=need&&pressure&&!idle;
   add('store',doNow?57:21,doNow?'可以考虑向'+step.p.label+'扩建':'扩建前算一笔账',
    step.p.label+'多 '+step.area+' 格需 '+money(step.cost)+'，预计客流增 '+Math.round(100*(footfall(step.next)/traffic-1))+'%，每日固定开支多 '+money(extension21(step).daily)+'。'+(G.cash<need?'连同新每日固定开支还差 '+money(need-G.cash)+'。':!pressure?'现在还有空座，先别急着动工。':''),'insight:lot:'+step.i,'看预览')
  }else if(lot)add('store',pressure?57:21,'下一块地 · '+lot.p.name,lot.ready?'地价 '+money(lot.price)+'，买地不加每日固定开支。扩店施工另付费。':'需店铺 Lv.'+lot.p.lv+'、累计销售 '+money(lot.p.sales)+'。现在已卖 '+money(c.sales)+'。','insight:lot:'+lot.i,'看地价');
  if(stories<3){
   const q=towerQuote(),fee=Economy21.newLevel(),buffer=available-q.cost-fee;
   add('store',pressure&&q.can&&buffer>=0?63:23,'加盖 '+(stories+1)+' 楼要 '+money(q.cost),'每天多付 '+money(fee)+' 固定费用。'+(q.why?q.why+'。':buffer<0?'扣除施工费后，预留全店每日固定开支还差 '+money(-buffer)+'。':'施工时会调入'+chefs[q.donor].name+'。'+(pressure?'比较加座、扩建与加盖的费用再决定。':'还有空座，等客流稳定再动工。')),'tower:offer:'+stories,'看施工单')
  }
  if(stories>1){
   const others=Array.from({length:stories},(_,k)=>k).filter(k=>k!==floor);
   for(const k of others){
    const x=towerInfo(k);
    if(!levelCanServe(-1,k))add('team',99,(k+1)+' 楼无法出餐','其他楼层的厨师无法跨楼送餐。先查看 '+(k+1)+' 楼的人手，再安排会做在售菜的师傅。','tower','看楼层');
    else if(x.occupied>=x.seats&&room>2)add('store',62,(k+1)+' 楼已满座','这一层还有 '+room+' 个空位。比较两层的出餐、设施和销售额，优先给忙碌的楼层加座。','tower','看楼层')
   }
  }
  const bays=loungeStations(),closed=G.lounge.closed,jam=bays.find(i=>!closed.includes(i)&&loungeTarget(i)===null);
  const pair=loungePairs.find(([a,b])=>has(a)&&!has(b)||has(b)&&!has(a));
  if(jam!=null)add('store',67,facilities[G.props[jam]][0]+' 过道受阻','客人到不了设施旁边。把它挪到靠近空过道的位置，避免设备闲置。','build:2','挪位置');
  else if(!bays.length||pair){
   const u=pair?(has(pair[0])?pair[1]:pair[0]):'bench',fee=furnishCost(facilities[u][1]);
   add('store',waiting||s.missed?57:28,pair?'试试「'+pair[2]+'」组合':'给候位客人留个歇脚处',pair?'把'+facilities[u][0]+'（'+money(fee)+'）摆在'+facilities[has(pair[0])?pair[0]:pair[1]][0]+'三格内。两边开放后每次体验可多收 ¥40。':'长椅需 '+money(fee)+'。体验后等餐耐心能多 5 秒，适合迎接高峰。','lounge','看休闲区')
  }else add('store',waiting>=2?68:22,'候位区有 '+G.lounge.queue.length+' 人','其中 '+waiting+' 人已体验完。'+(closed.length?'有 '+closed.length+' 处暂停接待，按需重开。':'今日休闲收入 '+money(s.leisure)+'。可在候位名单中招呼客人。'),'lounge:queue','看名单');
  if(room>=Math.ceil(seatsN*.5)&&G.elapsed>18&&G.elapsed<DAY-20&&!G.cooldown&&!s.missed)add('store',61,'门口的铃铛可以用了','目前还有 '+room+' 个空位，按右下方「招揽客人」可免费加快进店 16 秒。先试一次，再考虑投广告。','close','回店');
  if(!has('lamp')&&s.missed)add('store',57,'留住等太久的客人','已有 '+s.missed+' 人空手离开。石灯笼 '+money(furnishCost(facilities.lamp[1]))+'，可把等餐耐心增加 5 秒。','build','选设施');

  // Price, availability and ordinary vs. special order are independent checks.
  if(pricey.length){
   const r=pricey[0],diff=Math.round(100*(r.price/r.fair-1));
   add('food',pricey.length===workable.length?99:72,label(r)+' 定价偏高',money(r.price)+' 比建议价高 '+diff+'%，许多客人不会下单。试着调到 '+money(r.fair)+' 附近，每盘仍有约 '+money(r.fair-foodCost(r))+' 毛利。','edit:'+G.recipes.indexOf(r),'调价格')
  }
  if(missing.length){
   const r=missing.sort((a,b)=>dishRank(a)-dishRank(b))[0],relief=spare.find(i=>c.staff[i]>=dishRank(r)),need=dishNeed(r);
   add('food',93,'有 '+missing.length+' 道菜本层无人能做',label(r)+' 需要 Lv.'+need+'。'+(relief!=null?'把待命的'+chefs[relief].name+'调上吧台。':'先用低等级菜补位，等有合格厨师再上架。'),relief!=null?'station':'menu',relief!=null?'去调度':'改菜单')
  }
  const custom=workable.filter(isCustom);
  if(!custom.length&&workable.length&&!pricey.length)add('food',68,'开放一款单点',label(workable[0])+' 有人能做，但店里没有可单点的菜。改成两用，其他分区的客人也能请人送餐。','menu','调菜单');
  if(wait.length){
   const g=wait[0],late=ticketOf(g);
   add('food',88,sectionName(guestZone(g))+' 有客人等了 '+pace(g.wait),late?'已有订单 #'+late.id+'，正在'+(late.step==='prep'?'制作':'等待送达')+'。查看厨师和送餐队列再调班。':g.tea?'茶已送到，检查是否有合适的单点。':'还没下单，先送一杯茶延长耐心，再帮忙点菜。',late?'orders':'profile:'+g.id,late?'追踪订单':'去招待')
  }
  const backlog=orders.filter(t=>t.kind==='walk'&&t.step==='ready').length;
  if(backlog>0)add('food',backlog>1?83:64,'有 '+backlog+' 单在等服务员',G.service.policy==='walk'?'目前所有单点都靠人工送。改成自动分配，让同区单点走传送带。':G.service.servers===1&&available>=9800?'可花 ¥9,800 再请一位服务员，同时配送两单。':'把高频单点分给同区师傅，减少跨区跑堂。','orders','看配送');
  zones.forEach((z,i)=>{
   const a=G.service.areas[i],local=workable.filter(r=>isCommon(r)&&canMake(r,i)),t=z.route.length/sectionSpeed(i),area=sectionName(i);
   if(!local.length){
    add('food',custom.length?56:99,area+' 没有回转菜',custom.length?'本区只能靠单点。安排会做常用菜的厨师，或将合适的单点改为两用。':'这一区没有可吃的菜。给常用菜开通单点，或调入能做回转菜的师傅。',ability(i)?'menu':'station:'+i,ability(i)?'调菜单':'派厨师')
   }else if(t>22)add('food',62,area+' 一圈要 '+pace(t),'回转菜上带 22 秒后会撤走。缩短 '+z.route.length+' 格的线路，或给这一区加派人手。','design:'+i,'调路线');
   const demand=stationPressure(i);
   if(demand)add('food',86,area+' 单点积压',demand,'station:'+i,'调班');
   const n=z.tier+1,cross=a.cross>=3,slow=a.count>=3&&a.seconds/a.count>=10;
   if((cross&&n===3||slow&&n===2)&&bar>=serviceTier[n]&&available>=tierCost[n])add('food',slow?71:59,area+' 可以用'+tracks[n],'单点 '+a.count+' 盘，跨区送入 '+a.cross+' 盘，平均 '+pace(a.seconds/a.count)+'。升级需要 '+money(tierCost[n])+'。','station:'+i,'看升级');
   else if(cross&&z.tier<3)add('food',slow?70:37,area+' 常要外区帮忙','已跨区送来 '+a.cross+' 盘，占本区单点 '+Math.round(100*a.cross/a.count)+'%。把会做招牌菜的厨师调到客人多的区。','station:'+i,'看调度')
  });
  const trendFish=G.today,trendDish=G.recipes.find(r=>r.fish===trendFish),localFaves=live.filter(g=>g.id<24&&!g.liked&&!workable.some(r=>matches(r,g.id))).map(g=>faves[g.id]);
  const test=(!trendDish?trendFish:localFaves.concat([3,4,0,2,1,5,6,7,8,9]).find(k=>fishOpen(k)&&!G.recipes.some(r=>r.fish===k)&&kitchens(makeRecipe(k)).length));
  if(trendDish&&!trendDish.active&&kitchens(trendDish).length)add('food',61,'把今日人气菜放回菜单',label(trendDish)+' 每盘可多赚 ¥50。'+(menu.length>=maxDishes()?'菜单位已满，换下一道冷门菜。':'目前有空余菜单位。'),'menu','选菜');
  if(test!=null&&kitchens(makeRecipe(test)).length){
   const [base,x]=pairings[test],r=makeRecipe(test,base,x);
   if(!kitchens(r).length)Object.assign(r,makeRecipe(test));
   add('food',!trendDish?61:G.recipes.length===3?53:32,'试做'+r.name,(test===trendFish?'今天每盘多收 '+money(50+seasonTip(level()))+'。':localFaves.includes(test)?'有客人正想吃'+fishNames[test]+'。':'菜单里还没这类食材。')+'研发费 '+money(recipeCost(r))+'，需要 Lv.'+dishRank(r)+'。'+(available<recipeCost(r)?'先留好租金。':''),'insight:recipe:'+test+':'+r.base+':'+r.extra,'看配方')
  }
  if(!notes.some(n=>n.type==='food'))add('food',19,'上架的 '+menu.length+' 道菜都有人能做','有 '+custom.length+' 道可单点。翻翻今天的账本，看看哪些配方值得保留。','ledger','看销量');

  const empty=zones.findIndex((z,i)=>!zoneCrew(i).length),vacancy=zones.findIndex((z,i)=>z.crew.length<sectionCapacity(i));
  const senior=spare.sort((a,b)=>c.staff[b]-c.staff[a])[0];
  if(empty>=0)add('team',custom.length?72:96,sectionName(empty)+' 无人值守',senior!=null?'待命的'+chefs[senior].name+' 已到 Lv.'+chefLevel(senior)+'，优先调到这里。':'查看其他分区的人手，安排轮班，或找一位新人。跨区只能送单点。','station:'+empty,'派人');
  else if(senior!=null&&vacancy>=0)add('team',55,'让待命的师傅上场',chefs[senior].name+'是 Lv.'+chefLevel(senior)+'，'+sectionName(vacancy)+' 还有工位。可以先调过去，暂缓招聘。','station:'+vacancy,'安排岗位');
  const away=G.camp.trips.find(t=>!t.mode);
  if(away)add('team',57,chefs[away.chef].name+' 在外修行','预计第 '+away.end+' 天结业。替班前先看一下别区的技能和工位，避免高级菜断供。','camp:trips','看日程');
  if(campBadge())add('team',G.camp.letter?66:45,'修行手帐有新消息',G.camp.letter?.show<=G.day?chefs[G.camp.letter.chef].name+' 想修行。'+(canStudy(G.camp.letter.chef)?'对比离店天数和进修费再决定。':'暂时不宜离店，考虑在店实战或请师到店。'):'看看最近的修行成果，再安排班次。','camp','读手帐');
  const weakest=top.slice().sort((a,b)=>workRate(a)-workRate(b))[0];
  if(weakest!=null){
   const t=weakest,rate=workRate(t),mood=workMood(t),trait=typeof talentTrait==='function'?talentTrait(t):'当班';
   const own=orders.filter(o=>o.cook===t&&o.step==='prep').length;
   add('team',rate<.55&&own?90:rate<.8?67:29,chefs[t].name+' · '+trait+(mood?' · '+mood:''),'单点速度为基准的 '+Math.round(rate*100)+'%，手里还有 '+own+' 单。'+(rate<.95?'可以调整工作方式，忙时安排搭档。':'比较两种带教方式，按需平衡出餐和进修。'),'talentPlan:'+t,'看带教')
  }
  if(d?.list?.length){
   const best=d.list.slice().sort((a,b)=>b.rank-a.rank)[0];
   add('team',talentBadge()?58:32,'面试室有 '+d.list.length+' 份简历',chefs[best.i].name+'达到 Lv.'+craftOffer(best.i,best.rank)+'。'+(vacancy<0?'目前工位都有人，先面谈试做，合适再留报价。':'问问高峰期的处理办法，再选一项试做。'),'talent','看简历')
  }else if(d?.tier<5)add('team',36,'为下一批应聘者做准备','目前面试上限 Lv.'+chefGradeLv(d.tier)+'。面试室会标出还差多少知名度、等级和营业面积。','talent','看条件');

  // A disguised critic must not show up in the advisor's forecasts, either.
  const e=p.event;
  if(e&&!e.secret&&e.day===G.day&&e.step!=='done'){
   if(floor>0)add('city',e.step==='booked'?68:95,cityGuests[e.k].name+' 到访一楼','预约客人由一楼接待。请先到一楼查看菜单和厨师安排。','tower','看楼层');
   else{
   const v=cityGuests[e.k],f=fishNames[v.fish],ready=custom.some(r=>r.fish===v.fish&&r.price<=r.fair*1.3),here=e.step==='inside';
   const g=here&&live.find(g=>g.uid===e.uid);
   const title=v.name+(here?' 已进店':e.step==='door'?' 正在候位':' 预约了 '+visitClock(e.due));
   const why=(v.role+'，在意'+v.focus+'。')+(g&&g.liked?'已经吃到'+f+'。':ready?f+'可单点。':'先备好价格合适、可单点的'+f+'。')+(g&&!g.tea?'现在送杯茶能多得 5 分。':'');
   add('city',here||e.step==='door'?97:!ready?89:60,title,why,g?'profile:'+g.id:'press',g?'招待':'看预约')
   }
  }
  const report=p.log[0];
  if(report&&(p.unread||report.score<4&&G.day-report.day<=1))add('city',report.score<4?75:51,cityGuests[report.k].name+' 的 '+report.score+' 星评价','名气 '+signNum(report.delta)+'。'+report.advice,'press:log:0','看评分');
  const respond=b.posts.filter(v=>!v.expert&&!v.reply&&G.day-v.day<=1).sort((a,b)=>a.score-b.score);
  if(b.challenge){
   const t=b.challenge,target=[6,4,2,6][t.goal],unit=['次快速接待','次心愿','杯茶','盘自创菜'][t.goal];
   add('city',t.day<G.day?83:65,'记得兑现公开承诺','第 '+(t.day+1)+' 天打烊前还差 '+Math.max(0,target-t.progress)+' '+unit+'。兑现能加 6 名气，失约会扣 2。','buzz:net','看承诺')
  }else if(respond.length)add('city',respond[0].score<=2?72:49,'还有 '+respond.length+' 条评论可以回','先看看'+respond[0].name+' 的 '+respond[0].score+' 星评价。要是有把握在明天前完成改进，再许下承诺。','buzz:net','读留言');
  if(b.ad){
   const paused=buzzTraffic()<=1;
   add('city',paused?82:41,paused?'广告暂停投放':'推广中的'+label(G.recipes[b.ad.dish]),paused?'主推菜下架或缺少合格厨师。恢复供应后，广告会自动续投。':'投放期间已接待 '+b.ad.seats+' 位客人，主推菜卖出 '+b.ad.plates+' 盘。和账本对照后再决定续投。','buzz:ad','看广告')
  }else if(available>=2200&&room>=3&&!wait.length&&G.elapsed>15&&G.elapsed<DAY-20&&!s.missed)add('city',41,'留有空位，可以推广','空出 '+room+' 席，预留每日固定开支后还有 '+money(available)+'。先用 ¥2,200 试半天网络推广，观察主推菜销量。','buzz:ad','选渠道');
  if(buzzCount('paper'))add('city',47,'翻看今天的城市报纸','有 '+buzzCount('paper')+' 篇报道还没读。看看哪道菜被提到，再安排宣传。','buzz:paper','读市报');
  const vip=celebrities.findIndex((v,i)=>!p.signed[i]&&visitorUnlocked(i)),next=celebrities.findIndex((v,i)=>!p.signed[i]);
  if(vip>=0)add('city',44,celebrities[vip].name+'符合邀请条件','这位'+celebrities[vip].role+'喜欢'+fishNames[celebrities[vip].fish]+'。先备好菜，争取四星拿到签名。','press:vip','看名人册');
  else if(next>=0){
   const v=celebrities[next];
   add('city',27,'下一位名人 · '+v.role,['店铺再升 '+(v.lv-bar)+' 级','再积攒 '+(v.need-fame())+' 名气','再收集 '+(v.marks-marks)+' 份签名'].filter((_,i)=>[bar<v.lv,fame()<v.need,marks<v.marks][i]).join('，')+'，就满足邀请条件。','press:vip','看条件')
  }else add('city',18,'已收集全部名人签名','查看最近的知名度变化，看看哪些活动最有帮助。','press:fame','看名气');

  if(G.council.team.length<2){
   const open=councilSlots()>G.council.team.length;
   add('goal',open?55:17,open?'邀请第二位顾问':'筹备第二个顾问席位',open?'第二个席位已经开放。让新顾问负责一项不同的工作，两人的专长会同时生效。':'第 45 天起，店铺达到 Lv.20、名气达到 250 且累计营收达到 ¥2,500,000 后可以增聘顾问。目前为第 '+G.day+' 天，店铺 Lv.'+bar+'，名气 '+fame()+'，累计营收 '+money(c.sales)+'。','council','看顾问')
  }
  const remainingTasks=tasks().filter((v,i)=>!G.claimed.includes(i)&&v[2]>=v[3]);
  const reward=remainingTasks.reduce((a,v)=>a+v[4],0)+(!G.daily&&task[1]>=task[2]?1200:0);
  if(reward)add('goal',short?95:70,'有 '+money(reward)+' 可以领取','已经达成经营目标。先领取奖励，再核算下一笔支出。','quest','看奖励');
  else if(!G.daily)add('goal',task[1]>=task[2]/2?48:30,task[0],'今天已完成 '+task[1]+' / '+task[2]+'。打烊前完成可以获得 ¥1,200。','quest','看目标');
  const meet=leagues.map((m,i)=>({m,i,day:meetDate(i)})).filter(t=>!meetLock(t.i)).sort((a,b)=>a.day-b.day||b.i-a.i)[0];
  if(c.entry)add('goal',54,'第 '+c.entry.day+' 天有比赛',chefs[c.entry.chef].name+' 将参加'+leagues[c.entry.tier].title+'，赛前留在店里，避开外出修行。','league','查报名');
  else if(meet)add('goal',meet.day===G.day?84:31,meet.m.title,'第 '+meet.day+' 天举行，选派 Lv.'+chefGradeLv(meet.m.lev)+' 以上厨师。参赛菜也得在厨师能力范围内。','event:'+meet.i,'看赛题');
  notes.sort((a,b)=>b.score-a.score);
  return {notes,count,seatsN,margin,bill}
 }
 function insightCount(){
  if(!G?.council?.team?.length||!G?.talent||!G?.press||!G?.buzz||G.pending||!floorPlan?.parts)return 0;
  return readShop().notes.filter(n=>n.score>=high).length
 }
 function insightPage(filter='now',id){
  if(!G.council?.team.length)return councilPage();
  const lead=councilLead(id);
  if(!Object.hasOwn(topics,filter))filter='now';
  const {notes,count,seatsN,margin,bill}=readShop();
  const urgent=notes.filter(n=>n.score>=high).length,seen=new Set();
  // Always surface emergencies before the selected consultant's priorities.
  const rank=n=>n.score+(n.score>=high?100:0)+(lead.portfolios.some(p=>p.topic===n.type)?26:0)+(n.type===lead.focus?16+lead.lv*.1:0)+(n.type===lead.topic?9:0);
  notes.sort((a,b)=>rank(b)-rank(a));
  const list=filter==='now'?notes.filter(n=>{
   if(seen.has(n.type)&&n.score<high)return false;
   seen.add(n.type);return true
  }).slice(0,3):notes.filter(n=>n.type===filter);
  let a=officeTabs('insight');
  if(G.council.team.length>1)a+='<div class="wrap">'+G.council.team.map(v=>btn('insight:'+filter+':'+v.i,councilLead(v.i).name,v.i===lead.index?'mint':'')).join('')+'</div>';
  a+='<div class="sk-greet">'+portrait(lead.id,57)+'<div><b>'+lead.name+' · '+lead.assignment+' Lv.'+lead.lv+'</b><p>'+
   lead.voice+(urgent?'眼下有 '+urgent+' 件事值得先处理。':'我会优先关注'+(lead.portfolios[0]?.name||topics[lead.focus])+'。')+'</p></div></div>';
  a+='<div class="row">'+info('分管 '+lead.portfolios.length+' 项决策',lead.portfolios.map(p=>p.name).join('、')||'尚未指派，当前按主职提供建议。')+btn('council:board','分配决策')+'</div>';
  a+='<div class="sk-band"><span>'+(towerCount()>1?(towerIndex()+1)+' 楼':'')+'占座 <b>'+count+' / '+seatsN+'</b></span><span>'+(margin<bill?'全店回本还差':'全店经营净利')+' <b>'+money(Math.abs(margin-bill))+'</b></span><span>名气 <b>'+fame()+'</b></span></div>';
  a+='<div class="sk-tabs">'+Object.entries(topics).map(([k,label])=>btn('insight:'+k+':'+lead.index,label,k===filter?'mint':'')).join('')+'</div>';
  a+='<div class="sk-list">'+list.map((n,i)=>'<div class="sk-note '+(n.score>=high?'sk-urgent':'')+'"><div class="sk-row"><span class="sk-code">'+(n.score>=high?'优先':topics[n.type])+'</span><b>'+esc(n.title)+'</b>'+btn(n.go,n.name,i===0?'mint':'')+'</div><p>'+esc(n.why)+'</p></div>').join('')+'</div>';
  if(!list.length)a+='<div class="sub">这方面暂时无需调整。营业一段时间后，再来看看最新情况。</div>';
  if(filter==='now'&&urgent>list.length){
   a+='<div class="wrap"><small>其他待办</small>'+[...new Set(notes.filter(n=>n.score>=high&&!list.includes(n)).map(n=>n.type))].map(k=>btn('insight:'+k+':'+lead.index,topics[k])).join('')+'</div>'
  }
  panel('insight','AI 经营顾问','badge,advisor',a)
 }
 function insightAction(code){
  const [root,op,i,x,y]=code.split(':');
  if(root!=='insight')return false;
  if(!G.council?.team.length){councilPage();return true}
  if(op==='lot'&&parcels[i])openPlanner('land',+i);
  else if(op==='recipe'&&fishOpen(i)&&bases[x]&&extras[y])cook({fish:+i,base:+x,extra:+y});
  else insightPage(op,+i);
  return true
 }
 Object.assign(globalThis,{insightPage,insightAction,insightCount})
})();
