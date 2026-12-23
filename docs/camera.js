'use strict';
const shopAngle={replay19:false,on:true,started:true,wide:false,pan:false,x:8,z:5.4,yaw:Math.PI/4,tilt:.61,zoom:1};
const orbit={...shopAngle,scale:28,sx:0,sy:0};
const orbiting=()=>orbit.on&&!view3&&!inLesson();
let watchId=null;
const replayAngle19={...shopAngle,x:6.1,z:6.9,yaw:Math.PI*1.25,tilt:Math.PI/6,pan:true};
const startAngle19={...replayAngle19,x:7.36,z:5.83};
const replayLayout19=()=>G?.opening17===3||G?.opening17===4||G?.opening17===5;
const homeAngle19=()=>G?.opening17===5?startAngle19:replayLayout19()?replayAngle19:shopAngle;

// Keep the street greeting and the parcel lesson flat, with a fixed
// cutaway of the island for plating and learning the seat controls.
function lessonAngle(){return inLesson()&&G.lesson!==1&&G.lesson!==6}
function lessonCamera(){
 const door=G.lesson===0,w=world.width,h=world.height;
 const sx=w/Math.max(1,world.clientWidth),sy=h/Math.max(1,world.clientHeight);
 const vw=Math.max(w*.43,w-(extraLeft+extraRight)*sx);
 const vh=Math.max(h*.33,h-(extraTop+extraBottom)*sy);
 const diner=G.lesson>=4&&guests.find(g=>g.id===0&&g.count);
 if(replayLayout19()){
  const sx0=(extraLeft-extraRight)*sx*.5,sy0=(extraTop-extraBottom)*sy*.5;
  if(diner)return {...replayAngle19,x:diner.x-.45,z:diner.z,scale:Math.min(vw/6.2,vh/4.5),sx:sx0,sy:sy0};
  if(G.opening17===5)return {...startAngle19,...(door?{}:{x:10.2,z:5.1}),scale:Math.min(vw/(door?12.9:6.3),vh/(door?7.5:4.6)),sx:sx0,sy:sy0};
  return {...replayAngle19,...(door?{}:{x:8.25,z:4.9}),
   scale:Math.min(vw/(door?16.8:7.7),vh/(door?10.1:5.9)),sx:sx0,sy:sy0};
 }
 if(diner)return {...shopAngle,x:diner.x,z:diner.z,scale:Math.min(vw/6.8,vh/4.7),sx:(extraLeft-extraRight)*sx*.5,sy:(extraTop-extraBottom)*sy*.5};
 return {...shopAngle,x:8,z:door?4.55:5.3,scale:Math.min(vw/(door?11.6:10.7),vh/(door?9.6:7.9)),
  sx:(extraLeft-extraRight)*sx*.5,sy:(extraTop-extraBottom)*sy*.5}
}
function angledOverlay(camera){
 const k=camera.scale,sa=Math.sin(camera.yaw),ca=Math.cos(camera.yaw);
 const aim=(x,y,z,h)=>{
  const dx=x-camera.x,dz=z-camera.z;
  const u=world.width/2+camera.sx+(dx*ca+dz*sa)*k;
  const v=world.height/2+camera.sy+((dz*ca-dx*sa)*Math.sin(camera.tilt)-(y-shopGrid.origin)*Math.cos(camera.tilt))*k;
  lessonPointer(Math.round(u),Math.round(v-h))
 };
 if(inLesson()){
  if(G.lesson===0)aim(8,replayLayout19()?1.76:2.34,0,11);
  if(G.lesson===2){
   const target=hit.find(o=>o.uid===guests[0]?.uid);
   if(target)lessonPointer(Math.round(target.x),Math.round(target.y-k*.61-6))
  }
  const t=G.service.tickets[0];
  if(G.lesson===4&&t?.step==='travel'){
   const {x,z}=beltPos(t.a,allZones()[t.zone].route);
   aim(x,shopGrid.rail,z,.55*k)
  }
  return
 }
 // Guests' requests and reactions stay anchored to their heads in the
 // rotated view. Leave the plate and the chef opposite the guest visible.
 const scale=clamp(k/36,.84,1.42);
 const taken=[];
 for(const f of fx){
  if(f.floorNo!==floorNo)continue;
  const v=hit.find(p=>p.uid===f.uid);
  if(v)taken.push([v.x,v.y-v.r-17*(1.65-f.life)-4,Math.max(22,4*f.text.length),8])
 }
 // Reserve actual projected positions each frame, including nearby faces.
 for(const p of hit)if(p.uid<800000&&!p.prop)taken.push([p.x,p.y-.16*k,.2*k,.22*k]);
 for(const g of guests){
  if(g.queued||g.state!=='wait'&&g.act!=='happy'&&g.state!=='checkout'&&g.state!=='tillLine')continue;
  const v=hit.find(p=>p.uid===g.uid);
  if(!v)continue;
  const x=Math.round(v.x),y=Math.round(v.y-.62*k);
  const place=(w,h,top,u=7,b=-16)=>{
   const half=w*scale/2+2,high=(h+top)*scale/2+2;
   for(const [dx,dy] of [[u,b],[-u,b],[0,b-12],[u+9,b-6],[-u-9,b-6]]){
    const cx=x+dx*scale,cy=y+(dy-top*.5)*scale;
    if(cx<half||cx>world.width-half||cy<high||cy>world.height-high)continue;
    if(taken.some(([a,c,r,s])=>Math.abs(cx-a)<half+r&&Math.abs(cy-c)<high+s))continue;
    taken.push([cx,cy,half,high]);return [dx,dy]
   }
   return null
  };
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  bubble({...g,dir:'down'},0,24,place);ctx.restore()
 }
}

function handOff(g,dir){
 const job=g.job;
 if(!job||job.progress<handReach||job.progress>=handRelease)return null;
 const f=(job.progress-handReach)/(handRelease-handReach);
 const cart=job.slide,dx=cart?cart[0]:job.dx,dz=cart?cart[1]:job.dz;
 return {w:f*f*(3-2*f),a:craftGrip(dir),r:job.recipe,dx,dz}
}
function cameraHud(){
 $('cameras').hidden=inLesson()||!!placement||G.pending;
 $('orbitKeys').hidden=!orbiting();
 $('yaw').textContent=((Math.round(orbit.yaw*180/Math.PI)%360+360)%360)+'°';
 $('ringText').textContent=orbiting()?'俯视':'旋转';
 $('ringView').classList.toggle('lit',orbiting());
 $('shiftMap').classList.toggle('lit',orbit.pan);
 $('watchCook').classList.toggle('lit',watchId!=null);
 $('closeUp').hidden=watchId==null||inLesson()||G.pending;
}
function sizeCameras(w,h,bar){
 const sx=world.width/w,sy=world.height/h;
 const replay=replayLayout19()?G.opening17:false;
 if(replay!==orbit.replay19){
  Object.assign(orbit,homeAngle19(),{replay19:replay})
 }
 const vw=Math.max(w*.6,w-extraLeft-extraRight);
 const vh=Math.max(h*.42,h-extraTop-extraBottom);
 const root=$('hud').style;
 root.setProperty('--dock-h',Math.round(h-bar.top+12)+'px');
 root.setProperty('--top-h',Math.round(extraTop+4)+'px');
 orbit.sx=(extraLeft-extraRight)*sx*.5;
 const inset=watchId!=null&&w<h&&!inLesson()?Math.min(154,$('closeUp').getBoundingClientRect().height*.72):0;
 orbit.sy=(extraTop-extraBottom-18+inset)*sy*.5;
 orbit.base=Math.min(vw*sx/(w<h?8.4:10.9),vh*sy/(h<510?6.45:6.95));
 if(replay){
  orbit.base=Math.min(vw*sx/(w<h?15.4:16.8),vh*sy/9.7);
  if(!G.expanded19&&!inLesson()&&!view3){
   orbit.base=replay===5?Math.min(world.width/(w<h?12.3:14.1),world.height/8.03):
    Math.min(world.width/(w<h?16:16.9),world.height/10.3);
   orbit.sx=orbit.sy=0;
   root.setProperty('--top-h','max(50px, calc(44px + env(safe-area-inset-top)))')
  }
 }
 orbitSize();cameraHud()
}
function orbitSize(){
 const b=G.estate.lot,d=b.right-b.left;
 const ww=world.width,hh=world.height;
 const a=Math.abs(Math.cos(orbit.yaw)),b1=Math.abs(Math.sin(orbit.yaw));
 const wide=Math.min(ww*.9/(a*d+b1*b.bottom+2),hh*.70/(Math.sin(orbit.tilt)*(a*b.bottom+b1*d)+5));
 orbit.min=Math.min(.65,wide/orbit.base);
 if(orbit.wide)orbit.zoom=wide/orbit.base;
 orbit.zoom=clamp(orbit.zoom,orbit.min,3.75);
 orbit.scale=orbit.zoom*orbit.base;
 orbit.x=clamp(orbit.x,b.left-1,b.right+1);orbit.z=clamp(orbit.z,-3,b.bottom+.3)
}
// Pixel-space gestures and hit tests share the inverse of the same camera
// matrix used in walk.js. The world origin never moves when rotating.
function orbitVector(dx,dy){
 const c=Math.cos(orbit.yaw),s=Math.sin(orbit.yaw),z=dy/Math.sin(orbit.tilt);
 return {x:(c*dx-s*z)/orbit.scale,z:(s*dx+c*z)/orbit.scale}
}
function orbitPoint(p,h=0){
 const a=orbitVector(p.x-world.width*.5-orbit.sx,p.y-world.height*.5-orbit.sy+(h-shopGrid.origin)*Math.cos(orbit.tilt)*orbit.scale);
 return {x:a.x+orbit.x,z:a.z+orbit.z}
}
function orbitUpdate(){
 orbitSize();drawTime=-1;
 const angle=Math.round(orbit.yaw*180/Math.PI);
 $('yaw').textContent=((angle%360+360)%360)+'°';
 toolbarCopy()
}
function orbitCenter(wide=false){
 const l=G.estate.lot,home=homeAngle19();
 orbit.x=wide?(l.left+l.right)*.5:home.x;orbit.z=wide?l.bottom*.5:home.z;
 orbit.zoom=1;orbit.wide=wide;orbitUpdate()
}
function orbitZoom(amount,p,anchor=orbitPoint(p)){
 orbit.wide=false;orbit.zoom=amount;orbitSize();
 const q=orbitPoint(p);
 orbit.x+=anchor.x-q.x;orbit.z+=anchor.z-q.z;orbitUpdate()
}
function orbitPan(dx,dy){
 const d=orbitVector(dx,dy);orbit.x-=d.x;orbit.z-=d.z;
 orbit.wide=false;orbitUpdate()
}
function orbitMove(dx,dy,shift=false){
 if(shift||orbit.pan){
  orbitPan(dx*world.width/world.clientWidth,dy*world.height/world.clientHeight);return
 }
 orbit.yaw+=dx/Math.max(310,Math.min(900,world.clientWidth))*4;
 orbit.tilt=clamp(orbit.tilt+dy/Math.max(300,world.clientHeight)*1.64,.40,1.14);
 orbitUpdate()
}
function orbitTap(p){
 // Drawn sprites get priority. Empty space is projected to the ground,
 // and the counter is tested separately at its actual working height.
 const a=orbitPoint(p,shopGrid.bench);
 const owner=operatorList().find(id=>{
  const post=cookPost(id);
  return post&&post.x===Math.floor(a.x)&&post.z===Math.floor(a.z)
 });
 if(owner!=null)return openPosts(owner);
 const i=allZones().findIndex(q=>q.route.some(t=>t[0]===Math.floor(a.x)&&t[1]===Math.floor(a.z)));
 if(i>=0)return stationPage(i);
 const q=orbitPoint(p),x=Math.floor(q.x),z=Math.floor(q.z);
 const part=floorPlan.parts.findIndex(part=>postArea(part).inside.has(at(x,z)));
 if(part>=0){
  const who=zoneCrew(part)[0];if(who!=null)openPosts(who);else stationPage(part);return
 }
 if(z<0)return;
 const iPlot=plotIndex(x,z);
 if(iPlot>=0&&!containsPlot(G.estate.bounds.mask,iPlot))openPlanner('land',iPlot)
}
function operatorList(){return allZones().flatMap((_,i)=>zoneCrew(i))}
function cameraAction(op){
 if(modal||G.pending||placement||inLesson())return;
 if(['watch','hide','next','prev'].includes(op)){
  const ids=operatorList();
  if(op==='hide'||op==='watch'&&watchId!=null)watchId=null;
  else if(!ids.length)return toast('本层暂时没有值班师傅');
  else if(op==='watch')watchId=ids.find(i=>cookJob(i))??ids[0];
  else watchId=ids[(ids.indexOf(watchId)+(op==='next'?1:-1)+ids.length)%ids.length];
  cameraHud();fit();drawTime=-1;return
 }
 const active=orbiting();
 if(op==='orbit'&&active){orbit.on=false;Replay19.hud();fit();viewLabel();return}
 if(!active){
  if(view3){view3=false;$('walkHelp').hidden=true;clearTimeout(viewTimer)}
  resetKeys();orbit.on=true;orbit.pan=homeAngle19().pan;Replay19.hud();fit();viewLabel();
  if(!orbit.started){orbit.started=true;orbitCenter()}
  toast(touchScreen()?'左右拖动旋转 · 上下调俯角 · 双指缩放':'拖动旋转和调俯角 · 滚轮缩放 · 按住 Shift 平移')
 }
 if(op==='home'){const home=homeAngle19();orbit.yaw=home.yaw;orbit.tilt=home.tilt;orbit.pan=home.pan;orbitCenter()}
 if(op==='left'||op==='right')orbit.yaw+=(op==='left'?-1:1)*Math.PI/4;
 if(op==='pan'){orbit.pan=!orbit.pan;if(orbit.pan)toast('拖动移动店面 · 再点平移切回旋转')}
 orbitUpdate();cameraHud()
}
function orbitKeyboard(dt){
 const n=(p,q)=>Number(!!keys[p])-Number(!!keys[q]);
 const yaw=n('ArrowRight','ArrowLeft'),tilt=n('ArrowUp','ArrowDown');
 const u=n('KeyD','KeyA'),v=n('KeyS','KeyW');
 if(yaw||tilt){orbit.yaw+=yaw*dt*1.85;orbit.tilt=clamp(orbit.tilt+tilt*dt,.4,1.14);orbitUpdate()}
 if(u||v)orbitPan(-u*dt*orbit.scale*6,-v*dt*orbit.scale*6)
}
function detailView(scene){
 if(inLesson()){
  const t=G.service.tickets[0];
  if(G.lesson!==4||G.waitForMe||!t)return;
  const chef=scene.people.find(p=>p.cookId===t.cook);
  const live=$('demoCam');
  if(chef&&live?.getContext){
   detailDraw(live,chef,chef.job,scene.t,scene);
   const j=chef.job,caption=t.step==='travel'?'跟着小红旗找小铃':!j||j.ticket!==t.id?'准备接单':j.hold?'等候出餐口':craftStage(j.progress,j.recipe);
   const e=$('demoPhase');if(e&&e.textContent!==caption)e.textContent=caption
  }
  return
 }
 if(watchId==null||G.pending)return;
 let who=scene.people.find(p=>p.cookId===watchId);
 if(!who){
  who=scene.people.find(p=>p.cookId!=null);
  watchId=who?.cookId??null;cameraHud();if(!who)return
 }
 const job=who.job;
 const set=(key,value)=>{const e=$(key);if(e.textContent!==value)e.textContent=value};
 set('cookTitle',sectionName(who.zone)+' · '+chefs[watchId].name+'   Lv.'+chefLevel(watchId));
 set('mealName',job?((job.order?'单点':'回转')+' · '+job.recipe.name):'料理台');
 set('workPhase',job?(job.hold?(job.kind==='walk'?'等服务员':'等候空位'):craftStage(job.progress,job.recipe)):'整理台面');
 $('workPC').style.width=(job?job.progress*100:0)+'%';
 detailDraw($('counterCam'),who,job,scene.t,scene)
}
