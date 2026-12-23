'use strict';
// The paid area includes the work floor. The moving belt is only its perimeter.
// Keep that distinction local: the simulation and old saves still use cycles.
const Extend20=(()=>{
 const unit=10000;
 const solids=p=>new Set([...p.route,...p.inside].map(tileKey));
 const cache=new WeakMap();
 function occupied(){
  let k=cache.get(floorPlan);
  if(!k){k=solids(floorPlan);cache.set(floorPlan,k)}
  return k
 }
 function has(x,z){return inShop(G.estate.bounds,x,z)&&occupied().has(at(x,z))}
 function components(tiles){
  const left=new Set(tiles),out=[];
  while(left.size){
   const first=left.values().next().value,group=new Set([first]);
   left.delete(first);
   for(const k of group)for(const d of [1,tileStride,-1,-tileStride])if(left.delete(k+d))group.add(k+d);
   out.push(group)
  }
  return out
 }
 // Walk exposed grid edges clockwise, then project them onto tile centers.
 // Convex corners share one owner. Concave corners need an extra bend.
 function outline(group){
  const edge=new Map(),s=tileStride;
  function add(a,b,k){
   if(edge.has(a))return false;
   edge.set(a,[b,k]);return true
  }
  for(const k of group){
   if(!group.has(k-s)&&!add(k,k+1,k))return null;
   if(!group.has(k+1)&&!add(k+1,k+1+s,k))return null;
   if(!group.has(k+s)&&!add(k+1+s,k+s,k))return null;
   if(!group.has(k-1)&&!add(k+s,k,k))return null
  }
  const border=[],start=edge.keys().next().value;
  let v=start;
  do{
   const [next,k]=edge.get(v);
   if(border.at(-1)!==k)border.push(k);
   edge.delete(v);v=next
  }while(v!==start);
  if(edge.size)return null;
  if(border[0]===border.at(-1))border.pop();
  const route=new Set();
  for(let i=0;i<border.length;i++){
   const p=border[i],q=border[(i+1)%border.length];
   if(route.has(p))return null;
   route.add(p);
   const d=Math.abs(p-q);
   if(d===1||d===s)continue;
   if(d!==s-1&&d!==s+1)return null;
   const a=cell(p),b=cell(q),c=at(a[0],b[1]),turn=group.has(c)?c:at(b[0],a[1]);
   if(!group.has(turn)||route.has(turn))return null;
   route.add(turn)
  }
  return route.size>=4?Array.from(route,cell):null
 }
 function align(path,old){
  if(!old)return path;
  if(old.reduce((sum,[x,z],i)=>{const [u,v]=old[(i+1)%old.length];return sum+x*v-z*u},0)<0)path.reverse();
  const idx=path.findIndex(p=>samePoint(p,old[0]));
  return idx>0?path.slice(idx).concat(path.slice(0,idx)):path
 }
 function preview(a,b=a,remove=false){
  const bounds=G.estate.bounds,changed=[],paths=[];
  const result={a,b,remove,floor:floorNo,cost:0,error:'',changed,count:0,same:false,paths,seats:seats.length};
  const fail=(error,mark)=>Object.assign(result,{error,mark});
  const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isInteger)&&inShop(bounds,...p);
  if(!point(a)||!point(b))return fail('请选择已建成的店内地面');
  const tiles=new Set(occupied());
  for(let z=Math.min(a[1],b[1]);z<=Math.max(a[1],b[1]);z++)for(let x=Math.min(a[0],b[0]);x<=Math.max(a[0],b[0]);x++){
   const k=at(x,z);
   if(remove?!tiles.has(k):tiles.has(k))continue;
   if(remove)tiles.delete(k);else tiles.add(k);
   changed.push([x,z])
  }
  result.count=changed.length;result.cost=remove?0:changed.length*unit;
  if(!changed.length){
   result.same=true;paths.push(...allZones().map(z=>copyRail(z.route)));return result
  }
  if(!remove){
   const wall=changed.find(p=>!beltOk(bounds,...p));
   if(wall)return fail('请避开入口，距外墙至少留一格',wall)
  }
  if(!tiles.size)return fail('请保留一条有厨师工位的传送带');
  const groups=components(tiles);
  if(groups.length>4)return fail('每层最多可铺设四条独立传送带');
  const old=floorPlan.parts.map(solids);
  // Prefer the largest surviving portion of a zone when a removal splits it.
  const islands=groups.map(group=>{
   const hits=old.map(set=>{let n=0;for(const k of group)if(set.has(k))n++;return n});
   const overlap=Math.max(...hits),origin=overlap?hits.indexOf(overlap):old.length;
   return {group,overlap,origin}
  }).sort((p,q)=>p.origin-q.origin||q.overlap-p.overlap);
  for(const {group,origin,overlap} of islands){
   const source=allZones()[origin]?.route;
   if(source&&overlap===group.size&&old[origin].size===overlap){paths.push(copyRail(source));continue}
   const path=outline(group);
   if(!path)return fail('带身至少宽两格，请补齐窄边或凹角，避免围出空洞');
   paths.push(align(path,source))
  }
  const n=paths.reduce((sum,r)=>sum+r.length,0);
  const base=Math.min(14,Math.max(4,paths.length*2,G.seatCount+(n-floorPlan.route.length)/2));
  const f=analyzeZones(bounds,paths.map(route=>({route})),base);
  if(f.error)return fail(f.error,f.mark);
  if(f.route.length+f.inside.length!==tiles.size||f.inside.some(p=>!tiles.has(tileKey(p))))return fail('请补齐中间的空格，或从边缘撤除');
  return Object.assign(result,{plan:f,base,seats:f.places.length})
 }
 function roster(plan){
  const groups=plan.parts.map(()=>[]),prefs={...G.estate.posts};
  const ids=allZones().flatMap(z=>z.crew);
  for(const id of ids){
   const post=cookPost(id);
   if(post)prefs[id]=thinPost(post)
  }
  const free=i=>groups[i].length<sectionCapacity(i,plan);
  // Keep physical workstations first, regardless of the new zone numbering.
  const unplaced=ids.filter(id=>{
   const p=prefs[id];
   const n=p?plan.parts.findIndex((part,i)=>free(i)&&postPickAt(part,p.x,p.z,p.dir)):-1;
   if(n<0)return true;
   groups[n].push(id);return false
  });
  const useful=id=>!campAway(id)&&active().some(r=>dishRank(r)<=G.career.staff[id]);
  for(const id of unplaced.sort((a,b)=>Number(useful(b))-Number(useful(a)))){
   const p=prefs[id];
   let best=-1,score=Infinity;
   plan.parts.forEach((part,i)=>{
    if(!free(i))return;
    const dist=p?Math.min(...part.cooks.map(([x,z])=>(x-p.x)**2+(z-p.z)**2)):i;
    if(dist<score){best=i;score=dist}
   });
   if(best>=0)groups[best].push(id)
  }
  if(!groups.flat().some(useful)&&ids.some(useful)){
   const i=groups.findIndex(g=>g.length);
   groups[i][0]=ids.find(useful)
  }
  plan.parts.forEach((part,i)=>{
   const points=assignedPosts(part,groups[i],prefs);
   for(const id of groups[i])prefs[id]=thinPost(points[id])
  });
  return {groups,prefs}
 }
 function commit(q){
  if(!q||q.error||q.floor!==floorNo||G.pending)return false;
  const next=preview(q.a,q.b,q.remove);
  if(next.error||next.cost!==q.cost||JSON.stringify(next.paths)!==JSON.stringify(q.paths))return false;
  if(next.same)return true;
  const {groups,prefs}=roster(next.plan);
  const backup=snapshot();
  if(next.cost&&!spend(next.cost))return false;
  try{
   G.estate.posts=prefs;
   G.estate.zones=next.paths.map((route,i)=>({route,crew:groups[i],tier:G.service.licenses[i],phase:0}));
   G.estate.railOwned=Math.max(G.estate.railOwned,next.plan.route.length);
   G.seatCount=next.base;
   reseat(true);
   if(!valid(JSON.parse(snapshot())))throw Error('店内布局校验失败')
  }catch(e){
   restore(JSON.parse(backup));return false
  }
  campCheck();hud();drawTime=-1;save();return true
 }
 return {preview,commit,has}
})();
