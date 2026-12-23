'use strict';
// The owner and the overhead simulation share one room, clock and seating graph.
const Patrol23=(()=>{
 const {sin,cos,atan2,hypot,abs,PI}=Math;
 const wrap=a=>atan2(sin(a),cos(a)),aim=(x,z)=>atan2(x-cam.x,cam.z-z);
 const put=(id,value)=>{const el=$(id);if(el.textContent!==String(value))el.textContent=value};
 const tileFor=(x,z)=>at(Math.floor(x),Math.floor(z));
 let head=null,plan=null,session=null,focus=null,trip=null,walking=0,bob=0,last=-1,mini=false,tea=null,lock=null;
 const timer=()=>performance.now()/1000;
 const guestOf=u=>guests.find(g=>g.uid===u&&!g.queued);
 const aimPoint=o=>o.type==='chef'?.97:o.type==='cash'?.78:.70;
 const distance=o=>hypot(o.x-cam.x,o.z-cam.z);
 const range=o=>o.type==='chef'?3.7:o.type==='guest'?2.18:2.85;
 const role=o=>({chef:'寿司师傅',cash:'收银员',server:'服务员',guest:'客人'})[o.type];
 const teamAction=o=>'team23:'+o.type+':'+o.id;
 function targetList(s){
  const list=[];
  for(const p of s.people){
   let type,id;
   if(p.cookId!=null){type='chef';id=p.cookId}
   else if(p.uid>=900000&&p.uid<900002){type='server';id=p.uid-900000}
   else if(p.uid>0&&p.uid<500000){
    const g=guestOf(p.uid);if(!g||!['eat','wait'].includes(g.state))continue;
    type='guest';id=p.uid
   }else continue;
   list.push({type,id,x:p.x,z:p.z,dir:p.dir,key:type+':'+id})
  }
  for(const p of s.props)if(p.type==='till')list.push({type:'cash',id:p.slot,key:'cash:'+p.slot,x:p.x,z:p.z,dir:Register18.front(p.slot)?.angle??0});
  return list
 }
 function about(o){
  if(o.type==='guest'){
   const g=guestOf(o.id);if(!g)return null;
   return {name:dinerName(g.id),face:dinerFace(g.id),mood:g.tea?'已奉茶':g.liked?'满意':g.state==='eat'?'用餐中':'等餐中',
    line:g.liked?'今天这盘很合我的口味。':ticketOf(g)?wishStage22(ticketOf(g))+' · '+G.recipes[ticketOf(g).recipe].name:'想吃'+wishName(g.id)}
  }
  return Team23.peek(o.type,o.id)
 }
 function blocked(x,z,o,s){
  const dx=o.x-x,dz=o.z-z,L=hypot(dx,dz);
  for(let n=.16;n<L-.36;n+=.21){
   const u=x+dx*n/L,v=z+dz*n/L;
   if(!inShop(s.bounds,Math.floor(u),Math.floor(v))||s.props.some(p=>abs(p.x-u)<.49&&abs(p.z-v)<.49&&p.type!=='stool'&&p.type!=='hedge'&&!(o.type==='cash'&&o.id===p.slot)))return true
  }
  return false
 }
 function reachable(o,s){return distance(o)<=range(o)&&!blocked(cam.x,cam.z,o,s)}
 function enter(){
  const s=scene(simTime);
  if(session!==G||plan!==floorPlan||head!==cam||!walkSafe(cam,s)){
   const doors=[...floorPlan.from.keys()].map(cell);
   doors.sort((a,b)=>(a[0]-7)**2+(a[1]-3)**2-((b[0]-7)**2+(b[1]-3)**2));
   const a=doors.find(([x,z])=>walkSafe({x:x+.5,z:z+.5},s))||[8,0];
   cam.x=a[0]+.5;cam.z=a[1]+.5;
   const cook=targetList(s).find(v=>v.type==='chef');
   cam.yaw=cook?aim(cook.x,cook.z):PI;
   cam.pitch=-.014
  }
  head=cam;session=G;plan=floorPlan;watchId=null;last=-1;focus=trip=tea=lock=null;
  walking=bob=0;cam.bob23=0;showFocus(null);sync();
 }
 function sync(){
  const show=view3&&!inLesson()&&!placement&&!G.pending&&!Build20.active();
  document.body.classList.toggle('patrol23',!!show);
  $('owner23').hidden=!show||!!modal;
  $('pad').hidden=!show||!!modal;
  if(!show){trip=tea=focus=lock=null;return}
  put('shop23',(floorNo+1)+'F · '+$('clock').textContent+'  '+mult+'×');
  put('pause23',paused?'继续':'暂停');
  put('who23',G.office.on?'副店长托管':'亲自经营');
  $('who23').classList.toggle('delegated',G.office.on);
  put('steps23',touchScreen()?'左侧摇杆移动 · 拖动环顾':'WASD 移动 · 拖动环顾 · E 互动')
 }
 function showFocus(o){
  const data=o&&about(o);
  if(!data)o=null;
  focus=o;
  const g=o?.type==='guest'&&guestOf(o.id);
  $('talk23').hidden=!o;
  $('way23').hidden=!!o;
  $('steps23').hidden=!!trip;
  $('stop23').hidden=!trip;
  if(trip)put('stop23','前往 '+trip.name+' · 停下');
  if(!o)return;
  const key=o.key+'/'+data.face,box=$('avatar23');
  if(box.dataset.key!==key){
   box.dataset.key=key;box.innerHTML=portrait(data.face,34);paintIcons(box)
  }
  put('name23',data.name+' · '+data.mood);
  put('line23',data.line);
  put('verb23',g?'招待':'交谈');
  $('give23').hidden=!g||g.tea||!['eat','wait'].includes(g.state);
 }
 // A compact floor plan. Only walkable cells from this floor and its real
 // fixtures are painted. The view cone follows the first-person heading.
 function drawMap(s,targets){
  const c=$('map23');if(mini||!c.getContext)return;
  const b=s.bounds,k=Math.min(155/(b.right-b.left),155/b.bottom),mx=84-(b.left+b.right)*k*.5,mz=84-b.bottom*k*.5;
  const p=c.getContext('2d');p.clearRect(0,0,168,168);
  p.save();p.translate(mx,mz);p.scale(k,k);
  p.fillStyle='#efca94';
  for(let z=0;z<b.bottom;z++)for(let x=b.left;x<b.right;x++)if(inShop(b,x,z))p.fillRect(x,z,1.05,1.05);
  for(const q of s.zones){
   p.fillStyle='#784c3b';for(const [x,z] of q.inside)p.fillRect(x,z,1.02,1.02);
   p.fillStyle='#a84938';for(const [x,z] of q.route)p.fillRect(x,z,1.02,1.02)
  }
  for(const v of s.props){p.fillStyle=v.type==='stool'?'#c7844f':v.type==='hedge'||v.type==='bamboo'?'#759748':'#79513e';p.fillRect(v.x-.48,v.z-.48,.96,.96)}
  if(trip){
   p.beginPath();p.moveTo(cam.x,cam.z);for(const n of trip.path)p.lineTo(...n);
   p.strokeStyle='#197477';p.lineWidth=3/k;p.stroke()
  }
  const dot=(x,z,r,color)=>{p.beginPath();p.arc(x,z,r/k,0,PI*2);p.fillStyle=color;p.fill()};
  for(const v of targets){dot(v.x,v.z,5,'#58382c');dot(v.x,v.z,3.35,v.type==='guest'?'#fff6de':v.type==='cash'?'#87ebaa':'#ffba35')}
  p.translate(cam.x,cam.z);p.rotate(cam.yaw);
  p.fillStyle='#1074bd50';p.beginPath();p.moveTo(0,0);p.arc(0,0,34/k,-2.19,-.95);p.closePath();p.fill();
  p.scale(1/k,1/k);p.fillStyle='#146bb6';p.strokeStyle='#fff';p.lineWidth=2.6;
  p.beginPath();p.moveTo(0,-12);p.lineTo(8,8);p.lineTo(0,5);p.lineTo(-8,8);p.closePath();p.fill();p.stroke();p.restore()
 }
 function scan(s,now){
  if(!view3||modal||G.pending||now-last<110&&last>=0)return;
  last=now;
  const targets=targetList(s);
  drawMap(s,targets);
  if(trip)return showFocus(null);
  let best=null,score=1.15;
  for(const v of targets){
   const d=distance(v);
   if(d>range(v)||d<.1)continue;
   const alpha=abs(wrap(aim(v.x,v.z)-cam.yaw)),beta=abs(atan2(aimPoint(v)-1.095,d)-cam.pitch+.132);
   if(alpha>Math.min(.68,world.width/world.height*.63)||beta>.75||!reachable(v,s))continue;
   let value=alpha+.58*beta+.059*d;
   if(lock?.key===v.key&&lock.until>timer())value-=1;
   if(focus?.key===v.key)value-=.065;
   if(value<score){score=value;best=v}
  }
  showFocus(best)
 }
 function stop(){
  trip=null;lock=null;last=-1;
  $('stop23').hidden=true;$('steps23').hidden=false
 }
 // Pick an accessible tile on the public side of the counter. Prefer a
 // diagonal view of the cutting board over standing behind a seated diner.
 function routeTo(o,s){
  const open=floorPlan.from,first=tileFor(cam.x,cam.z);
  let start=first;
  if(!open.has(start)){
   let best=Infinity;
   for(const k of open.keys()){const [x,z]=cell(k),d=hypot(x+.5-cam.x,z+.5-cam.z);if(d<best){start=k;best=d}}
  }
  const queue=[start],via=new Map([[start,-1]]),cost=new Map([[start,0]]);
  let chosen=null,best=Infinity;
  for(let i=0;i<queue.length;i++){
   const k=queue[i],n=cost.get(k),[x,z]=cell(k),dx=x+.5-o.x,dz=z+.5-o.z,d=hypot(dx,dz);
   if(d<=range(o)&&d>=.95&&walkSafe({x:x+.5,z:z+.5},s)&&!blocked(x+.5,z+.5,o,s)){
    const front=o.type==='cash'?[sin(o.dir),cos(o.dir)]:postVector[o.dir]||[0,1],face=(front[0]*dx+front[1]*dz)/d;
    const penalty=o.type==='chef'?1.9*Math.max(0,.78-face):o.type==='cash'?2.2*(1-face):.6*Math.max(0,-face);
    const q=n*.12+abs(d-(o.type==='chef'?2.45:o.type==='guest'?1.38:1.95))+penalty;
    if(q<best){chosen=k;best=q}
   }
   for(const j of [k+1,k-1,k+tileStride,k-tileStride])if(open.has(j)&&!via.has(j)){via.set(j,k);cost.set(j,n+1);queue.push(j)}
  }
  return chosen==null?[]:pathTo(via,chosen)
 }
 function go(o){
  if(!o)return toast('刚刚离开了，换个人看看吧');
  const path=routeTo(o,scene(simTime)),p=about(o);
  if(!path.length||!p)return toast('附近没有合适的落脚处，请先整理过道');
  if(modal)dismiss();resetKeys();
  trip={key:o.key,name:p.name,path,wait:0};lock=null;last=-1;showFocus(null)
 }
 function advance(dt,s){
  if(plan!==floorPlan||head!==cam||session!==G)enter();
  if(modal||G.pending)return;
  // The dining clock can slow down on a busy phone. Keep automatic walks
  // on their own clock and resolve each corner in short, swept steps.
  const target=trip&&targetList(s).find(v=>v.key===trip.key);
  if(trip&&!target){stop();toast('对方已经离开座位');return}
  dt=Math.min(dt,trip ? .85 : .15);
  const steps=Math.ceil(dt*40);
  for(let j=0;j<steps;j++)step(dt/steps,s,target)
 }
 function step(dt,s,o){
  const x=cam.x,z=cam.z;
  if(trip){
   while(trip.path.length&&hypot(trip.path[0][0]-x,trip.path[0][1]-z)<.015)trip.path.shift();
   const a=trip.path[0],dx=a?a[0]-x:0,dz=a?a[1]-z:0,d=hypot(dx,dz);
   const yaw=a&&trip.path.length>1?atan2(dx,-dz):aim(o.x,o.z);
   const turn=wrap(yaw-cam.yaw);
   cam.yaw+=clamp(turn,-dt*3.3,dt*3.3);
   const tilt=a&&trip.path.length>1?.012:atan2(aimPoint(o)-1.095,distance(o))+.116;
   cam.pitch+=clamp(tilt-cam.pitch,-dt*.84,dt*.84);
   if(a){
    if(abs(turn)<1.27||trip.path.length===1){
     const fraction=Math.min(dt*2.48/d,1);
     walkMove(cam,dx*fraction,dz*fraction,s);
     trip.wait=hypot(x-cam.x,z-cam.z)<.001?trip.wait+dt:0;
     if(trip.wait>.64){stop();toast('前面被挡住了，拖动转身试试')}
    }
   }else if(abs(turn)<.045){
    stop();lock={key:o.key,until:timer()+6};showFocus(o)
   }
  }else if(pad.x||pad.y||Object.values(keys).some(Boolean))movement(dt,s);
  const d=hypot(cam.x-x,cam.z-z);
  walking+=d*5.6;
  bob+=(Math.min(1,d/Math.max(.001,dt*1.6))-bob)*Math.min(1,dt*10);
  cam.bob23=matchMedia('(prefers-reduced-motion: reduce)').matches?0:bob*.013*sin(walking);
  if(tea){
   tea.left-=dt;
   if(tea.left<=0)tea=null
  }
 }
 function interact(o=focus,serve=false){
  if(!o)return action('patrol:find');
  const v=targetList(scene(simTime)).find(p=>p.key===o.key);
  if(!v)return stop();
  if(!reachable(v,scene(simTime)))return go(v);
  stop();lock={key:v.key,until:timer()+5};
  if(v.type!=='guest')return action(teamAction(v));
  const g=guestOf(v.id);
  if(!serve)return profile(g.id);
  if(g.tea||!['wait','eat'].includes(g.state))return;
  offerTea(g);tea={left:1.1};mote(g,'热茶 +7 秒');showFocus(v);sound('up');save()
 }
 function tap(h){
  if(!h)return false;
  const list=targetList(scene(simTime));
  const v=list.find(o=>o.type==='cash'?o.id===h.prop?.slot&&h.prop?.type==='till':o.type==='server'?900000+o.id===h.uid:o.type==='chef'?o.id===h.cookId:o.id===h.uid);
  if(!v)return false;
  if(reachable(v,scene(simTime)))interact(v);else go(v);
  return true
 }
 function find(){
  const list=targetList(scene(simTime)).filter(v=>v.type!=='server').sort((a,b)=>+(a.type==='guest')- +(b.type==='guest')||distance(a)-distance(b));
  let a='<div class="row">'+info('第 '+(floorNo+1)+' 层 · 巡店路线','沿店内过道走过去。移动摇杆或拖动画面可中断。')+btn('patrol:door','回门口')+'</div>';
  if(towerCount()>1)a+='<div class="wrap">'+annex.map((_,i)=>btn('patrol:floor:'+i,(i+1)+' 楼',floorNo===i?'mint':'',floorNo===i)).join('')+'</div>';
  for(const o of list){
   const d=about(o);if(!d)continue;
   a+='<div class="row walkrow23">'+portrait(d.face,42)+info(esc(d.name)+' · '+role(o),esc(d.mood)+' · '+esc(d.line))+btn('patrol:go:'+o.key,'走过去','mint')+'</div>'
  }
  panel('patrol','找人 · 巡店','plan,map',a)
 }
 function desk(){
  panel('patrol','老板手册','book',
   '<div class="row">'+portrait(53,46)+info('副店长 · 小野 晴',deputyVoice23())+btn('office',G.office.on?'托管中':'管理授权','mint')+'</div>'+
   '<div class="row">'+icon('badge,advisor',39)+info('顾问分工',councilStatus23())+btn('council','查看')+'</div>'+
   Team23.mini()+'<div class="wrap">'+btn('wishes22','顾客心愿')+btn('press','特殊访客')+btn('league','寿司比赛')+btn('cash19','收银台')+btn('ledger','账本')+btn('tower','楼层')+'</div>'+
   '<div class="notice">在店内拖动转身，用左侧摇杆走动。也可以按 WASD 移动、方向键转身，按 E 互动、V 返回俯视。点人或用「找人」沿过道走到对方面前。</div>'+btn('patrol:find','找人','mint'))
 }
 function command(code){
  const [,op,t,i]=code.split(':');
  if(op==='staff')return desk();
  if(!view3||G.pending)return;
  if(op==='go')return go(targetList(scene(simTime)).find(v=>v.key===t+':'+i));
  if(op==='floor'){if(towerGo(+t)){dismiss();enter()}return}
  if(op==='find')return find();
  if(op==='door'){stop();dismiss();resetKeys();const s=scene(simTime);
   const v=[8,7,9].find(x=>walkSafe({x:x+.5,z:.58},s));
   cam.x=(v??8)+.5;cam.z=.58;cam.pitch=.012;cam.yaw=PI;return}
  if(op==='stop')return stop();
  if(op==='talk'||op==='tea')return interact(focus,op==='tea');
  if(op==='map'){mini=!mini;$('map23').hidden=mini;$('mini23').classList.toggle('fold23',mini);last=-1}
 }
 // A small nod and brief gaze towards a nearby owner when a worker's hands
 // are free. Their order, station orientation and arm motion do not change.
 function glance(x,z,yaw,t){
  const dx=cam.x-x,dz=cam.z-z,r=hypot(dx,dz),diff=wrap(atan2(dx,dz)-yaw);
  if(r>3.5||abs(diff)>1.98)return 0;
  return clamp(diff,-.56,.56)*Math.min(1,3.5-r)*(.64+.36*sin(t*1.46))
 }
 function hands(B,view){
  if(!tea)return;
  const q=1-tea.left/1.1,u=sin(q*PI),v=sin(Math.min(1,q*1.68)*PI/2);
  const shift=.052+Math.min(.129,.095*view.w/view.h),x=shift+.032*(1-u),y=-.42+.307*u,z=-.33-.24*u;
  B.pose(cam.x,1.095+(cam.bob23||0),cam.z,-cam.yaw,cam.pitch-.132,0,()=>{
   B.beam(.272,-.37,-.08,x+.061,y,z+.058,.091,.1,'#294367');
   B.box(x+.052,y-.024,z+.05,.112,.074,.118,'#f5e3bd',.01);
   B.box(x+.027,y,z+.024,.111,.068,.095,'#ffc597',.015);
   B.box(x+.015,y+.027,z+.052,.086,.027,.052,'#ffdaa5',.01);
   if(q<.74)B.at(x,y+.068,z,0,()=>{
    B.cyl(0,0,0,.064,.129,.064,'#14675e',12);B.cyl(0,.046,0,.065,.016,.065,'#e8f2cb',12);
    B.cyl(0,.063,0,.053,.009,.053,'#aab838',12);
    for(let k=0;k<3;k++)B.box(-.021+.021*k,-.006,.063,.009,.041,.005,'#f4dd94');
    for(let k=0;k<2;k++)B.rod(.021*k-.013,.074,0,.012*k-.008,.103+.04*v,0,.0025,'#f5f2dc')
   })
  })
 }
 return {enter,sync,advance,scan,stop,command,interact,tap,hands,glance,routeTo,targetList}
})();
