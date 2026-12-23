'use strict';
// Each level holds its own lane graph, tickets and dining room. The guest book,
// chefs, recipes, purse, clock and review calendar belong to the whole shop.
let annex=[null],floorNo=0;
const towerIndex=()=>floorNo,towerCount=()=>annex.length;
const localKeys=['estate','props','seatCount','theme','curtain','lounge','service'];
function captureLevel(){
 const a={guests,plates,belt,spawnIn,fp:floorPlan};
 for(const key of localKeys)a[key]=G[key];
 return a
}
const atLevel=i=>i===floorNo?captureLevel():annex[i];
function staffFloor(i){
 if(cookArea(i)>=0)return floorNo;
 return annex.findIndex(a=>a?.estate.zones.some(z=>z.crew.includes(i)))
}
function foreignChef(i){return annex.some(a=>a?.estate.zones.some(z=>z.crew.includes(i)))}
function loadLevel(a){
 for(const k of localKeys)G[k]=a[k];
 guests=a.guests;plates=a.plates;spawnIn=a.spawnIn;belt=a.belt;
 if(!a.fp){setFloor();return}
 floorPlan=a.fp;lap=floorPlan.route.length;G.career.stage=estateGrade(G.estate.bounds);
 seats.splice(0,seats.length,...floorPlan.places);
 slots.splice(0,slots.length,...floorPlan.slots)
}
function swapLevel(i){
 if(i===floorNo)return;
 const data=annex[i];annex[floorNo]=captureLevel();annex[i]=null;floorNo=i;loadLevel(data)
}
function onLevels(fn){
 if(annex.length===1)return fn(0);
 const initial=floorNo;
 try{for(let j=0;j<annex.length;j++){swapLevel(j);fn(j)}}
 finally{swapLevel(initial)}
}
function towerInfo(i){
 const a=atLevel(i),stats=a.service.areas;
 return {area:areaOf(a.estate.bounds),seats:a.fp.places.length,occupied:a.guests.filter(v=>!v.queued&&v.state!=='out'&&!Register18.active(v)).length,
  orders:stats.reduce((n,x)=>n+x.plates,0),sales:stats.reduce((n,x)=>n+x.sales,0),crew:a.estate.zones.flatMap(z=>z.crew),
  zones:a.estate.zones.length,rent:floorRent(a.estate.bounds,a.seatCount)+seatFee19()*a.fp.places.length+Cash19.fees(a).total,theme:a.theme}
}
function towerGo(i){
 if(!Number.isInteger(i)||i<0||i>=towerCount()||G.pending)return false;
 swapLevel(i);fx=[];backKey='';pan=panY=0;magnify=1;resetCamera();fit();if(orbiting())orbitCenter();drawTime=-1;return true
}
function towerSave(){
 const other=annex.map(a=>{
  if(!a)return null;
  const {fp,plates,...rest}=a;
  return {...rest,plates:plates.map(p=>[p.a,G.recipes.indexOf(p.r),p.age||0,p.zone,p.maker??null])}
 });
 return {index:floorNo,other}
}
function towerValid(g,s,ix){
 const a=s.tower;
 if(!a||!Array.isArray(a.other)||!a.other.length||a.other.length>3||!ix(a.index,a.other.length)||a.other[a.index]!==null)return false;
 const roster=[],uids=[];let below;
 for(let i=0;i<a.other.length;i++){
  const v=a.other[i],t=i===a.index?g:v;
  if(!t||!validateGridEstate(t.estate)||!checkPosts(t.estate))return false;
  const b=t.estate.bounds;
  if(t.estate.lot.mask!==g.estate.lot.mask)return false;
  if(b.mask!=null&&(t.estate.plots!==(i?0:plotCount(t.estate.lot.mask)-1)||below&&(b.mask&~below.mask)))return false;
  if(below&&(b.left<below.left||b.right>below.right||b.bottom>below.bottom))return false;
  below=b;
  roster.push(...t.estate.zones.flatMap(z=>z.crew));
  if(i!==a.index){
   if(!ix(v.theme,3)||!ix(v.curtain,3)||!ix(v.seatCount,15)||v.seatCount<4||!Number.isFinite(v.spawnIn)||!Number.isFinite(v.belt))return false;
   if(!Object.entries(v.props).every(([k,x])=>ix(+k,fixtures(b).length)&&Object.hasOwn(facilities,x)))return false;
   if(!Array.isArray(v.guests)||v.guests.length>64||!v.guests.every(d=>ix(d.id,58)&&(i===0||!invitedGuest(d.id))&&Number.isFinite(d.uid)&&Array.isArray(d.path)&&[d.wait,d.x,d.z,d.timer,d.count,d.tip].every(Number.isFinite)))return false;
   if(!Array.isArray(v.plates)||v.plates.length>320||!v.plates.every(p=>ix(p[1],g.recipes.length)&&Number.isFinite(p[0]))||!serviceValid({...g,...v},v,ix))return false
  }
  uids.push(...(i===a.index?s:v).guests.map(d=>d.uid))
 }
 return new Set(roster).size===roster.length&&new Set(uids).size===uids.length
}
function loadTower(s){
 annex=[null];floorNo=0;
 if(!s.tower)return;
 floorNo=s.tower.index;
 annex=s.tower.other.map(a=>a?{...a,plates:a.plates.map(([a,i,age,zone,maker=null])=>({a,r:G.recipes[i],age,zone,maker}))}:null);
 onLevels(()=>{})
}
function levelCanServe(skip=-1,i=floorNo){
 const crew=atLevel(i).estate.zones.flatMap(z=>z.crew);
 return crew.some(id=>id!==skip&&!campAway(id)&&active().some(r=>dishRank(r)<=G.career.staff[id]))
}
function towerDonor(){
 return G.career.staff.map((_,i)=>i).filter(i=>{
  const n=staffFloor(i);
  if(!G.career.staff[i]||campAway(i)||!active().some(r=>dishRank(r)<=G.career.staff[i]))return false;
  return n<0||levelCanServe(i,n)&&!atLevel(n).service.tickets.some(t=>t.cook===i)
 }).sort((a,b)=>Number(staffFloor(a)>=0)-Number(staffFloor(b)>=0)||G.career.staff[b]-G.career.staff[a])[0]
}
function towerQuote(){
 const two=towerCount()===1,lv=two?9:35,sales=two?1250000:8500000,cost=furnishCost(two?320000:1250000);
 const donor=towerDonor(),needChef=donor==null;
 const why=towerCount()>=3?'已经达到三层上限':level()<lv?'店铺等级需达到 Lv.'+lv:G.career.sales<sales?'累计营业额还差 '+money(sales-G.career.sales):needChef?'请招募一位会做在售菜的厨师，或等待订单送达':G.cash<cost?'资金还差 '+money(cost-G.cash):'';
 return {lv,sales,cost,needChef,donor,why,can:!why}
}
function towerBuild(){
 const q=towerQuote();if(G.pending||!q.can||!spend(q.cost))return false;
 const origin=floorNo,id=q.donor,from=staffFloor(id),idx=annex.length;
 if(from>=0){
  swapLevel(from);
  for(const z of allZones())z.crew=z.crew.filter(k=>k!==id);
  serviceRefresh()
 }
 const e=actualEstate(),base=atLevel(0);e.lot={...base.estate.lot};
 e.zones=[{route:e.route,tier:1,phase:0,crew:[id]}];
 annex.push({estate:e,seatCount:10,theme:base.theme,curtain:base.curtain,props:{0:'bamboo',1:'shelf',5:'bamboo',11:'till'},lounge:loungeStart(),
  service:{areas:dailyAreas(),tickets:[],recent:[],serial:0,policy:'auto',servers:1,licenses:[1,1,1,1]},guests:[],plates:[],belt:0,spawnIn:.15});
 G.builds++;swapLevel(idx);Cash19.init();serviceRefresh(true);if(officeRunning)swapLevel(origin);else towerGo(idx);sound('up');return true
}
const seatFee19=()=>G?.opening17>=3?200:20;
function seatFees18(){
 let cost=0;for(let i=0;i<annex.length;i++)cost+=atLevel(i).fp.places.length*seatFee19();
 return cost
}
function buildingRent(){
 let v=0;for(let i=0;i<annex.length;i++){
  const t=atLevel(i);v+=floorRent(t.estate.bounds,t.seatCount)+seatFee19()*t.fp.places.length+Cash19.fees(t).total
 }
 return v
}
function levelReadyEverywhere(){return annex.every((a,i)=>levelCanServe(-1,i))}
function floorNameFor(i){const j=staffFloor(i);return j<0?'待命':(j+1)+' 楼 · '+sectionName(atLevel(j).estate.zones.findIndex(z=>z.crew.includes(i)))}
function towerHud(){
 const b=$('storeys');$('floorValue').textContent=(floorNo+1)+' 楼';
 b.classList.toggle('news',towerCount()<3&&towerQuote().can)
}
