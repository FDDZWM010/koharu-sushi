'use strict';
// A bay number is an inventory ID. In a rearranged dining room its position
// is an absolute tile kept on that floor. A fourth field (1) marks stock
// objects that still follow their wall until the player moves them.
// The original V9 wall layout is left intact until a change is committed.
function furnishingSnapshot(){
 const positions={};
 for(const [j,type] of Object.entries(G.props)){
  const p=slots[j];
  positions[j]=[Math.floor(p.x),Math.floor(p.z),type];
  if(!G.estate.bounds.furniture||G.estate.bounds.furniture[j]?.[3])positions[j].push(1)
 }
 return positions
}
// Expanding the building can push the default wall stations outwards.
// First reserve every hand-placed object, then move only stock pieces.
function followWallFurniture(next){
 if(!next.furniture)return;
 const fresh=plotBays(next),items={},used=new Set(),pending=[];
 const put=(id,p)=>{
  items[id]=p;used.add(tileKey(p))
 };
 for(const [id,p] of Object.entries(next.furniture)){
  if(p[3])pending.push(+id);else put(id,p.slice())
 }
 for(const id of pending){
  const target=fresh[id],type=next.furniture[id][2];
  const free=p=>!used.has(at(p.x-.5,p.z-.5));
  const p=free(target)?target:fresh.find(free);
  put(id,[p.x-.5,p.z-.5,type,1])
 }
 next.furniture=items
}
function validFurnishing(b,props){
 if(b?.furniture===undefined)return true;
 const items=b.furniture;
 if(b.mask==null||!items||typeof items!=='object'||Array.isArray(items))return false;
 const limit=plotBays(b).length,used=new Set();
 if(props&&Object.keys(items).length!==Object.keys(props).length)return false;
 for(const [id,p] of Object.entries(items)){
  if(!Number.isInteger(+id)||String(+id)!==id||+id<0||+id>=limit||!Array.isArray(p)||p.length!==3&&(p.length!==4||p[3]!==1))return false;
  const [x,z,type]=p;
  if(!Number.isInteger(x)||!Number.isInteger(z)||!inShop(b,x,z)||furnishDoor(x,z)||used.has(at(x,z)))return false;
  if(typeof type!=='string'||!Object.hasOwn(facilities,type)||props&&props[id]!==type)return false;
  used.add(at(x,z))
 }
 return true
}
function furnishLabel(x,z){
 const i=plotIndex(x,z);if(i<0)return '店外';
 const r=parcelRect(i);
 return plotCode(i)+' · '+(Math.floor(x)-r.left+1)+' 列 '+(Math.floor(z)-r.top+1)+' 行'
}
const furnishDoor=(x,z)=>z<2&&(x===7||x===8);
// Unused positions are merely suggestions for the deputy. They don't block
// customers. Reserve occupied IDs first so placing over a suggested position
// cannot hide the empty ID or leave two pieces of furniture in one cell.
function furnitureBays(b,defaults){
 if(!b.furniture)return defaults;
 const out=Array(defaults.length),placed=new Set(),free=[];
 for(const [id,p] of Object.entries(b.furniture)){
  if(!Array.isArray(p)||+id>=out.length)continue;
  const [x,z]=p;
  out[id]={x:x+.5,z:z+.5};placed.add(at(x,z))
 }
 for(let i=0;i<defaults.length;i++){
  const p=defaults[i];if(placed.has(at(p.x-.5,p.z-.5)))continue;
  if(!out[i])out[i]=p;else free.push(p)
 }
 for(let i=0;i<out.length;i++)if(!out[i])out[i]=free.pop()||defaults[i];
 return out
}
function furnitureAt(b,x,z){
 if(!b.furniture)return false;
 for(const p of Object.values(b.furniture))if(p[0]===x&&p[1]===z)return true;
 return false
}
function fixtureWalls(b,bays){
 if(!b.furniture)return bays.map(p=>at(p.x-.5,p.z-.5));
 return Object.values(b.furniture).map(tileKey)
}
function furnitureCollision(b,occupied){
 if(!b.furniture)return;
 const p=Object.values(b.furniture).find(v=>occupied.has(tileKey(v)));
 if(p)return [p[0],p[1]]
}
// A person interacting with a machine or the cashier needs an actual
// reachable tile beside it. A diagonal across a wall cannot serve as access.
function furnitureApproach(x,z){
 const out=[];
 for(const [dx,dz] of cardinal)if(!furnishDoor(x+dx,z+dz))out.push(at(x+dx,z+dz));
 return out
}
function furnitureAccess(b){
 if(!b.furniture)return ()=>null;
 const visits=Object.values(b.furniture).filter(v=>isLounge(v[2])||v[2]==='till')
   .map(([x,z])=>({p:[x,z],near:furnitureApproach(x,z)}));
 return tree=>{
  for(const t of visits)if(!t.near.some(k=>tree.has(k)))return t.p;
  return null
 }
}
// The placement overlay can be redrawn at touch-move frequency. Classify
// static obstacles once per floor plan; run full navigation only on preview.
const furnishingIndexes=new WeakMap();
function furnishingIndex(){
 let result=furnishingIndexes.get(floorPlan);
 if(!result){
  const reserved=new Map(),inventory=new Map();
  for(const p of floorPlan.route)reserved.set(tileKey(p),'这里是回转带');
  for(const p of floorPlan.inside)reserved.set(tileKey(p),'这里是厨师工作区');
  for(const [x,z] of seats)reserved.set(at(x-.5,z-.5),'这里已有座位');
  let free=-1;
  for(let i=0;i<slots.length;i++){
   if(G.props[i])inventory.set(at(slots[i].x-.5,slots[i].z-.5),i);
   else if(free<0)free=i
  }
  result={reserved,inventory,free};furnishingIndexes.set(floorPlan,result)
 }
 return result
}
function furnishCell(x,z,type,from=-1){
 if(!Number.isInteger(x)||!Number.isInteger(z)||!inShop(G.estate.bounds,x,z))return '请选本层已建成的地板';
 if(furnishDoor(x,z))return '门口要留出通道';
 if(!Object.hasOwn(facilities,type))return '请选择要摆放的设施';
 if(type==='lab18'&&from===-1&&Lab18.owner()>=0)return '全店限设一台研究台，可在原楼层移动';
 if(from!==-1&&G.props[from]!==type)return '这件设施已经移动，请重新选择';
 const {reserved,inventory,free}=furnishingIndex(),k=at(x,z),other=inventory.get(k);
 if(other!==undefined&&other!==+from)return '这里已有'+facilities[G.props[other]][0];
 if(from===-1&&free<0)return '设施名额已满，请先扩建或回收';
 return reserved.get(k)||''
}
function furnishPreview(x,z,type,from=-1){
 from=Number(from);
 const fail=error=>({ok:false,error,slot:-1,x,z});
 if(G.pending)return fail('开店后再布置');
 if(!Number.isInteger(from)||from< -1)return fail('请选择要移动的设施');
 if(type==='screen'&&replayLayout19()){
  if(from<0&&!Build20.stock())return fail('竹子屏风已用完，请先补货。');
  if(from>=0&&slots[from]&&Build20.protectedWall([slots[from].x-.5,slots[from].z-.5]))return fail('这里是外墙，无法移动。')
 }
 const issue=furnishCell(x,z,type,from);
 if(issue)return fail(issue);
 let slot=from;
 if(slot<0){
  slot=slots.findIndex((p,i)=>!G.props[i]&&p.x===x+.5&&p.z===z+.5);
  if(slot<0)slot=furnishingIndex().free
 }
 const price=from<0?furnishCost(facilities[type][1]):0;
 if(from<0&&!price)return fail('这件设备只能移动');
 if(G.cash<price)return fail('还差 '+money(price-G.cash));
 const q={ok:true,error:'',slot,x,z,price};
 if(from>=0&&slots[from].x===x+.5&&slots[from].z===z+.5&&G.estate.bounds.furniture&&!G.estate.bounds.furniture[from]?.[3])return {...q,same:true};
 const furniture=furnishingSnapshot();furniture[slot]=[x,z,type];
 const b={...G.estate.bounds,furniture};
 // Do not solve a blocked aisle silently by abandoning existing seats.
 const blocked=new Set([...furnishingIndex().reserved.keys(),...Object.values(furniture).map(tileKey)]);
 const map=makeNavigator(b)(blocked);
 for(const [sx,sz] of seats){
  const n=at(sx-.5,sz-.5);
  if(!map.has(n-1)&&!map.has(n+1)&&!map.has(n+tileStride)&&!map.has(n-tileStride))return fail('这里会挡住通往座位的路')
 }
 if(furnitureAccess(b)(map))return fail('请在休闲设施和收银台旁留一格通道');
 const plan=analyzeZones(b,allZones(),G.seatCount);
 if(plan.error)return fail(plan.error);
 if(plan.places.length<capacity())return fail('这里会减少可用座位，请换一格');
 return q
}
// Moving a decoration should not restart a hand order that is already on
// its way. Keep the same seat and bill when the counters did not change.
function applyFurnishing(b,plan){
 const same=seats.length===plan.places.length&&plan.places.every((p,i)=>p.every((v,j)=>v===seats[i][j]));
 G.estate.bounds=b;
 if(!same){reseat(false);return}
 setFloor();
 const open=(x,z)=>floorPlan.from.has(at(Math.floor(x),Math.floor(z)));
 for(const g of guests){
  if(Register18.active(g)||g.queued||!g.path.length)continue;
  const enter=g.state==='in',path=enter?g.path.slice(0,-1):g.path;
  if(open(g.x,g.z)&&path.every(p=>open(...p)))continue;
  if(enter){g.x=8;g.z=.35;g.path=route(g.si)}
  else if(g.state==='out'){
   if(open(g.x,g.z))g.path=pathTo(floorPlan.from,at(Math.floor(g.x),Math.floor(g.z))).reverse().concat([[8,.18]]);
   else{g.x=8;g.z=.5;g.path=[[8,.18]]}
  }
 }
 Register18.reseat();
 for(const t of G.service.tickets)if(t.step==='serving'&&(!open(t.x,t.z)||!t.path.every(p=>open(...p)))){
  const g=guests.find(v=>v.uid===t.uid);if(!g)continue;
  const start=open(t.x,t.z)?at(Math.floor(t.x),Math.floor(t.z)):pickupForOrder(t);
  t.path=waiterRoute(start,g.si);[t.x,t.z]=t.path[0]
 }
 loungeReset()
}
function furnishPlace(x,z,type,from=-1){
 const q=furnishPreview(x,z,type,from);
 if(!q.ok||q.same)return q;
 const furniture=furnishingSnapshot();furniture[q.slot]=[x,z,type];
 if(officeRunning)furniture[q.slot].push(1);
 const b={...G.estate.bounds,furniture},plan=analyzeZones(b,allZones(),G.seatCount);
 if(q.price){
  if(!spend(q.price))return {...q,ok:false,error:'资金不足'};
  if(type==='screen'&&replayLayout19())Build20.supply(-1);
  G.builds++
 }
 G.props[q.slot]=type;if(type==='lab18'&&q.price)G.labBuild18=10;applyFurnishing(b,plan);
 return q
}
function furnishRemove(id){
 const slot=Number(id),type=G.props[slot],price=facilities[type]?.[1];
 if(G.pending||!price||!Number.isInteger(slot)||!slots[slot])return {ok:false,error:'这件设备不能回收'};
 const {x,z}=slots[slot],furniture=furnishingSnapshot();delete furniture[slot];
 const panelReturn=type==='screen'&&replayLayout19();
 if(panelReturn&&Build20.protectedWall([x-.5,z-.5]))return {ok:false,error:'这里是外墙，无法撤除。'};
 const b={...G.estate.bounds,furniture},plan=analyzeZones(b,allZones(),G.seatCount);
 if(plan.error)return {ok:false,error:plan.error};
 if(type==='lab18'&&G.lab18)return {ok:false,error:'请先完成试作并收录菜谱'};
 if(type==='lab18')delete G.labBuild18;
 const refund=panelReturn?0:price/2;
 if(panelReturn)Build20.supply(1);
 Seats18.release(slot);if(refund)spend(-refund);delete G.props[slot];delete G.estate.turn20?.[slot];Site20.clear(slot);applyFurnishing(b,plan);
 return {ok:true,error:'',slot,x:x-.5,z:z-.5,refund}
}
