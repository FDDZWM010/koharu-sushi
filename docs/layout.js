'use strict';
// All geometry uses world tile indices. The roof is fixed to the street on z=0.
const cardinal=[[1,0],[0,1],[-1,0],[0,-1]],nearby=(p,q)=>Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1])===1;
// A spare column at either end prevents a right-edge step from wrapping
// onto the west edge of the next row. Also used by waiters and lounge guests.
const tileStride=128;
const at=(x,z)=>z*tileStride+x+32,cell=k=>[k%tileStride-32,Math.floor(k/tileStride)],tileKey=p=>at(...p);
const areaOf=b=>b.mask==null?(b.right-b.left)*b.bottom:256*plotCount(b.mask);
const samePoint=(p,q)=>p[0]===q[0]&&p[1]===q[1];
const homeBounds={left:0,right:16,bottom:11},startLot={left:-2,right:18,bottom:15};
// Each deed adds a four-tile strip. Its frontage (and therefore price)
// depends on which other strips are already owned. Construction uses two tiles.
function landSide(key,label,step,tiers){
 const plots=tiers.map(([name,limit,lv,sales,rate],i)=>({key,label,step,name,limit,lv,sales,rate,stage:i+1}));
 return {...plots[0],plots,limit:plots.at(-1).limit}
}
const landTypes=[
 landSide('left','西侧',-2,[
  ['樱花小径',-6,4,200000,650],['紫藤巷',-10,12,950000,920],['红叶庭',-14,28,4000000,1320]
 ]),
 landSide('right','东侧',2,[
  ['松风町',22,16,1500000,820],['朝市横丁',26,24,3200000,1150],['海鸥广场',30,45,11000000,1660]
 ]),
 landSide('bottom','南侧',2,[
  ['南庭花园',19,32,5000000,980],['竹林别院',23,50,15000000,1470],['海风公园',27,68,28000000,2190]
 ])
];
const maxLot=Object.fromEntries(landTypes.map(p=>[p.key,p.limit]));
const deedTotal=landTypes.reduce((n,p)=>n+p.plots.length,0);
function nextParcel(i,lot=G.estate.lot){
 const side=landTypes[i];
 return side?.plots.find(p=>(p.limit-lot[p.key])/p.step>0)||null
}
function parcelCount(lot){
 return landTypes.reduce((n,s,i)=>n+((nextParcel(i,lot)?.stage||s.plots.length+1)-1),0)
}
const boundsOf=b=>[b.left,b.right,b.bottom,b.mask??''].join('/');
const inShop=(b,x,z)=>x>=b.left&&x<b.right&&z>=0&&z<b.bottom&&(b.mask==null||containsPlot(b.mask,plotIndex(x,z)));
const againstWall=(b,x,z)=>!inShop(b,x+1,z)||!inShop(b,x-1,z)||!inShop(b,x,z+1)||!inShop(b,x,z-1);
const beltOk=(b,x,z)=>inShop(b,x,z)&&!againstWall(b,x,z)&&!(z===1&&(x===7||x===8));
function lineCells(a,b,vertical=false){
 let [x,z]=a,cells=[];const hor=()=>{while(x!==b[0]){x+=Math.sign(b[0]-x);cells.push([x,z])}},ver=()=>{while(z!==b[1]){z+=Math.sign(b[1]-z);cells.push([x,z])}};
 if(vertical){ver();hor()}else{hor();ver()}return cells
}
function closedPath(corners){
 return corners.flatMap((p,i)=>[p,...lineCells(p,corners[(i+1)%corners.length]).slice(0,-1)])
}
function rectPath(l,t,r,b){return closedPath([[l,t],[r,t],[r,b],[l,b]])}
// Registered rectangles never include a missing plot. Templates can
// therefore use even a courtyard floor without crossing its inner walls.
function plotRectangles(mask){
 const boxes=[];
 for(let i=0;i<16;i++){
  if(!containsPlot(mask,i))continue;
  const start=parcelRect(i);
  let width=4-i%4,rows=0;
  for(let a=i;a<16;a+=4){
   let n=0;
   while(n<width&&containsPlot(mask,a+n))n++;
   if(!n)break;
   width=n;
   for(let w=1;w<=width;w++){
    const h=1+((a-i)>>2),m=(rows|(1<<a)) * ((1<<w)-1);
    boxes.push({mask:m,size:w*h,left:start.left,top:start.top,right:start.left+16*w,bottom:start.top+16*h,skew:Math.abs(w-h)})
   }
   rows|=1<<a
  }
 }
 return boxes.sort((a,b)=>b.size-a.size||a.skew-b.skew||(b.mask&2)-(a.mask&2))
}
// Walk the real perimeter with the building always to the right. A
// diagonal touch is two separate turns, never a shortcut across a corner.
// More than one contour means a courtyard, which a belt must not enclose.
function outerBelt(b){
 const edges=[];
 for(let i=0;i<16;i++)if(containsPlot(b.mask,i)){
  const {left:l,top:t,right:r,bottom:d}=parcelRect(i);
  for(const [x,z,u,v] of [[l,t,1,0],[r,t,0,1],[r,d,-1,0],[l,d,0,-1]]){
   if(!inShop(b,x+u*8+v*.5,z+v*8-u*.5))edges.push({x,z,u,v})
  }
 }
 let e=edges[0];
 const turns=[],visited=new Set();
 while(e&&!visited.has(e)){
  visited.add(e);
  const x=e.x+16*e.u,z=e.z+16*e.v;
  const next=edges.find(a=>a.x===x&&a.z===z&&a.u===-e.v&&a.v===e.u)||edges.find(a=>a.x===x&&a.z===z);
  if(!next)return null;
  if(next.u!==e.u||next.v!==e.v)turns.push([x-.5-3.5*(e.v+next.v),z-.5+3.5*(e.u+next.u)]);
  e=next
 }
 if(visited.size!==edges.length||turns.length<4)return null;
 const start=turns.reduce((idx,q,n)=>q[1]<turns[idx][1]||q[1]===turns[idx][1]&&q[0]<turns[idx][0]?n:idx,0);
 return closedPath(turns.slice(start).concat(turns.slice(0,start)))
}
function presetPath(b,type){
 if(b.mask!=null){
  if(type==='O'){
   const ring=outerBelt(b);
   if(ring)return ring
  }
  const box=plotRectangles(b.mask)[0];
  return presetPath({left:box.left,right:box.right,bottom:box.bottom-box.top},type).map(([x,z])=>[x,z+box.top])
 }
 let l=b.left+3,r=b.right-4,t=3,z=b.bottom-3;
 if(type==='O')return rectPath(l,t,r,z-1);
 if(type==='L')return closedPath([[l,t],[l+4,t],[l+4,z-3],[r,z-3],[r,z],[l,z]]);
 if(type==='U'){
  let arm=Math.min(5,Math.floor((r-l-4)/2));
  return closedPath([[l,t],[l+arm,t],[l+arm,z-2],[r-arm,z-2],[r-arm,t],[r,t],[r,z],[l,z]])
 }
 // An E turned towards the garden. In a shallow shop, three fingers along the
 // longer axis leave proper walk-in aisles on each side of the central branch.
 let d=Math.min(3,Math.floor((r-l-6)/3)),m=Math.floor((l+r-d)/2),spine=t+(z-t<6?2:3),end=z-(z-t<6?0:1);
 return closedPath([[l,t],[r,t],[r,z],[r-d,z],[r-d,spine],[m+d,spine],[m+d,end],[m,end],[m,spine],[l+d,spine],[l+d,z],[l,z]])
}
function estateStart(stage=0){
 const e=stage*2;
 const bounds={left:-e,right:16+e,bottom:11},lot=e>2?{left:-6,right:22,bottom:15}:{...startLot},route=presetPath(bounds,'O');
 return {lot,bounds,route,railOwned:route.length,works:stage,plots:e>2?2:0}
}
function estateGrade(b){
 if(b.mask!=null)return Math.max(b.minGrade||0,Math.min(2,plotCount(b.mask)-1));
 return areaOf(b)>=264?2:areaOf(b)>=220?1:0
}
// The original floor cap was 532 tiles. Preserve the old seat
// order and capacity, then add pairs of seats as the new wings open.
const annexProgress=b=>b.mask!=null?(plotCount(b.mask)-1)/15:Math.min(1,Math.max(0,areaOf(b)-532)/656);
function estateSeatLimit(b){return Math.min(44,Math.max(b.minSeats||0,24+2*Math.floor(annexProgress(b)*10)))}
function seatAllowance(b,n){
 if(b.mask!=null){
  const count=plotCount(b.mask);
  return Math.min(estateSeatLimit(b),Math.max(b.minSeats||0,n+2*(count-1)+2*(count>=2)+2*(count>=8)))
 }
 const a=areaOf(b),old=Math.min(12,2*Math.floor((a-176)/22));
 // A fully built hall includes the last pair even without buying stools.
 return Math.min(estateSeatLimit(b),n+old+2*Math.floor(annexProgress(b)*11))
}
// Larger leases get a lower marginal rate on the outer parcels.
function floorRent(b,n){
 if(b.mask!=null){
  const extra=plotCount(b.mask)-1;
  return Math.max(6500,6500+(n-10)*580+1450*extra+360*Math.min(4,extra)-(b.rentCredit||0))
 }
 const size=areaOf(b);
 return 6500+(n-10)*580+Math.max(0,Math.min(532,size)-176)*32+Math.max(0,size-532)*16
}
// Each plot owns four stable bay numbers. Projecting its rays out to
// the first exposed wall supplies suggested positions for unused bays.
// Occupied positions come from the furniture plan. B1 keeps the
// first 18 bay numbers from the original restaurant.
function plotBays(b){
 const p=[];
 const sides=(i,z)=>{
  const r=parcelRect(i),a=r.top+z;
  let x=r.left,y=r.right;
  while(inShop(b,x-1,a))x-=16;
  while(inShop(b,y,a))y+=16;
  p.push({x:x+.5,z:a+.5},{x:y-.5,z:a+.5})
 };
 const ends=(i,x)=>{
  const r=parcelRect(i),a=r.left+x;
  let z=r.top,d=r.bottom;
  while(inShop(b,a,z-1))z-=16;
  while(inShop(b,a,d))d+=16;
  p.push({x:a+.5,z:z+.5},{x:a+.5,z:d-.5})
 };
 for(const z of [0,4,8,12,15])sides(1,z);
 const sidePairs=p.splice(0);
 p.push(...sidePairs.filter((_,j)=>!(j%2)),...sidePairs.filter((_,j)=>j%2));
 for(const x of [2,4,11,13])ends(1,x);
 // Reserve any excess furniture at the conversion footprint once. The
 // IDs of these bays must not be reclaimed as more plots are added.
 const target=(b.minSlots||0)-4*((b.minPlots||1)-1);
 for(const x of [1,5,10,14])if(p.length<target)ends(1,x);
 for(const z of [1,3,5,7,9,11,13])if(p.length<target)sides(1,z);
 if(p.length<target)for(const x of [7,8]){
  let z=16;
  while(inShop(b,x,z))z+=16;
  p.push({x:x+.5,z:z-.5})
 }
 const seen=new Set([1]),order=Array.isArray(b.order)?b.order:[];
 for(const i of [...order,...Array.from({length:16},(_,j)=>j)]){
  if(seen.has(i)||!containsPlot(b.mask,i))continue;
  seen.add(i);
  sides(i,[2,6,10,14][i%4]);
  ends(i,[3,6,9,12][i>>2])
 }
 // In free-placement rooms the shell also takes up bay IDs. Leave room
 // for long runs of interior panels without relocating any saved fixtures.
 if(b.minSlots===32&&b.furniture){
  const taken=new Set(p.map(v=>at(v.x-.5,v.z-.5)));
  for(let x=5;x<15&&p.length<64;x++)for(let z=1;z<15&&p.length<64;z++){
   if(!taken.has(at(x,z)))p.push({x:x+.5,z:z+.5})
  }
 }
 return p.slice(0,78)
}
function fixtures(b){
 if(b.mask!=null)return furnitureBays(b,plotBays(b));
 const p=[],add=(x,z)=>p.push({x:x+.5,z:z+.5});
 for(let x of [b.left,b.right-1])for(let z of [0,Math.round(b.bottom*.25),Math.floor(b.bottom*.5),Math.floor(b.bottom*.72),b.bottom-1])add(x,z);
 for(let x of [b.left+2,b.left+4,b.right-5,b.right-3])for(let z of [0,b.bottom-1])add(x,z);
 // Extra wall bays unlocked by construction; leave a clear entrance at x 7..8.
 for(let x of [b.left+1,b.right-2,b.left+3,b.right-4,b.left+5,b.right-6])for(let z of [0,b.bottom-1])add(x,z);
 // Keep legacy bay IDs stable. Larger halls gain paired bays along
 // the side walls, starting with the widest gaps between existing posts.
 const extra=Math.min(12,2*Math.floor(Math.max(0,areaOf(b)-532)/100));
 if(extra){
  const rows=p.slice(0,5).map(v=>v.z-.5);
  for(let i=0;i<extra;i+=2){
   const gaps=rows.slice(1).map((z,j)=>[rows[j],z]).sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]));
   const z=Math.floor((gaps[0][0]+gaps[0][1])/2);
   rows.push(z);rows.sort((a,b)=>a-b);add(b.left,z);add(b.right-1,z)
  }
 }
 return p.slice(0,18+Math.min(12,Math.floor((areaOf(b)-176)/22)*2)+extra)
}
function insideCells(b,r){
 const out=[],occupied=new Set(r.map(tileKey));
 // Even/odd scan lines run just below cell centers to avoid double-counting corners.
 for(let z=0;z<b.bottom;z++){
  let cuts=[];
  for(let i=0;i<r.length;i++){
   const p=r[i],q=r[(i+1)%r.length];
   if((p[1]>z)!==(q[1]>z))cuts.push(p[0])
  }
  cuts.sort((a,b)=>a-b);
  for(let i=0;i<cuts.length;i+=2)for(let x=cuts[i]+1;x<cuts[i+1];x++)if(!occupied.has(at(x,z)))out.push([x,z])
 }
 return out
}
// The mask is baked into a reusable empty floor. Reset it for chair
// trials. Only the final entry-to-seat tree must survive for visitors.
function makeNavigator(b){
 const start=at(8,0),stride=tileStride,top=at(b.left,0)%stride,right=at(b.right-1,0)%stride,
       last=(b.bottom-1)*stride,queue=new Int16Array(areaOf(b)),prev=new Int16Array(b.bottom*stride);
 const base=new Int16Array(prev.length);
 // -4 = outdoors, -3 = obstacle, -2 = open, -1 = entrance.
 base.fill(-4);
 for(let z=0;z<b.bottom;z++)for(let x=b.left;x<b.right;x++)if(inShop(b,x,z))base[at(x,z)]=-2;
 const test={has:k=>prev[k]!==undefined&&prev[k]>=-1};
 return function(blocked,keep=false){
  prev.set(base);for(let k of blocked)prev[k]=-3;
  let n=1;
  queue[0]=start;prev[start]=-1;
  for(let j=0;j<n;j++){
   const k=queue[j],x=k%stride;
   if(x<right&&prev[k+1]===-2){prev[k+1]=k;queue[n++]=k+1}
   if(k<last&&prev[k+stride]===-2){prev[k+stride]=k;queue[n++]=k+stride}
   if(x>top&&prev[k-1]===-2){prev[k-1]=k;queue[n++]=k-1}
   if(k>=stride&&prev[k-stride]===-2){prev[k-stride]=k;queue[n++]=k-stride}
  }
  if(!keep)return test;
  const tree=new Map();
  for(let j=0;j<n;j++)tree.set(queue[j],prev[queue[j]]);
  return tree
 }
}
function walkTree(b,blocked){return makeNavigator(b)(blocked,true)}
function pathTo(from,k){
 let a=[];
 while(k>=0&&from.has(k)){let [x,z]=cell(k);a.push([x+.5,z+.5]);k=from.get(k)}
 return a.reverse()
}
function chefSpots(cells,route){
 // Seed opposite sides of the loop. Only edge cells count towards capacity.
 const rail=new Set(route.map(tileKey));
 const atEdge=([x,z])=>cardinal.some(([dx,dz])=>rail.has(at(x+dx,z+dz)));
 const bays=cells.filter(atEdge),spots=[];
 if(!bays.length)return spots;
 const xs=bays.map(v=>v[0]),zs=bays.map(v=>v[1]),lo=Math.min(...xs),hi=Math.max(...xs),top=Math.min(...zs),bot=Math.max(...zs);
 const tall=bot-top>hi-lo;
 for(const [u,v] of [[.76,1],[.24,0],[.03,1],[.97,0]]){
  const x0=lo+(hi-lo)*(tall?v:u),z0=top+(bot-top)*(tall?u:v);
  let best,score=Infinity;
  for(const [x,z] of bays){
   const dist=Math.min(9,...spots.map(([a,b])=>Math.hypot(x-a,z-b)));
   if(!dist)continue;
   const val=Math.hypot(x-x0,z-z0)+(dist<2?12:0);
   if(val<score){best=[x,z];score=val}
  }
  if(best)spots.push(best)
 }
 return spots
}
function analyzeFloor(b,route,base=10){
 const bad=(error,mark)=>({error,mark});let n=route.length;
 const taken=new Set();
 for(let i=0;i<n;i++){
  const p=route[i];
  if(!beltOk(b,...p))return bad(p[1]===1&&(p[0]===7||p[0]===8)?'入口要留出通道':'传送带与外墙之间至少留一格',p);
  if(taken.has(tileKey(p)))return bad('路线不能相交，也不能重复经过同一格',p);
  if(i>0&&!nearby(p,route[i-1]))return bad('两段之间有空隙',p);
  taken.add(tileKey(p))
 }
 if(n<8)return bad('先围出至少 8 格的回路');
 if(!nearby(route[0],route[n-1]))return bad('首尾还没接上，请点起点或自动闭合',route[0]);
 const inside=insideCells(b,route);
 if(b.mask!=null&&inside.some(([x,z])=>!inShop(b,x,z)))return bad('不能用回转带围住未建地块');
 if(inside.length<1)return bad('请在回路内至少留一个厨师工位');
 const blocked=new Set([...taken,...inside.map(tileKey)]),bays=fixtures(b);
 const conflict=furnitureCollision(b,blocked),visits=furnitureAccess(b),walls=fixtureWalls(b,bays);
 if(conflict)return bad('回路或厨房与设施重叠，请移动设施或调整轨道',conflict);
 for(const k of walls)blocked.add(k);
 const navigate=makeNavigator(b);let from=navigate(blocked);
 if(!from.has(at(8,1)))return bad('北侧入口被挡住了');
 const isolated=visits(from);
 if(isolated)return bad('休闲设施和收银台旁要留出通道',isolated);
 // A stool must border a belt, face a passing plate and remain reachable after all other stools are placed.
 // Candidate order is geographical, so reversing the conveyor keeps every
 // stool facing the same piece of track (including the corners of a U).
 const choices=[],used=new Set(),indices=route.map((p,i)=>i).sort((i,j)=>tileKey(route[i])-tileKey(route[j]));
 for(let i of indices){
  const [x,z]=route[i],p=route[(i+n-1)%n],q=route[(i+1)%n],corner=p[0]!==q[0]&&p[1]!==q[1];
  cardinal.forEach(([dx,dz],dir)=>{
   const xx=x+dx,zz=z+dz,k=at(xx,zz);
   if(!from.has(k)||used.has(k)||(zz<=1&&Math.abs(xx-7.5)<1.6))return;
   if(againstWall(b,xx,zz))return;
   const align=dz&&Math.min(xx-b.left,b.right-1-xx)%2===0;
   used.add(k);choices.push({x:xx,z:zz,k,i,dir:['left','up','right','down'][dir],base:(corner?0:7)+(dz?1.25:0)+(align?2.1:0),dist:6,overlap:false})
  })
 }
 let chairs=[];
 const access=({k},tree)=>tree.has(k+1)?k+1:tree.has(k+tileStride)?k+tileStride:tree.has(k-1)?k-1:tree.has(k-tileStride)?k-tileStride:undefined;
 const limit=seatAllowance(b,base),edges={left:0,right:0,up:0,down:0},served=new Set();
 // Use the same scoring order at every capacity so that new chair purchases
 // never displace earlier guests. In the top view tiles are 32×20 px, so avoiding
 // a vertical neighbour is more important than avoiding a horizontal one.
 const maxCapacity=estateSeatLimit(b);
 while(choices.length&&chairs.length<maxCapacity){
  let index=-1,score=-Infinity;
  for(let j=0;j<choices.length;j++){
   const p=choices[j];
   if(served.has(p.i)||!from.has(p.k))continue;
   const val=(chairs.length?p.dist*2:6)+(p.dist<1.7?-30:0)-(p.overlap?18:0)+p.base-edges[p.dir]*.62;
   if(val>score||(val===score&&(p.z<choices[index].z||p.z===choices[index].z&&p.x<choices[index].x))){score=val;index=j}
  }
  if(index<0)break;
  const best=choices.splice(index,1)[0];
  blocked.add(best.k);from=navigate(blocked);
  if(access(best,from)!==undefined&&chairs.every(o=>access(o,from)!==undefined)&&!visits(from)){
   chairs.push(best);edges[best.dir]++;served.add(best.i);
   for(const p of choices){
    const dx=p.x-best.x,dz=p.z-best.z;
    p.dist=Math.min(p.dist,Math.sqrt(dx*dx+dz*dz));
    if(dx===0&&Math.abs(dz)===1)p.overlap=true
   }
  }else {blocked.delete(best.k);from=navigate(blocked)}
 }
 if(chairs.length<4)return bad('请为至少 4 个座位留出通往店门的过道');
 let maxSeats=chairs.length;
 chairs=chairs.slice(0,limit);
 // Rebuild the final navigation graph without the unused, unpurchased stools.
 const hard=new Set([...taken,...inside.map(tileKey),...walls,...chairs.map(c=>c.k)]);
 from=navigate(hard,true);
 const paths=chairs.map(o=>[...pathTo(from,access(o,from)),[o.x+.5,o.z+.5]]);
 const places=chairs.map(o=>[o.x+.5,o.z+.5,o.dir,o.i]);
 const cooks=chefSpots(inside,route);
 const service=route.map(([x,z],i)=>({i,d:Math.min(...cooks.map(([a,b])=>Math.hypot(x-a,z-b)))})).sort((a,b)=>a.d-b.d);
 return {bounds:b,route,inside,places,paths,slots:bays,from,maxSeats,cooks,service:service.map(o=>o.i)}
}
function validEstate(e){
 if(!e||!e.lot||!e.bounds||!Array.isArray(e.route)||!Number.isInteger(e.railOwned)||e.railOwned<e.route.length||e.railOwned>areaOf(maxLot)||!Number.isInteger(e.works)||!Number.isInteger(e.plots))return false;
 if(e.route.length>areaOf(maxLot)||!e.route.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isInteger)))return false;
 for(let p of landTypes){
  if(!Number.isInteger(e.bounds[p.key])||!(startLot[p.key]===e.lot[p.key]||p.plots.some(t=>t.limit===e.lot[p.key])))return false;
  const n=(e.bounds[p.key]-homeBounds[p.key])/p.step;
  if(!Number.isInteger(n)||n<0||n>(e.lot[p.key]-homeBounds[p.key])/p.step)return false
 }
 // Upper stories share the ground deed but hold no separate purchase count.
 const deeds=parcelCount(e.lot);
 return (e.plots===deeds||e.plots===0)&&e.works>=0&&e.works<=landTypes.reduce((n,p)=>n+(e.bounds[p.key]-homeBounds[p.key])/p.step,0)
}
let floorPlan,lap;
function setFloor(){
 const {bounds,zones}=G.estate;
 floorPlan=analyzeZones(bounds,zones,G.seatCount);
 if(floorPlan.error)throw Error(floorPlan.error);
 G.career.stage=estateGrade(bounds);G.estate.route=zones[0].route;
 lap=floorPlan.route.length;
 initLoops();
 slots.splice(0,slots.length,...floorPlan.slots);
 seats.splice(0,seats.length,...floorPlan.places)
}
function capacity(){return seats.length}
function rent(){return buildingRent()}
function maxDishes(){return Math.max(G.growth?.menu||0,7+estateGrade(atLevel(0).estate.bounds)+menuBonus(level()))}
function route(i){return floorPlan.paths[i].slice()}
function activeSpeed(plan=floorPlan){return sectionSpeed(0)}
function lotAlert(previousSales,previousLevel){
 const lot=floorNo?atLevel(0).estate.lot:G.estate.lot;
 const site=landTypes.map((_,i)=>nextParcel(i,lot)).find(p=>p&&level()>=p.lv&&G.career.sales>=p.sales&&(previousLevel<p.lv||previousSales<p.sales));
 if(site)dispatch('up',site.label+'「'+site.name+'」开放购买！去「规划」查看地价')
}
function beltPos(a,r=G.estate.route){
 const n=r.length,j=Math.round(a),i=((j%n)+n)%n,u=a-j,[x,z]=r[i];
 const [x0,z0]=r[(i+n-1)%n],[x1,z1]=r[(i+1)%n];
 if(x0===x1||z0===z1)return {x:x+.5+(x1-x)*u,z:z+.5+(z1-z)*u};
 const angle=(u+.5)*Math.PI/2,prev=(1-Math.sin(angle))*.5,next=(1-Math.cos(angle))*.5;
 return {x:x+.5+prev*(x0-x)+next*(x1-x),z:z+.5+prev*(z0-z)+next*(z1-z)}
}
function lineCook(now){
 return allZones().flatMap((p,i)=>zoneCrew(i).map((id,j)=>{
  const {x,z,dir}=cookPost(id,i);
  return {x:x+.5,z:z+.5,id:chefFace(id),cookId:id,job:cookJob(id),zone:i,dir,act:workRate(id)<.5?'idle':'cook',uid:-1-id}
 }))
}
function reseat(resetBelt=true){
 setFloor();
 // Leave paid bills intact. Overflow guests wait off the floor and get priority at the next vacant stool.
 guests=guests.filter(g=>g.state!=='out').sort((a,b)=>(+!!a.queued)-(+!!b.queued));
 const dining=guests.filter(g=>!Register18.active(g));
 for(let i=0;i<dining.length;i++){
  const g=dining[i];g.queued=i>=capacity();g.si=g.queued?0:i;if(g.queued)continue;
  const [x,z,dir]=seats[i];
  if(g.state==='in'){g.x=8;g.z=.35;g.path=route(i);g.act='walk'}
  else {g.x=x;g.z=z;g.dir=dir;g.path=[]}
 }
 Register18.reseat();
 if(resetBelt){belt=0;for(const z of allZones())z.phase=0}
 serviceRefresh(resetBelt);resetOrders(true);loungeReset();
 fx=[];resetCamera()
}
function resetCamera(){
 const b=G.estate.bounds;
 // The old southwest corner can be unbuilt. Start near the original counter.
 cam={x:b.mask==null?b.left+1.6:1.6,z:b.mask==null?b.bottom-1.6:9.4,yaw:1.01,pitch:.018};
 if(typeof walkSafe==='function'&&!walkSafe(cam,scene(simTime))){
  let p=[...floorPlan.from.keys()].map(cell).sort((a,b)=>Math.hypot(a[0]+.5-cam.x,a[1]+.5-cam.z)-Math.hypot(b[0]+.5-cam.x,b[1]+.5-cam.z))[0];
  cam.x=p[0]+.5;cam.z=p[1]+.5;
 }
}

// More shop frontage and floor space attract foot traffic. Vacant land carries no rent.
function footfall(b){
 if(b.mask!=null)return 1+.21*(plotCount(b.mask)-1)**.74;
 const a=areaOf(b);
 // Preserve the old curve, with diminishing returns past the old envelope.
 return 1+Math.min(.78,(a-176)*.0089)+Math.max(0,Math.min(a,532)-264)*.0012+Math.max(0,a-532)*.00075
}
