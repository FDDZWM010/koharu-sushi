'use strict';
// Diner IDs 0–23 remain the neighbourhood book. 24–33 are visits, translated to
// sprite IDs 42–51 only for rendering. Unannounced visits borrow a local disguise.
const critics=[
 {name:'铃木 果穗',role:'探店博主',by:'一口横滨',channel:'net',fish:0,focus:'价格',note:'我会带着学生时代的预算，来吃一盘三文鱼。',line:'这顿饭值不值得专程来吃？'},
 {name:'木下 诚',role:'城市报食评人',by:'港城食帖',channel:'paper',fish:1,focus:'手艺',note:'想看师傅怎么切金枪鱼，也留意师傅擅长的手法。',line:'一片金枪鱼最能看出师傅的手。'},
 {name:'花咲 美绪',role:'美食杂志主编',by:'旬味周刊',channel:'paper',fish:3,focus:'创意',note:'请给我一份有你们自己风格的甜虾，尤其期待自创菜。',line:'临走时，我想知道哪一盘是这家店独有的。'},
 {name:'安德烈·谷',role:'国际餐饮专栏作家',by:'海港餐桌',channel:'net',fish:7,focus:'服务',note:'我习惯从帆立贝吃起，还会看看送茶和出餐的节奏。',line:'招呼客人的时机和海味一样值得记录。'}
];
const celebrities=[
 {name:'羽原 凪',role:'羽毛球冠军',by:'羽原的训练日记',channel:'net',fish:2,lv:4,need:100,marks:0,focus:'速度',note:'晚一点还有双打训练。想吃玉子烧，别让我赶不上车呀。',line:'比赛前常吃的玉子烧，今天换了个地方。',gift:'签名羽毛球'},
 {name:'牧野 大地',role:'职业棒球手',by:'港湾队周报',channel:'paper',fish:1,lv:10,need:190,marks:0,focus:'手艺',note:'赛季结束啦。想尝尝行家处理的金枪鱼。',line:'打完九局，我最惦记的就是一盘金枪鱼。',gift:'纪念棒球'},
 {name:'天野 亮',role:'篮球联赛得分王',by:'球场之外',channel:'net',fish:5,lv:19,need:310,marks:0,focus:'速度',note:'看完录像就来了，想快点吃到热乎的炙鳗。',line:'队友让我挑聚餐的去处，我先来试试。',gift:'签名球衣'},
 {name:'浅野 千景',role:'横滨市长',by:'港城纪事',channel:'paper',fish:3,lv:32,need:450,marks:1,focus:'服务',note:'想用甜虾招待外地朋友。上菜利落，配杯茶就很好。',line:'这趟沿街走访，从一盘甜虾开始。',gift:'港城纪念章'},
 {name:'山丘 和彦',role:'首相',by:'首都晚讯',channel:'paper',fish:7,lv:56,need:680,marks:2,focus:'手艺',note:'想试试本店的帆立贝，请安排擅长这道菜的厨师。',line:'午间的片刻闲暇，留给一盘海味。',gift:'手书扇面'},
 {name:'伊莲娜·维拉',role:'到访的外国总统',by:'世界餐桌',channel:'paper',fish:8,lv:85,need:850,marks:4,focus:'创意',note:'听说你们会把创意藏在一小口寿司里。我想尝一道自创的海胆料理。',line:'短暂的港口之行，留给我许多关于料理的故事。',gift:'国宴纪念瓷盘'}
];
const cityGuests=critics.concat(celebrities);
const chefFace=i=>i<6?24+i:30+i;
const fame=()=>G?.press?.fame??30;
const signNum=n=>(n>0?'+':'')+n;
const fameLabels=['街坊小店','小城新秀','港城名店','关东焦点','全国人气店','世界名店'];
const fameSteps=[0,100,230,420,660,900];
const prominence=()=>fameSteps.filter(n=>fame()>=n).length-1;
// Only the latest published review affects short-term foot traffic. Legacy
// clippings remain readable, without retroactively changing older shops.
function pressReach22(){
 const r=G.press.log[0];
 return r?.paid22==null||G.day>r.day+1?0:[0,-8,-4,0,5,10][r.score]
}
const shopTraffic=()=>.96+councilBonus('traffic')+Math.min(.42,fame()*.0008)+G.press.signed.filter(Boolean).length*.018+pressReach22()/100;
function fameAdd(amount,reason){
 const a=G.press,prev=a.fame;
 // Every additional point takes more public recognition. Carry fractional
 // publicity forward, so even a small local review still matters.
 const weight=1+(prev/170)**2;
 const carry=(a.carry||0)+amount/(amount<0?Math.max(1,weight*.7):weight);
 const award=Math.trunc(carry);
 a.fame=clamp(prev+award,0,1000);
 a.carry=(a.fame===1000&&carry>0||a.fame===0&&carry<0)?0:carry-award;
 const d=a.fame-prev;
 if(d){a.changes.unshift({day:G.day,why:String(reason).slice(0,90),d});a.changes.length=Math.min(a.changes.length,32)}
 return d
}
function hireTalent(i,rank,price,zone=undefined){
 const c=G.career;
 if(!chefs[i]||c.staff[i]||rank<1||rank>5||!Number.isInteger(rank)||!Number.isFinite(price)||price<0||!spend(price))return false;
 c.staff[i]=rank;craftHire(i);hrHired(i,price,officeRunning);
 const area=zone===-1?undefined:zone??allZones().map((_,j)=>j).filter(j=>allZones()[j].crew.length<sectionCapacity(j)).sort((a,b)=>zoneCrew(a).length-zoneCrew(b).length||ability(a)-ability(b))[0];
 if(area!==undefined)allZones()[area].crew.push(i);
 serviceRefresh();campCheck();sound('up');
 toast(chefs[i].name+(area!==undefined?' 已到'+sectionName(area)+'报到':' 已入职，去调度安排分区'));return true
}
function startCity(){
 const c=G.career;
 for(const list of [c.staff,c.practice,c.trained,G.camp.wait])while(list.length<chefs.length)list.push(0);
 while(G.camp.bonus.length<chefs.length)G.camp.bonus.push([0,0,0]);
 const start=Math.min(600,30+Math.floor(G.rep*.2));
 G.press={fame:start,opening:start,changes:[],signed:Array(6).fill(0),seen:Array(10).fill(0),log:[],nextVIP:G.day+1,
  nextCrit:G.day+(G.pending||G.elapsed>DAY-62?1:0),sequence:0,invite:-1,event:null,unread:false,spotlight:-1};
 G.hr=hrStart(G);G.office=officeDefaults();G.council=councilStart(G);G.buzz=buzzStart(G);G.talent=talentStart(G);G.version=8;
 if(G.gentle&&G.day===1)G.press.nextCrit=3;
 scheduleVisit(G.day+(G.pending?1:0))
}
function visitorUnlocked(i){
 const v=celebrities[i];
 return !!v&&(level()>=v.lv||G.press.signed[i])&&fame()>=v.need&&G.press.signed.filter(Boolean).length>=v.marks
}
function visitClock(at){
 const m=Math.floor(at*600/DAY)+660;
 return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')
}
function firstSlots22(){
 const p=G.press;
 if(G.pending||p.event||p.sequence!==0||p.nextCrit<=G.day||inLesson())return [];
 return [36,117].filter(due=>due>=G.elapsed+12)
}
function pressHint22(){
 const p=G.press,e=p.event;
 if(e&&!e.secret&&e.step!=='done'){
  if(e.step==='inside')return '在店 · 去招待';
  if(e.step==='door')return '门口候位';
  return visitClock(e.due)+' 预约'
 }
 if(p.unread&&p.log.length)return '新食评 '+p.log[0].score+' 星';
 if(firstSlots22().length)return '可邀探店博主';
 if(p.invite>=0)return '邀请已送达';
 return '名气 '+fame()
}
// Hold one seat for the last in-game hour. The same filter is used by the
// street entrance and the regular seating queue. No signals for blind visits.
function pressSeats(open){
 const e=G?.press?.event;
 if(!e||floorNo||!e.reserve22||e.secret||e.step!=='booked'||e.day!==G.day||G.elapsed<e.due-DAY/10)return open;
 const seat=open.find(i=>!allZones()[e.zone]||seats[i][4]===e.zone);
 return seat===undefined?open:open.filter(i=>i!==seat)
}
function scheduleVisit(day){
 const p=G.press;
 let k=-1,secret=false;
 if(day>=p.nextCrit){
  const n=p.sequence++,limit=level()>=26?4:level()>=6?3:2;
  k=n===0?0:n===1?1:(n+Math.floor(n/4))%limit;
  if(limit>=3&&n>=2){
   const debut=critics.findIndex((_,j)=>j<limit&&!p.seen[j]);
   if(debut>=0)k=debut
  }
  secret=n===1||n>1&&(n%5===4||Math.random()<.32);
  p.nextCrit=day+(n===0?2:3+Math.floor(Math.random()*2))
 }else if(day>=p.nextVIP){
  let options=celebrities.map((_,i)=>i).filter(i=>visitorUnlocked(i));
  if(options.length){
   let i=options.includes(p.invite)?p.invite:options.sort((a,b)=>+!!p.signed[a]-+!!p.signed[b]||p.seen[a+4]-p.seen[b+4]||a-b)[0];
   if(i===p.invite)p.invite=-1;
   k=4+i;p.nextVIP=day+3
  }
 }
 if(k<0){p.event=null;return}
 const late=day===G.day?G.elapsed:0;
 const due=Math.min(DAY-49,Math.max(Math.ceil((late+12)/3)*3,p.sequence===1&&k===0?36:secret?24+Math.floor(Math.random()*75):rand([27,54,72,99,117])));
 p.event={day,k,secret,due,zone:-1,step:'booked',uid:0,mask:-1,lag:0}
}
function pressDay(){
 const p=G.press;p.opening=p.fame;
 if(p.event?.day!==G.day)scheduleVisit(G.day)
}
function pressClose(){
 const p=G.press,e=p.event;
 if(e&&e.day===G.day&&e.step!=='done')reviewVisit(null);
 scheduleVisit(G.day+1)
}
// A critic who has tried their requested dish orders a second course from
// the actual menu. This uses the same kitchen queue, prices and transit time.
function sampleSecond22(e){
 const g=guests.find(v=>v.uid===e.uid);
 if(!g||g.queued||g.state!=='wait'||!g.liked||g.count!==1||g.wait<.75||g.tried||ticketOf(g)||G.elapsed>=DAY-6)return;
 const focus=cityGuests[e.k].focus,zone=guestZone(g);
 const options=G.recipes.filter(r=>isCustom(r)&&affordable22(r,g)&&kitchens(r).length);
 function rank(r){
  const same=G.recipes[g.lastDish]===r?0:1;
  if(focus==='价格')return same+2*(1-r.price/r.fair)+r.taste/100;
  if(focus==='创意')return same+(G.recipes.indexOf(r)>=3&&r.extra<5?4:0)+r.taste/100;
  if(focus==='手艺')return same+dishRank(r)+r.taste/100;
  return same+(canMake(r,zone)?1:0)-dishRank(r)/10
 }
 if(options.length)placeTicket(g,G.recipes.indexOf(options.sort((a,b)=>rank(b)-rank(a))[0]))
}
function visitTick(){
 const e=G.press.event;
 if(!e||e.day!==G.day||e.step==='done')return;
 if(e.step==='inside')return sampleSecond22(e);
 if(e.step==='booked'&&G.elapsed>=e.due){
  e.step='door';spawnIn=0;
  if(!e.secret)dispatch('up',cityGuests[e.k].name+' 到店了，点击来访提示招待')
 }
 if(e.step==='door'){
  const open=streetFree();
  if(open.length&&seatVisitor(open))return;
  if(G.elapsed-e.due>=25)reviewVisit(null)
 }
}
function hiddenSeat(id){
 if(floorNo!==0)return false;
 const e=G.press?.event;
 return e?.secret&&e.step==='inside'&&e.mask===id
}
function isUndercover(id){
 const e=G.press?.event;
 return e?.secret&&id===24+e.k&&e.step==='inside'
}
const visitWish=id=>({fish:cityGuests[id-24].fish,base:-1,extra:-1});
const dinerFace=id=>traveller(id)?60+id-34:id<24?id:isUndercover(id)?G.press.event.mask:42+id-24;
function dinerName(id,serial){
 if(id<24)return neighbours[id];
 if(traveller(id))return journeys[id-34].slice(0,2).join(' · ');
 const e=G.press.event;
 if(isUndercover(id)&&(!serial||!G.service.recent.some(t=>t.id===serial&&t.day!==G.day)))return neighbours[e.mask];
 return cityGuests[id-24].name
}
function seatVisitor(open){
 const e=G.press.event;
 if(floorNo!==0||e?.step!=='door')return false;
 const preferred=open.filter(si=>seats[si][4]===e.zone);
 if(e.zone>=0&&allZones()[e.zone]&&!preferred.length&&G.elapsed-e.due<6)return false;
 const si=rand(preferred.length?preferred:open);
 if(e.secret){
  const pool=vacantDiners(neighbours.map((_,i)=>i).filter(i=>!needSeat(i)&&!guests.some(g=>g.id===i)&&!loungeIds().includes(i)));
  e.mask=rand(pool.length?pool:[1,6,10,16])
 }
 const g=addGuest(e.k+24,si);
 e.uid=g.uid;e.step='inside';e.lag=Math.max(0,G.elapsed-e.due);
 g.full=2;g.tasting=[];g.tried=false;
 return true
}
function visitorBite(g,r,chef,price=r.price){
 if(chef==null)chef=zoneCrew(guestZone(g)).filter(i=>G.career.staff[i]>=dishRank(r)).sort((a,b)=>G.career.staff[b]-G.career.staff[a])[0];
 const technique=chef==null?50:chefSkills(chef)[0]+(chefs[chef].special===r.base?6:0);
 g.tasting.push({dish:G.recipes.indexOf(r),cost:price,taste:r.taste,ratio:price/r.fair,technique,wait:g.wait,name22:r.name.slice(0,80)})
}
// The review is frozen when the diner leaves. Editing the recipe or price later
// must not rewrite yesterday's news or its scoring breakdown.
function reviewVisit(g){
 const p=G.press,e=p.event;
 if(!e||e.step==='done'||g&&e.uid!==g.uid)return;
 e.step='done';p.seen[e.k]++;
 const v=cityGuests[e.k],vip=e.k>=4,items=g?.tasting||[],n=items.length;
 const taken=items.find(o=>matches(G.recipes[o.dish],e.k+24)),best=taken||items[0],dish=best&&G.recipes[best.dish];
 const lag=Math.round(g?e.lag:25),wait=Math.round(g?.longest||0),delay=wait+lag;
 const avg=k=>n?items.reduce((s,i)=>s+i[k],0)/n:0;
 const value=avg('ratio'),tech=avg('technique'),tea=!!g?.tea;
 const fit={'价格':value<=1?15:value<=1.1?8:1,'创意':items.some(i=>i.dish>=3&&G.recipes[i.dish].extra<5)?15:3,'手艺':clamp(Math.round((tech-43)/3),0,15),'服务':tea&&delay<=12?15:tea?10:delay<=8?6:1,'速度':clamp(24-delay*2,0,15)}[v.focus];
 const points=n?[clamp(Math.round((avg('taste')-45)*.5),0,25),taken?20:0,clamp(25-delay,0,20),clamp(Math.round(15-(value-1)*60),0,15),tea?5:0,fit]:[0,0,0,0,0,0];
 const total=Math.max(0,points.reduce((a,b)=>a+b,0)-(n===1?10:0));
 const score=total>=87?5:total>=72?4:total>=58?3:total>=40?2:1;
 const first=vip&&score>=4&&!p.signed[e.k-4];
 if(first)p.signed[e.k-4]=G.day;
 const amount=Math.round([0,-28,-14,-3,20,36][score]*(vip?1+(e.k-4)*.14:1+e.k*.16))+(first?10:0);
 const delta=fameAdd(amount,v.name+' · '+score+' 星'+(first?' · 首次签名':''));
 const label=(vip?v.role:e.secret?'暗访':'预约食评'),w=fishNames[v.fish],food=best?.name22??dish?.name??'';
 const focus={'价格':'定价对学生也友好','创意':'吃到了别处少见的自创搭配','手艺':'切面和口感都很利落','服务':'热茶和寿司都来得及时','速度':'赶时间也能从容吃完'}[v.focus];
 const weak={'价格':'下次来，希望价格更亲民些','创意':'我还想尝一道店家自己的作品','手艺':'这次的刀工还有进步空间','服务':'要是能早些端来一杯茶就好了','速度':'这次上菜的速度让我有点着急'}[v.focus];
 const body=!n?(g?'在吧台坐了好一会儿，始终没吃上一盘。希望下回能顺利点到'+w+'。':'等了很久也没能入座。客流高峰得再想想座位怎么安排。'):
  v.line+' '+(taken?'点到了「'+food+'」':'没等到想吃的'+w+'，尝了「'+food+'」')+'，这次吃了 '+n+' 盘，最长等了 '+wait+' 秒。'+(wait>15?'等餐有些久了。':fit>=10?focus+'。':weak+'。')+(tea&&v.focus!=='服务'?' 那杯热茶我记住了。':'');
 const advice=!g||lag>12?'候位太久，给预约客留座或增加一楼客席。':!n?'检查菜单价格和在岗厨师能否接单。':!taken?'把'+w+'设为可单点，安排达到菜品等级的厨师。':wait>12?'缩短回转路线，或为单点增加运力。':value>1.08?'把价格调近菜单的建议价。':fit<10?{'价格':'考虑更亲民的定价。','创意':'试着研发一道自创招牌菜。','手艺':'安排刀工更好的师傅。','服务':'用餐前点客人，送上热茶。','速度':'派速度更快的师傅接单。'}[v.focus]:!tea?'送一杯热茶，还能再拿 5 分。':'招待得很周到，继续保持！';
 const title=vip?v.role+(score>=4?'为「'+G.shopName+'」点赞':'造访「'+G.shopName+'」'):(score>=4?['街角的惊喜','值得绕路的一盘','午餐新发现'][G.day%3]:score===3?'这顿饭还差一点':'遗憾的午餐')+' · '+G.shopName;
 const report={day:G.day,k:e.k,secret:e.secret,score,wait,points,n,delta,title,body,advice,first,food,tea,total,zone:g?(g.zone18??guestZone(g)):-1,
  paid22:g?.tip||0,lag22:lag};
 p.log.unshift(report);p.log.length=Math.min(p.log.length,30);p.unread=true;
 buzzPublish({day:G.day,channel:v.channel,title,body,name:v.name,face:42+e.k,score,delta,vip});
 dispatch('up',label+' · '+v.name+' 给出 '+score+' 星，名气 '+signNum(delta)+(first?' · 收到签名！':''))
}
function pressValid(g,s){
 const p=g.press;
 const int=(n,hi=1e9,lo=0)=>Number.isInteger(n)&&n>=lo&&n<=hi;
 const str=x=>typeof x==='string'&&x.length<=600;
 const arr=(a,n,f)=>Array.isArray(a)&&a.length===n&&a.every(x=>f(x));
 if(!p||(p.carry!=null&&(!Number.isFinite(p.carry)||Math.abs(p.carry)>1))||!int(p.fame,1000)||!int(p.opening,1000)||!int(p.invite,5,-1)||!int(p.nextVIP)||!int(p.nextCrit)||!int(p.sequence)||!arr(p.signed,6,v=>int(v,g.day))||!arr(p.seen,10,v=>int(v))||typeof p.unread!=='boolean')return false;
 const e=p.event;
 if(e?.reserve22!=null&&typeof e.reserve22!=='boolean')return false;
 if(e!==null&&(!e||!int(e.k,9)||!int(e.day,g.day+1,g.day)||!int(e.zone,3,-1)||typeof e.secret!=='boolean'||!int(e.mask,23,-1)||!int(e.uid)||!Number.isFinite(e.lag)||!int(e.due,DAY)||!['booked','door','inside','done'].includes(e.step)))return false;
 if(e?.step==='inside'&&(!(s.tower?.other?.[0]||s).guests.some(v=>v.id===e.k+24&&v.uid===e.uid&&v.state!=='out')||e.secret&&e.mask===-1))return false;
 if(!s.guests.every(v=>(v.longest==null||Number.isFinite(v.longest))&&(v.lastDish==null||int(v.lastDish,g.recipes.length-1))&&(!invitedGuest(v.id)||(Array.isArray(v.tasting)&&v.tasting.length<=3&&v.tasting.every(t=>int(t.dish,g.recipes.length-1)&&(t.name22===undefined||str(t.name22))&&[t.cost,t.taste,t.ratio,t.technique,t.wait].every(Number.isFinite))))))return false;
 if(!Array.isArray(p.changes)||p.changes.length>32||!p.changes.every(c=>int(c.day)&&str(c.why)&&int(c.d,1000,-1000)))return false;
 return Array.isArray(p.log)&&p.log.length<=30&&p.log.every(r=>int(r.day)&&int(r.k,9)&&int(r.score,5,1)&&int(r.total,100)&&int(r.zone,3,-1)&&int(r.delta,1000,-1000)&&int(r.wait)&&int(r.n,3)&&arr(r.points,6,t=>int(t,25))&&[r.food,r.title,r.body,r.advice].every(str)&&
  (r.paid22===undefined||Number.isFinite(r.paid22)&&r.paid22>=0&&int(r.lag22,DAY)))
}
