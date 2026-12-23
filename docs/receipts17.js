'use strict';
// One guest can span a menu edit, a price change or even a save migration.
// Freeze the plate as sold. Only collect18 settles open tabs.
const Receipts17=(()=>{
 const paths={belt:'回转取盘',rail:'单点 · 普通带',walk:'单点 · 服务员',upper:'上层专送',link:'跨区特急',order:'单点'};
 const inRange=(n,hi)=>Number.isSafeInteger(n)&&n>=0&&n<=hi;
 const finite=n=>Number.isFinite(n)&&n>=0;
 const label=s=>typeof s==='string'&&s.length<=80;
 const lineOk=p=>p&&label(p.name)&&inRange(p.fish,9)&&inRange(p.base,2)&&Menu19.valid(p)&&
  [p.price,p.tip,p.wait,p.fair].every(finite)&&inRange(p.source,3)&&inRange(p.zone,3)&&
  Object.hasOwn(paths,p.path)&&label(p.cook)&&typeof p.match==='boolean'&&inRange(p.taste,100);
 const linesOk=a=>Array.isArray(a)&&a.length<=8&&a.every(lineOk);
 function valid(g,s){
  if(g.receipts17!==undefined&&(!Array.isArray(g.receipts17)||g.receipts17.length>24||!g.receipts17.every(t=>
   t&&(!t.paid19||label(t.paid19.name)&&inRange(t.paid19.id,8)&&finite(t.paid19.span)&&finite(t.paid19.wait))&&label(t.name)&&label(t.shop)&&label(t.wish)&&inRange(t.face,83)&&inRange(t.floor,2)&&inRange(t.zone,3)&&
   inRange(t.seat,43)&&inRange(t.day,g.day)&&inRange(t.minute,1260)&&inRange(t.count,8)&&finite(t.total)&&finite(t.wait)&&
   ['tea','liked','short','closed'].every(k=>typeof t[k]==='boolean')&&linesOk(t.lines)&&t.lines.length<=t.count)))return false;
  const billOk=v=>v.bill18===undefined||v.bill18&&['sales','cost','tips','plates','bonus'].every(k=>Number.isSafeInteger(v.bill18[k])&&v.bill18[k]>=0)&&
   ['marketTips','ftips17','seatBonus17','labTips18'].every(k=>v.bill18[k]===undefined||inRange(v.bill18[k],v.bill18.tips))&&
   v.bill18.sales+v.bill18.tips<=v.tip&&v.bill18.plates<=v.count&&v.bill18.bonus<=1&&!['fromTill','out'].includes(v.state);
  const group=a=>Array.isArray(a)&&a.every(v=>v&&billOk(v)&&(v.slip17===undefined||(linesOk(v.slip17)&&v.slip17.length<=v.count)));
  return !s||(group(s.guests)&&(!s.tower||(Array.isArray(s.tower.other)&&s.tower.other.every(x=>!x||group(x.guests)))))
 }
 const clean=x=>String(x).slice(0,80);
 const sec=n=>n.toFixed(1)+' 秒';
 const clock=t=>Math.floor(t.minute/60)+':'+String(t.minute%60).padStart(2,'0');
 function add(g,r,price,tip,custom,maker,route){
  const ticket=custom?ticketOf(g):null,zone=guestZone(g);
  const kind=custom?(ticket?.kind||route||'order'):'belt';
  (g.slip17??=[]).push({name:clean(r.name),fish:r.fish,base:r.base,extra:r.extra,
   price,tip,fair:r.fair,taste:r.taste,wait:Math.max(g.wait||0,ticket?.age||0),zone,source:ticket?.source??zone,
   cook:chefs[maker]?.name||'未记录',path:Object.hasOwn(paths,kind)?kind:'order',match:g.act==='happy'||(!g.liked&&matches(r,g.id))})
 }
 function record(g){
  const lines=g.slip17||[],hidden=isUndercover(g.id);
  return {paid19:g.paid19,name:clean(dinerName(g.id)),face:dinerFace(g.id),shop:clean(G.shopName),day:G.day,
   minute:660+Math.floor(Math.min(DAY,G.elapsed)/DAY*600),floor:floorNo,zone:g.zone18??guestZone(g),seat:g.seat18??g.si,lines,coins:g.tokens18||0,due:g.bill18?g.bill18.sales+g.bill18.tips:0,
   count:g.count,total:g.tip,liked:!!g.liked,tea:!!g.tea,wait:Math.max(g.longest||0,g.wait||0,...lines.map(l=>l.wait)),
   short:g.count<g.full&&G.elapsed<DAY-5,closed:g.count<g.full&&G.elapsed>=DAY-5,
   wish:hidden?'心仪的寿司':fishNames[wishes(g.id).fish]}
 }
 function finish(g){
  if((g.queued&&!g.count)||!seats[g.si]||g.state==='out')return;
  const all=G.receipts17??=[];all.unshift(record(g));if(all.length>24)all.length=24
 }
 // A private estimate. Public press reports have their own review criteria.
 function verdict(t){
  const last=t.lines.at(-1),dear=last&&last.price>last.fair*1.14;
  const score=!t.count?1:t.short?2:clamp(3+Number(t.liked)+Number(t.tea||last?.taste>=93||t.wait<=4.5)-Number(!!dear)-Cash19.rating(t)-(t.wait>18?2:Number(t.wait>12)),1,5);
  const dish=last?'「'+last.name+'」':'这盘寿司';
  if(t.closed&&!t.count)return [0,'还没吃上就打烊了。','临近打烊，优先处理已入座客人的单点。','orders'];
  if(!t.count||t.short)return [score,t.count?'只吃到 '+t.count+' 盘，后面等得有点久。':'等了 '+sec(t.wait)+'，没能吃上'+t.wish+'。','检查 '+sectionName(t.zone)+' 是否有能做这道菜的师傅，或从别区派人送餐。','station'];
  if(t.wait>12)return [score,'等得最久的一盘花了 '+sec(t.wait)+'。','查看单点记录，留意跨区送餐和师傅的备餐时间。','orders'];
  if(dear)return [score,dish+'卖 '+money(last.price)+'，有点贵。','这道菜当时的建议价是 '+money(last.fair)+'，试着调低售价。','menu'];
  if(!t.liked)return [score,'下次想试试'+t.wish+'！','看看菜单是否有合适的配方，试试开放单点。','menu'];
  if(t.tea)return [score,'热茶配'+dish+'，刚刚好。','这次有人送茶，客人更愿意等。忙时优先照顾久候的客人。','guests'];
  const favorite=t.lines.find(p=>p.match);
  return [score,'总算尝到了'+(favorite?'「'+favorite.name+'」':t.wish)+'！','下次点客人送茶，可以延长 7 秒等餐时间。','guests']
 }
 function rates(n){return n?'<span class="r17-stars" aria-label="满意度估计 '+n+' 星">'+'★'.repeat(n)+'☆'.repeat(5-n)+'</span>':'打烊'}
 function summary(t){
  const earlier=t.count-t.lines.length;
  let prices=0,tips=0;
  const list=t.lines.map((p,i)=>{
   prices+=p.price;tips+=p.tip;
   const route=p.source===p.zone?'':sectionName(p.source)+' → '+sectionName(p.zone)+' · ';
   return '<div class="r17-item">'+food(p,41)+'<div><b>'+(earlier+i+1)+' · '+esc(p.name)+(p.match?' ♥':'')+'</b>'+
    '<small>'+esc(p.cook)+' · '+route+paths[p.path]+' · 等 '+sec(p.wait)+'</small></div><div><b>'+money(p.price)+'</b><small>+'+money(p.tip)+'</small></div></div>'
  }).join('');
  const partial=earlier?row('此前 '+earlier+' 盘 · 旧存档未记明细',money(t.total-prices-tips)):'';
  return partial+list+(t.lines.length?'<div class="r17-sums">'+row((earlier?'明细内':'')+'寿司',money(prices))+row('小费及附加收入',money(tips))+'</div>':'')+row(t.due?'本桌合计':'用餐实收',money(t.total))+(t.due?row('待收',money(t.due)):'')+(t.coins?row('所得寿司币','+'+(+t.coins||0)):'')
 }
 function guest(g){
  if(!g?.count)return '';
  return '<details class="r17-live"><summary>本桌小票 · '+g.count+' 盘　'+money(g.tip)+'</summary>'+summary(record(g))+'</details>'
 }
 function till(){
  const open=guests.filter(g=>g.bill18),due=open.reduce((n,g)=>n+g.bill18.sales+g.bill18.tips,0);
  const checkout=open.filter(g=>Register18.active(g)).length;
  return '<div class="r17-mini">'+prop('till',35)+info('本层待收 '+money(due)+' · '+open.length+' 桌','收银处 '+checkout+' 人 · 每盘 1 枚寿司币，满足心愿另加 1 枚。')+btn('seat18',G.tokens18+' 寿司币','mint')+'</div>'
 }
 function mini(){
  const first=G.receipts17?.[0];
  return '<div class="r17-mini">'+(first?portrait(first.face,36):icon('ledger',34))+info('顾客小票簿',first?'最近一桌 · '+esc(first.name)+' · '+money(first.total):'客人离店后，在这里看用餐明细。')+btn('receipt17','翻阅','mint')+'</div>'
 }
 const link=i=>'receipt17:'+i;
 function page(index=-1){
  const all=G.receipts17||[],t=all[index];
  const back=btn(G.pending?'close':'ledger',G.pending?'打烊结算':'回到账本');
  let a='';
  if(!t){
   a='<div class="row"><b>全店最近 '+all.length+' / 24 桌</b>'+back+'</div><p class="sub">按离店时间排序。星级为店内满意度估计，不计入媒体评分。</p>';
   if(!all.length)a+='<div class="notice">还没有客人离店。营业时点一位正在吃寿司的客人，也能查看本桌小票。</div>';
   a+=all.map((x,i)=>'<button class="r17-row" data-go="'+link(i)+'">'+portrait(x.face,37)+
    info(esc(x.name)+' · '+(x.count?x.count+' 盘':'未用餐'),'第 '+x.day+' 天 '+clock(x)+' · '+(x.floor+1)+' 楼 '+sectionName(x.zone))+
    '<span>'+money(x.total)+' ›<br>'+rates(verdict(x)[0])+'</span></button>').join('')
  }else{
   const [score,voice,hint,go]=verdict(t);
   a='<div class="row">'+btn('receipt17','小票簿')+btn(link(+index-1),'较新','',+index===0)+btn(link(+index+1),'较早','',+index===all.length-1)+'</div>'+
    '<section class="r17-paper"><div class="r17-shop">'+esc(t.shop)+'<small>第 '+t.day+' 天　'+clock(t)+'　'+(t.floor+1)+' 楼 · '+sectionName(t.zone)+' · '+(t.seat+1)+' 号席</small></div>'+
    '<div class="r17-mini">'+portrait(t.face,45)+info(esc(t.name),(t.tea?'已送茶 · ':'')+'最长等餐 '+sec(t.wait))+rates(score)+'</div>'+
    summary(t)+(t.paid19?row('收银员 · '+esc(t.paid19.name),t.paid19.closing?'打烊清账':'排队 '+sec(t.paid19.wait)+' · 结账 '+sec(t.paid19.span)):'')+'<div class="r17-note">用餐感受 · '+esc(voice)+'</div></section>'+
    '<div class="notice">'+esc(hint)+'</div><div class="row">'+back+(G.pending?'':btn(go,({menu:'菜单规划',station:'分区派遣',orders:'单点追踪',guests:'街坊图鉴'})[go],'mint'))+'</div>'+
    '<div class="sub">星级为店内估计。休闲设施收入另计，不重复记账。</div>'
  }
  panel('receipt17','顾客小票簿','ledger','<div class="r17">'+a+'</div>',true)
 }
 return {add,finish,valid,page,guest,mini,till}
})();
