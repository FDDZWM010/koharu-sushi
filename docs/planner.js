'use strict';
// Planning freezes the live shop. Land deeds and building work commit independently.
// All edits to a belt stay on a separate drawing until the player confirms them.
const board=$('planBoard'),planSide=$('planSide');
const planIcon=(k,s=28)=>icon('plan,'+k,s);
const copyRail=r=>r.map(p=>p.slice()),sameRail=(a,b)=>a.length===b.length&&a.every((p,i)=>samePoint(p,b[i]));
let plot=null;
function openPlanner(mode='land',zone=firstExtension(),options={}){
 if(G.pending)return;
 if(replayLayout19()&&!inLesson()){
  if(mode==='posts')return Build20.start('kitchen',-1,options.id);
  if(mode==='decor')return Build20.start(options.type,options.from??-1);
  if(mode==='land'||mode==='belt')return Build20.start(mode)
 }
 returnToCourse=false;resetKeys();modal='planning';$('shade').hidden=true;$('hud').hidden=true;
 $('planner').hidden=false;
 plot={mode,zone,near:false,detail:false,moveMap:false,mapX:0,mapY:0,track:0,paths:allZones().map(z=>copyRail(z.route)),get rail(){return this.paths[this.track]},set rail(r){this.paths[this.track]=r},tool:'hand',undo:[],redo:[],drag:null,hover:null,view:null,last:0,dirty:true};
 if(gridMode())gridInit(options);
 resetPlan();
}
function exitPlan(){
 plot=null;modal='';$('planner').hidden=true;$('hud').hidden=false;resetKeys();hud();save();fit();drawTime=-1
}
function resetPlan(){
 const land=plot.mode==='land',work=gridMode(),decor=plot.mode==='decor';
 $('planner').classList.toggle('workGrid',work);
 $('planner').classList.toggle('furnishGrid',decor);
 $('planner').classList.toggle('landGrid',land);
 $('planHead').innerHTML='<div id="planTitle">'+planIcon('map',42)+'店铺规划</div><div class="planToggle">'+
  (decor?'<strong class="decorTitle">设施摆放</strong>':
   btn('tab:land',planIcon('land')+'地皮<span>与扩建</span>',land?'mint':'')+btn('tab:belt',planIcon('belt')+'回转带<span>设计</span>',plot.mode==='belt'?'mint':'')+btn('tab:posts',portrait(24,24)+'厨师站位',plot.mode==='posts'?'mint':''))+
  '</div>'+(land?'<span class="deedCount">'+plotCount(G.estate.lot.mask)+' / 16</span>':'')+'<div><span class="planCoins">'+icon('coin',29)+shortMoney(G.cash)+'</span><button class="action primary planExit" data-go="exit" title="返回店铺" aria-label="返回店铺">×</button></div>';
 paintIcons($('planHead'));board.setAttribute('aria-label',work?(decor?'设施摆放方格图':'厨师工位图，点紧贴回转带的绿色格移动，点相邻带面选择方向'):land?'十六块地契，点选任意一块查看扩建条件':'拖动整条传送带，选直边逐格拉伸，或自由绘制回路');
 planSide.scrollTop=0;plot.hover=null;plot.drag=null;plot.panning=null;plot.moveMap=false;plot.last=0;plot.dirty=true;
 syncPlan();drawPlan(performance.now(),true)
}
function zoning(i=plot?.zone??firstExtension()){return gridQuote(i)}
function registerDeed(z){return commitParcel(z,true,false)}
function extendRoom(z){return commitParcel(z,false,true)}
function takeParcel(op){
 if(plot.mode!=='land')return;
 const z=zoning();
 if(op==='buyLand'){
  if(registerDeed(z))commitPlan('已购入 '+z.p.label+' · 空地不加日租')
 }else if(op==='buildSide'?extendRoom(z):buyAndBuild(z)){
  commitPlan(z.p.label+' 扩建完成 · 本层新增 '+z.area+' 格，已与原店打通')
 }
}
function commitPlan(note){
 pan=panY=0;magnify=1;fit();hud();save();sound('up');resetPlan();toast(note)
}
function planStats(items){
 return '<div class="planStats">'+items.map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>'
}
const shortCash=n=>G.cash<n?'<div class="sub red">还差 '+money(n-G.cash)+'</div>':'';
function landPanel(){return deedPanel(zoning())}
function railQuote(r=plot.paths){
 const e=G.estate,extra=Math.max(0,r.reduce((n,p)=>n+p.length,0)-e.railOwned);
 return {extra,cost:furnishCost(extra*(replayLayout19()?10000:280)),same:r.length===e.zones.length&&r.every((p,i)=>sameRail(p,e.zones[i].route))}
}
function beltPanel(){
 const {rail:r,preview:f,tool}=plot,n=r.length,pencil=tool==='pencil',stretch=tool==='stretch',q=railQuote(),e=G.estate;
 let a='<div class="planHeading">'+planIcon('belt',36)+'回转带设计<small>已购 '+e.railOwned+' 格</small></div>';
 a+=splitControls();
 a+=planStats([[sectionName(plot.track)+'轨道',n+' 格'],['区内座位',f.error?'—':f.parts[plot.track].places.length+' 席'],['每圈耗时',f.error?'—':(n/previewSpeed(f)).toFixed(1)+' 秒']]);
 a+='<div class="tools modeRow">'+btn('tool:hand',planIcon('hand',22)+'整体移动',tool==='hand'?'mint':'')+btn('tool:stretch',planIcon('belt',22)+'边线拉伸',stretch?'mint':'',!!f.error&&!stretch)+btn('tool:pencil',planIcon('pencil',22)+'自由绘制',pencil?'mint':'')+'</div>';
 if(stretch){
  a+=stepPanel()
 }else if(!pencil){
  a+='<div class="moveRow">'+['←','↑','↓','→'].map((v,i)=>btn('nudge:'+i,v,'',!shiftRail(r,...nudges[i]))).join('')+'</div>'
 }else{
  a+='<div class="tools">'+btn('erase','清空草稿','',!n)+btn('join','自动闭合','mint',n<3||!f.error)+'</div>'
 }
 if(!stretch)a+='<div class="sub">'+(pencil?(n&&f.error?'点下一个拐角或按住拖画。点绿点收尾，留出至少两个厨师工位。':'在木地板上点第一格开始新路线。再点拐角连线，回到绿点闭合。'):'拖动画面中的整条回转带，或用方向键微调。预览中的椅子会自动避让通道。')+'</div>';
 a+='<div class="tools slim">'+[['undo','撤销',!plot.undo.length],['redo','重做',!plot.redo.length],['turn','镜像',n<2],['reverse','反转',n<2]].map(([op,label,disabled])=>btn(op,planIcon(op,22)+label,'',disabled)).join('')+'</div>';
 if(plot.paths.length===1)a+='<div class="planNumbers"><b>布局模板</b><small>按店面大小铺设</small></div><div class="templates">'+['O','L','U','E'].map((v,i)=>btn('preset:'+v,'<canvas data-shape="'+v+'"></canvas>'+['O 环形','L 转角','U 双列','E 多列'][i],sameRail(r,presetPath(e.bounds,v))?'mint':'')).join('')+'</div>';
 const stock=seatAllowance(e.bounds,G.seatCount);
 a+='<div class="beltMessage '+(f.error?'red':'green')+'">'+(f.error?(n?f.error:'从空白格开始，先画出一条边。'):'全店 '+f.route.length+' 格 / '+f.places.length+' 席 · '+sectionName(plot.track)+' '+(plannedStaff(f)[plot.track].map(j=>chefs[j].name+(campAway(j)?'（外出）':'')).join('、')||'待派遣厨师')+(stock>f.places.length?'，有 '+(stock-f.places.length)+' 把椅子暂时闲置。':'，全部座位可达。'))+'</div>';
 a+='<div class="sub">'+(q.extra?'新增 '+q.extra+' 格 × '+money(280)+(partner(1)?'，含设计师 85 折':''):'已购轨道可反复使用，缩短后保留余量。')+'</div>';
 if(!f.error)a+=shortCash(q.cost);
 a+='<div class="planActionLine">'+btn('original','还原','',q.same)+btn('apply','应用'+(q.cost?'　'+money(q.cost):' · 免费'),'primary apply',!!f.error||q.same||q.cost>G.cash)+'</div>';
 return a
}
function paintTemplates(){
 for(const c of planSide.querySelectorAll('[data-shape]')){
  const type=c.dataset.shape;
  c.width=58;c.height=36;
  const points=presetPath(homeBounds,type),p=c.getContext('2d');
  p.lineJoin='round';p.beginPath();
  for(let [x,z] of points)p.lineTo((x-3)*5+6,(z-3)*5+5);
  p.closePath();p.strokeStyle='#3b2330';p.lineWidth=6;p.stroke();p.strokeStyle='#ee9849';p.lineWidth=3;p.stroke();
  p.fillStyle='#fff7c9';p.fillRect(4,3,5,4)
 }
}
function syncPlan(){
 const y=planSide.scrollTop;
 const land=plot.mode==='land';
 if(gridMode()){
  plot.preview=floorPlan;planSide.innerHTML=plot.mode==='posts'?chefDeck():decorDeck();
  paintIcons(planSide);planSide.scrollTop=y;board.style.cursor='pointer';plot.dirty=true;
  const pick=planSide.querySelector('.cookChip.chosen');
  if(pick?.parentElement){
   const parent=pick.parentElement;
   parent.scrollLeft=pick.offsetLeft-parent.offsetLeft-(parent.clientWidth-pick.offsetWidth)/2
  }
  return
 }
 if(!land)plot.preview=planZones();
 planSide.innerHTML=land?landPanel():beltPanel();
 paintIcons(planSide);if(!land)paintTemplates();
 planSide.scrollTop=y;
 board.style.cursor=land?'pointer':plot.tool==='pencil'?'crosshair':plot.tool==='stretch'?'default':'grab';plot.dirty=true;
}
// Each click or pointer stroke is one undoable action, including a drag of the entire loop.
const nudges=[[-1,0],[0,-1],[0,1],[1,0]];
function shiftRail(r,dx,dz){
 if(!r.length)return null;
 const q=r.map(([x,z])=>[x+dx,z+dz]);
 return q.every(v=>beltOk(G.estate.bounds,...v))?q:null
}
function rememberRail(old){
 if(sameRail(old,plot.rail))return;
 const before=drawingState();before.paths[plot.track]=old;keepDrawing(before)
}
function editRail(r,tool){
 if(!r)return toast('已到墙边或入口，请换个方向');
 const old=plot.rail;plot.rail=r;if(tool)plot.tool=tool;rememberRail(old);syncPlan()
}
function undoRail(op){
 const src=plot[op],dst=plot[op==='undo'?'redo':'undo'];
 if(!src.length)return;
 const stretching=plot.tool==='stretch',track=plot.track;
 dst.push(drawingState());applyDrawing(src.pop());
 if(stretching&&track===plot.track&&findRun(plot.rail,null,plot.edge||0))plot.tool='stretch';
 syncPlan()
}
// Prefer a single right angle. If both ways cross the draft, route around it.
function closeRail(r){
 if(r.length<3)return null;
 const b=G.estate.bounds,a=r.at(-1),dest=r[0],used=new Set(r.map(tileKey));
 const free=p=>beltOk(b,...p)&&!used.has(tileKey(p));
 const test=path=>{
  if(!path.every(free))return null;
  const route=r.concat(path);
  return planZones(route).error?null:route
 };
 for(const v of [false,true]){
  const q=test(lineCells(a,dest,v).slice(0,-1));
  if(q)return q
 }
 // Try each possible exit from the orange end, to avoid closing a thin slit.
 for(const [dx,dz] of cardinal){
  const start=[a[0]+dx,a[1]+dz];
  if(!free(start))continue;
  const queue=[start],from=new Map([[tileKey(start),-1]]);
  for(let j=0;j<queue.length;j++){
   const p=queue[j];
   if(nearby(p,dest)){
    let path=[],u=tileKey(p);while(u!==-1){path.push(cell(u));u=from.get(u)}
    const q=test(path.reverse());if(q)return q
   }
   for(const [dx,dz] of cardinal){
    const p2=[p[0]+dx,p[1]+dz],k=tileKey(p2);
    if(free(p2)&&!from.has(k)){queue.push(p2);from.set(k,tileKey(p))}
   }
  }
 }
 return null
}
function finishRail(){
 const next=closeRail(plot.rail);
 if(next)editRail(next,'hand');else toast('无法闭合，请再画一个转角，给厨房和座位留出空间')
}
function planAction(code){
 if(!plot||plot.drag)return;
 const [op,id]=code.split(':'),r=plot.rail;
 if(gridMode())return gridActions(op,id);
 switch(op){
  case 'exit':exitPlan();break;
  case 'tab':
   if(id==='posts'){
    if(!railQuote().same)return toast('先应用或还原回转带，再安排工位');
    plot.mode=id;gridInit({id:zoneCrew(plot.track)[0]})
   }else plot.mode=id;
   resetPlan();break;
  case 'zone':if(parcels[+id]){plot.zone=+id;planSide.scrollTop=0;syncPlan();drawPlan(performance.now(),true)}break;
  case 'deedFloor':if(floorNo&&railQuote().same&&towerGo(floorNo-1))openPlanner('land',plot.zone);break;
  case 'buyLand':case 'buildSide':case 'expandPlot':takeParcel(op);break;
  case 'zoomPlan':
   plot.detail=!plot.detail;plot.moveMap=false;plot.mapX=plot.mapY=0;
   plot.hover=null;plot.dirty=true;break;
  case 'movePlan':
   plot.moveMap=!plot.moveMap;plot.hover=null;plot.dirty=true;break;
  case 'tool':plot.moveMap=false;plot.tool=id;plot.hover=null;plot.edge=0;syncPlan();break;
  case 'nextEdge':if(plot.tool==='stretch'&&plot.run){plot.edge=plot.run.j;plot.hover=null;syncPlan()}break;
  case 'railStep':moveEdge(+id);break;
  case 'preset':editRail(presetPath(G.estate.bounds,id),'hand');break;
  case 'nudge':editRail(shiftRail(r,...nudges[+id]));break;
  case 'undo':case 'redo':undoRail(op);break;
  case 'erase':editRail([],'pencil');break;
  case 'original':multiPlan('restore');break;
  case 'divide':divideIsland(+id);break;
  case 'split':case 'switch':case 'remove':case 'append':multiPlan(op,+id);break;
  case 'reverse':editRail(r.slice().reverse());break;
  case 'turn':{
   const a=r.map(p=>p[0]),c=Math.min(...a)+Math.max(...a);
   const rev=r.map(([x,z])=>[c-x,z]);
   if(rev.every(p=>beltOk(G.estate.bounds,...p)))editRail(rev);
   else toast('镜像后会挡住入口，请先向下移一格');
   break
  }
  case 'join':finishRail();break;
  case 'apply':applySections();break;
 }
}
function planKey(e){
 if(gridMode())return gridKeys(e);
 if(e.key==='Escape'){exitPlan();return}
 if(plot.mode==='land'){
  const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[e.code];
  if(d&&parcels[plot.zone].neighbors.includes(plot.zone+d)){
   e.preventDefault();planAction('zone:'+(plot.zone+d));
   $('planMarks').children[plot.zone]?.focus({preventScroll:true})
  }
  return
 }
 if((e.ctrlKey||e.metaKey)&&['KeyZ','KeyY'].includes(e.code)){
  e.preventDefault();planAction(e.shiftKey||e.code==='KeyY'?'redo':'undo')
 }
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const i=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.code);
 if(i>=0&&plot.tool==='hand'){e.preventDefault();planAction('nudge:'+i)}
 if(i>=0&&plot.tool==='stretch'&&plot.run&&!plot.moveMap){
  const delta=nudges[i][plot.run.axis];if(delta){e.preventDefault();planAction('railStep:'+delta)}
 }
}
function boardPoint(e){
 const v=plot.view,d=board.getBoundingClientRect();
 return [Math.floor(((e.clientX-d.left)*board.width/d.width-v.x)/v.k),Math.floor(((e.clientY-d.top)*board.height/d.height-v.y)/(v.kz||v.k))]
}
function chooseZone([x,z]){
 const i=plotIndex(x,z);if(i>=0)planAction('zone:'+i)
}
function advanceDrawing(p,first){
 let r=plot.rail;
 const b=G.estate.bounds;
 if(!beltOk(b,...p)){if(first)toast('请给墙边和店门留出通道');return}
 if(first&&(!r.length||!plot.preview.error)){
  if(r.length&&samePoint(p,r[0])){plot.tool='hand';plot.drag.done=true;return}
  plot.rail=[p];return
 }
 if(!r.length||samePoint(p,r.at(-1)))return;
 if(r.length>2&&samePoint(p,r[0])){
  let next=closeRail(r);
  if(next){plot.rail=next;plot.tool='hand';plot.drag.done=true}
  else if(first)toast('暂时无法闭合，请多留一点空间');
  return
 }
 if(r.length>1&&samePoint(p,r.at(-2))){plot.rail=r.slice(0,-1);return}
 const used=new Set(r.map(tileKey));
 for(let dir of [false,true]){
  const steps=lineCells(r.at(-1),p,dir);
  if(steps.every(v=>beltOk(b,...v)&&!used.has(tileKey(v)))){
   plot.rail=r.concat(steps);return
  }
 }
 if(first)toast('此处会与原线相交，可以撤销上一笔')
}
// A straight run is the interval between two consecutive bends. Dragging edits
// those two vertices together, keeping both neighbouring runs perpendicular.
function findRun(r,p,selected){
 if((!p&&selected==null)||r.length<8||!nearby(r[0],r.at(-1)))return null;
 const bends=r.filter((v,i)=>{
  const a=r[(i+r.length-1)%r.length],b=r[(i+1)%r.length];return a[0]!==b[0]&&a[1]!==b[1]
 });
 let best=null,dist=.82;
 for(let i=0;i<bends.length;i++){
  const j=(i+1)%bends.length,a=bends[i],b=bends[j],axis=a[0]===b[0]?0:1,t=1-axis;
  if(selected!=null){if(i===selected%bends.length)return {bends,i,j,axis,a,b};continue}
  const off=Math.abs(p[axis]-a[axis]);
  if(off>0||p[t]<Math.min(a[t],b[t])||p[t]>Math.max(a[t],b[t]))continue;
  const score=(p[t]===a[t]||p[t]===b[t])?.5:0;
  if(score<dist){best={bends,i,j,axis,a,b};dist=score}
 }
 return best
}
function stretchRun(run,amount){
 const {bends,i,j,axis}=run,corners=copyRail(bends),n=bends.length;
 const old=corners[i][axis],to=old+amount;
 // Do not flip adjacent runs or fold the loop back over itself.
 for(let k of [(i+n-1)%n,(j+1)%n])if((corners[k][axis]-old)*(corners[k][axis]-to)<=0)return null;
 corners[i][axis]=corners[j][axis]=to;
 const path=closedPath(corners);
 return path.every(p=>beltOk(G.estate.bounds,...p))&&new Set(path.map(tileKey)).size===path.length?path:null
}
// Keep the chosen edge after lifting a finger. Each quote is for the entire
// blueprint and reuses purchased track across all sections, just like Apply.
function edgeChange(run,delta){
 const label=(run.axis?(delta<0?'↑ 上':'↓ 下'):(delta<0?'← 左':'→ 右'))+'移一格';
 const path=stretchRun(run,delta);
 if(!path)return {label,error:'墙边、店门或轨道挡住了这一格'};
 const f=planZones(path);
 if(f.error)return {label,error:f.error};
 const cost=railQuote(plot.paths.map((p,i)=>i===plot.track?path:p)).cost;
 const lapTime=path.length/previewSpeed(f);
 const seats=f.parts[plot.track].places.length;
 return {label,path,cost,lapTime,seats}
}
function stepPanel(){
 const run=plot.run=findRun(plot.rail,null,plot.edge||0);
 if(!run)return '<div class="beltMessage red">请先闭合回路，再选一条直边。</div>';
 plot.edge=run.i;
 let buttons='';
 for(const delta of [-1,1]){
  const s=edgeChange(run,delta);
  const text=s.error||s.path.length+' 格 · '+s.seats+' 席 · '+s.lapTime.toFixed(1)+' 秒';
  const fee=s.error?'':'<b'+(G.cash<s.cost?' class="red"':'')+'>'+(s.cost?money(s.cost):'免费')+'</b>';
  buttons+=btn('railStep:'+delta,'<span>'+s.label+fee+'</span><small>'+text+'</small>','edgeBid',!!s.error)
 }
 const a='<div class="edgePanel"><div>点直边换选，按住可拖动。下方预估移后效果及整张图纸费用。</div>';
 return a+'<div class="edgeBids">'+buttons+'</div></div>'
}
function moveEdge(delta){
 if(plot.mode!=='belt'||plot.tool!=='stretch'||!plot.run||Math.abs(delta)!==1)return;
 const next=edgeChange(plot.run,delta);
 if(next.error)return toast(next.error);
 plot.hover=null;plot.moveMap=false;
 editRail(next.path)
}
function edgeStrip(){
 const run=plot.run;
 if(!run||plot.drag)return '拖动高亮边线 · 松手预览';
 const arrows=run.axis?['↑','↓']:['←','→'];
 return btn('nextEdge','换边 '+(run.i+1)+'/'+run.bends.length,'edgePick')+
  arrows.map((a,i)=>btn('railStep:'+(2*i-1),a+' 一格','edgePick mint')).join('')+
  btn('undo','撤销','edgePick',!plot.undo.length)
}
function markRun(c,v){
 const d=plot.drag;
 const run=d?.run||plot.run;if(!run)return;
 const {a,b,axis}=run,offset=d?.offset||0;
 const x=v.x+(Math.min(a[0],b[0])+(axis===0?offset:0))*v.k,y=v.y+(Math.min(a[1],b[1])+(axis===1?offset:0))*v.k;
 const w=v.k*(Math.abs(a[0]-b[0])+1),h=v.k*(Math.abs(a[1]-b[1])+1);
 c.save();c.lineWidth=5;c.strokeStyle='#432331';c.strokeRect(x+1,y+1,w-2,h-2);
 c.lineWidth=3;c.fillStyle='#ffe87055';c.strokeStyle='#fff69f';c.fillRect(x,y,w,h);c.strokeRect(x+1,y+1,w-2,h-2);c.restore()
}
function changeDrag(p,first=false){
 const d=plot.drag;
 if(d.done||!first&&d.last&&samePoint(p,d.last))return;
 d.last=p;const prev=plot.rail;
 if(d.run){
  const amount=p[d.run.axis]-d.start[d.run.axis];
  const q=amount===0?d.old:stretchRun(d.run,amount);
  if(q){plot.rail=q;d.offset=amount}
 }else if(plot.tool==='hand'){
  const q=shiftRail(d.old,p[0]-d.start[0],p[1]-d.start[1]);
  if(q)plot.rail=q
 }else advanceDrawing(p,first);
 if(prev!==plot.rail){
  plot.preview=planZones();plot.dirty=true;
  const stats=planSide.querySelectorAll('.planStats strong'),n=plot.rail.length,f=plot.preview;
  if(stats.length===3){
   stats[0].textContent=n+' 格';stats[1].textContent=f.error?'—':f.parts[plot.track].places.length+' 席';
   stats[2].textContent=f.error?'—':(n/previewSpeed(f)).toFixed(1)+' 秒'
  }
 }
}
board.addEventListener('pointerdown',e=>{
 if(!plot||plot.drag||plot.panning||e.button>0)return;
 if(gridMode())return workDown(e);
 if(plot.mode==='belt'&&plot.detail&&plot.moveMap){
  board.setPointerCapture(e.pointerId);
  plot.panning={id:e.pointerId,x:e.clientX-plot.mapX,y:e.clientY-plot.mapY};
  return
 }
 const p=boardPoint(e);
 if(plot.mode==='land'){chooseZone(p);return}
 if(!inShop(G.estate.bounds,...p))return;
 if(plot.tool!=='pencil'){
  const which=plot.paths.findIndex(a=>a.some(q=>samePoint(q,p)));
  if(which!==-1&&which!==plot.track){switchTrack(which);return}
 }
 const run=plot.tool==='stretch'?findRun(plot.rail,p):null;
 if(plot.tool==='stretch'&&!run)return toast('点一条直边，或点下方的「换边」');
 board.setPointerCapture(e.pointerId);plot.drag={id:e.pointerId,start:p,old:plot.rail,run};plot.hover=p;
 if(plot.tool==='hand')board.style.cursor='grabbing';else changeDrag(p,true)
});
board.addEventListener('pointermove',e=>{
 if(gridMode())return workMove(e);
 if(!plot||plot.mode!=='belt')return;
 if(plot.detail&&plot.moveMap){
  const d=plot.panning;
  if(d?.id===e.pointerId){plot.mapX=e.clientX-d.x;plot.mapY=e.clientY-d.y;plot.dirty=true}
  return
 }
 const p=boardPoint(e);plot.hover=p;
 if(plot.tool==='stretch'){
  const run=plot.drag?.run||findRun(plot.rail,p);board.style.cursor=!run?'default':run.axis===0?'ew-resize':'ns-resize'
 }
 if(plot.drag?.id===e.pointerId)changeDrag(p)
});
function endStroke(e){
 if(gridMode())return workUp(e);
 if(plot?.panning?.id===e.pointerId){plot.panning=null;return}
 if(!plot||!plot.drag||plot.drag.id!==e.pointerId)return;
 const old=plot.drag.old;
 if(e.type==='pointercancel')plot.rail=old;
 else{
  if(plot.drag.run)plot.edge=plot.drag.run.i;
  rememberRail(old)
 }
 plot.drag=null;plot.hover=null;syncPlan();
}
for(let k of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(k,endStroke);
board.addEventListener('pointerleave',()=>{if(plot)plot.hover=null;if(gridMode()&&!plot.work.pan)plot.work.hover=null});
board.addEventListener('wheel',e=>{if(gridMode()){e.preventDefault();gridZoom(e.deltaY<0?1:-1,e)}},{passive:false});
function drawPlan(now,force=false){
 if(!plot)return;
 const w=board.clientWidth,h=board.clientHeight;
 if(!w||!h)return;
 const resize=board.width!==w||board.height!==h;
 const land=plot.mode==='land';
 if(!force&&!resize&&!plot.dirty&&(land||now-plot.last<32))return;
 if(resize){board.width=w;board.height=h}
 const c=board.getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,w,h);
 if(gridMode()){
  drawWorkGrid(c,w,h,now,force||resize)
 }else if(land){
  plot.view=deedView(c,w,h)
 }else{
  const b=G.estate.bounds,wide=b.right-b.left;
  const detail=plot.detail;
  const k=detail?50:Math.max(3,Math.floor(Math.min(w/(wide+1.45),Math.max(h*.5,h-(h>440?119:76))/(b.bottom+1.2))));
  plot.view={w,h,k,x:Math.round((w-k*(b.left+b.right))/2),y:Math.round((h-k*b.bottom)/2)};
  if(detail){
   const mx=Math.max(0,(k*wide-w)/2+18),my=Math.max(0,(k*b.bottom-h)/2+46);
   plot.mapX=clamp(plot.mapX,-mx,mx);plot.mapY=clamp(plot.mapY,-my,my);
   plot.view.x+=Math.round(plot.mapX);plot.view.y+=Math.round(plot.mapY)
  }
  if((plot.dirty&&!plot.panning)||resize||force){
   const lens=(detail||handset()||k<22)?'<div class="planLens">'+(detail?btn('movePlan',plot.moveMap?'继续编辑':'移图',plot.moveMap?'mint':''):'')+btn('zoomPlan',detail?'全图':'放大')+'</div>':'';
   $('planMarks').innerHTML=lens+'<div class="planStamp '+(detail?'zoomStamp':'')+'">施工图 <strong>'+areaOf(b)+' 格</strong></div><div class="planFinish">'+
   (detail&&plot.moveMap?'拖动查看图纸 · 点继续编辑后改回转带':plot.tool==='pencil'?(plot.rail.length&&plot.preview.error?'橙色为末端 · 点击绿色起点闭合':'点击空格起笔 · 再点转角连线'):plot.tool==='stretch'?edgeStrip():'拖动整圈或点方向键微调 · 应用后生效')+'</div>'
  }
  paintBlueprint(c,plot.view,plot.rail,plot.preview,plot.tool==='stretch'?null:plot.hover,now/1000,plot.tool==='pencil');
  renderSections(c,plot.view,plot.rail,plot.preview,now/1000);
  if(plot.tool==='stretch')markRun(c,plot.view)
 }
 plot.dirty=false;plot.last=now
}
