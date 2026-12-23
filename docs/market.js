'use strict';
// The morning market is shared by all floors. Ingredient research is independent
// of recipe mastery, a chef's qualifications and a dish's player-defined price.
const Market=(()=>{
 const goods=[
  ['昆布熟成盒','海带的鲜味慢慢渗入鱼肉。',860,3,0,[0,1,3,7],'#428968'],
  ['竹篮分选器','按大小分选，同样的材料能多做几盘。',920,0,3,[2,4,6,8],'#efaa43'],
  ['木桶赤醋','温和的酸香让脂香更清爽。',1650,4,1,[0,1,5,9],'#d96744'],
  ['冰藏手箱','渔港的碎冰，保鲜也减少损耗。',1860,1,4,[3,6,7,8],'#509bc3'],
  ['职人小刀','用刀尖修出薄薄的弧面。',3200,4,4,[2,4,5,9],'#9663a6']
 ];
 const special=[[0,2,3,7],[4,3,5,1],[1,0,6,9],[2,5,7,8]];
 const sayings=['花见便当','海风纳凉','红叶野餐','围炉小聚'],birds=['春樱','青叶','红枫','冬雪'];
 const init=()=>({grade:Array.from({length:10},()=>[0,0]),bag:[1,0,0,0,0],bought:[0,0,0,0,0],pact:-1,count:0,fulfilled:0,uses:0});
 const ok=(v,m=1e8)=>Number.isSafeInteger(v)&&v>=0&&v<=m;
 function accept(g){
  if(g.market===undefined)g.market=init();
  const a=g.market,list=(v,n,p)=>Array.isArray(v)&&v.length===n&&v.every(p);
  return !!a&&list(a.grade,10,p=>list(p,2,v=>ok(v,20)))&&list(a.bag,5,v=>ok(v))&&list(a.bought,5,v=>ok(v,3))&&
   (a.pact===-1||ok(a.pact,9))&&ok(a.count,60)&&ok(a.fulfilled)&&ok(a.uses)
 }
 const quarter=()=>Math.floor((G.day-1)/7)%4;
 const calendar=()=>('第 '+(1+Math.floor((G.day-1)/28))+' 年 · '+birds[quarter()]+' · 余 '+(7-(G.day-1)%7)+' 天');
 const isFresh=i=>special[quarter()].includes(i);
 const stock=i=>Math.max(0,[2,2,1,1,1][i]+Number((G.day-1)%5===i)-G.market.bought[i]);
 const price=i=>Math.round(goods[i][2]*((G.day-1)%5===i?.8:1)*(1+G.market.bought[i]*.15));
 const premium=f=>G.market.grade[f][0]*2;
 const target=f=>12+4*f,prize=f=>2400+350*f;
 function sale(f){
  const m=G.market,s=G.stats,tips=premium(f)+(isFresh(f)?12:0);
  // Added to the cash ledger on payment.
  if(m.pact===f&&m.count<target(f)&&++m.count===target(f)){
   G.cash+=prize(f);s.bonus+=prize(f);s.marketWon=f+1;m.fulfilled++;m.bag[4]++;
   toast(sayings[quarter()]+'交货完成！奖励 '+money(prize(f))+' 和职人小刀')
  }
  return tips
 }
 function morning(){
  const m=G.market;m.bought.fill(0);
  if((G.day-1)%7===0){m.pact=-1;m.count=0}
 }
 const preview=(i,f)=>{
  const g=goods[i],v=G.market.grade[f],pair=g[5].includes(f);
  return [Math.min(20,v[0]+g[3]+Number(pair&&g[3]>0)),Math.min(20,v[1]+g[4]+Number(pair&&g[4]>0))]
 };
 const meter=(n,plus,color)=>'<div class="mkMeter"><i style="width:'+n*5+'%;background:'+color+'"></i><i style="width:'+plus*5+'%"></i></div>';
 function art(i){
  const color=goods[i][6];
  const shape=[
   '<path d="M4 12h22v13H4z" fill="#d79b56"/><path d="M4 15h22v6H4z" fill="#fff0b1"/><path d="M7 13V6h5v4h3V5h4v6h3V7h3v6z" fill="#4f9c6c"/>',
   '<path d="M3 10h26l-4 14H7z" fill="#e5a448"/><path d="M5 14h22M6 19h20M10 11l2 12m4-12v12m6-12-2 12" stroke="#9e5631"/><path d="M2 8h28v4H2z" fill="#ffe293"/>',
   '<path d="M11 4h10v7l4 3v12H7V14l4-3z" fill="#8e392d"/><path d="M10 3h12v4H10z" fill="#f9b949"/><path d="M8 15h16v8H8z" fill="#fff1ba"/><path d="M14 17h4v4h-4z" fill="#dd603e" stroke="none"/>',
   '<path d="M3 10h26v15H3z" fill="#427eb0"/><path d="M2 10V6h28v5H2zM5 12h22v5H5z" fill="#ddf8ff"/><path d="M14 10h4v6h-4z" fill="#ffc458"/>',
   '<path d="M3 21L21 4h7l-2 6-17 15z" fill="#e1f8ff"/><path d="M2 23l9-9 5 5-9 9H2z" fill="#894237"/><path d="M14 13L24 5" stroke="white"/>'
  ][i];
  return '<svg class="mkArt" viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges"><path fill="'+color+'" opacity=".2" d="M2 0h28v32H2z"/><path fill="#602d28" opacity=".23" d="M4 25h24v3H4z"/><g stroke="#492736" stroke-width="1.5">'+shape+'</g></svg>'
 }
 const dish=f=>food({fish:f,base:pairings[f][0],extra:0},46);
 function promo(){
  const m=G.market,f=m.pact,qty=m.bag.reduce((a,b)=>a+b,0);
  const title=f<0?sayings[quarter()]+' · 选一道当季招牌':fishNames[f]+' · '+(m.count===target(f)?'委托已完成':m.count+' / '+target(f)+' 盘');
  return '<div class="mkPromo">'+(f<0?art((G.day-1)%5):dish(f))+info('港口朝市 · '+title,calendar()+'　道具 '+qty+' 件')+btn('market:'+(f<0?'season':'shop'),'去朝市','mint')+'</div>'
 }
 function contract(){
  const m=G.market,f=m.pact,done=f>=0&&m.count===target(f);
  let a='<div class="mkSection"><b>'+sayings[quarter()]+'</b><p>每季 7 天。选一种食材接下委托，之后全店售出的同类寿司都算进度。每季限一单，换季后重新选择。</p><p>本季 '+special[quarter()].map(i=>fishNames[i]).join('、')+'，每盘额外收 ¥12 小费。</p></div>';
  for(const k of f>=0?[f]:special[quarter()]){
   const n=G.recipes.filter(r=>r.fish===k&&Menu19.market(r)&&r.active).length;
   const note=!fishOpen(k)?'店铺 Lv.'+lvReq[k]+' 解锁':n?'已上架 '+n+' 道':'需研发或上架';
   const pick=f<0?btn('market:choose:'+k,'选这道','mint',!fishOpen(k)):btn(n?'menu':'market:cook:'+k,n?'看菜单':'去研发');
   a+='<div class="mkCard"><div class="mkFlex">'+dish(k)+info(fishNames[k]+' · '+(done?'已达成':(f<0?'售出 ':m.count+' / ')+target(k)+' 盘'),note)+pick+'</div>'+
    (f<0?'':meter(20*m.count/target(k),0,'#41927a'))+'<div class="sub">'+(done?'已自动收到':'达成即送')+' '+money(prize(k))+' 和职人小刀 × 1</div></div>'
  }
  return a
 }
 function stall(){
  return '<p class="sub">每天补货，一种道具打八折。同日每多进一件同种道具，单价增加首件价格的 15%，次日恢复。将道具带去「强化」用于任一已解锁食材，背包可以跨天保留。</p>'+goods.map(([name,desc,,t,c],i)=>{
   const n=stock(i);
   return '<div class="mkCard"><div class="mkFlex">'+art(i)+info(name+((G.day-1)%5===i?' <em class="tag">八折</em>':''),'鲜味 +'+t+'　节材 +'+c+'<br>库存 '+n+'　背包 '+G.market.bag[i])+btn('market:buy:'+i,n?money(price(i)):'售罄','mint',!n||G.cash<price(i))+'</div><div class="sub">'+desc+'　适配 '+goods[i][5].map(f=>fishNames[f]).join('、')+'</div></div>'
  }).join('')
 }
 function upgrade(f,i,receipt){
  const m=G.market,v=m.grade[f],u=preview(i,f),g=goods[i],r=G.recipes.filter(d=>d.fish===f&&Menu19.market(d)),match=g[5].includes(f);
  let a='<div class="mkFish">'+fishNames.map((n,k)=>'<button class="'+(f===k?'mkChosen':'')+'" data-go="market:lab:'+k+':'+i+'" '+(!fishOpen(k)?'disabled':'')+'>'+dish(k)+'<span>'+n+'</span>'+(!fishOpen(k)?'<small>Lv.'+lvReq[k]+'</small>':'')+'</button>').join('')+'</div>';
  a+='<div class="mkCard"><div class="mkFlex">'+dish(f)+info(fishNames[f]+' · 全店 '+r.length+' 道配方','强化效果永久保留，新菜也能受益。')+'</div>';
  const summary=['鲜味','节材'];
  for(let j=0;j<2;j++)a+='<div class="mkStat"><b>'+summary[j]+'</b>'+meter(v[j],u[j]-v[j],j?'#40a388':'#e56649')+'<b>'+v[j]+' → '+u[j]+'</b></div>';
  a+='<div class="sub">鲜味每点加 1 风味，上限 99，每盘小费再加 ¥2。节材每点减 1% 成本。两项各限 20 点。</div></div>';
  a+='<div class="mkTools">'+goods.map(([name],j)=>'<button class="'+(i===j?'mkChosen':'')+'" data-go="market:lab:'+f+':'+j+'">'+art(j)+'<span>'+name+'</span><b>× '+m.bag[j]+'</b></button>').join('')+'</div>';
  const noChange=v[0]===u[0]&&v[1]===u[1];
  a+='<div class="mkCard"><div class="mkFlex">'+info(g[0]+(match?' · 适配加成':''),'鲜味 +'+(u[0]-v[0])+'　节材 +'+(u[1]-v[1]))+(m.bag[i]?btn('market:use:'+f+':'+i,noChange?'已满':'使用 1 件','primary',noChange):btn('market:shop','去进货','mint'))+'</div>'+
   (receipt?'<div class="mkSaved" role="status">'+receipt+'</div>':'')+'</div>';
  if(r.length)a+='<div class="mkCard">'+r.map(d=>row(esc(d.name),'风味 '+d.taste+' · 成本 '+money(foodCost(d)))).join('')+'</div>';
  return a
 }
 function page(tab,f=0,i=0,receipt='',keep=false){
  if(!ok(f,9)||!fishOpen(f)||!ok(i,4))return;
  const head='<div class="mkSign"><b>'+calendar()+'</b><b>'+money(G.cash)+'</b></div>';
  const tabs='<div class="mkTabs">'+[['season','当季委托'],['shop','进货'],['lab','食材强化']].map(([k,v])=>btn('market:'+k,v,tab===k?'mint':'')).join('')+btn('menu','菜单')+'</div>';
  panel('market','港口朝市','menu','<section class="market16">'+head+tabs+(tab==='shop'?stall():tab==='lab'?upgrade(f,i,receipt):contract())+'</section>',false,keep)
 }
 function action(code){
  if(G.pending)return;
  const [,op,k,l]=code.split(':'),f=Number(k),i=Number(l),m=G.market;
  if(op==='buy'){
   if(!ok(f,4)||!stock(f)||!spend(price(f)))return;
   m.bought[f]++;m.bag[f]++;toast(goods[f][0]+' 已放入背包');return page('shop',0,0,'',true)
  }
  if(op==='choose'&&m.pact===-1&&special[quarter()].includes(f)&&fishOpen(f)){
   const intro='本季接下后不能换菜。卖出 '+target(f)+' 盘'+fishNames[f]+'寿司，奖励 '+money(prize(f))+' 和职人小刀。';
   return panel('market','接下当季委托','book','<div class="box">'+dish(f)+info(sayings[quarter()],intro)+'</div><div class="row">'+btn('market:season','再想想')+btn('market:sign:'+f,'接下委托','primary')+'</div>',true)
  }
  if(op==='sign'&&m.pact===-1&&special[quarter()].includes(f)&&fishOpen(f)){
   m.pact=f;m.count=0;return page('season')
  }
  if(op==='cook'&&ok(f,9)&&fishOpen(f))return cook({fish:f,base:pairings[f][0],extra:pairings[f][1]});
  if(op==='use'){
   if(!ok(f,9)||!fishOpen(f)||!ok(i,4)||!m.bag[i])return;
   const v=m.grade[f],u=preview(i,f);
   if(v[0]===u[0]&&v[1]===u[1])return;
   m.bag[i]--;m.grade[f]=u;m.uses++;
   for(const r of G.recipes)if(r.fish===f&&Menu19.market(r)){if(r.extra>=5)Menu19.refresh(r);else r.taste=makeRecipe(f,r.base,r.extra).taste}
   const msg=fishNames[f]+'强化成功！鲜味 +'+(u[0]-v[0])+'，节材 +'+(u[1]-v[1])+'。';
   sound('up');toast(msg);return page('lab',f,i,msg,true)
  }
  if(op==='lab')return page('lab',k==null?0:f,l==null?0:i,'',k!=null);
  return page(op==='shop'?'shop':'season')
 }
 return {init,accept,sale,morning,premium,promo,action}
})();
