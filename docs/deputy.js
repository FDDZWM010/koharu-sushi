'use strict';
// The local manager evaluates the same ledger, seats, recipes, costs and
// qualifications as the player. All purchases share a daily discretionary cap.
let officeRunning=false,offlineRun=null;
const budgets=[0,15000,35000,80000,180000,420000,800000,1500000,3000000,6000000,10000000],floats=[0,5000,15000,40000,100000,300000];
const officeRules=[
 ['floor','前厅招待','送茶、心愿单、招揽客人、接待预约'],
 ['menu','菜单研发','试制新品、建议定价、上下架与供应方式'],
 ['team','调度与带教','分区调班、选领班、带教、进修与处理修行申请'],
 ['hire','招聘','面谈试做、按需补人，招募高手接新菜'],
 ['gear','传送设备','雇用服务员、调整配送、升级回转带'],
 ['hall','设施与休闲区','增加座位、安放设施、经营候位区'],
 ['city','口碑宣传','回应留言、广告推广、邀请名人'],
 ['league','大赛与奖励','报名比赛、领取奖励'],
 ['build','购地扩建','按客流分批买地、扩建已有楼层，每天至多一次，保留原回路'],
 ['upstairs','自动加盖','营业繁忙时加盖一层，限每天一次，最多三层'],
 ['redraw','重排回路','增设分区或在扩建后重铺短回路，会更改手绘布局'],
 ['fire','自动解雇','仅精简多余待命员工，保留受保护人员'],
 ['next','连续营业','结算后自动开下一天，不停在账本'],
 ['away','离开后补算','回来时按实际离开时长模拟，最多 3 个营业日']
];
const officeDefaults=()=>({on:false,limit:1,floor:3,policy:1,spent:0,due:0,last:0,flags:Object.fromEntries(officeRules.map(([k])=>[k,!['redraw','fire','upstairs','build'].includes(k)])),done:{},log:[],teas:0});
// Resolve ownership afresh at the instant of every decision. The manager
// executes only the permissions granted by the owner. An advisor can change
// the tactic, never the owner's switches, budget or future assignments.
let acting23=null;
const deputyStatus23=()=>G.office.on?'小野值班中':'店长自管';
const managementStyle23=['节约','均衡','扩张'];
const policy23=()=>acting23?.policy??G.office.policy;
function deputyStrategy23(k,p){
 const tips={
  floor:['空席七成再揽客','空席过半就揽客','空席三成就揽客'],
  menu:['按需补缺菜','照顾心愿和时令','主动研发招牌菜'],
  team:['先调班，缺技能才进修','兼顾轮岗和带教','优先培养高阶主力'],
  hire:['仅补无人岗位','按空缺或技能缺口招人','遇到高手可提前签约'],
  gear:['积压明显再升级','按配送压力升级','提前升级回转带'],
  hall:['客满先加座','改善候位和座位','提早完善休闲区'],
  city:['客少时投网络广告','优先城市报纸','优先跨渠道推广'],
  league:['把握大才报名','选最有胜算的赛场','优先挑战高级赛事'],
  build:['繁忙且盈利充足再扩建','客流和利润达标再扩建','有预算就争取新地皮'],
  upstairs:['客流饱和后加盖','客多盈利时加盖','盈利时提前加盖'],
  redraw:['客满才重排','繁忙时重排','尽早增设分区'],
  fire:['保留三位后备','保留两位后备','保留一位后备']
 };
 return tips[k]?.[p]||''
}
function deputyVoice23(){
 const o=G.office,room=officeRoom(),wait=guests.filter(g=>g.state==='wait'&&!g.queued);
 if(!o.on)return '老板，今天您掌勺。需要帮忙时把班交给我，我只办您勾选的事。';
 if(!officeRules.some(([key])=>o.flags[key]&&!['next','away'].includes(key)))return '老板，您还没授权店里的事务，我先在旁边候着。';
 if(G.payable21||room<=0)return '账要先算清。今天先停采购，授权过、又不用花钱的事我照办。';
 if(wait.some(g=>g.wait>8))return o.flags.floor?'有客人等急了，我先去添茶。':'有客人等急了，前厅还得麻烦您去看一下。';
 if(o.flags.menu&&G.press.event?.step==='booked'&&!G.press.event.secret)return '来访时间记在手账里了。我会盯着预约客人想吃的那道菜。';
 return ['看好零钱盒，哪儿缺人先调班，能省一笔是一笔。','忙的时候我先补厨房的缺，空下来再琢磨怎么招揽客人。','我想把这条街的客人都请进来。留足开支，有余力就把设备跟上。'][o.policy]
}
function runDecision23(key,fn){
 const o=G.office;
 if(!o.on||!o.flags[key])return;
 const advisor=typeof councilDecision23==='function'?councilDecision23(key):null;
 const prior=acting23;
 acting23={key,advisor,policy:advisor?.policy??o.policy};
 try{return fn()}finally{acting23=prior}
}
function officeValid(g){
 const o=g.office;
 return !!o&&typeof o.on==='boolean'&&Object.hasOwn(budgets,o.limit)&&Object.hasOwn(floats,o.floor)&&[0,1,2].includes(o.policy)&&
 [o.spent,o.last,o.due,o.teas].every(v=>Number.isFinite(v)&&v>=0)&&o.flags&&officeRules.every(([k])=>typeof o.flags[k]==='boolean')&&
 o.done&&typeof o.done==='object'&&Array.isArray(o.log)&&o.log.length<=90&&o.log.every(l=>Number.isInteger(l.day)&&typeof l.text==='string'&&l.text.length<500&&Number.isFinite(l.cost)&&Number.isFinite(l.at)&&
  (l.key23===undefined||officeRules.some(([k])=>k===l.key23)&&[0,1,2].includes(l.policy23))&&
  (l.owner23===undefined||Number.isInteger(l.owner23)&&l.owner23>=0&&l.owner23<=4)&&
  [l.by23,l.why23].every(t=>t===undefined||typeof t==='string'&&t.length<100))
}
function officeNote(text,cost=0){
 const o=G.office;
 if(officeRunning&&floorNo)text=(floorNo+1)+" 楼 · "+text;
 const a=acting23,by=a?.advisor;
 const entry={text,cost,day:G.day,at:G.elapsed};
 if(a){
  entry.key23=a.key;entry.policy23=a.policy;
  if(by){entry.owner23=by.index;entry.by23=by.name;entry.why23=by.why}
 }
 o.log.unshift(entry);o.log.length=Math.min(o.log.length,90)
}
function officeRoom(){
 const o=G.office;
 return Math.max(0,Math.min(budgets[o.limit]-o.spent,cashHeadroom23()))
}
function cashHeadroom23(){
 return G.cash-(G.payable21||0)-rent()-floats[G.office.floor]
}
function officePurchase(price,note,fn,newFees=0){
 if(!Number.isFinite(price)||price<0||!Number.isFinite(newFees))return false;
 const o=G.office;
 if(price>officeRoom()||price+Math.max(0,newFees)>cashHeadroom23()){
  const id='budget23'+(acting23?.key||'');
  if(!o.done[id]){
   const reason=price>budgets[o.limit]-o.spent?'今日剩余预算不足':'需要留足固定开支与备用金';
   officeNote('暂缓 · '+note+'（需 '+money(price)+'，'+reason+'）');
   o.done[id]=true
  }
  return false
 }
 const before=G.cash;
 if(fn()===false)return false;
 let cost=before-G.cash;
 if(cost<0||cost!==price)throw Error('unexpected price for '+note);
 G.office.spent+=cost;officeNote(note,cost);return true
}
function officeMorning(){
 const o=G.office;o.spent=0;o.done={};o.due=0;o.teas=0;
}
function officeClosing(){
 const o=G.office;
 if(o.on)officeNote('收市 · 接待 '+G.stats.guests+' 人，寿司 '+G.stats.orders+' 盘，送茶 '+o.teas+' 次，经营净利 '+money(balance(G.stats))+'，托管支出 '+money(o.spent)+'，经验 +'+G.stats.shopXP+'，名气 '+signNum(fame()-G.press.opening))
}
function officeFloor(){
 const o=G.office,open=guests.filter(g=>!g.queued&&['wait','eat'].includes(g.state));
 const g=open.filter(g=>!g.tea).sort((a,b)=>Number(invitedGuest(b.id)&&!isUndercover(b.id))-Number(invitedGuest(a.id)&&!isUndercover(a.id))||b.wait-a.wait)[0];
 if(g){
  offerTea(g);o.teas++;
  if(!offlineRun)mote(g,'热茶');
  if(invitedGuest(g.id)&&!isUndercover(g.id)||o.teas===1)officeNote('给'+dinerName(g.id)+'送茶，增加等餐耐心')
 }
 for(const v of open){
  if(v.state!=='wait'||v.liked||ticketOf(v)||v.wait<1.2)continue;
  const k=G.recipes.findIndex(r=>isCustom(r)&&matches(r,v.id)&&kitchens(r).length&&r.price<=r.fair*(1.3+budget18(v.id)));
  if(k>=0&&!arriving22(v,G.recipes[k])&&placeTicket(v,k,true))break
 }
 if(!G.cooldown&&G.elapsed>6&&G.elapsed<DAY-25&&open.length<capacity()*[.30,.5,.7][policy23()]&&G.service.tickets.length<3){
  G.cooldown=has('drum')?28:36;G.rush=16;spawnIn=0;G.stats.invited++;if(!o.done.rush){officeNote('空座较多，摇铃招揽客人');o.done.rush=true}
 }
}
function officeMenu(){
 const o=G.office,e=G.press.event,rv=e&&!e.secret&&e.step!=='done'?cityGuests[e.k]:null;
 const waiting=guests.filter(g=>!g.queued&&g.state==='wait'&&!g.liked&&!ticketOf(g))
  .filter(g=>!G.recipes.some(r=>r.active&&matches(r,g.id)&&affordable22(r,g)&&kitchens(r).length))
  .sort((a,b)=>b.wait-a.wait)[0];
 const fish=rv?rv.fish:waiting?wishes(waiting.id).fish:trend(),rank=Math.max(...onDuty().map(i=>G.career.staff[i]));
 let changed=false;
 for(const r of active()){
  if(r.price>r.fair*1.13||r.price<r.fair*.88){r.price=r.fair;changed=true}
 }
 if(changed)officeNote('将偏离建议价的在售菜调回常规定价');
 const sell=r=>{
  if(!r.active&&active().length>=maxDishes()){
   const swap=active().filter(x=>x!==G.recipes[0]&&x!==r&&x.fish!==fish&&x!==G.recipes[G.buzz.ad?.dish]&&
    !annex.some((_,f)=>atLevel(f).service.tickets.some(t=>G.recipes[t.recipe]===x)))
    .sort((a,b)=>Number(!!kitchens(a).length)-Number(!!kitchens(b).length)||a.sales-b.sales)[0];
   if(!swap)return false;
   swap.active=false;
   if(!levelReadyEverywhere()){swap.active=true;return false}
  }
  r.active=true;r.mode=2;stock(r);return true
 };
 const requested=G.recipes.find(r=>Menu19.market(r)&&r.fish===fish&&dishRank(r)<=rank&&(rv||!waiting||matches(r,waiting.id)));
 if(requested&&(!requested.active||requested.mode===0)){
  if(sell(requested))officeNote('为'+(rv?'预约客人':waiting?'等餐客人':'今日人气')+'上架「'+requested.name+'」，开放单点')
 }
 if(!active().some(r=>kitchens(r).length&&isCommon(r)&&dishRank(r)===1)){
  if(sell(G.recipes[0]))officeNote('安排基础回转菜，学徒也能正常供餐')
 }
 if(o.done.recipe||G.recipes.filter(r=>r.extra<5).length>=150)return;
 const order=policy23()===0?rv||waiting?[fish]:[]:policy23()===1?[fish,trend()]:[fish,trend(),...fishNames.map((_,i)=>i)];
 for(const f of order){
  if(!fishOpen(f))continue;
  const recipe=makeRecipe(f,...pairings[f]);
  if(dishRank(recipe)>rank||G.recipes.some(r=>r.fish===f&&r.extra===recipe.extra&&r.base===recipe.base))continue;
  if(active().length>=maxDishes()&&f!==fish&&G.recipes.length>=12)continue;
  const price=recipeCost(recipe);
  o.done.recipe=officePurchase(price,'研发「'+recipe.name+'」'+(rv&&f===fish?'，准备接待预约':'，补充招牌菜单'),()=>{
   if(!spend(price))return false;
   recipe.active=false;recipe.mode=2;G.recipes.push(recipe);
   if(active().length<maxDishes()||f===fish)sell(recipe)
  });break
 }
}
function staffFit(i){return G.career.staff[i]*10+chefLevel(i)*.13+workRate(i)*3+beltHand(i)+chefSkills(i).reduce((a,b)=>a+b,0)/180}
function staffCapacity(){
 return annex.reduce((n,_,i)=>{
  const a=atLevel(i);
  return n+a.fp.parts.reduce((count,p)=>count+Math.min(2+estateGrade(a.estate.bounds),p.cooks.length),0)
 },0)
}
function officeUpstairs(){
 const o=G.office,d=G.history[0];
 if(!d||o.done.upstairs||towerCount()>=3||G.elapsed>40||balance(d)<=0)return;
 const seats=annex.reduce((n,_,i)=>n+atLevel(i).fp.places.length,0);
 if(d.orders<seats*[8,6,4][policy23()]&&d.missed<[6,4,2][policy23()])return;
 const q=towerQuote();
 if(!q.can||q.cost+Economy21.newLevel()>G.cash-(G.payable21||0)-rent()-floats[o.floor])return;
 o.done.upstairs=officePurchase(q.cost,'加盖 '+(towerCount()+1)+' 楼，派遣'+chefs[q.donor].name+'开业，昨售 '+d.orders+' 盘',towerBuild)
}
function officeRecruit(){
 const o=G.office,c=G.career,crew=c.staff.filter(Boolean),top=Math.max(...crew),slots=staffCapacity();
 const short=crew.length<slots&&(!G.history.length||G.stats.orders>10||G.history[0].orders>30)||allZones().some((z,i)=>!zoneCrew(i).length);
 for(const a of [...G.talent.list].sort((a,b)=>b.rank-a.rank)){
  const gap=active().some(r=>dishRank(r)>top&&dishRank(r)<=a.rank);
  if(o.done.hire||policy23()===0&&!allZones().some((z,i)=>sectionCapacity(i)>0&&!zoneCrew(i).length))break;
  if(!short&&!gap&&(policy23()!==2||a.rank<=top))continue;
  const i=a.i,price=talentAuto(i);
  if(price!=null&&officePurchase(price,'面试后签约 '+chefs[i].name+' Lv.'+craftOffer(i,a.rank)+' · '+(a.rank>top?'补足高级菜能力':'补充空缺工位'),()=>talentAuto(i,true),Economy21.wage(a.rank))){o.done.hire=true;break}
 }
}
function officeTeam(){
 const c=G.career,o=G.office,work=c.staff.map((_,i)=>i).filter(i=>c.staff[i]&&!campAway(i)&&!foreignChef(i)).sort((a,b)=>staffFit(b)-staffFit(a));
 const q=G.camp.letter;
 if(q&&q.show<=G.day&&!o.done.camp){
  const cost=campManagerFee();
  if(cost!==null)o.done.camp=officePurchase(cost,'批准'+chefs[q.chef].name+'留店实战，保留当班人手',()=>campManagerStart())
 }
 if(!G.service.tickets.length&&work.length){
  const groups=allZones().map(z=>z.crew.filter(i=>campAway(i)));
  const sequence=groups.map((_,i)=>i).sort((a,b)=>floorPlan.parts[b].places.length-floorPlan.parts[a].places.length);
  let pool=work.slice();
  for(let pass=0;pass<4&&pool.length;pass++)for(const i of sequence){
   if(groups[i].length<sectionCapacity(i)&&pool.length)groups[i].push(pool.shift())
  }
  const same=allZones().every((z,i)=>z.crew.join(',')===groups[i].join(','));
  if(!same&&!o.done['staff'+floorNo]){
   const before=allZones().map(z=>z.crew);
   allZones().forEach((z,i)=>z.crew=groups[i]);
   if(!saleReady())allZones().forEach((z,i)=>z.crew=before[i]);
   else{serviceRefresh();o.done['staff'+floorNo]=true;officeNote('分配厨师，让各区先有一名主力 · '+groups.map((ids,i)=>sectionName(i)+' '+(ids.map(id=>chefs[id].name).join('、')||'跨区配送')).join(' / '))}
  }
  const lead=onDuty().sort((a,b)=>staffFit(b)-staffFit(a))[0];
  if(!floorNo&&lead!=null&&lead!==c.chief){c.chief=lead;officeNote(chefs[lead].name+' 改任领班，兼顾等级和出餐速度')}
 }
 for(const i of work){
  if(workMood(i)==='摸鱼'&&G.talent.changed[i]!==G.day){
   G.talent.mode[i]=1;G.talent.changed[i]=G.day;officeNote(chefs[i].name+' 忙时走神，改为定时交盘')
  }
 }
 if(o.done.training||o.done.camp||G.elapsed<35)return;
 if(policy23()===0&&!active().some(r=>!kitchens(r).length))return;
 const pool=work.filter(j=>!campBusy(j)&&c.trained[j]!==G.day&&chefLevel(j)<100&&studyCost(j)<=officeRoom()&&cookArea(j)>=0);
 const i=policy23()===1?pool.at(-1):pool[0];
 if(i!=null)o.done.training=officePurchase(studyCost(i),'安排'+chefs[i].name+'进修，提升高级料理覆盖率',()=>trainer(i))
}
function officeDismiss(){
 const o=G.office,capacity=staffCapacity();
 if(o.done.fire||G.career.staff.filter(Boolean).length<=capacity+3-policy23())return;
 const i=G.career.staff.map((_,i)=>i).filter(i=>G.career.staff[i]&&cookArea(i)===-1&&!hrReason(i,true)).sort((a,b)=>staffFit(a)-staffFit(b))[0];
 if(i!=null&&hrRelease(i,true)){o.done.fire=true;officeNote('待命人数超额，解雇'+chefs[i].name+'。保留原资历，可再次面试')}
}
function officeGear(){
 const s=G.service,heavy=G.stats.manual>[9,5,3][policy23()]||s.tickets.filter(t=>t.kind==='walk').length>=[4,3,2][policy23()];
 if(s.policy!=='auto'){s.policy='auto';officeNote('恢复自动配送，跨区订单优先用已有快轨')}
 if(heavy&&s.servers===1&&officePurchase(9800,'人工外送繁忙，增聘第二位服务员',()=>{if(!spend(9800))return false;s.servers++},600))return;
 const i=allZones().map((z,i)=>i).filter(i=>allZones()[i].tier<3&&level()>=serviceTier[allZones()[i].tier+1])
 .sort((a,b)=>s.areas[b].cross-s.areas[a].cross||s.areas[b].seconds-s.areas[a].seconds)[0];
 if(i==null||G.office.done.rail)return;
 const z=allZones()[i],n=z.tier+1,areas=s.areas[i];
 if(!heavy&&areas.seconds<[90,40,0][policy23()]&&areas.cross<[4,2,0][policy23()])return;
 G.office.done.rail=officePurchase(tierCost[n],sectionName(i)+'升级'+tracks[n]+'，缩短单点等候',()=>{if(!spend(tierCost[n]))return false;z.tier=n;s.licenses[i]=n},z.route.length*40)
}
function officeHall(){
 const o=G.office;
 if(o.done.hall)return;
 if(canBuyStool()&&G.cash-(G.payable21||0)-rent()-floats[o.floor]>=seatCost()+seatFee19()&&guests.length>=capacity()-[0,2,3][policy23()]&&!G.service.tickets.length&&officePurchase(seatCost(),'经常满座，添置吧台席位',()=>{
  if(!spend(seatCost()))return false;G.seatCount++;G.builds++;reseat(false)
 })){o.done.hall=true;return}
 if(policy23()===0||policy23()===1&&guests.length<capacity()/2)return;
 const free=slots.map((v,i)=>i).filter(i=>!G.props[i]);
 if(!free.length)return;
 for(const k of ['lamp','bench','snack','library','catcafe','origami','play','nails','game','chess','arcade','drum']){
  const price=furnishCost(facilities[k][1]);
  if(has(k)||price>officeRoom())continue;
  const pair=loungePairs.find(v=>v.slice(0,2).includes(k)&&v.slice(0,2).some(t=>has(t)));
  if(pair){
   const a=slots[Object.keys(G.props).find(i=>pair.slice(0,2).includes(G.props[i]))];
   const d=i=>Math.hypot(slots[i].x-a.x,slots[i].z-a.z);free.sort((a,b)=>d(a)-d(b))
  }
  o.done.hall=officePurchase(price,'布置'+facilities[k][0]+'，改善候位体验',()=>free.some(id=>furnishPlace(Math.floor(slots[id].x),Math.floor(slots[id].z),k).ok));
  return
 }
}
function officeCity(){
 const x=G.buzz,o=G.office;
 const post=x.posts.find(p=>!p.expert&&!p.reply&&G.day<=p.day+1);
 if(post){buzzAction('buzz:reply:'+post.id+':1');if(!o.done.reply){o.done.reply=true;officeNote('回应街坊用餐评价，维护网络口碑')}}
 const p=G.press;
 if(p.invite<0&&!p.event){
  const k=celebrities.findIndex((_,i)=>visitorUnlocked(i)&&!p.signed[i]);
  if(k>=0){p.invite=k;officeNote('优先邀请'+celebrities[k].role+'到访')}
 }
 if(x.ad||o.done.ad||G.elapsed<25||G.elapsed>DAY-50||guests.filter(g=>g.state!=='out'&&!Register18.active(g)).length>=capacity()*[.40,.75,.90][policy23()])return;
 const r=active().filter(r=>kitchens(r).length).sort((a,b)=>b.taste-a.taste||b.sales-a.sales)[0];
 if(!r)return;
 const plan=policy23()===2&&level()>=15?2:policy23()>=1&&level()>=2?1:0;
 const cost=[2200,7800,18600][plan];
 o.done.ad=officePurchase(cost,'座位有余，投放'+['网络','市报','联合'][plan]+'广告 · '+r.name,()=>{
  x.pick=G.recipes.indexOf(r);buzzAction('buzz:buy:'+plan);return !!x.ad
 })
}
function officeLeague(){
 const c=G.career;
 const arr=tasks();let sum=0;
 arr.forEach((q,i)=>{if(q[2]>=q[3]&&!G.claimed.includes(i)){G.claimed.push(i);sum+=q[4]}});
 if(sum){G.cash+=sum;G.stats.bonus+=sum;officeNote('领取已达成的经营奖励 '+money(sum))}
 if(c.entry||G.office.done.league)return;
 let choice=null;
 for(let tier=4;tier>=0;tier--){
  if(meetLock(tier)||meetDate(tier)!==G.day)continue;
  const m=leagues[tier],withSkill=chefs.map((_,i)=>i).filter(i=>c.staff[i]>=m.lev&&!campAway(i));
  let best=null;
  for(const i of withSkill){
   const dishes=[];
   for(let k=0;k<m.courses.length;k++){
    const d=G.recipes.map((_,j)=>j).filter(j=>canPlate(tier,k,j)&&!dishes.includes(j)&&dishRank(G.recipes[j])<=c.staff[i]).sort((a,b)=>G.recipes[b].taste-G.recipes[a].taste||G.recipes[b].sales-G.recipes[a].sales);
    if(!d.length)break;dishes.push(d[0])
   }
   for(let focus=0;focus<3;focus++){
    const entry={tier,day:G.day,chef:i,dishes,focus,league22:true};
    if(eligible(entry)){
     const ev=evaluation(entry),points=ev.prelim!==null&&ev.prelim<88?ev.score-100:ev.score;
     if(!best||points>best.points)best={entry,points}
    }
   }
  }
  if(!best)continue;
  const odds=best.points-m.goal;
  if(policy23()===0&&odds<0)continue;
  if(!choice||odds>choice.odds)choice={entry:best.entry,odds};
  if(policy23()===2)break
 }
 if(choice){
  c.entry=choice.entry;G.office.done.league=true;
  officeNote('选派'+chefs[c.entry.chef].name+'参加'+leagues[c.entry.tier].title+'，预计 '+evaluation(c.entry).score+' 分')
 }
}
function officeExpand(){
 const o=G.office,s=G.history[0];
 if(o.done.extend||!s||G.service.tickets.length)return;
 // Yesterday's figures cover every story. Comparing them to only one
 // dining room would trigger construction even when the upper decks are idle.
 const seats=annex.reduce((n,_,i)=>n+atLevel(i).fp.places.length,0);
 const busy=s.orders>seats*7||s.missed>1||s.guests>=seats*3;
 if(policy23()!==2&&(!busy||balance(s)<rent()*(policy23()===0?2:1)))return;
 const opts=parcels.map((_,i)=>zoning(i)),available=officeRoom(),cash=G.cash-(G.payable21||0)-rent()-floats[o.floor];
 const q=opts.filter(z=>z.room&&z.cost<=available&&z.cost+extension21(z).daily<=cash)
  .sort((a,b)=>a.cost-b.cost).find(z=>!analyzeZones(z.next,allZones(),G.seatCount).error);
 if(q){
  o.done.extend=officePurchase(q.cost,'昨日接待 '+s.guests+' 人，'+q.p.label+'扩建 '+q.area+' 格，日租 +'+money(q.rental),()=>extendRoom(q))
 }else if(!floorNo&&!opts.some(z=>z.room)){
  const t=opts.filter(z=>z.ready&&z.price<=available).sort((a,b)=>a.price-b.price)[0];
  if(t)o.done.extend=officePurchase(t.price,'购地「'+t.p.name+'」 · '+t.landArea+' 格，日租不变',()=>registerDeed(t))
 }
 // The game may be showing a different floor. Fit only after onLevels
 // restores it, rather than framing a background story in the player's view.
 if(o.done.extend&&!offlineRun)queueMicrotask(()=>fit())
}
function officeRedraw(){
 const count=allZones().length,o=G.office,b=G.estate.bounds;
 if(o.done.redraw||G.service.tickets.length||G.elapsed>10||!G.history.length)return;
 const previous=G.history[0];
 if(previous.orders<capacity()*[8,5,0][policy23()]&&!previous.missed)return;
 const local=G.career.staff.filter((rank,i)=>rank&&!foreignChef(i)&&!campAway(i)).length;
 const split=count<4&&local>count&&areaOf(b)>=180+(count-1)*68,n=count+Number(split);
 if(!split&&capacity()>=seatAllowance(b,G.seatCount))return;
 const z=splitTemplates(b,n).map(route=>({route})),f=analyzeZones(b,z,G.seatCount);
 if(f.error||f.places.length<capacity()||!split&&f.places.length===capacity())return;
 const cost=furnishCost(Math.max(0,f.route.length-G.estate.railOwned)*(replayLayout19()?10000:280)),groups=plannedStaff(f);
 if(groups.some(a=>!a.some(i=>!campAway(i))))return;
 o.done.redraw=officePurchase(cost,(split?'启用 ':'重铺 ')+n+' 条独立回路，共 '+f.places.length+' 席',()=>{
  if(!spend(cost))return false;
  preservePosts(f,groups);
  G.estate.zones=z.map((v,i)=>({...v,phase:0,tier:G.service.licenses[i],crew:groups[i]}));
  G.estate.railOwned=Math.max(G.estate.railOwned,f.route.length);reseat()
 })
}
function officeTick(){
 const o=G.office;
 if(!o?.on||G.pending||G.elapsed>DAY-1)return;
 if(floorNo){
  const key='run'+floorNo;
  if(o.done[key]>G.elapsed)return;
  o.done[key]=G.elapsed+4;
  officeRunning=true;
  try{
   runDecision23('floor',officeFloor);
   runDecision23('build',officeExpand);
   runDecision23('redraw',officeRedraw);
   runDecision23('team',officeTeam);
   runDecision23('gear',officeGear);
   runDecision23('hall',officeHall)
  }catch(error){o.on=false;officeNote('托管暂停，请检查当班记录。');console.error(error)}
  finally{officeRunning=false}
  return
 }
 if(o.due>G.elapsed)return;
 const start=o.due===0;o.due=G.elapsed+4;
 officeRunning=true;
 try{
  runDecision23('floor',officeFloor);
  if(start||G.elapsed>=(o.done.cycle||0)){
   o.done.cycle=G.elapsed+13;
   runDecision23('league',officeLeague);
   runDecision23('upstairs',officeUpstairs);
   const expanding=(typeof councilDecision23==='function'?councilDecision23('build')?.policy:null)??o.policy;
   if(expanding===2)runDecision23('build',officeExpand);
   runDecision23('hire',officeRecruit);
   runDecision23('redraw',officeRedraw);
   runDecision23('team',officeTeam);
   runDecision23('menu',officeMenu);
   runDecision23('gear',officeGear);
   if(expanding!==2)runDecision23('build',officeExpand);
   runDecision23('hall',officeHall);
   runDecision23('city',officeCity);
   runDecision23('fire',officeDismiss)
  }
 }catch(error){
  o.on=false;officeNote('托管暂停，请检查当班记录。');console.error(error)
 }finally{officeRunning=false}
}
