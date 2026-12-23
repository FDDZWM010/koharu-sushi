'use strict';
// Keep stable identities on the counter, the chef's bench and the final bill.
// Values 0..4 are reserved for the mix-and-match recipe editor.
const Menu19=(()=>{
 const list=[
  [5,'鸡蛋',2,0,3,5,64,[2,3,2,2],'厚烧蛋切成两块，裹上海苔放在醋饭上。'],
  [6,'甜虾',3,0,5,5,158,[2,4,1,2],'四尾甜虾并排铺在饭上，虾尾伸向盘沿。'],
  [7,'色拉军舰',4,1,3,5,76,[2,2,3,2],'拌好玉米、胡萝卜和青豆，在海苔杯里堆成小山。'],
  [8,'黄瓜军舰',4,1,3,6,58,[3,2,3,2],'黄瓜斜切两片，露出青绿的瓜皮和水润的瓜芯。'],
  [9,'葫芦干军舰',4,1,11,1,440,[1,1,1,1],'瓢干用酱油和糖慢煮，收汁后折成琥珀色丝带。'],
  [10,'橙汁',4,0,11,2,465,[1,2,1,1],'冰镇纸盒橙汁放上黄碟，客人会端起纸盒喝两口。']
 ].map(([extra,name,fish,base,price,taste,cost,stats,blurb])=>({extra,name,fish,base,price,taste,cost,stats,blurb}));
 const tools=[
  {name:'盐水',cost:2,best:[6,8],attr:[0,3],desc:'给甜虾去腥，或让黄瓜更爽脆。'},
  {name:'粉末茶',cost:3,best:[5,9],attr:[1,2],desc:'茶香可以衬出鸡蛋和葫芦干的甘甜。'},
  {name:'柚子皮',cost:3,best:[7,10],attr:[0,1],desc:'磨一点柚子皮，给色拉和果汁添上清香。'}
 ];
 const titles=['美味','香气','口感','色彩'];
 const get=e=>list[e-5],find=e=>G.recipes.find(r=>r.extra===e);
 const uint=(x,cap)=>Number.isSafeInteger(x)&&x>=0&&x<=cap;
 const counts=(a,n,cap)=>Array.isArray(a)&&a.length===n&&a.every(x=>uint(x,cap));
 function valid(r){
  if(!r||!uint(r.extra,10))return false;
  return r.extra<5||get(r.extra).fish===r.fish&&get(r.extra).base===r.base
 }
 function check(g){
  if(!Array.isArray(g.recipes))return false;
  const rs=g.recipes.filter(r=>r?.extra>=5),bag=g.tools19;
  if(!rs.length)return bag===undefined;
  return rs.length===list.length&&new Set(rs.map(r=>r.extra)).size===list.length&&counts(bag,tools.length,99)&&
   rs.every(r=>valid(r)&&counts(r.uses19,tools.length,10)&&(r.auto19===undefined||r.auto19===true)&&((r.cost===Economy21.menu(r.extra).cost&&r.fair===Economy21.menu(r.extra).fair)||(!g.pricing21&&r.cost===get(r.extra).cost&&r.fair===Economy21.menu(r.extra).previous)))
 }
 const market=r=>r.extra<5||[5,6,8].includes(r.extra);
 const quarters=r=>[['春','冬'],['春','夏'],['夏']][[5,6,8].indexOf(r.extra)]||[];
 const inSeason=r=>quarters(r).includes(season());
 function matches(r,id){
  if(!market(r))return false;
  const w=wishes(id);
  return w.fish===r.fish&&(w.base<0||w.base===r.base)&&w.extra<1
 }
 function label(r){
  if(r.extra<5)return extras[r.extra]+' · '+fishNames[r.fish]+' · '+bases[r.base];
  return get(r.extra).name+' · '+(r.extra===10?'饮料':r.base===1?'双份军舰':'握寿司')+' · 复杂度 D'
 }
 function stats(r){
  const d=get(r.extra),points=[0,0,0,0];
  (r.uses19||[0,0,0]).forEach((n,k)=>{
   const t=tools[k],a=t.best.includes(r.extra)?2:1;
   for(const j of t.attr)points[j]+=n*a
  });
  const values=d.stats.map((v,k)=>v+Math.floor(points[k]/5));
  const bonus=points.reduce((a,b)=>a+b,0);
  return {points,values,flavor:d.taste+Math.floor(bonus/10),bonus}
 }
 function refresh(r){
  const base=get(r.extra),power=market(r)?G.market.grade[r.fish][0]:0;
  r.taste=Math.min(99,52+base.taste*5+Math.floor(stats(r).bonus/2)+power)
 }
 const retro=()=>G.opening17>=3;
 const recommendations=()=>2;
 const pref=i=>G.service.stock17?.[i]||{dish:-1,second:-1,mode:1};
 function layout(k){
  if(G.lesson!==0||!G.tools19)return;
  G.tools19=k===5?[0,0,0]:[2,2,0];
  for(const [i,r] of G.recipes.entries()){
   if(i<=2||r.extra>=5)r.active=i===0||r.extra>=5&&(k<3||r.extra!==9);
   delete r.auto19
  }
  G.wish22=true;delete G.service.stock17
 }
 function start(legacy=false){
  if(G.tools19)return;
  G.tools19=[2,2,0];
  for(const d of list){
   const r={fish:d.fish,base:d.base,extra:d.extra,name:d.name,price:Economy21.menu(d.extra).fair,fair:Economy21.menu(d.extra).fair,
    cost:Economy21.menu(d.extra).cost,uses19:[0,0,0],active:false,mode:2,sales:0};
   refresh(r);G.recipes.push(r)
  }
  if(!legacy)layout(0)
 }
 function mini(){
  const n=G.recipes.filter(r=>r.extra>=5&&r.active).length;
  return '<div class="row m19mini">'+food(get(10),42)+info('开店料理 · 六品','在售 '+n+' 道 · 强化道具 '+(G.tools19||[]).reduce((a,b)=>a+b,0)+' 件')+btn('menu19','料理一览','mint')+btn('menu19:recommend','推荐')+'</div>'
 }
 const price=r=>money(r.price);
 const status=r=>r?.active?serviceModes[r.mode]:'未上架';
 const side=(left,lt,right='close')=>'<div class="m19bar"><button data-go="'+left+'">'+lt+'</button><button data-go="'+right+'">返回</button></div>';
 const hand='<i class="m19hand" aria-hidden="true"></i>';
 const foot=(op,t)=>'<button class="m19foot" data-go="'+op+'">按下<span>Ⓐ</span>'+t+'</button>';
 function classic(title,html){
  panel('menu19',title,'menu','<section class="m19retro">'+html+'</section>',true)
 }
 function rows19(slot=-1,i=0,switchView=0){
  const pick=slot>=0,p=pref(i),other=G.recipes[p[slot?'dish':'second']],selected=G.recipes[p[slot?'second':'dish']];
  const first=pick&&selected?selected:find(5);
  const op=r=>r.extra>=5?(pick?'menu19:set:'+r.extra+':'+slot+':'+i:'menu19:show:'+r.extra):
    (pick?'menu19:recipe:'+G.recipes.indexOf(r)+':'+slot+':'+i:'menu19:card:'+G.recipes.indexOf(r));
  const head='<div class="m19tr m19labels"><span></span><span>'+(switchView?'销量':'价格')+'</span><span>'+(switchView?'供应':'美味度')+'</span></div>';
  const rows=[first,...G.recipes.filter(r=>r!==first).sort((a,b)=>b.active-a.active)].map(r=>{
   const f=r===first;
   return '<button class="m19tr m19dish'+(r===other&&pick?' m19picked':'')+(f?' m19focus':'')+'" data-go="'+op(r)+'">'+hand+
    '<b>'+food(r,22)+'<span>'+esc(r.name)+'</span></b><strong>'+(switchView?r.sales:price(r))+'</strong><em>'+(switchView?status(r):r.extra>=5?stats(r).flavor:r.taste)+'</em></button>'
  }).join('');
  const change='menu19:rows:'+slot+':'+i+':'+(1-switchView);
  classic((pick?'选择推荐料理':'料理一览')+' 1/1',head+'<div class="m19paper">'+rows+'</div>'+foot(op(first),pick?'进行设定':'查看详情')+side(change,'切换',pick?'menu19:recommend:'+i+':'+slot:'close'))
 }
 function recommend(i=0,slot=0){
  if(!allZones()[i])i=0;
  const p=pref(i),slots=['dish','second'];
  if(!slots[slot])slot=0;
  const chosen=G.recipes[p[slots[slot]]];
  const body='<div class="m19caption">优先运输推荐料理</div><div class="m19paper m19slotbox">'+slots.map((key,k)=>{
   const r=G.recipes[p[key]];
   return '<button class="m19place'+(k===slot?' m19focus':'')+'" data-go="menu19:rows:'+k+':'+i+':0" aria-label="推荐 '+(k+1)+'">'+hand+
    (r?'<canvas id="m19slot'+k+'" width="160" height="142" aria-label="'+esc(r.name)+'"></canvas>':'')+'</button>'
  }).join('')+'</div>';
  let tail=chosen?'<div class="m19caption m19chosen"><span>'+esc(chosen.name)+'</span><span>美味度 <b>'+(chosen.extra>=5?stats(chosen).flavor:chosen.taste)+'</b></span><span>'+price(chosen)+'</span></div>':foot('menu19:rows:'+slot+':'+i+':0','进行设定');
  if(allZones().length>1)tail+='<div class="m19zones">'+allZones().map((_,z)=>btn('menu19:recommend:'+z,sectionName(z),z===i?'mint':'')).join('')+'</div>';
  classic('推荐料理',body+tail+side('menu19:clear:'+slot+':'+i,'解除'));
  slots.forEach((key,k)=>{const r=G.recipes[p[key]];if(r)display(r,$('m19slot'+k),false)})
 }
 function setRecommendation(e,slot,i,recipe){
  if(!uint(slot,1)||!uint(i,allZones().length-1))return;
  const p={...pref(i)},key=slot?'second':'dish',other=slot?'dish':'second';
  const r=recipe||(e<0?null:find(e)),old=G.recipes[p[key]];
  if(e>=0&&!r)return;
  if(r&&!canMake(r,i))return toast('请先派师傅到这个分区');
  if(r?.mode===1)return toast('请先将单点菜改为回转或两用');
  const index=r?G.recipes.indexOf(r):-1;
  if(index===p[key]&&r?.active)return recommend(i,slot);
  if(index>=0&&p[other]===index)p[other]=p[key]??-1;
  p[key]=index;
  const oldIndex=G.recipes.indexOf(old);
  const remove=old?.auto19&&old!==r&&p[other]!==oldIndex&&!annex.some((a,f)=>
   (a||atLevel(f)).service.stock17?.some((q,z)=>(z!==i||f!==floorNo)&&(q?.dish===oldIndex||q?.second===oldIndex)));
  if(r&&!r.active&&active().length>=maxDishes()&&!(remove&&old.active))return toast('菜单已满，先下架一道菜');
  const before=!!old?.active,add=r&&!r.active;
  if(remove&&old.active)old.active=false;
  if(add)r.active=true;
  if(!levelReadyEverywhere()){
   if(remove)old.active=before;
   if(add)r.active=false;
   return toast('每层至少保留一道在岗厨师会做的料理')
  }
  if(add)r.auto19=true;
  if(remove)delete old.auto19;
  (G.service.stock17??=[])[i]=p;
  if(remove)stock(old);
  if(r)stock(r);
  sound('up');recommend(i,slot)
 }
 // A separate, timer-free close-up uses the same dish mesh and depth buffer
 // as the room. The touch pivot moves the plate, not the shop camera.
 function display(d,c,interactive=true){
  if(!c?.getContext)return;
  const ctx=c.getContext('2d'),b=new ModelBuilder(),w=c.width,h=c.height;
  const tilt=.595,scale=Math.min(w/.52,h/.51),top=d.extra===10?.287:.189;
  const sy=(top*.47-shopGrid.origin)*Math.cos(tilt)*scale;
  b.reset();
  for(let k=-5;k<=5;k++){
   b.box(0,-.014,k*.119,1.55,.026,.119,k%2?'#db904e':'#e49d57');
   b.box(0,-.002,k*.119+.058,1.55,.004,.004,'#b46b3b');
   for(let i=0;i<4;i++)b.box(Math.sin(i+k)*.22,-.001,k*.119+i*.015,.12+.028*i,.003,.003,i%2?'#edb26a':'#cb8445')
  }
  b.shade(0,.002,0,.208,.209,.35);
  const base=b.finish(),model=new ModelBuilder();model.reset();modelDish(model,d);
  const plate=model.finish();
  let yaw=-.5,drag=null;
  function draw(){
   const camera=solidView.project({x:0,z:0,tilt,scale,sy,yaw:0},w,h,false);
   const cs=Math.cos(yaw),sn=Math.sin(yaw);
   const live=plate.map(({mesh,m})=>{
    const transform=m.slice();
    for(let j=0;j<4;j++){
     transform[j]=cs*m[j]+sn*m[j+8];
     transform[j+8]=cs*m[j+8]-sn*m[j]
    }
    return {mesh,m:transform}
   });
   solidView.render(ctx,base,live,camera,'dish19:'+d.extra)
  }
  draw();if(!interactive)return;
  c.onpointerdown=e=>{
   if(drag||e.button!==0)return;
   drag={id:e.pointerId,x:e.clientX,yaw};c.setPointerCapture(e.pointerId)
  };
  c.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   yaw=drag.yaw+(e.clientX-drag.x)*.037;draw()
  };
  c.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return;
   if(Math.abs(e.clientX-drag.x)<3){yaw+=Math.PI/4;draw()}
   drag=null
  };
  c.onlostpointercapture=c.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null};
  c.onkeydown=e=>{
   if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
   e.preventDefault();e.stopPropagation();yaw+=(e.key==='ArrowLeft'?-1:1)*Math.PI/4;draw()
  }
 }
 function show(e,manage=false){
  const r=find(e),d=get(e),q=quarters(d),g=stats(r).flavor,p=price(r);
  const prev=e===5?10:e-1,next=e===10?5:e+1;
  const meter=(name,value,percent)=>'<div class="m19val"><span>'+name+'</span><b>'+value+'</b><i><s style="width:'+Math.min(100,percent)+'%"></s></i></div>';
  const view='<div class="m19stats"><div class="m19art"><canvas id="m19display" width="180" height="160" tabindex="0" aria-label="'+d.name+'模型，拖动或按左右键旋转"></canvas></div><div>'+meter('美味度',g,g*5)+meter('价格',p,r.price/40)+'</div></div>';
  if(retro()&&!manage){
   const kind=['鸡蛋','甜虾','色拉','黄瓜','葫芦干','橙汁'][e-5];
   const controls='<div class="m19arrows"><button data-go="menu19:show:'+prev+'" aria-label="上一道">◀</button><button data-go="menu19:show:'+next+'" aria-label="下一道">▶</button></div>';
   const title='<div class="m19caption m19detail"><span>'+esc(r.name)+'</span><span>料理复杂度 <strong>D</strong></span></div>';
   const main='<div class="m19paper m19single">'+view+'<button class="m19caption" data-go="menu19:tools:'+e+'">强化<span>'+kind+'</span></button></div>';
   classic('选择料理 '+(e-4)+'/6',controls+title+main+foot('menu19:tools:'+e,'使用道具')+side('menu19:manage:'+e,'指令','menu19'));
   display(d,$('m19display'));return
  }
  const head='<div class="m19pick">'+btn('menu19:show:'+prev,'◀')+'<b>选择料理　'+(e-4)+' / 6</b>'+btn('menu19:show:'+next,'▶')+'</div>';
  const card='<article class="m19card"><div class="row"><b>'+esc(r.name)+'</b><span>料理复杂度　<strong>D</strong></span></div>'+view+
   '<div class="m19seasons">时鲜 '+seasons.map(s=>'<b class="'+(q.includes(s)?'m19fresh':'')+'">'+s+'</b>').join('')+'<small>'+(q.length?(inSeason(d)?'当季小费 +'+money(12):'非当季'):'全年供应')+'</small></div>'+
   '<div class="sub">'+d.blurb+'</div></article>';
  const full=!r.active&&active().length>=maxDishes();
  const controls='<div class="row">'+info('风味 '+r.taste+' · 已售 '+r.sales+' 盘','当前 '+status(r)+' · 今日成本 '+money(foodCost(r))+' · 每盘毛利 '+money(r.price-foodCost(r)))+
    btn('edit:'+G.recipes.indexOf(r),'改价')+(full?btn('menu','换菜'):btn('menu19:toggle:'+e,r.active?'下架':'上架','mint'))+'</div>'+
    '<div class="m19modes">'+serviceModes.map((t,k)=>btn('menu19:mode:'+e+':'+k,t,r.mode===k?'mint':'')).join('')+'</div>';
  panel('menu19','料理信息','menu',head+card+controls+'<div class="row">'+btn('menu19','料理一览')+btn('menu19:tools:'+e,'强化'+d.name,'primary')+'</div>',true);
  display(d,$('m19display'))
 }
 function bag(e,msg=''){
  const d=get(e),r=find(e),v=stats(r);
  const lines=titles.map((n,k)=>'<div class="m19skill"><span>'+n+'</span><i><s style="width:'+((v.points[k]%5)*20)+'%"></s></i><b>'+v.values[k]+'</b></div>').join('');
  const stock=tools.map((t,k)=>{
   const n=G.tools19[k],used=r.uses19[k],ok=t.best.includes(e);
   return '<div class="m19item"><div class="row">'+info('<i class="m19pearl gem'+k+'"></i>'+t.name+' × '+n+'　'+(ok?'◎':'○'),t.attr.map(j=>titles[j]).join('、')+' 各 +'+(ok?2:1)+' 格 · 已用 '+used+'/10')+
    btn('menu19:buy:'+e+':'+k,t.cost+' 币', '',(G.tokens18||0)<t.cost||n>=99)+
    btn('menu19:use:'+e+':'+k,used>=10?'已满':'使用','mint',!n||used>=10)+'</div><div class="sub">'+t.desc+'</div></div>'
  }).join('');
  panel('menu19','强化食材','menu','<div class="row">'+food(d,62)+info(esc(r.name),'美味度 '+v.flavor+' · 风味 '+r.taste)+'<b>寿司币 '+(G.tokens18||0)+'</b></div>'+
   '<div class="m19meters">'+lines+'</div><div class="sub">每条累积 5 格升 1 点。总计每 2 格提高 1 风味，上限 99，每 10 格提高 1 美味度。</div>'+
   '<div class="m19result" role="status">'+(msg||(G.tools19.some(Boolean)?'◎ 适配加倍　○ 普通效果':'未持有道具'))+'</div>'+stock+
   '<div class="row">'+btn('menu19:show:'+e,'返回料理')+btn('menu19','料理一览')+'</div>',true,!!msg)
 }
 function action(code){
  if(G.pending)return;
  if(!G.tools19)start(true);
  const [,op,i,j,l]=code.split(':'),e=Number(i),k=Number(j),z=Number(l);
  if(!op)return rows19();
  if(op==='recommend')return recommend(e,k);
  if(op==='rows'&&Number.isInteger(e)&&e>=-1&&e<2&&allZones()[k])return rows19(e,k,z);
  if((op==='recipe'||op==='card')&&G.recipes[e]?.extra<5){
   const r=G.recipes[e];
   if(op==='recipe')return setRecommendation(0,k,z,r);
   return panel('menu19',esc(r.name),'menu','<div class="row">'+food(r,68)+info(esc(r.name),label(r)+'<br>'+status(r)+' · '+price(r)+' · 已售 '+r.sales+' 盘')+'</div><div class="notice">'+describeRecipe(r)+'</div><div class="wrap">'+btn('toggle:'+e,r.active?'下架':'上架','mint')+btn('edit:'+e,'改价')+btn('menu','供应方式')+btn('menu19','料理一览')+'</div>',true)
  }
  if(op==='set')return setRecommendation(e,k,z);
  if(op==='clear')return setRecommendation(-1,e,k);
  if(!Number.isInteger(e)||!get(e))return;
  if(op==='show')return show(e);
  if(op==='manage')return show(e,true);
  const r=find(e);
  if(!r)return;
  if(op==='tools')return bag(e);
  if(op==='toggle'||op==='mode'){
   const activeBefore=r.active,modeBefore=r.mode;
   if(op==='mode'){
    if(!uint(k,2))return;
    r.mode=k
   }else{
    if(!r.active&&active().length>=maxDishes())return toast('菜单已满，先下架一道菜');
    r.active=!r.active
   }
   if(!active().length||!levelReadyEverywhere()){
    r.active=activeBefore;r.mode=modeBefore;return toast('每层至少保留一道在岗厨师会做的料理')
   }
   stock(r);return show(e,true)
  }
  if(!uint(k,tools.length-1))return;
  const tool=tools[k];
  if(op==='buy'&&G.tokens18>=tool.cost&&G.tools19[k]<99){
   G.tokens18-=tool.cost;G.tools19[k]++;
   return bag(e,tool.name+' 已放入背包')
  }
  if(op==='use'&&G.tools19[k]>0&&r.uses19[k]<10){
   G.tools19[k]--;r.uses19[k]++;G.market.uses++;refresh(r);sound('up');
   return bag(e,tool.name+' · '+tool.attr.map(n=>titles[n]).join('和')+'提升了！')
  }
 }
 return {valid,check,market,inSeason,matches,label,refresh,start,layout,mini,action,stats,recommendations}
})();
