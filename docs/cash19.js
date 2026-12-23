'use strict';
// One register crew on each floor. The guest and cashier share one clock
// until the transaction is settled and recorded by collect18.
const Cash19=(()=>{
 const profiles=[
  ['小春',15,'耐心',5,5,6],['和也',7,'利落',8,5,4],['晴香',0,'细心',5,8,5],
  ['小桃',12,'爱笑',4,6,9],['直树',21,'专注',7,8,4],['小葵',4,'活泼',8,4,7],
  ['绫乃',18,'稳重',6,9,6],['健一',1,'随和',6,6,8],['阿雪',9,'爽快',9,6,6]
 ];
 function applicant(id,level=1){
  const [name,face,style,speed,care,heart]=profiles[id];
  return {id,name,face,style,speed,care,heart,level,xp:0,tired:0,served:0,total:0,today:0,trained:0}
 }
 function init(){
  return G.service.desk19??={team:[applicant(floorNo)],active:floorNo,rotate:false,pay:0,last:null,peak:0}
 }
 const current=d=>d.team.find(p=>p.id===d.active);
 function person(slot){
  if(!G?.service||slot!=null&&G.props[slot]!=='till')return null;
  return current(init())
 }
 const phase=(g,t=simTime)=>clamp(Number.isFinite(g.checkoutAt)?(t-g.checkoutAt)/(g.span19||2.8):1-(g.checkoutLeft||0)/(g.span19||2.8),0,1);
 const need=p=>14+p.level*4+Math.floor(p.level*p.level/25);
 const skill=(p,k)=>p[k]+Math.floor((p.level-1)/3);
 const wage=p=>800+20*(p.speed+p.care+p.heart-16)+10*(p.level-1);
 const baseSeconds=(p,n)=>replayLayout19()?4.2:Math.round(100*clamp(4.95-.16*skill(p,'speed')+.075*Math.max(0,n-1)*(1-Math.min(.85,skill(p,'care')/35))+p.tired*.012,2.95,6.8))/100;
 function seconds(p,n){
  // The first, guided transaction retains its original full-length animation.
  if(inLesson()||replayLayout19()&&!p.served)return baseSeconds(p,n);
  const skillRate=replayLayout19()?clamp(1+(skill(p,'speed')-5)*.025-p.tired*.001,.88,1.22):1;
  return Math.round(100*clamp(baseSeconds(p,n)/skillRate/Team23.cashRate(p),2.95,6.8))/100
 }
 function begin(g){
  const p=person(),span=seconds(p,g.count);
  Object.assign(g,{state:'checkout',act:'checkout',checkoutAt:simTime,checkoutLeft:span,span19:span,clerk19:p.id,flash:0})
 }
 function gain(p,n){
  if(p.level>=100)return;
  p.xp+=n;
  while(p.level<100&&p.xp>=need(p)){p.xp-=need(p);p.level++}
  if(p.level===100)p.xp=0
 }
 function credit(g,bill){
  const d=init(),p=d.team.find(p=>p.id===g.clerk19)||current(d);
  const wait=Math.max(0,(g.checkoutAt??simTime)-(g.waitLine19??g.checkoutAt??simTime));
  const closing=g.state!=='checkout'||g.checkoutLeft>0;
  g.paid19={name:p.name,id:p.id,tolerance:2+skill(p,'heart')*.65,wait:Math.round(wait*10)/10,closing,span:closing?0:g.span19||2.8};
  d.last={...g.paid19,sales:bill.sales+bill.tips,count:g.count,coins:bill.plates+bill.bonus};
  p.served++;p.today++;p.total+=bill.sales+bill.tips;
  if(!closing){
   p.tired=Math.min(100,p.tired+Math.max(3,7-skill(p,'care')*.25)*Team23.cashEffort(p));gain(p,1+Number(g.count>=3));
   Team23.cashierPaid(p,g,wait)
  }
  G.stats.cashBills19=(G.stats.cashBills19||0)+1;
  if(!closing&&wait<g.paid19.tolerance)G.stats.fast19=(G.stats.fast19||0)+1
 }
 function tick(dt){
  const d=init(),busy=guests.some(g=>g.state==='checkout'),queue=guests.filter(g=>g.state==='tillLine').length;
  d.peak=Math.max(d.peak,queue);
  for(const p of d.team)if(p.id!==d.active||!busy)p.tired=Math.max(0,p.tired-dt*(p.id!==d.active?1.1:.12));
  if(!busy&&d.rotate&&current(d).tired>=55){
   const alt=d.team.find(p=>p.id!==d.active&&p.tired<20);
   if(alt)d.active=alt.id
  }
 }
 function morning(){
  const d=init();d.peak=0;d.pay=0;
  for(const p of d.team){p.tired=0;p.today=0}
 }
 function fees(t){
  const d=t.service.desk19;
  const upkeep=Object.values(t.props).includes('till')?400:0;
  const machines=Object.values(t.props).filter(k=>k==='soda').length*200;
  const payroll=d?d.pay+d.team.reduce((a,p)=>a+wage(p),0):0;
  return {upkeep,payroll,machines,total:upkeep+payroll+machines}
 }
 function mini(){
  const p=person(),d=init();
  return '<div class="r17-mini">'+portrait(p.face,40)+info((floorNo+1)+' 楼前台 · '+p.name+(replayLayout19()?'':' Lv.'+p.level),'已收 '+p.today+' 桌　排队峰值 '+d.peak+' 人')+btn('cash19',replayLayout19()?'查看前台':'收银排班','mint')+'</div>'
 }
 function staff(p,d){
  const on=p.id===d.active;
  return '<article class="cash19staff '+(on?'on':'')+'"><div class="row">'+portrait(p.face,48)+info(p.name+'　Lv.'+p.level+' · '+p.style,'日薪 '+money(wage(p))+'　今日 '+p.today+' 桌')+'<b>'+(on?'当班':'休息')+'</b></div>'+
   '<div>速度 '+skill(p,'speed')+'　细心 '+skill(p,'care')+'　耐心 '+skill(p,'heart')+'</div>'+
   '<div class="sub">疲劳 '+Math.ceil(p.tired)+'%　'+(p.level<100?'经验 '+p.xp+' / '+need(p):'满级')+'　累计 '+p.served+' 桌</div><div class="wrap">'+
   btn('team23:clerk:'+p.id,'听听心声')+(on?'':btn('cash19:shift:'+p.id,'换班','mint'))+btn('cash19:train:'+p.id,p.trained===G.day?'今日已练习':'练习核账 '+money(300),'',p.level>=100||p.trained===G.day)+
   btn('cash19:ask:'+p.id,'解雇','',d.team.length<2)+'</div></article>'
 }
 function candidate(){
  const d=init(),ids=[floorNo,3+floorNo,6+floorNo].filter(id=>!d.team.some(p=>p.id===id));
  return applicant(ids[(G.day-1)%ids.length],Math.min(70,1+Math.floor((level()-1)/3)))
 }
 function page(showStaff=false){
  const d=init(),p=current(d),last=d.last,g=guests.find(v=>v.state==='checkout'),q=guests.filter(v=>v.state==='tillLine').length;
  const recent=last?row('最近收款 · '+last.count+' 盘',money(last.sales)+'　币 +'+last.coins):'';
  if(replayLayout19()&&!showStaff){
   const paper='<div class="c19paper"><div class="row"><b>前台</b><span>维护费　'+money(400)+' · 日薪 '+money(wage(p))+'</span></div><canvas id="deskModel19" width="440" height="226" aria-label="前台和收银员"></canvas><p>顾客会支付钱款<br>根据餐饮内容可以获得<span>寿司硬币</span></p></div>';
   panel('cash19','设施信息 1/1','ledger','<section class="m19retro">'+paper+recent+'<div class="wrap">'+btn('team23:clerk:'+p.id,p.name+'的心声','mint')+btn('cash19:staff','收银排班')+'</div><div class="m19bar"><button data-go="receipt17">小票</button><button data-go="close">返回</button></div></section>',true);
   const c=$('deskModel19');if(!c?.getContext)return;
   const b=new ModelBuilder(),m=new ModelBuilder();b.reset();b.box(0,-.13,0,12,.22,12,'#fffaef');m.reset();modelProp(m,{type:'till'},.2);
   const v=solidView.project({x:0,z:0,yaw:-Math.PI*.24,tilt:.48,scale:144,sy:0},c.width,c.height,false);
   solidView.render(c.getContext('2d'),b.finish(),m.finish(),v,'cash19card');return
  }
  const state=g?['核对餐盘','按键计价','接过付款','打印小票','递票致谢'][Math.min(4,Math.floor(phase(g)*5))]:q?'请下一位':'等待结账';
  let html='<div class="cash19"><div class="cash19head">'+prop('till',70)+info('前台　'+(floorNo+1)+' 楼 · '+p.name,state+'　排队 '+q+' 人<br>维护费 '+money(400)+' / 日　每桌约 '+seconds(p,2).toFixed(1)+' 秒')+'</div>'+
   (g?row('正在结账 · '+esc(dinerName(g.id)),g.count+' 盘　'+money(g.tip)):'')+recent+
   '<div class="wrap">'+btn('receipt17','小票簿')+btn('ledger','营业账本')+btn('cash19:auto','自动轮班 '+(d.rotate?'开':'关'),d.rotate?'mint':'',d.team.length<2)+'</div>'+
   d.team.map(x=>staff(x,d)).join('');
  if(d.team.length<2){
   const a=candidate();
   html+='<article class="cash19staff"><div class="row">'+portrait(a.face,44)+info('今日应聘 · '+a.name+' Lv.'+a.level,a.style+'　日薪 '+money(wage(a)))+btn('cash19:hire:'+a.id,'招聘 '+money(800),'mint',G.cash<800)+'</div></article>'
  }
  html+='<details class="notice"><summary>收银和换班规则</summary>用餐时逐盘记账，结清后入账并发放寿司币。打烊时由当班人统一清账。<br>收银速度决定结账用时，细心减少核对时间和疲劳，耐心缓和排队对评价的影响。每升三级，各项能力加一。<br>每层保留 1 至 2 名收银员。开启轮班后，疲劳达到 55% 时，疲劳低于 20% 的替班会在两单之间接班。解雇当天仍支付一次日薪。</details></div>';
  panel('cash19','前台 · 收银员','ledger',html,true)
 }
 function action(code){
  const [,op,k]=code.split(':'),d=init(),id=+k,p=d.team.find(v=>v.id===id);
  if(!op||G.pending)return page();
  if(op==='hire'&&d.team.length<2){
   const a=candidate();if(id!==a.id||!spend(800))return;
   d.team.push(a);d.rotate=true
  }else if(op==='auto'&&d.team.length>1)d.rotate=!d.rotate;
  else if(p){
   if(op==='train'&&p.level<100&&p.trained!==G.day){
    if(!spend(300))return;p.trained=G.day;gain(p,6)
   }else if(d.team.length>1){
    if(guests.some(g=>g.state==='checkout')&&(op==='shift'||p.id===d.active)){toast('请等这笔账结清后再换班');return}
    if(op==='shift')d.active=p.id;
    if(op==='ask')return panel('cash19','确认解雇','ledger','<div class="notice">'+p.name+' 将离开前台，今日工资 '+money(wage(p))+' 将在打烊时支付。</div><div class="wrap">'+btn('cash19','返回')+btn('cash19:fire:'+p.id,'确认解雇','primary')+'</div>',true);
    if(op==='fire'){d.pay+=wage(p);d.team=d.team.filter(x=>x!==p);d.active=d.team[0].id;d.rotate=false}
   }
  }
  page(true)
 }
 function valid(s){
  const safe=v=>Number.isSafeInteger(v)&&v>=0;
  return [s.G,...(s.tower?.other||[])].filter(Boolean).every(t=>{
   const d=t.service?.desk19;
   if(!d)return d===undefined;
   if(!Array.isArray(d.team)||![1,2].includes(d.team.length)||!safe(d.pay)||!safe(d.peak)||typeof d.rotate!=='boolean'||!d.team.every(p=>{
    if(!p||!safe(p.id)||!profiles[p.id])return false;
    const a=applicant(p.id);
    return ['name','face','style','speed','care','heart'].every(k=>p[k]===a[k])&&[p.level,p.xp,p.today,p.total,p.served,p.trained].every(safe)&&p.level>0&&p.level<=100&&p.xp<need(p)&&Number.isFinite(p.tired)&&p.tired>=0&&p.tired<=100
   })||!current(d)||new Set(d.team.map(p=>p.id)).size!==d.team.length)return false;
   if(d.last&&(!safe(d.last.id)||!profiles[d.last.id]||profiles[d.last.id][0]!==d.last.name||![d.last.sales,d.last.count,d.last.coins].every(safe)))return false;
   return (t===s.G?s.guests:t.guests).every(g=>g.state!=='checkout'||g.span19==null||Number.isFinite(g.span19)&&g.span19>=2.95&&g.span19<=6.8&&g.checkoutLeft<=g.span19&&g.clerk19===d.active)
  })
 }
 const rating=t=>!replayLayout19()&&t.paid19&&t.paid19.wait>(t.paid19.tolerance??5.9)?1:0;
 return {init,person,phase,begin,credit,tick,morning,fees,mini,page,action,valid,rating}
})();
