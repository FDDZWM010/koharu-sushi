// 回转台。每格是一段直线或相切的四分之一圆，先在俯视坐标描边，再压成像素透视。
;(()=>{
  'use strict';
  const X=x=>80+32*x, Y=z=>97+20*z, ink='#382133';
  const canvas=(w,h)=>{
    if(typeof document==='undefined')return new OffscreenCanvas(w,h);
    const c=document.createElement('canvas');c.width=w;c.height=h;return c
  };
  const mod=(n,m)=>(n%m+m)%m;
  function segment(route,i){
    const [x,z]=route[i],p=route[(i+route.length-1)%route.length],q=route[(i+1)%route.length],
      a=p[0]-x,b=p[1]-z,c=q[0]-x,d=q[1]-z;
    return {x,z,a,b,c,d,turn:a!==-c||b!==-d}
  }
  // Distance in unprojected tiles, with round caps at either end of the segment.
  function dist({a,b,c,d,turn},u,v){
    if(!turn){
      const t=Math.min(.5,Math.max(-.5,c*u+d*v));
      return Math.sqrt((u-c*t)**2+(v-d*t)**2)
    }
    const x=.5-u*a-v*b, y=.5-u*c-v*d;
    if(x>=0&&y>=0)return Math.abs(Math.sqrt(x*x+y*y)-.5);
    return Math.sqrt(Math.min(x*x+(y-.5)**2,y*y+(x-.5)**2))
  }
  // Eight scrolling frames, four articulated links per tile. The stroke and the plates
  // share a half-cell radius at bends, including the inside of concave turns.
  const atlas=new Map();
  function links(seg){
    const {a,b,c,d,turn}=seg,key=[a,b,c,d].join();
    if(atlas.has(key))return atlas.get(key);
    const sheet=canvas(8*32,20),g=sheet.getContext('2d'),image=g.createImageData(256,20),
      pixels=new Uint32Array(image.data.buffer);
    for(let j=0;j<20;j++)for(let i=0;i<32;i++){
      const u=(i+.5)/32-.5, v=(j+.5)/20-.5, r=20*dist(seg,u,v);
      if(r>=5.85)continue;
      const t=turn?Math.atan2(.5-u*a-v*b,.5-u*c-v*d)*2/Math.PI:.5+c*u+d*v;
      for(let f=0;f<8;f++){
        const line=mod(t*32-f,8),w=turn?.91:c?1:1.55;
        let color=line<w?0x6b606a:line<2*w?0xe9e4d8:r>5?0xe2dad2:r>4?0xa39a99:0xbdbaba;
        pixels[j*256+i+f*32]=rgb(color)
      }
    }
    g.putImageData(image,0,0);atlas.set(key,sheet);return sheet
  }
  function rgb(c){return 0xff000000|(c&255)<<16|c&0xff00|c>>>16}
  function cedar(d,x,y){
    if(d<6)return 0xa49e9d;
    if(d<7)return 0xfff2d4;
    if(d<8.4)return 0x605057;
    if(d<9.4)return 0xe8a34e;
    if(d<10.3)return 0xffde7e;
    if(d<11.1)return 0xffcf66;
    if(d<12.7)return mod(x-2*y,35)<10?0xffe69a:0xffcf6e;
    if(d<13.7)return 0xffdf8b;
    if(d<14.7)return 0xb6502e;
    return 0x3b1f31
  }
  function cabinet(x,depth){
    const stripe=mod(x,10);
    return depth>=11?0x3c1f30:depth===10?0xdb6f39:depth>=8?0x6f2a29:depth<2?0x612631:
      stripe===0?0x854c33:stripe<=2?0xffe8af:0xdeb476
  }
  function tile(x,y){
    const u=mod(x,32),v=mod(y-7,20);
    return u===0||v===0?0x948d92:v===1||u===1?0xe0dfd7:(Math.floor(x/32)+Math.floor((y-7)/20))%2?0xc3c4c2:0xcac9c5
  }
  // Cache finite stroke footprints by turn type. Edited layouts can reuse these stamps.
  const patterns=new Map();
  function stroke(seg){
    const key=[seg.a,seg.b,seg.c,seg.d].join();
    if(patterns.has(key))return patterns.get(key);
    const stamp=new Float32Array(84*52);
    for(let j=-26;j<26;j++)for(let i=-42;i<42;i++){
      stamp[(j+26)*84+i+42]=20*dist(seg,(i+.5)/32,(j+.5)/20)
    }
    patterns.set(key,stamp);
    return stamp
  }
  // Recruits can share a chef skin but are never active stations.
  const cooks=s=>(s.people||[]).filter(p=>!p.candidate&&(p.uid<0||p.cookId!=null||p.id>=24&&p.id<=29||p.id>=36&&p.id<=41));
  function kitchen(s){
    const segments=s.route.map((_,i)=>segment(s.route,i)),ix=segments.map(p=>X(p.x)),iy=segments.map(p=>Y(p.z));
    const left=Math.min(...ix)-48,top=Math.min(...iy)-34,
      width=Math.max(...ix)+48-left,height=Math.max(...iy)+52-top;
    const base=canvas(width,height),g=base.getContext('2d'),
      image=g.createImageData(width,height),pixels=new Uint32Array(image.data.buffer),
      distance=new Float32Array(width*height).fill(50),interior=new Uint8Array(width*height);
    for(const [x,z] of s.inside){
      for(let j=Y(z)-10-top;j<Y(z)+10-top;j++){
        const k=j*width+X(x)-16-left;
        interior.fill(1,k,k+32)
      }
    }
    for(const seg of segments){
      const xx=X(seg.x)-left,yy=Y(seg.z)-top;
      seg.links=links(seg);
      const stamp=stroke(seg);
      for(let j=0;j<52;j++){
        const origin=xx-42+width*(yy+j-26);
        for(let i=0;i<84;i++){
          const k=origin+i,d=stamp[j*84+i];
          if(d<distance[k])distance[k]=d
        }
      }
    }
    for(let i=0;i<width;i++){
      let depth=100;
      for(let j=0;j<height;j++){
        const k=i+j*width,d=distance[k],x=i+left,y=j+top;
        if(d<16.4){pixels[k]=rgb(cedar(d,x,y));depth=0;continue}
        depth++;
        if(interior[k]){
          const floor=tile(x,y);
          pixels[k]=rgb(depth===1?0x53404a:depth===2?0x8b8383:depth<6?0x999595:floor);
        }else if(depth<=12){
          const exposed=distance[k-width*depth-1]>=16.4||distance[k-width*depth+1]>=16.4;
          pixels[k]=rgb(exposed?0x392035:cabinet(x,depth))
        }else if(depth<17)pixels[k]=depth<15?0x55361f5b:0x30361f5b;
      }
    }
    g.putImageData(image,0,0);g.translate(-left,-top);
    const occupied=new Set(s.inside.map(([x,z])=>x+','+z)),has=(x,z)=>occupied.has(x+','+z);
    const chefs=new Map(cooks(s).map(p=>[Math.floor(p.x)+','+Math.floor(p.z),p.dir||'down']));
    const chef=(x,z)=>chefs.has(x+','+z);
    const bg=decor(g);
    // Winding detects the serving side even if the two lanes are paired back to back.
    const winding=Math.sign(segments.reduce((n,p)=>n+p.x*p.d-p.z*p.c,0));
    // A continuous section of the outward-facing guest counter gets its own tea set.
    for(const seg of segments){
      const {x,z,c,turn}=seg,xx=X(x),yy=Y(z);
      if(turn)continue;
      if(c){
        const outward=-winding*c;
        if(!outward)continue;
        if(outward===1&&mod(x,4)===1){
          bg.drawer(xx,yy+17)
        }
        if(x%2===0){
          bg.cup(xx-5,yy+(outward<0?-9:16));
          if(outward<0)bg.chopsticks(xx+5,yy-10)
        }
      }else if(z%2===1){
        const outward=winding*seg.d;
        if(outward)bg.soy(xx+outward*20,yy+4)
      }
    }
    const free=(x,z)=>has(x,z)&&!chef(x,z);
    // Reserve the central passage. A compact refrigerated display fills
    // longer islands, leaving the selected workstation unobstructed.
    for(const [x,z] of s.inside){
      if(!free(x,z)||free(x-1,z))continue;
      let n=1;
      while(free(x+n,z))n++;
      if(n<3||!has(x+1,z-1)||!has(x+1,z+1))continue;
      if(has(x+1,z-2)&&z%3!==1)continue;
      // Centre the case in the longest unobstructed opening. Do not project
      // its glass over a neighbour's worktop or across a concave border.
      let middle=-1,cost=Infinity;
      for(let a=x;a<x+n-1;a++){
        if(!has(a,z-1)||!has(a,z+1)||!has(a+1,z-1)||!has(a+1,z+1))continue;
        if(chef(a,z+1)||chef(a+1,z+1)||chef(a,z-1)||chef(a+1,z-1))continue;
        const score=Math.abs((x+(n-1)/2)-(a+.5));
        if(score<cost){cost=score;middle=a}
      }
      if(cost===Infinity)continue;
      const xx=X(middle)-11,yy=Y(z)-6;
      bg.steel(xx,yy+2,54,14);
      bg.caseBox(xx+2,yy-1,50,15)
    }
    const upper=s.tier>1?raisedDeck(s,segments,distance,g,left,top,width,height):null;
    return {base,left,top,segments,upper}
  }
  function decor(ctx){
    function rect(x,y,w,h,c){
      ctx.fillStyle=c;ctx.fillRect(Math.floor(x),Math.floor(y),w,h)
    }
    function rim(x,y,w,h,c){
      rect(x+2,y,w-4,h,c);rect(x+1,y+1,w-2,h-2,c);rect(x,y+2,w,h-4,c)
    }
    function drawer(x,y){
      rim(x-12,y,24,9,ink);rim(x-11,y+1,22,7,'#be3934');
      rect(x-9,y+2,18,1,'#fc8551');rect(x-6,y+4,12,1,'#ffc670');
      rect(x-6,y+5,12,1,'#7b242a')
    }
    function cup(x,y){
      rect(x-4,y-8,8,9,ink);rect(x-3,y-7,6,7,'#468676');rect(x-2,y-6,2,5,'#8ac595');
      rect(x-3,y-8,6,2,'#d0ec9b');rect(x-2,y-8,4,1,'#667c32')
    }
    function chopsticks(x,y){
      for(let j=-1;j<=1;j++){
        rect(x+j*3,y-15+Math.abs(j),2,13,'#622e26');rect(x+j*3,y-13,1,9,'#ffc36c')
      }
      rect(x-5,y-8,10,9,ink);rect(x-4,y-7,8,7,'#ce4830');rect(x-3,y-7,2,6,'#ff8a4c');
      rect(x-4,y-3,8,1,'#f0a557')
    }
    function soy(x,y){
      rim(x-5,y-8,10,9,ink);rim(x-4,y-7,8,7,'#762936');
      rect(x-3,y-5,6,3,'#ffdb8d');rect(x-3,y-9,6,2,ink);rect(x-4,y-10,8,2,ink);
      rect(x-3,y-10,6,1,'#fa603a');rect(x-3,y-7,2,2,'#f98053')
    }
    // Stainless trim and a two-tone undercut make the board look solid.
    function steel(x,y,w,h){
      rim(x,y,w,h,ink);rect(x+1,y+1,w-2,h-2,'#70626b');
      rect(x+1,y+1,w-2,h-5,'#ebece3');
      rect(x+2,y+2,w-4,h-7,'#bfc3c0');
      rect(x+1,y+1,w-2,1,'#fff9df');
      rect(x+2,y+h-3,w-4,2,'#a19c99');
      rect(x+2,y+h-3,2,2,'#d5d2bf');
      rect(x+(w>>1)-3,y+h-3,6,1,'#5e5357')
    }
    function tub(x,y){
      // Rice grains, a cedar barrel, two brass bindings and the rice paddle.
      rim(x-9,y-7,18,11,ink);rim(x-8,y-6,16,9,'#bc7447');
      for(let j=-6;j<=6;j+=3)rect(x+j,y-2,1,5,'#85412b');
      rect(x-8,y+1,16,1,'#ffc974');rect(x-7,y+2,4,1,'#ffce75');
      rim(x-9,y-8,18,7,'#643538');rim(x-8,y-8,16,6,'#f5b864');
      rect(x-7,y-7,14,4,'#79503d');rect(x-6,y-7,12,4,'#fbefe1');
      rect(x-5,y-8,8,3,'#fffde9');
      for(const i of [-4,-1,2,4])rect(x+i,y-6+(i&1),2,1,'#f0d798');
      rect(x+3,y-9,4,4,'#894638');rect(x+4,y-10,2,4,'#ffdf8c');
      rect(x+5,y-12,3,3,'#683a32');rect(x+6,y-12,1,4,'#ffe38b')
    }
    function fillet(x,y,wide){
      const n=wide?4:3,l=x-2*n;
      rim(l-2,y-5,n*4+4,10,'#3b5761');rim(l-1,y-4,n*4+2,8,'#f2fff0');
      rect(l,y-2,n*4,5,'#597242');
      for(let i=0;i<n;i++){
        const p=l+4*i;
        rect(p,y-3,4,6,i<2?'#ae2a39':'#be492f');
        rect(p+1,y-4,3,6,i<2?'#e54c56':'#ff8641');
        rect(p+1,y-3,1,2,i<2?'#ffaea1':'#fff1af');
        rect(p+2,y-1,2,1,i<2?'#fa7976':'#ffdb8f')
      }
      if(wide){
        // A small bamboo leaf garnish.
        for(const d of [-1,1]){
          rect(x+d*11,y-4,1,7,'#467236');rect(x+d*12,y-3,1,4,'#7fa94c');
          rect(x+d*10,y-1,1,3,'#93c856');rect(x+d*13,y-4,1,2,'#336a41')
        }
      }
    }
    function board(x,y,w,h){
      steel(x,y,w,h);
      rect(x+2,y+1,w-4,h-5,'#9f592e');
      rect(x+2,y+1,w-4,h-7,'#fac977');
      rect(x+3,y+1,w-6,1,'#fff2b1');
      for(let j=3;j<h-7;j+=3){
        const off=(j*7)%(w-11);
        rect(x+3+off,y+j,5,1,'#ecac55');rect(x+4+off,y+j+1,4,1,'#ffdb86')
      }
      // The board centre remains clear for the animated knife and sushi.
      const a=x+w-7,b=y+h-10;
      rect(a,b+1,4,2,'#61833d');rect(a+1,b,2,2,'#a2cb48');rect(a+2,b,1,1,'#def084');
      rect(x+3,b+1,1,2,'#af6b3c')
    }
    function caseBox(x,y,w,h){
      rim(x,y,w,h,ink);rect(x+2,y+2,w-4,h-5,'#46837c');rect(x+3,y+3,w-6,h-7,'#b1e2cb');
      const count=Math.max(2,Math.round((w-6)/13)),rows=h>=21?3:2,
        colors=['#ff673b','#c53a40','#f0b734','#fbd7b1','#79aa31','#ef8062','#952432','#fb9339'];
      for(let i=0;i<count;i++){
        const l=x+3+Math.floor((w-6)*i/count),r=x+3+Math.floor((w-6)*(i+1)/count);
        rect(l+1,y+4,r-l-1,h-9,'#fff4df');
        for(let j=0;j<rows;j++){
          const top=y+4+Math.floor((h-8)*j/rows),size=Math.floor((h-9)/rows);
          rect(l+2,top,r-l-3,size,colors[i%colors.length]);rect(l+2,top,r-l-4,1,'#ffffff70');
          rect(l+4,top+1,1,size-1,'#ffffff70');rect(l+5,top+2,1,1,'#ffebbb95')
        }
      }
      rect(x+2,y+3,w-4,3,'#ffffff65');rect(x+1,y+h-4,w-2,2,'#657585');
      rect(x,y+Math.floor(h/2),w,1,'#4a475b');
      for(let xx of [x+2,x+Math.floor(w/2),x+w-3])rect(xx,y+2,1,h-5,'#4a475b');
      for(let xx=x+8;xx<x+w-6;xx+=26)for(let k=0;k<6;k++)rect(xx-k,y+k+3,2,1,'#ffffff45')
    }
    return {drawer,cup,soy,chopsticks,steel,tub,fillet,board,caseBox}
  }
  // One 64x40 projected plot. The layout editor uses the same station on an
  // unprojected 64x64 square. Body and serving ware never borrow a neighbour.
  const worktops=new Map();
  function postArt(dir,square){
    const key=dir+Number(square);
    if(worktops.has(key))return worktops.get(key);
    const h=square?64:40,side=dir==='right'||dir==='left',back=dir==='up';
    const bench=canvas(64,h),c=bench.getContext('2d'),b=decor(c);
    const y=square?43:24,feet=square?54:39;
    // Give the apron its own space behind the block. The fish well faces the
    // cook's right. The rice paddle points toward the left hand.
    let x=32,m=feet;
    const mark=(x,y,w,h)=>{
      c.fillStyle='#5b4854';c.fillRect(x,y,w,h);
      for(let r=0;r<h;r+=2)for(let i=0;i<w;i+=2){
        c.fillStyle=(i+r)%4?'#fffcea':'#605068';c.fillRect(x+i,y+r,2,2)
      }
    };
    if(side){
      if(dir==='left'){c.translate(64,0);c.scale(-1,1)}
      x=dir==='left'?43:21;m=square?48:39;
      const a=square?16:11,q=square?31:22;
      b.steel(28,1,35,h-2);
      b.board(28,a,35,q);
      mark(49,a+2,10,6);
      b.fillet(square?46:53,h-7,false);
      c.save();
      if(!square){c.translate(0,3);c.scale(1,.8);b.tub(50,10)}
      else b.tub(46,13);
      c.restore()
    }else{
      const y0=back?1:y,depth=back?(square?27:26):h-y0;
      b.steel(1,y0,62,depth);
      b.board(18,y0,28,depth);
      mark(back?38:20,y0+2,back?6:8,6);
      if(back){
        x=28;m=square?59:39;
        b.tub(54,14);b.fillet(10,8,false)
      }else{
        b.tub(10,y0+8);b.fillet(54,y0+7,false)
      }
    }
    const u={bench,x,y:m,side,back,sx:square?1.23:1.22,sy:square?1.24:1};
    worktops.set(key,u);return u
  }
  function post(ctx,x,y,w,h,id,dir,t,job,square){
    const a=postArt(dir,square),height=square?64:40;
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.translate(x-w*.5,y-h*.5);ctx.scale(w/64,h/height);
    ctx.beginPath();ctx.rect(0,0,64,height);ctx.clip();
    const person=pass=>{
      ctx.save();ctx.translate(a.x,a.y);ctx.scale(a.sx,a.sy);
      craftPerson(ctx,0,0,id,dir,t,job,pass);ctx.restore()
    };
    if(!a.back&&!a.side)person('body');
    ctx.drawImage(a.bench,0,0);
    if(a.side)person('body');
    const grip=craftGrip(dir);
    if(!square&&!a.side&&!a.back){
      ctx.save();
      for(let j=-1;j<=1;j++){
        const n=mod(Math.floor(t*6+j*4),11);
        ctx.fillStyle='rgba(255,254,235,'+(.067*(11-n))+')';
        for(let i=0;i<4;i++)ctx.fillRect(10+j*4+Math.round(Math.sin((n+i)*.8+j)),24-n-i,2,1)
      }
      ctx.restore()
    }
    person('hands');
    if(a.back)person('body');
    ctx.restore();
    return {x:x+((a.x-32)+a.sx*grip.x)*w/64,y:y+((a.y-height*.5)+a.sy*grip.y)*h/height}
  }
  globalThis.postMini=function(ctx,x,y,size,id,dir,t,job){
    return post(ctx,x,y,size,size,id,dir,t,job,true)
  };
  globalThis.drawWorkPost=function(ctx,x,y,id,dir,t,job){
    return post(ctx,x,y,32,20,id,dir,t,job,false)
  };
  // The express deck stays inside the rail footprint at this projection.
  // Use the same precise contour as the timber countertop, with an open
  // glass channel so food on the lower deck is still visible at vertical runs.
  const deckRise=5;
  function raisedDeck(s,segments,distance,g,left,top,width,height){
    const premium=s.tier>=3;
    const deck=canvas(width,height),d=deck.getContext('2d'),im=d.createImageData(width,height),
      bits=new Uint32Array(im.data.buffer);
    const tint=premium?0x37315c:0x17566d,gleam=premium?0xfff4b7:0xc0fff5,
      dark=premium?0x391d39:0x172840,rail=premium?0xe69237:0x2ca7b2;
    const rgba=(c,a)=>rgb(c)&0xffffff|a<<24;
    for(let j=0;j<height-deckRise+4;j++)for(let i=0;i<width;i++){
      const k=i+j*width,u=k+deckRise*width,r=distance[u],x=i+left,y=j+top;
      if(r>11)continue;
      // A north-south run is directly above the ordinary belt. Widen this
      // pane and thin the reflected rim to preserve the fish beneath it.
      const pane=Math.min(1,.8*Math.abs(distance[u+1]-distance[u-1]));
      const twinkle=mod(x+2*y,54),glint=twinkle<3||(twinkle>=6&&twinkle<7);
      const inner=r-2.35*pane;
      if(inner<2.85)bits[k]=rgba(glint?gleam:tint,glint?58:130-pane*84);
      else if(inner<3.95)bits[k]=rgba(gleam,242-pane*54);
      else if(inner<4.95)bits[k]=rgba(glint?gleam:rail,245-pane*52);
      else if(inner<5.8)bits[k]=rgba(dark,207-pane*52);
      else if(distance[u-width]<5.8)bits[k]=rgba(rail,190);
      else if(distance[u-2*width]<5.8)bits[k]=rgba(dark,142);
      else if(distance[u-4*width]<5.8)bits[k]=rgba(dark,52);
    }
    d.putImageData(im,0,0);
    const posts=[],signals=[];
    // The plate plane splits the post from its top cap. Pillars are on the
    // curb, behind ordinary sushi. No pillar ever crosses the express lane.
    const post=(x,y,horizontal)=>{
      const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
      const base=y+(horizontal?7:1),head=y-deckRise+(horizontal?4:0);
      fill(x-4,base-2,9,5,ink);fill(x-3,base-1,7,3,premium?'#d18a43':'#667388');
      fill(x-2,head,5,base-head,ink);fill(x-1,head,3,base-head,premium?'#ba6b41':'#7297aa');
      fill(x-1,head,1,base-head,premium?'#ffe4a2':'#d2e9ef');
      fill(x-1,head+5,3,2,premium?'#ffe28b':'#50ece2');
      posts.push([x,head,horizontal])
    };
    for(const p of segments){
      if(p.turn)continue;
      const xx=X(p.x),yy=Y(p.z);
      if(p.c){
        if(mod(p.x,3)===1)post(xx,yy,true);
        if(mod(p.x,2)===0)signals.push([xx,yy-deckRise,p.c,0]);
      }else{
        if(mod(p.z,3)===2){post(xx-11,yy,false);post(xx+11,yy,false)}
        if(mod(p.z,3)===0)signals.push([xx,yy-deckRise,0,p.d]);
      }
    }
    d.translate(-left,-top);
    for(const [x,y,horizontal] of posts){
      const w=horizontal?9:5,h=horizontal?4:5,xx=x-(w>>1),yy=y-(horizontal?0:2);
      d.fillStyle=premium?'#45233d':'#222a43';d.fillRect(xx,yy,w,h);
      d.fillStyle=premium?'#fd9d32':'#56b2c6';d.fillRect(xx+1,yy+1,w-2,h-2);
      d.fillStyle=premium?'#fff794':'#c7fffa';d.fillRect(xx+1,yy+1,horizontal?5:2,1);
      if(horizontal){
        d.fillStyle=premium?'#fffde6':'#efffff';d.fillRect(x+1,y+1,2,2)
      }
    }
    return {deck,signals,premium}
  }
  // Arrow stamps have four directions, two finishes and four distinct light states.
  const chevrons=new Map();
  function signalStamp(premium,dx,dz,phase){
    const id=(premium?32:0)+(dx+2*dz+2)*4+phase;
    if(chevrons.has(id))return chevrons.get(id);
    const stamp=canvas(21,21),ctx=stamp.getContext('2d');
    for(let i=0;i<3;i++){
      const bright=phase===i;
      const u=10+dx*(i-1)*5,v=10+dz*(i-1)*5;
      ctx.fillStyle=premium?'#42233ee8':'#103857e4';
      for(let h=-2;h<=2;h++){
        const a=2-Math.abs(h);
        ctx.fillRect(u+dx*a+h*dz-1,v+dz*a+h*dx-1,3,3)
      }
      ctx.fillStyle=premium?(bright?'#ffffe7':'#ffb738'):(bright?'#ffffff':'#54f2e6');
      for(let h=-2;h<=2;h++){
        const a=2-Math.abs(h);
        ctx.fillRect(u+dx*a+h*dz,v+dz*a+h*dx,1,1)
      }
    }
    chevrons.set(id,stamp);return stamp
  }
  function expressSignals(ctx,k,t){
    const {deck,signals,premium}=k.upper;
    ctx.drawImage(deck,k.left,k.top);
    const phase=Math.min(3,mod(Math.floor(t*(premium?8:6)),5));
    for(const [x,y,dx,dz] of signals){
      ctx.drawImage(signalStamp(premium,dx,dz,phase),x-10,y-10)
    }
  }

  // Per-section caches avoid rebuilding a different counter on every draw.
  const counters=new Map();
  function counterFor(s){
    const index=s.index??0,key=(s.tier||1)+'|'+s.route.join('/')+'|'+cooks(s).map(p=>[Math.floor(p.x),Math.floor(p.z),p.dir||'down'].join(',')).join('/');
    const prev=counters.get(index);
    if(prev?.signature===key)return prev.counter;
    const counter=kitchen(s);
    counters.set(index,{counter,signature:key});
    return counter
  }
  globalThis.conveyorBack=function(ctx,s){
    if(!s.route?.length)return;
    const k=counterFor(s),phase=mod(Math.floor(s.belt*32),8);
    ctx.drawImage(k.base,k.left,k.top);
    for(const seg of k.segments)ctx.drawImage(seg.links,phase*32,0,32,20,X(seg.x)-16,Y(seg.z)-10,32,20);
  };
  globalThis.conveyorUpper=function(ctx,s){
    if(!s.route?.length||!(s.tier>1))return;
    expressSignals(ctx,counterFor(s),s.t||0)
  };
})();
