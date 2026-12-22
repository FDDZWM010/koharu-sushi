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
 const gates=[[10,6,350000],[45,20,2500000]];
 const available=g=>gates.filter(([day,lv,s])=>g.day>=day&&g.rep>=levels[lv-1]&&g.career.sales>=s).length;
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
  return {team,training:training(),settled:g.pending?g.day:0,progress:Array(5).fill(0),announced:Array(5).fill(0),unlocked:team.length,seen:team.length,legacy:prior.length,refund}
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
    ['i','task'].every(k=>new Set(team.map(a=>a[k])).size===team.length)&&
    Array.isArray(g.career.partners)&&g.career.partners.length===4&&flags(team).every((f,i)=>f===g.career.partners[i]))
 }
 function councilTick(){
  const c=G.council;
  if(c&&available(G)>c.unlocked){
   c.unlocked=available(G);
   dispatch('up',c.unlocked===1?'顾问招聘开放！到管理室选聘首位顾问。':'第二个顾问席位开放！现在可以分工管理。')
  }
 }
 const councilBadge=()=>Math.max(0,councilSlots()-(G.council?.seen||0));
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
  return {...p,index:a.i,assignment:duties[a.task][0],focus:duties[a.task][2],lv:skill(a)}
 }
 const perk=(p,n)=>p.bonus+(p.key==='belt'?+(n*p.mul).toFixed(3)+' 格/秒':p.mul<1?+(100*n*p.mul).toFixed(2)+'%':Math.round(n*p.mul));
 function summary(i,a){
  const p=profiles[i],t=a?a.task:p.skill.indexOf(Math.max(...p.skill)),v=a||{i,task:t};
  const line=(a?'':p.temper+' · 擅长')+duties[t][0]+' Lv.'+skill(v)+' · '+perk(p,strength(v))+(a?skillLine(a):'');
  return '<div class="cn-card'+(a?' cn-staff':'')+'">'+portrait(p.id,48)+info(p.name+' <small>'+p.style+'</small>',line)+btn('council:view:'+i,a?'调任':money(p.cost)+' 面谈',a?'mint':'')+'</div>'
 }
 function councilPage(){
  const c=G.council,team=c.team,n=councilSlots();
  c.seen=c.unlocked=n;
  let s=officeTabs('council');
  s+='<div class="cn-head"><b>顾问席位　'+team.length+' / '+n+'</b><span>最多两席 · 仅店长可签约</span></div>';
  if(n<2){
   const [day,lv,cash]=gates[n];
   const mark=(v,m,k)=>'<span class="'+(v>=m?'green':'')+'">'+(v>=m?'✓ ':'')+k+'</span>';
   s+='<div class="cn-gate"><b>'+(n?'第二席':'首席')+'开放条件</b>'+mark(G.day,day,'第 '+G.day+' / '+day+' 天')+mark(level(),lv,'店铺 Lv.'+level()+' / '+lv)+mark(G.career.sales,cash,'累计营收 '+money(G.career.sales)+' / '+money(cash))+'</div>'
  }
  if(c.legacy)s+='<div class="sub">旧合约保留 '+Math.min(c.legacy,2)+' 个席位。'+(c.refund?'超出两席的合约已全额退还 '+money(c.refund)+'。':'')+'</div>';
  if(team.length)s+='<div class="cn-list">'+team.map(a=>summary(a.i,a)).join('')+'</div>';
  s+=pathList();
  s+='<div class="sub">选聘顾问后可查看经营建议。每人负责一项不同的工作，每项职务独立练到 Lv.100，打烊时按实际表现结算经验。</div>';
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
  s+=pathCard(i);
  if(full){
   s+='<div class="wrap"><b>接替哪位顾问？</b>'+team.map(v=>btn('council:view:'+i+':'+t+':'+v.i,profiles[v.i].name,v===old?'mint':'')).join('')+'</div>'
  }
  s+='<div class="cn-roles">'+duties.map(([name,effect],k)=>{
   const busy=team.find(v=>v.task===k);
   return btn('council:view:'+i+':'+k+':'+r,'<b>'+name+'　Lv.'+skill(a,k)+'</b><small>'+(busy?profiles[busy.i].name+' 在任':'可指派')+'</small>',t===k?'mint':'')
  }).join('')+'</div>';
  s+='<div class="cn-plan"><b>'+duties[t][0]+' · '+duties[t][1]+'</b><div>'+p.style+'专长　'+perk(p,strength(a,t))+'</div>'+skillLine(a,t,!!member)+'<div class="sub">'+workHints[t]+'，每天最多 20 点，最高 Lv.100。'+(a.legacy?'旧合约保留原专长加成下限。':'')+'</div></div>';
  if(member){
   if(fire)s+='<div class="notice">解约将取消该顾问的任务及专长。签约费不退，职务经验和已养成的店风会保留。</div><div class="wrap">'+btn('council:view:'+i,'保留合约')+btn('council:release:'+i,'确认解约','primary')+'</div>';
   else s+='<div class="wrap">'+btn('council:fire:'+i,'解约')+btn('insight:now:'+i,'查看建议','mint')+
    btn('council:assign:'+i+':'+t,t===a.task?'当前任务':other?'与'+profiles[other.i].name+'互换任务':'确认调任','primary',t===a.task)+'</div>'
  }else if(!n)s+='<div class="sub">满足首席条件后，店里会提醒你前来签约。</div>';
  else{
   const warn=full&&!old?'席位已满，请先指定要替换的顾问。':other?'这项工作已有人负责，请选择其他任务。':G.cash<p.cost?'资金还差 '+money(p.cost-G.cash):old?'签约时将解除'+profiles[old.i].name+'的合约，原费用不退，职务经验保留。':'签约后可随时免费调任。';
   s+='<div class="sub">'+warn+'</div>'+btn('council:hire:'+i+':'+t+':'+r,(old?'确认更换并签约 ':'确认签约 ')+money(p.cost),'primary',!!(full&&!old||other||G.cash<p.cost))
  }
  panel('council',member?'顾问分工':'顾问面谈','badge,advisor',s)
 }
 function councilAction(code){
  const [root,op,ii,tt,rr]=code.split(':');
  if(root!=='council'&&root!=='advisors')return false;
  const c=G.council,team=c.team,i=+ii,t=+tt,r=rr===undefined?-1:+rr,p=profiles[i];
  const member=team.find(a=>a.i===i),other=team.find(a=>a.task===t);
  if(p&&(op==='view'||op==='fire'))meeting(i,t,r,op==='fire');
  else{
   let msg='';
   if(p&&duties[t]&&!member&&op==='hire'){
    const n=councilSlots(),k=team.findIndex(a=>a.i===r);
    if(n>0&&(k<0?team.length<n:team.length===n)&&(!other||other.i===r)&&spend(p.cost)){
     c.unlocked=n;
     team.splice(k<0?team.length:k,k<0?0:1,{i,task:t,day:G.day,at:G.elapsed,start:snapshotWork()});
     msg=p.name+' 已到任，负责'+duties[t][0]
    }
   }else if(member&&op==='assign'&&duties[t]&&member.task!==t){
    if(other){other.task=member.task;other.start=snapshotWork()}
    member.start=snapshotWork();member.task=t;msg='已调整顾问分工'
   }else if(member&&op==='release'){
    team.splice(team.indexOf(member),1);
    msg='已与'+p.name+'解约'
   }
   if(msg){G.career.partners=flags(team);dispatch('up',msg)}
   councilPage()
  }
  return true
 }
 Object.assign(globalThis,{pathList,councilClose,councilMigrate,councilStart,councilValid,councilAction,councilPage,councilTick,councilBadge,councilSlots,councilBonus,councilLead})
})();
