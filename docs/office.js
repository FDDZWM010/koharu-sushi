'use strict';
// Only the manager spends money. This screen changes permissions and budget
// indices without clearing the day's spending or replaying earlier decisions.
;(()=>{
 const guidance=[
  '减少非必要开销，缺少人手才招聘，少做试验菜单。',
  '看等候、客流和盈利表现，轮流带教，按需投放广告。',
  '尽早升级设备、培养主力和争取地皮。仍遵守授权与预算。'
 ];
 const caution={
  build:'副店长会在达到等级与累计营业额要求后，按客流与策略购买新地块或扩建已有楼层。地价和工程款计入当日预算，施工后日租上升。',
  upstairs:'允许副店长在昨日盈利、客流旺盛且有厨师可调动时加盖新楼层。每日最多加盖一层，固定开支增加，完工后无法拆除。每次都受当天预算和现金预留限制。',
  fire:'副店长可以解雇多余的待命厨师。你可先在雇佣管理中保护想留住的员工。关闭权限不会自动召回已经离职的人。',
  redraw:'副店长可以用分区模板重排回路。重排会覆盖原本的手绘路线，关闭权限也不会恢复原图。'
 };
 function officeTabs(tab='deputy'){
  return '<div class="of-tabs">'+[['council','顾问招聘','council'],['insight','经营建议','insight'],['deputy','副店长','office'],['log','托管日志','office:log']].map(([id,label,go])=>btn(go,label,id===tab?'mint':'')).join('')+'</div>'
 }
 function hero(){
  const o=G.office,active=o.on,now=officeRules.filter(([k])=>o.flags[k]).length;
  const message=deputyVoice23(),tip=o.log.find(l=>l.day===G.day&&l.key23);
  return '<section class="of-hero'+(active?' of-duty':'')+'">'+portrait(53,59)+'<div class="fill"><b>小野 晴</b> <span class="tag">'+(active?'值班中':'待命')+'</span><div class="sub">细心务实 · 授权 '+now+'/'+officeRules.length+'</div></div>'+
    btn('office:toggle',active?'收回管理权':'交给副店长',active?'primary':'mint')+'</section>'+
    '<div class="of-voice23">「'+message+'」'+(active&&paused?'<b> 游戏已暂停，继续营业后执行。</b>':'')+'</div>'+
    (active&&tip?'<div class="of-last23"><b>'+visitClock(tip.at)+' · '+esc(tip.by23||'小野 晴')+'</b> '+esc(tip.text)+'</div>':'')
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
   const advisor=typeof councilDecision23==='function'?councilDecision23(k):null;
   const strategy=deputyStrategy23(k,advisor?.policy??o.policy);
   const by=advisor?esc(advisor.name)+'决定':'小野决定';
   const who=strategy?'<small class="of-by23">'+(enabled?by+' · '+strategy:advisor?'已分派给 '+esc(advisor.name)+' · 暂不执行':'由店长处理')+'</small>':'';
   return '<button class="of-switch'+(enabled?' of-yes':'')+'" role="switch" aria-checked="'+enabled+'" aria-label="'+name+'" data-go="office:flag:'+k+'"><span class="fill"><b class="'+(caution[k]?'red':'')+'">'+name+'</b><small>'+hint+'</small>'+who+'</span><span class="of-toggle">'+(enabled?'开':'关')+'</span></button>'
  });
  return '<div class="of-switches">'+out.join('')+'</div>'
 }
 function strategy(){
  const o=G.office;
  return '<div class="of-plan">'+managementStyle23.map((title,i)=>'<button class="action '+(o.policy===i?'mint':'')+'" aria-pressed="'+(o.policy===i)+'" data-go="office:policy:'+i+'">'+(o.policy===i?'✓ ':'')+title+'</button>').join('')+'</div><div class="sub">'+guidance[o.policy]+' 切换策略不改预算和顾问分工。</div>'
 }
 function brief(){
  const o=G.office;
  const risky=['build','upstairs','fire','redraw'].filter(k=>o.flags[k]).map(k=>officeRules.find(r=>r[0]===k)[1]);
  const assigned=officeRules.filter(([k])=>o.flags[k]&&typeof councilOwner23==='function'&&councilOwner23(k)).length;
  const away=o.flags.away?'离店补算最多 3 天':'离店不补算';
  return '<div class="of-brief23"><b>'+(o.on?'今天值班':'交班预览')+' · '+managementStyle23[o.policy]+' · 每日上限 '+money(budgets[o.limit])+'</b>'+
   '<small>'+away+' · '+(o.flags.next?'连续营业':'打烊后等你开店')+' · 顾问分管 '+assigned+' 项</small>'+
   (risky.length?'<small class="red">已授权 '+risky.join('、')+'</small>':'')+
   '<button class="action" data-go="office:rules">调整授权</button></div>'
 }
 function officePage(keep=false){
  const a=officeTabs()+hero()+brief()+strategy()+wallet()+'<div id="ofRules23" class="row"><b>工作授权</b>'+btn('council:board','顾问分工')+btn('office:log','值班日志')+'</div>'+
   '<div class="sub">默认由你经营。交班后，小野只执行已开启的事务。已分派的事务听顾问安排，其他事务按上方策略处理。全店共用预算，顾问的招聘和分工由你决定。</div>'+
   '<div class="sub">收回管理权会立即停止自动决策和离店补算，保留已有操作、授权和今日支出。</div>'+switches();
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
    const role=r.key23?'<small class="of-by23">'+esc(r.by23||'小野 晴')+' · '+managementStyle23[r.policy23]+(r.why23?' · '+esc(r.why23):'')+'</small>':'';
    a+='<div class="of-entry"><small>'+visitClock(r.at)+'</small><span>'+role+esc(r.text)+'</span>'+(r.cost?'<b>−'+money(r.cost)+'</b>':'')+'</div>'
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
  else if(op==='rules'){
   const box=$('body'),target=$('ofRules23');
   if(target)box.scrollTop+=target.getBoundingClientRect().top-box.getBoundingClientRect().top-12
  }
  else if(op==='toggle'){
   o.on=!o.on;o.last=0;
   if(o.on){o.due=0;o.done.cycle=0;o.done.run1=o.done.run2=0}
   const note=o.on?'小野开始值班 · '+managementStyle23[o.policy]+'经营':'店长已接管，停止托管';
   officeNote(note);dismiss();toast(note)
  }else if(op==='policy'&&['0','1','2'].includes(k)){
   const name=managementStyle23[+k];
   if(o.policy!==+k){
    o.policy=+k;
    if(o.on)officeNote('切换到'+name+'策略，每日预算 '+money(budgets[o.limit])+'，预留 '+money(floats[o.floor]))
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
