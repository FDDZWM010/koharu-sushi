'use strict';
// A zone owns a disjoint belt, a phase, and an exclusive roster. Recipes may be
// designed in advance. Only a qualified chef may put one on a belt or a ticket.
const sectionName=i=>'ABCD'[i]+' 区', zoneColors=['#b84439','#197562','#40599c','#8a447c'];
const tracks=['','普通回转带','双层特急带','跨区特急带'], serviceTier=[0,1,12,29], tierCost=[0,0,gold21(2400),gold21(6500)];
const serviceModes=['回转','单点','两用'], dispatchNames={rail:'普通带',walk:'服务员',upper:'上层专送',link:'跨区特急'};
const allZones=()=>G.estate.zones;
const guestZone=g=>seats[g.si][4];
const isCommon=r=>r.active&&r.mode!==1, isCustom=r=>r.active&&r.mode!==0;
const dailyAreas=()=>Array.from({length:4},()=>({sales:0,plates:0,count:0,cross:0,seconds:0}));
const newFigures=()=>({custom:0,cross:0,premium:0,leisure:0,manual:0,express:0,ordinary:0,dropped:0});
function dishRank(r){
 if(r.extra>=5)return 1;
 const raw=[1,2,1,2,1,3,3,4,4,5][r.fish];
 const detail=r.extra===4||r.base===2&&r.extra!==0||r.base===1&&r.extra===3;
 return Math.min(5,raw+(detail?1:0))
}
function zoneCrew(i,plan=floorPlan){
 const z=allZones()[i],staff=z?z.crew:[];
 return staff.filter(id=>G.career.staff[id]>0&&!campAway(id)).slice(0,Math.min(2+G.career.stage,plan.parts[i]?.cooks.length||0))
}
function cookArea(id){return allZones().findIndex(z=>z.crew.includes(id))}
function ability(i){return Math.max(0,...zoneCrew(i).map(j=>G.career.staff[j]))}
const canMake=(r,i)=>ability(i)>=dishRank(r);
const kitchens=r=>allZones().map((_,i)=>i).filter(i=>canMake(r,i));
const saleReady=()=>G.recipes.some(r=>r.active&&kitchens(r).length);
function canStudy(id){
 if(G.career.entry?.chef===id)return false;
 if(foreignChef(id))return levelCanServe(id,staffFloor(id));
 return allZones().some((_,i)=>zoneCrew(i).some(j=>j!==id&&active().some(r=>G.career.staff[j]>=dishRank(r))))
}
function sectionSpeed(i,staff=zoneCrew(i)){
 const hands=staff.reduce((n,j)=>n+beltHand(j),0),points=staff.reduce((n,j)=>n+G.career.staff[j]*beltHand(j),0);
 return 1.32+councilBonus('belt')+G.career.stage*.13+hands*.105+Math.min(.45,points*.03)
}
function sectionCapacity(i,plan=floorPlan){
 return Math.min(2+G.career.stage,plan.parts[i].cooks.length)
}
function initialService(){
 const e=G.estate,c=G.career;
 const ids=[c.chief,...c.staff.map((n,i)=>i).filter(i=>i!==c.chief&&c.staff[i]).sort((a,b)=>c.staff[b]-c.staff[a])];
 e.zones=[{route:e.route,crew:ids.slice(0,2+estateGrade(e.bounds)),phase:0,tier:1}];
 G.service={areas:dailyAreas(),tickets:[],recent:[],serial:0,policy:'auto',servers:1,licenses:[1,1,1,1]};
 G.camp=campStart();G.lounge=loungeStart();
 for(const r of G.recipes)r.mode=2;
 for(const s of [...G.history,G.stats])Object.assign(s,newFigures());
 G.version=7;
}
function serviceValid(g,s,ix){
 const z=g.estate.zones,o=g.service;
 if(!Array.isArray(z)||!z.length||z.length>4||!o||!ix(o.servers-1,2)||!['auto','walk','rail'].includes(o.policy)||!Number.isInteger(o.serial))return false;
 if(!Array.isArray(o.areas)||o.areas.length!==4||!o.areas.every(a=>a&&Object.keys(dailyAreas()[0]).every(k=>Number.isFinite(a[k])&&a[k]>=0)))return false;
 if(!Array.isArray(o.licenses)||o.licenses.length!==4||!o.licenses.every(x=>ix(x-1,3)))return false;
 if(!Rail17.valid(g,s)||!Seats18.valid(g)||!Register18.valid(g,s))return false;
 if(!z.every((p,i)=>p&&Array.isArray(p.crew)&&p.crew.every(j=>ix(j,g.career.staff.length)&&g.career.staff[j])&&p.tier===o.licenses[i]&&Number.isFinite(p.phase)&&Array.isArray(p.route)&&p.route.length<=4096&&p.route.every(t=>Array.isArray(t)&&t.length===2&&t.every(Number.isInteger))))return false;
 const chefs=z.flatMap(p=>p.crew);
 if(new Set(chefs).size!==chefs.length||!chefs.length||z.reduce((n,p)=>n+p.route.length,0)>g.estate.railOwned)return false;
 if(!g.recipes.every(r=>ix(r.mode,3))||!validCamp(g)||!validLounge(g))return false;
 const f=analyzeZones(g.estate.bounds,z,g.seatCount);
 if(f.error||!s.guests.every(p=>ix(p.si,f.places.length)))return false;
 const validTicket=t=>t&&(t.price==null||Number.isSafeInteger(t.price)&&t.price>=0)&&ix(t.recipe,g.recipes.length)&&ix(t.zone,z.length)&&ix(t.source,z.length)&&ix(t.cook,g.career.staff.length)&&Object.hasOwn(dispatchNames,t.kind)&&Number.isFinite(t.age)&&Number.isInteger(t.id);
 if(!Array.isArray(o.tickets)||o.tickets.length>44||!Array.isArray(o.recent)||o.recent.length>10||!o.recent.every(t=>ix(t.recipe,g.recipes.length)&&ix(t.cook,g.career.staff.length)&&ix(t.zone,4)&&ix(t.source,4)&&ix(t.gid,g.version>=8?58:24)&&Object.hasOwn(dispatchNames,t.kind)&&Number.isFinite(t.age)))return false;
 if(!o.tickets.every(t=>validTicket(t)&&s.guests.some(v=>v.uid===t.uid&&v.state==='wait'&&v.id===t.gid)&&['prep','ready','serving','transfer','travel'].includes(t.step)&&[t.a,t.wait,t.left,t.start].every(Number.isFinite)&&(t.step!=='transfer'||(t.span>0&&Array.isArray(t.bridge)&&t.bridge.length===4&&t.bridge.every(Number.isFinite)))&&(t.step!=='serving'||(Array.isArray(t.path)&&t.path.every(v=>Array.isArray(v)&&v.every(Number.isFinite))&&Number.isFinite(t.x)&&Number.isFinite(t.z)))))return false;
 if(!o.tickets.every(t=>(t.stock22==null||typeof t.stock22==='boolean'&&(!t.stock22||t.zone===t.source&&t.kind==='rail'))&&
   (t.onBelt22==null||Number.isFinite(t.onBelt22)&&t.onBelt22>=0)))return false;
 if(!o.tickets.every(t=>t.drop==null||ix(t.drop,z[t.source].route.length)&&['up','right','down','left'].includes(t.dir)&&Number.isInteger(t.steps)&&t.steps>=1&&t.steps<=64&&(t.carry==null||Number.isFinite(t.carry)&&t.carry>=0&&t.carry<=3.38)))return false;
 if(o.returning!==undefined&&(!Array.isArray(o.returning)||o.returning.length>o.servers||
  !o.returning.every(p=>p&&ix(p.server,o.servers)&&[p.bow,p.x,p.z,p.wait].every(Number.isFinite)&&
  p.bow>=0&&p.bow<=1&&postDirs.includes(p.walkDir)&&Array.isArray(p.path)&&p.path.length<=4096&&
  p.path.every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite)))))return false;
 if(!o.tickets.every(t=>t.slide==null||t.drop!=null&&Array.isArray(t.slide)&&t.slide.length===2&&t.slide.every(Number.isFinite)&&Number.isFinite(t.carry)))return false;
 if(!o.tickets.every(t=>t.take==null||Number.isFinite(t.take)&&t.take>=0&&t.take<=serverPickup))return false;
 return kitchenValid(g,ix)&&s.plates.every(p=>ix(p[3],z.length)&&(p[4]==null||ix(p[4],g.career.staff.length)))
}
// V11 saves may still have a released tray crossing a preparation island.
// Current stations always face the next cell and have no extra travel.
function postDelay(post){return Math.min(15,Math.max(0,post.steps-1))/5}
function railGap(a,b,n){const d=Math.abs(a-b);return Math.min(d,n-d)}
const freshSeconds=22;
const railRun=(drop,target,n)=>(target-drop+n)%n;
function postCoverage(post,i){
 const part=floorPlan.parts[i],reach=freshSeconds*sectionSpeed(i);
 return part.places.filter(seat=>railRun(post.drop,seat[3],part.route.length)<reach).length
}
// A server collects food in the nearest open aisle beyond the real drop.
// The current seating graph already excludes tables, diners and other belts.
// Cache these tiles per floor plan, never across a remodel.
function pickupTile(part,drop,dir){
 const key=drop+':'+dir;
 if(part.pickups.has(key))return part.pickups.get(key);
 const [x,z]=part.route[drop],dx=dir==='right'?1:dir==='left'?-1:0,dz=dir==='down'?1:dir==='up'?-1:0;
 let tile=at(x+dx,z+dz);
 if(!floorPlan.from.has(tile)||z+dz===0){
  let best=Infinity;
  tile=at(8,0);
  for(const k of floorPlan.from.keys()){
   const [u,v]=cell(k);if(!v)continue;
   const d=(u-x-dx)**2+(v-z-dz)**2+.15*((u-x)**2+(v-z)**2);
   if(d<best){best=d;tile=k}
  }
 }
 part.pickups.set(key,tile);return tile
}
function pickupForOrder(t){
 const p=floorPlan.parts[t.source];
 return t.drop==null?p.handoff:pickupTile(p,t.drop,t.dir)
}
function initLoops(){
 // A freshly placed fixture may invalidate a runner's return aisle.
 if(G.service?.returning?.length){
  const open=([x,z])=>floorPlan.from.has(at(Math.floor(x),Math.floor(z)));
  G.service.returning=G.service.returning.filter(p=>open([p.x,p.z])&&p.path.every(open))
 }
 for(const p of floorPlan.parts){
  p.cap=Math.min(80,Math.floor(p.route.length*.50));
  p.pickups=new Map();
  // Older saves may have a completed order but no stored post.
  p.handoff=pickupTile(p,p.service[0],'')
 }
}
// A menu edit should never turn food already on the belt into another dish.
// Queue one serving for the next gap at a qualified cook's outlet instead.
function prioritizeDish(i,r){
 if(isCommon(r)&&canMake(r,i))floorPlan.parts[i].nextDish=r
}
function serviceRefresh(reset=false){
 if(reset){G.service.jobs={};G.service.returning=[]}else reconcileKitchen();
 plates=reset?[]:plates.filter(p=>allZones()[p.zone]&&isCommon(p.r)&&canMake(p.r,p.zone));
 for(let i=0;i<allZones().length;i++)refill(i,reset)
}
// Prepared dishes keep going to the original diners after a shift change.
function resetOrders(remodel=false){
 const s=G.service,old=s.tickets,redo=[];
 s.tickets=[];
 for(const t of old){
  const g=guests.find(g=>g.uid===t.uid);
  if(!g||g.queued||g.state!=='wait'){if(g)g.tried=false;G.stats.dropped++;continue}
  if(!remodel&&(t.step!=='prep'||zoneCrew(t.source).includes(t.cook))){
   const j=s.jobs?.[t.cook];
   if(t.step==='prep'||t.step==='ready'&&j?.ticket===t.id&&j.progress<handRelease&&zoneCrew(t.source).includes(t.cook))ticketRoute(t,g);
   s.tickets.push(t)
  }
  else redo.push([g,t])
 }
 for(const [g,t] of redo){
  g.tried=false;
  if(placeTicket(g,t.recipe,t.hand,t)){g.wait=0}
  else{G.stats.dropped++;mote(g,'改点别的吧')}
 }
 reconcileKitchen()
}
function ticketOf(g){return G.service.tickets.find(t=>t.uid===g.uid)}
function sendMethod(i,j){
 const policy=G.service.policy,tier=allZones()[i].tier;
 if(policy==='walk')return 'walk';
 if(i!==j)return tier===3?'link':'walk';
 if(policy==='rail'||tier===1)return 'rail';
 return 'upper'
}
// Preparation work is saved in normalized units. A chef's pace and
// hand-off are applied in benchTime and in the remaining queue estimate.
function prepSeconds(r,cook){
 return Math.max(.7,1.4+dishRank(r)*.68-G.career.staff[cook]*.26-(r.base===chefs[cook].special?.18:0))
}
// Estimate the time from each qualified chef's actual post to the seat.
// The preview and the live order use the same decision. Local orders stay
// local. Crossing to a different kitchen is a fallback for a missing skill.
function planTicket(r,dest,si,stock22=false){
 const choices=kitchens(r);
 if(!choices.length||stock22&&!choices.includes(dest))return null;
 const source=choices.includes(dest)?dest:choices.sort((a,b)=>busyIn(a)-busyIn(b))[0];
 const kind=stock22?'rail':sendMethod(dest,source),p=floorPlan.parts[source],n=p.route.length,seat=seats[si];
 const speed=kind==='rail'?sectionSpeed(dest):6.8;
 let best=Infinity,cook;
 for(const id of zoneCrew(source)){
  if(G.career.staff[id]<dishRank(r)||stock22&&!localReach22({si},r,id))continue;
  const post=cookPost(id,source),[x,z]=p.route[post.drop];
  const rate=workRate(id),job=G.service.jobs?.[id];
  let queue=kitchenLoad(id,rate);
  for(const o of G.service.tickets){
   if(o.cook!==id||o.step!=='prep'||job?.ticket===o.id)continue;
   const units=prepSeconds(G.recipes[o.recipe],id);
   queue+=benchTime(units,rate)*clamp(o.wait/units,0,1)+handCarry+handReturn
  }
  const distance=!seat?0:kind==='walk'||kind==='link'?Math.hypot(x+.5-seat[0],z+.5-seat[1])/(kind==='walk'?3.9:8):railRun(post.drop,seat[3],n)/speed;
  const reserve=!inLesson()&&job&&job.ticket==null&&G.recipes[job.recipe]===r&&(job.progress<handReach||kind==='rail'&&job.progress<handRelease);
  const eta=distance+(reserve?kitchenLoad(id,rate)-handReturn:queue+benchTime(prepSeconds(r,id),rate)+handCarry);
  if(eta<best){best=eta;cook=id}
 }
 return cook==null?null:{cook,source,kind}
}
function busyIn(j){return G.service.tickets.filter(t=>t.source===j&&t.step==='prep').length}
// Store the hand-off on the ticket. Unfinished work follows the chef,
// whereas completed dishes keep their original dispatch point in transit.
function ticketRoute(t,g){
 const post=cookPost(t.cook,t.source);
 const part=floorPlan.parts[t.zone],n=part.route.length;
 let start=post.drop;
 if(t.source!==t.zone){
  const [x,z]=floorPlan.parts[t.source].route[post.drop];
  let best=Infinity;
  for(let k=0;k<n;k++){
   const [u,v]=part.route[k],d=(u-x)**2+(v-z)**2;
   if(d<best){best=d;start=k}
  }
 }
 Object.assign(t,{drop:post.drop,steps:post.steps,dir:post.dir,start,a:start,left:railRun(start,seats[g.si][3],n)})
}
function placeTicket(g,index,hand=false,prior=null,stock22=!!prior?.stock22){
 if(!g||g.queued||g.state!=='wait'||ticketOf(g))return false;
 const r=G.recipes[index],zone=guestZone(g),s=G.service;
 if(!r||(!prior&&(!(stock22?isCommon(r):isCustom(r))||!affordable22(r,g))))return false;
 const source=planTicket(r,zone,g.si,stock22);
 if(!source)return false;
 const t={...source,zone,stock22,recipe:index,price:prior?.price??r.price,id:prior?.id??++s.serial,uid:g.uid,gid:g.id,hand,step:'prep',
  age:prior?.age||0,wait:prepSeconds(r,source.cook)};
 ticketRoute(t,g);
 s.tickets.push(t);g.tried=true;g.flash=0;
 // A matching plate can be reserved while it is still being made.
 const j=s.jobs?.[t.cook];
 if(!inLesson()&&j&&j.ticket==null&&j.recipe===index&&j.source===t.source&&(j.progress<handReach||t.kind==='rail'&&j.progress<handRelease)){
  j.kind=t.kind;j.ticket=t.id;t.wait=Math.max(0,1-j.progress/handReach)*j.prep;
  if(j.progress>=handReach){t.step='ready';t.carry=j.carry*(handRelease-j.progress)/(handRelease-handReach)}
 }else if(!j)beginCook(t.cook,t.source,index,t);
 if(hand&&!prior)mote(g,'已下单');
 return true
}
function requestOrder(g){
 if(ticketOf(g))return;
 const incoming=dispatchWish22(g);
 if(incoming||ticketOf(g))return incoming;
 // Only additional plates and unavailable wishes use discretionary ordering.
 if(g.tried||g.wait<(g.liked?1.05:3.2)||G.elapsed>=DAY-6)return;
 g.tried=true;
 // Diners outside every fresh-plate arc can order from the custom menu.
 // A long loop should reward spreading chefs out along different sides.
 const i=guestZone(g),n=allZones()[i].route.length,reach=freshSeconds*sectionSpeed(i);
 const nearbyRank=Math.max(0,...zoneCrew(i).map(id=>railRun(cookPost(id,i).drop,seats[g.si][3],n)<reach?G.career.staff[id]:0));
 const common=G.recipes.some(r=>isCommon(r)&&dishRank(r)<=nearbyRank);
 const options=G.recipes.filter(r=>isCustom(r)&&affordable22(r,g)&&kitchens(r).length);
 if(!options.length)return;
 const limited=options.filter(r=>!isCommon(r)||dishRank(r)>nearbyRank);
 if(common&&Math.random()>(limited.length?.55:.21))return;
 const r=rand(limited.length&&Math.random()<.8?limited:options);
 placeTicket(g,G.recipes.indexOf(r))
}
// Shortest walk on the same walkable cells as the customers. Both ends are
// aisle cells, so no delivery ever walks through a counter or occupied stool.
function waiterRoute(start,si){
 const end=route(si).at(-2),last=at(end[0]-.5,end[1]-.5),q=[start],via=new Map([[start,-1]]);
 for(let i=0;i<q.length&&!via.has(last);i++){
  const k=q[i];
  for(let j of [k-1,k+1,k-tileStride,k+tileStride])if(floorPlan.from.has(j)&&!via.has(j)){via.set(j,k);q.push(j)}
 }
 return pathTo(via,last)
}
function launchOrder(t,g){
 const s=G.service,p=floorPlan.parts[t.zone];
 if(t.kind==='walk'){
  const free=[0,1].slice(0,s.servers).find(i=>!s.tickets.some(v=>v.step==='serving'&&v.server===i)&&!s.returning?.some(v=>v.server===i));
  if(free==null)return;
  const path=waiterRoute(pickupForOrder(t),g.si);
  t.step='serving';t.server=free;t.path=path;t.x=path[0][0];t.z=path[0][1];t.walkDir='down';t.wait=.58;t.take=serverPickup;
  const [x,z]=floorPlan.parts[t.source].route[t.drop??floorPlan.parts[t.source].service[0]];
  t.walkDir=facePass(t,x+.5,z+.5);
 }else {
  if(s.tickets.some(v=>v!==t&&v.zone===t.zone&&(v.kind==='rail')===(t.kind==='rail')&&['travel','transfer'].includes(v.step)&&railGap(v.a,t.start,p.route.length)<1.3))return;
  if(t.kind==='rail'&&!swapSample(t.zone,t.start))return;
  t.step=t.kind==='link'?'transfer':'travel';
  if(t.step==='transfer'){
   const origin=floorPlan.parts[t.source];
   const [x,z]=origin.route[t.drop??origin.service[0]],[x1,z1]=p.route[t.start];
   t.bridge=[x+.5,z+.5,x1+.5,z1+.5];t.wait=t.span=.35+Math.hypot(x-x1,z-z1)/8
  }
 }
}
function facePass(t,x,z){
 const dx=x-t.x,dz=z-t.z;
 return Math.abs(dx)>Math.abs(dz)?(dx<0?'left':'right'):(dz<0?'up':'down')
}
function walkTicket(t,dt){
 if(t.take>0){t.take=Math.max(0,t.take-dt);return false}
 const v=t.path[0];if(!v){t.wait-=dt;return t.wait<=0}
 const [x,z]=v,dx=x-t.x,dz=z-t.z,d=Math.hypot(dx,dz),step=dt*3.9*Team23.pace(t.server);
 if(d<=step){t.x=x;t.z=z;t.path.shift()}
 else {t.x+=dx*step/d;t.z+=dz*step/d;t.walkDir=Math.abs(dx)>Math.abs(dz)?(dx>0?'right':'left'):(dz>0?'down':'up')}
 return false
}
function ticketTick(dt,speeds){
 const s=G.service;
 // A sale completes as soon as the dish reaches the diner, independently
 // of the bow and empty-handed walk back to the pickup counter.
 if(s.returning?.length)s.returning=s.returning.filter(p=>{
  if(p.bow<1){p.bow=Math.min(1,p.bow+dt/.48);return true}
  return !walkTicket(p,dt)
 });
 for(const t of [...s.tickets]){
  const g=guests.find(v=>v.uid===t.uid);
  if(!g||g.queued||g.state!=='wait'){s.tickets.splice(s.tickets.indexOf(t),1);continue}
  t.age+=dt;let delivered=false;
  if(t.step==='ready'&&(t.slide||s.jobs?.[t.cook]?.ticket!==t.id)){
   // Preserve ready plates from older saves and reassigned stations.
   if(t.carry>0)t.carry=t.carry>dt+.000001?t.carry-dt:0;
   if(!t.carry){
    if(t.slide&&t.kind==='rail'&&!clearLanding(t.zone,t.start,0,speeds[t.zone])){
     t.blocked=(t.blocked||0)+dt;if(t.blocked<1.2)continue
    }
    launchOrder(t,g);
    if(t.step!=='ready')delete t.slide
   }
  }
  else if(t.step==='serving'){
   delivered=walkTicket(t,dt);
   if(!t.path.length)t.walkDir=facePass(t,g.x,g.z)
  }
  else if(t.step==='transfer'){t.wait-=dt;if(t.wait<=0)t.step='travel'}
  else if(t.step==='travel'){
   const speed=t.kind==='rail'?speeds[t.zone]:t.kind==='upper'?6.8:9.4;
   if(t.stock22)t.onBelt22=(t.onBelt22||0)+dt;
   const d=Math.min(t.left,speed*dt);
   t.a=(t.a+d)%floorPlan.parts[t.zone].route.length;t.left-=d;
   delivered=t.left<=.0001
  }
  if(delivered){
   if(t.kind==='walk')Team23.delivered(t,g);
   const r=G.recipes[t.recipe],stats=G.stats;
   if(!t.stock22){
    const tally=s.areas[t.zone];tally.count++;tally.seconds+=t.age;if(t.source!==t.zone)tally.cross++;
    stats.custom++;if(t.source!==t.zone)stats.cross++;
    if(t.kind==='walk')stats.manual++;else if(t.kind==='rail')stats.ordinary++;else stats.express++;
   }
   eat(g,r,t.hand,t.cook,t.price,!t.stock22,t.stock22?t.onBelt22:undefined);
   g.mealRoute=t.kind;
   if(t.kind==='walk'){
    g.serverFrom={x:t.x,z:t.z};
    const path=waiterRoute(pickupForOrder(t),g.si).reverse();
    (s.returning??=[]).push({x:t.x,z:t.z,server:t.server,walkDir:t.walkDir,path,bow:0,wait:0})
   }
   const {id,source,zone,cook,kind,recipe,gid,age,drop,steps,dir}=t;
   s.recent.unshift({id,source,zone,cook,kind,recipe,gid,age,drop,steps,dir,day:G.day,stock22:t.stock22});s.recent=s.recent.slice(0,10);
   s.tickets.splice(s.tickets.indexOf(t),1)
  }
 }
 kitchenTick(dt,speeds)
}

function serviceTick(dt){
 Team23.tick(dt);
 if(!floorNo){talentTick(dt);buzzTick(dt)}
 G.service.clock=(G.service.clock||0)-dt;
 if(G.service.clock<=0){
  G.service.clock=1;campCheck();
  plates=plates.filter(p=>isCommon(p.r)&&canMake(p.r,p.zone))
 }
 loungeTick(dt);
 const speeds=allZones().map((z,i)=>{
  const speed=sectionSpeed(i);z.phase=(z.phase+speed*dt)%z.route.length;return speed
 });
 belt=allZones()[0].phase;
 for(const p of plates){
  const n=allZones()[p.zone].route.length;
  p.a=(p.a+dt*speeds[p.zone])%n;p.age+=dt
 }
 plates=plates.filter(p=>{if(p.age<freshSeconds)return true;Rail17.expire(p);return false});
 ticketTick(dt,speeds)
}
function orderSprites(people,dishes){
 for(const v of G.service.returning||[]){
  people.push({x:v.x,z:v.z,id:34+v.server,dir:v.walkDir,uid:900000+v.server,
   act:'return',bow:v.bow<1?v.bow:undefined})
 }
 for(const t of G.service.tickets){
  const r=G.recipes[t.recipe];
  if(t.step==='ready'&&t.slide){
   const [tx,tz]=floorPlan.parts[t.source].route[t.drop],u=t.carry/Math.max(.2,postDelay(t));
   dishes.push({x:tx+.5+(t.slide[0]-tx-.5)*u,z:tz+.5+(t.slide[1]-tz-.5)*u,zone:t.source,slide:true,
      fish:r.fish,base:r.base,extra:r.extra,order:true,upper:t.kind==='upper'||t.kind==='link',serial:t.id});
   continue
  }
  if(t.step==='serving'){
   const [x,z]=floorPlan.parts[t.source].route[t.drop??floorPlan.parts[t.source].service[0]];
   const pickup=t.take>0?{x:x+.5,z:z+.5,progress:1-t.take/serverPickup}:null;
   people.push({x:t.x,z:t.z,id:34+t.server,dir:t.walkDir||t.dir,act:'walk',uid:900000+t.server,
    carrying:t.recipe,dish:r,zone:t.source,pickup,serving:t.path.length?0:Math.max(0,1-t.wait/.58)});continue
  }
  if(!['travel','transfer'].includes(t.step))continue;
  const p=beltPos(t.a,allZones()[t.zone].route);
  if(t.step==='transfer'){
   const [x,z,u,v]=t.bridge,w=t.wait/t.span;
   p.x=x*w+u*(1-w);p.z=z*w+v*(1-w);p.bridge=t.bridge
  }
  dishes.push({...p,fish:r.fish,base:r.base,extra:r.extra,zone:t.zone,order:true,upper:t.kind!=='rail',serial:t.id})
 }
}
