'use strict';
// Shop growth and visits. Keep IDs independent of the customers' guest book.
const advisors=[
 {name:'森川 澪',role:'采购顾问',sales:30000,rep:75,cost:8500,plan:'联合进货',effect:'实际食材成本降低 10%',intro:'我在横滨市场看过你的进货单。玉子和鲜鱼分开订，再和街坊拼单，能省下一笔。'},
 {name:'大野 诚',role:'空间设计师',sales:100000,rep:250,cost:15000,plan:'空间改造',effect:'后续扩店、加座与购置设施省 15%',intro:'新买的院子可以先留着。等到客人坐不下，再把厅堂往外推两格，给回转带多拐个弯。'},
 {name:'橘 千夏',role:'竞赛教练',sales:300000,rep:750,cost:32000,plan:'赛前集训',effect:'厨师进修费减 25%，各轮比赛加 2 分',intro:'先把基本功练稳，再让一道寿司讲故事。赛前我会陪你们模拟评审。'},
 {name:'里奥·森',role:'海外推广顾问',sales:900000,rep:2000,cost:86000,plan:'国际美食地图',effect:'客人进店间隔缩短 15%，每盘多收 ¥25 小费',intro:'我在做一张多语言港口美食地图。愿意把招牌寿司的故事写进下一期吗？'}
];
function careerStart(g){
 const history=g.history||[];
 // A settled day is already in the ledger. Never count it twice on migration.
 const sales=history.reduce((sum,d)=>sum+d.sales,0)+(g.pending?0:g.stats.sales);
 return {stage:0,sales,partial:g.day>history.length+(g.pending?0:1),partners:[0,0,0,0],visitor:null,
  staff:[1,2,0,0,0,0],practice:[0,0,0,0,0,0],trained:[0,0,0,0,0,0],chief:0,
  entry:null,wins:[0,0,0,0,0],results:[],lastMatch:0};
}
function partner(i){return G.career.partners[i]===2}
function foodCost(r){return Math.round(r.cost*Economy21.rate(r)/100*(1-(Menu19.market(r)?G.market.grade[r.fish][1]:0)/100)*(partner(0)?.9:1)*(1-councilBonus('food')))}
function furnishCost(n){return Math.round(n*(partner(1)?.85:1))}
const chefs=[
 {name:'春树',title:'握寿司学徒',rank:1,rep:0,cost:0,skills:[60,48,64],special:0},
 {name:'健二',title:'吧台二番手',rank:2,rep:0,cost:0,skills:[63,70,63],special:1},
 {name:'若菜',title:'花卷职人',rank:2,rep:80,cost:15500,skills:[64,76,61],special:2},
 {name:'新井',title:'江户前板长',rank:3,rep:320,cost:58000,skills:[82,62,79],special:0},
 {name:'凛花',title:'创作料理长',rank:4,rep:900,cost:158000,skills:[80,93,81],special:1},
 {name:'宗一郎',title:'寿司名匠',rank:5,rep:2200,cost:350000,skills:[96,83,96],special:0}
];
const titles=['','学徒','职人','板长','料理长','名匠'];
function chefSkills(i){
 const c=G.career,h=chefs[i],rank=c.staff[i]||h.rank;
 const gain=7*(rank-h.rank)+c.practice[i]*2;
 return h.skills.map((n,k)=>Math.min(99,n+gain+campBonus(i,k)+traitSkills(i)[k]))
}
function studyCost(i){return Math.round([0,5500,12000,24000,50000,72000][G.career.staff[i]]*(partner(2)?.75:1)*studyRate(i))}
function trainer(i){
 const c=G.career;
 if(!c.staff[i]||campBusy(i)||c.trained[i]===G.day||(chefLevel(i)>=100)||!spend(studyCost(i)))return;
 c.trained[i]=G.day;
 const result=craftEarn(i,craftStudyXP(i));
 toast(chefs[i].name+' 进修 +'+result.xp+' 经验'+(result.level>result.prev?' · 升到 Lv.'+result.level:''));
 if(result.level>result.prev)sound('up');
 crewPage(true)
}
function onDuty(){return allZones().flatMap((z,i)=>zoneCrew(i))}
// The calendar is a fictional league. One game season lasts seven service days.
const leagues=[
 {name:'店内',title:'街坊试味会',when:'每季末',cycle:7,offset:0,lev:1,shop:1,prize:12000,fame:6,goal:72,
  theme:'一盘招牌菜',note:'挑一道客人爱吃的寿司。卖得越多，口碑分越高。',courses:[['招牌寿司',-1,-1]],
  rivals:['松叶茶屋','邻里食堂','海风小铺','山吹寿司']},
 {name:'城市',title:'横滨港鲜味杯',when:'夏末、冬末',cycle:14,offset:0,lev:2,shop:7,prize:38000,fame:10,goal:80,
  theme:'港口的金枪鱼',note:'用金枪鱼做一道寿司。评委偏重处理技巧与鲜味。',courses:[['金枪鱼料理',1,-1]],
  rivals:['横滨南馆','蓝港一番','山下渔屋','海岸通','马车道小町']},
 {name:'地区',title:'关东职人选拔',when:'每年秋末',cycle:28,offset:21,lev:3,shop:22,prize:88000,fame:14,goal:82,
  theme:'一握一卷',note:'分别制作握寿司和细卷，展示对米饭、卷制与刀工的掌握。',courses:[['第一道 · 握寿司',-1,0],['第二道 · 细卷',-1,2]],
  rivals:['千叶渔火','神奈川浪花','东京银桥','埼玉稻穗','茨城海音','群马松风']},
 {name:'国家',title:'全日本寿司技艺赛',when:'每年冬末',cycle:28,offset:0,lev:4,shop:43,prize:180000,fame:19,goal:88,
  theme:'统一食材 · 甜虾与黄瓜',note:'同一批食材，考验握制、卷制和卫生管理。两道菜都计入成绩。',courses:[['指定握寿司',3,0],['指定细卷',4,2]],
  rivals:['札幌雪见','大阪海松','东京辰巳','福冈潮路','金泽北陆','京都青岚','冲绳琉球']},
 {name:'世界',title:'东京世界寿司邀请赛',when:'每年夏末',cycle:28,offset:14,lev:5,shop:72,prize:500000,fame:24,goal:94,
  theme:'江户前预赛 · 海与花决赛',note:'先以握寿司比拼基本功，30 进 15。决赛用两道自创菜诠释海与花，尝试不同做法与樱花点缀。',courses:[['预赛 · 江户前握寿司',-1,0],['决赛 · 海鲜自创菜',-2,-1],['决赛 · 另一道自创菜',-3,-1]],
  rivals:['巴黎 · 海蓝','里斯本 · 浪花','圣保罗 · 青森','奥斯陆 · 北辰','新加坡 · 海峡','纽约 · 琥珀','首尔 · 白鹭','悉尼 · 珊瑚','伦敦 · 河畔','米兰 · 新叶','东京 · 汐留','多伦多 · 红枫','台北 · 光华','曼谷 · 金湾']}
];
function meetDate(i){
 const earliest=i>0&&!G.career.wins[i-1]?meetDate(i-1)+7:0;
 const m=leagues[i],d=Math.max(earliest,G.day+(G.pending?1:0),G.career.lastMatch+7);
 return d+(m.offset-d%m.cycle+m.cycle)%m.cycle
}
function meetLock(i){
 let m=leagues[i];
 if(i&&!G.career.wins[i-1])return '先在'+leagues[i-1].name+'赛进入前三';
 if(m.shop>level()&&!G.career.wins[i]&&G.career.entry?.tier!==i)return '店铺需达到 Lv.'+m.shop;
 return ''
}
function canPlate(t,pos,id,legacy=false){
 const r=G.recipes[id],item=leagues[t]?.courses[pos];if(!r||!item)return false;
 const [,fish,base]=item;
 // Drinks share the nigiri slot internally. Counter staples are not original creations.
 if(fish<=-2&&id<3||!legacy&&(r.extra===10||fish<=-2&&r.extra>=5))return false;
 if(fish===-2&&[2,4,9].includes(r.fish))return false;
 return (fish<0||fish===r.fish)&&(base<0||base===r.base)
}
function eligible(e,legacy=false){
 if(!e||!leagues[e.tier]||meetLock(e.tier)||campAway(e.chef)||!(G.career.staff[e.chef]>=leagues[e.tier].lev))return false;
 return e.dishes.length===leagues[e.tier].courses.length&&e.dishes.every((id,k)=>canPlate(e.tier,k,id,legacy)&&G.career.staff[e.chef]>=dishRank(G.recipes[id]))&&new Set(e.dishes).size===e.dishes.length
}
const approaches=['精练刀工','创意摆盘','严守卫生'];
// Rotate the guest jury with the edition, never when a player reloads a save.
const jury22=[
 [['春日花见席',1,'三文鱼',p=>p.fish===0],['夏夜纳凉席',2,'黄瓜',p=>p.fish===4],['秋日商店街',0,'握寿司',p=>p.base===0],['新年团圆席',1,'玉子烧',p=>p.fish===2]],
 [['横滨码头朝市',0,'握寿司',p=>p.base===0],['港湾灯会',1,'军舰',p=>p.base===1]],
 [['房总渔港',0,'三文鱼或金枪鱼',p=>[0,1].includes(p.fish)],['江户前秋宴',2,'原味',p=>p.extra===0]],
 [['大阪迎春席',1,'细香葱',p=>p.extra===1],['雪国冬宴',2,'原味',p=>p.extra===0]],
 [['巴黎交流席',1,'帆立贝',p=>p.fish===7],['新加坡交流席',2,'辣味噌',p=>p.extra===3],['东京交流席',0,'海胆',p=>p.fish===8]]
];
function juryFor22(t,d){
 const m=leagues[t],list=jury22[t],edition=Math.floor((d-(m.offset||m.cycle))/m.cycle);
 const [place,focus,flavor,match]=list[Math.max(0,edition)%list.length];
 return {place,focus,flavor,match}
}
function leagueMeet22(){
 const e=G.career.entry;
 if(e)return {tier:e.tier,day:e.day,entered:true};
 let next=null;
 for(let t=leagues.length-1;t>=0;t--){
  if(meetLock(t))continue;
  const day=meetDate(t);
  if(!next||day<next.day)next={tier:t,day,entered:false}
 }
 return next
}
function rivals22(t,d){
 const m=leagues[t];
 return m.rivals.map((name,i)=>({name,score:m.goal+3-Math.floor(i*(t===4?1.2:2.35))+((d*7+i*2+Math.floor(d/28))%3-1)}))
}
function placing22(e,ev){
 const rivals=rivals22(e.tier,e.day);
 const out=ev.prelim!==null&&ev.prelim<88;
 const rank=out?Math.min(30,15+(88-ev.prelim)):1+rivals.filter(v=>v.score>ev.score).length;
 const coeff=[0,1,.7,.45][rank]||0,reward=Math.round(leagues[e.tier].prize*coeff);
 return {out,rank,reward,rivals,coeff}
}
function evaluation(e){
 const {tier:t,chef:i,focus}=e,chef=chefs[i],a=chefSkills(i);
 const w=[[.28,.5,.22],[.56,.19,.25],[.46,.29,.25],[.46,.14,.4],[.25,.5,.25]][t];
 const skill=(weights)=>weights.reduce((s,v,j)=>s+Math.min(104,a[j]+(j===focus?12:0))*v,0);
 const recipes=e.dishes.map(k=>G.recipes[k]),r=t===4?recipes.slice(1):recipes;
 const mean=fn=>r.reduce((n,p)=>n+fn(p)/r.length,0);
 const coaching=(partner(2)?2:0)+councilBonus('contest');
 const taste=mean(p=>p.taste),popular=mean(p=>Math.min(1,p.sales/(t===0?15:25)));
 let theme=t===4?((r[0].base!==r[1].base?3:0)+(r.some(p=>p.extra===4)?3:0)):t===0?popular*6:3+3*popular;
 const bonus=mean(p=>p.base===chef.special?2:0);
 const prelim=t===4?Math.min(100,Math.round(skill([.5,.04,.46])*.68+recipes[0].taste*.32+coaching)):null;
 const jury=juryFor22(t,e.day),guestPoints=(r.some(jury.match)?2:0)+(focus===jury.focus?1:0);
 const score=Math.min(100,Math.round(skill(w)*.55+taste*.37+theme+bonus+coaching+guestPoints));
 return {score,prelim,theme:Math.round(theme),taste:Math.round(taste),tech:Math.round(skill(w)),fit:Math.round(bonus),coaching,guestPoints}
}
function finishContest(){
 const c=G.career,e=c.entry;
 if(!e||e.day!==G.day)return;
 // Honour a confirmed pre-update entry once, even if it used a counter staple.
 if(!eligible(e,!e.league22)){c.entry=null;return}
 const m=leagues[e.tier],ev=evaluation(e);
 const {rank,reward,out,rivals,coeff}=placing22(e,ev);
 const passed=rank<=3;
 const before=G.growth.bonus,craft=craftEarn(e.chef,10+5*e.tier+(passed?10:0));
 let publicity=0;
 if(passed){c.wins[e.tier]++;G.medals++;publicity=fameAdd(10+e.tier*12,m.title+' · 第 '+rank+' 名')}
 G.cash+=reward;G.stats.bonus+=reward;changeRep(passed?Math.ceil(m.fame*coeff):2);
 const result={...e,...ev,day:G.day,rank,reward,fame:G.growth.bonus-before,publicity,craftXP:craft.xp,out,rivals,names:e.dishes.map(i=>G.recipes[i].name),shop:G.shopName};
 c.results.unshift(result);c.results=c.results.slice(0,24);c.lastMatch=G.day;c.entry=null;
}
function validCareer(g,ix){
 const c=g.career,n=g.version>=8?chefs.length:6;
 const seq=(a,n,test)=>Array.isArray(a)&&a.length===n&&a.every(test);
 if(!c||!ix(c.stage,3)||!Number.isFinite(c.sales)||c.sales<0||!Number.isFinite(c.lastMatch))return false;
 if(!seq(c.staff,n,x=>ix(x,6))||!ix(c.chief,n)||!c.staff[c.chief]||!seq(c.trained,n,Number.isFinite)||!seq(c.practice,n,x=>ix(x,4)))return false;
 if(!seq(c.wins,5,Number.isFinite)||!seq(c.partners,4,x=>ix(x,3)))return false;
 if(c.visitor&&(!ix(c.visitor.i,4)||!Number.isFinite(c.visitor.t)||c.partners[c.visitor.i]))return false;
 const form=e=>e&&(e.league22===undefined||e.league22===true)&&ix(e.tier,5)&&ix(e.chef,n)&&ix(e.focus,3)&&Number.isInteger(e.day)&&seq(e.dishes,leagues[e.tier].courses.length,id=>ix(id,g.recipes.length));
 if(c.entry&&(!form(c.entry)||c.entry.day<g.day))return false;
 const juryResult=r=>r.guestPoints===undefined&&r.publicity===undefined&&r.craftXP===undefined||
  ix(r.guestPoints,4)&&Number.isInteger(r.publicity)&&ix(r.craftXP,41);
 return Array.isArray(c.results)&&c.results.length<=24&&c.results.every(r=>form(r)&&juryResult(r)&&[r.rank,r.reward,r.fame,r.score,r.tech,r.taste,r.theme,r.fit,r.coaching].every(Number.isFinite)&&(r.prelim===null||Number.isFinite(r.prelim))&&Array.isArray(r.names)&&r.names.every(n=>typeof n==='string')&&typeof r.shop==='string'&&Array.isArray(r.rivals)&&r.rivals.every(v=>typeof v.name==='string'&&Number.isFinite(v.score)))
}
