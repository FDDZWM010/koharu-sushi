/* The plot, payment and aisle are committed before the first delivery.
   Starting times belong to the floor, on the same clock as staff and guests. */
const Site20=(()=>{
 'use strict';
 const duration=7,canBuild=type=>!!type&&!['screen','hedge','till','lab18','stool'].includes(type);
 function start(slot){
  const type=G.props[slot];
  if(!canBuild(type)||!slots[slot])return false;
  const sites=G.lounge.sites20??={};
  sites[slot]={type,at:simTime};
  return true
 }
 function clear(slot){
  const sites=G.lounge.sites20;
  if(sites)delete sites[slot]
 }
 function valid(g){
  const sites=g.lounge?.sites20;
  return sites===undefined||!!sites&&typeof sites==='object'&&!Array.isArray(sites)&&
   Object.entries(sites).every(([slot,p])=>p&&canBuild(p.type)&&g.props[slot]===p.type&&
    Number.isFinite(p.at)&&p.at>=0&&!g.lounge.queue.some(v=>v.slot===+slot))
 }
 function left(slot){
  const p=G.lounge.sites20?.[slot];
  return p&&p.type===G.props[slot]?Math.max(0,duration-Math.max(0,simTime-p.at)):0
 }
 function tick(){
  const sites=G.lounge.sites20;
  if(!sites)return;
  for(const slot in sites){
   if(left(slot)>0)continue;
   clear(slot);
   if(isLounge(G.props[slot]))G.lounge.next=Math.min(.6,G.lounge.next)
  }
  if(!Object.keys(sites).length)delete G.lounge.sites20
 }
 function draw(B,p,t){
  const remain=left(p.slot);
  if(!remain)return false;
  const angle=typeof Build20==='undefined'?0:Build20.angle(p.slot,0);
  B.at(p.x,0,p.z,angle,()=>modelProp(B,{...p,build20:duration-remain},t));
  return true
 }
 const wood='#99502d',oak='#d68a46',pine='#f9c987',cream='#fffbdf',steel='#7f8a9f',
  silver='#bbc6d0',green='#0a9755',dark='#30283a',gold='#ffc122',navy='#315678',blue='#5085a4';
 const ease=(x,a,b)=>{const q=Math.min(1,Math.max(0,(x-a)/(b-a)));return q*q*(3-2*q)};
 const sides=[-1,1],pi=Math.PI;
 function stock(B){
  B.shade(0,0,0,50,48,.4);
  for(const x of [-22,22])B.box(x,2,0,7,4,73,wood);
  for(let j=0;j<6;j++)B.box(0,5,j*12-30,75,3,11,j%2?pine:oak);
  for(let i=0;i<2;i++)for(let j=0;j<4-i;j++){
   const z=14*(j-(3-i)/2),y=13.5+12*i;
   B.rod(-32,y,z,32,y,z,7,i?oak:wood,9);
   for(const s of sides){
    B.rod(s*32,y,z,s*32.8,y,z,6.6,pine,9);
    B.rod(s*32.8,y,z,s*33,y,z,3.7,oak,8);
    B.rod(s*33,y,z,s*33.2,y,z,2,pine,8)
   }
  }
  for(const s of sides){
   B.box(s*17,32.8,0,3,1.5,37,navy);
   for(const j of sides)B.beam(s*17,33,j*18,s*17,5,j*32,3,1.7,navy)
  }
  for(let i=0;i<4;i++)B.at(0,0,0,i*pi/2,()=>{
   B.box(0,10,43,87,6,2,dark);
   for(let k=-3;k<=3;k++)B.pose(k*12,10,43,0,0,-.45,()=>B.box(0,0,0,5.6,6.5,2.5,gold));
   B.box(43,7,43,7,14,7,dark);
   B.box(43,15,43,9,3,9,gold)
  })
 }
 function fence(B){
  for(let i=0;i<4;i++)B.at(0,0,0,i*pi/2,()=>{
   B.box(0,20,46,90,40,2,i===0?cream:silver);
   for(let j=-6;j<=6;j++)B.box(j*6.6,20,46,2.1,39,4,i===0?'#e4e8dc':'#929eac');
   for(const y of [2,40])B.box(0,y,46,90,2.8,4.3,steel);
   B.box(45.5,21,45.5,7,42,7,green,1);
   for(let j=0;j<4;j++)B.pose(45.5,6+j*9,45.5,0,0,-.42,()=>B.box(0,0,0,7.7,3,7.5,cream));
   B.box(45.5,42,45.5,8,2,8,green)
  })
 }
 function bench(B){
  B.shade(0,0,0,48,46,.4);
  for(const s of sides){
   for(const z of [8,32])B.beam(29*s,1,z,26*s,27,20,6,6,wood);
   B.box(28*s,9,20,6,4,20,oak)
  }
  B.box(0,24,20,76,5,25,wood);
  B.box(0,27,20,76,2,25,pine);
  B.box(0,30,20,66,4,13,oak);
  B.box(0,32,20,66,.7,12,pine);
  for(let i=0;i<4;i++)B.box(17+i*3,33,20,.9,1,9,wood)
 }
 function helmet(B){
  B.box(0,1,0,33,29,30,dark,4);
  B.box(0,0,5,31,26,26,'#fac08a',4);
  for(const s of sides){
   B.box(s*16,0,4,6,9,7,'#e58e63',1);
   B.box(s*7,-1,18,3.8,6,2,dark);
   B.box(s*7,.5,19,1.5,2,1,cream);
   B.box(s*10,-5,18,5,2,1,'#ed8561');
   B.box(s*15,3,11,3,13,4,dark)
  }
  B.box(0,-7,18,4,1.5,1,wood);
  B.cyl(0,11,0,21,5,21,'#dc7b18',12);
  B.ball(0,12,0,20,14,19,gold,12,7);
  B.box(0,12,12,37,4,24,gold,1.7);
  B.box(0,25,0,5,3,20,'#ffe575',1);
  B.box(0,17,19,10,9,2,cream,1);
  B.box(0,17,20,6,2,1,green);B.box(0,17,20,2,6,1,green)
 }
 function worker(B,age,slot){
  // A slow backswing, accelerating descent, then a small rebound.
  const phase=((age-1.2)/(1.31+.026*(slot%5)))%1,down=ease(phase,.63,.77);
  const lift=ease(phase,.04,.54)-down+.14*(ease(phase,.77,.84)-ease(phase,.84,1));
  const lean=1-lift,handX=-15-8*lift,handY=40+13*lift,handZ=3-3*lift;
  for(const s of sides){
   B.box(7*s,11,-20,11,19,12,navy,1);
   B.box(7*s,4,-18,12,7,17,dark,1);
   B.box(7*s,2,-18,12,2,17,wood)
  }
  B.pose(0,18,-22,0,.18*lean,0,()=>{
   B.box(0,10,0,27,23,18,blue,2);
   B.box(0,2,0,29,5,20,dark);
   for(const s of sides)B.box(s*9,13,0,3,17,19,gold);
   B.box(0,2,10,6,4,2,silver);
   B.box(0,14,9,1,12,1,navy);
   B.pose(0,35,-1,-.19,.11+.07*lean,0,()=>B.cache('site20:cap',()=>helmet(B)))
  });
  for(const s of sides){
   const x=s<0?handX:10,y=s<0?handY:36,z=s<0?handZ:17,e=s<0?37+lift*7:30;
   B.beam(13*s,36,-19,19*s,e,-11,10,11,blue);
   B.beam(19*s,e,-11,x,y,z,9,9,navy);
   B.box(x,y,z,9,9,10,cream,2)
  }
  // The flat face of the steel head hits the nail at (-15, 33, 20).
  B.pose(handX,handY,handZ,0,pi/2-1.13*lift,0,()=>{
   B.box(0,7,0,4,25,4,wood);
   B.box(0,17,0,11,10,13,dark,1.2);
   B.box(0,17,6,12,11,2,silver,.65);
   B.box(0,17,-6,11,10,2,steel);
   B.box(0,22,0,4,1,4,pine)
  });
  B.cyl(-15,33,20,2,1,2,steel,8);
  if(phase>.77){
   const f=(phase-.77)/.23,m=1-f;
   for(let i=0;i<7;i++){
    const a=i*2.4,dx=Math.sin(a),dz=Math.cos(a);
    B.pose(-15+dx*(6+20*f),37+f*(39-22*f)+i,20+dz*(7+12*f),a,0,1.7*f,()=>{
     B.box(0,0,0,m*2,m*9,m*2,gold);B.box(0,0,0,m*7,m*2,m*2,'#fff58e')
    })
   }
  }
 }
 function model(B,age,slot=0){
  const raise=ease(age,.95,1.35),lower=1-ease(age,6.55,7);
  if(age<1.2)B.at(0,0,0,0,()=>B.cache('site20:stock',()=>stock(B)),1-.25*raise);
  else if(lower>0)B.at(0,0,0,0,()=>{
   B.cache('site20:bench',()=>bench(B));worker(B,age,slot)
  },lower);
  if(raise*lower>0)B.at(0,-42*(1-raise*lower),0,0,()=>B.cache('site20:fence',()=>fence(B)))
 }
 return {start,clear,valid,left,tick,draw,model}
})();
globalThis.Site20=Site20;
