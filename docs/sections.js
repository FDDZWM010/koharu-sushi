'use strict';
// Changes to the number of counters share one draft with free drawing and undo.
// The old roster, purchased motors and track stock survive a remodel.
function drawingState(){
 return {track:plot.track,paths:plot.paths.slice()}
}
function applyDrawing(x){
 plot.track=x.track;plot.paths=x.paths.slice();plot.hover=null;plot.tool='hand'
}
function keepDrawing(old){
 plot.undo.push(old);if(plot.undo.length>80)plot.undo.shift();plot.redo=[]
}
function switchTrack(i){
 if(!plot.paths[i])return;
 plot.track=i;plot.tool=plot.rail.length?'hand':'pencil';plot.hover=null;syncPlan()
}
function multiPlan(type,i){
 if(type==='switch'){switchTrack(i);return}
 const b=G.estate.bounds,count=plot.paths.length,before=drawingState();
 if(type==='split'){
  if(i<1||i>4)return;
  const p=splitTemplates(b,i),f=analyzeZones(b,p.map(route=>({route})),G.seatCount);
  if(f.error)return toast(f.error);
  plot.paths=p;plot.track=0
 }else if(type==='append'){
  if(count>=4)return;
  const more=suggestZone(b,plot.paths.map(route=>({route})));
  plot.paths=plot.paths.concat([more||[]]);plot.track=count;
  if(!more)toast('请在空地画新回路，或用分区模板重新排布')
 }else if(type==='remove'){
  if(count===1)return;
  plot.paths=plot.paths.slice(0,-1);plot.track=Math.min(count-2,plot.track)
 }else if(type==='restore'){
  plot.paths=allZones().map(z=>copyRail(z.route));plot.track=0
 }
 keepDrawing(before);switchTrack(plot.track)
}
function planZones(r=plot.rail){
 const zones=plot.paths.map((p,i)=>({route:i===plot.track?r:p}));
 return analyzeZones(G.estate.bounds,zones,G.seatCount)
}
function plannedStaff(f){
 const cap=f.parts.map(p=>Math.min(2+G.career.stage,p.cooks.length));
 const groups=f.parts.map((p,i)=>[...(allZones()[i]?.crew||[])].slice(0,cap[i]));
 const pool=allZones().flatMap(z=>z.crew).filter(id=>!groups.flat().includes(id));
 const standby=G.career.staff.map((x,i)=>i).filter(i=>G.career.staff[i]&&staffFloor(i)<0);
 if(groups.length>allZones().length){
  for(let i=allZones().length;i<groups.length;i++){
   const donor=groups.findIndex(a=>a.length>1);
   if(standby.length)groups[i].push(standby.shift());
   else if(donor>=0)groups[i].push(groups[donor].pop())
  }
 }
 for(const id of pool){
  const target=groups.findIndex((a,i)=>a.length<cap[i]);
  if(target!==-1)groups[target].push(id)
 }
 // Keep a qualified chef working, even if a very small kitchen replaces two larger ones.
 const useful=id=>!campAway(id)&&active().some(r=>dishRank(r)<=G.career.staff[id]);
 if(!groups.flat().some(useful)){
  const best=onDuty().find(useful);
  if(best!=null){if(groups[0].length>=cap[0])groups[0].pop();groups[0].push(best)}
 }
 return groups
}
function previewSpeed(f){
 if(f.error)return 1;
 return sectionSpeed(plot.track,plannedStaff(f)[plot.track].filter(id=>!campAway(id)))
}
function splitControls(){
 const n=plot.paths.length;
 let a='<div class="tools zoneTools">'+['单区','双区','三区','四区'].map((v,i)=>btn('split:'+(i+1),v,i+1===n?'mint':'')).join('')+'</div>';
 a+='<div class="tools zonePick">'+plot.paths.map((p,i)=>btn('switch:'+i,zoneTag(i),i===plot.track?'active':'')).join('')+
  btn('append','＋','',n>=4)+btn('remove','−','',n<=1)+'</div>';
 a+='<div class="sub">上排重新分区。＋ 追加独立回路，− 移除最后一区。选中分区后可单独编辑。</div>';
 return a
}
function applySections(){
 const q=railQuote(),f=planZones();
 if(q.same||f.error||!spend(q.cost))return;
 const n=plot.track,groups=plannedStaff(f);
 preservePosts(f,groups);
 G.estate.zones=plot.paths.map((r,i)=>({route:copyRail(r),crew:groups[i],tier:G.service.licenses[i],phase:0}));
 G.estate.railOwned=Math.max(G.estate.railOwned,f.route.length);
 reseat(true);exitPlan();sound('up');campCheck();
 if(f.parts.length>1)stationPage(n);
 toast(f.parts.length+' 条独立回路 · '+lap+' 格 / '+capacity()+' 席')
}
function renderSections(c,v,draft,preview,t){
 const k=v.k;
 for(let i=0;i<plot.paths.length;i++){
  const r=plot.paths[i];if(!r.length)continue;
  const part=preview.parts?.[i];
  if(part){
   const group=plannedStaff(preview)[i],staff=group.filter(id=>!campAway(id)),points=postsForLayout(part,i,group);
   for(let j=0;j<staff.length;j++){
    const {x,z,dir}=points[staff[j]];
    c.save();c.translate(v.x+(x+.5)*k,v.y+(z+.96)*k);c.scale(k/34,k/34);
    person(c,0,0,chefFace(staff[j]),dir,'cook',t);c.restore()
   }
   const rank=Math.max(0,...staff.map(j=>G.career.staff[j]));
   const list=G.recipes.filter(r=>isCommon(r)&&dishRank(r)<=rank);
   if(list.length){
    const count=Math.max(2,Math.floor(r.length/5));
    for(let j=0;j<count;j++){
     const p=beltPos(t*sectionSpeed(i,staff)+j*r.length/count,r),food=list[j%list.length];
     c.save();c.translate(Math.round(v.x+p.x*k),Math.round(v.y+p.z*k));c.scale(k/29,k/29);dishArt(c,0,0,food.fish,food.base,food.extra,true);c.restore()
    }
   }
  }
  const [x0,z0]=r.reduce((a,b)=>a[1]<b[1]||a[1]===b[1]&&a[0]<b[0]?a:b);
  const x=Math.round(v.x+(x0+.15)*k),y=Math.round(v.y+(z0-.08)*k);
  if(i===plot.track&&plot.tool==='pencil')continue;
  const size=Math.max(13,Math.min(24,Math.round(k*.7)));
  c.save();c.translate(x,y);c.fillStyle='#452336';c.fillRect(-size/2-2,-size/2-2,size+4,size+4);
  c.fillStyle=zoneColors[i];c.fillRect(-size/2,-size/2,size,size);
  if(i===plot.track){c.strokeStyle='#fff0a1';c.lineWidth=2;c.strokeRect(-size/2,-size/2,size,size)}
  c.font='bold '+Math.round(size*.72)+'px monospace';c.fillStyle='#fff5df';c.textAlign='center';c.fillText('ABCD'[i],0,size*.26);c.restore()
 }
}
