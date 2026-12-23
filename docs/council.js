'use strict';
;(()=>{
 const duties=[
  ['联合采购','食材费省 10%','food'],
  ['空间设计','扩店、加座与设施省 15%','store'],
  ['人才培养','进修费省 25%，比赛每轮加 2 分','team'],
  ['品牌推广','进店间隔缩短 15%，每盘小费 +¥25','city']
 ];
 const profiles=[
  ['精打细算','市场派','每一盘都要算清本钱，先看进货和出餐。',[5,3,2,4],3,'food',.01,'食材再省 ','food'],
  ['一丝不苟','动线派','我喜欢观察高峰时段，看哪里最容易排队。',[2,5,4,3],4,'belt',.05,'带速 +','store'],
  ['好胜严格','匠人派','让每位徒弟都有拿手菜，比赛就更有底气。',[3,2,5,4],2,'contest',1,'比赛加分 +','goal'],
  ['外向大胆','人气派','想把客人带进店，先听听街坊怎么说。',[2,4,3,5],5,'traffic',.025,'客流加成 +','city'],
  ['体贴细腻','待客派','让客人下次还想来，从照顾好店员开始。',[4,3,4,3],2,'tip',5,'每盘小费 +¥','team']
 ].map(([temper,style,voice,skill,days,key,mul,bonus,topic],i)=>({
  temper,style,voice,skill,days,key,mul,bonus,topic,
  id:i===4?52:30+i,name:i===4?'花村 纱季':advisors[i].name,cost:i===4?24000:advisors[i].cost
 }));
 // The specialty contract gives passive benefits. Operational decisions are
 // separately assigned by the player and never grant a new spending permission.
 const gates=[[10,6,350000,80],[45,20,2500000,250]];
 const available=g=>gates.filter(([day,lv,s,f])=>g.day>=day&&g.rep>=levels[lv-1]&&g.career.sales>=s&&(g.press?.fame||0)>=f).length;
 const slots=g=>Math.max(available(g),g.council?.unlocked||0);
 const councilSlots=()=>slots(G);
 const flags=team=>duties.map((_,i)=>team.some(a=>a.task===i)?2:0);
 function councilStart(g){
  if(g.council)return councilMigrate(g);
  const prior=advisors.map((_,i)=>i).filter(i=>g.career.partners[i]===2);
  const team=prior.slice(0,2).map(i=>({i,task:i,day:g.day}));
  const refund=prior.slice(2).reduce((n,i)=>n+advisors[i].cost,0);
  g.cash+=refund;
  if(refund)g.stats.bonus+=refund;
  g.career.visitor=null;
  g.career.partners=flags(team);
  return {team,routes23:{},training:training(),settled:g.pending?g.day:0,progress:Array(5).fill(0),announced:Array(5).fill(0),unlocked:team.length,seen:team.length,legacy:prior.length,refund}
 }
 // Each consultant has four separate skill records. Only the current
 // assignment is trained, and only work performed after the assignment counts.
 const thresholds=[0];
 for(let lv=1;lv<100;lv++)thresholds.push(thresholds.at(-1)+29+lv+Math.floor(lv*lv/150));
 const cap=thresholds.at(-1);
 const initial=[0,1,3,6,10,15];
 const training=()=>profiles.map(p=>p.skill.map(v=>thresholds[initial[v]-1]));
 const steps=[4,16,48],stages=['','初具风味','远近闻名','传世招牌'];
 const metricKeys=['orders','custom','hits','tea','likes','premium','sales','cost','tips','missed','guests'];
 const snapshotWork=()=>({day:G.day,at:G.elapsed,fame:fame(),study:G.career.trained.filter(x=>x===G.day).length,
  ...Object.fromEntries(metricKeys.map(k=>[k,G.stats[k]]))});
 function councilMigrate(g){
  const c=g.council;
  if(!c||c.training)return c;
  c.training=training();c.settled=g.pending?g.day:0;
  // Preserve every earned V5 style stage and partial progress between stages.
  const migrated=[0,2,4,8,12,16,22,28,35,41,48];
  c.progress=c.progress.map(n=>migrated[n]);
  c.announced=c.announced.map(n=>migrated[n]);
  for(const a of c.team){
   const p=profiles[a.i],tenure=Math.floor((g.day-a.day)/p.days);
   // Continuing legacy contracts keep their original benefits as a minimum.
   a.legacy=p.skill.map(n=>Math.min(5,n+tenure));
   c.training[a.i]=a.legacy.map(n=>thresholds[[0,1,8,17,28,40][n]-1]);
  }
  return c
 }
 function councilValid(g){
  const c=g?.council,team=c?.team;
  const inRange=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
  const old=g.version<=8&&c?.training===undefined;
  const validRecord=a=>(!a.legacy||Array.isArray(a.legacy)&&a.legacy.length===4&&a.legacy.every(n=>inRange(n,1,5)))&&
    (!a.start||inRange(a.start.day,1,g.day)&&Number.isFinite(a.start.at)&&a.start.at>=0&&a.start.at<=DAY&&
      [...metricKeys,'study','fame'].every(k=>Number.isFinite(a.start[k])&&a.start[k]>=0));
  return !!(c&&(old||inRange(c.settled,0,g.day)&&Array.isArray(c.training)&&c.training.length===5&&c.training.every(line=>Array.isArray(line)&&line.length===4&&line.every(n=>inRange(n,0,cap))))&&
    [c.progress,c.announced].every(x=>Array.isArray(x)&&x.length===5&&x.every(v=>inRange(v,0,old?10:48)))&&Array.isArray(team)&&inRange(c.unlocked,0,2)&&inRange(c.seen,0,c.unlocked)&&team.length<=c.unlocked&&
    inRange(c.legacy,0,4)&&inRange(c.refund,0,1000000)&&g.career?.visitor===null&&
    team.every(a=>a&&inRange(a.i,0,4)&&inRange(a.task,0,3)&&inRange(a.day,1,g.day)&&validRecord(a))&&
    (c.routes23===undefined||!!c.routes23&&!Array.isArray(c.routes23)&&typeof c.routes23==='object'&&
     Object.entries(c.routes23).every(([key,id])=>Object.hasOwn(desks23,key)&&team.some(a=>a.i===id)))&&
    ['i','task'].every(k=>new Set(team.map(a=>a[k])).size===team.length)&&
    Array.isArray(g.career.partners)&&g.career.partners.length===4&&flags(team).every((f,i)=>f===g.career.partners[i]))
 }
 function councilTick(){
  const c=G.council;
  if(c&&available(G)>c.unlocked){
   c.unlocked=available(G);
   const msg=c.unlocked===1?'顾问登门！顾问室已开放首席签约。':'第二席顾问开放！现在可以让两人分管店务。';
   officeNote(msg);dispatch('up',msg)
  }
 }
 const councilBadge=()=>Math.max(0,councilSlots()-(G.council?.seen||0));
 function councilStatus23(){
  const slots=councilSlots(),hired=G.council.team.length;
  if(slots>hired)return hired?'可增聘一位':'首席可聘';
  if(hired===2)return '已聘 2 / 2';
  const [day,lv,sales,f]=gates[slots];
  return level()<lv?'Lv.'+lv+(slots?' 增聘':' 起聘'):G.day<day?'第 '+day+' 天':G.career.sales<sales?'待达营收':fame()<f?'名气 '+f:'顾问招聘'
 }
 // Each row has one owner. A row held by no adviser follows the manager's
 // regular policy. Numeric IDs always refer to a profile, not a contract slot.
 const desks23={
  menu:['菜单与定价','food',[0,1,2,2,1]],
  floor:['前厅招待','food',[0,1,1,2,2]],
  city:['口碑宣传','city',[0,1,1,2,1]],
  league:['比赛与领奖','goal',[0,1,2,2,1]],
  team:['调班与带教','team',[0,1,2,1,2]],
  hire:['招聘','team',[0,1,2,1,1]],
  fire:['精简待命人员','team',[2,1,1,1,0]],
  gear:['传送设备','store',[0,2,1,1,1]],
  hall:['设施与候位区','store',[0,2,1,1,2]],
  build:['购地扩建','store',[0,2,1,2,1]],
  upstairs:['加盖楼层','store',[0,2,1,2,1]],
  redraw:['重排回路','store',[0,2,1,1,0]]
 };
 const deskGroups23=[['料理与客源',['menu','floor','city','league']],['人事与带教',['team','hire','fire']],['店铺与设备',['gear','hall','build','upstairs','redraw']]];
 const topics23=['节约','均衡','积极'];
 const ownerId23=key=>G?.council?.routes23?.[key];
 const assigned23=id=>Object.keys(desks23).filter(k=>ownerId23(k)===id);
 const councilOwner23=key=>profiles[ownerId23(key)]?.name||'';
 function decision23(key,id){
  const row=desks23[key],p=profiles[id];
  let policy=row[2][id],why=p.temper;
  const s=G.stats,d=G.history[0];
  // Today's operating expenses and bills always come before new purchases.
  // In a staffing shortage 'save' means fewer dismissals, not more.
  if(G.cash-(G.payable21||0)<2*rent()&&key!=='fire'){
   policy=0;why='现金不够两天固定开支'
  }else if(key==='fire'&&s.missed>0){
   policy=0;why='有客人没吃到饭'
  }else if(['build','upstairs'].includes(key)&&d&&balance(d)<0){
   policy=0;why='昨天经营亏损'
  }else if(['gear','floor','team'].includes(key)&&s.missed>=2){
   policy=Math.min(2,policy+1);why='已有 '+s.missed+' 位客人流失'
  }else if(key==='city'&&s.guests&&s.missed*10>=s.guests){
   policy=0;why='先照顾店内客人'
  }
  return {name:p.name,style:p.style,index:id,policy,why,topic:row[1]}
 }
 function councilDecision23(key){
  const id=ownerId23(key);
  return Object.hasOwn(desks23,key)&&G?.council?.team.some(a=>a.i===id)?decision23(key,id):null
 }
 function dropRoutes23(id){
  const rows=G.council.routes23;
  if(rows)for(const key of assigned23(id))delete rows[key]
 }
 function skill(a,t=a.task){
  const xp=G.council.training[a.i][t];
  let left=0,right=100;
  while(left+1<right){
   const mid=(left+right)>>1;
   if(thresholds[mid]<=xp)left=mid;else right=mid
  }
  return left+1
 }
 function strength(a,t=a.task){
  // Keep currency, costs and contest points integral. A mastery increase
  // cannot take the total above the original five-rank perk ceiling.
  const n=Math.max(a.legacy?.[t]||0,1+4*(skill(a,t)-1)/99);
  return ['tip','contest'].includes(profiles[a.i].key)?Math.round(n*profiles[a.i].mul)/profiles[a.i].mul:n
 }
 function work(a){
  const v=snapshotWork(),start=a.start?.day===G.day?a.start:null;
  const at=start?start.at:a.day===G.day?a.at||0:0;
  const report={};
  for(const k of [...metricKeys,'study'])report[k]=Math.max(0,v[k]-(start?.[k]||0));
  report.fame=v.fame-(start?start.fame:G.press.opening);report.rent=G.stats.rent;
  report.late=at>DAY-45;
  return report
 }
 const workHints=['按售出盘数与进货成本率积累','按送达单点和减少流失积累','按进修人数、心愿与高级菜出餐积累','按好评和名气净增积累'];
 function yieldFor(a,s){
  if(s.late)return 0;
  const base=[
   Math.min(12,Math.floor(s.orders/8))+(s.orders>=25&&s.cost<=s.sales*.36?4:0),
   Math.min(12,Math.floor(s.custom/2))+(s.custom>=8&&s.missed*10<=s.guests?4:0),
   Math.min(6,Math.floor(s.hits/3))+Math.min(6,Math.floor(s.premium/2))+Math.min(4,s.study*4),
   Math.min(10,Math.floor(s.likes/2))+Math.min(6,Math.max(0,s.fame))
  ][a.task];
  if(!base)return 0;
  return Math.min(20,base+Math.floor(base*(profiles[a.i].skill[a.task]-1)/16))
 }
 function skillLine(a,t=a.task,member=true){
  const level=skill(a,t),current=thresholds[level-1],next=thresholds[level];
  if(level===100)return '<div class="cn-xp">已达 Lv.100 · 圆满</div>';
  const xp=G.council.training[a.i][t]-current;
  const s=member&&a.task===t?work(a):null;
  const status=!s?'':s.late?' · 明日起算':' · 预计今日 +'+Math.min(cap-G.council.training[a.i][t],yieldFor(a,s));
  return '<div class="cn-xp">职务经验 '+xp+' / '+(next-current)+status+'<div class="cn-track"><i style="width:'+100*xp/(next-current)+'%"></i></div></div>'
 }
  // A former consultant leaves a lasting specialty once service goals have
 // been met. Appointment time prevents last-minute hires farming progress.
 const paths=[
  ['街坊食堂','卖出 50 盘且营业有盈余','食材费 −1%',s=>s.orders>=50&&balance(s)>0],
  ['快转名铺','完成 12 份单点','带速 +0.05 格/秒',s=>s.custom>=12],
  ['匠心厨房','卖出 10 盘高级料理','大赛各轮 +1 分',s=>s.premium>=10],
  ['港城地标','当日名气净增 3，或收获 60 次好评','客流系数 +0.025',s=>s.fame>=3||s.likes>=60],
  ['温情茶屋','送茶 8 次并满足 8 个喜好','每盘小费 +¥5',s=>s.tea>=8&&s.hits>=8]
 ];

 const roots=i=>steps.filter(n=>G.council.progress[i]>=n).length;
 function councilClose(){
  const c=G.council;
  if(c.settled>=G.day)return;
  c.settled=G.day;
  for(const a of c.team){
   const s=work(a),before=skill(a),line=c.training[a.i];
   line[a.task]=Math.min(cap,line[a.task]+yieldFor(a,s));
   const now=skill(a);
   if(now>before){
    const msg=profiles[a.i].name+' · '+duties[a.task][0]+'提升到 Lv.'+now;
    officeNote(msg);dispatch('up',msg)
   }
   if(s.late||!paths[a.i][3](s))continue;
   const e=c.progress[a.i]=Math.min(48,c.progress[a.i]+1);
   if(steps.includes(e)&&e!==c.announced[a.i]){
    c.announced[a.i]=e;
    const line='形成店风「'+paths[a.i][0]+'」· '+stages[roots(a.i)]+'，换顾问后依然保留';
    officeNote(line);dispatch('up',line)
   }
  }
 }
 function pathCard(i){
  const [name,target,award,test]=paths[i],n=G.council.progress[i],rank=roots(i);
  const a=G.council.team.find(x=>x.i===i);
  const s=a&&work(a),state=!s||rank===3?'':s.late?' · 明日起考核':test(s)?' · 今日已达标':' · 今日进行中';
  return '<div class="cn-flavour"><b>'+name+(rank?' · '+stages[rank]:'')+'</b>　'+(rank===3?'已养成':n+' / '+steps[rank]+' 天')+state+
   '<div class="cn-track"><i style="width:'+100*n/(steps[rank]||48)+'%"></i></div><div class="sub">'+(rank<3?target+' · ':'')+'每阶段'+award+'</div></div>'
 }
 function pathList(){
  const show=paths.map((p,i)=>i).filter(i=>G.council.team.some(a=>a.i===i)||G.council.progress[i]);
  return show.length?'<div class="cn-plan"><b>店铺风格</b>　<span class="sub">达标 4、16、48 天养成，换人后保留。签约或调任后重新计算当日表现，打烊前 45 秒内调动从次日算起。</span>'+show.map(pathCard).join('')+'</div>':''
 }
 function councilBonus(key){
  const a=G?.council?.team.find(v=>profiles[v.i].key===key);
  const i=profiles.findIndex(p=>p.key===key);return i<0?0:profiles[i].mul*(roots(i)+(a?strength(a):0))
 }
 function councilLead(i){
  const team=G.council.team;
  const a=team.find(v=>v.i===i)||team[0];
  if(!a)return null;
  const p=profiles[a.i];
  return {...p,index:a.i,portfolios:assigned23(a.i).map(k=>({key:k,name:desks23[k][0],topic:desks23[k][1]})),assignment:duties[a.task][0],focus:duties[a.task][2],lv:skill(a)}
 }
 const perk=(p,n)=>p.bonus+(p.key==='belt'?+(n*p.mul).toFixed(3)+' 格/秒':p.mul<1?+(100*n*p.mul).toFixed(2)+'%':Math.round(n*p.mul));
 function assignment23(key){
  const id=ownerId23(key),team=G.council.team,o=G.office;
  const assigned=councilDecision23(key),policy=assigned?.policy??o.policy;
  const live=o.on&&o.flags[key],title=desks23[key][0];
  const hint=deputyStrategy23(key,policy);
  const why=assigned?assigned.why+' · '+topics23[policy]:'沿用副店长策略';
  const btnFor=(v,label,on)=>'<button class="cn-pick23" data-go="council:route:'+key+':'+v+'" aria-label="'+title+' · '+label+'" aria-pressed="'+on+'">'+label+'</button>';
  return '<article class="cn-decision23"><div class="cn-line23"><b>'+title+'</b><span class="'+(live?'on':'')+'">'+
   (live?'托管中':!o.on?'店长管理':'未授权')+'</span></div>'+
   (team.length?'<div class="cn-switch23">'+btnFor(-1,'不指派',id==null)+team.map(a=>btnFor(a.i,profiles[a.i].name,id===a.i)).join('')+'</div>':'')+
   '<div class="sub">'+(assigned?'<b>'+why+'</b>　':'')+hint+'</div></article>'
 }
 function board23(key,keep=false){
  const team=G.council.team,o=G.office;
  const blocked=!team.length;
  const tab=Math.max(0,deskGroups23.findIndex(([,keys])=>keys.includes(key)));
  const rows=deskGroups23[tab][1],assigned=team.reduce((n,a)=>n+assigned23(a.i).length,0);
  const live=Object.keys(desks23).filter(k=>councilOwner23(k)&&o.on&&o.flags[k]).length;
  let s='<div class="cn-head"><b>顾问分工　'+assigned+' / '+Object.keys(desks23).length+' 项</b><span>'+(o.on?'托管中 · 执行 '+live+' 项':'店长亲管 · 只提供建议')+'</span></div>';
  s+='<div class="row">'+btn('council',blocked?'招聘顾问':'顾问名册')+btn('office','托管授权')+btn('office:log','决策记录')+'</div>';
  if(blocked)s+='<div class="notice">签约顾问后，在下方选择每项决策的负责人。'+(councilSlots()?'已有空席，可以面谈。':'到顾问名册查看首席的开放条件。')+'</div>';
  else{
   s+='<div class="cn-team23">'+team.map(a=>{
    const p=profiles[a.i],n=assigned23(a.i).length;
    return '<button data-go="insight:now:'+a.i+'">'+portrait(p.id,39)+info(p.name,p.style+' · '+n+' 项')+'</button>'
   }).join('')+'</div><div class="sub">点名字切换负责人。一人可管多项，每项只交给一人。选「不指派」时沿用副店长策略。只有开启托管并授权的事项才会执行，预算和预留金不变。</div>'
  }
  s+='<div class="cn-groups23">'+deskGroups23.map(([title,keys],i)=>btn('council:board:'+keys[0],title,i===tab?'mint':'')).join('')+'</div>';
  s+='<div class="cn-list">'+rows.map(assignment23).join('')+'</div>';
  const r=o.log.find(r=>Number.isInteger(r.owner23)&&rows.includes(r.key23)&&profiles[r.owner23]);
  if(r){
   s+='<div class="cn-plan"><b>上次执行 · 第 '+r.day+' 天 · '+profiles[r.owner23].name+'</b><div class="sub">'+esc(r.text)+(r.cost?'　−'+money(r.cost):'')+'</div></div>'
  }
  panel('council','顾问分工','badge,advisor',s,false,keep)
 }
 function assign23(key,id){
  const c=G.council;
  if(!Object.hasOwn(desks23,key)||id!==-1&&!c.team.some(v=>v.i===id))return board23();
  const routes=c.routes23??={};
  if((routes[key]??-1)!==id){
   if(id===-1)delete routes[key];else routes[key]=id;
   const note=desks23[key][0]+(id<0?' · 取消顾问指派':' · 交给'+profiles[id].name);
   officeNote(note);toast(note)
  }
  board23(key,true)
 }
 function summary(i,a){
  const p=profiles[i],t=a?a.task:p.skill.indexOf(Math.max(...p.skill)),v=a||{i,task:t};
  const line=(a?'主职 · ':p.temper+' · 擅长')+duties[t][0]+' Lv.'+skill(v)+' · '+perk(p,strength(v))+(a?skillLine(a)+'分管 '+assigned23(i).length+' 项决策':'');
  return '<div class="cn-card'+(a?' cn-staff':'')+'">'+portrait(p.id,48)+info(p.name+' <small>'+p.style+'</small>',line)+btn('council:view:'+i,a?'调任':money(p.cost)+' 面谈',a?'mint':'')+'</div>'
 }
 function councilPage(){
  const c=G.council,team=c.team,n=councilSlots();
  c.seen=c.unlocked=n;
  let s=officeTabs('council');
  s+='<div class="cn-head"><b>顾问席位　'+team.length+' / '+n+'</b><span>最多两席 · 仅店长可签约</span></div>';
  s+='<div class="row">'+info('经营决策 · 已分管 '+Object.keys(c.routes23||{}).length+' 项',team.length?'分工只由你调整，主职加成不受影响。':'可先查看分工，签约后再指派。')+btn('council:board','分配决策','mint')+'</div>';
  if(n>team.length){
   const first=profiles.find((_,i)=>!team.some(a=>a.i===i));
   s+='<div class="cn-card cn-staff">'+portrait(first.id,45)+info(first.name+' 登门拜访','“'+first.voice+'”')+btn('council:view:'+profiles.indexOf(first),'面谈')+'</div>'
  }
  if(n<2){
   const [day,lv,cash,renown]=gates[n];
   const mark=(v,m,k)=>'<span class="'+(v>=m?'green':'')+'">'+(v>=m?'✓ ':'')+k+'</span>';
   s+='<div class="cn-gate"><b>'+(n?'第二席':'首席')+'开放条件</b>'+mark(G.day,day,'第 '+G.day+' / '+day+' 天')+mark(level(),lv,'店铺 Lv.'+level()+' / '+lv)+mark(fame(),renown,'名气 '+fame()+' / '+renown)+mark(G.career.sales,cash,'累计菜款 '+money(G.career.sales)+' / '+money(cash))+'</div>';
   if(!n)s+='<div class="sub">第二席需第 45 天、Lv.20、名气 250 和累计菜款 '+money(2500000)+'。开放后永久保留。</div>'
  }
  if(c.legacy)s+='<div class="sub">旧合约保留 '+Math.min(c.legacy,2)+' 个席位。'+(c.refund?'超出两席的合约已全额退还 '+money(c.refund)+'。':'')+'</div>';
  if(team.length)s+='<div class="cn-list">'+team.map(a=>summary(a.i,a)).join('')+'</div>';
  s+=pathList();
  s+='<div class="sub">选聘顾问后可查看经营建议。每人有一项独立主职，打烊时按表现积累经验，最高 Lv.100。另可分管多项经营决策。</div>';
  s+='<div class="cn-list">'+profiles.map((_,i)=>team.some(a=>a.i===i)?'':summary(i)).join('')+'</div>';
  panel('council','顾问招聘','badge,advisor',s)
 }
 function meeting(i,t,r,fire=false){
  const p=profiles[i],team=G.council.team,member=team.find(v=>v.i===i),n=councilSlots();
  if(!p)return councilPage();
  const full=!member&&n>0&&team.length===n;
  const old=full&&team.find(a=>a.i===r);
  const a=member||{i,day:G.day};
  if(!duties[t])t=member?member.task:p.skill.indexOf(Math.max(...p.skill));
  const other=team.find(v=>v!==member&&v!==old&&v.task===t);
  let s=officeTabs('council')+'<div class="cn-card cn-staff">'+portrait(p.id,62)+info(p.name+' · '+p.style,p.temper+'　“'+p.voice+'”')+btn('council','返回')+'</div>';
  const preview=[['menu','hire'],['gear','build'],['league','team'],['city','floor'],['hall','fire']][i];
  s+='<div class="cn-plan"><b>决策风格 · 按当前店况预演</b>'+preview.map(key=>{
   const {policy}=decision23(key,i);
   return '<div class="sub">'+desks23[key][0]+' · '+deputyStrategy23(key,policy)+'</div>'
  }).join('')+'</div>';
  s+=pathCard(i);
  if(full){
   s+='<div class="wrap"><b>接替哪位顾问？</b>'+team.map(v=>btn('council:view:'+i+':'+t+':'+v.i,profiles[v.i].name,v===old?'mint':'')).join('')+'</div>'
  }
  s+='<div class="sub">选择主职。主职决定常驻加成，日常决策另外指派。</div><div class="cn-roles">'+duties.map(([name,effect],k)=>{
   const busy=team.find(v=>v.task===k);
   return btn('council:view:'+i+':'+k+':'+r,'<b>'+name+'　Lv.'+skill(a,k)+'</b><small>'+(busy?profiles[busy.i].name+' 在任':'可指派')+'</small>',t===k?'mint':'')
  }).join('')+'</div>';
  s+='<div class="cn-plan"><b>'+duties[t][0]+' · '+duties[t][1]+'</b><div>'+p.style+'专长　'+perk(p,strength(a,t))+'</div>'+skillLine(a,t,!!member)+'<div class="sub">'+workHints[t]+'，每天最多 20 点，最高 Lv.100。'+(a.legacy?'旧合约保留原专长加成下限。':'')+'</div></div>';
  if(member){
   if(fire)s+='<div class="notice">解约将取消该顾问的主职、决策分工及专长。签约费不退，职务经验和已养成的店风会保留。</div><div class="wrap">'+btn('council:view:'+i,'保留合约')+btn('council:release:'+i,'确认解约','primary')+'</div>';
   else s+='<div class="wrap">'+btn('council:fire:'+i,'解约')+btn('insight:now:'+i,'查看建议','mint')+btn('council:board','分配决策')+
    btn('council:assign:'+i+':'+t,t===a.task?'当前任务':other?'与'+profiles[other.i].name+'互换任务':'确认调任','primary',t===a.task)+'</div>'
  }else if(!n)s+='<div class="sub">满足首席条件后，店里会提醒你前来签约。</div>';
  else{
   const warn=full&&!old?'席位已满，请先指定要替换的顾问。':other?'这项工作已有人负责，请选择其他任务。':G.cash<p.cost?'资金还差 '+money(p.cost-G.cash):old?'签约时将解除'+profiles[old.i].name+'的合约并撤回其分工，原费用不退，职务经验保留。':'签约后可免费调任主职，并另外指派经营决策。';
   s+='<div class="sub">'+warn+'</div>'+btn('council:hire:'+i+':'+t+':'+r,(old?'确认更换并签约 ':'确认签约 ')+money(p.cost),'primary',!!(full&&!old||other||G.cash<p.cost))
  }
  panel('council',member?'顾问分工':'顾问面谈','badge,advisor',s)
 }
 function councilAction(code){
  const [root,op,ii,tt,rr]=code.split(':');
  if(root!=='council'&&root!=='advisors')return false;
  const c=G.council,team=c.team,i=+ii,t=+tt,r=rr===undefined?-1:+rr,p=profiles[i];
  if(op==='board'){board23(ii);return true}
  if(op==='route'){assign23(ii,tt?+tt:NaN);return true}
  const member=team.find(a=>a.i===i),other=team.find(a=>a.task===t);
  if(p&&(op==='view'||op==='fire'))meeting(i,t,r,op==='fire');
  else{
   let msg='';
   if(p&&duties[t]&&!member&&op==='hire'){
    const n=councilSlots(),k=team.findIndex(a=>a.i===r);
    if(n>0&&(k<0?team.length<n:team.length===n)&&(!other||other.i===r)&&spend(p.cost)){
     c.unlocked=n;
     if(k>=0)dropRoutes23(r);
     team.splice(k<0?team.length:k,k<0?0:1,{i,task:t,day:G.day,at:G.elapsed,start:snapshotWork()});
     msg=p.name+' 已到任，负责'+duties[t][0]
    }
   }else if(member&&op==='assign'&&duties[t]&&member.task!==t){
    if(other){other.task=member.task;other.start=snapshotWork()}
    member.start=snapshotWork();member.task=t;msg='已调整顾问分工'
   }else if(member&&op==='release'){
    dropRoutes23(i);team.splice(team.indexOf(member),1);
    msg='已与'+p.name+'解约'
   }
   if(msg){G.career.partners=flags(team);dispatch('up',msg)}
   councilPage()
  }
  return true
 }
 Object.assign(globalThis,{councilStatus23,councilOwner23,councilDecision23,pathList,councilClose,councilMigrate,councilStart,councilValid,councilAction,councilPage,councilTick,councilBadge,councilSlots,councilBonus,councilLead})
})();
