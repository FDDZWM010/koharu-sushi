'use strict';
// Accounts use integer hundredths of a G. The legacy yen display uses the same
// underlying units. Only convert design values once, at the table boundary.
const gold21=n=>Math.round(n*100);
const Economy21=(()=>{
 const opening=gold21(5000);
 // Old and new list prices, plus the standard purchase cost per portion.
 const classics=[[3,6,1.8],[5,9,3.15],[3,6,2],[3,5,1.45],[11,13,4.65],[11,12,4.3]];
 const menu=e=>{const [previous,fair,cost]=classics[e-5];return {previous:gold21(previous),fair:gold21(fair),cost:gold21(cost)}};
 function migrate(){
  if(G.pricing21)return;
  for(const r of G.recipes){
   const base=r.extra>=5?menu(r.extra):makeRecipe(r.fish,r.base,r.extra);
   // Retain the owner's markup. Existing tickets, paid bills and history have
   // their own immutable amounts, including any served but unpaid plates.
   if(r.fair!==base.fair)r.price=Math.max(1,Math.round(r.price*base.fair/Math.max(1,r.fair)));
   r.fair=base.fair;r.cost=base.cost
  }
  G.pricing21=true
 }
 // Daily supply follows the seasonal catch. Savings from training still stack.
 const rate=r=>r.fish===trend()?90:((r.fish+G.day)%5===0?108:100);
 const wage=(rank)=>[0,800,1200,1900,2900,4200][rank]||0;
 const kitchen=()=>G.career.staff.reduce((sum,r)=>sum+wage(r),G.stats.exitPay21||0);
 const rail=zones=>zones.reduce((n,z)=>n+z.route.length*([0,40,80,120][z.tier||1]),0);
 const service=t=>600*t.service.servers;
 const local=t=>floorRent(t.estate.bounds,t.seatCount)+t.fp.places.length*seatFee19()+Cash19.fees(t).total+service(t)+rail(t.estate.zones);
 function daily(){
  let lease=0,wait=0,track=0,seat=0,till=0,desk=0,machines=0;
  for(let i=0;i<annex.length;i++){
   const t=atLevel(i),f=Cash19.fees(t);
   lease+=floorRent(t.estate.bounds,t.seatCount);wait+=service(t);track+=rail(t.estate.zones);
   seat+=t.fp.places.length*seatFee19();till+=f.upkeep;desk+=f.payroll;machines+=f.machines
  }
  const cooks=kitchen();
  return {lease,cooks,wait,track,seat,till,desk,machines,total:lease+cooks+wait+track+seat+till+desk+machines}
 }
 function settle(s){
  const f=daily(),prior=G.payable21||0;
  s.expenses21=f;s.rent=f.total;s.seatFee18=f.seat;s.tillFee19=f.till;s.wages19=f.desk;s.machines19=f.machines;
  // Unpaid invoices stay on the balance sheet. They are not a second expense.
  const paid=Math.min(Math.max(0,G.cash),prior+f.total);
  G.cash-=paid;G.payable21=prior+f.total-paid;
  s.carry21=G.payable21-prior+(s.unpaidLoss21||0);s.owed21=G.payable21
 }
 function supplies(v){
  const share={salad:32,soda:28,snack:30,catcafe:25,nails:20}[v.type]||0;
  return Math.round(v.price*share/100)
 }
 const towers=[null,{lv:9,sales:gold21(17000),price:gold21(12500)},{lv:35,sales:gold21(135000),price:gold21(42000)}];
 const newLevel=()=>floorRent(actualEstate().bounds,10)+seatFee19()*10+400+800+20*towerCount()+600+actualEstate().route.length*40;
 return {opening,menu,migrate,rate,wage,kitchen,rail,local,daily,settle,supplies,towers,newLevel}
})();

// Compare a finished floor against the current one. In particular, seats that
// automatically appear on opening a wall incur maintenance on the same day.
function extension21(z){
 const p=analyzeZones(z.next,allZones(),G.seatCount);
 const seatsAdded=p.error?0:p.places.length-seats.length;
 const daily=z.rental+seatsAdded*seatFee19(),after=G.cash-z.total;
 return {daily,seatsAdded,after,buffer:after-rent()-daily-(G.payable21||0),error:p.error}
}
function goal21(z){
 const remain=Math.max(0,z.total-G.cash),sales=G.career.sales;
 const gate=z.owned&&z.qualified?null:z.p;
 const bar=(name,value,needed,format,progress=value/needed)=>{
  const ok=value>=needed;
  return '<div class="e21row'+(ok?' met':'')+'"><span>'+name+'</span><b>'+format(value)+' / '+format(needed)+'</b><i><em style="width:'+clamp(progress*100,0,100)+'%"></em></i></div>'
 };
 const prev=G.history.slice(0,7),daily=prev.length?prev.reduce((n,s)=>n+balance(s),0)/prev.length:0;
 const eta=remain&&daily>0?'按近 '+prev.length+' 天日均净利，约 '+Math.ceil(remain/daily)+' 天能攒够现金。':'';
 return '<section class="e21plan"><header><strong>'+(z.owned?'扩建已购地块':'第 '+z.p.no+' 块地')+' · '+z.p.label+'</strong>'+btn('planner:land','查看地块','mint')+'</header>'+
  (gate?bar('店铺等级',level(),gate.lv,n=>'Lv.'+n,G.rep/levels[gate.lv-1])+bar('累计菜款',sales,gate.sales,money):'')+
  bar('现有现金',G.cash,z.total,money)+'<p>'+(!z.owned?'地价 '+money(z.price)+' ＋ ':'')+'施工 '+money(z.cost)+'。'+(remain?'还差 '+money(remain)+'。'+eta:'扩建后余额 '+money(G.cash-z.total)+'。')+'</p></section>'
}
function finance21(){
 const f=Economy21.daily(),s=G.stats,gross=s.sales+s.tips-s.cost,margin=gross-f.total;
 const next=gridQuote(firstExtension()),reserve=f.total+(G.payable21||0),safe=G.cash-reserve;
 const dashboard='<section class="e21summary"><div><span>当前余额</span><strong>'+money(G.cash)+'</strong></div><div><span>今日固定开支</span><strong>'+money(f.total)+'</strong></div><div class="'+(safe<0?'low':'')+'"><span>预留后可用</span><strong>'+money(safe)+'</strong></div></section>'+
  '<div class="e21tip">'+(G.payable21?'待补缴 '+money(G.payable21)+'，已计入预留。':'')+(margin<0?'今天再赚 '+money(-margin)+' 毛利即可保本。':'已覆盖今日开支，经营净利 '+money(margin)+'。')+'</div>';
 const supply='<div class="notice">'+row('今日进价优惠',fishNames[trend()]+' −10%')+
 '<div class="sub">其他食材按供货轮换，紧俏时进价上浮 8%。仅已结账的菜款计入扩店营业额，小费、设施收入和奖励另计。</div></div>';
 return dashboard+(!next.built&&next.connected&&next.supported?goal21(next):'')+supply
}
function costs21(s){
 const f=s.expenses21||(!G.pending&&s===G.stats?Economy21.daily():null);
 if(!f)return row('租金、工资及维护','−'+money(s.rent));
 return '<div class="e21fees">'+row(s.expenses21?'固定开支合计':'打烊应付合计','−'+money(f.total))+
 row('场地租金',money(f.lease))+row('厨师工资（含待命）',money(f.cooks))+row('收银员 / 服务员工资',money(f.desk)+' / '+money(f.wait))+
 row('传送带 / 客席维护',money(f.track)+' / '+money(f.seat))+row('收银台 / 贩卖机维护',money(f.till)+' / '+money(f.machines))+
 (s.owed21?row('未付转下日',money(s.owed21)):'')+(s.carry21<0?row('另补缴往期欠款',money(-s.carry21)):'')+'</div>'
}
function landCard21(q,confirm){
 const e=$('e21land');
 if(!q||q.built||!q.connected){e.hidden=true;return}
 const r=extension21(q),missing=q.total-G.cash,pass=q.ready||q.room;
 const note=!q.supported?'请先扩建下层':!pass?'等级与累计菜款均达标后开放':missing>0?'现金还差 '+money(missing):r.error||(
   r.buffer<0?'扩建后距今日账单还差 '+money(-r.buffer):'扩建后余额 '+money(r.after));
 const part=(name,value,ok=true)=>'<span'+(ok?'':' class="low"')+'>'+name+' <b>'+value+'</b></span>';
 e.hidden=false;
 e.innerHTML='<strong>'+q.p.label+'　'+q.p.name+' · ＋256 格</strong>'+
 (q.owned&&q.qualified?'':'<div>'+part('等级',level()+' / '+q.p.lv,level()>=q.p.lv)+part('菜款',money(G.career.sales)+' / '+money(q.p.sales),G.career.sales>=q.p.sales)+'</div>')+
 '<div>'+(q.owned?'':part('地价',money(q.price)))+part('施工',money(q.cost))+part('每日', (r.daily<0?'':'+')+money(r.daily))+'</div>'+
 '<small class="'+(pass&&missing<=0&&r.buffer>=0?'':'low')+'">'+(confirm&&r.buffer<0?'余 '+money(r.after)+' · ':'')+esc(note)+'</small>'
}
