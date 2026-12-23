'use strict';
// Only the manager spends money. This screen changes permissions and budget
// indices without clearing the day's spending or replaying earlier decisions.
;(()=>{
 const presets=[
  ['节约',1,2,'多留周转金，有空座时只投短期网络广告。'],
  ['均衡',2,1,'先照顾厨房和出餐，客流稳定后再扩建。'],
  ['扩张',4,1,'优先争取新地皮和工位，条件合适时联合推广。']
 ];
 const caution={
  upstairs:'允许副店长在昨日盈利、客流旺盛且有厨师可调动时加盖新楼层。每日最多加盖一层，固定开支增加，完工后无法拆除。每次都受当天预算和现金预留限制。',
  fire:'副店长可以解雇多余的待命厨师。你可先在雇佣管理中保护想留住的员工。关闭权限不会自动召回已经离职的人。',
  redraw:'副店长可以用分区模板重排回路。重排会覆盖原本的手绘路线，关闭权限也不会恢复原图。'
 };
 function officeTabs(tab='deputy'){
  return '<div class="of-tabs">'+[['council','顾问招聘','council'],['insight','经营建议','insight'],['deputy','副店长','office'],['log','托管日志','office:log']].map(([id,label,go])=>btn(go,label,id===tab?'mint':'')).join('')+'</div>'
 }
 function hero(){
  const o=G.office,active=o.on,now=officeRules.filter(([k])=>o.flags[k]).length;
  return '<section class="of-hero'+(active?' of-duty':'')+'">'+portrait(53,59)+'<div class="fill"><b>小野 晴</b> <span class="tag">'+(active?'托管中':'待命')+'</span><div class="sub">已授权 '+now+' / '+officeRules.length+' 项工作</div></div>'+btn('office:toggle',active?'我来接管':'开始托管',active?'primary':'mint')+'</section>'
 }
 function control(key,label,choices){
  const index=G.office[key],a=choices[index];
  return '<div class="of-dial"><span>'+label+'</span><div><button class="action" data-go="office:'+key+':'+(index-1)+'" aria-label="降低'+label+'" '+(!index?'disabled':'')+'>−</button><b>'+money(a)+'</b><button class="action" data-go="office:'+key+':'+(index+1)+'" aria-label="提高'+label+'" '+(index===choices.length-1?'disabled':'')+'>＋</button></div></div>'
 }
 function wallet(){
  const o=G.office,room=officeRoom(),limit=budgets[o.limit],cash=G.cash;
  const remaining=limit-o.spent;
  const tip=limit===0?'预算为零，只办理不花钱的事项。':remaining<=0?'今日托管预算已用完，次日恢复。':!room?'现金不足以覆盖预留额和固定开支，暂不采购。':'副店长会先留足固定开支和备用金，手动消费不受限。';
  return '<section class="of-wallet"><div class="of-balance"><span>现金 <b>'+money(cash)+'</b></span><span>固定开支 <b>'+money(rent())+'</b></span><span>可支出 <b>'+money(room)+'</b></span></div><div class="of-controls">'+control('limit','每日预算',budgets)+control('floor','现金预留',floats)+'</div><div class="of-used"><small>今日托管已花 '+money(o.spent)+'</small><span><i style="width:'+Math.min(100,100*o.spent/Math.max(1,limit))+'%"></i></span></div><div class="sub">'+tip+'</div></section>'
 }
 function ruleName(k,label,text){
  return k==='league'?['参赛与领奖','安排参赛厨师和菜品、领取经营奖励']:[label,text]
 }
 function switches(){
  const o=G.office;
  const out=officeRules.map(([k,label,text])=>{
   const [name,hint]=ruleName(k,label,text),enabled=o.flags[k];
   return '<button class="of-switch'+(enabled?' of-yes':'')+'" role="switch" aria-checked="'+enabled+'" aria-label="'+name+'" data-go="office:flag:'+k+'"><span class="fill"><b class="'+(caution[k]?'red':'')+'">'+name+'</b><small>'+hint+'</small></span><span class="of-toggle">'+(enabled?'开':'关')+'</span></button>'
  });
  return '<div class="of-switches">'+out.join('')+'</div>'
 }
 function strategy(){
  const o=G.office;
  return '<div class="of-plan">'+presets.map(([title],i)=>btn('office:policy:'+i,title,o.policy===i?'mint':'')).join('')+'</div><div class="sub">'+presets[o.policy][3]+' 切换策略会套用预设预算，可再微调。</div>'
 }
 function officePage(keep=false){
  const o=G.office;
  const a=officeTabs()+hero()+strategy()+wallet()+'<div class="row"><b>工作授权</b>'+btn('office:log','查看托管日志')+'</div><div class="sub">副店长根据店内数据在本地决策。各层共用每日预算。加盖、重排和解雇需单独授权，顾问由你亲自选聘。</div>'+switches()+
   '<div class="row"><span class="sub">'+(o.on?'接管后保留预算和授权，停止自动决策。':'开始托管后，可随时回来接管。')+'</span>'+btn('office:toggle',o.on?'我来接管':'开始托管',o.on?'primary':'mint')+'</div>';
  panel('office','副店长值班室','office',a,false,keep)
 }
 function history(){
  const o=G.office;
  let a=officeTabs('log')+hero()+'<div class="row"><b>今日托管支出　'+money(o.spent)+'</b>'+btn('office','调整授权')+'</div>';
  if(!o.log.length)a+='<div class="notice">开始托管后，小野会记下主要决定、支出和每日结算。最近 90 条记录会随进度保存。</div>';
  else{
   let last=-1;
   a+='<div class="of-journal">';
   for(const r of o.log){
    if(r.day!==last){last=r.day;a+='<div class="of-day">第 '+last+' 天</div>'}
    a+='<div class="of-entry"><small>'+visitClock(r.at)+'</small><span>'+esc(r.text)+'</span>'+(r.cost?'<b>−'+money(r.cost)+'</b>':'')+'</div>'
   }
   a+='</div><div class="sub">保留最近 90 条托管记录。</div>'
  }
  panel('office','托管日志','office',a)
 }
 function allow(k,on){
  const o=G.office,rule=officeRules.find(v=>v[0]===k);
  if(!rule)return;
  o.flags[k]=on;
  if(o.on||caution[k])officeNote((on?'已授权':'已关闭')+' · '+ruleName(...rule)[0]);
  officePage(true)
 }
 function officeAction(code){
  const [prefix,op,k]=code.split(':'),o=G.office;
  if(prefix!=='office')return false;
  if(!o||G.pending)return true;
  if(op==='log')history();
  else if(op==='toggle'){
   o.on=!o.on;o.last=0;
   if(o.on){o.due=0;o.done.cycle=0}
   const note=o.on?'小野开始值班 · '+presets[o.policy][0]+'经营':'店长已接管，停止托管';
   officeNote(note);dismiss();toast(note)
  }else if(op==='policy'&&['0','1','2'].includes(k)){
   const [name,limit,floor]=presets[+k];
   if(o.policy!==+k){
    o.policy=+k;o.limit=limit;o.floor=floor;
    if(o.on)officeNote('切换到'+name+'策略，每日预算 '+money(budgets[limit])+'，预留 '+money(floats[floor]))
   }
   officePage(true)
  }else if((op==='floor'||op==='limit')&&Number.isInteger(+k)&&(op==='floor'?floats:budgets)[+k]!=null){
   o[op]=+k;officePage(true)
  }else if(op==='flag'&&officeRules.some(v=>v[0]===k)){
   if(!o.flags[k]&&caution[k]){
    const name=officeRules.find(v=>v[0]===k)[1];
    panel('office','授权'+name,'office','<div class="box">'+portrait(53,55)+info(name,caution[k])+'</div><div class="row">'+btn('office','先不授权')+btn('office:allow:'+k,'允许'+name,'primary')+'</div>',true)
   }else allow(k,!o.flags[k])
  }else if(op==='allow'&&Object.hasOwn(caution,k))allow(k,true);
  else officePage();
  return true
 }
 Object.assign(globalThis,{officeTabs,officePage,officeAction})
})();
