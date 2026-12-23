'use strict';
// Seats are derived from route geometry. Save tool use at a tile, never
// against a generated seat number, which can change on the next remodel.
const Seats18=(()=>{
 const names=['朱漆丸凳','若竹软凳','青海波靠椅','八重樱宝座'];
 const thresholds=[4,10,16,22];
 const tools=[
  {name:'抹茶迎宾组',cost:4,help:'品质 +5，魅力 +1'},
  {name:'金箔饰片',cost:6,help:'品质 +1，魅力 +5'}
 ];
 const key=([x,z])=>at(x-.5,z-.5);
 const empty=[0,0],cache=new WeakMap();
 const tokens=()=>G.tokens18||0;
 const owned=(s,i)=>s?[...Object.values(s.tiles),...Object.values(s.fixtures||{})].reduce((sum,p)=>sum+p[i],s.bag[i]):0;
 function valid(g){
  const s=g.service?.seating18;
  if(s===undefined)return true;
  const counts=(a,max)=>Array.isArray(a)&&a.length===2&&a.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=max);
  return !!s&&counts(s.bag,9999)&&!!s.tiles&&typeof s.tiles==='object'&&!Array.isArray(s.tiles)&&
   Object.entries(s.tiles).every(([k,p])=>Number.isSafeInteger(+k)&&String(+k)===k&&+k>=0&&
    inShop(g.estate.bounds,...cell(+k))&&counts(p,3)&&p[0]+p[1]>0)&&
   (s.fixtures===undefined||!!s.fixtures&&typeof s.fixtures==='object'&&!Array.isArray(s.fixtures)&&
    Object.entries(s.fixtures).every(([k,p])=>Number.isSafeInteger(+k)&&String(+k)===k&&+k>=0&&
     isLounge(g.props[k])&&counts(p,3)&&p[0]+p[1]>0))&&
   tools.every((_,i)=>owned(s,i)<=9999)
 }
 function calculate(si,used){
  const flags=decorFlags17()[si],d=decorEffects17[flags],bonus=[0,3,3,6][flags];
  const [a,b]=used,quality=10+5*a+b+(G.opening17>=3?bonus:0),charm=4+a+5*b+bonus;
  const grade=thresholds.filter(v=>charm>=v).length-1;
  const patience=d.patience+Math.floor((quality-10)/5)*2+grade,tip=d.tip+grade*10;
  const summary=[d.text.split(' · ')[0],grade?names[grade]:'',tip?'每盘小费 +'+money(tip):'',patience?'等餐 +'+patience+' 秒':''];
  return {quality,charm,grade,flags,bonus,used,patience,tip,text:summary.filter(Boolean).join(' · ')}
 }
 function stats(si){
  if(!Number.isInteger(si)||!seats[si])return decorEffects17[0];
  let list=cache.get(floorPlan);
  if(!list){list=[];cache.set(floorPlan,list)}
  return list[si]??=calculate(si,G.service.seating18?.tiles[key(seats[si])]||empty)
 }
 function prop(si){return {si,grade:stats(si).grade||0,dir:seats[si]?.[2]}}
 function inactive(s){
  if(!s)return [];
  const current=new Set(seats.map(key));
  return Object.keys(s.tiles).filter(k=>!current.has(+k))
 }
 // Furniture follows its permanent inventory slot across moves. Only an
 // actual sale frees that slot and returns its tools to the floor's bag.
 function release(slot){
  const s=G.service.seating18,used=s?.fixtures?.[slot];
  if(!used)return;
  used.forEach((n,i)=>s.bag[i]+=n);
  delete s.fixtures[slot]
 }
 function facility(slot,used=G.service.seating18?.fixtures?.[slot]||empty){
  const type=G.props[slot],f=loungeCatalog[type];
  if(!f)return null;
  const [a,b]=used,food=['soda','catcafe','snack'].includes(type);
  const base=type==='soda'?15:10,gain=food?5*a+4*b:4*a+5*b;
  // Tea suits food stalls. Gilding suits games and craft stations.
  // Free activities always stay free, apart from existing pair bonuses.
  const fee=food?[0,30,50,60][a]+10*b:10*a+20*b;
  const price=f.earn?(type==='soda'&&replayLayout19()?1200:f.earn)+fee:0,rest=f.rest+Math.floor(gain/4);
  return {used,base,quality:base+gain,price,rest,food}
 }
 function toolCards(id,q,fixture=false){
  const s=G.service.seating18,bag=s?.bag||empty;
  let body='<div class="row"><b>本层道具</b><span class="s18-cash">寿司币 × '+tokens()+'</span></div>';
  tools.forEach((t,i)=>{
   const full=q.used[i]>=3,used=q.used.slice();
   let help=t.help,preview='';
   if(!full)used[i]++;
   if(fixture){
    const p=facility(id,used);
    help=full?'已达上限':'品质 +'+(p.quality-q.quality)+(p.price?'，收费 +'+money(p.price-q.price):'');
    preview='使用后　品质 '+p.quality+' · '+(p.price?'基础收费 '+money(p.price):'免费')+' · 耐心 +'+p.rest+' 秒'
   }else{
    const p=full?q:calculate(id,used);
    preview=(p.grade>q.grade?'升为'+names[p.grade]+' · ':'')+'使用后　品质 '+p.quality+' · 魅力 '+p.charm+' · 等餐 +'+p.patience+' 秒 · 小费 +'+money(p.tip)
   }
   const prefix=fixture?'seat18:facility':'seat18:',tail=':'+id+':'+i;
   body+='<div class="s18-tool"><div><b>'+t.name+' × '+bag[i]+'</b><small>'+help+' · '+q.used[i]+'/3 次</small></div>'+
    '<div>'+btn(prefix+'buy'+tail,t.cost+' 币购买','',tokens()<t.cost||owned(s,i)>=9999)+
    btn(prefix+'use'+tail,full?'已满':'使用','mint',full||!bag[i])+'</div>'+
    (!full?'<small>'+preview+'</small>':'')+'</div>'
  });
  return body
 }
 function fixtureTools(id){
  const q=facility(id);
  if(!q)return '';
  return toolCards(id,q,true)+'<div class="sub">与本层座位共用道具。品质从 '+q.base+' 起每增加 4 点，客人入座后多等 1 秒。新效果从下一张候位券生效。移动保留升级，回收设施返还道具。</div>'
 }
 function page(si=0,keep=false){
  if(!Number.isInteger(si)||!seats[si])si=0;
  if(!seats[si])return;
  const s=G.service.seating18,q=stats(si),[x,z,,,zone]=seats[si];
  const guest=guests.find(g=>g.si===si&&!g.queued&&g.till18==null&&g.state!=='out');
  const prev=(si+seats.length-1)%seats.length,next=(si+1)%seats.length;
  let body='<div class="s18-pick">'+btn('seat18:'+prev,'◀')+'<b>'+(floorNo+1)+' 楼 · '+'ABCD'[zone]+' 区 '+(si+1)+' 号席</b>'+btn('seat18:'+next,'▶')+'</div>';
  body+='<div class="sr-hero s18-hero"><div class="sr-stage"><canvas width="212" height="184" id="srModel" aria-label="'+names[q.grade]+'立体模型"></canvas>'+
   '<div><button id="srPrev" aria-label="左转">◀</button><span>旋转</span><button id="srNext" aria-label="右转">▶</button></div></div>'+
   '<div class="sr-spec"><b>'+names[q.grade]+'</b><small>'+furnishLabel(x,z)+'<br>'+(guest?esc(dinerName(guest.id))+' · 已占座':'空席')+'<br>维护费 '+money(seatFee19())+' / 日</small>'+
   '<div>品质　基本 10<br>奖励 +'+(q.quality-10)+'　合计 '+q.quality+'<br>魅力 '+q.charm+'</div>'+
   '<strong>等餐 +'+q.patience+' 秒<br>每盘小费 +'+money(q.tip)+'</strong></div></div>';
  const rank=q.grade===3?'已达最高阶':('再加 '+(thresholds[q.grade+1]-q.charm)+' 魅力升为'+names[q.grade+1]);
  body+='<div class="s18-rank"><div>'+rank+'</div><div class="s18-track">'+thresholds.map((n,i)=>'<span class="'+(i<=q.grade?'lit':'')+'">'+n+'</span>').join('')+'</div>'+
   '<small>'+['附近没有装饰加成','矮篱花槽 +3 魅力','木格屏风 +3 魅力','花槽与屏风 +6 魅力'][q.flags]+' · 半径 2.5 格</small></div>';
  body+=toolCards(si,q)+'<div class="sub">结账时每盘得 1 枚寿司币，满足心愿再送 1 枚。道具也可用于本层休闲设施。品质从 10 起每增加 5 点多等 2 秒。每升一阶多等 1 秒，每盘多收 '+money(10)+' 小费。装饰移走后按当前魅力重新评定。</div>';
  const idle=inactive(s);
  if(idle.length)body+='<div class="item">'+info('改建后有 '+idle.length+' 处空置','保留原格的强化，或取回这些格子的全部道具。')+btn('seat18:recover:'+si,'取回')+'</div>';
  body+='<div class="row"><b>本层选座</b><small>座椅强化保留在原地格</small></div><div class="s18-list">'+
   seats.map((seat,j)=>'<button data-go="seat18:'+j+'" class="tier'+stats(j).grade+'" aria-pressed="'+(j===si)+'">'+'ABCD'[seat[4]]+(j+1)+'</button>').join('')+'</div>'+
   '<div class="wrap">'+btn('build','装修')+btn('showroom:hedge','矮篱花槽')+btn('showroom:screen','木格屏风')+'</div>';
  panel('seat18','回转吧台 · 座席','build',body,true,keep);
  showroomModel($('srModel'),'stool',q.grade)
 }
 function action(code){
  if(code==='seat18')return page();
  const [,kind,id,n]=code.split(':');
  if(/^\d+$/.test(kind))return page(+kind);
  const si=+id,i=+n,fixture=kind==='facilitybuy'||kind==='facilityuse';
  if(!Number.isInteger(si)||G.pending||(fixture?!slots[si]||!isLounge(G.props[si]):!seats[si]))return;
  const s=G.service.seating18||{bag:[0,0],tiles:{}};
  let msg;
  if(kind==='recover'){
   const gone=inactive(s);
   if(!gone.length)return;
   for(const k of gone){
    s.tiles[k].forEach((value,j)=>s.bag[j]+=value);delete s.tiles[k]
   }
   msg='已取回空置格的道具'
  }else{
   if(!Number.isInteger(i)||!tools[i])return;
   const t=tools[i];
   if(kind==='buy'||kind==='facilitybuy'){
    if(tokens()<t.cost||owned(s,i)>=9999)return;
    G.tokens18-=t.cost;s.bag[i]++;msg='购入'+t.name
   }else if(kind==='facilityuse'){
    const old=facility(si);
    if(!s.bag[i]||old.used[i]>=3)return;
    const used=old.used.slice();used[i]++;
    s.bag[i]--;(s.fixtures??={})[si]=used;
    const p=facility(si,used);
    msg=facilities[G.props[si]][0]+' · 品质 '+p.quality+(p.price?'，收费 '+money(p.price):'，耐心 +'+p.rest+' 秒')
   }else if(kind==='use'){
    const k=key(seats[si]),old=stats(si);
    if(!s.bag[i]||old.used[i]>=3)return;
    s.bag[i]--;s.tiles[k]=old.used.slice();s.tiles[k][i]++;
    G.service.seating18=s;cache.delete(floorPlan);
    const after=stats(si);
    msg=(si+1)+' 号席'+(after.grade>old.grade?'升为'+names[after.grade]:' · 品质 '+after.quality+'，魅力 '+after.charm)
   }else return
  }
  G.service.seating18=s;sound('up');
  if(fixture)loungeStationPage(si,true);else page(si,true);
  toast(msg)
 }
 return {page,action,valid,prop,stats,facility,fixtureTools,release}
})();
