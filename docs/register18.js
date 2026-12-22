'use strict';
// Register routes use exactly the walkable cells that the planner validated.
// The reversed tree is shared by all parties, so at every merge there is one
// outgoing lane. Each walker reserves the next square before stepping into it.
const Register18=(()=>{
 const routes=new WeakMap();
 const active=g=>g.till18!=null;
 const key=(x,z)=>at(Math.floor(x),Math.floor(z));
 const face=(dx,dz)=>Math.abs(dx)>Math.abs(dz)?(dx>0?'right':'left'):(dz>0?'down':'up');
 function front(slot){
  const p=slots[slot];
  if(!p||G.props[slot]!=='till')return null;
  const desk=sodaFront(slot);
  if(!desk)return null;
  const [x,z]=cell(desk.dest);
  return {...desk,slot,dir:face(p.x-x-.5,p.z-z-.5),x:x+.5,z:z+.5}
 }
 function findDesk(preferred){
  if(preferred!=null&&G.props[preferred]==='till')return front(preferred);
  for(const slot in G.props)if(G.props[slot]==='till'){
   const desk=front(+slot);if(desk)return desk
  }
  return null
 }
 function tree(d){
  const {dest,slot}=d;
  const old=routes.get(floorPlan);
  if(old?.dest===dest)return old.via;
  const p=slots[slot],tail=2*dest-key(p.x,p.z);
  const q=[],via=new Map([[dest,-1]]);
  // Leave a side lane for paid guests heading to the entrance. A narrow
  // aisle that only leads to the till is still reachable on the second pass.
  if(floorPlan.from.has(tail)&&!furnishDoor(...cell(tail))){
   via.set(tail,dest);q.push(tail)
  }
  let added=false;
  for(let i=0;i<q.length||!added;i++){
   if(i===q.length){added=true;q.push(dest)}
   const k=q[i];
   for(const j of [k-1,k+1,k-tileStride,k+tileStride]){
    if(floorPlan.from.has(j)&&!via.has(j)){via.set(j,k);q.push(j)}
   }
  }
  routes.set(floorPlan,{dest,via});
  return via
 }
 function begin(g,d,path){
  Object.assign(g,{till18:d.slot,state:'toTill',act:'walk',flash:0,path,claim18:false,queued:false});
  delete g.lineAt18
 }
 function start(g){
  if(!g.count||g.queued)return false;
  const d=findDesk(),aisle=floorPlan.paths[g.si]?.at(-2);
  if(!d||!aisle)return false;
  const path=pathTo(tree(d),key(...aisle)).reverse();
  if(!path.length)return false;
  g.seat18=g.si;g.zone18=guestZone(g);
  begin(g,d,path);
  return true
 }
 function nearest(g,used){
  const k=key(g.x,g.z);
  if(floorPlan.from.has(k)&&!used?.has(k))return k;
  // A remodel can put furniture where someone was standing. Set them down
  // on the nearest clear square rather than walking through the new counter.
  let best=Infinity,open;
  for(const j of floorPlan.from.keys()){
   if(used?.has(j))continue;
   const [x,z]=cell(j),dist=(x+.5-g.x)**2+(z+.5-g.z)**2;
   if(dist<best){best=dist;open=j}
  }
  if(open!=null){const [x,z]=cell(open);g.x=x+.5;g.z=z+.5}
  return open
 }
 function exit(g){
  if(!active(g))return false;
  const path=pathTo(floorPlan.from,nearest(g)).reverse();
  path.push([8,.18]);
  Object.assign(g,{state:'fromTill',act:'walk',flash:0,path,claim18:false});
  return true
 }
 function reseat(){
  // Cancel walking reservations atomically. Parties that had just crossed a
  // tile boundary must not both claim the same next step after the change.
  const used=new Set(),parties=guests.filter(active).sort((a,b)=>+(b.state==='checkout')-+(a.state==='checkout'));
  for(const g of parties){
   g.si=seats[g.seat18]?g.seat18:0;g.queued=false;
   if(g.state==='fromTill'){exit(g);continue}
   const d=findDesk(g.till18);
   if(!d){
    // Old plans did not require a till to be reachable. Honor the bill
    // in place, then take the same clear route to the door.
    collect18(g);leave(g);continue
   }
   const k=nearest(g,used);
   if(k==null){collect18(g);leave(g);continue}
   used.add(k);
   const [x,z]=cell(k);g.x=x+.5;g.z=z+.5;
   if(g.state==='checkout'&&d.dest===k&&g.dir===d.dir){
    g.till18=d.slot;g.path=[];continue
   }
   begin(g,d,pathTo(tree(d),k).reverse())
  }
 }
 function valid(shop,s){
  const busy=new Set();
  return s.guests.every(g=>{
   if(!active(g))return !['toTill','tillLine','fromTill'].includes(g.state);
   if(!['toTill','tillLine','checkout','fromTill'].includes(g.state)||g.queued||!(g.count>0)||
    !Number.isInteger(g.till18)||g.till18<0||g.state!=='fromTill'&&shop.props[g.till18]!=='till'||
    !Number.isInteger(g.seat18)||g.seat18<0||g.seat18>=44||!Number.isInteger(g.zone18)||g.zone18<0||g.zone18>3||
    !Array.isArray(g.path)||g.path.length>4098||!g.path.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return false;
   if(g.state!=='checkout')return !!g.path.length;
   if(g.path.length||busy.has(g.till18))return false;
   busy.add(g.till18);return true
  })
 }
 function blocked(g,x,z){
  for(const h of guests){
   if(g===h||!active(h))continue;
   if(Math.hypot(h.x-x,h.z-z)<.68)return true;
   if(h.state==='fromTill'||!h.path.length||h.path[0][0]!==x||h.path[0][1]!==z)continue;
   if(h.claim18||h.lineAt18!=null&&(g.lineAt18==null||h.lineAt18<g.lineAt18||h.lineAt18===g.lineAt18&&h.uid<g.uid))return true
  }
  return false
 }
 function tick(g,dt){
  if(!active(g))return false;
  if(g.state==='checkout'){
   g.checkoutLeft-=dt;
   if(g.checkoutLeft<=0){collect18(g);leave(g)}
   return true
  }
  const leaving=g.state==='fromTill';
  let left=dt*(2.4+g.id%3*.15);
  while(left>0&&g.path.length){
   const [x,z]=g.path[0],dx=x-g.x,dz=z-g.z,d=Math.hypot(dx,dz);
   if(d>.001)g.dir=face(dx,dz);
   if(!leaving&&!g.claim18&&d>.01){
    if(blocked(g,x,z)){
     g.state='tillLine';g.act='idle';g.lineAt18??=simTime;
     return true
    }
    g.state='toTill';g.act='walk';g.claim18=true;delete g.lineAt18
   }
   if(d>left){g.x+=dx*left/d;g.z+=dz*left/d;return true}
   g.x=x;g.z=z;left-=d;g.path.shift();g.claim18=false
  }
  if(g.path.length)return true;
  if(leaving){
   streetDepart(g);guests.splice(guests.indexOf(g),1);
  }else{
   const d=front(g.till18);
   if(!d||d.dest!==key(g.x,g.z)){reseat();return true}
   Object.assign(g,{state:'checkout',act:'checkout',dir:d.dir,checkoutAt:simTime,checkoutLeft:2.8,flash:0})
  }
  return true
 }
 return {start,tick,active,valid,exit,reseat,front}
})();
