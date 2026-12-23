'use strict';
// Routes are independent cycles. A plate index is always local to its zone.
// Only collision, visitor access and seating capacity use a combined plan.
function analyzeZones(b,zones,base=10){
 const bad=(i,message,point)=>({error:(zones?.length>1&&i>=0?'ABCD'[i]+' 区 · ':'')+message,mark:point,zone:i});
 if(!Array.isArray(zones)||!zones.length||zones.length>4)return bad(-1,'请保留 1 到 4 个独立分区');
 for(let j=0;j<zones.length;j++){
  const r=zones[j]?.route;
  if(!Array.isArray(r)||r.length>areaOf(b)||!r.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isInteger)))return bad(j,'路线坐标无效');
 }
 // Preserve seat numbering and guest routes in saves from a single-counter shop.
 if(zones.length===1){
  const f=analyzeFloor(b,zones[0].route,base);
  if(f.error)return {...f,zone:0};
  const places=f.places.map(p=>[...p,0]),part={...f,places,seatIndices:places.map((_,i)=>i)};
  return {...f,places,parts:[part]}
 }
 const parts=[],owner=new Map(),slots=fixtures(b);
 for(let j=0;j<zones.length;j++){
  const route=zones[j].route,n=route.length,taken=new Set();
  for(let i=0;i<n;i++){
   const p=route[i],[x,z]=p,k=tileKey(p);
   if(!beltOk(b,x,z))return bad(j,z===1&&(x===7||x===8)?'入口要留出通道':'传送带与外墙之间至少留一格',p);
   if(taken.has(k))return bad(j,'路线不能相交或重复经过同一格',p);
   if(i&&!nearby(p,route[i-1]))return bad(j,'两段之间有空隙',p);
   if(owner.has(k))return bad(j,'各区的传送带与厨房不能重合或嵌套',p);
   taken.add(k)
  }
  if(n<4)return bad(j,'独立小环至少需要 2 × 2 格');
  if(!nearby(route[0],route[n-1]))return bad(j,'首尾还没接上，请点起点或自动闭合',route[0]);
  const inside=insideCells(b,route);
  if(b.mask!=null&&inside.some(([x,z])=>!inShop(b,x,z)))return bad(j,'不能用回转带围住未建地块');
  for(const p of inside)if(owner.has(tileKey(p)))return bad(j,'各区不能相互嵌套，请将回路分开',p);
  for(const p of route){
   const k=tileKey(p);
   for(const d of [-tileStride-1,-tileStride,1-tileStride,-1,1,tileStride-1,tileStride,tileStride+1])if(owner.has(k+d))return bad(j,'与其他回路之间至少留一格通道',p)
  }
  for(const p of [...route,...inside])owner.set(tileKey(p),j);
  const cooks=chefSpots(inside,route);
  const service=route.map(([x,z],i)=>({i,d:cooks.length?Math.min(...cooks.map(([cx,cz])=>(cx-x)**2+(cz-z)**2)):0})).sort((a,b)=>a.d-b.d).map(p=>p.i);
  parts.push({bounds:b,route,inside,cooks,service,places:[],paths:[],seatIndices:[],maxSeats:0})
 }
 // A two-wide satellite can receive orders from another kitchen.
 if(!parts.some(p=>p.cooks.length))return bad(-1,'本层至少要保留一处能安排厨师的厨房');
 // Test access against *all* counters at once. The same aisle tile can be
 // considered by two zones, but may become only one physical seat.
 const conflict=furnitureCollision(b,owner),visits=furnitureAccess(b);
 if(conflict)return bad(-1,'回路或厨房与设施重叠，请移动设施或调整轨道',conflict);
 const walls=new Set([...owner.keys(),...fixtureWalls(b,slots)]);
 const blocked=new Set(walls),navigate=makeNavigator(b);
 let reach=navigate(blocked);
 if(!reach.has(at(8,1)))return bad(-1,'北侧入口被挡住了');
 const isolated=visits(reach);
 if(isolated)return bad(-1,'休闲设施和收银台旁要留出通道',isolated);
 const access=(k,t)=>t.has(k+1)?k+1:t.has(k+tileStride)?k+tileStride:t.has(k-1)?k-1:t.has(k-tileStride)?k-tileStride:undefined;
 const candidates=parts.map(({route},j)=>{
  const list=[],n=route.length;
  route.forEach(([x,z],i)=>{
   const p=route[(i+n-1)%n],q=route[(i+1)%n],corner=p[0]!==q[0]&&p[1]!==q[1];
   cardinal.forEach(([dx,dz],dir)=>{
    const a=x+dx,c=z+dz,k=at(a,c);
    if(!reach.has(k)||againstWall(b,a,c)||c<=1&&Math.abs(a-7.5)<1.6)return;
    const exits=[1,-1,tileStride,-tileStride].filter(d=>reach.has(k+d)).length;
    // Prefer straight edges and chairs away from narrow shared aisles.
    list.push({x:a,z:c,k,zone:j,i,track:at(x,z),dir:['left','up','right','down'][dir],
     score:(corner?0:5)+(dz?2:0)+exits*3,dist:6,overlap:false})
   })
  });
  return list.sort((a,b)=>a.k-b.k||a.track-b.track)
 });
 const served=new Set(),chairs=[],sides=parts.map(()=>({left:0,right:0,up:0,down:0}));
 while(chairs.length<estateSeatLimit(b)){
  // Balance the zones first. When tied, choose the one with fewer options.
  const choices=candidates.map((list,j)=>{
   let score=-Infinity,seat,count=0;
   for(const c of list){
    if(!reach.has(c.k)||served.has(c.track))continue;
    const value=c.score+c.dist*2-(c.dist<1.7?22:0)-(c.overlap?16:0)-sides[j][c.dir];
    if(value>score){score=value;seat=c}
    count++
   }
   return {j,seat,count,score,used:parts[j].maxSeats}
  }).filter(q=>q.count).sort((a,b)=>a.used-b.used||a.count-b.count||b.score-a.score);
  if(!choices.length)break;
  const {seat,j}=choices[0];
  blocked.add(seat.k);reach=navigate(blocked);
  if(access(seat.k,reach)===undefined||chairs.some(c=>access(c.k,reach)===undefined)||visits(reach)){
   blocked.delete(seat.k);reach=navigate(blocked);
   for(let list of candidates)for(let i=list.length-1;i>=0;i--)if(list[i].k===seat.k)list.splice(i,1);
   continue
  }
  chairs.push(seat);parts[j].maxSeats++;served.add(seat.track);sides[j][seat.dir]++;
  for(const list of candidates)for(const c of list){
   const dx=c.x-seat.x,dz=c.z-seat.z;
   c.dist=Math.min(c.dist,Math.sqrt(dx*dx+dz*dz));
   if(!dx&&Math.abs(dz)===1)c.overlap=true
  }
 }
 const maxSeats=chairs.length,limit=seatAllowance(b,base),selected=chairs.slice(0,limit);
 const from=navigate(new Set([...walls,...selected.map(s=>s.k)]),true);
 const places=[],paths=[];
 for(const s of selected){
  const part=parts[s.zone],x=s.x+.5,z=s.z+.5;
  const path=[...pathTo(from,access(s.k,from)),[x,z]],place=[x,z,s.dir,s.i,s.zone];
  part.seatIndices.push(places.length);part.places.push(place);part.paths.push(path);places.push(place);paths.push(path)
 }
 for(let j=0;j<parts.length;j++){
  const p=parts[j];
  if(p.places.length<2)return bad(j,'至少需要两个从入口可达的座位，请留出过道',p.route[0]);
 }
 const route=parts.flatMap(p=>p.route),inside=parts.flatMap(p=>p.inside),cooks=parts.flatMap(p=>p.cooks);
 let offset=0;
 const service=parts.flatMap(p=>{const out=p.service.map(i=>i+offset);offset+=p.route.length;return out});
 return {bounds:b,route,inside,cooks,service,places,paths,slots,from,maxSeats,parts}
}

// Return detached loops, not zone records. Keeping assignment and costs out of
// geometry lets the planner safely preview a split without touching a save.
function splitTemplates(b,n){
 if(!Number.isInteger(n)||n<1||n>4)return [];
 if(n===1)return [presetPath(b,'O')];
 if(b.mask!=null){
  let left=b.mask;
  const boxes=[];
  // Protect at least one plot per remaining kitchen. Once no whole
  // plots remain, split individual rooms using the usual templates.
  for(let j=0;left&&j<n;j++){
   const k=plotCount(left),target=Math.ceil(k/(n-j));
   const box=plotRectangles(left).find(b=>b.size<=target);
   boxes.push(box);left&=~box.mask
  }
  boxes.sort((a,b)=>(b.mask&2)-(a.mask&2));
  return boxes.flatMap((box,i)=>{
   const q=Math.floor(n/boxes.length)+Number(i<n%boxes.length);
   const local={left:box.left,right:box.right,bottom:box.bottom-box.top};
   return splitTemplates(local,q).map(r=>r.map(([x,z])=>[x,z+box.top]))
  })
 }
 const w=b.right-b.left,h=b.bottom;
 const span=(start,length,count,margin,gap)=>{
  const free=length-2*margin-(count-1)*gap;
  return Array.from({length:count},(_,i)=>[
   start+margin+Math.floor(i*free/count)+i*gap,
   start+margin+Math.floor((i+1)*free/count)+i*gap-1
  ])
 };
 const col=count=>{
  if(count===1)return span(b.left,w,1,3,0);
  if(count===2)return span(b.left,w,2,w>=18?3:2,w>=20||n===4&&h===11?4:2);
  const margin=w>=count*4+6+2*(count-1)?3:2;
  const gap=Math.min(3,Math.max(1,Math.floor((w-2*margin-3*count)/(count-1))));
  return span(b.left,w,count,margin,gap)
 };
 const lines=[];
 if(n===4||n===3&&h>=13&&w<21){
  const rows=span(0,h,2,h>=15?3:2,h>=13?3:1);
  rows.forEach(([t,z],row)=>{
   for(const [l,r] of col(row&&n===3?1:2))lines.push(rectPath(l,t,r,z))
  })
 }else{
  for(const [l,r] of col(n))lines.push(rectPath(l,3,r,h-4))
 }
 return lines
}

// Find a free rectangle without moving the established counters. A summed-area
// table makes the search cheap even when all 16 parcels are open.
function suggestZone(b,zones){
 if(!Array.isArray(zones)||zones.length>=4)return null;
 if(!zones.length)return presetPath(b,'O');
 const existing=analyzeZones(b,zones);
 if(existing.error)return null;
 // Offer a compact loop in the newest unused room before filling an
 // aisle in the old shop. Keep the same 18-tile cost as the fallback.
 if(b.mask!=null&&b.order?.length>1){
  const used=new Set([...existing.route,...existing.inside].map(([x,z])=>plotIndex(x,z)));
  for(const i of [...b.order].reverse()){
   if(used.has(i))continue;
   const {left,top}=parcelRect(i),route=rectPath(left+5,top+5,left+10,top+9);
   if(!analyzeZones(b,[...zones,{route}]).error)return route
  }
 }
 const w=b.right-b.left,h=b.bottom,s=w+1,weights=new Int16Array((h+1)*s);
 const reserved=new Set([...existing.route,...existing.inside].map(tileKey));
 const furniture=new Set(Object.values(b.furniture||{}).map(tileKey));
 for(let z=0;z<h;z++)for(let x=0;x<w;x++){
  const a=b.left+x,k=at(a,z),i=(z+1)*s+x+1;
  const blocked=furniture.has(k)||!beltOk(b,a,z)||[-tileStride-1,-tileStride,1-tileStride,-1,0,1,tileStride-1,tileStride,tileStride+1].some(d=>reserved.has(k+d));
  weights[i]=weights[i-1]+weights[i-s]-weights[i-s-1]+Number(blocked)
 }
 const choices=[];
 for(let height=3;height<=Math.min(h-2,7);height++)for(let width=3;width<=Math.min(w-2,9);width++){
  if(height===3&&width===3)continue;
  for(let z=1;z+height<h;z++)for(let x=1;x+width<w;x++){
   const p=z*s+x;
   if(weights[p+height*s+width]+weights[p]!==weights[p+height*s]+weights[p+width])continue;
   const score=Math.abs(width-6)+Math.abs(height-5)+[x,w-x-width,z,h-z-height].reduce((a,m)=>a+(m<=1?7:m===2?2:0),0);
   choices.push({rect:[x+b.left,z,x+b.left+width-1,z+height-1],score})
  }
 }
 choices.sort((a,b)=>a.score-b.score);
 for(const {rect} of choices){
  const route=rectPath(...rect);
  if(!analyzeZones(b,[...zones,{route}]).error)return route
 }
 return null
}
