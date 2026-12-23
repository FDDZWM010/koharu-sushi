'use strict';
const world=document.getElementById('world'),ctx=world.getContext('2d',{alpha:false});
let view3=false,paused=false,mult=1,modal='',placement=null,pan=0,magnify=1,hoverSlot=-1,time=0;
let cam={x:1.63,z:9.35,yaw:1.01,pitch:.018},hit=[],offsetX=0,offsetY=0,backKey='',background;
const px=x=>Math.round(64+x*32),py=z=>Math.round(102+z*20),ink='#40202b';
// Keep the original floor and street art in their local coordinates, but
// composite the playfield with a full 64 by 40 pixel pitch per cell. The
// full estate may use coarse sampling to cap the size of the iOS canvas.
let topDensity=1;
let panY=0,minLens=.85,extraTop=0,extraBottom=0,extraLeft=0,extraRight=0;
// The world occupies the full screen. Compute the visible centre separately
// so the top bar, Home indicator and the two-row dock never block a tile.
function fit(){
 if(!G?.estate)return;
 const w=world.clientWidth||innerWidth,h=world.clientHeight||innerHeight,r=w/h,l=G.estate.lot;
 const phone=handset(),bar=$('dock').getBoundingClientRect();
 const header=$('gearBtn').getBoundingClientRect(),desk=($('morning').hidden?$('frontDesk'):$('morning')).getBoundingClientRect();
 extraLeft=extraRight=extraTop=extraBottom=0;
 if(inLesson()){
  const guide=$('lesson').getBoundingClientRect(),side=h<=580&&r>1;
  if(side){extraRight=w-guide.left+6;extraLeft=8;extraTop=extraBottom=6}
  else {extraTop=phone?Math.min(h*.15,$('day').getBoundingClientRect().bottom+24):10;extraBottom=Math.max(0,h-guide.top+9)}
 }else if(bar.width&&header.height){
  extraTop=Math.min(h*.27,Math.max(header.bottom,desk.bottom)+9);extraBottom=Math.max(0,h-bar.top+10);
  extraLeft=bar.left;extraRight=w-bar.right
 }
 const roomyW=Math.max(w*.43,w-extraLeft-extraRight),roomyH=Math.max(h*.33,h-extraTop-extraBottom);
 const full=Math.min(roomyW/((l.right-l.left)*32+88),roomyH/(py(l.bottom)+164));
 const faceWidth=phone&&r<1?338:phone&&r>1.12?384:439;
 let base=Math.max(full,Math.min(roomyW/faceWidth,roomyH/(phone&&r>1.12?313:350)));
 if(inLesson()){
  base=G.lesson===6?full:Math.min(roomyW/(r<1?314:593),roomyH/(r>1.55&&phone?439:521));
  magnify=1
 }
 const wasWide=magnify<1&&magnify<=minLens+.01;
 minLens=Math.min(.93,full/base);
 magnify=clamp(wasWide?minLens:magnify,minLens,phone?2.6:1.92);
 let scale=orbiting()||lessonAngle()?Math.max(1,w/950,h/730):view3?Math.max(w/790,h/520,Math.min(w/400,h/350)):base*magnify;
 if(G.opening17===5&&G.settings19?.fine&&(orbiting()||view3))scale*=.78;
 const nw=Math.ceil(w/scale),nh=Math.ceil(h/scale);
 topDensity=!(orbiting()||lessonAngle()||view3)&&nw*nh<=3100000&&Math.max(nw,nh)<=2048?2:1;
 if(world.width!==nw*topDensity)world.width=nw*topDensity;
 if(world.height!==nh*topDensity)world.height=nh*topDensity;
 ctx.imageSmoothingEnabled=false;setPan(pan,panY);toolbarCopy();sizeCameras(w,h,bar);drawTime=-1
}
function setPan(v,w=panY){
 const l=G.estate.lot,side=(l.right-l.left)*16,depth=py(l.bottom);
 const width=world.width/topDensity,height=world.height/topDensity;
 const sx=width/(world.clientWidth||innerWidth),sy=height/(world.clientHeight||innerHeight);
 const xInset=(extraLeft+extraRight)*sx,yInset=(extraTop+extraBottom)*sy;
 const dx=Math.max(0,side+45-(width-xInset)/2);
 const dy=Math.max(0,(depth+164+yInset-height)/2);
 panY=w;
 const tutorial=inLesson()&&G.lesson!==6,wide=magnify<=minLens+.015;
 const cx=px((l.left+l.right)/2),streetBias=tutorial?cx-px(8):wide?0:clamp(cx-px(8),-dx,dx);
 pan=clamp(v,-dx-streetBias,dx-streetBias);
 const cy=tutorial?(world.clientHeight<=580?119:103):(depth-84)/2;
 // A closer lens opens on the street entrance. The player can pan down
 // to the garden or use 全景 to fit every plot inside the controls.
 const bias=tutorial||wide?0:Math.min(dy,Math.max(0,cy-(handset()&&world.clientWidth>world.clientHeight?104:132)));
 panY=clamp(panY,-dy-bias,dy-bias);
 offsetX=Math.round((width+(extraLeft-extraRight)*sx)/2-cx+streetBias+pan);
 offsetY=Math.round((height+(extraTop-extraBottom)*sy)/2-cy+panY+bias)
}
function lotSigns(){
 const b=G.estate.bounds,signs=[];
 for(const q of parcels){
  if(containsPlot(b.mask,q.i)||!(b.mask&q.edges)||floorNo&&!containsPlot(atLevel(floorNo-1).estate.bounds.mask,q.i))continue;
  const near=parcels[q.neighbors.find(i=>containsPlot(b.mask,i))];
  const x=q.left+8+(near.left-q.left)*.43,z=q.top+(near.top===q.top?5.6:8+(near.top-q.top)*.41);
  signs.push({x:px(x),y:py(z),i:q.i})
 }
 return signs
}
function signArt(x,y,i){
 const {room,ready}=zoning(i),sell=!room;
 const available=sell&&ready;
 shadow(x,y+11,15);
 rect(x-3,y+3,6,10,ink);rect(x-1,y+5,3,7,'#e49a45');
 rim(x-11,y-12,23,20,ink,3);rim(x-10,y-11,21,18,'#ad5730');rim(x-10,y-11,21,16,'#ffe9a7');
 rim(x-8,y-9,17,13,available?'#e25832':sell?'#825563':'#41896e');
 rect(x-1,y-7,3,9,'#fff4cb');rect(x-4,y-4,9,3,'#fff4cb');
}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
function rim(x,y,w,h,c,k=2){
 rect(x+k,y,w-2*k,h,c);rect(x,y+k,w,h-k*2,c);
 if(k>=2)rect(x+1,y+1,w-2,h-2,c);
 if(k>=4){rect(x+1,y+1,2,2,'#0000')}
}
function rounded(x,y,w,h,r,c){
 for(let j=0;j<r;j++){const m=Math.round(r-Math.sqrt(r*r-(r-j-.45)**2));rect(x+m,y+j,w-2*m,1,c);rect(x+m,y+h-1-j,w-2*m,1,c)}
 rect(x,y+r,w,h-r*2,c)
}
function shadow(x,y,w=24){
 rim(x-w/2-2,y-4,w+4,7,'#66332d46',2);rim(x-w/2+1,y-3,w-2,5,'#5423314a')
}
function bubble(g,x,y,place){
 // Show the reaction after the first bite and its price, keeping the face
 // visible. These effects are reconstructed from the order and clock.
 const queue=g.state==='tillLine',pay=g.state==='checkout'||queue;
 const favorite=g.state==='eat'&&g.act==='happy'&&Number.isFinite(g.mealAt);
 if((pay||favorite)&&!inLesson()){
  const age=simTime-(favorite?g.mealAt:queue?g.lineAt18:g.checkoutAt);
  if(!Number.isFinite(age)||fx.some(f=>f.floorNo===floorNo&&f.uid===g.uid&&f.life>.02))return;
  const start=favorite?1.56:queue?.38:.05,span=favorite?1.67:queue?1.25:1.78;
  const q=(age-start)/span;
  if(q<0||q>=1)return;
  if(queue&&guests.some(p=>p.till18===g.till18&&(p.state==='checkout'&&simTime-p.checkoutAt<1.9||
    p.state==='tillLine'&&p.lineAt18<g.lineAt18&&simTime-p.lineAt18<1.63)))return;
  const pos=place?place(44,19,favorite?13:0):[x+(g.dir==='left'?-9:9),y-51];
  if(!pos)return;
  ctx.save();ctx.translate(Math.round(pos[0]),Math.round(pos[1]));
  ctx.globalAlpha*=Math.min(1,q*8,(1-q)*6);
  const edge=pay?'#263c55':'#6a3031',paper=pay?'#fffced':'#fff3d1';
  rim(-20,-6,42,17,'#39253755',3);
  rim(-21,-8,42,17,edge,3);rim(-20,-7,40,15,paper,2);
  rect(-5,8,6,3,edge);rect(-5,11,3,1,edge);rect(-4,7,4,2,paper);rect(-4,9,2,1,paper);
  if(pay){
   rim(-17,-5,10,11,'#9d4e27',2);rim(-16,-4,8,9,'#ffc340',2);
   rect(-14,-3,3,1,'#fff3ac');rect(-13,-1,2,4,'#ab5826');
   ctx.font='900 12px "PingFang SC","Noto Sans CJK SC",sans-serif';
   ctx.textAlign='center';ctx.fillStyle=edge;ctx.fillText('买单',6,5)
  }else{
   // A three-segment happiness meter and two rising pixel hearts.
   const progress=clamp(q*1.7,0,1),fill=Math.round(20*progress*(2-progress));
   rim(-18,-3,24,8,edge);rect(-17,-2,22,6,'#f2b995');rect(-16,-1,fill,4,'#f0515f');
   rect(-16,-1,fill,1,'#ff9191');
   for(const i of [-10,-3])rect(i,-2,1,6,paper);
   rim(5,-6,13,13,edge,3);rim(6,-5,11,11,'#ffd65b',3);rect(9,-4,5,1,'#fff2a0');
   for(const s of [-1,1]){
    rect(11+2*s,-2,1,2,edge);rect(10+4*s,1,2,1,'#fa7762');
    rect(11+2*s,2,1,1,edge)
   }
   rect(10,3,3,1,edge);
   for(let i=0;i<2;i++){
    const t=clamp((q-.2-i*.23)*2,0,1);
    if(!t||t>=1)continue;
    const size=Math.min(1,t*4,(1-t)*4),dx=Math.round((i?9:-8)*(1+t*.5)),dy=-10-Math.round(10*t);
    ctx.save();ctx.translate(dx,dy);ctx.scale(size,size);
    for(const s of [-1,1])rim(2*s-2,-4,5,5,'#922746',1);
    for(let n=0;n<5;n++)rect(-4+n,-1+n,9-2*n,1,'#922746');
    for(const s of [-1,1])rect(2*s-1,-3,3,4,'#fc5672');
    for(let n=0;n<4;n++)rect(-3+n,-1+n,7-2*n,1,'#fc5672');
    rect(-3,-2,2,1,'#ffdfdf');ctx.restore()
   }
  }
  ctx.restore();return
 }
 const t=ticketOf(g);
 if(t){
  let a=x+16,b=y-38+Math.round(1.2*Math.sin(time*4));
  if(place){const p=place(24,15,0,a,b);if(!p)return;[a,b]=p}
  rim(a-12,b-8,24,15,ink);rim(a-11,b-7,22,13,t.step==='prep'?'#ffe590':'#aff5da');
  ctx.save();ctx.fillStyle=ink;ctx.font='bold 9px monospace';ctx.textAlign='center';ctx.fillText('#'+(t.id%1000),a,b+3);ctx.restore();return
 }
 const hungry=g.state==='wait'&&!g.liked,loving=g.act==='happy',activeTea=g.tea&&g.state==='wait';
 if(!(loving||hungry||activeTea)||(!hungry&&g.flash<=0)||(hungry&&g.flash<=0&&g.wait<7.2))return;
 let bx=x+(g.dir==='up'?21:g.dir==='left'?19:g.dir==='right'?-19:13),by=y-(g.dir==='up'?25:47)+Math.round(Math.sin(time*3+g.id)*1.25);
 let w=hungry?26:20;
 if(place){const p=place(w,19,0,bx,by);if(!p)return;[bx,by]=p}
 rim(bx-w/2,by-10,w,19,ink,3);rim(bx+1-w/2,by-9,w-2,17,'#fffbe7');
 rect(bx-5,by+8,5,3,ink);rect(bx-5,by+10,3,2,ink);rect(bx-4,by+7,3,3,'#fffbe7');
 if(hungry){let wish=wishes(g.id);dishArt(ctx,bx,by,wish.fish,Math.max(0,wish.base),Math.max(0,wish.extra),false)}
 else {ctx.save();ctx.translate(bx,by);ctx.scale(.7,.7);iconArt(ctx,0,0,loving?'heart':'tea');ctx.restore()}
}
let yardExtra=0;
function ensureYard(s){
 // The full-lot camera can show the other bank and the opposite side
 // of the street on a tall screen. Paint both into the same cached yard.
 const viewport=world.height/topDensity;
 const extra=viewport>2230?1650:viewport>1150?900:viewport>635||inLesson()?400:0;
 const key=[extra,boundsOf(s.bounds),boundsOf(s.lot),s.theme,s.night,s.shopName,s.curtain].join('.');
 if(key!==backKey){
  yardExtra=extra;
  if(background){background.width=1;background.height=1}
  background=document.createElement('canvas');background.width=2280;background.height=1830+extra*2;
  const b=background.getContext('2d');b.translate(560,220+extra);room(b,s.theme,s.night,s.shopName,s.curtain,s.bounds,s.lot,extra);backKey=key;
 }
}
function topView(s){
 ensureYard(s);
 ctx.fillStyle='#402a3e';ctx.fillRect(0,0,world.width,world.height);
 ctx.save();ctx.scale(topDensity,topDensity);ctx.translate(offsetX,offsetY);
 ctx.drawImage(background,-560,-220-yardExtra);
 for(let x=-560;x>-offsetX;x-=200)ctx.drawImage(background,0,0,200,background.height,x-200,-220-yardExtra,200,background.height);
 for(let x=1720;x<world.width/topDensity-offsetX;x+=200)ctx.drawImage(background,2080,0,200,background.height,x,-220-yardExtra,200,background.height);
 drawStreet(s.t);
 if(!placement&&(!inLesson()||G.lesson===6))for(let v of lotSigns())signArt(v.x,v.y,v.i);
 hit=[];
 function drawTransfer({tx,ty,r,w,scale,order,upper}){
  const k=scale+(.53-scale)*w;
  ctx.save();ctx.translate(Math.round(tx),Math.round(ty));ctx.scale(k,k);
  if(order&&w>.6){rim(-12,-3,24,11,ink);rim(-11,-2,22,9,upper?'#68f0ef':'#fee06a');rect(7,-12,2,10,ink);rect(8,-11,6,4,'#f65349')}
  dishArt(ctx,0,0,r.fish,r.base,r.extra,true);ctx.restore()
 }
 function show(g){
  let {x,z,act,dir,id}=g,X=px(x),Y=py(z);
  const sitting=g.till18==null&&g.cookId==null&&act!=='walk'&&(id<24||id>=42)&&!g.leisure;
  if(g.till18!=null&&g.state==='checkout'){
   // Step up to the same edge of the till as the staff member.
   const lean=Math.round(5*Math.sin(Math.PI*checkoutPhase(g,s.t)));
   if(dir==='left'||dir==='right')X+=dir==='left'?-lean:lean;
   else Y+=dir==='up'?-lean:lean
  }
  if(sitting)Y+=dir==='up'?7:dir==='down'?-5:-1;
  if(!sitting&&g.cookId==null)shadow(X,Y,16);
  // Guests on the near side turn toward one another between bites.
  if(sitting&&dir==='up'&&act!=='sit'&&s.t-(g.mealAt??-1)>.38)dir=g.si%2?'left':'right';
  if(g.cookId!=null){
   const y0=Y-15,grip=drawWorkPost(ctx,X,y0,id,dir,s.t,g.job);
   const plate=handOff(g,dir);
   if(plate){
    const {w,r}=plate,tx=px(plate.dx),ty=py(plate.dz)-(g.job.upper?20:s.zones[g.zone]?.tier>1?12:15);
    // Pass around the right shoulder when the chef faces away from us.
    const arc=Math.sin(w*Math.PI);
    transfers.push({tx:grip.x+(tx-grip.x)*w+(dir==='up'?7*arc:0),ty:grip.y+(ty-grip.y)*w-2.5*arc,r,w,scale:.44,order:g.job.order,upper:g.job.upper})
   }
   hit.push({x:X+offsetX,y:y0+offsetY,r:12,uid:g.uid,cookId:g.cookId});return
  }
  ctx.save();ctx.translate(X,Y);ctx.scale(.666,.666);
  dinePerson(ctx,0,0,g,dir,s.t);ctx.restore();
  hit.push({x:X+offsetX,y:Y-13+offsetY,r:14,uid:g.uid});
 }
 const transfers=[];
 const counters=s.props.filter(p=>p.type==='till');
 const sprites=[...s.props,...s.people].sort((a,b)=>a.z-b.z);
 function decorate(o){
  if(!o.type)return show(o);
  const x=px(o.x),y=py(o.z)+(o.type==='stool'?6:o.type==='till'?3:0);
  if(o.type==='till')hit.push({x:x+offsetX,y:y-21+offsetY,r:15,uid:1100000,prop:o});
  shadow(x,y,20);ctx.save();ctx.translate(x,y);
  if(o.type==='stool')ctx.scale(.76,.76);
  // Keep the register visible when the counter adjoins a hedge.
  if(o.type==='hedge'&&counters.some(t=>t.x===o.x&&t.z+1===o.z))ctx.scale(1,.59);
  propArt(ctx,0,0,o.type,s.t,o.grade,o.slot,s.people);ctx.restore()
 }
 const chefs=s.people.filter(o=>o.uid<0).sort((a,b)=>a.z-b.z);
 const drawPlate=p=>{
  const x=px(p.x),y=py(p.z)-(p.upper?20:s.zones[p.zone]?.tier>1?12:15);
  ctx.save();ctx.translate(x,y);ctx.scale(.53,.53);ctx.translate(-x,-y);
  if(p.slide){rim(x-14,y+2,28,9,ink);rim(x-13,y+2,26,6,'#52b39c');rect(x-10,y+7,20,1,'#dbf8c1')}
  if(p.order){rim(x-13,y-6,26,15,ink);rim(x-12,y-5,24,13,p.upper?'#87f1ff':'#ffdf5a');rect(x+6,y-12,2,8,ink);rect(x+7,y-12,7,5,'#ef5043');rect(x+8,y-11,4,2,'#fffceb')}
  rim(x-11,y+1,22,7,'#110d2077');dishArt(ctx,x,y,p.fish,p.base,p.extra,true);ctx.restore()
 };
 const behind=p=>chefs.some(o=>Math.abs(o.x-p.x)<.95&&o.z>p.z+.6);
 const rear=o=>o.z<1.25||s.route.some(([x,z])=>Math.abs(x+.5-o.x)<.72&&z+.5>o.z&&z+.5-o.z<1.3);
 const publicArea=sprites.filter(o=>!chefs.includes(o));
 for(let o of publicArea)if(rear(o))decorate(o);
 for(const z of s.zones)conveyorBack(ctx,z);
 for(let p of s.plates)if(!p.upper&&behind(p))drawPlate(p);
 for(let o of chefs)show(o);

 for(let p of s.plates)if(!p.upper&&!behind(p))drawPlate(p);
 for(const z of s.zones)if(z.tier>1)conveyorUpper(ctx,z);
 for(let p of s.plates)if(p.upper){
  if(p.bridge){
   let [a,b,c,d]=p.bridge;
   ctx.save();ctx.setLineDash([6,4]);ctx.strokeStyle='#ffd25d';ctx.lineWidth=3;
   ctx.beginPath();ctx.moveTo(px(a),py(b)-20);ctx.lineTo(px(c),py(d)-20);ctx.stroke();ctx.restore()
  }
  drawPlate(p)
 }
 for(const transfer of transfers)drawTransfer(transfer);
 for(let o of publicArea)if(!rear(o))decorate(o);
 if(s.zones.length>1)for(let part of s.zones){
  const [x,z]=part.route.reduce((a,b)=>a[1]<b[1]||a[1]===b[1]&&a[0]<b[0]?a:b);
  const a=px(x+.5)-14,b=py(z+.5)-31;
  rim(a-9,b-9,18,18,ink);rim(a-8,b-8,16,16,zoneColors[part.index]);
  ctx.save();ctx.font='900 12px monospace';ctx.textAlign='center';ctx.fillStyle='#fff7cf';ctx.fillText('ABCD'[part.index],a,b+4);ctx.restore();
  hit.push({x:a+offsetX,y:b+offsetY,r:11,uid:800000+part.index})
 }
 loungePaint(ctx);pressSprites(s);
 for(const v of s.people)if(v.id>=30&&v.id<=33){
  let x=px(v.x),y=py(v.z)-36+Math.round(1.7*Math.sin(time*3));
  rim(x-9,y-10,19,20,ink);rim(x-8,y-9,17,18,'#ffdd70');rect(x-1,y-6,3,8,'#b3312d');rect(x-1,y+3,3,3,'#b3312d');
  hit.push({x:x+offsetX,y:y+offsetY,r:13,uid:v.uid})
 }
 for(let g of guests){
  if(g.queued)continue;
  let x=px(g.x),y=py(g.z)+10;
  if(g.count&&g.till18==null&&g.state!=='out'&&g.dir!=='left'&&g.dir!=='right'){
   let a=g.dir==='down'?y-4:y-19;
   for(let j=0;j<dineStack(g,s.t);j++){rim(x-25,a-j*2,14,5,ink);rim(x-24,a+1-j*2,12,3,'#fcf1cf',1);rect(x-22,a+2-j*2,8,1,j%2?'#f38146':'#4d8eaa')}
  }
  bubble(g,x,y);
 }
 for(let i=0;i<42;i++){
  let x=((i*83+Math.sin(time*1.2+i)*14+time*9)%960)-160,y=((i*97+time*(9+i%7))%544)-80;
  if(x>px(s.bounds.left)-8&&x<px(s.bounds.right)+8&&y>65&&y<py(s.bounds.bottom))continue;
  rect(x,y,3,2,'#ffe8e6');rect(x+1,y+1,2,2,'#ff9bb0')
 }
 lessonMarks();
 if(placement){
  rect(-offsetX,-offsetY,world.width/topDensity,world.height/topDensity,'#27162b47');
  slots.forEach((p,i)=>{
   if(G.props[i]&&+placement.from!==i)return;
   const x=px(p.x),y=py(p.z),selected=i===hoverSlot;
   rim(x-15,y-21,30,24,ink);rim(x-14,y-20,28,22,selected?'#ffffb0':'#dff59c');
   rim(x-12,y-18,24,18,selected?'#f6b34a':'#699c52');
   rect(x-5,y-10,11,3,'#fff6cb');rect(x-1,y-14,3,11,'#fff6cb');
   if(selected)propArt(ctx,x,y,placement.type,time)
  })
 }
 ctx.restore();
}
function floatText(){
 ctx.save();ctx.scale(topDensity,topDensity);
 for(let f of fx){
  if(f.floorNo!==floorNo)continue;
  let x=px(f.x)+offsetX,y=py(f.z)+offsetY-34;
  if(view3||orbiting()||lessonAngle()){let p=hit.find(o=>o.uid===f.uid);if(!p)continue;x=p.x;y=p.y-p.r}
  x=Math.round(x);y=Math.round(y-17*(1.65-f.life));
  ctx.save();ctx.globalAlpha=clamp(f.life*2,0,1);ctx.font='900 11px monospace';ctx.textAlign='center';ctx.lineJoin='round';ctx.strokeStyle=ink;ctx.lineWidth=2.7;ctx.strokeText(f.text,x,y);ctx.fillStyle=f.type==='bad'?'#ff8a74':'#ffe76b';ctx.fillText(f.text,x,y);ctx.restore()
 }
 ctx.restore()
}
