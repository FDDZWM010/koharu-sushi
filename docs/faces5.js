// 来访记像素人物。以足底为锚点，步态和眨眼节奏与第一视角同步。
;(()=>{
 'use strict';
 const {person:previousPerson,iconArt:previousIcon}=globalThis,memo=new Map();
 const K='#392336',W='#fffcec',M='#ffefc6',P='#ffd6ac',S='#ffac80',R='#d93645',L='#ff6350',D='#842b47',
 G='#ffb338',Y='#ffe469',O='#c66b24',B='#305594',A='#66d4ed',I='#c7fcfd',N='#2c3057',T='#24846d',E='#5dd4af',J='#d5ffce',U='#9455ab',F='#f881a0';
 const colors={
  brown:'592f35 8b4336 b9693f f2a35e',night:'31273e 483356 634774 96648b',
  copper:'913034 c94a28 ed7435 ffb957',silver:'625a7d 8e8eac c3c8dc fffbe9',
  teal:'27405a 286078 429893 8bdbbc',honey:'92422e c56e32 fbae42 ffe688',
  plum:'582753 833d7e b868a6 ffabab',wine:'651e3d 99334e cf5359 f99c75',
  coffee:'432639 5d3340 884750 c97765',coal:'212038 352944 443955 664f77',
  snow:'84647d b899ae f1e2d5 fffbea',red:'752344 b8304b f25444 ff9371',
  violet:'493168 6d4694 aa72c6 f8b0db',citrus:'b44928 ed7226 ffae34 ffe775',
  lime:'205450 3d8c62 83c656 d8f079',navy:'30224a 3d396f 52568c 8392ce',
  blue:'253c77 2d65ba 499fdd 94eafd',aqua:'145469 238887 49d5b8 acf5bc',
  rose:'83244d c93e6c ff7291 ffb3a5',sand:'814539 b06d44 e8b56d ffe19d'
 };
 for(const n in colors)colors[n]=colors[n].split(' ').map(v=>'#'+v);
 // Hair, outfit, complexion, lapel trim. The 3rd swatch is blush.
 const skins=[['#ffe0b6','#f2a076','#ff9780'],['#ffc38a','#e27f60','#f47565'],['#a9533e','#793040','#de735c'],['#d48158','#a64b3e','#f8866c']];
 const cast=[
  ['brown','blue',1,I],['copper','citrus',0,W],['teal','lime',0,W],['plum','violet',0,I],['silver','navy',0,L],['coal','wine',0,Y],
  ['honey','rose',0,W],['silver','teal',1,G],['wine','night',0,F],['snow','sand',3,W],
  ['brown','aqua',1,Y],['night','blue',1,R],['coal','red',2,G],['silver','wine',0,Y],['night','navy',1,A],['honey','snow',3,T],
  ['coal','aqua',0,Y],['brown','snow',1,R]
 ];
 let c;
 const r=(x,y,w,h,t)=>{if(w>0&&h>0){c.fillStyle=t;c.fillRect(x,y,w,h)}};
 const h=(x,y,w,t)=>r(x,y,w,1,t),v=(x,y,n,t)=>r(x,y,1,n,t),p=(x,y,t)=>r(x,y,1,1,t);
 function q(x,y,w,z,t=K,e=1){
  r(x+e,y,w-e*2,z,t);
  for(let i=0;i<e;i++){v(x+i,y+e-i,z-2*(e-i),t);v(x+w-1-i,y+e-i,z-2*(e-i),t)}
 }
 function orb(x,y,w,z,t,shine,edge=K){
  const k=w>7&&z>6?2:1;
  q(x,y,w,z,edge,k);q(x+1,y+1,w-2,z-2,t,k-1);
  if(shine){h(x+2,y+1,w-5,shine);if(z>4)p(x+1,y+2,shine)}
 }
 function shape(x,y,w,t,rows){for(let d of rows)h(x+d,y++,w-d*2,t)}
 function diamond(x,y,t=Y){h(x-2,y,5,t);v(x,y-2,5,t);p(x,y,W)}
 function blossom(x,y,t,shine,base){
  for(const [a,b] of [[-2,0],[0,-2],[2,0],[0,2]]){q(x+a-2,y+b-2,5,5,base);q(x+a-1,y+b-1,3,3,t);p(x+a-1,y+b,shine)}
  q(x-1,y-1,3,3,G);p(x,y-1,W)
 }
 function draw(ctx,x,y,w,z,key,make){
  let canvas=memo.get(key);
  if(!canvas){
   if(typeof document!=='undefined')canvas=document.createElement('canvas');
   else if(typeof OffscreenCanvas!=='undefined')canvas=new OffscreenCanvas(w,z);
   else {ctx.save();ctx.translate(Math.round(x),Math.round(y));c=ctx;make();ctx.restore();return}
   canvas.width=w;canvas.height=z;c=canvas.getContext('2d');make();
   if(memo.size>2200)memo.clear();memo.set(key,canvas)
  }
  ctx.drawImage(canvas,Math.round(x),Math.round(y))
 }
 function paint(id,side,back,act,step,blink,bob){
  const [hair,fabric,skin,trim]=cast[id-36],[ha,hb,hc,hd]=colors[hair],[a,b,d,u]=colors[fabric],[face,dark,blush]=skins[skin];
  const chef=id<42,sport=id>=46&&id<49,female=[37,39,41,42,44,46,49,51,52].includes(id),
   sit=act==='sit'||act==='dine'||act==='eat'||act==='happy',cook=act==='cook',eating=act==='eat',joy=act==='happy',
   stride=act==='walk'?(step===1?1:step===3?-1:0):0,dx=side?3:0;
  // Shoes, trousers, the hem and sleeves all move independently.
  for(let i of [-1,1]){
   let x=(i<0?11:16)+(side?stride*i*2:0),lift=stride*i>0?2:0;
   q(x,30,5,8-lift);r(x+1,31,3,4-lift,sport?face:chef?W:N);
   h(x+1,36-lift,3,sport?W:'#88423a');p(x+1,35-lift,sport?trim:'#d68e6a');
   if(side){r(x+4,35-lift,2,2,K);p(x+4,36-lift,sport?W:'#88423a')}
  }
  c.save();c.translate(0,bob);
  const tx=side?10:9,tw=32-2*tx;
  q(tx,22,tw,13,K,2);q(tx+1,23,tw-2,11,a);
  r(tx+1,25,tw-2,7,b);r(tx+2,25,tw-4,6,d);h(tx+2,26,tw-5,u);
  if(chef){
   h(tx+1,30,tw-2,trim);h(tx+1,31,tw-2,K);
   if(back){orb(12,29,8,5,trim,W);v(15,30,3,b)}
   else{
    for(let i=0;i<4;i++){h(12+dx+i,25+i,2,W);h(18+dx-i,25+i,2,trim)}
    p(13+dx,28,Y);p(13+dx,29,G);r(11+dx,31,side?6:10,3,id===41?K:W);h(11+dx,31,side?6:10,trim)
   }
  }else if(sport){
   h(tx+1,31,tw-2,trim);h(tx+1,32,tw-2,N);
   if(!side){
    const rows=id===46?[2,6,2,2,7]:id===47?[7,1,2,2,2]:[7,1,7,4,7];
    for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(rows[j]>>i&1)p(17-i,26+j,W);
    v(11,24,6,trim);v(20,24,6,trim)
   }
  }else if(!back){
   r(14+dx,24,4,8,W);
   for(let i=0;i<4;i++){h(11+dx+i,25+i,2,u);h(19+dx-i,25+i,2,a)}
   if([43,45,50,53].includes(id)){
    r(15+dx,26,2,5,trim);h(14+dx,25,4,trim);p(15+dx,28,W);p(12+dx,27,Y);if(id!==53||!side)h(18+dx,30,3,M)
   }else{
    h(12+dx,25,8,trim);h(13+dx,26,6,trim);h(14+dx,27,4,trim);
    if(id===49){for(let i=0;i<9;i++)h(10+i,32-i,3,i%3?Y:W)}
    else if(id===51){p(14+dx,26,W);p(17+dx,26,W);q(14+dx,27,4,4,T);p(15+dx,28,E);p(15+dx,29,J)}
    else {r(18+dx,26,2,6,trim);p(18+dx,28,W)}
   }
  }
  const arm=(x,y)=>{
   q(x,y,5,7);r(x+1,y+1,3,5,b);r(x+1,y+1,2,4,d);h(x+1,y+1,3,u);h(x+1,y+4,3,trim);
   if(sport&&id!==47)r(x+1,y+2,3,3,face);
   orb(x,y+5,5,4,face)
  };
  if(!joy&&act!=='dine'&&act!=='craftBody'&&act!=='craftLook'&&(!cook||back)){
   if(!side)arm(7+stride,24);
   arm(side?13+stride*2:20-stride,24+(stride>0?1:0))
  }
  // Store manager's canvas half-apron and advisor's emerald cape.
  if(id===53){
   h(tx+1,29,tw-2,K);r(tx+1,30,tw-2,4,N);h(tx+2,30,tw-4,B);h(tx+2,33,tw-4,T);
   if(!back){r(15+dx,26,2,4,R);h(14+dx,25,4,L);p(15+dx,27,W);r(11+dx,26,3,2,B);h(11+dx,26,3,A);p(12+dx,27,W);p(12,31,Y);p(19,31,Y)
    if(side){h(20,27,2,ha);r(21,28,2,2,K)}}
   else orb(13,28,6,5,B,A)
  }
  if(id===52){
   q(6,24,20,7,K,2);q(7,24,18,6,a);r(8,25,16,4,b);h(9,27,14,d);h(8,29,16,E);h(9,30,14,a);
   if(!back){r(11+dx,24,10,3,Y);h(12+dx,26,8,G);r(18+dx,25,3,7,G);v(18+dx,26,6,Y);r(17+dx,26,2,2,W);p(18+dx,27,G);v(15+dx,28,4,W)}
   else {h(10,26,12,Y);h(12,27,8,G)}
  }
  // Overlapping locks at the back are drawn first, then fringe and ornaments.
  c.save();if(sit)c.translate(0,1);
  function bun(x,y,w=10,z=10){orb(x,y,w,z,hb,hc);r(x+2,y+2,w-5,3,hc);h(x+3,y+1,3,hd);p(x+2,y+2,hd);h(x+2,y+z-2,w-4,ha)}
  if(id===52){
   q(3,10,26,16,K,2);q(4,11,24,14,ha);v(4,15,8,hb);v(27,15,8,hb);
   h(5,24,3,hc);h(24,24,3,hc)
  }
  if(id===37){bun(1,3);if(!side)bun(21,3)}
  if(id===41||id===49)bun(side?1:10,1,12,10);
  if(id===46){
   bun(0,5,12,11);q(0,10,7,14,K,2);q(1,11,5,12,hb);v(2,11,6,hc);h(1,19,3,hc);p(1,22,hd)
  }
  if(id===44||id===51){for(let x of [3,20]){bun(x,12,9,10);bun(x-1,18,11,9)}}
  if(id===48){for(let [x,y] of [[3,6],[6,3],[10,2],[15,1],[20,3],[23,6],[2,10],[23,10]])bun(x,y,7,8)}
  const deep=female?1:0;
  shape(4,4,24,K,[8,5,3,2,1,1,0,0,0,0,0,0,0,0,0,0,0,deep?0:1,deep?0:2,deep?0:3,deep?1:5,deep?2:7,deep?4:12]);
  shape(5,5,22,ha,[7,4,3,2,1,0,0,0,0,0,0,0,0,0,0,0,deep?0:1,deep?0:3,deep?1:5,deep?2:7,deep?4:11]);
  shape(5,5,22,hb,[7,5,3,2,1,0,0,0,0,0,0,1,1,1,1,2,2,3,6]);
  shape(6,5,19,hc,[6,3,2,1,0,0,0,0,0,1,1,2,3,5]);
  h(10,7,6,hd);h(8,8,5,hd);h(17,7,2,hd);p(7,9,hd);
  if(!back){
   if(!female&&!side){orb(4,16,5,6,face,dark);orb(23,16,5,6,face,dark)}
   const fx=side?10:6,w=side?18:20;
   shape(fx,11,w,K,[4,2,1,1,0,0,0,0,0,0,0,1,2,4,6]);
   shape(fx+1,12,w-2,dark,[3,2,1,0,0,0,0,0,0,0,1,2,4]);
   shape(fx+1,13,w-2,face,[3,2,1,0,0,0,0,0,0,1,2,4]);
   if(side){orb(9,16,5,6,face,dark);p(11,19,blush)}
   const ey=side?[20]:[10,19],mx=side?24:16;
   for(const ex of ey){
    const x=side?ex-3:ex<16?ex-1:ex+1;
    h(x,20,3,blush);
    if(id===36){p(x,21,'#a0503d');p(x+2,20,'#aa5434');p(x+3,21,'#ac5641')}
    if(act==='craftLook'&&id!==38)c.translate(0,1);
    if(joy){h(ex,16,3,K);p(ex-1,17,K);p(ex+3,17,K)}
    else if(blink)h(ex,18,3,K);
    else if(id===40){h(ex-1,17,5,K);r(ex,18,3,2,K);p(ex+1,18,W)}
    else{
     r(ex,16,3,4,K);p(ex,17,W);p(ex+2,19,ha);
     if(female)p(ex+(ex<16?-1:3),16,K);
     if([36,38,43,47,48,50].includes(id)){h(ex,14,3,hb);p(ex+(ex<16?3:-1),15,hb)}
    }
    if(act==='craftLook'&&id!==38)c.translate(0,-1);
   }
   if(joy||id===37||id===42||id===53){q(mx-2,20,4,3,D);h(mx-1,22,2,L)}
   else if(id===40||id===44||id===43)h(mx-1,21,2,D);
   else {h(mx-1,21,2,D);p(mx-2,20,D);p(mx+1,20,D)}
   if(id===45){
    q(mx-5,21,10,5,ha);q(mx-4,21,8,4,hc);h(mx-2,24,4,hd);
    for(const x of [mx-5,mx]){q(x,20,5,3,hb);h(x+1,20,3,W);p(x+1,21,W)}
    h(mx-1,22,2,K)
   }
   if([38,43,49,52].includes(id)){
    const color=id===49?O:id===52?'#1c3743':K;
    for(const ex of ey){
     const corner=id===43||id===52?1:2;
     h(ex-2+corner,14,7-corner*2,color);h(ex-2+corner,20,7-corner*2,color);
     v(ex-2,14+corner,7-corner*2,color);v(ex+4,14+corner,7-corner*2,color);
     if(corner===2)for(let x of [ex-1,ex+3])for(let y of [15,19])p(x,y,color);
     v(ex-1,16,2,W)
    }
    if(side)h(12,16,7,color);else h(14,16,4,color)
   }
   const shift=side?4:0;
   if([39,42,52].includes(id)){
    r(7+shift,10,17,4,hb);h(8+shift,12,15,hc);
    for(let x=8+shift;x<24+shift;x+=4){v(x,10,4,ha);p(x+2,14,hb)}
   }else if(id!==48){
    for(let i=0;i<4;i++){h(7+shift+i,10+i,9-i,hb);h(14+shift+i,10+i,6-i,hc)}
    h(10+shift,14,4,ha);h(12+shift,13,3,hb);h(14+shift,11,4,hc);
    if(!side){h(19,11,6,hb);h(21,12,5,hb);h(23,13,3,ha)}
   }
   if(female){v(6+shift,13,6,hb);if(!side)v(25,13,6,hb)}
   if(id===50){v(6+shift,12,5,'#bab0bf');if(!side)v(25,12,5,'#bab0bf')}
   if([39,44,49,51].includes(id)){for(let x of side?[11]:[6,25]){v(x,19,4,id===51?T:G);p(x,21,W);h(x-1,22,3,Y)}}
  }else{
   for(let i=0;i<4;i++){v(7+i*5,12+i%3,6,hb);v(10+i*4,16,4,hc)}
   h(11,19,10,hb);h(13,22,7,hb)
  }
  // Headwear and silhouettes, kept within the 32 px walking frame.
  function band(color,light,low){
   r(4,8,24,5,K);r(5,9,22,3,color);h(5,9,21,light);h(5,11,22,low);
   if(side||back){
    let x=side?5:16;
    r(x-3,10,5,9,K);r(x-2,11,3,7,color);v(x-1,12,4,light);
    orb(x-4,8,8,5,color,light)
   }
  }
  if(id===36||id===48){
   if(id===36){
    for(let x of [5,10,16,20]){const y=x===10?2:x===16?3:5;q(x,y,7,5);r(x+1,y+1,5,4,hc);h(x+1,y+1,3,hd);h(x+3,y+3,3,hb)}
    band(B,I,A);
    if(!back){for(let x of [8,12,16,20,24]){p(x,10,W);p(x+1,11,W)}}
   }else{
    r(4,9,24,4,K);r(5,10,22,2,L);h(5,10,22,Y);if(!back)r(side?21:14,10,4,2,W);
    if(back){for(let x of [5,10,15,20])bun(x,14,7,8)}
   }
  }
  if(id===37){
   band(W,Y,G);blossom(6,10,L,Y,D);
   if(!side)blossom(25,10,L,Y,D)
  }
  if(id===38){
   q(5,2,22,10,K,2);q(6,3,20,8,b);r(7,4,16,6,d);h(9,3,12,u);h(8,4,7,u);
   h(6,9,20,W);h(6,10,20,T);
   if(!back){
    let x=side?17:11;
    q(x,4,10,7,a);q(x+1,5,8,5,W);
    h(x+2,7,6,T);h(x+4,6,3,T);p(x+2,6,T);h(x+4,8,3,T)
   }
  }
  if(id===39){
   shape(4,2,24,K,[8,6,4,3,2,1,1,0,0,0]);
   shape(5,3,22,b,[7,5,3,2,1,1,0,0]);
   shape(6,4,19,d,[6,4,2,1,0,0]);
   h(10,5,6,u);h(8,6,5,u);h(5,10,22,W);
   for(let x of [9,14,19,24])diamond(x,8,I);
   if(side||back)orb(side?2:12,8,9,6,U,M)
  }
  if(id===40){
   for(let [x,y] of [[6,5],[11,3],[15,2],[21,5],[3,11]]){
    q(x,y,7,5,K);h(x+1,y+1,5,hc);h(x+2,y+2,5,hc);h(x+3,y+3,4,hc);h(x+2,y+1,3,hd)
   }
   if(!back){for(let j=0;j<4;j++){h(14+dx-j,10+j,6-j,hc);p(15+dx-j,10+j,hd)}h(10+dx,14,3,hc);p(10+dx,15,hc)}
   r(4,8,24,2,N);h(5,8,22,L);p(8,8,W);p(9,8,W);p(12,8,W)
  }
  if(id===41){
   if(back)bun(10,5,12,12);
   for(let i=0;i<7;i++){h(2+i*2,2+i,4,O);h(2+i*2,1+i,3,Y)}
   blossom(7,7,Y,W,O);blossom(11,5,L,F,D);v(4,10,6,G);v(7,10,4,G);p(4,15,Y);p(7,13,W);
   if(!back){v(side?13:8,10,6,ha);v(side?12:7,10,4,hb)}
  }
  if(id===42){
   r(12,1,4,3,K);h(13,2,2,R);
   shape(2,3,26,K,[8,5,3,2,1,0,0,1,3]);
   shape(3,4,24,b,[7,4,2,1,0,0,1]);
   shape(4,4,22,d,[7,4,2,1,0,1]);h(10,5,7,u);h(9,6,4,u);h(7,7,3,u);
   orb(5,7,7,6,W,M);h(7,9,3,L);p(8,10,L);p(8,9,W)
  }
  if(id===43||id===45){
   const wide=id===45,ox=wide?5:6;
   q(ox,2,32-ox*2,11,K,2);q(ox+1,3,30-ox*2,9,b);
   q(ox+2,3,26-ox*2,7,d);h(ox+4,3,8,u);h(ox+3,4,5,u);h(ox+6,5,8,b);
   r(ox+1,8,30-ox*2,2,wide?T:O);h(ox+1,8,30-ox*2,wide?E:Y);
   q(1,10,30,4);h(2,11,28,u);h(2,12,28,b);
   if(id===43){
    r(7,4,6,6,K);r(8,5,4,4,W);h(9,6,2,D);h(9,7,2,L)
   }else{for(let i=0;i<3;i++){r(9+i*4,6,2,2,a);p(9+i*4,6,W)}}
  }
  if(id===44){
   for(const x of side?[15]:[6,17]){
    orb(x,5,9,7,N,hd,O);r(x+2,6,5,5,N);h(x+2,6,5,B);p(x+2,7,W);p(x+3,6,W);p(x+5,9,B)
   }
   if(!side)h(15,7,2,G);else h(6,7,9,G)
  }
  if(id===46||id===47){
   if(id===47){
    r(14,1,4,3,K);h(15,2,2,R);
    shape(4,2,24,K,[10,6,4,3,2,1,1,0,0,0,0]);
    shape(5,3,22,B,[6,4,3,2,1,1,0,0,0]);
    shape(6,3,18,d,[6,4,2,1,0,0,0,0]);
    h(9,5,5,u);h(8,6,4,u);
    if(!back){let x=side?18:13;q(x,4,6,6,N);h(x+1,4,4,W);p(x+4,5,W);p(x+3,6,W);v(x+2,7,3,W);p(x+5,7,Y)}
    else orb(12,9,8,4,hb,W)
   }else{
    r(4,8,24,4,K);r(5,9,22,2,W);h(5,10,22,T);blossom(6,9,E,W,T)
   }
   if(!back){q(side?13:5,10,side?18:22,4);h(side?14:6,11,side?16:20,id===47?L:W);h(side?14:6,12,side?16:20,id===47?R:E)}
  }
  if(id===49){blossom(7,9,W,M,O);h(9,9,7,W);h(15,8,4,W)}
  if(id===50){
   q(7,3,17,7,K,2);q(8,4,15,7,hc,2);h(11,4,8,hd);h(10,5,5,hd);h(22,7,3,'#bdb2bd');v(24,8,3,'#bdb2bd');
   for(let i=0;i<4;i++){h(15+i,5+i,2,hb);h(14+i,5+i,1,hd)}
  }
  if(id===51){
   shape(4,3,24,K,[9,6,4,3,2,1,1,1]);shape(4,4,24,hc,[9,6,4,3,2,2,2]);
   for(let [x,y] of [[6,6],[10,4],[15,3],[20,5]]){q(x,y,7,7,hb,2);q(x,y,7,6,hc,2);h(x+2,y+1,3,hd);p(x+1,y+2,hd);p(x+4,y+4,hb)}
   h(10,11,5,hb);h(14,10,4,hb);h(17,9,4,hb);h(19,10,4,hc)
   blossom(6,10,E,W,T)
  }
  if(id===52){
   if(!back){
    h(8+dx,13,15,hb);v(10+dx,10,3,hc);v(17+dx,11,2,ha);p(18+dx,12,hd);
    v(7+dx,11,4,ha);p(6+dx,19,A);v(6+dx,20,2,G);h(5+dx,22,3,Y);
    if(!side){p(25,19,A);v(25,20,2,G);h(24,22,3,Y)}
   }
   h(9,8,4,hd);h(14,8,3,hd);h(18,8,2,hd);
   for(let i=0;i<4;i++){h(5+i,11-i,2,G);h(6+i,11-i,1,Y);h(6+i,13-i,2,E)}
   p(9,8,W);p(6,11,W)
  }
  if(id===53){
   // Copper forelock, padded headset, flexible microphone boom.
   for(let [x,y] of [[7,5],[12,3],[18,4]]){q(x,y,7,6,K);r(x+1,y+1,5,5,hc);h(x+1,y+1,4,hd);h(x+3,y+4,4,hb)}
   h(11,3,10,K);h(10,4,12,N);h(12,4,7,B);h(9,5,3,K);h(20,5,3,K);
   for(const x of side?[6]:[5,26]){
    const n=x<16?1:-1;
    for(let i=0;i<5;i++)h(x+n*i-1,10-i,3,K);
    v(x-1,10,6,K);v(x,10,6,N);v(x+1,10,6,K);
    for(let i=0;i<3;i++)p(x+n*i,10-i,A);
    orb(x-3,13,7,9,N,B);q(x-2,15,5,5,B);r(x-1,16,3,3,T);h(x-1,16,3,E);p(x,17,I)
   }
   if(!back){
    const adjust=side?6:0;
    h(6,21,2+adjust,K);h(7+adjust,22,4,K);p(10+adjust,21,K);
    orb(9+adjust,20,5,4,N,A)
   }
  }
  c.restore();
  if(!back&&!joy&&!eating&&!cook&&act!=='dine'){
   const x=side?12:4,y=25+stride;
   if(id===52){
    q(x,y,10,11);r(x+1,y+1,8,9,O);r(x+2,y+1,6,8,W);orb(x+2,y-1,6,4,T,J);h(x+3,y+4,4,T);h(x+3,y+6,3,B);p(x+7,y+6,A);
    q(x-1,y+4,4,5);r(x,y+5,2,3,face)
   }
   if(id===42){
    orb(x,y-1,7,11,b,F);r(x+1,y,5,7,I);r(x+2,y+1,3,5,A);p(x+3,y+8,W);h(x+2,y+2,3,L);p(x+3,y+3,L);p(x+3,y+2,W)
   }
   if(id===43||id===44){
    q(x,y,9,10);r(x+1,y+1,7,8,id===43?W:U);h(x+2,y+2,5,id===43?R:W);h(x+2,y+4,4,id===43?B:I);h(x+2,y+6,4,id===43?T:M);
    if(id===43)r(x+3,y+7,4,2,A)
   }
   if(id===45){
    const x=side?14:10;
    q(x,28,13,7);r(x+1,29,11,5,N);orb(x+4,27,7,8,B,I);r(x+6,30,3,3,K);p(x+6,30,W);h(x+1,29,2,Y)
   }
   if(id===46){
    const j=side?5:0;
    for(let i=0;i<11;i++){const ax=j+3+Math.floor(i/2);h(ax,y-4+i,3,K);p(ax+1,y-4+i,i<7?W:R)}
    for(let [a,b,col] of [[0,-9,K],[1,-8,T],[2,-7,W]]){shape(j+a,y+b,10-2*a,col,a===0?[3,2,1,0,0,0,0,0,1,2,3]:a===1?[2,1,0,0,0,0,0,1,2]:[1,0,0,0,0,0,1])}
    for(let i=0;i<3;i++)for(let k=0;k<3;k++)p(j+3+2*i,y-6+2*k,A)
    h(j+3,y-8,3,Y);r(j+7,y+6,2,2,face)
   }
   if(id===47){
    orb(x,y+2,9,8,O,G);orb(x,y,7,7,W,M);h(x+2,y+1,3,L);h(x+2,y+5,3,L);p(x+1,y+2,R);p(x+5,y+4,R)
   }
   if(id===48){
    orb(x-2,y-1,11,11,'#ed732f',G);h(x-1,y+4,9,'#803441');v(x+3,y,9,'#803441');
    v(x,y+3,3,'#803441');v(x+6,y+3,3,'#803441');h(x+1,y+1,2,Y)
   }
   if(id===50){orb(18+dx,26,5,5,G,Y);p(20+dx,28,R)}
   if(id===51){r(13+dx,31,6,2,T);h(15+dx,31,2,Y)}
  }
  if(joy){
   for(const x of [5,22]){q(x,22,5,8);r(x+1,23,3,6,d);orb(x,21,5,5,face,W)}
  }
  if(cook)itamaeHands(c,side,back,step,d,u,face);
  if(eating&&!back){
   const x=side?20:12,y=26-step*4;
   q(x-1,y-1,10,6);q(x,y,8,4,W);q(x,y,8,3,L);h(x+2,y,2,M);
   orb(x-4,y+1,5,5,face,W);if(!side)orb(x+6,y+1,5,5,face,W)
  }
  c.restore()
 }
 globalThis.person=function(ctx,x,y,id,dir='down',act='idle',t=0){
  if(!Number.isInteger(id)||id<36||id>=36+cast.length)return previousPerson(ctx,x,y,id,dir,act,t);
  const side=dir==='left'||dir==='right',back=dir==='up',clock=t+id*.31;
  const step=act==='walk'?Math.floor(clock*9)&3:act==='cook'?cookPose(clock):act==='eat'?Math.floor(clock*2.4)&1:0;
  const blink=clock%3.97<.145&&act!=='happy',
   bob=act==='walk'?-(step%2):act==='happy'?-(Math.floor(clock*5)%2):act==='cook'?cookLean(step):Math.floor(clock*1.45)%2;
  draw(ctx,x-16,y-38,32,38,[id,dir,act,step,+blink,bob].join('/'),()=>{
   if(dir==='left'){c.translate(32,0);c.scale(-1,1)}
   paint(id,side,back,act,step,blink,bob)
  })
 };
 // 24 × 24 icons, drawn once at native size.
 const icons={
  office(){
   // A beckoning calico shopkeeper, golden bell and checklist.
   q(2,12,16,12,K,3);q(3,13,14,10,M,2);q(4,14,11,8,W,2);
   q(3,4,17,12,K,3);q(4,5,15,10,W,2);
   for(let i=0;i<6;i++){
    h(3,i+1,i+2,K);h(18-i,i+1,i+2,K);
    if(i>0){h(4,i+1,i,G);h(18-i,i+1,i,N)}
    if(i>1){h(4,i+2,i-1,F);h(19-i,i+2,i-1,F)}
   }
   r(4,7,3,2,G);r(16,6,3,3,N);p(16,6,W);p(6,7,W);
   r(8,8,2,3,K);r(13,8,2,3,K);p(8,8,W);p(13,8,W);
   r(5,11,3,1,L);r(15,11,3,1,L);p(11,11,D);h(9,12,2,K);h(12,12,2,K);p(11,13,R);
   h(6,15,11,R);h(6,16,11,D);orb(7,15,6,6,G,Y);p(9,16,W);h(9,18,2,O);p(10,19,O);
   orb(0,10,6,10,M,W);r(1,12,4,4,W);v(2,11,2,S);v(4,11,2,S);h(1,14,4,P);
   q(13,12,11,12,K,2);r(14,13,9,10,T);r(15,14,7,8,W);orb(15,11,7,4,G,Y);
   h(16,16,5,B);h(16,18,3,T);h(16,20,4,T);
   diamond(21,5,Y)
  },
  press(){
   q(0,6,22,16,K,2);q(1,7,20,14,'#998996');r(2,8,2,12,'#dfd8c7');h(3,21,16,K);
   q(3,2,21,20,K,2);r(4,3,19,16,W);r(4,18,19,3,'#ded3c6');r(4,18,17,2,W);
   r(5,4,17,4,D);r(5,4,17,3,L);h(6,4,8,'#ff9971');
   for(let x of [7,10,13,17,19])r(x,5,2,2,W);
   r(5,9,9,7,B);r(6,10,7,5,A);r(10,10,2,2,Y);h(6,14,7,T);h(6,13,5,T);h(7,12,3,T);p(8,11,W);
   for(let y of [9,11,13,15])h(15,y,y===15?5:7,y===9?N:'#786579');
   h(5,17,8,'#675161');h(15,17,6,'#a2847a');v(21,17,3,'#eadabe');h(4,20,17,'#cec4bb')
  },
  talent(){
   q(2,3,17,19,K,2);r(3,4,15,16,O);r(3,4,14,15,G);r(4,5,12,14,W);
   orb(6,1,9,5,B,I);r(9,2,3,2,W);
   for(let [x,y] of [[4,8],[10,8],[7,7]])orb(x,y,6,6,W,W);
   r(6,10,8,5,W);h(6,13,8,R);v(8,11,2,P);v(11,11,2,P);h(7,15,5,K);h(5,17,9,T);
   for(let i=0;i<5;i++)q(15+i,14+i,5,5,K);
   for(let i=0;i<5;i++)r(16+i,15+i,2,2,i===3?Y:L);
   orb(9,8,12,12,T,E);q(11,10,8,8,B,2);q(11,10,7,7,A,2);h(13,11,3,I);v(12,12,3,W);p(13,12,W);p(16,15,I)
  },
  mic(){
   for(let i=0;i<12;i++){h(1+i,21-i,5,K);h(1+i,20-i,6,K);h(2+i,20-i,3,B);p(3+i,20-i,A)}
   h(2,22,3,K);h(3,19,2,I);
   orb(9,1,13,13,N,B);q(10,2,11,10,B,2);q(11,2,9,7,A,2);h(13,2,5,I);
   for(let x of [12,14,16,18])for(let j=0;j<3;j++)p(x+(j%2),4+j*2,B);
   for(let i=0;i<6;i++)h(i+13,i+6,3,0===i?I:B);
   q(4,9,12,9,K,2);q(5,10,10,7,D);r(5,10,10,6,L);h(6,10,7,F);h(6,11,8,W);v(7,12,3,W);v(10,12,2,W);v(13,12,2,W);h(11,14,2,W);
   diamond(4,5,Y);diamond(20,16,G)
  },
  ad(){
   q(6,12,7,11,K);r(7,13,4,9,N);r(7,14,2,7,B);h(7,20,4,A);
   q(1,8,8,8,K,2);r(2,9,6,6,R);r(3,9,4,4,L);h(3,9,3,F);
   for(let i=0;i<5;i++){r(6+i*2,8-i,4,8+2*i,K);r(6+i*2,9-i,3,6+2*i,P)}
   for(let i=0;i<5;i++){r(6+i*2,9-i,3,5+2*i,W);h(6+i*2,10-i,2,M)}
   v(7,9,6,B);v(9,8,8,A);
   orb(14,2,7,19,D,F);r(15,4,3,13,L);v(15,5,11,'#ffab70');q(17,6,3,10,K);v(18,7,8,D);v(18,8,4,R);
   h(21,10,3,Y);h(21,11,3,O);h(21,5,2,O);p(23,4,G);h(21,16,2,O);p(23,17,G);diamond(7,4,Y)
  },
  vip(){
   for(let i=0;i<7;i++){
    h(11-i,4+i,2+i*2,K);if(i>0)h(12-i,4+i,2*i,Y);
    h(1,6+i,i+1,K);h(22-i,6+i,i+1,K);
    if(i>0){h(2,6+i,i,Y);h(22-i,6+i,i,Y)}
   }
   for(let i=0;i<6;i++){h(1+(i>>1),11+i,22-2*(i>>1),K);h(2+(i>>1),11+i,20-2*(i>>1),G)}
   h(3,11,18,Y);h(4,12,16,Y);h(4,15,16,O);
   for(let x of [0,19])orb(x,4,5,5,G,Y);
   orb(9,1,6,6,G,Y);p(11,3,W);
   orb(3,16,18,5,G,Y);h(5,19,14,O);
   for(let x of [6,11,16])h(x,17,2,W);
   orb(8,9,8,8,D,L);q(10,10,4,6,L);h(11,10,2,F);p(10,11,W);
   for(let x of [5,17]){v(x,12,2,B);p(x,12,I)}
  },
  posts(){
   q(4,0,16,24,K,2);q(5,1,14,22,N,2);r(5,3,14,17,B);
   for(let j=0;j<6;j++)h(6,3+j,12,[U,'#b184ce','#9c96df','#88b8e6',A,I][j]);
   r(6,9,12,10,A);h(8,10,8,I);h(8,12,7,I);r(8,17,8,1,E);h(9,1,6,A);h(11,21,2,W);
   q(2,6,15,10,K,2);q(3,7,13,8,W);h(4,14,3,W);r(5,15,4,2,K);h(5,15,2,W);p(5,16,W);p(5,17,K);
   for(let x of [6,10]){q(x,8,4,4,R);h(x+1,8,2,L)}
   h(7,10,6,L);h(7,11,6,L);h(8,12,4,R);h(9,13,2,R);p(7,9,F);
   diamond(20,5,Y);diamond(3,20,M)
  }
 };
 globalThis.iconArt=function(ctx,x,y,type){
  if(!Object.hasOwn(icons,type))return previousIcon(ctx,x,y,type);
  draw(ctx,x-12,y-12,24,24,'pressKit/'+type,icons[type])
 }
})();
