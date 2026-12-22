'use strict';
// Staff preferences live on their floor and are keyed by chef ID, never by
// roster index. A returning chef keeps a station through training and shifts.
const postDirs=['up','right','down','left'];
const postArrows=['↑','→','↓','←'],postLabels=['朝上','朝右','朝下','朝左'];
const postVector={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
const postName=dir=>postLabels[postDirs.indexOf(dir)];
const postArrow=dir=>postArrows[postDirs.indexOf(dir)];
const postTurn=(dir,d=1)=>postDirs[(postDirs.indexOf(dir)+d+4)%4];
const postPoint=p=>[p.x,p.z];
const postKey=p=>at(p.x,p.z);
const postSame=(a,b)=>a&&b&&a.x===b.x&&a.z===b.z&&a.dir===b.dir;
const thinPost=p=>({x:p.x,z:p.z,dir:p.dir});
const postAreas=new WeakMap(),postCache=new WeakMap();
function checkPosts(e){
 if(e.posts===undefined)return true;
 return !!e.posts&&typeof e.posts==='object'&&!Array.isArray(e.posts)&&Object.entries(e.posts).every(([k,p])=>
   Number.isInteger(+k)&&String(+k)===k&&k>=0&&k<chefs.length&&p&&Number.isInteger(p.x)&&Number.isInteger(p.z)&&
   inShop(e.bounds,p.x,p.z)&&postDirs.includes(p.dir))
}
function postArea(p){
 if(!postAreas.has(p))postAreas.set(p,{inside:new Set(p.inside.map(tileKey)),rail:new Map(p.route.map((v,i)=>[tileKey(v),i]))});
 return postAreas.get(p)
}
// Only a shared edge of a kitchen tile and its own belt is a workstation.
// Store the local belt index so the editor, the animation and dispatch agree.
function projectPost(part,p){
 if(!p||!postDirs.includes(p.dir))return null;
 const {inside,rail}=postArea(part),{x,z,dir}=p;
 if(!inside.has(at(x,z)))return null;
 const [dx,dz]=postVector[dir],drop=rail.get(at(x+dx,z+dz));
 return drop==null?null:{x,z,dir,steps:1,drop}
}
function postOptions(part,x,z){
 return postDirs.map(dir=>projectPost(part,{x,z,dir})).filter(Boolean)
}
function postPickAt(part,x,z,dir){
 if(!postDirs.includes(dir))dir='down';
 for(const turn of [0,1,-1,2]){
  const option=projectPost(part,{x,z,dir:postTurn(dir,turn)});
  if(option)return option
 }
 return null
}
function assignedPosts(part,ids,preferences={}){
 const used=new Set(),taken=new Set(),out={};
 function reserve(id,p){
  if(!p||used.has(postKey(p)))return false;
  out[id]=p;used.add(postKey(p));taken.add(p.drop);return true
 }
 // Keep hand-picked, valid stations even if the team order has changed.
 for(const id of ids)reserve(id,projectPost(part,preferences[id]));
 // An old station may still share an edge but now point away from the belt.
 for(const id of ids){
  const p=preferences[id];
  if(!out[id]&&p)reserve(id,postPickAt(part,p.x,p.z,p.dir))
 }
 let candidates;
 ids.forEach((id,j)=>{
  if(out[id])return;
  const old=preferences[id],target=old?postPoint(old):part.cooks[j]||part.inside[0];
  const dir=old?.dir||['down','up','right','left'][j%4];
  if(!old&&reserve(id,postPickAt(part,...target,dir)))return;
  // Migrate a saved position or find room after a remodel. Minimize the
  // move, then prefer the same facing, and avoid competing at one port.
  candidates??=part.inside.flatMap(([x,z])=>postOptions(part,x,z));
  let choice,best=Infinity;
  for(const p of candidates){
   if(used.has(postKey(p)))continue;
   const d=(p.x-target[0])**2+(p.z-target[1])**2;
   const score=d+(p.dir===dir?0:p.dir===postTurn(dir,2)?.4:.2)+(taken.has(p.drop)?.5:0);
   if(score<best){choice=p;best=score}
  }
  reserve(id,choice)
 });
 return out
}
function stationRoster(i){
 const part=floorPlan.parts[i],group=allZones()[i].crew,sign=group.join(',');
 let row=postCache.get(part);
 if(!row||row.sign!==sign||row.prefs!==G.estate.posts){
  row={sign,prefs:G.estate.posts,points:assignedPosts(part,group,G.estate.posts)};
  postCache.set(part,row)
 }
 return row.points
}
function cookPost(id,i=cookArea(id)){
 if(i<0||!floorPlan?.parts[i])return null;
 return stationRoster(i)[id]||null
}
// Draft changes to the belt move the whole team by the same offset when
// translated. Reshaping keeps any legal spots and finds the nearest others.
function postsForLayout(part,i,staff){
 const old=allZones()[i]?.route,next=part.route,source=G.estate.posts||{};
 let prefs=source;
 if(old&&old!==next&&old.length===next.length){
  const dx=next[0][0]-old[0][0],dz=next[0][1]-old[0][1];
  if((dx||dz)&&next.every(([x,z],j)=>x===old[j][0]+dx&&z===old[j][1]+dz)){
   prefs={...source};
   for(const id of staff)if(source[id])prefs[id]={...source[id],x:source[id].x+dx,z:source[id].z+dz}
  }
 }
 return assignedPosts(part,staff,prefs)
}
function preservePosts(f,groups){
 if(!G.estate.posts)return;
 const keep={...G.estate.posts};
 for(const [i,part] of f.parts.entries()){
  const points=postsForLayout(part,i,groups[i]);
  for(const id of groups[i])if(keep[id]&&points[id])keep[id]=thinPost(points[id])
 }
 G.estate.posts=keep
}

// Normalize active preferences once per floor. Food already released from a
// previous station keeps its path, price, maker and recipient.
function dockLegacyPosts(){
 const prefs={...G.estate.posts};
 for(const [i,z] of allZones().entries()){
  const points=stationRoster(i);
  for(const id of z.crew)if(prefs[id]&&points[id])prefs[id]=thinPost(points[id])
 }
 if(G.estate.posts)G.estate.posts=prefs;
 const s=G.service;
 for(const job of Object.values(s.jobs||{})){
  if(job.progress>=handRelease)continue;
  delete job.slide;job.carry=handCarry
 }
 for(const t of s.tickets){
  const job=s.jobs?.[t.cook];
  const inHand=t.step==='ready'&&job?.ticket===t.id&&job.progress<handRelease;
  if(t.step!=='prep'&&!inHand)continue;
  const g=guests.find(v=>v.uid===t.uid);
  if(!g||!cookPost(t.cook,t.source))continue;
  ticketRoute(t,g);
  if(inHand)t.carry=handCarry*clamp((handRelease-job.progress)/(handRelease-handReach),0,1)
 }
}
