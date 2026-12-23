'use strict';
// Menu thumbnails use the shop's real geometry, with their own camera and
// a fixed pose. No floor, clock or order state is changed to illustrate a tile.
const Icons20=(()=>{
 const cache=new Map();
 function removal(c){
  c.save();c.scale(c.canvas.width/128,c.canvas.height/90);
  c.lineJoin='round';
  c.beginPath();c.moveTo(64,22);c.lineTo(115,48);c.lineTo(64,74);c.lineTo(13,48);c.closePath();
  c.fillStyle='rgba(225,63,36,.17)';c.fill();
  for(const [size,color] of [[9,'#5b2132'],[6,'#e93f25'],[2,'#ffcd5b']]){
   c.lineWidth=size;c.strokeStyle=color;c.stroke()
  }
  c.translate(64,45);c.rotate(-Math.PI/4);
  c.beginPath();c.rect(-4,-4,8,24);c.rect(-13,-14,26,12);
  for(const [size,color] of [[8,'#332236'],[4,'#fffce5']]){c.lineWidth=size;c.strokeStyle=color;c.stroke()}
  c.fillStyle='#704032';c.fillRect(-4,-4,8,24);
  c.fillStyle='#f6aa42';c.fillRect(-3,-3,4,22);
  c.fillStyle='#24304a';c.fillRect(-13,-14,26,12);
  c.fillStyle='#98bbcf';c.fillRect(-11,-13,22,5);
  c.restore()
 }
 function miniature(kind){
  const b=new ModelBuilder();b.reset();
  if(kind==='belt'){
   const q={route:rectPath(0,0,3,1),inside:[],index:0,tier:1};
   const scene={props:[{type:'stool',x:1.5,z:2.5}]};
   modelTrack(b,q,scene);movingTrack(b,q,scene);
   b.at(1.5,0,2.37,Math.PI,()=>modelProp(b,{type:'stool'},1));
   for(const [x,z,fish] of [[.92,.5,0],[2.73,.5,1],[2.51,1.5,4],[1.37,1.5,0]]){
    b.at(x,shopGrid.rail,z,0,()=>modelDish(b,{fish,extra:0,base:0}))
   }
  }else if(kind==='kitchen'){
   const {mat,stance,bench}=shopGrid;
   b.box(0,.064,0,1,.128,1,'#b6b4ae');
   modelBench(b,{apron:mat});
   const job={progress:.46,recipe:{fish:0,base:0,extra:0}};
   b.at(0,mat,stance,0,()=>modelActor(b,{id:chefFace(0),staffed:true,act:'cook',offset:stance,tableY:bench-mat,job},1));
  }else if(kind==='screen'||kind==='hedge'){
   const piece={x:0,z:0,type:kind,turn:kind==='screen'?2:0};
   Replay19.partition(b,piece,[piece])
  }else modelProp(b,{type:kind},1.25);
  // Contact shadows belong to a floor. Suppress only these calls in the
  // isolated preview, leaving the shared meshes untouched.
  return b.finish().filter(v=>v.mesh.main.n).map(v=>({...v,mesh:{main:v.mesh.main,shadow:{n:0}}}))
 }
 function project(model,kind,w,h){
  const partition=kind==='screen'||kind==='hedge';
  const yaw=partition?Math.PI/4:({archive:-.78,salad:-.72,belt:-.59,kitchen:-.46})[kind]??-.47;
  const tilt=partition?Math.PI/6:({belt:.49,kitchen:.4,archive:.48,salad:.49,lab18:.49,till:.42})[kind]??.32;
  const cam={x:0,z:0,yaw,tilt,scale:1},M=solidView.project(cam,1,1,false).M;
  let l=Infinity,r=-Infinity,t=-Infinity,b=Infinity;
  for(const {mesh,m} of model){
   const {n,f}=mesh.main;
   for(let i=0;i<n;i+=7){
    const x=f[i],y=f[i+1],z=f[i+2];
    const X=x*m[0]+y*m[1]+z*m[2]+m[3],Y=x*m[4]+y*m[5]+z*m[6]+m[7],Z=x*m[8]+y*m[9]+z*m[10]+m[11];
    const u=M[0]*X+M[2]*Z,v=M[4]*X+M[5]*Y+M[6]*Z+M[7];
    l=Math.min(l,u);r=Math.max(r,u);t=Math.max(t,v);b=Math.min(b,v)
   }
  }
  const scale=Math.min(.92*w/(r-l),.9*h/(t-b));
  return solidView.project({...cam,scale,sx:-(l+r)*.5*scale,sy:(b+t)*.5*scale},w,h,false)
 }
 function render(kind){
  const c=document.createElement('canvas');
  const w=c.width=256,h=c.height=180,ctx=c.getContext('2d');
  if(kind==='remove'){removal(ctx);return c}
  const model=miniature(kind);
  solidView.render(ctx,[],model,project(model,kind,w,h),'menu20:'+kind);
  const pic=ctx.getImageData(0,0,w,h),px=pic.data;
  const bg=px.slice(0,3);
  for(let i=0;i<px.length;i+=4){
   if(px[i]===bg[0]&&px[i+1]===bg[1]&&px[i+2]===bg[2])px[i+3]=0
  }
  // A narrow ink edge keeps the silhouette legible over selected cells.
  for(let i=8*w;i<px.length-8*w;i+=4){
   if(px[i+3])continue;
   if(px[i+11]===255||px[i-5]===255||px[i+8*w+3]===255||px[i-8*w+3]===255){
    px[i]=39;px[i+1]=23;px[i+2]=36;px[i+3]=224
   }
  }
  ctx.putImageData(pic,0,0);return c
 }
 function draw(canvas,kind){
  if(!canvas?.getContext)return;
  const key=kind+':'+replayLayout19(),ctx=canvas.getContext('2d');
  if(!cache.has(key))cache.set(key,render(kind));
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(cache.get(key),0,0,canvas.width,canvas.height)
 }
 return {draw}
})();
