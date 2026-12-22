'use strict';
// A planning session holds a draft only. Seats, bills and the live kitchen
// keep their state until the player confirms the new arrangement.
function gridMode(){return plot?.mode==='posts'||plot?.mode==='decor'}
function openPosts(id){
 if(G.pending||inLesson())return;
 if(id!=null&&cookArea(id)<0)return stationPage(0);
 openPlanner('posts',undefined,{id})
}
function gridInit(options={}){
 const grid=plot.work={focus:true,zoom:0,anchor:null,undo:[],redo:[],hover:null,pan:null,error:'',touch:new Map()};
 if(plot.mode==='decor'){
  grid.type=options.type;grid.from=options.from??-1;
  const spot=slots[grid.from];
  grid.pick=spot?{ok:true,same:true,x:Math.floor(spot.x),z:Math.floor(spot.z)}:null;
  return
 }
 const ids=allZones().flatMap(z=>z.crew);
 grid.list=ids.filter(id=>cookPost(id));
 grid.id=grid.list.includes(options.id)?options.id:grid.list.find(id=>!campAway(id))??grid.list[0];
 grid.start=Object.fromEntries(grid.list.map(id=>[id,thinPost(cookPost(id))]));
 grid.draft={...grid.start};
 plot.track=Math.max(0,cookArea(grid.id))
}
function updateGrid(reset=false){
 const g=plot.work;
 if(reset){g.focus=true;g.zoom=0;g.anchor=null;g.hover=null;planSide.scrollTop=0}
 syncPlan();drawPlan(performance.now(),true)
}
const draftCook=(id=plot.work.id)=>projectPost(floorPlan.parts[cookArea(id)],plot.work.draft[id]);
function changedPosts(g=plot.work){
 return g.list.filter(id=>!postSame(g.start[id],g.draft[id]))
}
function selectCook(id,focus=true){
 const g=plot.work;
 if(!g.list.includes(id))return;
 if(plot.track!==cookArea(id))g.seat=null;
 plot.track=cookArea(id);g.id=id;g.error='';g.swap=null;g.ask=false;
 updateGrid(focus)
}
function gridError(message){
 const g=plot.work;g.error=message;updateGrid()
}
function keepPosts(ids){
 const g=plot.work;
 if(Object.entries(ids).every(([id,p])=>postSame(g.draft[id],p))){
  g.error='';g.swap=null;g.ask=false;return updateGrid()
 }
 g.undo.push({id:g.id,draft:g.draft});if(g.undo.length>60)g.undo.shift();
 g.draft={...g.draft,...ids};g.redo=[];g.error='';g.swap=null;g.ask=false;
 updateGrid()
}
// Moving can automatically face a new outlet. Turning is an explicit
// choice and must never move the cook or redirect a forbidden direction.
function turnDraft(dir){
 const g=plot.work,id=g.id,p=g.draft[id],part=floorPlan.parts[plot.track];
 if(!p)return;
 g.swap=null;g.ask=false;
 if(campAway(id))return gridError('修行中的师傅保留原工位，归店后可调整。');
 const options=postOptions(part,p.x,p.z);
 if(!options.length)return gridError('这格没有出餐口，请点靠带的绿格。');
 if(dir==null){
  if(options.length===1)return gridError('这格只能'+postName(p.dir)+'出餐。可换到另一边的绿格。');
  dir=options[(options.findIndex(v=>v.dir===p.dir)+1)%options.length].dir
 }
 const q=options.find(v=>v.dir===dir);
 if(!q)return gridError('这边没挨着回转带，请点紧邻师傅的出餐口。');
 keepPosts({[id]:thinPost(q)})
}
function editPost(x,z,dir,swap=false){
 const g=plot.work,id=g.id;
 if(id==null||!postDirs.includes(dir))return;
 g.swap=null;g.ask=false;
 if(campAway(id))return gridError('修行中的师傅保留原工位，归店后可调整。');
 if(!Number.isInteger(x)||!Number.isInteger(z)||!inShop(G.estate.bounds,x,z))return gridError('请点厨房里紧贴回转带的绿格。');
 const part=floorPlan.parts[plot.track],area=postArea(part),key=at(x,z);
 if(!area.inside.has(key))return gridError(area.rail.has(key)?'师傅不能站在带上。点靠带的绿格移动。':floorPlan.parts.some(p=>postArea(p).inside.has(key))?'跨区工作要先在「调度」调入该区。':'这格在厨房外，请点回转带内的绿格。');
 const p=g.draft[id];
 if(p.x===x&&p.z===z)return turnDraft(dir);
 const next=postPickAt(part,x,z,dir);
 if(!next)return gridError('隔着空格够不到回转带。请选与带子共边的绿格。');
 const other=g.list.find(k=>k!==id&&postKey(g.draft[k])===key);
 if(other!=null){
  if(campAway(other))return gridError('这是外出修行的师傅保留的工位。');
  const back=postPickAt(part,p.x,p.z,g.draft[other].dir);
  if(!back)return gridError('原工位没有出餐口，无法互换。');
  if(!swap){g.swap=other;return gridError('换位后，'+chefs[id].name+postName(next.dir)+'，'+chefs[other].name+postName(back.dir)+'。')}
  return keepPosts({[id]:thinPost(next),[other]:thinPost(back)})
 }
 keepPosts({[id]:thinPost(next)})
}
function choosePost([x,z],dragged=false){
 const g=plot.work,p=g.draft[g.id];
 if(!p)return;
 // A stool is a comparison target, never a station. Keep it selected
 // while previewing other directions and other cooks on the same belt.
 if(!dragged){
  const part=floorPlan.parts[plot.track];
  if(postArea(part).rail.has(at(x,z))&&inShop(G.estate.bounds,x,z)){
   const dir=postDirs.find(d=>p.x+postVector[d][0]===x&&p.z+postVector[d][1]===z);
   if(dir)return turnDraft(dir);
   g.swap=null;g.ask=false;
   return gridError('这个出餐口太远了。先把师傅移到旁边的绿格。')
  }
  const si=part.seatIndices.find(si=>seats[si][0]===x+.5&&seats[si][1]===z+.5);
  if(si!=null){
   g.seat=g.seat===si?null:si;g.swap=null;g.error='';g.ask=false;return updateGrid()
  }
 }
 const hit=g.list.find(k=>g.draft[k].x===x&&g.draft[k].z===z);
 if(hit!=null&&!dragged){
  if(hit!==g.id)return selectCook(hit,cookArea(hit)!==plot.track);
  return turnDraft()
 }
 editPost(x,z,p.dir)
}
function applyPosts(){
 const g=plot.work,n=changedPosts().length;
 if(!n)return exitPlan();
 // Validate the entire draft again before committing any chef's position.
 const used=new Set(),prefs={...G.estate.posts};
 for(const id of g.list){
  const p=g.draft[id],area=cookArea(id);
  if(!p||area<0||used.has(postKey(p))||!projectPost(floorPlan.parts[area],p)){
   g.draft={...g.start};g.swap=null;g.ask=false;g.undo=[];g.redo=[];
   return gridError('工位冲突，已恢复原站位。请在靠带的绿格重新安排。')
  }
  used.add(postKey(p));prefs[id]=thinPost(p)
 }
 G.estate.posts=prefs;G.arranged=true;resetOrders();exitPlan();sound('up');
 toast(storageOK?'已安排 '+n+' 位厨师 · 新出餐口已生效':'已更新本局工位，请在设置中备份存档')
}
function undoPost(redo){
 const g=plot.work,src=redo?g.redo:g.undo,dst=redo?g.undo:g.redo;
 if(!src.length)return;
 dst.push({draft:g.draft,id:g.id});const item=src.pop();
 g.draft=item.draft;selectCook(item.id,item.id!==g.id)
}
function gridIsChanged(){
 const g=plot.work;
 return plot.mode==='posts'?!!changedPosts().length:g.pick?.ok&&!g.pick.same
}
function chooseDecor([x,z]){
 const g=plot.work;
 g.pick=furnishPreview(x,z,g.type,g.from);g.error='';g.ask=false;
 updateGrid()
}
function applyDecor(){
 const g=plot.work,p=g.pick;if(!p?.ok||p.same)return;
 const result=furnishPlace(p.x,p.z,g.type,g.from);
 if(!result.ok)return gridError(result.error);
 const title=facilities[g.type][0];exitPlan();sound('up');
 toast(title+' 已放在 '+furnishLabel(p.x,p.z))
}
function cancelGrid(){
 if(plot.mode==='decor'){
  const lounge=isLounge(plot.work.type);exitPlan();
  if(lounge)loungePage();else build(curTab);return
 }
 exitPlan()
}
// Make a side-by-side draft without moving the selected chef or booking a
// second cell for equipment. Only another available chef on this loop can move.
function pairOption(){
 const g=plot.work,p=g.draft[g.id],i=plot.track;
 if(!p||campAway(g.id))return null;
 const crew=g.list.filter(id=>id!==g.id&&cookArea(id)===i&&!campAway(id));
 if(!crew.length)return null;
 const [dx,dz]=postVector[p.dir],part=floorPlan.parts[i];
 let best=null;
 for(const side of [-1,1]){
  const q={x:p.x+side*dz,z:p.z-side*dx,dir:p.dir};
  if(!projectPost(part,q))continue;
  const occupied=g.list.find(id=>postKey(g.draft[id])===postKey(q));
  for(const id of crew){
   if(occupied!=null&&occupied!==id)continue;
   const r=g.draft[id],distance=(r.x-q.x)**2+(r.z-q.z)**2;
   if(postSame(r,q))return {paired:true,id,q};
   if(!best||distance<best.distance)best={id,q,distance}
  }
 }
 return best||{blocked:true}
}
function pairPosts(){
 const option=pairOption(),g=plot.work;
 if(!option||option.paired)return;
 if(option.blocked)return gridError('两边都没有同向工位，请选择回转带的直线段。');
 const {id,q}=option,p=g.draft[g.id];
 g.wide=false;g.focus=false;g.cx=(p.x+q.x+1)*.5;g.cz=(p.z+q.z+1)*.5;
 if(plot.view)g.k=Math.max(g.k,Math.floor(Math.min(plot.view.w/5,(plot.view.h-58)/4)));
 keepPosts({[id]:q})
}
function gridActions(op,value){
 const g=plot.work,p=g.draft?.[g.id],id=g.id;
 switch(op){
  case 'postPick':selectCook(+value);break;
  case 'face':if(p)turnDraft(value);break;
  case 'rotate':if(p)turnDraft();break;
  case 'postNudge':if(p&&postDirs.includes(value)){
   const [dx,dz]=postVector[value];editPost(p.x+dx,p.z+dz,p.dir);gridReveal()
  }break;
  case 'postPair':pairPosts();break;
  case 'postSwap':if(g.swap!=null)editPost(g.draft[g.swap].x,g.draft[g.swap].z,p.dir,true);break;
  case 'postUndo':undoPost(false);break;
  case 'postRedo':undoPost(true);break;
  case 'postReset':keepPosts(g.start);break;
  case 'postApply':applyPosts();break;
  case 'postRoster':exitPlan();stationPage(Math.max(0,cookArea(id)));break;
  case 'gridCloser':gridZoom(1);break;
  case 'gridFarther':gridZoom(-1);break;
  case 'gridLocate':g.wide=false;updateGrid(true);break;
  case 'gridAll':g.wide=true;updateGrid(true);break;
  case 'decorApply':applyDecor();break;
  case 'gridCancel':cancelGrid();break;
  case 'gridBack':g.ask=false;updateGrid();break;
  case 'exit':
   if(gridIsChanged()&&!g.ask){g.ask=true;planSide.scrollTop=0;updateGrid()}else cancelGrid();
   break;
  case 'tab':
   if(value===plot.mode)return;
   if(gridIsChanged()){g.ask=true;planSide.scrollTop=0;updateGrid();return}
   plot.mode=value;plot.work=null;resetPlan();break
 }
}
function gridKeys(e){
 if(e.key==='Escape'){gridActions('exit');return}
 if((e.ctrlKey||e.metaKey)&&e.code==='KeyZ'){e.preventDefault();gridActions(e.shiftKey?'postRedo':'postUndo');return}
 if(e.code==='KeyR'){gridActions('rotate');return}
 const dir={ArrowUp:'up',ArrowDown:'down',ArrowRight:'right',ArrowLeft:'left'}[e.code];
 if(!dir)return;
 e.preventDefault();
 if(plot.mode==='posts')gridActions(e.shiftKey?'face':'postNudge',dir);
 else{
  const p=plot.work.pick||{x:Math.floor(plot.work.cx),z:Math.floor(plot.work.cz)},[dx,dz]=postVector[dir];
  chooseDecor([p.x+dx,p.z+dz]);gridReveal()
 }
}
function gridDiscard(){
 const isChef=plot.mode==='posts';
 return '<div class="gridAsk"><b>'+(isChef?'工位还没应用':'设施还没放下')+'</b><p>离开前要保留这次调整吗？</p>'+
 btn(isChef?'postApply':'decorApply',isChef?'应用站位':'确认摆放','primary apply')+
 '<div class="gridBtns">'+btn('gridBack','继续编辑','mint')+btn('gridCancel','放弃修改')+'</div></div>'
}
function previewRide(post){
 const i=plot.track,si=plot.work.seat;
 if(si==null||seats[si]?.[4]!==i)return null;
 const n=floorPlan.parts[i].route.length,cells=railRun(post.drop,seats[si][3],n);
 const seconds=cells/sectionSpeed(i);
 return {seat:seats[si],cells,seconds,si,fresh:seconds<freshSeconds}
}
function chefDeck(){
 const g=plot.work,id=g.id,changed=changedPosts(),total=g.list.length;
 if(g.ask)return gridDiscard();
 if(!total)return '<div class="gridAsk"><b>本层还没有厨师</b>'+btn('postRoster','去调度','mint apply')+'</div>';
 const p=draftCook(),i=cookArea(id),part=floorPlan.parts[i],h=chefs[id],away=campAway(id);
 const dirs=postOptions(part,p.x,p.z).map(q=>q.dir);
 const pair=pairOption();
 const arrange=pair?(pair.paired?'<span>已并排</span>':btn('postPair','双人并排','mint')):'<span>'+(away?'修行中':changed.includes(id)?'直接上带':'点绿格移动')+'</span>';
 let a='<div class="crewLine"><b>选择厨师</b><small>'+(floorNo+1)+' 楼 · '+total+' 位</small></div>'+
  '<div class="gridCrew">'+g.list.map(j=>{
   const q=g.draft[j];
   return '<button class="cookChip '+(id===j?'chosen':'')+'" data-go="postPick:'+j+'" aria-label="选择厨师 '+chefs[j].name+'">'+portrait(chefFace(j),36)+'<span>'+chefs[j].name+'<small>'+sectionName(cookArea(j))+' '+(campAway(j)?'修行':postArrow(q.dir))+'</small></span></button>'
  }).join('')+'</div>';
 a+='<div class="cookPlace"><div class="crewLine"><b>'+h.name+' <small>Lv.'+chefLevel(id)+'</small></b><span>'+furnishLabel(p.x,p.z)+'</span></div>'+
  '<div class="facingRow">'+postDirs.map((d,j)=>{
   const legal=dirs.includes(d),note=away?'外出修行中':legal?'朝这个方向出餐':'这边没有紧贴回转带';
   return '<button class="action '+(d===p.dir?'mint':'')+'" title="'+note+'" aria-label="'+postLabels[j]+'" aria-pressed="'+(d===p.dir)+'" data-go="face:'+d+'" '+(away||!legal?'disabled':'')+'><strong>'+postArrows[j]+'</strong>'+postLabels[j].slice(1)+'</button>'
  }).join('')+'</div>'+
  '<div class="dropInfo">'+zoneTag(i)+'<b>'+postName(p.dir)+' · '+(p.drop+1)+' 号出餐口</b>'+arrange+'</div></div>';
 const ride=previewRide(p);
 if(ride&&!g.error){
  a+='<div class="rideNote'+(ride.fresh?'':' longRide')+'" role="status"><b>'+(ride.si+1)+' 号座位</b> · 普通带 '+ride.cells+' 格 · 约 '+ride.seconds.toFixed(1)+' 秒'+
   (ride.fresh?'':'<br>这盘会过期，试试换个工位或让其他厨师补位。')+'</div>'
 }
 if(g.error)a+='<div class="rideNote '+(g.swap!=null?'':'longRide')+'" role="alert">'+g.error+'</div>';
 if(g.swap!=null)a+=btn('postSwap','与'+chefs[g.swap].name+'互换站位','mint apply');
 a+='<div class="gridBtns gridSave">'+btn('postUndo','撤销','',!g.undo.length)+btn('postRedo','重做','',!g.redo.length)+btn('postApply',changed.length?'应用站位 · '+changed.length+' 人':'完成','primary')+'</div>';
 a+='<div class="gridHint">'+(away?'外出修行中，工位会为这位师傅保留。':'每格放一位师傅和一套完整操作台。点绿格移动，点相邻带子切换朝向。')+'</div>';
 const dest=part.route[p.drop];
 a+='<div class="distanceText">'+row('出餐口位置',furnishLabel(...dest))+row('22 秒内可达',postCoverage(p,i)+' / '+part.places.length+' 席')+'</div>';
 a+='<div class="sub">「双人并排」会将本区最近的在岗搭档调到身边，应用后生效。点座位预览送餐路线。拖到另一位师傅的位置可换位。有多个出餐口时，点师傅本人或按 R 切换。</div>';
 a+='<div class="gridBtns">'+btn('postReset','还原站位','',!changed.length)+btn('postRoster','分区派遣','mint',!!changed.length)+'</div>';
 return a
}
function decorDeck(){
 const g=plot.work,p=g.pick,[name,cost,desc]=facilities[g.type],move=g.from>=0;
 if(g.ask)return gridDiscard();
 const local=decorType17(g.type);
 if(local&&p?.ok)p.reach??=decorPreview17(p,g.type);
 const seatsNote=local&&p?.ok?(p.reach.length?'本件覆盖 '+p.reach.length+' 席 · 其中花影雅座 '+p.reach.filter(q=>q.pair).length+' 席':'这里覆盖不到座位，建议靠近吧台。'):'';
 return '<div class="crewLine"><b>'+(move?'移动设施':'添置设施')+'</b><small>'+(floorNo+1)+' 楼 · '+Object.keys(G.props).length+' / '+slots.length+' 件</small></div>'+
 '<div class="item gridObject">'+prop(g.type,44)+info(name,desc)+'</div>'+
 '<div class="gridHint '+(p&&!p.ok?'red':'')+'" role="status">'+(g.error||p?.error||seatsNote||(p&&!p.same?'可以摆放在 '+furnishLabel(p.x,p.z):'点选地板格预览，确认后才会'+(move?'移动。':'扣款。')))+'</div>'+
 '<div class="gridBtns gridSave">'+btn('gridCancel','返回')+btn('decorApply',move?'确认移动':'确认摆放　'+money(furnishCost(cost)),'primary',!p?.ok||p.same)+'</div>'+
 '<div class="sub">'+(local?'青框内的客席魅力 +3。金框表示两种装饰都覆盖到，魅力共 +6，每盘多收 ¥30，等餐耐心加 4 秒。升阶奖励另计。':'每件设施占一格。为门口、座位、收银台和休闲区留出通道。拖动地图可查看其他地块。')+'</div>'
}
// Square construction coordinates stay independent of the isometric game
// camera. Pinching, dragging and hit testing all share one inverse transform.
function workFocus(w,h){
 const g=plot.work,b=G.estate.bounds;
 const roomW=b.right-b.left,roomH=b.bottom;
 const full=Math.max(2,Math.floor(Math.min((w-14)/(roomW+1),(h-58)/(roomH+1))));
 g.min=full;g.max=Math.max(136,full);
 if(g.focus||!g.k){
  const chef=plot.mode==='posts'&&g.id!=null,p=chef?g.draft[g.id]:g.pick;
  if(g.wide){
   g.cx=(b.left+b.right)/2;g.cz=b.bottom/2;g.k=full
  }else if(chef){
   const r=allZones()[plot.track].route,xs=r.map(a=>a[0]),zs=r.map(a=>a[1]);
   const left=Math.min(...xs),right=Math.max(...xs)+1,top=Math.min(...zs),bottom=Math.max(...zs)+1;
   const auto=Math.floor(Math.min(w/(right-left+.35),(h-56)/(bottom-top+1.6)));
   const fit=auto>=Math.min(62,w/6.6);
   g.k=clamp(fit?auto:Math.floor(Math.min(w/6.6,(h-46)/4.7)),Math.max(full,38),g.max);
   const [u,v]=postVector[p.dir];
   g.cx=fit?(left+right)/2:p.x+.5+u*.48;g.cz=fit?(top+bottom)/2:p.z+.5+v*.48
  }else{
   g.cx=p?p.x+.5:8;g.cz=p?p.z+.5:8;
   g.k=clamp(Math.floor(Math.min(w/12,(h-50)/12)),Math.max(full,26),68)
  }
  g.focus=false
 }
 g.k=clamp(g.k,full,g.max);
 const k=g.k;
 // Keep the selected edge accessible under the floating map buttons.
 const range=(n,a,b)=>n>=b-a+1?(a+b)*.5:null;
 g.cx=range(w/k,b.left,b.right)??clamp(g.cx,b.left+w/(2*k)-.7,b.right-w/(2*k)+.7);
 g.cz=range((h-54)/k,0,b.bottom)??clamp(g.cz,(h-54)/(2*k)-.8,b.bottom-(h-54)/(2*k)+.8);
 return {w,h,k,x:Math.round(w/2-g.cx*k),y:Math.round((h+36)/2-g.cz*k)}
}
function workCoords(e){
 const r=board.getBoundingClientRect();
 return {x:(e.clientX-r.left)*board.width/r.width,y:(e.clientY-r.top)*board.height/r.height}
}
function zoomAnchor(g,q,k){
 const v=plot.view;
 const x=(q.x-v.x)/v.k,z=(q.y-v.y)/v.k;
 g.k=clamp(Math.round(k),g.min,g.max);
 g.cx=x-(q.x-v.w*.5)/g.k;g.cz=z-(q.y-(v.h+36)*.5)/g.k;
 g.wide=false;plot.dirty=true
}
function gridZoom(d,e){
 const v=plot.view,g=plot.work;
 if(!v)return;
 const q=e?workCoords(e):{x:v.w/2,y:(v.h+36)/2};
 zoomAnchor(g,q,g.k*(d>0?1.28:.78));drawPlan(performance.now(),true)
}
function gridReveal(){
 const g=plot.work,v=plot.view,p=g.draft?.[g.id]||g.pick;
 if(!p||!v)return;
 const x=v.x+(p.x+.5)*v.k,y=v.y+(p.z+.5)*v.k;
 if(x<v.k/2||x>v.w-v.k/2||y<v.k/2+43||y>v.h-v.k/2){
  g.cx=p.x+.5;g.cz=p.z+.5;plot.dirty=true
 }
}
function workDown(e){
 const g=plot.work,q=workCoords(e),p=boardPoint(e);
 board.setPointerCapture(e.pointerId);g.touch.set(e.pointerId,q);
 if(g.touch.size>=2){
  const [a,b]=[...g.touch.values()];
  g.pinch={k:g.k,d:Math.max(8,Math.hypot(a.x-b.x,a.y-b.y))};g.pan=null;g.hover=null;return
 }
 const hit=g.list?.find(id=>samePoint(postPoint(g.draft[id]),p));
 const moving=plot.mode==='decor'&&g.pick?.ok&&samePoint(postPoint(g.pick),p);
 g.pan={...q,cx:g.cx,cz:g.cz,hit,moving,id:e.pointerId}
}
function workMove(e){
 const g=plot.work,q=workCoords(e),d=g.pan;
 if(g.touch.has(e.pointerId))g.touch.set(e.pointerId,q);
 if(g.pinch&&g.touch.size>1){
  const [a,b]=[...g.touch.values()];
  zoomAnchor(g,{x:(a.x+b.x)/2,y:(a.y+b.y)/2},g.pinch.k*Math.hypot(a.x-b.x,a.y-b.y)/g.pinch.d);return
 }
 if(d&&d.id===e.pointerId){
  const dx=q.x-d.x,dy=q.y-d.y;
  if(Math.hypot(dx,dy)>6)d.drag=true;
  if(d.drag&&d.hit==null&&!d.moving){
   g.cx=d.cx-dx/g.k;g.cz=d.cz-dy/g.k;g.wide=false;
   g.hover=null;plot.dirty=true;return
  }
  if(d.drag&&d.hit!=null&&d.hit!==g.id)selectCook(d.hit,false)
 }
 if(e.pointerType!=='touch'||d?.drag){g.hover=boardPoint(e);plot.dirty=true}
}
function workUp(e){
 const g=plot.work,d=g.pan;
 g.touch.delete(e.pointerId);
 if(g.pinch){if(!g.touch.size)g.pinch=null;return}
 if(!d||d.id!==e.pointerId)return;
 g.pan=null;g.hover=null;plot.dirty=true;
 if(e.type!=='pointerup'||d.drag&&d.hit==null&&!d.moving)return;
 const p=boardPoint(e);
 if(plot.mode==='posts')choosePost(p,!!d.drag);else chooseDecor(p)
}
function drawWorkGrid(c,w,h,now,refresh){
 const g=plot.work,posts=plot.mode==='posts',v=plot.view=workFocus(w,h);
 const {x,y,k}=v,b=G.estate.bounds;
 const X=a=>Math.round(x+a*k),Y=a=>Math.round(y+a*k),tone='#452537',lit='#ffdb58';
 const dragging=posts&&g.pan?.drag&&g.pan.hit!=null&&g.hover&&!campAway(g.id);
 const part=floorPlan.parts[plot.track];
 const occupied=posts?new Map(g.list.map(id=>[postKey(g.draft[id]),id])):null;
 const canMove=posts&&g.id!=null&&!campAway(g.id);
 const reserved=(a,b)=>{const id=occupied.get(at(a,b));return id!=null&&campAway(id)};
 const ghost=dragging&&inShop(b,...g.hover)&&!reserved(...g.hover)?postPickAt(part,...g.hover,g.draft[g.id].dir):null;
 const selected=ghost||(posts&&g.id!=null?draftCook():null);
 const t=now/1000;
 const shape=(a,b,fill,edge,width=1)=>{
  c.fillStyle=fill;c.fillRect(X(a),Y(b),k,k);
  c.strokeStyle=edge;c.lineWidth=width;c.strokeRect(X(a)+width*.5,Y(b)+width*.5,k-width,k-width)
 };
 const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const highlight=(u,v,q=lit)=>{
  shape(u,v,'#ffe78b35',tone,Math.min(k,5));shape(u,v,'#0000',q,Math.min(k,3));
  const d=Math.max(3,k*.25);
  for(const a of [0,1])for(const b of [0,1]){
   rect(X(u+a)-a*d,Y(v+b)-b*4,d,4,'#fff5c1');rect(X(u+a)-a*4,Y(v+b)-b*d,4,d,'#fff5c1')
  }
 };
 const dot=(u,v,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(u,v,r,0,Math.PI*2);c.fill()};
 paintBlueprint(c,v,plot.rail,floorPlan,null,t,false);
 if(posts)rect(0,0,w,h,'#39223842');
 for(const [i,p] of floorPlan.parts.entries()){
  const travel=k>10?t*sectionSpeed(i):0;
  if(posts&&i===plot.track){
   // Cache the valid edge cells instead of projecting four options for
   // every interior tile on every draw of a large kitchen.
   g.edges??=new Map();
   if(!g.edges.has(i))g.edges.set(i,p.inside.filter(([x,z])=>postOptions(p,x,z).length));
   if(canMove)for(const [a,b] of g.edges.get(i)){
    if(X(a)>w||X(a+1)<0||Y(b)>h||Y(b+1)<0)continue;
    if(occupied.has(at(a,b)))continue;
    shape(a,b,'#71dcaeed','#207462',1);
    if(k>=22){
     const mx=X(a+.5),my=Y(b+.5),r=Math.round(k*.105);
     rect(mx-r,my-1,r*2+1,2,'#dcffd0b5');rect(mx-1,my-r,2,r*2+1,'#dcffd0b5');
     rect(X(a)+1,Y(b)+1,k-2,1,'#d2ffd3bd')
    }
   }
  }
  // The samples follow the actual motor direction, including reversed loops.
  if(k>10)for(const plate of plates){
   if(plate.zone!==i)continue;
   const v=beltPos(plate.a+travel,p.route),u=X(v.x),m=Y(v.z);
   if(u<-k||u>w+k||m<-k||m>h+k)continue;
   c.save();c.translate(u,m+Math.round(.11*k));c.scale(k/36,k/36);dishArt(c,0,0,plate.r.fish,plate.r.base,plate.r.extra,true);c.restore()
  }
 }
 if(!posts){
  const x0=Math.max(b.left,Math.floor(-x/k)),z0=Math.max(0,Math.floor(-y/k));
  for(let a=x0;a<Math.min(b.right,(w-x)/k);a++)for(let d=z0;d<Math.min(b.bottom,(h-y)/k);d++){
   if(!inShop(b,a,d)||furnishCell(a,d,g.type,g.from))continue;
   shape(a,d,'#a4f29b59','#518c5985');
   if(k>=17){rect(X(a+.5)-1,Y(d+.5)-1,2,2,'#61975c')}
  }
  if(g.from>=0){
   const s=slots[g.from];shape(s.x-.5,s.z-.5,'#fff0cc66','#fcffe6',2)
  }
 }
 const facingArrow=(p,accent)=>{
  const [dx,dz]=postVector[p.dir];
  c.save();c.translate(X(p.x+.5+dx*.55),Y(p.z+.5+dz*.55));c.rotate(Math.atan2(dz,dx));c.scale(k/46,k/46);
  c.beginPath();c.moveTo(6,0);c.lineTo(-3,-6);c.lineTo(-3,-2.8);c.lineTo(-7,-2.8);c.lineTo(-7,2.8);c.lineTo(-3,2.8);c.lineTo(-3,6);c.closePath();
  c.lineJoin='round';c.strokeStyle=tone;c.lineWidth=2.4;c.stroke();c.fillStyle=accent;c.fill();c.restore()
 };
 if(selected){
  const end=floorPlan.parts[plot.track].route[selected.drop];
  const tx=X(end[0]+.5),ty=Y(end[1]+.5);
  if(canMove&&k>=10)for(const q of postOptions(part,selected.x,selected.z)){
   if(q.dir!==selected.dir)shape(...part.route[q.drop],'#ffe88855','#ffe788',2)
  }
  highlight(selected.x,selected.z);
  const ride=previewRide(selected);
  if(ride){
   const [sx,sz]=ride.seat,rail=floorPlan.parts[plot.track].route,accent=ride.fresh?'#68ffcf':'#ff9470';
   highlight(sx-.5,sz-.5,accent);
   // Sample rounded corners with the same geometry as a moving plate.
   c.save();c.beginPath();c.moveTo(tx,ty);
   for(let j=1;j<=ride.cells*2;j++){
    const b=beltPos(selected.drop+j*.5,rail);c.lineTo(X(b.x),Y(b.z))
   }
   c.lineTo(X(sx),Y(sz));c.lineJoin='round';c.lineCap='round';
   c.strokeStyle='#342039bd';c.lineWidth=Math.max(3,k*.13);c.stroke();
   c.strokeStyle=accent;c.lineWidth=Math.max(1.6,k*.07);c.setLineDash([k*.24,k*.2]);c.lineDashOffset=-t*k*.85;c.stroke();c.restore()
  }
  highlight(...end,'#ff9c45');dot(tx,ty,k*.37,tone);dot(tx,ty,k*.3,lit);
  c.font='900 '+Math.max(7,Math.round(k*.34))+'px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillStyle=tone;
  c.fillText(String(selected.drop+1),tx,ty,k*.58)
 }
 for(const [i,zone] of allZones().entries()){
  const ids=posts?zone.crew:zoneCrew(i);
  for(const id of ids){
   const p=posts?g.draft[id]:cookPost(id,i);if(!p)continue;
   const u=X(p.x+.5),m=Y(p.z+.5);
   if(u<-k||u>w+k||m<-k||m>h+k)continue;
   if(k<11){dot(u,m,3,id===g.id?lit:tone);continue}
   if(posts&&id!==g.id&&(!ghost||postKey(p)!==postKey(ghost)))shape(p.x,p.z,campAway(id)?'#b0a7af99':'#e2d5a699','#72503c',2);
   c.save();
   if(campAway(id)||ghost&&(id===g.id||postKey(ghost)===postKey(p)))c.globalAlpha=.34;
   postMini(c,u,m,k-4,chefFace(id),p.dir,t,cookJob(id));c.restore();
   if(posts&&id!==g.id&&(!ghost||postKey(ghost)!==postKey(p)))facingArrow(p,'#fff6dc')
  }
 }
 const hover=g.hover;
 if(hover&&inShop(b,...hover)){
  const outlet=canMove&&!dragging&&postOptions(part,selected.x,selected.z).some(q=>samePoint(part.route[q.drop],hover));
  const available=posts?outlet||!dragging&&occupied.has(tileKey(hover))||canMove&&!reserved(...hover)&&postOptions(part,...hover).length:!furnishCell(...hover,g.type,g.from);
  const stool=posts&&floorPlan.parts[plot.track].places.some(([u,v])=>u===hover[0]+.5&&v===hover[1]+.5);
  if(ghost){
   c.save();c.globalAlpha=.89;
   postMini(c,X(ghost.x+.5),Y(ghost.z+.5),k-4,chefFace(g.id),ghost.dir,t,cookJob(g.id));c.restore()
  }else if(stool&&!dragging)shape(...hover,'#68ffcf56','#68ffcf',2);
  else shape(...hover,available?'#fffcc856':'#d13c4b78',available?'#fff6c7':'#b43c37',2)
 }
 if(selected&&k>=10)facingArrow(selected,lit);
 if(!posts){
  const pos=g.pan?.drag&&g.pan.moving&&hover?{x:hover[0],z:hover[1],ok:!furnishCell(...hover,g.type,g.from)}:g.pick;
  if(pos&&inShop(b,pos.x,pos.z)){
   const u=X(pos.x),m=Y(pos.z);
   if(pos.ok){
    if(decorType17(g.type)){
     const reach=pos.reach||decorReach17(g.type,pos.x+.5,pos.z+.5).map(i=>({x:seats[i][0],z:seats[i][1]}));
     for(const s of reach){
      const col=s.pair?'#ffd326':'#4cffe4';
      if(k>=9)highlight(s.x-.5,s.z-.5,col);else dot(X(s.x),Y(s.z),3,col)
     }
    }
    shape(pos.x,pos.z,'#fcdf8c','#ffc72e',2);highlight(pos.x,pos.z);
    c.save();c.translate(u+k/2,m+k*.9);c.scale(k/45,k/45);propArt(c,0,0,g.type,t);c.restore()
   }else shape(pos.x,pos.z,'#c324405b','#fe4c49',3)
  }
 }
 const status=posts?(floorNo+1)+' 楼 · '+sectionName(plot.track):facilities[g.type][0];
 const marker=status+'-'+(k===g.min)+'-'+(k===g.max);
 if(refresh||g.marker!==marker){
  g.marker=marker;
  $('planMarks').innerHTML='<div class="gridMapBar"><b>'+status+'</b><div>'+btn('gridAll','全图')+btn('gridLocate','定位')+
   '<button class="action" data-go="gridFarther" aria-label="缩小" '+(k<=g.min?'disabled':'')+'>−</button>'+
   '<button class="action" data-go="gridCloser" aria-label="放大" '+(k>=g.max?'disabled':'')+'>＋</button></div></div>'
 }
}
