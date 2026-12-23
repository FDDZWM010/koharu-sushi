'use strict';
// Every applicant keeps an identity across shifts. The rank and trial quote are
// locked on arrival, so construction or a critical review cannot change an offer.
;(()=>{
 chefs.push(
  {name:'悠太',title:'码头食堂帮厨',rank:1,rep:0,cost:4500,skills:[45,44,58],special:0},
  {name:'小满',title:'便当铺学徒',rank:1,rep:0,cost:5300,skills:[54,59,49],special:2},
  {name:'直人',title:'料理学校讲师',rank:3,rep:195,cost:52000,skills:[74,72,81],special:1},
  {name:'澄子',title:'怀石料理板长',rank:3,rep:195,cost:63000,skills:[76,81,79],special:2},
  {name:'伊吹',title:'创作寿司鬼才',rank:4,rep:675,cost:146000,skills:[89,92,81],special:0},
  {name:'千鹤',title:'京都老铺名匠',rank:5,rep:1550,cost:335000,skills:[92,95,93],special:1}
 );
 // Each shift plan specifies ticket speed, contribution to the belt, tuition,
 // and three extra competition skills. Only the nominated chef changes routine.
 const profiles=[
  ['踏实好学','忙完还会记下每条鱼的切法。','照着做，再写一遍，第二天手就稳了。','我想先把最普通的那一贯做得每天都一样。',0,
   ['逐盘练手','进修省钱，单点稍慢。',95,100,80,2,0,2],['午市专班','加快单点，少了练习时间。',115,95,105,1,0,0]],
  ['热心搭档','看见同事压单就会接过去。','两个人报号，我在后面补海苔，这样最快。','我总喜欢研究怎么端给下一位客人。',1,
   ['同台接应','有同区同事时，单点再快 15%。',98,110,100,0,3,0],['独守吧台','回转贡献提高，不再享受搭班加速。',104,130,110,0,1,0]],
  ['灵感派','在卷寿司切面里藏了只小兔子。','忙起来我也想给孩子们卷一朵小花。','切开才知道里面是什么图案，这就是乐趣呀。',1,
   ['花卷设计','创意强，装盘仔细。',90,94,85,0,7,0],['统一花纹','固定样式，装盘更快。',116,113,105,0,2,0]],
  ['严谨慢热','上班第一件事是校准切片厚度。','磨好刀还得试几片，开门时得给我一点时间。','一刀下去，十片得叠成整齐的一叠。',0,
   ['开店磨刀','开店前 35 秒，单点速度减 30%。',120,106,95,5,0,2],['提前备料','稳定出餐，少了刀工打磨。',110,120,105,2,0,1]],
  ['临场型','越忙越敢试新东西。','票据多起来，人就清醒了。','我尝一口就能想到三种新搭配。',1,
   ['即兴创作','个人积压两单时，单点加速 30%。',96,100,93,0,5,0],['预排菜序','放弃冲刺，专心照看回转带。',102,132,100,0,2,2]],
  ['老派匠人','连饭粒朝向都有讲究。','我宁愿客人多等一小会儿。','手打湿、板擦净，习惯比刀快更要紧。',2,
   ['一贯一拭','守住卫生，单点慢一些。',92,98,90,2,0,4],['批次出餐','回转和单点一起提速，减少精修。',113,122,105,1,0,1]],
  ['勤奋晚成','总是第一个到，最后一个走。','刀工我学得慢，别人练十遍，我就练二十遍。','师父教过我，再赶也要先收拾好砧板。',2,
   ['抢先备料','肯跑肯干，领会慢，进修费高。',122,135,135,0,0,2],['加练基本功','放慢速度练刀，进修支出降回常规水平。',95,107,100,4,0,0]],
  ['急性子','手比嘴快，忙起来容易后劲不足。','先发的那一批我一定能抢到头名。','能一气呵成地卷好，比什么都痛快。',0,
   ['开场冲刺','前半天单点加快 25%，后半天减慢 15%。',103,115,100,3,0,0],['轮流备菜','速度平稳，多一道收尾检查。',105,108,95,0,0,4]],
  ['耐心师傅','最爱给新人画分解图。','旁边站个学徒，我才觉得一天没白忙。','教人做菜，先教怎么检查双手和案板。',2,
   ['言传身教','同区有资历较浅的同事时，他们的单点加快 12%。',92,98,85,1,0,5],['独立示范','不带徒，集中火力做单点。',119,113,100,3,0,1]],
  ['精雕细琢','每卷都要收成同样大小的花蕾。','乱了节奏就容易把卷心挤歪。','我会看看客人的衣服颜色，再决定用哪只盘。',1,
   ['四季摆盘','创意与卫生兼顾，回转贡献偏低。',95,80,92,1,5,3],['定式盛盘','摆盘从简，擅长长回路。',99,139,105,2,1,1]],
  ['天才爱偷懒','刀起刀落很漂亮，转头就躲去喝茶。','每忙一阵，我得歇会儿看窗外的船。','让我闭着眼切金枪鱼？我还真试过。',0,
   ['自由发挥','每 45 秒偷懒 10 秒，期间单点和回转贡献降到 20%。',127,116,75,6,4,0],['定时交盘','按铃交盘就不再摸鱼，少了自由发挥。',108,110,94,2,1,0]],
  ['沉着压阵','忙时先整队，收尾时再独当一面。','最后一班船到了，才是真正的考验。','先查每一盒海苔，潮了一点都得换。',2,
   ['晚市压阵','最后 60 秒，单点再快 24%。',104,110,93,0,2,5],['午间分流','不等晚市，全天提高回转贡献。',100,141,101,0,3,2]]
 ];
 const gates=[[1,0,176],[3,55,176],[11,160,198],[27,370,220],[52,640,264]];
 const wages=[0,4900,15500,58000,158000,350000],tests=['薄切试刀','创意盛盘','清台验收'];
 const lvOf=g=>xpLevel(g.rep);
 const floorOf=g=>g.estate?.bounds?(g===G?annex.reduce((a,x,i)=>a+areaOf(atLevel(i).estate.bounds),0):areaOf(g.estate.bounds)):176;
 const fameOf=g=>g.press?.fame??30;
 const grade=g=>Math.max(1,gates.filter(([l,p,b])=>lvOf(g)>=l&&fameOf(g)>=p&&floorOf(g)>=b).length);
 const type=i=>G.talent?.types[i]??0;
 const personality=i=>profiles[type(i)];
 const profile=(i,mode=G.talent?.mode[i]||0)=>personality(i)[5+mode];
 const candidate=i=>G.talent.list.find(a=>a.i===i);
 const name=i=>chefs[i].name;
 const price=a=>{
  const grade=chefs[a.i].rank,scale=(chefs[a.i].cost||wages[grade])/wages[grade];
  return gold21(Math.round(scale*[0,160,360,850,1900,4100][a.rank]))
 };
 const reduction=a=>a.test<0?0:personality(a.i)[4]===a.test?10:3;
 const quote=a=>Math.round(price(a)*(100-reduction(a))/1000)*10;
 function talentQuote(i){const a=candidate(i);return a&&a.test>=0?quote(a):null}
 const scores=a=>chefs[a.i].skills.map((v,k)=>Math.min(99,v+7*(a.rank-chefs[a.i].rank)+traitSkills(a.i)[k]+2*(a.rank>G.hr.former[a.i]?0:G.career.practice[a.i]||0)+campBonus(a.i,k)));
 const pct=n=>(n>100?'+':'')+(n-100)+'%';
 const plans=i=>G.talent?.mode[i]||0;
 // Rotate the top slot among specialists; an uncontracted junior can return
 // with a better qualification later in the campaign. A held quote never changes.
 function deal(g,prior,advance=false){
  const tier=grade(g),many=floorOf(g)>=220?3:2;
  const list=advance?[...prior.list]:(prior?.list.filter(a=>a.until>=g.day)||[]);
  const former=i=>g.hr?.former?.[i]||0;
  const pool=chefs.map((_,i)=>i).filter(i=>!g.career.staff[i]&&(former(i)>0||chefs[i].rank<=tier)&&!(prior?.returnAt[i]>g.day)&&!list.some(a=>a.i===i));
  const add=(i,rank)=>{if(i==null)return;rank=Math.min(5,Math.max(rank,former(i),chefs[i].rank));pool.splice(pool.indexOf(i),1);list.push({i,rank,ask:-1,test:-1,until:g.day,held:false})};
  const prev=prior?.list.map(a=>a.i)||[];
  function draw(ids){
   const other=ids.filter(i=>!prev.includes(i)),bag=other.length?other:ids;
   return bag[(g.day-1)%bag.length]
  }
  // Returning employees keep their last qualification and their learned habits.
  if(!advance)for(const i of [...pool])if(prior?.returnAt[i]===g.day)add(i,former(i));
  if(pool.length&&!list.some(a=>a.rank===tier)){
   const best=Math.max(...pool.map(i=>chefs[i].rank));
   add(draw(pool.filter(i=>chefs[i].rank===best)),tier)
  }
  while(pool.length&&list.length<many){
   const i=draw(pool);add(i,Math.max(chefs[i].rank,tier-2))
  }
  const fresh=list.find(a=>!a.held&&(!advance||!prev.includes(a.i)));
  return {tier,many,list,arrived:g.elapsed,caller:fresh?.i??-1,seen:!fresh}
 }
 // Assign the full range of temperaments once per save. A colleague's identity
 // is stable even on days they aren't on the roster or the applicant board.
 function talentStart(g){
  const types=chefs.map((_,i)=>i);
  for(let j=types.length-1;j>0;j--){
   const i=Math.floor(Math.random()*(j+1));[types[j],types[i]]=[types[i],types[j]]
  }
  const memory=chefs.map(()=>({exp:[0,0,0],recent:[0,0,0],habit:-1,focus:-1,days:0,total:0,fatigue:0,notes:[],...emptyShift(),...newEnergy()}));
  return {...deal(g),mode:chefs.map(()=>0),changed:chefs.map(()=>0),types,memory,returnAt:chefs.map(()=>0),settled:0}
 }
 function talentDismiss(i){
  const t=G.talent;
  t.list=t.list.filter(a=>a.i!==i);if(t.caller===i)t.caller=-1;
  t.returnAt[i]=G.day+2;t.changed[i]=0;t.mode[i]=0;t.memory[i].focus=-1
 }
 function talentDay(){
  const t=G.talent;
  Object.assign(t,deal(G,t));
  for(const m of t.memory)Object.assign(m,emptyShift(),newEnergy())
 }
 function talentValid(g){
  const t=g.talent,nat=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
  const arr=(a,max)=>Array.isArray(a)&&a.length===chefs.length&&a.every(v=>nat(v,max));
  if(!t||!arr(t.mode,1)||!arr(t.changed,g.day)||!nat(t.tier,5)||t.tier===0||![2,3].includes(t.many)||typeof t.seen!=='boolean')return false;
  if(!Number.isFinite(t.arrived)||t.arrived<0||t.arrived>DAY||!Array.isArray(t.list)||t.list.length>chefs.length)return false;
  if(!arr(t.types,chefs.length-1)||new Set(t.types).size!==chefs.length||!arr(t.returnAt,g.day+2)||!nat(t.settled,g.day))return false;
  if(!Array.isArray(t.memory)||t.memory.length!==chefs.length||!t.memory.every(m=>m
    &&['days','total',...Object.keys(emptyShift())].every(k=>nat(m[k],Number.MAX_SAFE_INTEGER))
    &&(m.energy18===undefined||Number.isFinite(m.energy18)&&m.energy18>=0&&m.energy18<=20)
    &&(m.rest18===undefined||Number.isFinite(m.rest18)&&m.rest18>=0&&m.rest18<=12)
    &&(m.rested18===undefined||typeof m.rested18==='boolean')&&(!(m.rest18>0)||m.rested18===true)
    &&nat(m.fatigue,3)&&[-1,0,1,2].includes(m.habit)&&[-1,0,1,2].includes(m.focus)
    &&[m.exp,m.recent].every(a=>Array.isArray(a)&&a.length===3&&a.every(n=>nat(n,99)))
    &&(m.practice22===undefined||Array.isArray(m.practice22)&&m.practice22.length===3&&m.practice22.every(v=>nat(v,28))&&m.practice22.reduce((sum,n)=>sum+n,0)<=m.days)
    &&Array.isArray(m.notes)&&m.notes.length<=3&&m.notes.every(n=>typeof n==='string'&&n.length<160)))return false;
  const ids=new Set();
  for(const a of t.list){
   if(!a||!nat(a.i,chefs.length-1)||g.career.staff[a.i]||ids.has(a.i)||!nat(a.rank,5)||a.rank<chefs[a.i].rank)return false;
   if(![-1,0,1].includes(a.ask)||![-1,0,1,2].includes(a.test)||a.test>=0&&a.ask===-1||typeof a.held!=='boolean')return false;
   if(a.until!==g.day&&a.until!==g.day+1)return false;ids.add(a.i)
  }
  return t.caller===-1||ids.has(t.caller)
 }
 function talentBadge(){return !!(G?.talent&&!G.talent.seen&&G.talent.list.length)}
 // The roster belongs to the whole restaurant. serviceTick calls us once on
 // the ground floor, so charge each pair of hands once, even on upper floors.
 // Multi-day fatigue is separate from this shift's replenishable stamina.
 const newEnergy=()=>({energy18:20,rest18:0,rested18:false});
 const exertion=[1,.95,1.06,.96,1.08,.96,.83,1.18,.93,1.05,1.1,.88];
 function chefEnergy(i){return Math.round(mind(i)?.energy18??20)}
 const strain=i=>Math.max(0,9-chefEnergy(i));
 const easing=i=>mind(i)?.rest18>0;
 function energyTick(i,m,dt){
  const floor=staffFloor(i),away=campAway(i);
  const job=floor<0||away?null:(floor===floorNo?G.service:annex[floor].service).jobs?.[i];
  const rest=Math.min(m.rest18||0,dt);
  if(rest)m.rest18=m.rest18-rest<1e-8?0:m.rest18-rest;
  const working=job&&!job.hold&&job.progress<handRelease;
  const rate=away||floor<0?.18:dozing(i)?.16:working?-(job.ticket==null?.128:.153)*exertion[type(i)]*Team23.chefEffort(i):.048;
  m.energy18=clamp((m.energy18??20)+rest*.5+(dt-rest)*rate,0,20)
 }
 function talentTick(dt){
  const t=G.talent;
  if(dt>0&&!G.pending)for(let i=0;i<t.memory.length;i++)if(G.career.staff[i])energyTick(i,t.memory[i],dt);
  if((t.tier<5||t.many===2)&&(grade(G)>t.tier||floorOf(G)>=220&&t.many===2)){
   const prev=t.list.length;
   Object.assign(t,deal(G,t,true));
   if(t.list.length>prev)dispatch('up','新面试 · '+name(t.caller)+' 带着简历来啦')
  }
 }
 function talentVisitor(){
  const t=G.talent;
  if(!t||t.seen||t.caller<0||G.pending)return null;
  const age=G.elapsed-t.arrived;
  if(age<0||age>=30)return null;
  const d=[at(6,1),at(5,1),at(9,1),at(8,1)].find(k=>floorPlan.from.has(k));
  if(d==null)return null;
  const path=[[8,.35],...pathTo(floorPlan.from,d)],o={id:chefFace(t.caller),uid:740000+t.caller,candidate:true,dir:'down',act:'idle'};
  let dist=Math.min(age,30-age)*2.4;
  for(let j=1;j<path.length;j++){
   const [x,z]=path[j-1],dx=path[j][0]-x,dz=path[j][1]-z,len=Math.hypot(dx,dz),sign=age<15?1:-1;
   if(dist<len)return {...o,x:x+dx*dist/len,z:z+dz*dist/len,act:'walk',dir:Math.abs(dx)>Math.abs(dz)?dx*sign<0?'left':'right':dz*sign<0?'up':'down'};
   dist-=len
  }
  return {...o,x:path.at(-1)[0],z:path.at(-1)[1]}
 }
 function teammates(i){
  const j=cookArea(i);return j<0?[]:zoneCrew(j).filter(k=>k!==i)
 }
 function rushing(i){return G.service.tickets.filter(t=>t.cook===i&&t.step==='prep').length>=2}
 function dozing(i){return type(i)===10&&!plans(i)&&G.elapsed%45>=(mind(i)?.habit===0?41:35)}
 function workRate(i){
  if(dozing(i))return .2*Team23.chefRate(i);
  let speed=profile(i)[2];const c=G.career.staff;
  if(!plans(i))switch(type(i)){
   case 1:if(teammates(i).length)speed+=15;break;
   case 3:if(G.elapsed<35)speed-=30;break;
   case 4:if(rushing(i))speed+=30;break;
   case 7:speed+=G.elapsed<DAY/2?25:-15;break;
   case 11:if(G.elapsed>=DAY-60)speed+=24;break
  }
  const m=mind(i);
  if(m){
   const coach=G.talent.types.indexOf(8);
   if(coach!==i&&c[coach]>c[i]&&!plans(coach)&&teammates(i).includes(coach))speed+=12;
   if(master(m,0))speed+=5;
   if(m.habit===0&&(G.rush>0||rushing(i)||m.n>=14))speed+=16;
   if(m.habit===2&&m.praise>0)speed+=8;
   speed-=m.fatigue*4
  }
  return Math.min(150,speed)/100*(1-strain(i)*.02)*(easing(i)?.75:1)*Team23.chefRate(i)
 }
 function beltHand(i){
  const m=mind(i);
  return dozing(i) ? .2 : Math.min(150,profile(i)[3]+(m?.habit===1&&teammates(i).length?18:0))/100*(1-strain(i)*.01)
 }
 function studyRate(i){return Math.max(.55,(profile(i)[4]-(master(mind(i),1)?15:0))/100)}
 // Each sustained habit improves one contest skill. Experienced leavers
 // retain their training and pre-V22 saves begin tracking days on next shift.
 const disciplines=['刀工','卫生','创意'],skillKeys=[0,2,1],milestones=[4,12,28];
 const daysAt=(m,k)=>m?.practice22?.[k]||0;
 const proficiency=(m,k)=>milestones.filter(n=>daysAt(m,k)>=n).length;
 function traitSkills(i){
  const v=profile(i).slice(5);
  if(master(mind(i),2))v[1]+=4;
  skillKeys.forEach((key,k)=>v[key]+=proficiency(mind(i),k));
  return v
 }
 function workMood(i){
  const m=mind(i),k=type(i);
  if(easing(i))return '缓班';
  if(dozing(i))return '摸鱼';
  if(chefEnergy(i)<=5)return '乏力';
  if(m?.fatigue>=2)return '疲惫';
  if(m?.habit===0&&(G.rush>0||rushing(i)))return '提速';
  if(m?.habit===2&&m.praise>0)return '振奋';
  if(plans(i))return '';
  if(k===3&&G.elapsed<35)return '磨刀';
  if(k===4&&rushing(i))return '赶单';
  if(k===8&&teammates(i).some(k=>G.career.staff[k]<G.career.staff[i]))return '带徒';
  if(k===11&&G.elapsed>=DAY-60)return '压阵';
  return ''
 }
 // Event-driven learning model. Completed dishes are the only source of XP;
 // recent experience changes a chef's dominant habits, even after mastery.
 const mind=i=>G.talent?.memory[i];
 const master=(m,k)=>!!m&&m.exp[k]>=8;
 const emptyShift=()=>({n:0,pressure:0,orders:0,praise:0,pair:0,coach:0});
 const habits=['临忙不乱','默契搭档','灵感常客'];
 const subjects=['应变','搭班','口味'];
 const examples=['练习应付单点和高峰','与同区同事一起出餐','完成客人的心愿'];
 const mastered=['单点速度永久 +5%','进修费率永久减 15 个百分点，最低为 55%','创意永久 +4'];
 const activePerk=['客流高峰、压单或当日做满 14 盘后，单点再快 16%。爱偷懒的人每次只歇 4 秒。','与人同台时，回转贡献再加 18%。','收到当天第一份好评后，单点再快 8%。'];
 function talentTrait(i){
  const m=mind(i);
  return personality(i)[0]+(m&&m.habit>=0?' · '+habits[m.habit]:'')
 }
 function talentCook(i,liked=false,custom=false,dish=-1){
  const m=mind(i);
  if(!m||!G.career.staff[i]||G.talent.settled===G.day)return;
  m.n++;m.total++;Team23.servedChef(i,liked,dish);
  if(liked){
   m.praise++;
   m.energy18=Math.min(20,(m.energy18??20)+.15)
  }
  if(custom)m.orders++;
  if(G.rush>0||rushing(i)||m.n>=18)m.pressure++;
  const others=teammates(i);
  if(others.length)m.pair++;
  if(others.some(k=>G.career.staff[k]>G.career.staff[i]||type(k)===8&&!plans(k)))m.coach++
 }
 function gains(m){
  const a=[m.pressure+m.orders,m.pair+m.coach,m.praise],unit=[4,7,2];
  return a.map((n,k)=>n?Math.min(4,Math.ceil(n/unit[k])+(m.focus===k?1:0)):0)
 }
 function talentEnd(){
  const t=G.talent;
  if(t.settled===G.day)return;
  t.settled=G.day;
  t.memory.forEach((m,i)=>{
   const before=m.fatigue;
   m.fatigue=Math.min(3,Math.max(0,before+(m.n>=40?2:m.n>=28?1:m.n>=19?0:-1)));
   if(!m.n)return;
   m.days++;
   const add=gains(m),prev=m.habit,earned=[];
   for(let k=0;k<3;k++){
    const known=master(m,k);
    m.exp[k]=Math.min(8,m.exp[k]+add[k]);
    m.recent[k]=Math.floor(m.recent[k]*.62)+add[k]*2+(add[k]&&m.focus===k?2:0)+(add[k]&&[0,1,2,0,2,1,1,0,1,2,0,2][type(i)]===k?1:0);
    if(master(m,k)&&!known)earned.push(subjects[k])
   }
   // Some habits become dominant only after several days of consistent practice.
   // A one-day fluctuation won't displace an established preference.
   for(let k=0;k<3;k++){
    if(!master(m,k))continue;
    if(m.habit<0||m.recent[k]>m.recent[m.habit]+2)m.habit=k
   }
   const k=m.habit;
   if(k>=0&&m.n>=3&&add[k]){
    const d=m.practice22??=[0,0,0];
    if(d[k]<28&&milestones.includes(++d[k]))earned.push(disciplines[k]+' +1')
   }
   const changes=['现在看到长长的单子，我会先排好顺序。','搭档一转身，我就知道该补哪一盘了。','有人记住了这道菜，我想再试些新搭配。'];
   const note=m.habit!==prev?changes[m.habit]:m.fatigue>before?'今天忙了 '+m.n+' 盘，明天能安排个帮手吗？':m.coach>0?'跟着前辈做了 '+m.coach+' 盘，我学会了提前备料。':m.praise>0?'有 '+m.praise+' 盘正合心意。下次还想见到那些客人。':m.orders?'接了 '+m.orders+' 份单点，出餐时我会先看桌号。':'我做了 '+m.n+' 盘回转寿司，想和别人一起试试。';
   m.notes.unshift('第 '+G.day+' 天　'+note+(earned.length?' 成长奖励 · '+earned.join('、')+'。':''));
   m.notes.length=Math.min(3,m.notes.length)
  })
 }
 function growthPanel(i){
  const m=mind(i),extra=gains(m),settled=G.talent.settled===G.day;
  let h='<div class="tal-paper"><div class="row"><b>成长日记 · 出餐 '+m.total+' 盘</b><small>今天 '+m.n+' 盘 · 好评 '+m.praise+' 次</small></div>';
  if(m.notes.length)h+='<p>'+esc(m.notes[0])+'</p>';
  if(m.notes.length>1)h+='<details class="tal-archive"><summary>翻看前几天的日记</summary>'+m.notes.slice(1).map(note=>'<p>'+esc(note)+'</p>').join('')+'</details>';
  if(m.habit>=0)h+='<div class="tal-next green">'+habits[m.habit]+'　'+activePerk[m.habit]+'</div>';
  if(m.fatigue)h+='<div class="sub red">上班太累，单点速度减慢 '+(m.fatigue*4)+'%。把今天的出餐量降到 19 盘以下，明天就能恢复一档。</div>';
  h+='<div class="tal-learn">'+subjects.map((n,k)=>{
   const extraNow=settled?0:Math.min(8-m.exp[k],extra[k]);
   return '<button class="tal-path'+(m.focus===k?' tal-active':'')+'" data-go="talentFocus:'+i+':'+k+'"><b>'+n+' '+m.exp[k]+'/8'+(extraNow?' +'+extraNow:'')+'</b><span class="tal-meter"><i style="width:'+m.exp[k]*12.5+'%"></i><i style="width:'+extraNow*12.5+'%"></i></span><small>'+(master(m,k)?mastered[k]:examples[k])+'</small></button>'
  }).join('')+'</div><div class="sub">'+(m.focus===-1?'点选一个方向重点带教。':'重点带教「'+subjects[m.focus]+'」中，再点可取消。')+'有实战才加练，打烊结算。近期练得最多的熟练项目会改变习惯。</div>';
  const records=disciplines.map((name,k)=>{
   const n=daysAt(m,k),bonus=proficiency(m,k);
   return '<span class="'+(k===m.habit?'green':'')+'"><b>'+name+' +'+bonus+'</b> '+(bonus===3?'圆满':n+' / '+milestones[bonus]+' 天')+'</span>'
  });
  h+='<div class="tal-next"><b>习惯养成 · 已出勤 '+m.days+' 天</b><div class="tal-bars">'+records.join('')+'</div><div class="sub">每天至少完成 3 盘，且练到当前习惯，就能积累 1 天。应变练刀工，搭班练卫生，口味练创意。各满 4、12、28 天，比赛对应能力永久加 1。</div></div>';
  return h+'</div>'
 }
 function finishHire(i){
  const t=G.talent;
  t.returnAt[i]=0;t.list=t.list.filter(v=>v.i!==i);if(t.caller===i)t.caller=-1
 }
 function talentAuto(i,commit=false){
  const a=candidate(i);
  if(!a||G.career.staff[i])return commit?false:null;
  if(a.ask===-1)a.ask=1;
  if(a.test===-1)a.test=scores(a).indexOf(Math.max(...scores(a)));
  if(!commit)return quote(a);
  if(G.cash<quote(a)||!hireTalent(i,a.rank,quote(a)))return false;
  finishHire(i);return true
 }

 function energyMeter(i){
  const n=chefEnergy(i),color=n>8?'#347b60':n>4?'#be7629':'#b44336';
  const label='体力 '+n+'/20';
  return '<div class="sub" style="display:flex;align-items:center;gap:7px;margin:5px 0"><b style="color:'+color+';white-space:nowrap">'+label+'</b>'+
   '<span class="tal-meter" style="flex:1;min-width:44px;max-width:205px" role="meter" aria-label="体力" aria-valuemin="0" aria-valuemax="20" aria-valuenow="'+n+'"><i style="width:'+n*5+'%;background:'+color+'"></i></span></div>'
 }
 function canEase(i){
  const m=mind(i);
  return !G.pending&&G.career.staff[i]&&!m.rested18&&!campAway(i)&&staffFloor(i)>=0&&chefEnergy(i)<20
 }
 function energyPanel(i){
  const m=mind(i),loss=strain(i),drain=Math.round(exertion[type(i)]*100)-100;
  const label=easing(i)?'缓班中 · 剩 '+Math.ceil(m.rest18)+' 秒':m.rested18?'今日已缓班':campAway(i)||staffFloor(i)<0?'未在岗':chefEnergy(i)===20?'体力充沛':'缓班 12 秒';
  const cost=!drain?'体力消耗正常':personality(i)[0]+'，体力消耗'+(drain>0?'多 ':'少 ')+Math.abs(drain)+'%';
  const result=loss?'当前制作速度降低 '+loss*2+'%，回转贡献减少 '+loss+'%。':'体力低于 9 时，制作和回转会稍慢。';
  return '<div class="tal-paper"><div class="row"><div class="fill">'+energyMeter(i)+'</div>'+btn('talentEase:'+i,label,'mint',!canEase(i))+'</div>'+
   '<div class="sub">'+cost+'。'+result+'空闲和满足心愿都能恢复体力，次日回满。</div>'+
   '<div class="tal-next">每天可缓班一次，12 秒内恢复 6 点体力。期间照常接单，制作速度降低 25%，与摸鱼不叠加。</div></div>'
 }
 function traitLine(i){
  if(!G.career.staff[i])return '';
  return energyMeter(i)+'<div class="tal-who"><button data-go="talentPlan:'+i+'">'+talentTrait(i)+' · '+profile(i)[0]+'　带教</button></div>'
 }
 const tabs=tab=>'<div class="tal-tabs">'+btn('talent','今日面试',tab===0?'mint':'')+btn('talentTeam','带教与解雇',tab===1?'mint':'')+btn('crew','职人名册')+btn('station','分区派遣')+'</div>';
 const face=(i,n)=>portrait(chefFace(i),n);
 function report(plan){
  const extras=plan.slice(5).map((n,k)=>n?['刀工','创意','卫生'][k]+' +'+n:'').filter(Boolean);
  return '<div class="tal-bars">'+['单点','回转贡献','进修费'].map((k,j)=>'<span>'+k+' <b>'+pct(plan[j+2])+'</b></span>').join('')+'</div>'+
   '<div class="sub">'+extras.join(' · ')+'</div>'
 }
 function future(t){
  const next=gates[t.tier],stats='店铺 Lv.'+lvOf(G)+'　知名度 '+fameOf(G)+'　店面 '+floorOf(G)+' 格';
  let out='<div class="tal-paper"><div class="row"><b>新人起点最高 Lv.'+chefGradeLv(t.tier)+' '+titles[t.tier]+'</b><b class="price">'+money(G.cash)+'</b></div><div class="sub">'+stats+'</div>';
  if(next){
   const parts=['店铺 Lv.'+next[0],'知名度 '+next[1],'店面 '+next[2]+' 格'].map((v,i)=>'<b class="'+([lvOf(G),fameOf(G),floorOf(G)][i]>=next[i]?'green':'red')+'">'+v+'</b>');
   out+='<div class="tal-next">迎来'+titles[t.tier+1]+'　'+parts.join(' · ')+'</div>'
  }else out+='<div class="tal-next">已能邀请全国名匠前来面试。</div>';
  return out+'</div>'
 }
 // Sign against the displayed post. If a layout, occupied station or ticket
 // changed between preview and confirmation, ask for a fresh choice before billing.
 const target22=new WeakMap();
 const vacancies=j=>Math.max(0,sectionCapacity(j)-allZones()[j].crew.length);
 function staffing(){
  const wait=chefs.map((_,i)=>i).filter(i=>G.career.staff[i]&&staffFloor(i)<0&&!campAway(i));
  const openings=allZones().reduce((n,z,j)=>n+vacancies(j),0);
  const missing=active().filter(r=>!kitchens(r).length);
  const zoneRows=allZones().map((z,j)=>{
   const gaps=active().filter(r=>isCommon(r)&&!canMake(r,j));
   return '<div class="tal-shift">'+zoneTag(j)+'<span>'+zoneCrew(j).length+' 在岗 · '+vacancies(j)+' 空位 · '+busyIn(j)+' 单待做</span>'+
   (gaps.length?'<span class="red">'+gaps.length+' 道回转需补人</span>':'')+'</div>'
  }).join('');
  const hint=missing.length?'本层还做不了 '+missing.map(r=>esc(r.name)+' Lv.'+dishNeed(r)).join('、')+'。':
   openings&&wait.length?'可先安排 '+wait.map(name).join('、')+' 上岗，节省签约费。':
   !openings?'本层已满，新人可换班或待命。待命也计日薪。':'有空位，可在签约时直接派到分区。';
  return '<div class="tal-demand"><div class="row"><b>'+(floorNo+1)+' 楼 · '+openings+' 个空岗　全店待命 '+wait.length+' 人</b><small>今日厨师薪资 '+money(Economy21.kitchen())+'</small></div>'+zoneRows+'<div class="sub">'+hint+'</div></div>'
 }
 function postOption(a,j){
  if(j===-1)return {j,out:-1,label:'待命',hint:'不上岗，仍计日薪。可稍后在分区派遣中调班。'};
  const here=zoneCrew(j);
  const out=vacancies(j)?-1:here.filter(i=>!G.service.tickets.some(t=>t.cook===i))
   .sort((i,k)=>chefLevel(i)-chefLevel(k))[0];
  if(out===undefined)return {j,label:sectionName(j)+' 忙碌',disabled:true};
  const remaining=Math.max(a.rank,...here.filter(i=>i!==out).map(i=>G.career.staff[i]));
  if(active().some(r=>dishRank(r)<=ability(j)&&dishRank(r)>remaining))return {j,label:sectionName(j)+' 资历不足',disabled:true};
  const extra=active().filter(r=>dishRank(r)>ability(j)&&dishRank(r)<=remaining);
  const hint=(out<0?'直接上岗。':name(out)+' 改为待命，保留原薪资。')+
    (extra.length?'本区新增可做 '+extra.map(r=>esc(r.name)).join('、')+'。':'本区可做的菜不变。');
  return {j,out,label:sectionName(j)+(out<0?' 上岗':' 换下'+name(out)),hint}
 }
 function options(a){
  const choices=allZones().map((_,j)=>postOption(a,j));
  choices.push(postOption(a,-1));
  return choices
 }
 function postPreview(a){
  const list=options(a),prev=target22.get(a);
  const picked=list.find(q=>!q.disabled&&prev?.floor===floorNo&&prev.j===q.j&&prev.out===q.out)||
   list.find(q=>!q.disabled&&q.out===-1);
  target22.set(a,{floor:floorNo,j:picked.j,out:picked.out});
  const wage=Economy21.wage(a.rank),left=G.cash-quote(a),due=Economy21.daily().total+(G.payable21||0)+wage;
  return '<div class="tal-demand"><b>入职安排 · '+(floorNo+1)+' 楼</b><div class="tal-posts">'+
   list.map(q=>btn('talentPost:'+a.i+':'+q.j,(q===picked?'✓ ':'')+q.label,q===picked?'mint':'',q.disabled)).join('')+
   '</div><div class="sub">'+picked.hint+'</div><div class="tal-next">日薪 '+money(wage)+' · 签约后余额 '+money(left)+
   '</div><div class="sub'+(left<due?' red':'')+'">预计打烊应付 '+money(due)+(left<due?'，还需赚 '+money(due-left)+'。':'，已含待付账款。')+'</div></div>'
 }
 function hireAtPost(a){
  const aim=target22.get(a),price=quote(a);
  if(!aim)return hireTalent(a.i,a.rank,price);
  const q=options(a).find(q=>q.j===aim.j&&q.out===aim.out&&!q.disabled);
  if(!q||aim.floor!==floorNo){toast('岗位已变化，请重新确认入职安排');return false}
  const crew=q.j<0?null:allZones()[q.j].crew;
  const idx=q.out<0?-1:crew.indexOf(q.out);
  const point=idx>=0?cookPost(q.out,q.j):null;
  if(idx>=0)crew.splice(idx,1);
  if(!hireTalent(a.i,a.rank,price,q.j)){
   if(idx>=0)crew.splice(idx,0,q.out);
   return false
  }
  if(idx>=0){
   crew.splice(crew.indexOf(a.i),1);crew.splice(idx,0,a.i);
   if(point)G.estate.posts={...G.estate.posts,[a.i]:thinPost(point)};
   serviceRefresh();campCheck()
  }
  return true
 }
 function talentPage(){
  talentTick(0);
  const t=G.talent;
  t.seen=true;
  let out=tabs(0)+staffing();
  if(t.tier>grade(G))out+='<div class="sub">今天已发的面试邀请不变。若知名度未回升，明日面试上限将调整为 Lv.'+chefGradeLv(grade(G))+'。</div>';
  out+='<div class="row"><b>第 '+G.day+' 天 · '+t.list.length+' 份简历</b><small>每日更新 · 一次性签约费</small></div>';
  if(!t.list.length)out+='<div class="notice">'+(G.career.staff.every(Boolean)?'十二位厨师都加入了。去「带教安排」为大家选择合适的工作方式吧。':'今天没有待面试的厨师。扩建店面、提升等级和知名度，下一批职人会带着更好的手艺来应聘。')+'</div>';
  for(const a of t.list){
   const i=a.i,stats=scores(a),label=a.test>=0?'看报价':a.ask>=0?'去试做':'面试';
   out+='<div class="tal-card">'+face(i,64)+'<div class="fill"><b>'+name(i)+' · Lv.'+craftOffer(a.i,a.rank)+' <span class="tag">'+(G.hr?.former?.[i]?'回聘 · ':'')+titles[a.rank]+'</span></b><div class="sub">'+talentTrait(i)+' · 擅长'+bases[chefs[i].special]+'</div><div class="tal-scores">刀工 '+stats[0]+'　创意 '+stats[1]+'　卫生 '+stats[2]+'</div></div>'+
    '<div class="tal-offer"><b>'+money(quote(a))+'</b><small>日薪 '+money(Economy21.wage(a.rank))+'</small>'+btn('talentTalk:'+i,label,a.test>=0?'mint':'primary')+(a.until>G.day?'<small class="green">保留至明天</small>':a.held?'<small class="red">今日到期</small>':'')+'</div></div>'
  }
  out+='<div class="sub">先聊一题，再挑一项试做。发挥专长可减免 10% 签约费。每天能为一位新人把报价保留到次日。'+(t.many===2?'扩建到 220 格，面试名额增加至 3 位。':'')+'</div>';
  out+=future(t);
  panel('talent','厨房面试室','badge,staff',out)
 }
 function interview(a,keep=false){
  const i=a.i,c=chefs[i],p=personality(i),ask=a.ask,test=a.test;
  const questions=['忙起来会怎么做？','最拿手的事是什么？'];
  let out='<div class="row">'+btn('talent','今日面试')+'<b>可用资金 '+money(G.cash)+'</b></div>';
  out+='<div class="tal-card">'+face(i,76)+'<div class="fill"><b class="title">'+c.name+' · Lv.'+craftOffer(a.i,a.rank)+' '+titles[a.rank]+'</b><div class="sub">'+c.title+' · '+talentTrait(i)+'</div><p>'+p[1]+'</p><div class="sub">可做在售菜 '+active().filter(r=>dishRank(r)<=a.rank).length+' / '+active().length+' 道 · 日薪 '+money(Economy21.wage(a.rank))+'</div></div></div>';
  out+='<div class="kpis">'+scores(a).map((v,j)=>stat(['刀工','创意','卫生'][j],v)).join('')+'</div>';
  if(ask===-1){
   out+='<b>面谈 · 选择一个问题</b><div class="tal-questions">'+questions.map((v,j)=>btn('talentAsk:'+i+':'+j,v)).join('')+'</div><div class="sub">面试与试做免费。只有选择签约才会支付 '+money(price(a))+' 或折后费用。日薪 '+money(Economy21.wage(a.rank))+'，待命也计薪。</div>'
  }else{
   out+='<div class="tal-paper"><b>'+questions[ask]+'</b><p>「'+p[2+ask]+'」</p><div class="tal-next"><b class="green">'+p[0]+' · '+profile(i)[0]+'</b>　'+profile(i)[1]+report(profile(i))+'</div></div>';
   if(test===-1){
    out+='<b>试做 · 选一项考题</b><div class="tal-tests">'+tests.map((v,j)=>btn('talentTest:'+i+':'+j,v,'mint')).join('')+'</div><p class="sub">根据回答判断擅长的考题。命中专长减免 10%，其他考题减免 3%。试做后可查看另一种带教方式。</p>'
   }else{
    const pay=quote(a),trialText=['鱼片薄得能看见底下的盘纹。','盛盘像一幅小小的风景画。','砧板洁净，收拾完还给食材贴了标签。'];
    out+='<div class="notice"><b>'+tests[test]+' · '+(reduction(a)===10?'正中所长':'顺利通过')+'</b><p>'+(reduction(a)===10?trialText[test]:'动作合格，换个考题或许更能发挥。')+'</p><b class="green">签约费减免 '+reduction(a)+'%　省下 '+money(price(a)-pay)+'</b></div>';
    out+='<div class="sub"><b>入职后也可改为「'+p[6][0]+'」</b> '+p[6][1]+'</div>';
    out+=postPreview(a);
    const locked=a.held||G.talent.list.some(v=>v.until>G.day);
    out+='<div class="tal-bottom">'+btn('talentHold:'+i,a.until>G.day?'保留至明天':a.held?'今日到期':locked?'已留一位':'保留一天','',locked)+btn('talentHire:'+i,'签约 '+money(pay),'primary',G.cash<pay)+'</div>';
    if(pay>G.cash)out+='<div class="sub red">还差 '+money(pay-G.cash)+'。可以先回店营业，打烊前再来面谈。</div>'
   }
  }
  panel('talent','面试 · '+name(i),'badge,staff',out,false,keep)
 }
 function station(i){
  if(typeof Lab18!=='undefined'&&Lab18.chef()===i)return '研发中';
  if(campAway(i))return '外出修行';
  if(foreignChef(i))return floorNameFor(i);
  return cookArea(i)>=0?sectionName(cookArea(i)):'待命'
 }
 function team(){
  const t=G.talent;
  let out=tabs(1)+Team23.mini()+'<div class="row"><b>今日厨师薪资 '+money(Economy21.kitchen())+'</b>'+btn('hr','人事记录')+'</div><div class="sub">每人每天可换一次工作方式，选定后持续生效。单点速度指制作速度，回转贡献会影响所在分区的运转。</div>';
  for(let i=0;i<chefs.length;i++){
   if(!G.career.staff[i])continue;
   const plan=profile(i),dayPay=Economy21.wage(G.career.staff[i]);
   out+='<div class="tal-card">'+face(i,52)+'<div class="fill"><b>'+name(i)+' · Lv.'+chefLevel(i)+' <span class="tag">'+station(i)+'</span></b><p>'+talentTrait(i)+' · '+plan[0]+'</p>'+energyMeter(i)+'<div class="sub">'+plan[1]+'</div></div><div class="tal-offer"><b>日薪 '+money(dayPay)+'</b>'+btn('talentPlan:'+i,t.changed[i]===G.day?'已带教':'带教','mint')+btn('hr:'+i,'合约 / 解雇')+'</div></div>'
  }
  panel('talent','带教与解雇','badge,staff',out)
 }
 function training(i){
  const p=personality(i),lock=G.talent.changed[i]===G.day;
  let out=tabs(1)+'<div class="tal-card">'+face(i,58)+info(name(i)+' · '+talentTrait(i),station(i)+'　'+p[1])+btn('team23:chef:'+i,'听听心声','mint')+btn('hr:'+i,'雇佣管理')+'</div>';
  out+='<div class="row"><span class="fill">'+chefProgress(i)+'</span>'+(!campAway(i)&&!foreignChef(i)&&cookArea(i)>=0?btn('workpost:'+i,'调整工位','mint'):btn('station','安排调班','mint'))+'</div>'+energyPanel(i)+growthPanel(i);
  out+='<div class="tal-duo">'+p.slice(5).map((plan,j)=>{
   const current=plans(i)===j;
   return '<div class="tal-paper'+(current?' tal-current':'')+'"><b>'+plan[0]+'</b><p>'+plan[1]+'</p>'+report(plan)+btn('talentSet:'+i+':'+j,current?'正在执行':lock?'明天可换':'采用安排',current?'':'mint',lock||current)+'</div>'
  }).join('')+'</div>';
  out+='<p class="sub">每人每天可调整一次，长期有效。数值为常态相对变化，单点指制作速度。岗位和临时状态另计。</p>';
  if(!campAway(i)&&cookArea(i)>=0)out+='<div class="notice"><b>此刻 · '+(workMood(i)||'当班')+'</b>　单点 '+Math.round(workRate(i)*100)+'%　回转贡献 '+Math.round(beltHand(i)*100)+'%</div>';
  panel('talent','带教 · '+name(i),'badge,staff',out)
 }
 function talentAction(code){
  const [op,arg,key]=code.split(':'),i=+arg,k=+key;
  if(!op.startsWith('talent'))return false;
  if(!G.talent||G.pending)return true;
  const t=G.talent,a=candidate(i);
  if(op==='talentEase'&&G.career.staff[i]){
   if(canEase(i)){
    const m=mind(i);m.rest18=12;m.rested18=true;
    toast(name(i)+' 开始缓班，仍会接单')
   }
   training(i)
  }else if(op==='talentFocus'&&G.career.staff[i]&&[0,1,2].includes(k)){
   const m=mind(i);m.focus=m.focus===k?-1:k;training(i)
  }else if(op==='talentTeam')team();
  else if(op==='talentPlan'&&G.career.staff[i])training(i);
  else if(op==='talentSet'&&G.career.staff[i]){
   if(t.changed[i]!==G.day&&[0,1].includes(k)&&plans(i)!==k){
    t.mode[i]=k;t.changed[i]=G.day;sound('up')
   }
   training(i)
  }else if(!a)talentPage();
  else{
   if(op==='talentAsk'&&a.ask===-1&&[0,1].includes(k))a.ask=k;
   if(op==='talentTest'&&a.ask>=0&&a.test===-1&&[0,1,2].includes(k)){a.test=k;sound('up')}
   if(op==='talentHold'&&a.test>=0&&!a.held&&!t.list.some(v=>v.until>G.day)){
    a.until=G.day+1;a.held=true;toast(name(i)+' 同意把报价保留到明天')
   }
   if(op==='talentPost'&&a.test>=0){
    const dest=options(a).find(q=>q.j===k&&!q.disabled);
    if(dest)target22.set(a,{floor:floorNo,j:k,out:dest.out});
    interview(a,true);return true
   }
   if(op==='talentHire'&&a.test>=0&&G.cash>=quote(a)&&!G.career.staff[i]&&hireAtPost(a)){
    finishHire(i);
    training(i)
   }else interview(a)
  }
  return true
 }
 Object.assign(globalThis,{chefEnergy,talentAuto,talentDismiss,talentCook,talentEnd,talentTrait,talentQuote,talentAction,talentPage,talentStart,talentValid,talentDay,talentTick,talentBadge,talentVisitor,traitLine,workRate,beltHand,traitSkills,studyRate,workMood})
})();
