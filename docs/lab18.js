'use strict';
// The shop has one development counter, shared across shifts. A chef keeps
// their post reserved while researching, like an off-site training session.
facilities.lab18=['寿司研究台',2500,'限定 1 台 · 指派师傅试作新品，完成后每盘另有收益'];
const Lab18=(()=>{
 const same=(a,b)=>a.fish===b.fish&&a.base===b.base&&a.extra===b.extra;
 const known=r=>G.recipes.find(p=>same(r,p));
 const owner=()=>annex.findIndex((_,i)=>Object.values(atLevel(i).props).includes('lab18'));
 const chef=()=>G?.lab18?.left>0?G.lab18.chef:-1;
 const status=()=>!G?.lab18||G.lab18.floor!==floorNo?'idle':G.lab18.left>0?'working':'ready';
 const recipe=()=>G?.lab18||null;
 const inc=(r,i)=>10+5*Math.floor(chefSkills(i)[1]/25)+(chefs[i].special===r.base?10:0);
 const duration=(r,i)=>Math.max(11,27+dishRank(r)*4-Math.floor(chefSkills(i)[0]/6)-(chefs[i].special===r.base?4:0));
 const cost=r=>5+dishRank(r)*3;
 const ix=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<max;
 function valid(s){
  const g=s.G,p=g.lab18;
  if(g.labBuild18!==undefined&&!(Number.isFinite(g.labBuild18)&&g.labBuild18>=0&&g.labBuild18<=10))return false;
  if(g.recipes?.some(r=>r?.artisan18!==undefined&&!ix(r.artisan18,41)))return false;
  if(p===undefined)return true;
  const site=p&&((s.tower?.index??0)===p.floor?g:s.tower?.other?.[p.floor]);
  return !!site&&Object.values(site.props||{}).includes('lab18')&&ix(p.floor,3)&&ix(p.chef,chefs.length)&&
   (!p.left||g.career.staff[p.chef]>0)&&ix(p.fish,10)&&ix(p.base,3)&&ix(p.extra,5)&&
   Number.isFinite(p.left)&&p.left>=0&&p.left<=p.span&&ix(p.span,60)&&p.span>0&&ix(p.tip,41)
 }
 function tick(dt){
  if(G.labBuild18){
   G.labBuild18=Math.max(0,G.labBuild18-dt);
   if(!G.labBuild18)dispatch('up','研究台落成！在「菜单」中选一位师傅试作。')
  }
  const p=G.lab18;
  if(!p?.left||p.floor!==floorNo)return;
  p.left=Math.max(0,p.left-dt);
  if(!p.left){serviceRefresh();dispatch('up',chefs[p.chef].name+' 完成试作，去菜单品尝新品！')}
 }
 function blocked(r,i){
  if(G.career.staff[i]<dishRank(r))return '需要 Lv.'+dishNeed(r);
  if(foreignChef(i))return '在其他楼层';
  if(G.career.entry?.chef===i)return '备赛中';
  if(campBusy(i))return '修行中';
  if(!canStudy(i))return '需留人出餐';
  if(G.service.tickets.some(t=>t.cook===i&&['prep','ready'].includes(t.step)))return '正在做单点';
  return ''
 }
 const code=r=>[r.fish,r.base,r.extra].join(':');
 // Suggest one unlearned combination per unlocked ingredient. A player can
 // send any other combination from the regular editor to the same counter.
 function ideas(){
  const out=[];
  for(let f=0;f<10;f++)if(fishOpen(f)){
   const options=[];
   for(let b=0;b<3;b++)for(let e=0;e<5;e++){
    const r=makeRecipe(f,b,e);if(!known(r))options.push(r)
   }
   const score=r=>r.taste+Number(G.career.staff.some(n=>n>=dishRank(r)))*100+(dishRank(r)===1?6:0);
   options.sort((a,b)=>score(b)-score(a));if(options.length)out.push(options[0])
  }
  return out
 }
 function mini(){
  const p=G.lab18,loc=owner();
  const label=p?(p.left?chefs[p.chef].name+' 试作中 · 余 '+Math.ceil(p.left)+' 秒':'试作完成 · 领取菜谱'):
   loc<0?'全店可建 1 台，试作后每盘有额外收入':G.labBuild18?'施工中 · 余 '+Math.ceil(G.labBuild18)+' 秒':(loc+1)+' 楼 · 可派人试作';
  return '<div class="r17-mini">'+(p?food(p,40):prop('lab18',39))+info('寿司研究台 · '+G.tokens18+' 寿司币',label)+btn('lab18',p&&!p.left?'品尝':'试作',p&&!p.left?'primary':'mint')+'</div>'
 }
 function header(){
  const loc=owner(),s=G.lab18,slot=Object.values(G.props).indexOf('lab18');
  return '<div class="sr-hero"><div class="sr-stage"><canvas width="212" height="184" id="srModel" aria-label="寿司研究台"></canvas>'+
   '<div><button id="srPrev" aria-label="向左旋转">◀</button><span>旋转</span><button id="srNext" aria-label="向右旋转">▶</button></div></div>'+
   '<div class="sr-spec"><small>'+(loc<0?'全店限建一台':(loc+1)+' 楼 · '+(s?s.left?'试作中':'待品尝':G.labBuild18?'施工中':'空闲'))+'</small><b>寿司研究台</b>'+
   '<div>用寿司币换取食材，派一位师傅试作。完成后师傅自动归队，新品每盘有额外收入。</div><strong>'+G.tokens18+' 寿司币</strong></div></div>'+
   '<div class="row">'+btn('menu','回到菜单')+(loc<0?btn('buy:lab18','建造 '+money(furnishCost(facilities.lab18[1])),'primary',G.cash<furnishCost(facilities.lab18[1])):
    slot>=0?btn('move:'+Object.keys(G.props)[slot],'移动研究台','mint'):btn('tower','查看楼层','mint'))+'</div>'
 }
 function page(r){
  if(G.pending)return;
  const loc=owner(),p=G.lab18;
  let out=header();
  if(p){
   const d=makeRecipe(p.fish,p.base,p.extra);
   out+='<div class="box">'+food(d,74)+info(esc(d.name),chefs[p.chef].name+' · 风味 '+d.taste+' · 每盘另加 '+money(p.tip))+'</div>';
   if(p.left)out+='<div class="notice"><b>试作还需 '+Math.ceil(p.left)+' 秒</b><p>营业时继续。试作期间原工位保留，其他师傅接单。</p><progress style="width:100%" value="'+(p.span-p.left)+'" max="'+p.span+'"></progress></div>'+btn('close','回店营业','primary');
   else out+='<div class="notice">'+(known(d)?'店里已有相同配方，可把这次试作成果用于已有菜品。':active().length<maxDishes()?'当前有空菜单栏，品尝后立即上架。':'菜单已满，先收进菜谱，随时可以上架。')+'</div>'+btn('lab18:take','品尝并收录','primary')
  }else if(loc<0)out+='<div class="notice">在任一楼层选一个空格建造。落成需 10 秒，建设期间可以继续营业。</div>';
  else if(G.labBuild18)out+='<div class="notice">施工还需 '+Math.ceil(G.labBuild18)+' 秒，回店营业后继续。</div>'+btn('close','回到店里','primary');
  else if(loc!==floorNo)out+='<div class="notice">请切换到 '+(loc+1)+' 楼派遣师傅。</div>';
  else if(r&&!known(r)){
   const price=cost(r);
   out+='<div class="item">'+food(r,60)+info(esc(r.name),'风味 '+r.taste+' · 制作需 Lv.'+dishNeed(r)+' · '+price+' 枚寿司币')+btn('lab18','重选')+'</div>'+
    '<h3>选一位师傅</h3><p>擅长这种做法的师傅试作更快，创意越高，每盘加成越多。原分区可能短暂缺人。</p>';
   chefs.forEach((h,i)=>{
    if(!G.career.staff[i])return;
    const why=blocked(r,i),here=cookArea(i);
    out+='<div class="item">'+portrait(chefFace(i),43)+info(h.name+' · Lv.'+chefLevel(i),(here<0?'待命':sectionName(here))+' · '+duration(r,i)+' 秒 · 每盘 +'+money(inc(r,i)))+
     btn('lab18:send:'+code(r)+':'+i,why||(G.tokens18<price?'寿司币不足':'派遣'),'mint',!!why||G.tokens18<price)+'</div>'
   })
  }else{
   const options=ideas();
   out+='<div class="row"><h3>本店未收录的配方</h3>'+btn('cook','自选搭配','mint')+'</div>';
   for(const d of options)out+='<div class="item">'+food(d,46)+info(esc(d.name),'厨 Lv.'+dishNeed(d)+' · 风味 '+d.taste+' · '+cost(d)+' 寿司币')+btn('lab18:try:'+code(d),'选师傅','mint')+'</div>';
   if(!options.length)out+='<p>当前食材的搭配都已收录。</p>'
  }
  panel('lab18','职人试作','menu',out);showroomModel($('srModel'),'lab18')
 }
 function action(text){
  const [,op,f,b,e,k]=text.split(':'),i=+k;
  if(G.pending)return;
  if(op==='take'){
   const p=G.lab18;if(!p||p.left)return;
   let r=known(p);
   if(!r){
    r=makeRecipe(p.fish,p.base,p.extra);r.mode=2;r.active=active().length<maxDishes();
    G.recipes.push(r)
   }
   r.artisan18=Math.max(r.artisan18||0,p.tip);
   delete G.lab18;
   if(r.active)stock(r);
   sound('up');menu();toast('试作已收录 · '+r.name+' 每盘另加 '+money(r.artisan18));return
  }
  if(!['try','send'].includes(op)||G.lab18||G.labBuild18||!has('lab18'))return page();
  if(!ix(+f,10)||!ix(+b,3)||!ix(+e,5)||!fishOpen(+f))return;
  const r=makeRecipe(+f,+b,+e);
  if(known(r))return page();
  if(op==='try')return page(r);
  if(!ix(i,chefs.length)||blocked(r,i)||G.tokens18<cost(r))return;
  const span=duration(r,i);
  G.lab18={floor:floorNo,fish:r.fish,base:r.base,extra:r.extra,chef:i,tip:inc(r,i),span,left:span};
  G.tokens18-=cost(r);
  serviceRefresh();resetOrders();dismiss();toast(chefs[i].name+' 已去研究台试作 · '+span+' 秒')
 }
 return {page,mini,action,valid,status,chef,recipe,tick,owner,code}
})();
