'use strict';
// One real recipe at a time per set of hands. A job lives on the floor,
// independently of the camera, the browser frame rate and the active tab.
// A single commit at RELEASE moves ownership of the dish from the chef to
// the live belt / server. The remaining pose contains only empty hands.
const handReach=.78, handRelease=.93, handCarry=.82, handReturn=.46, serverPickup=.44;
// Old saves record the amount of recipe work left, not wall-clock seconds.
// Keep that fraction intact. Timing adds deliberate hand movements which
// remain visible even when a veteran is making a beginner's recipe.
function benchTime(units,rate){
 return Math.max(2.88,1.23+(units+.60)/Math.max(.2,rate))
}
// Use the live rates for the roster. Exclude waiting for a clear spot,
// table service and time on the belt from the work measured at this post.
function stationRhythm(id){
 const j=G.service.jobs?.[id],r=j?G.recipes[j.recipe]:null;
 if(!r)return '';
 const total=benchTime(j.prep,workRate(id))+j.carry+handReturn;
 return '<br>'+esc(r.name)+' · '+(j.hold?'等待交接':'约 '+total.toFixed(1)+' 秒 / 盘')
}
function stationPressure(i){
 const n=busyIn(i),staff=zoneCrew(i).length;
 if(!staff||n<staff+2)return '';
 return '还有 '+n+' 份单点待做，'+staff+' 位师傅在岗。'+(allZones()[i].crew.length<sectionCapacity(i)?
 '可增派会做这些菜的师傅，分担接下来的订单。':'工位已满，可让熟手接班，或减少单点菜品。')
}
function kitchenValid(g,ix){
 const s=g.service;
 if(s.jobNo!==undefined&&(!Number.isSafeInteger(s.jobNo)||s.jobNo<0))return false;
 if(s.jobs===undefined)return true; // Pre-workflow saves.
 if(!s.jobs||typeof s.jobs!=='object'||Array.isArray(s.jobs))return false;
 return Object.entries(s.jobs).every(([k,j])=>j&&ix(+k,g.career.staff.length)&&String(+k)===k&&
  ix(j.recipe,g.recipes.length)&&ix(j.source,g.estate.zones.length)&&
  Number.isSafeInteger(j.serial)&&j.serial>0&&j.serial<=s.jobNo&&
  Number.isFinite(j.progress)&&j.progress>=0&&j.progress<=1&&
  (j.slide==null||Array.isArray(j.slide)&&j.slide.length===2&&j.slide.every(Number.isFinite)&&j.ticket!=null)&&
  Number.isFinite(j.prep)&&j.prep>=.4&&j.prep<20&&
  Number.isFinite(j.carry)&&j.carry>0&&j.carry<6&&(j.blocked===undefined||Number.isFinite(j.blocked)&&j.blocked>=0)&&
  (j.ticket===null&&j.kind==='common'||Number.isInteger(j.ticket)&&Object.hasOwn(dispatchNames,j.kind)))
}
// Read only. Even in two simultaneous camera views the renderer never
// advances a job, picks a recipe, moves a plate or pays out an order.
function cookJob(id){
 const j=G.service.jobs?.[id];
 if(!j||G.pending||j.source!==cookArea(id))return null;
 const p=cookPost(id,j.source);
 if(!p)return null;
 const {x,z}=beltPos(p.drop,floorPlan.parts[j.source].route);
 return {progress:j.progress,recipe:G.recipes[j.recipe],dx:x,dz:z,
  slide:j.slide,upper:j.kind==='upper'||j.kind==='link',order:j.ticket!=null,kind:j.kind,serial:j.serial,
  hold:!!j.hold,drop:p.drop,dir:p.dir,ticket:j.ticket,source:j.source}
}
function kitchenLoad(id,rate){
 const j=G.service.jobs?.[id];
 if(!j)return 0;
 if(j.progress>=handRelease)return (1-j.progress)*handReturn/(1-handRelease);
 const prep=benchTime(j.prep,rate)*Math.max(0,1-j.progress/handReach);
 return prep+j.carry*Math.min(1,(handRelease-j.progress)/(handRelease-handReach))+handReturn
}
function beginCook(id,i,recipe,t=null,stagger=0){
 const s=G.service,post=cookPost(id,i),r=G.recipes[recipe];
 if(!post||!r)return;
 const prep=prepSeconds(r,id);
 const progress=t?handReach*clamp(1-t.wait/prep,0,1):stagger;
 s.jobs??={};s.jobNo=(s.jobNo||0)+1;
 s.jobs[id]={serial:s.jobNo,recipe,source:i,kind:t?.kind||'common',ticket:t?.id??null,
  progress,prep,carry:handCarry,hold:false}
}
function commonMenu(i,id,part){
 const pending=part.nextDish;
 const can=r=>isCommon(r)&&dishRank(r)<=G.career.staff[id];
 if(pending&&can(pending)){part.nextDish=null;return pending}
 const list=G.recipes.filter(can);
 if(!list.length)return null;
 // Hungry guests influence stock, but a neighbouring belt never supplies
 // ordinary food across a partition.
 const wish=[];
 for(const g of guests){
  if(g.queued||g.state!=='wait'||g.liked||guestZone(g)!==i||ticketOf(g))continue;
  const match=list.find(r=>matches(r,g.id)&&affordable22(r,g)&&localReach22(g,r,id));
  if(match&&(arriving22(g,match)||Object.values(G.service.jobs||{}).some(j=>j.source===i&&j.ticket==null&&j.progress<handRelease&&j.recipe===G.recipes.indexOf(match))))continue;
  if(match)wish.push(match)
 }
 return wish[0]||Rail17.selection(i,list)||rand(list)
}
function openingStock(i,crew,part){
 // A small opening batch is prepared before the doors open. Leave large
 // gaps for the first live cycle of every station, even on small loops.
 const local=G.recipes.filter(r=>isCommon(r)&&crew.some(id=>G.career.staff[id]>=dishRank(r)));
 if(!local.length)return;
 if(G.opening17===5&&G.day===1&&G.elapsed===0)local.sort((a,b)=>+(b.extra===10)- +(a.extra===10));
 const n=part.route.length,count=Math.max(1,Math.min(18,Rail17.cap(i,part),Math.floor(n*.24)));
 for(let k=0;k<count;k++){
  const r=local[k%local.length],eligible=crew.filter(id=>G.career.staff[id]>=dishRank(r));
  plates.push({zone:i,a:(k+.5)*n/count,age:k*.39,display:(k+1)*n/(count+1),r,maker:eligible[k%eligible.length]})
 }
}
// Do this after reassignments, remodels and menu edits. Reversing or
// moving a cook before the plate leaves the bench recalculates the pass.
// A dish that already reached the old outlet stays on its original route.
function reconcileKitchen(){
 const s=G.service;
 for(const [key,j] of Object.entries(s.jobs||{})){
  const id=+key,i=j.source,t=j.ticket==null?null:s.tickets.find(v=>v.id===j.ticket);
  const r=G.recipes[j.recipe],p=cookPost(id,i);
  if(!p||!zoneCrew(i).includes(id)||!r||dishRank(r)>G.career.staff[id]||
    (j.progress<handRelease&&(j.ticket==null?!isCommon(r):
     !t||t.cook!==id||t.source!==i||t.recipe!==j.recipe||t.kind!==j.kind||
     !(t.step==='prep'||t.step==='ready'&&t.drop===p.drop)))){
   delete s.jobs[key];continue
  }
  delete j.slide;j.carry=handCarry
 }
}
// Claim work only. The only place that puts a live plate on a track is
// advanceCook, after prep, assembly, plating and the hand-off.
function refill(i,seed=false,serve=true){
 const s=G.service,crew=zoneCrew(i),part=floorPlan.parts[i];
 if(!crew.length||!part)return;
 if(seed&&!plates.some(v=>v.zone===i))openingStock(i,crew,part);
 let available=Rail17.cap(i,part);
 for(const plate of plates)if(plate.zone===i)available--;
 for(const id of crew){
  const j=s.jobs?.[id];
  if(j&&j.ticket==null&&j.progress<handRelease)available--
 }
 for(const [n,id] of crew.entries()){
  if(s.jobs?.[id])continue;
  const t=s.tickets.find(t=>t.cook===id&&t.source===i&&t.step==='prep');
  if(t){
   if(serve)beginCook(id,i,t.recipe,t);
   continue
  }
  if(available<=0)continue;
  const r=commonMenu(i,id,part);
  if(!r)continue;
  // Stagger the opening chefs like an already operating kitchen. Subsequent
  // jobs always begin at the start of the animation.
  beginCook(id,i,G.recipes.indexOf(r),null,seed?[.02,.31,.15,.48][n%4]:0);available--
 }
}
// Look ahead across the hand-off. If a plate is passing, the chef holds
// this one at the edge of the bench instead of ghosting through the belt.
function clearLanding(i,a,seconds,speed){
 const n=allZones()[i].route.length;
 const near=p=>railGap((p.a+seconds*speed)%n,a,n)<.96;
 return !plates.some(v=>v.zone===i&&near(v))&&
  !G.service.tickets.some(t=>t.step==='travel'&&t.kind==='rail'&&t.zone===i&&near(t))
}
function advanceCook(id,j,dt,speeds){
 const s=G.service,i=j.source;
 if(j.progress>=handRelease){
  j.progress=Math.min(1,j.progress+dt*(1-handRelease)/handReturn);
  if(j.progress>=1-1e-8)delete s.jobs[id];
  return
 }
 const t=j.ticket==null?null:s.tickets.find(v=>v.id===j.ticket);
 const post=cookPost(id,i);
 if(!post||j.ticket!=null&&!t){delete s.jobs[id];return}
 j.hold=false;
 if(j.progress<handReach){
  j.progress=Math.min(handReach,j.progress+handReach*dt/benchTime(j.prep,workRate(id)));
  if(t)t.wait=Math.max(0,(1-j.progress/handReach)*j.prep);
  if(j.progress<handReach)return;
  j.carry=handCarry;
  if(t){
   const guest=guests.find(v=>v.uid===t.uid);if(!guest){delete s.jobs[id];return}
   ticketRoute(t,guest);t.step='ready';t.carry=j.carry
  }
  return
 }
 // When the runners are busy, keep the completed dish on the prep
 // board. Reserve a runner while reaching so no two cooks pass to one.
 if(j.kind==='walk'&&j.progress===handReach){
  const busy=(s.returning?.length||0)+s.tickets.filter(v=>v.step==='serving').length+
   Object.values(s.jobs).filter(v=>v.kind==='walk'&&v.progress>handReach&&v.progress<handRelease).length;
  if(busy>=s.servers){j.hold=true;return}
 }
 const lower=j.kind==='common'||j.kind==='rail';
 if(lower&&j.progress===handReach&&!clearLanding(i,post.drop,j.carry,speeds[i])){
  j.blocked=(j.blocked||0)+dt;
  if(j.blocked<1.2){j.hold=true;return}
 }
 const next=j.progress+dt*(handRelease-handReach)/j.carry;
 if(next<handRelease-1e-8){
  j.progress=next;
  if(t)t.carry=j.carry*(handRelease-next)/(handRelease-handReach);
  return
 }
 if(lower&&!clearLanding(i,post.drop,0,speeds[i])){
  j.blocked=(j.blocked||0)+dt;
  if(j.blocked<1.2){j.progress=handRelease-.001;j.hold=true;return}
 }
 if(t){
  t.carry=0;launchOrder(t,guests.find(v=>v.uid===t.uid));
  if(t.step==='ready'){
   j.hold=true;j.progress=handRelease-.001;return
  }
 }else{
  if(!clearLanding(i,post.drop,0,speeds[i])){
   if(!swapSample(i,post.drop)){j.hold=true;j.progress=handRelease-.001;return}
  }
  plates.push({a:post.drop,zone:i,age:0,r:G.recipes[j.recipe],maker:id})
 }
 j.progress=handRelease
}
function kitchenTick(dt,speeds,serve=true){
 const s=G.service;
 s.jobs??={};
 for(let i=0;i<speeds.length;i++){
  refill(i,false,serve)
 }
 for(const key in s.jobs){
  const j=s.jobs[key];
  if(serve||j.ticket==null||j.progress>=handRelease)advanceCook(+key,j,dt,speeds)
 }
}
// A densely packed legacy belt may have no empty slots. Only after
// waiting for an opening can a fresh plate replace an ordinary sample
// passing the outlet. Never discard, replace or mix up another order.
function swapSample(i,drop){
 const n=allZones()[i].route.length;
 // Don't remove another chef's dish on the very tick they put it down.
 if(plates.some(p=>p.zone===i&&(p.a===drop&&p.age===0&&G.service.jobs?.[p.maker]?.progress===handRelease||
   railGap(p.a,drop,n)<.96&&heldForOther22(p,null))))return false;
 if(G.service.tickets.some(t=>t.step==='travel'&&t.kind==='rail'&&t.zone===i&&railGap(t.a,drop,n)<.96))return false;
 plates=plates.filter(p=>p.zone!==i||railGap(p.a,drop,n)>=.96);
 return true
}
function kitchenDemo(dt,speeds){
 // During the welcome lesson, the kitchen rotates its display batch on
 // return to a chef's outlet. Reading instructions never spoils a dish.
 plates=plates.filter(p=>{
  const n=allZones()[p.zone].route.length;
  p.display=(p.display||0)+dt*speeds[p.zone];
  return p.display<n||!zoneCrew(p.zone).some(id=>railGap(cookPost(id,p.zone).drop,p.a,n)<.25)
 });
 kitchenTick(dt,speeds,false)
}
