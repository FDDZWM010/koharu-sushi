'use strict';
// Station quotations are read-only. Use the same grid edge, crew roster and
// release point as the simulation so the final hand-off matches the preview.
const Chef20=(()=>{
 const price=15000;
 function preview(x,z,turn=0,id){
  const vacant=id==null;
  const chef=vacant?G.career.staff.findIndex((rank,i)=>rank&&staffFloor(i)<0&&!campAway(i)):id;
  const from=Number.isInteger(chef)&&chef>=0?cookArea(chef):-1;
  const q={x,z,turn,id,chef,from,zone:-1,dir:postDirs[turn],floor:floorNo,
   name:chefs[chef]?.name||'',cost:from<0?price:0,ok:false,error:'',draw:false};
  const fail=message=>{q.error=message;return q};
  if(G.pending)return fail('请在开店后安排厨房');
  if(!Number.isInteger(turn)||!q.dir)return fail('请选择出餐方向');
  if(!Number.isInteger(x)||!Number.isInteger(z)||!inShop(G.estate.bounds,x,z))return fail('请选择店内的方格');
  const cell=at(x,z),zone=q.zone=floorPlan.parts.findIndex(p=>postArea(p).inside.has(cell));
  const part=floorPlan.parts[zone];
  q.draw=Number.isInteger(chef)&&!!G.career.staff[chef]&&!campAway(chef)&&!foreignChef(chef);
  if(!part)return fail('厨房要建在回转带内侧');
  const crew=allZones()[zone].crew;
  if(crew.some(i=>{const p=cookPost(i,zone);return i!==chef&&p&&postKey(p)===cell})){
   q.draw=false;
   return fail('这里已有厨房，请换一个空格')
  }
  const ways=postOptions(part,x,z);
  if(!ways.length)return fail('厨房必须与回转带紧挨着');
  q.turns=ways.map(p=>postDirs.indexOf(p.dir));
  const station=ways.find(p=>p.dir===q.dir);
  if(!station)return fail('请旋转，'+ways.map(p=>postName(p.dir)).join('或')+'出餐');
  q.drop=station.drop;
  if(from!==zone&&crew.length>=sectionCapacity(zone))return fail(sectionName(zone)+'厨房已满，请扩建或换班');
  if(vacant&&chef<0)return fail('没有待命厨师，请去面试或调班');
  if(!Number.isInteger(chef)||!G.career.staff[chef])return fail('请先选择在职厨师');
  if(foreignChef(chef))return fail('请先在分区调度中调入本层');
  if(campAway(chef))return fail('师傅正在修行或试作，请等归队后再调整');
  if(from>=0&&from!==zone&&G.service.tickets.some(t=>t.cook===chef&&['prep','ready'].includes(t.step)))
   return fail('请等师傅交出手里的单点菜品再跨区');
  if(q.cost&&G.cash<q.cost)return fail('资金不足，还差 '+money(q.cost-G.cash));
  q.ok=true;return q
 }
 function paint(s,q){
  if(!q?.draw||q.floor!==floorNo)return s;
  // Rebuild the two actor lists. Never edit a live actor or its in-flight job.
  const id=q.chef;
  const actor={x:q.x+.5,z:q.z+.5,dir:q.dir,id:chefFace(id),cookId:id,
   uid:-1-id,act:'idle',zone:q.zone,job:null};
  s.people=s.people.filter(p=>p.cookId!==id);
  s.people.push(actor);
  s.zones=s.zones.map((z,i)=>({...z,people:s.people.filter(p=>p.zone===i)}));
  return s
 }
 function commit(quote){
  if(!quote?.ok||quote.floor!==floorNo)return false;
  const q=preview(quote.x,quote.z,quote.turn,quote.id);
  if(!q.ok||q.zone!==quote.zone||q.chef!==quote.chef||q.from!==quote.from||q.cost!==quote.cost)return false;
  const {zone,from,chef}=q,zones=allZones();
  // Pin legacy implicit positions first. Otherwise a newly assigned cook
  // could move a neighbour whose previous position was never saved.
  const posts={...G.estate.posts};
  for(const i of new Set([zone,from]))if(i>=0)for(const id of zones[i].crew){
   const point=cookPost(id,i);
   if(point)posts[id]=thinPost(point)
  }
  if(q.cost&&!spend(q.cost))return false;
  if(from!==zone){
   if(from>=0)zones[from].crew=zones[from].crew.filter(id=>id!==chef);
   zones[zone].crew.push(chef)
  }
  posts[chef]=thinPost(q);
  G.estate.posts=posts;G.arranged=true;
  resetOrders();
  if(from!==zone){
   if(from>=0)refill(from);
   refill(zone);campCheck()
  }
  save();return true
 }
 return {preview,paint,commit}
})();
