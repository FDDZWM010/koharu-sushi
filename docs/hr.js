'use strict';
// Promotions, training and personality belong to the individual, not the
// contract. Only the active roster and their seat in the kitchen are released.
;(()=>{
 const LIMIT=48;
 const own=(g,i)=>Number.isInteger(i)&&i>=0&&i<chefs.length&&!!g.career.staff[i];
 const filled=x=>chefs.map(()=>x);
 function hrStart(g){
  return {former:filled(0),joined:g.career.staff.map(l=>l?1:0),left:filled(0),locked:chefs.map((_,i)=>i<2),log:[]}
 }
 function hrValid(g){
  const h=g.hr;
  const num=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
  const list=(a,test)=>Array.isArray(a)&&a.length===chefs.length&&a.every(test);
  return !!h&&list(h.former,v=>num(v,5))&&list(h.joined,v=>num(v,g.day))&&list(h.left,v=>num(v,g.day))&&list(h.locked,v=>typeof v==='boolean')&&
    Array.isArray(h.log)&&h.log.length<=LIMIT&&h.log.every(l=>l&&num(l.i,chefs.length-1)&&num(l.rank,5)&&l.rank>0&&(l.level===undefined||num(l.level,100))&&num(l.day,g.day)&&l.day>0&&
     ['hire','return','leave'].includes(l.op)&&typeof l.auto==='boolean'&&num(l.price,1e9))
 }
 function record(i,rank,op,price,auto){
  G.hr.log.unshift({day:G.day,i,level:chefLevel(i),rank,op,price,auto:!!auto});
  if(G.hr.log.length>LIMIT)G.hr.log.pop()
 }
 function hrHired(i,price,auto=false){
  if(!own(G,i))return;
  const h=G.hr;
  h.joined[i]=G.day;
  record(i,G.career.staff[i],h.former[i]?'return':'hire',price,auto)
 }
 function hrReason(i,auto=false){
  const c=G.career,h=G.hr;
  if(!own(G,i))return '这位厨师目前不在职。';
  if(G.pending)return '打烊账单已结算，请等下个营业日再办理离职。';
  if(foreignChef(i))return '请先切换到'+(staffFloor(i)+1)+' 楼管理该员工。';
  if(annex.some(a=>a?.service.tickets.some(t=>t.cook===i)))return '其他楼层还有这位厨师的订单。';
  if(c.entry?.chef===i)return '已经报名大赛，请先改派其他厨师或等比赛结束。';
  if(Lab18.chef()===i)return '试作期间保留岗位，完成后再解雇。';
  if(campBusy(i))return '修行期间保留岗位，结业后才能解雇。';
  if(G.service.tickets.some(t=>t.cook===i))return '还有订单没送到，请等本人的订单全部送达。';
  if(auto){
   if(h.locked[i])return '店长已保留这位厨师。';
   if(G.day-h.joined[i]<2)return '入职前两天受保护。';
   if(i===c.chief||cookArea(i)>=0)return '副店长只能解雇待命的非领班厨师。'
  }
  const duty=onDuty().filter(j=>j!==i);
  if(!duty.length)return '店里至少要有一位在岗厨师，请先调入替班。';
  if(!active().some(r=>duty.some(j=>c.staff[j]>=dishRank(r))))return '其他在岗厨师都不会做在售菜，请先换班或调整菜单。';
  return ''
 }
 function successor(i){
  return onDuty().filter(j=>j!==i).sort((a,b)=>G.career.staff[b]-G.career.staff[a]||a-b)[0]
 }
 function hrRelease(i,auto=false){
  if(hrReason(i,auto))return false;
  const c=G.career,h=G.hr,rank=c.staff[i];
  if(c.chief===i)c.chief=successor(i);
  for(const z of allZones())z.crew=z.crew.filter(j=>j!==i);
  if(G.camp.letter?.chef===i)G.camp.letter=null;
  G.stats.exitPay21=(G.stats.exitPay21||0)+Economy21.wage(rank);
  h.former[i]=rank;h.left[i]=G.day;c.staff[i]=0;
  talentDismiss(i);
  record(i,rank,'leave',0,auto);
  // No pending ticket belongs to this cook. Do not restart anyone else's order.
  serviceRefresh();campCheck();
  return true
 }
 function hrLinks(i){
  return own(G,i)?btn('hr:'+i,'雇佣管理'):''
 }
 const face=(i,n=45)=>portrait(chefFace(i),n);
 function history(){
  const h=G.hr,alumni=chefs.map((_,i)=>i).filter(i=>!own(G,i)&&h.former[i]);
  let a='<div class="wrap">'+btn('talent','面试招聘','mint')+btn('crew','职人名册')+btn('talentTeam','带教安排')+'</div>';
  a+='<div class="notice"><b>在职 '+G.career.staff.filter(Boolean).length+' 人　离职 '+alumni.length+' 人</b><p>每次签约付一次费用。离职后保留个人的等级、修行和成长经历，最快两天后可以再次来面试。</p></div>';
  if(alumni.length){
   a+='<b>离职职人</b>';
   for(const i of alumni){
    const day=h.left[i]+2,applicant=G.talent.list.some(q=>q.i===i);
    a+='<div class="item">'+face(i)+info(chefs[i].name+' · Lv.'+chefLevel(i),'第 '+h.left[i]+' 天离职 · '+(applicant?'今日来面试':G.day<day?'最快第 '+day+' 天可再应聘':'等候再次应聘'))+(applicant?btn('talentTalk:'+i,'面谈','mint'):'')+'</div>'
   }
  }
  a+='<b>人事记录 · 最近 '+LIMIT+' 条</b>';
  if(!h.log.length)a+='<div class="sub">入职、返聘和离职后，变动会记录在这里。</div>';
  const text={hire:'签约',return:'返聘',leave:'解雇'};
  for(const v of h.log){
   a+='<div class="item">'+face(v.i,34)+info(chefs[v.i].name+' · Lv.'+(v.level||chefGradeLv(v.rank)),'第 '+v.day+' 天 · '+(v.auto?'副店长代办 · ':'')+text[v.op])+'<b class="sub">'+(v.price?money(v.price):'无费用')+'</b></div>'
  }
  panel('hr','人事记录','talent',a)
 }
 function detail(i,confirm=false){
  const h=G.hr,c=G.career,lock=h.locked[i],area=cookArea(i),name=chefs[i].name;
  const reason=hrReason(i),main=c.chief===i,wage=Economy21.wage(c.staff[i]);
  const shift=i===Lab18.chef()?'试作中':campAway(i)?'外出修行':staffFloor(i)<0?'待命':floorNameFor(i)+' 在岗';
  let a='<div class="box">'+face(i,58)+info(name+' · Lv.'+chefLevel(i)+' '+titles[c.staff[i]],(main?'领班 · ':'')+shift+' · '+esc(talentTrait(i))+'<br>本次在职 '+(G.day-h.joined[i]+1)+' 天 · 日薪 '+money(wage))+'</div>';
  if(confirm&&!reason){
   const others=onDuty().filter(j=>i!==j);
   const unavailable=active().filter(r=>c.staff[i]>=dishRank(r)&&!others.some(j=>c.staff[j]>=dishRank(r))&&area>=0);
   let impacts='';
   if(main)impacts+='<p>由 '+chefs[successor(i)].name+' 接任领班。</p>';
   if(area>=0&&zoneCrew(area).length===1)impacts+='<p class="red">'+sectionName(area)+'会暂时无人值守，本区回转将停供，请及时调入替班。</p>';
   if(unavailable.length)impacts+='<p class="red">暂时无人能做的菜品有 '+unavailable.map(r=>esc(r.name)).join('、')+'。</p>';
   if(G.camp.letter?.chef===i)impacts+='<p>未批的修行申请将撤回。</p>';
   a+='<div class="notice"><b>确定解雇'+name+'？</b>'+impacts+'<p>签约费不退，今天打烊仍需支付 '+money(wage)+' 工资。从明天起每天少支出 '+money(wage)+'。最快第 '+(G.day+2)+' 天可重新应聘。再次录用需重新面试、签约。</p></div>';
   a+='<div class="row">'+btn('hr:'+i,'保留岗位')+btn('hr:release:'+i,'确定解雇','primary')+'</div>'
  }else{
   a+='<div class="notice"><b>副店长的人事权限</b><p>'+(lock?'已锁定岗位。副店长不能解雇这位厨师，你仍可亲自决定。':'开启自动解雇后，副店长只可解雇已满两天、没有工作安排的待命厨师。')+'</p>'+btn('hr:lock:'+i,lock?'解除保护':'保护岗位',lock?'':'mint')+'</div>';
   a+='<div class="wrap">'+btn('talentPlan:'+i,'带教安排')+btn('station','调班')+btn('hr','人事记录')+'</div>';
   a+='<div class="sub">'+(reason||'解雇后保留个人成长经历。下一步会列出对经营的影响。')+'</div>';
   a+='<div class="row">'+btn('talentTeam','在职团队')+btn('hr:confirm:'+i,'解雇…','',!!reason)+'</div>'
  }
  panel('hr',confirm&&!reason?'解除合同':'雇佣管理','talent',a,true)
 }
 function hrAction(code){
  const [key,cmd,target]=code.split(':');if(key!=='hr')return false;
  const i=Number(target??cmd);
  if(!own(G,i))history();
  else if(cmd==='release'){
   if(hrRelease(i)){history();toast(chefs[i].name+' 已离职')}
   else detail(i)
  }else{
   if(cmd==='lock')G.hr.locked[i]=!G.hr.locked[i];
   detail(i,cmd==='confirm')
  }
  return true
 }
 Object.assign(globalThis,{hrStart,hrValid,hrHired,hrReason,hrRelease,hrLinks,hrAction})
})();
