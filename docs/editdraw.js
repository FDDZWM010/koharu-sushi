// Square construction view. The floor, equipment and blueprint stay cached while
// the kitchen crew, sample plates and pointer continue to move over them.
;(()=>{
 'use strict';
 const S=24, H=12, ink='#422438',cedar='#a5583c',gold='#ffcd69',cream='#fff1b9';
 const X=x=>x*S,Z=z=>z*S;
 let c, floor, board, baseKey, boardKey;
 function sheet(w,h){
  if(typeof document==='undefined')return new OffscreenCanvas(w,h);
  const s=document.createElement('canvas');s.width=w;s.height=h;return s
 }
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function box(x,y,w,h,color,d=1){
  rect(x+d,y,w-d*2,h,color);rect(x,y+d,w,h-d*2,color);
 }
 function rim(x,y,s,t,color){
  rect(x,y,s,t,color);rect(x,y+s-t,s,t,color);
  rect(x,y,t,s,color);rect(x+s-t,y,t,s,color)
 }
 function brackets(x,y,color){
  for(const a of [0,1])for(const b of [0,1]){
   rect(x+a*15+2,y+b*19+2,5,1,color);rect(x+a*19+2,y+b*15+2,1,5,color)
  }
 }
 function beam(length){
  rect(-9,-9,length+18,9,ink);rect(-8,-8,length+16,7,cedar);
  rect(-7,-8,length+14,2,'#ffca76');rect(-7,-4,length+14,2,'#7a3438');
  for(let i=0;i<length;i+=S){
   rect(i,-8,2,7,'#793636');rect(i+2,-7,1,5,'#ed9253');
   rect(i+6,-6,i%48?8:12,1,'#c26b3e');rect(i+10,-5,6,1,'#a45138')
  }
 }
 function floorArt(b){
  const l=X(b.left),r=X(b.right),w=r-l,h=Z(b.bottom);
  floor=sheet(w+S,h+S);c=floor.getContext('2d');c.imageSmoothingEnabled=false;c.translate(H-l,H);
  const timber=[['#f4bf78','#ffdc98','#e6a667','#ffce81'],['#f7c395','#ffe1b2','#dfa084','#ffd3a4'],['#e5b379','#ffd4a3','#ce9669','#f3c88d']][G.theme||0];
  // Clip floorboards and the construction grid to the actual parcels. Only
  // outward-facing edges get beams, including along a courtyard or an alcove.
  const edges=[],dx=b.mask==null?b.right-b.left:16,dz=b.mask==null?b.bottom:16;
  c.save();c.beginPath();
  for(let z=0;z<b.bottom;z+=dz)for(let x=b.left;x<b.right;x+=dx){
   if(!inShop(b,x,z))continue;
   const x0=X(x),y0=Z(z),x1=X(x+dx),y1=Z(z+dz);
   c.rect(x0,y0,dx*S,dz*S);
   if(!inShop(b,x,z-1))edges.push([x0,y0,0,dx*S]);
   if(!inShop(b,x+dx,z))edges.push([x1,y0,1,dz*S]);
   if(!inShop(b,x,z+dz))edges.push([x1,y1,2,dx*S]);
   if(!inShop(b,x-1,z))edges.push([x0,y1,3,dz*S]);
  }
  c.clip();
  rect(l,0,w,h,timber[0]);
  for(let j=0;j<b.bottom*2;j++){
   const y=j*12;
   for(let i=b.left;i<b.right;i++){
    const x=X(i),v=(i+21)*17+j*9;
    if(v%7<3)rect(x,y,S,12,timber[3]);
    rect(x,y,S,1,timber[2]);rect(x,y+1,S,1,timber[1]);
    rect(x+v%5+2,y+v%6+3,v%12+3,1,v%2?timber[0]:timber[3]);
    if(v%3===1)rect(x,y,1,12,timber[2])
   }
  }
  for(const [x,y,angle,len] of edges){
   c.save();c.translate(x,y);c.rotate(angle*Math.PI/2);
   rect(0,0,len,S,'#9a493336');rect(0,0,len,3,'#53243a36');c.restore()
  }
  for(let x=l;x<=r;x+=S){
   rect(x,0,1,h,'#9b534a91');
   for(let y=0;y<=h;y+=S){
    if(x===l)rect(l,y,w,1,'#a9594577');
    rect(x-1,y,3,1,'#bb7658');rect(x,y-1,1,3,'#bb7658');rect(x+1,y+1,1,1,'#fff0b5')
   }
  }
  c.restore();
  // The clockwise edge list contributes one post per beam junction.
  for(const [x,y,angle,len] of edges){
   c.save();c.translate(x,y);c.rotate(angle*Math.PI/2);beam(len);c.restore()
  }
  for(const [u,v] of edges){
   const x=u-6,y=v-6;
   box(x,y,12,12,ink,2);box(x+1,y+1,10,10,'#9f4b3b');
   box(x+1,y+1,9,8,'#ed9953');rect(x+3,y+3,5,5,'#b35838');rect(x+4,y+4,3,2,gold);
  }
  const d=7*S,navy=['#345376','#af4154','#35518e'][G.curtain%3||0];
  rect(d,0,48,21,'#9b543a');rect(d+1,1,46,18,'#ffde97');rect(d+3,2,42,16,'#c77a44');
  for(let i=5;i<44;i+=3)rect(d+i,3,1,14,'#e89354');
  for(let i=0;i<4;i++){
   const x=d+i*12;rect(x,-8,12,15,ink);rect(x+1,-7,10,13,navy);
   rect(x+1,3,10,1,'#ffc578');rect(x+2,-7,1,9,'#ffffff38');
   rect(x+4,-4,4,2,cream);rect(x+5,-5,2,4,cream)
  }
  for(const x of [d-4,d+48]){
   rect(x,-10,4,17,ink);rect(x+1,-8,2,14,cedar);rect(x+1,-6,2,3,gold)
  }
  for(let j=0;j<3;j++){
   rect(d+19+j,12+j,3,2,cream);rect(d+26-j,12+j,3,2,cream)
  }
  rect(d+23,15,2,1,cream);
  for(let x=7;x<9;x++){
   rect(x*S,S,S,S,'#ffecaa44');brackets(x*S,S,'#b7754f')
  }
  fixtures(b).forEach(({x,z},i)=>{
   if(!inShop(b,x,z))return;
   const px=X(x),pz=Z(z),kind=G.props[i];
   if(!kind)return;
   box(px-10,pz+4,20,6,'#61344444',2);
   c.save();c.translate(px,pz+10);
   const scale=['till','tea','cat','tank','drum','arcade'].includes(kind)?.55:.48;
   c.scale(scale,scale);propArt(c,0,0,kind,0);c.restore()
  });
 }
 // Rasterized track tiles meet exactly, even at two consecutive bends.
 const rails=new Map();
 function rail(a,b,d,e){
  const key=[a,b,d,e].join(',');
  if(rails.has(key))return rails.get(key);
  const s=sheet(S,S),p=s.getContext('2d');
  const turn=(a||b)&&(d||e)&&(a!==-d||b!==-e);
  for(let i=0;i<S;i++)for(let j=0;j<S;j++){
   const x=i+.5-H,y=j+.5-H;
   let u,v;
   if(turn){
    const dx=H-x*a-y*b,dy=H-x*d-y*e;
    v=Math.abs(Math.hypot(dx,dy)-H);
    u=Math.atan2(dx,dy)*2/Math.PI*S;
   }else{
    const proj=x*(d||-a)+y*(e||-b);
    u=proj+H;
    v=(!(a||b)&&proj<0||!(d||e)&&proj>0||!(a||b||d||e))?Math.hypot(x,y):Math.abs(x*(e||-b)-y*(d||-a))
   }
   if(v>=11.1)continue;
   const line=Math.floor(u)%6;
   p.fillStyle=v>=10?ink:v>=9?'#ab5033':v>=8?'#ffca59':v>=7?'#ffe691':v>=6?'#48283c':
    v>=5?'#fff2c9':line===0?'#766c74':line===1?'#e5dfd2':'#bbbaba';
   p.fillRect(i,j,1,1)
  }
  rails.set(key,s);return s
 }
 function arrow(x,y,u,v){
  c.save();c.translate(x,y);
  c.rotate(Math.atan2(v,u));
  for(let j=-3;j<=3;j++){
   rect(1-Math.abs(j),j,3,1,ink);rect(-Math.abs(j),j-1,3,1,'#80462b')
  }
  c.restore()
 }
 function draftArt(b,draft,preview){
  board=sheet(floor.width,floor.height);c=board.getContext('2d');c.imageSmoothingEnabled=false;
  c.drawImage(floor,0,0);c.translate(H-X(b.left),H);
  for(const [x,z] of preview.inside||[]){
   if(!inShop(b,x,z))continue;
   rect(X(x),Z(z),S,S,'#669487');
   // Each kitchen paving square is exactly one placeable workstation.
   rect(X(x)+1,Z(z)+1,S-1,S-1,((x+z)&1)?'#97bfa7':'#a2cbae');
   rect(X(x)+1,Z(z)+1,S-1,1,'#c5dfb5');
   rect(X(x)+1,Z(z)+1,1,S-1,'#b0d8b5');
  }
  for(const [x,z] of preview.places||[]){
   if(!inShop(b,x,z))continue;
   box(X(x)-8,Z(z)+3,17,6,'#6c374049',2);
   c.save();c.translate(X(x),Z(z)+7);c.scale(.82,.82);propArt(c,0,0,'stool');c.restore()
  }
  for(let index=0;index<plot.paths.length;index++){
   const draft=plot.paths[index],n=draft.length;
   for(let i=0;i<n;i++){
   const p=draft[i],[x,z]=p,prev=draft[(i+n-1)%n],next=draft[(i+1)%n];
   if(!inShop(b,x,z))continue;
   const [a,f]=(i||n>2)&&nearby(p,prev)?[prev[0]-x,prev[1]-z]:[0,0];
   const [d,e]=(i<n-1||n>2)&&nearby(p,next)?[next[0]-x,next[1]-z]:[0,0];
   c.drawImage(rail(a,f,d,e),X(x),Z(z));
   if(index!==plot.track)rect(X(x),Z(z),S,S,'#49384342');
   if((d||e)&&a===-d&&f===-e&&i%2===1)arrow(X(x)+H,Z(z)+H,d,e)
  }
 }
 }
 function node(x,y,color){
  box(x-8,y-8,16,16,ink,3);box(x-7,y-7,14,14,cream,3);box(x-5,y-5,10,10,color,2);
  rect(x-2,y-2,4,4,cream)
 }
 globalThis.paintBlueprint=function(ctx,view,draft,preview,hover,t,drawing){
  const b=G.estate.bounds,{x,y,k}=view,shift=k/S,n=draft.length;
  const key=JSON.stringify([b,G.theme,G.curtain,G.props]);
  if(key!==baseKey){floorArt(b);baseKey=key;boardKey=''}
  const sceneKey=JSON.stringify([plot.paths,plot.track,preview.places,preview.error]);
  if(sceneKey!==boardKey){draftArt(b,draft,preview);boardKey=sceneKey}
  c=ctx;c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));c.scale(shift,shift);
  c.drawImage(board,X(b.left)-H,-H);
  if(n&&(drawing||preview.error)){
   if(inShop(b,...draft[0]))node(X(draft[0][0])+H,Z(draft[0][1])+H,'#15936d');
   if(n>1&&preview.error&&inShop(b,...draft[n-1]))node(X(draft[n-1][0])+H,Z(draft[n-1][1])+H,'#f79531')
  }
  if(preview.mark&&inShop(b,...preview.mark)){
   const [x,z]=preview.mark,first=n&&samePoint(preview.mark,draft[0])&&!nearby(draft[n-1],draft[0]);
   rim(X(x)+1,Z(z)+1,22,2,first?'#16a76b':'#df3543')
  }
  if(hover&&inShop(b,...hover)){
   const [x,z]=hover,ok=beltOk(b,x,z)&&!furnitureAt(b,x,z),first=n&&drawing&&samePoint(hover,draft[0]);
   rect(X(x),Z(z),S,S,ok?'#fffbb93d':'#df35434b');
   rim(X(x),Z(z),S,3,ink);rim(X(x)+1,Z(z)+1,S-2,2,first?'#61f6b5':ok?'#ffeb68':'#ff5754')
  }
  c.restore()
 }
})();
