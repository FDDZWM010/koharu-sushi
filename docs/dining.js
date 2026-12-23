'use strict';
// All poses follow the simulation clock, including the tutorial and suspended
// orders. Only event times and the recipe index live on the saved guest.
;(()=>{
 const K='#372036',W='#fff9e3',Y='#ffda5f',R='#d7454b',C='#ff9278',J='#207069';
 const ivory='#ffe1b7',tan='#ffbe85';
 const hands=[ivory,tan,'#a9533e','#d48158'];
 const visitorHands={1:'#b86449',4:'#e9955e',7:'#ce744a',12:'#f4b476',15:'#dc8057',18:'#f2a970',22:'#b95e45'};
 const animalHands={2:'#ffdfad',5:'#ffdfad',8:'#f0eae1',11:'#ffdfad',14:'#f0eae1',17:'#584263',20:'#b96c3e',23:'#ffac99'};
 // Sleeve shades match the clothes on the existing neighbourhood, travelling
 // and special guest sprites. Mirroring also flips chopstick and support hands.
 const sleeves=('ee524b 585887 25a78e f97b9a 4896cc 83b94b a258a1 ffb831 f97b9a ee524b 585887 4896cc 25a78e 25a78e ee524b 59cfbe 83b94b b379d2 4896cc ee524b ffb831 83b94b 584263 59cfbe').split(' ');
 const travel=('25a78e d96423 a258a1 59cfbe ee524b 4896cc f97b9a b379d2 83b94b ee524b ffb831 ee524b 585887 d96423 4896cc a258a1 ffb831 ee524b f97b9a 25a78e 83b94b 25a78e 584263 25a78e').split(' ');
 const noted=('ff7291 429893 634774 e8b56d 49d5b8 499fdd f25444 cf5359 52568c f1e2d5 49d5b8 f1e2d5').split(' ');
 const rim=['#178782','#243f79','#b82c41','#be5d8f','#364e87','#d97a23','#3e4962','#186997','#395488','#61365b'];
 const tuna=['#ff7942','#f74b62','#ffd633','#ff9579','#87c845','#cc6b35','#ff8020','#ffe6b9','#ffa02f','#da524b'];
 const unit=n=>Math.min(1,Math.max(0,n)),lerp=(a,b,f)=>a+(b-a)*f;
 function ease(x,a,b){const n=unit((x-a)/(b-a));return n*n*(3-2*n)}
 const pulse=(x,a,b,c,d)=>ease(x,a,b)-ease(x,c,d);
 const memo=new Map(),platter=new Map(),body=new Map();
 function tile(w,h){
  if(typeof document!=='undefined'){
   const v=document.createElement('canvas');v.width=w;v.height=h;return v
  }
  return new OffscreenCanvas(w,h)
 }
 function food(p){
  if(p.dish)return p.dish;
  return typeof G!=='undefined'?G?.recipes?.[p.carrying??p.lastDish]:null
 }
 function meal(p,t){
  if(p.state!=='eat'||!['eat','happy'].includes(p.act))return -1;
  if(Number.isFinite(p.mealAt)&&p.mealLength>0)return unit((t-p.mealAt)/p.mealLength);
  // Older saved games did not store the initial meal duration. Start from
  // their remaining mouthful, but never pull a second dish from the belt.
  return Math.max(.20,unit(1-(p.timer||0)/4.2))
 }
 // Keep both cameras on the same settlement clock, including a saved guest
 // in mid-gesture. The register simulation is solely responsible for payment.
 function checkoutPhase(p,t){
  if(p.state!=='checkout')return -1;
  if(p.till18!=null)return Cash19.phase(p,t);
  return unit(Number.isFinite(p.checkoutAt)?(t-p.checkoutAt)/2.8:1-(p.checkoutLeft||0)/2.8)
 }
 function dineStack(g,t){
  if(g.till18!=null)return 0;
  const n=meal(g,t);
  return Math.max(0,g.count-(n>=0&&n<(g.tea?.75:.93)?1:0))
 }
 // The belt sends the dish partway across the counter before the hands
 // close around it. This is a drawing operation only. Never credit a sale,
 // mutate a ticket or consume a second dish from within a renderer.
 function dineTransfers(people,dishes,t){
  for(const p of people){
   const pickup=p.pickup,n=meal(p,t);
   if(!pickup&&(n<0||n>=.08))continue;
   const r=food(p);if(!r)continue;
   let zone=0,x,z,step,upper=false;
   if(pickup){
    if(pickup.progress>=.82)continue;
    x=pickup.x;z=pickup.z;step=ease(pickup.progress,0,.82)*.66;
    zone=p.zone??0
   }else{
    const seat=seats[p.si];if(!seat)continue;
    zone=seat[4];step=ease(n,0,.08)*.47;
    if(p.mealRoute==='walk'&&p.serverFrom){
     x=p.serverFrom.x;z=p.serverFrom.z;
     step=.42+step*.63
    }else{
     const spot=allZones()[zone].route[seat[3]];if(!spot)continue;
     x=spot[0]+.5;z=spot[1]+.5;
     upper=p.mealRoute==='upper'||p.mealRoute==='link'
    }
   }
   if(!Number.isFinite(x)||!Number.isFinite(z))continue;
   dishes.push({zone,x:lerp(x,p.x,step),z:lerp(z,p.z,step),fish:r.fish,base:r.base,extra:r.extra,pickup:true,upper})
  }
 }
 function pose(p,t){
  if(p.state==='checkout')return ['pay',Math.round(checkoutPhase(p,t)*42)];
  const age=meal(p,t);
  if(age>=0)return ['meal',Math.min(80,age<.08?Math.floor(age*80):Math.max(7,Math.floor(age*80)))];
  if(p.id===34||p.id===35){
   if(Number.isFinite(p.bow))return ['thanks',Math.round(unit(p.bow)*16)];
   if(p.pickup){
    const f=p.pickup.progress;
    return ['collect',f<.82?Math.min(12,Math.floor(unit(f)*16)):Math.max(13,Math.floor(unit(f)*16))]
   }
   if(p.serving>0)return ['serve',Math.floor(unit(p.serving)*16)];
   if(p.carrying!=null||p.dish)return ['carry',Math.floor((t+p.id*.31)*9)&3];
  }
  if(p.state==='wait'&&p.act==='sit'){
   const a=t-p.teaAt;
   if(p.tea&&a>=0&&a<1.65)return ['tea',Math.floor(a*20)];
   if(!p.count&&p.wait>=0&&p.wait<.62)return ['bow',Math.floor(p.wait*20)]
  }
  return null
 }
 function dineFrame(p,t){
  const a=pose(p,t),clock=t+p.id*.31;
  if(!a)return [p.act,p.act==='walk'||p.act==='return'?Math.floor(clock*9)&3:Math.floor(clock*1.45)&1,+(clock%3.97<.145)].join('/');
  const r=food(p);
  return [a[0],a[1],p.act,p.mealRoute,+!!p.tea,r?.fish,r?.base,r?.extra,+!!p.liked,+!!p.count].join('/')
 }
 function recipeImage(r,plate,single=false){
  const key=[r.fish,r.base,r.extra,+plate,+single].join('/');
  let img=platter.get(key);
  if(!img){
   img=tile(24,18);dishArt(img.getContext('2d'),12,9,r.fish,r.base,r.extra,plate,single);
   if(platter.size>=140)platter.clear();platter.set(key,img)
  }
  return img
 }
 function baseBody(id,dir,server,blink,stride=0){
  const key=[id,dir,+server,+blink,stride].join('/');
  let img=body.get(key);
  if(!img){
   img=tile(32,38);
   // Keep the head on a known row so that the chopsticks always meet
   // the mouth, regardless of the meal's start time.
   const clock=blink?.05:server?(stride+4.4)/9:.33;
   const base=img.getContext('2d');
   person(base,16,38,id,dir,server?(stride?'return':'empty'):'dine',clock-id*.31);
   if(server){
    // Courier sprites normally have swinging forearms. Replace just those
    // strips with the apron before posing the arms around a lacquer tray.
    if(dir==='right'){
     base.fillStyle=id===34?'#48ad89':'#395293';base.fillRect(12,25,6,3);
     base.fillStyle='#ff7450';base.fillRect(12,28,6,2);
     base.fillStyle='#fffcef';base.fillRect(12,30,6,4)
    }else{
     base.clearRect(5,25,4,9);base.clearRect(23,25,5,9)
    }
   }
   if(body.size>=370)body.clear();body.set(key,img)
  }
  return img
 }
 function drawFrame(g,p,dir,[kind,f]){
  const id=p.id,i=id>=60?id-60:id,vip=id>=42&&id<54,server=id===34||id===35;
  const side=dir==='left'||dir==='right',back=dir==='up',right=side?'right':dir;
  const skin=server?ivory:vip?hands[[0,1,0,3,1,1,2,0,1,3,0,1][i-42]]:animalHands[i]||(id>=60&&visitorHands[i])||([4,10,16,19,22].includes(i)?tan:ivory);
  const fabric=server?(id===34?'#2aa98c':'#5299e4'):'#'+(vip?noted[i-42]:id>=60?travel[i]:sleeves[i]||'4896cc');
  const r=food(p)||{fish:0,base:0,extra:0};
  g.save();g.translate(28,46);g.imageSmoothingEnabled=false;
  if(dir==='left')g.scale(-1,1);
  const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
  const dot=(x,y,c)=>box(x,y,1,1,c);
  function stroke(x,y,u,v,c,size=1){
   const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v)))),r=size>>1;
   g.fillStyle=c;
   for(let i=0;i<=n;i++)g.fillRect(Math.round(lerp(x,u,i/n))-r,Math.round(lerp(y,v,i/n))-r,size,size)
  }
  function palm(x,y){
   box(x-1,y-2,3,5,K);box(x-2,y-1,5,3,K);box(x-1,y-1,3,3,skin);
   dot(x,y-1,'#fff1c3');dot(x-1,y+1,'#c9845c')
  }
  function arm(sign,x,y,bend=0){
   const ax=side?(sign<0?-1:4):sign*5,ay=-11;
   const ex=lerp(ax,x,.47)+(side?0:sign*2),ey=Math.max(ay+2,lerp(ay,y,.5)+bend);
   stroke(ax,ay,ex,ey,K,5);stroke(ex,ey,x,y,K,4);
   stroke(ax,ay,ex,ey,fabric,3);stroke(ex,ey,x,y,skin,2);
   box(ex-1,ey-1,3,1,W);palm(x,y)
  }
  function actor(bow,blink,bob=0,stride=0){
   const a=baseBody(id,right,server,blink,stride);
   // The collar, hips and shoes stay on the chair while the chin dips.
   const headX=Math.round((side?2:0)*bow),headY=Math.round((back?-1:2)*bow)+bob;
   g.drawImage(a,0,25,32,13,-16,-13,32,13);
   g.drawImage(a,0,0,32,26,-16+headX,-38+headY,32,26);
  }
  function twinkle(x,y,k){
   const n=k>0.28&&k<.74?2:1;
   box(x-n,y,n*2+1,1,Y);box(x,y-n,1,n*2+1,Y);dot(x,y,W)
  }
  function cup(a,blink=false){
   const h=pulse(a,0,.31,.65,.98);
   const sx=side?13:back?12:-10,sy=-7;
   const x=Math.round(lerp(sx,side?(vip?10:7):back?10:0,h)),y=Math.round(lerp(sy,-14,h)+(blink?1:0));
   function mug(){
    arm(1,x+3,y+2,0);arm(-1,x-3,y+2,1);
    box(x-4,y-3,9,7,K);box(x-3,y+4,7,1,K);box(x-3,y-2,7,5,'#85d5c4');
    box(x-3,y-2,2,4,W);box(x+2,y-2,2,4,J);box(x-2,y+2,5,1,'#46a493');
    box(x-3,y-3,7,1,W);box(x-2,y-3,5,1,h>.92?'#a4c252':'#759533');
    dot(x,y,'#356e91');dot(x+1,y+1,'#356e91');
    if(a<.3||a>.69){
     const k=Math.floor(a*18)%4;
     box(x-2,y-6-k,1,2,'#fffee8');dot(x-1,y-7-k,W);box(x+1,y-5-k,1,2,W)
    }
   }
   if(back)mug();actor(h*.22,h>.66,blink?-1:0);if(!back)mug()
  }
  if(kind==='pay'){
   const q=f/42,bow=pulse(q,.747,.856,.902,1),raise=pulse(q,0,.19,.68,.786);
   const reach=pulse(q,.283,.475,.615,.75),take=pulse(q,.08,.24,.638,.75);
   const x=side?11:back?10:5,y=-5-5*raise;
   const tx=side?17:back?-12:-9,ty=back?-15:-6;
   function cash(){
    const hx=lerp(-6,x-3,take)+(tx-x+3)*reach,hy=-6-7*take+reach*(ty+11);
    arm(1,x+3,y+1);
    if(q>.035&&q<.775){
     box(x-5,y-2,10,7,K);box(x-4,y-1,8,5,J);box(x-4,y,8,1,'#58c8af');box(x-1,y-3,3,2,Y);
    }
    arm(-1,hx,hy,1);
    if(q>.245&&q<.63){
     const cx=q<.48?hx:tx,cy=q<.48?hy:ty;
     box(cx-2,cy-2,5,5,K);box(cx-1,cy-1,3,3,Y);dot(cx,cy-1,W)
    }
    if(q>.516&&q<.728){
     const rx=lerp(tx,hx,ease(q,.52,.59)),ry=lerp(ty,hy,ease(q,.52,.59));
     box(rx-2,ry-7,5,8,K);box(rx-1,ry-6,3,6,W);box(rx-1,ry-5,3,1,R);box(rx-1,ry-3,2,1,K)
    }
   }
   if(back&&p.count)cash();actor(bow*1.7,bow>.4);if(!back&&p.count)cash();
   if(p.liked&&q>.55&&q<.975){
    const y=-30-Math.round(17*(q-.55));
    box(9,y,4,5,R);box(14,y,4,5,R);box(10,y+1,7,5,R);box(11,y+5,5,2,R);box(12,y+7,3,1,R);dot(13,y+8,R);
    box(10,y+1,2,1,W);twinkle(19,y+6,q-.4)
   }
  }else if(kind==='thanks'){
   // Settle the elbows, close the eyes and dip at the waist. Shoes
   // stay planted until the return walk actually begins.
   const dip=pulse(f,0,6,9,16);
   const tip=Math.round((side?5:0)*dip),drop=Math.round((back?-2:4)*dip);
   const a=baseBody(id,right,true,dip>.58);
   g.drawImage(a,0,24,32,14,-16,-14,32,14);
   g.drawImage(a,0,0,32,25,-16+tip,-38+drop,32,25);
   if(side)arm(-1,lerp(-2,7,dip),-7,1);
   else for(const sign of [-1,1])arm(sign,sign*(back?7:lerp(7,1,dip)),-6,0)
  }else if(server){
   const taking=kind==='collect',bow=kind==='serve'?pulse(f/16,0,.51,.76,1.3):taking?pulse(f/16,0,.4,.65,1):0;
   const stride=kind==='carry'?f:0,reach=taking?1-ease(f,10,16):kind==='serve'?ease(f,1,14):0;
   const x=side?10+reach*6:back?10:1,y=(back?-14:-10)+(back?-3:2)*reach-(stride&1);
   function tray(){
    arm(-1,x-5,y+3);if(!side)arm(1,x+5,y+3);
    box(x-10,y+1,20,4,K);box(x-9,y+2,18,2,'#a12d35');box(x-8,y+2,16,1,C);
    if(!taking||f>=13)g.drawImage(recipeImage(r,true),Math.round(x)-7,Math.round(y)-7,14,10);
    palm(x-4,y+4)
   }
   if(back)tray();actor(bow,bow>.6,0,stride);if(!back)tray()
  }else if(kind==='tea'){
   cup(f/33,f===14||f===19)
  }else if(kind==='bow'){
   const h=Math.sin(Math.PI*f/12);
   actor(h,h>.72);
   const x=side?6:0;
   if(!side)arm(1,x+lerp(7,2,h),-8-h*2);
   arm(-1,x-lerp(7,2,h),-8-h*2)
  }else if(r.extra===10){
   const n=f/80,sip=pulse(n,.28,.34,.397,.436)+pulse(n,.436,.485,.55,.62);
   const take=pulse(n,.14,.34,.55,.685),set=ease(n,.65,.735);
   const draw=ease(n,.08,.198),px=lerp(side?15:back?9:0,side?11:back?12:2,draw)+(side?3:-5)*set;
   const py=lerp(back?-24:side?-12:-4,-6,draw)+2*set;
   const x=lerp(px,side?9:0,take),y=lerp(py-4,-13,take)-sip;
   function carton(){
    if(n<.08||n>.743)return;
    box(px-7,py,14,4,K);box(px-6,py,12,3,Y);box(px-4,py,8,2,W);
    arm(-1,x-4,y+2);arm(1,x+4,y+2,1);
    g.save();g.translate(Math.round(x),Math.round(y));
    if(side)g.rotate(-.63*take-.31*sip);
    g.drawImage(recipeImage(r,false),-8,-6,16,12);g.restore()
   }
   if(p.tea&&n>=.75)cup((n-.75)*4,f===68||f===72);
   else{if(back)carton();actor(.31*take,sip>.58,sip>.82?-1:0);if(!back)carton()}
  }else{
   const n=f/80,pair=[5,7,8,9].includes(r.extra),dual=r.base===2||pair,tea=p.tea&&n>=.75;
   // Maki has two separate pieces. The diner reaches for the second only
   // once the first is swallowed. For nigiri the rice and fish lift together.
   const first=dual?n<.46:true,start=first?.215:.465,end=first?(dual?.46:.70):.72;
   const b=unit((n-start)/(end-start)),pinch=pulse(b,.0,.17,.60,.95);
   const lift=ease(b,.18,.49),lower=ease(b,.61,.93),crunch=b>.53&&b<.88;
   const bite=ease(b,.48,.58),chew=crunch&&Math.round(b*13)%2===0;
   const joy=p.act==='happy'&&n>.65,settle=ease(n,tea?.645:.75,tea?.75:.93);
   const drawIn=ease(n,.08,.207),reach=pulse(n,0,.08,.08,.22);
   const bow=.58*reach+.65*pulse(b,.13,.39,.51,.64)+.38*pulse(n,.75,.92,.93,.99);
   const eyes=chew||crunch||joy||bow>.55;
   const x0=side?15:back?9:0,y0=back?-24:side?-12:-4;
   const px=Math.round(lerp(x0,side?11:back?12:2,drawIn)+(side?2:-8)*settle);
   const py=Math.round(lerp(y0,-6,drawIn)-Math.sin(Math.PI*drawIn)*3+settle*2);
   const targetX=side?(vip?10:8):back?12:0,targetY=back?-15:-13+Math.round(bow*2);
   const tx=lerp(px+(dual?(first?-3:3):0),targetX,lift-lower);
   const ty=lerp(py-1,targetY,lift-lower)-Math.sin(Math.PI*(lift-lower))*1.5;
   const graspX=back?tx+6:tx-8,graspY=ty-1+(lift-lower)*3;
   function sushi(x,y,k=1){
    if(pair){
     const w=Math.round(14*k);if(w<3)return;
     g.drawImage(recipeImage(r,false,true),Math.round(x-w/2),Math.round(y-w/2),w,w);
     return
    }
    if(dual){
     const w=Math.round(7*k);if(w<2)return;
     x-=Math.floor(w/2);y-=Math.floor(w/2);
     box(x,y,w,w,K);if(w>3){box(x+1,y+1,w-2,w-3,W);box(x+2,y+1,w-3,2,tuna[r.fish]);dot(x+2,y+1,Y);box(x+1,y+w-2,1,1,'#60899e')}
    }else{
     const w=Math.round(14*k),h=Math.round(10*k);
     if(w>2)g.drawImage(recipeImage(r,false),Math.round(x-w/2),Math.round(y-h/2),w,h)
    }
   }
   function tools(){
    const reachOut=n<.08?ease(n,0,.08):1;
    const relax=tea?0:ease(n,.92,.985);
    const wristX=sign=>lerp(sign*6,px+sign*(side?4:6),reachOut-relax);
    const wristY=lerp(-8,py+1,reachOut-relax);
    if(side){
     // The support hand remains on the near rim while the free hand eats.
     arm(1,wristX(-1)+2,wristY+1)
    }else arm(1,wristX(1),wristY);
    if(n>=.08&&n<(tea?.75:.93)){
     box(px-8,py+1,16,4,K);box(px-6,py,12,6,K);box(px-7,py+2,14,2,r.extra>=5?([6,9].includes(r.extra)?Y:W):rim[r.fish]);
     box(px-6,py+1,12,2,W);box(px-4,py+4,8,1,'#ffd9bf');dot(px-4,py+3,W);
     if(dual&&first)sushi(px+3,py-1);
     if(b<.18)sushi(px+(dual?(first?-3:3):0),py-1)
    }
    if(n<.195||n>.77){
     arm(-1,wristX(-1),wristY);
     return
    }

    const length=(tx-graspX)*1.48,vertical=(ty-graspY)*1.48;
    // Two independently moving lacquered chopsticks close on the food.
    for(const s of [-1,1]){
     const x=tx-length,y=ty-vertical+s*1.7;
     stroke(x,y,tx,ty+s*(2.6-1.5*pinch),K,2);
     stroke(x,y,tx,ty+s*(2.6-1.5*pinch),'#ffc66e');
     box(x-1,y-1,2,2,R)
    }
    if(b>=.18&&bite<1)sushi(tx,ty,(1-bite)*(1-.22*lift));
    arm(-1,graspX,graspY,1)
   }
   if(tea)cup((n-.75)*4,f===68||f===72);
   else{
    if(back)tools();
    actor(bow,eyes,chew?-1:0);
    if(!back){
     const mx=(side?(vip?8:4):0)+Math.round((side?2:0)*bow),my=(vip?-16:-15)+Math.round(2*bow)-(chew?1:0);
     if(b>.37&&b<.56){box(mx-2,my-1,4,3,K);box(mx-1,my,2,2,C)}
     if(crunch||joy){
      if(i%3!==2||vip){
       box(mx-2,my-1,4,2,'#81343b');box(mx-1,my,2,1,C);
       if(chew){box(mx-1,my-1,2,1,skin);dot(mx-2,my,skin);dot(mx+1,my,skin)}
      }
      const blush=side?-3:-8;box(blush,my-2,3,1,C);if(!side)box(6,my-2,3,1,C)
     }
     tools()
    }
   }
   if(joy&&n<.92){
    const phase=(n-.65)/.27;
    twinkle(-14,-26-Math.round(phase*6),phase);if(phase>.3)twinkle(14,-24-Math.round(phase*5),1-phase)
   }
  }
  g.restore()
 }
 function dinePerson(ctx,x,y,p,dir=p.dir,t=0){
  const a=pose(p,t);
  if(!a){
   person(ctx,x,y,p.id,dir,p.act,t);
   if(p.state==='tillLine'){
    const sx=dir==='left'?-1:1;
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(sx,1);
    ctx.fillStyle=K;ctx.fillRect(3,-11,8,7);
    ctx.fillStyle=J;ctx.fillRect(4,-10,6,5);ctx.fillStyle=Y;ctx.fillRect(6,-12,2,3);
    ctx.fillStyle=W;ctx.fillRect(7,-8,2,1);ctx.restore()
   }
   if(p.state==='out'&&!p.count){
    const hx=Math.round(x+(dir==='left'?-13:13)),hy=Math.round(y-28+2*Math.sin(4*t));
    ctx.save();ctx.fillStyle='#3588c5';ctx.fillRect(hx-1,hy-3,2,7);ctx.fillRect(hx-2,hy,4,3);
    ctx.fillStyle=W;ctx.fillRect(hx-1,hy,1,2);ctx.restore()
   }
   return
  }
  const key=[p.id,dir,dineFrame(p,t)].join('/');
  let v=memo.get(key);
  if(!v){
   v=tile(56,48);drawFrame(v.getContext('2d'),p,dir,a);
   if(memo.size>=380)memo.delete(memo.keys().next().value);
   memo.set(key,v)
  }
  ctx.drawImage(v,Math.round(x)-28,Math.round(y)-46)
 }
 Object.assign(globalThis,{dinePerson,dineFrame,dineStack,dineTransfers,checkoutPhase})
})();
