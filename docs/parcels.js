'use strict';
// One bit per parcel, in reading order A1, B1, C1, D1, A2 … D4.
// The public entrance at (8,0) belongs to B1. Bounding boxes only size
// the camera. Ownership, construction and walkability use the exact masks.
const START_PLOT=1, START_MASK=2, PLOT_SIZE=16, PLOT_AREA=256, ALL_LAND=65535;
const plotIndex=(x,z)=>x>=-16&&x<48&&z>=0&&z<64?Math.floor(z/16)*4+Math.floor(x/16)+1:-1;
const containsPlot=(mask,i)=>Number.isInteger(i)&&i>=0&&i<16&&!!(mask&(1<<i));
function plotCount(mask){
 let n=0;for(let m=mask&ALL_LAND;m;m&=m-1)n++;return n
}
const plotCode=i=>'ABCD'[i%4]+(1+Math.floor(i/4));
function parcelRect(i){
 const left=16*(i%4-1),top=16*Math.floor(i/4);
 return {left,right:left+16,top,bottom:top+16}
}
const parcels=['樱花小径','小春本店','团子横丁','松风町','紫藤巷','南庭花园','青竹园','池畔小筑','灯笼小路','红叶庭','花见台','朝市广场','落日庭院','海风公园','潮见町','海鸥码头'].map((name,i)=>{
 const neighbors=[i-1,i+1,i-4,i+4].filter(j=>j>=0&&j<16&&Math.abs(i%4-j%4)+Math.abs(Math.floor(i/4)-Math.floor(j/4))===1);
 return {i,name,label:plotCode(i),neighbors,edges:neighbors.reduce((a,j)=>a|(1<<j),0),...parcelRect(i)}
});
function gridBounds(mask){
 let left=48,right=-16,bottom=0;
 for(const q of parcels)if(containsPlot(mask,q.i)){
  left=Math.min(left,q.left);right=Math.max(right,q.right);bottom=Math.max(bottom,q.bottom)
 }
 return {left,right,bottom,mask}
}
function allConnected(mask){
 if(!Number.isInteger(mask)||mask<1||mask>ALL_LAND||!(mask&START_MASK))return false;
 let reached=START_MASK,last=0;
 while(last!==reached){
  last=reached;
  for(const p of parcels)if(reached&p.edges)reached|=mask&(1<<p.i)
 }
 return mask===reached
}
function addParcel(b,i){
 const order=b.order||parcels.filter(p=>containsPlot(b.mask,p.i)).map(p=>p.i);
 return {...b,...gridBounds(b.mask|(1<<i)),order:[...order,i]}
}
function actualEstate(){
 const bounds={...gridBounds(START_MASK),order:[START_PLOT]},route=rectPath(3,3,12,7);
 return {lot:gridBounds(START_MASK),bounds,route,railOwned:route.length,works:0,plots:0}
}
function validMaskBox(b){
 if(!b||!allConnected(b.mask))return false;
 const q=gridBounds(b.mask);
 if(q.left!==b.left||q.right!==b.right||q.bottom!==b.bottom)return false;
 if(b.order!=null&&(!Array.isArray(b.order)||b.order.length!==plotCount(b.mask)||new Set(b.order).size!==b.order.length||b.order.some(i=>!containsPlot(b.mask,i))))return false;
 return [['minPlots',16],['minSlots',78],['minSeats',44],['minGrade',2],['rentCredit',100000]].every(([k,n])=>b[k]==null||Number.isInteger(b[k])&&b[k]>=0&&b[k]<=n)
}
function validateGridEstate(e){
 if(!e?.lot||!e.bounds)return false;
 if(e.lot.mask==null&&e.bounds.mask==null)return validEstate(e);
 if(!validMaskBox(e.lot)||!validMaskBox(e.bounds)||(e.bounds.mask&~e.lot.mask))return false;
 if(!Number.isInteger(e.works)||e.works<0||!Number.isInteger(e.plots)||!(e.plots===0||e.plots===plotCount(e.lot.mask)-1))return false;
 return Array.isArray(e.route)&&e.route.length<=4096&&e.route.every(t=>Array.isArray(t)&&t.length===2&&t.every(Number.isInteger))&&Number.isInteger(e.railOwned)&&e.railOwned>=e.route.length&&e.railOwned<=4096
}
// Purchase progression depends on how many parcels are held, never on direction.
// Thresholds, lot prices and construction budgets below are quoted in G.
const landSteps=[
 [3,3000,4200,1800],[6,8500,5600,2400],[10,18000,7000,3000],
 [14,32000,8750,3750],[19,50000,10500,4500],[24,72000,12600,5400],
 [30,100000,15400,6600],[37,136000,18200,7800],[44,180000,21700,9300],
 [51,234000,25200,10800],[59,300000,29400,12600],[67,380000,34300,14700],
 [76,476000,39900,17100],[86,590000,46200,19800],[96,725000,53200,22800]
].map(([lv,sales,price,cost],j)=>({lv,sales:gold21(sales),price:gold21(price),cost:gold21(cost),no:j+2}));
function parcelAlert(previousSales,previousLevel){
 const s=landSteps[plotCount(atLevel(0).estate.lot.mask)-1];
 if(s&&level()>=s.lv&&G.career.sales>=s.sales&&(previousLevel<s.lv||previousSales<s.sales))dispatch('up','第 '+s.no+' 块地已解锁，点余额查看预算')
}
function gridQuote(i){
 const e=G.estate,b=e.bounds,l=e.lot,q=parcels[i];
 if(!q||!Number.isInteger(i))return null;
 const owned=containsPlot(l.mask,i),built=containsPlot(b.mask,i);
 const adjacent=!!(q.edges&l.mask),connected=!!(q.edges&b.mask);
 const supported=!floorNo||containsPlot(atLevel(floorNo-1).estate.bounds.mask,i);
 // A saved deed grants the land, not a free permit for an unbuilt lot.
 const s=landSteps[Math.min(14,plotCount(owned?b.mask:l.mask)-1)];
 const qualified=level()>=s.lv&&G.career.sales>=s.sales;
 const ready=!floorNo&&!owned&&adjacent&&qualified;
 const room=!built&&owned&&connected&&supported&&qualified;
 const more=owned?l:gridBounds(l.mask|(1<<i)),next=built?b:addParcel(b,i);
 if(!built&&next.furniture)followWallFurniture(next);

 const price=owned?0:s.price,cost=built?0:furnishCost(landSteps[Math.min(14,plotCount(b.mask)-1)].cost);
 const rental=floorRent(next,G.seatCount)-floorRent(b,G.seatCount);
 return {i,p:{...q,...s},b,l,more,next,owned,built,adjacent,connected,supported,ready,room,qualified,price,cost,total:price+cost,rental,area:built?0:PLOT_AREA,landArea:owned?0:PLOT_AREA,floor:floorNo}
}
function firstExtension(){
 const quotes=parcels.map(q=>gridQuote(q.i));
 return (quotes.find(q=>q.room)||quotes.find(q=>q.ready&&q.connected)||quotes.find(q=>!q.owned&&q.connected)||quotes.find(q=>q.connected&&!q.built)||quotes[START_PLOT]).i
}
// Check again at the transaction boundary. Two rapid taps or a stale
// deputy suggestion must never buy twice or bypass structural support.
function commitParcel(old,buy,build){
 if(!old||G.pending||old.floor!==floorNo||old.b!==G.estate.bounds||old.l!==G.estate.lot)return false;
 const z=gridQuote(old.i);
 if(!z||z.built||(!buy&&!build)||buy&&!z.ready||build&&(!z.connected||!z.supported||!buy&&!z.room))return false;
 const payment=(buy?z.price:0)+(build?z.cost:0);
 if(build){
  const f=analyzeZones(z.next,allZones(),G.seatCount);
  if(f.error){if(!officeRunning)toast(f.error);return false}
 }
 if(!Number.isSafeInteger(payment)||!spend(payment))return false;
 if(buy){
  G.estate.lot=z.more;G.estate.plots=plotCount(z.more.mask)-1;
  for(const a of annex)if(a)a.estate.lot={...z.more}
 }
 if(build){
  G.estate.bounds=z.next;G.estate.works++;G.builds++;
  reseat(false)
 }
 return true
}
function buyAndBuild(z){return commitParcel(z,true,true)}
// V8 added strips of various widths. Cover every occupied tile and give
// one deed for each paid strip, even when several fit the same new parcel.
function coverLegacy(b){
 let mask=START_MASK;
 for(const q of parcels)if(q.left<b.right&&q.right>b.left&&q.top<b.bottom)mask|=1<<q.i;
 return mask
}
function migrateParcels(){
 if(G.estate.lot.mask!=null)return;
 const base=atLevel(0).estate,old=base.lot;
 let mask=coverLegacy(base.bounds);
 if(old.left<-2)mask|=1;
 if(old.right>18)mask|=4;
 if(old.bottom>15)mask|=32;
 for(const i of [0,2,5,4,6,3,7,9,8,10,11,13,12,14,15]){
  if(plotCount(mask)>=base.plots+1)break;
  if(parcels[i].edges&mask)mask|=1<<i
 }
 const lot=gridBounds(mask);
 onLevels(j=>{
  const e=G.estate,b=e.bounds,previous=floorRent(b,G.seatCount),bm=coverLegacy(b);
  const order=[START_PLOT,...parcels.filter(q=>q.i!==START_PLOT&&containsPlot(bm,q.i)).map(q=>q.i)];
  const next={...gridBounds(bm),order,minPlots:plotCount(bm),minSlots:fixtures(b).length,minSeats:seatAllowance(b,G.seatCount),minGrade:estateGrade(b)};
  next.rentCredit=Math.max(0,floorRent(next,G.seatCount)-previous);
  e.bounds=next;e.lot={...lot};e.plots=j?0:plotCount(mask)-1;
  for(const v of G.lounge.queue)delete v.dest;
  const oldTickets=G.service.tickets.length;
  reseat(false);
  if(oldTickets&&!G.service.tickets.length&&inLesson()&&G.lesson===4){
   const g=guests.find(g=>g.id===0);if(g&&!g.count)placeTicket(g,0,true)
  }
 });
 resetCamera()
}
