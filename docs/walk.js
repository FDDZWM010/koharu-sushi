(() => {
  'use strict';
  // The room plan, collision checks and save files count whole square cells.
  // World assets are authored in local units. A cell now spans 80 units on BOTH
  // ground axes (formerly 48). Pixel zoom and camera tilt never change this pitch.
  const pitch=80;
  const shopGrid=Object.freeze({
   pitch, rail:47/pitch, express:73/pitch, origin:29/pitch,
   chef:1.88/pitch, guest:1.92/pitch, stance:-10/pitch, mat:21/pitch, raised:29/pitch,
   bench:49/pitch,
   // [local left, right, back, front] from the centre of one workstation.
   // Tangent is screen-right for a south-facing cook. Forward faces the belt.
   parts:Object.freeze({
    mat:[-39,39,-39,2],case:[-39,39,2,40],
    rice:[-39,-20,2,40],board:[-20,20,2,40],fish:[20,39,2,40]
   })
  });
  function stationBox(x,z,dir,part){
   const [a,b,u,v]=shopGrid.parts[part],k=shopGrid.pitch;
   const [dx,dz]=postVector[dir];
   const x0=x+(dz*a+dx*u)/k,x1=x+(dz*b+dx*v)/k;
   const z0=z+(dz*u-dx*a)/k,z1=z+(dz*v-dx*b)/k;
   return [Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1)]
  }
  // Tile coordinates are shared with the plan. The entrance is fixed at x=8.
  let bounds,left=0,right=16,bottom=16,layoutKey='',cells,route,zones,location;
  const built=(x,z)=>x>=left&&x<right&&z>=0&&z<bottom&&
    (bounds.mask==null||inShop(bounds,Math.floor(x),Math.floor(z)));
  Object.assign(globalThis,{shopGrid,stationBox});
  const upperY=shopGrid.express, lowerY=shopGrid.rail;
  // Counter-zone indexing uses the same cells as collision detection, regardless
  // of which delivery level is active. Zone zero is also the legacy single loop.
  const section=(x,z)=>location[(right-left)*floor(z)+floor(x)-left]||0;
  const tierAt=(x,z)=>zones[section(x,z)]?.tier||1;
  const isChef=id=>id>=24&&id<=29||id>=36&&id<=41;
  const isVisitor=id=>id>=30&&id<=33;
  const onStation=p=>isChef(p.id)&&!p.candidate&&(p.cookId!=null||p.uid<0);
  const apronHeight=(x,z)=>tierAt(x,z)>1?shopGrid.raised:shopGrid.mat;
  const tile=(x,z)=>x<left||x>=right||z<0||z>=bottom?0:cells[z*(right-left)+x-left];
  function prepare(scene){
    const b=scene.bounds||{left:0,right:16,bottom:16};
    zones=scene.zones?.length?scene.zones:[scene];
    const id=[b.left,b.right,b.bottom,b.mask,...zones.map(q=>[q.tier||1,q.route?.join(';'),q.inside?.join(';')].join('|'))].join('/');
    if(id===layoutKey)return;
    layoutKey=id;bounds=b;
    ({left,right,bottom}=b);
    cells=new Uint8Array((right-left)*bottom);
    location=new Uint8Array(cells.length);
    route=[];
    for(const [u,q] of zones.entries()){
      for(const [x,z] of q.inside||[]){
        const k=z*(right-left)+x-left;
        location[k]=u;cells[k]=2;
      }
      for(const [x,z] of q.route||[]){
        const k=z*(right-left)+x-left;
        location[k]=u;cells[k]=1;route.push([x,z]);
      }
    }
  }
  function clear(x,z,props){
    if(!(x>=left+.21&&x<=right-.21&&z>=.21&&z<=bottom-.21))return false;
    const x0=floor(x-.22),z0=floor(z-.22),x1=floor(x+.22),z1=floor(z+.22);
    // The entire footprint must stay on owned land, including at re-entrant corners.
    if(!built(x0,z0)||!built(x1,z0)||!built(x0,z1)||!built(x1,z1))return false;
    if(tile(x0,z0)||tile(x1,z0)||tile(x0,z1)||tile(x1,z1))return false;
    for(const p of props){
      const dx=x-p.x,dz=z-p.z,r=p.type==='stool'?.39:.47;
      if(p.type==='till'||p.type==='screen'||p.type==='hedge'||p.type==='soda'){
        const u=fastMax(0,Math.abs(dx)-.49),v=fastMax(0,Math.abs(dz)-.49);
        if(u*u+v*v<.0441)return false
      }else if(dx*dx+dz*dz<r*r)return false;
    }
    return true;
  }
  function walkSafe(camera,scene){
    prepare(scene);
    return clear(camera.x,camera.z,scene.props||[]);
  }
  function fitCamera(camera,scene){
    if(walkSafe(camera,scene))return;
    // A remodel can leave the old position inside a new counter or furnishing.
    const ox=Number.isFinite(camera.x)?camera.x:8,oz=Number.isFinite(camera.z)?camera.z:.5;
    let best=Infinity;
    for(let z=.5;z<bottom;z++)for(let x=left+.5;x<right;x++){
      const d=(x-ox)**2+(z-oz)**2;
      if(d<best&&clear(x,z,scene.props||[])){
        best=d;camera.x=x;camera.z=z;
      }
    }
  }
  const {floor,min:fastMin,max:fastMax,ceil:fastCeil,sin,cos,PI}=Math;
  const staticSet=new ModelBuilder(),movingSet=new ModelBuilder();
  const facing={up:PI,down:0,left:-PI/2,right:PI/2};
  // Conservative frustum test on a complete parcel. Check all corners so the
  // entrance, eaves and the tops of the trees can enter before the floor.
  function inFrame(view,x,z,w,h,height=3){
    if(!view.over)return true;
    let l=true,r=true,u=true,d=true;
    for(let X of [x-.45,x+w+.45])for(let Z of [z-.45,z+h+.45])for(let y of [-.25,height]){
      const [a,b]=view.point(X,y,Z);
      l=l&&a<0;r=r&&a>view.w;u=u&&b<0;d=d&&b>view.h
    }
    return !(l||r||u||d)
  }
  function architecture(B,live,view,scene,quarter){
    const {over,cam}=view,c=cos(cam.yaw),s=sin(cam.yaw);
    // Cut away the two camera-facing walls in the dollhouse only.
    const mask=over?((c>.035?1:c<-.035?4:0)|(s>.035?2:s<-.035?8:0)):15;
    const w=bounds.mask==null?right-left:16,h=bounds.mask==null?bottom:16;
    for(let z=0;z<bottom;z+=h)for(let x=left;x<right;x+=w){
      if(!built(x,z)||!inFrame(view,x,z,w,h))continue;
      const edges=mask&((!built(x,z-1)?1:0)|(!built(x+w,z)?2:0)|(!built(x,z+h)?4:0)|(!built(x-1,z)?8:0));
      const entry=z===0&&x<=8&&x+w>8;
      B.cache('room:'+JSON.stringify([x,z,w,h,edges,entry,over,replayLayout19(),entry?quarter:0,scene.theme,scene.night,scene.shopName,scene.curtain]),
        ()=>modelRoom(B,scene,{x,z,w,h,edges,entry,over,quarter}))
    }
    if(cam.close)return;
    if(over&&c<-.035&&replayLayout19()&&inFrame(view,6,-1,4,2,2))
      B.cache('noren19:'+scene.curtain,()=>Replay19.entry(B,scene));
    for(let z=over?-32:-16;z<=(over?80:-16);z+=16)for(let x=over?-48:-16;x<=(over?64:16);x+=16){
      if(built(x,z)||!inFrame(view,x,z,16,16,4.5))continue;
      if(!over&&x!==0)continue;
      B.cache('garden:'+x+'/'+z+'/'+scene.night+'/'+quarter+'/'+replayLayout19(),()=>modelGarden(B,scene,{x,z,w:16,h:16,quarter}));
      gardenBreeze(live,view,scene,x,z,quarter)
    }
  }
  function dishAt(B,p,x,y,z,turn=0,flying=false){
    B.at(x,y,z,turn,()=>{
      if(!flying)B.shade(0,0,0,.227,.227,.3);
      modelDish(B,p);
      if(p.order||p.upper){
        B.rod(-.145,.022,-.088,-.145,.373,-.088,.009,'#92603a');
        B.box(-.075,.318,-.088,.153,.091,.022,p.upper?'#1b7e85':'#d52d28',.008);
        B.cyl(-.145,.378,-.088,.018,.026,.018,'#ffca57',8);
        B.box(-.075,.318,-.088,.038,.038,.028,'#ffedce')
      }
      if(p.slide){
        B.box(0,-.027,0,.46,.05,.445,'#116772',.019);
        B.box(0,0,0,.45,.008,.437,'#efd087')
      }
    })
  }
  function badge(B,x,y,z,t){
    B.at(x,y+.035*sin(t*3),z,t*.92,()=>{
      for(let i=0;i<8;i++){
        const a=i*PI/4,b=(i+1)*PI/4;
        const p=[.115*cos(a),0,.115*sin(a)],q=[.115*cos(b),0,.115*sin(b)];
        B.tri([0,.145,0],q,p,i%2?'#ffda48':'#fff7a0');
        B.tri([0,-.145,0],p,q,i%2?'#d87517':'#ffae20')
      }
    })
  }
  // Each counter has its own operator and payer. The static furniture and
  // the joint animation share one orientation in both 3D cameras.
  function cashDesk(B,slot,people,t,look){
    const payer=people.find(p=>p.till18===slot&&p.state==='checkout');
    const clerk=typeof Cash19!=='undefined'?Cash19.person(slot):{id:0,face:15};
    modelCounterStaff(B,clerk,payer?checkoutPhase(payer,t):0,t,payer?.bill18,look)
  }
  function walkDraw(ctx,w,h,camera,scene){
    if(camera.tilt==null)fitCamera(camera,scene);else prepare(scene);
    const view=solidView.project(camera,w,h,scene.night);
    const {over,visible}=view,t=scene.t||0,hits=[],B=movingSet,A=staticSet;
    A.reset();B.reset();
    const props=scene.props||[],staff=scene.people.filter(onStation),close=camera.close;
    const seatsKey=props.filter(p=>p.type==='stool').map(p=>[p.x,p.z]).join(';');
    function mark(x,y,z,obj,r=.34){
      const [u,v,d,k]=view.point(x,y,z);
      if((over||d>.05)&&u>=0&&v>=0&&u<w&&v<h)hits.push({...obj,x:u,y:v,d,r:fastMin(fastMax(7,r*k),h*.4)})
    }
    // Keep the parcel, doorway and software depth caches on the same season.
    const quarter=typeof season==='function'&&typeof G!=='undefined'&&G?fastMax(0,'春夏秋冬'.indexOf(season())):0;
    const dividers19=replayLayout19()?props.filter(p=>p.type==='hedge'||p.type==='screen'):null;
    const garden19=G.opening17===5&&dividers19.filter(p=>p.type==='screen'&&p.x===4.5&&p.z<16).length===16;
    const baseKey=[layoutKey,garden19,dividers19?.map(p=>[p.x,p.z,p.type,p.turn])??'-',quarter,scene.theme,scene.night,scene.curtain,scene.shopName,
      staff.map(p=>[p.x,p.z,p.dir]),seatsKey,props.filter(p=>p.type==='stool').map(p=>[p.grade,p.dir]),!!close].join('|');
    architecture(A,B,view,scene,quarter);
    if(garden19&&!close){
      const cut=over&&sin(camera.yaw)>.02;
      A.cache('orchard:'+quarter+':'+cut,()=>orchard19(A,quarter,cut))
    }
    for(const q of zones){
      if(!q.route?.length||!q.route.some(a=>visible(a[0]+.5,a[1]+.5))&&!q.inside?.some(a=>visible(a[0]+.5,a[1]+.5)))continue;
      A.cache('track:'+replayLayout19()+':'+layoutKey+'::'+q.index+'::'+seatsKey,()=>modelTrack(A,q,scene));
      movingTrack(B,q,scene,visible)
    }
    for(const p of staff){
      if(!visible(p.x,p.z))continue;
      const apron=apronHeight(p.x,p.z);
      A.at(p.x,0,p.z,facing[p.dir],()=>{
        A.shade(.033,.136,-.19,.623,.379,.25);
        A.shade(.026,.136,.156,.611,.317,.24);
        modelBench(A,{...p,apron})
      })
    }
    for(const prop of props){
      const {x,z,type}=prop;
      if(!visible(x,z,1.42)||close)continue;
      if(type==='stool'){
        A.at(x,0,z,facing[prop.dir]||0,()=>modelProp(A,prop,t));
        if(over)mark(x,.24,z,{uid:1150000,prop},.24);
        continue
      }
      if(type!=='screen'&&type!=='hedge'&&globalThis.Site20?.draw(B,prop,t)){
        if(over)mark(x,.4,z,{uid:1100000,prop});
        continue
      }
      if(dividers19&&(type==='screen'||type==='hedge')){
        if(!(garden19&&type==='screen'&&x===4.5&&z<16))Replay19.partition(A,prop,dividers19);
        if(over)mark(x,.4,z,{uid:1100000,prop});
        continue
      }
      const desk=type==='till'&&typeof Register18!=='undefined'?Register18.front(prop.slot):null;
      const angle=prop.turn!=null?prop.turn*PI/2:desk?desk.angle:['soda','archive','salad'].includes(type)?(sodaFront(prop.slot)?.angle??0):!built(x,z-1)?0:!built(x,z+1)?PI:!built(x-1,z)?PI/2:!built(x+1,z)?-PI/2:0;
      B.at(x,0,z,angle,()=>{
        if(type==='soda'&&G.opening17===5)Replay19.machine(B,prop,t);
        else modelProp(B,prop,t);
        if(type==='till')cashDesk(B,prop.slot,scene.people,t,!over&&view3?Patrol23.glance(x,z,angle,t):0)
      });
      if(type==='till'){
        const target={uid:1100000,prop};
        mark(x,.77,z,target,.32);
        mark(x+.29*sin(angle),.41,z+.29*cos(angle),target,.4)
      }else if(over)mark(x,.4,z,{uid:1100000,prop})
    }
    if(!floorNo&&!close)for(const passer of G.street?.people||[]){
      const x=(passer.x-64)/32,z=passer.y<0?passer.y/22-2.05:passer.y/46-2.05;
      if(!visible(x,z))continue;
      const y=-.07*fastMin(1,fastMax(0,-z/.75)),id=dinerFace(passer.id);
      const tunnel=passer.mode==='out'||passer.mode==='enter'&&passer.x===320;
      const dir=passer.fromShop?'down':tunnel?(passer.mode==='out'?'up':'down'):passer.dir>0?'right':'left';
      B.shade(x,y,z,.224,.185);
      B.at(x,y,z,facing[dir],()=>modelActor(B,{id,dir,uid:id,act:'walk'},t*passer.v/53+id*.2));
      if(over&&passer.mode==='walk')mark(x,.49,z,{uid:1200000,passer})
    }
    // A linked order has a moving cradle and two guide rails between islands.
    for(const p of scene.plates){
      if(p.bridge){
        const [a,b,c,d]=p.bridge,len=Math.hypot(c-a,d-b),angle=Math.atan2(c-a,d-b);
        B.at((a+c)*.5,upperY,(b+d)*.5,angle,()=>{
          for(let side of [-1,1]){
            B.box(side*.18,-.09,0,.038,.083,len,'#304657',.008);
            B.box(side*.18,-.045,0,.028,.015,len,'#e6af45')
          }
        });
        B.at(p.x,upperY,p.z,angle,()=>{
          B.box(0,-.023,0,.45,.042,.465,'#2c8c8c',.015);
          B.box(0,-.002,0,.435,.007,.444,'#ffba43')
        })
      }
      if(!visible(p.x,p.z,.67))continue;
      dishAt(B,p,p.x,p.upper?upperY:lowerY,p.z)
    }
    for(const p of scene.people){
      const {x,z,id,act,uid,job}=p;
      const staffed=onStation(p);
      if(!visible(x,z,staffed?1.46:1.05)||!over&&Math.hypot(x-camera.x,z-camera.z)<.39)continue;
      if(close&&!staffed)continue;
      const seated=p.till18==null&&(act==='sit'||act==='eat'||act==='happy'||act==='checkout')&&(id<24||id>=42);
      const [dx,dz]=postVector[p.dir]||[0,1],yaw=facing[p.dir]||0;
      const give=staffed?handOff(p,p.dir):null;
      const reach=give?give.w:job?.progress>=handRelease?fastMax(0,(1-job.progress)/(1-handRelease)):0;
      const offset=staffed?shopGrid.stance+.085*reach:seated?.065:p.state==='checkout'?.073*sin(PI*checkoutPhase(p,t)):0;
      const X=x+dx*offset,Z=z+dz*offset,y=staffed?apronHeight(x,z):seated?.24:.004;
      const glance23=!over&&view3&&((staffed&&(!job||job.progress>.93))||seated&&p.state==='wait'&&!p.tea)?Patrol23.glance(X,Z,yaw,t):0;
      const state={...p,staffed,seated,reach,offset,tableY:shopGrid.bench-y,upper:job?.upper,glance23};
      if(!seated)B.shade(X,y,Z,.215,.165,.32);
      B.at(X,y,Z,yaw,()=>modelActor(B,state,t));
      if(p.state==='checkout'&&p.liked){
        const q=(checkoutPhase(p,t)-.51)/.49;
        if(q>0&&q<1){
          const size=fastMin(1,q*4.8,(1-q)*5)*(1+.075*sin(q*PI*4));
          // Slightly offset the solid heart, so it cannot hide a visiting critic's crest.
          const sx=(p.notable?.38:.21)+.052*sin(q*PI);
          B.pose(X+sx*cos(camera.yaw),y+.82+.29*q,Z+sx*sin(camera.yaw),-camera.yaw,over?-.32:0,.07,()=>{
            B.cache('pay17heart',()=>{
              for(let s of [-1,1])B.box(.061*s,.064,0,.102,.056,.063,'#fa5360',.012);
              for(let i=0;i<4;i++)B.box(0,.022-.038*i,0,.233-.055*i,.04,.066,i<2?'#fa5360':'#d7274f');
              B.box(-.066,.055,.033,.038,.028,.009,'#fff7d8')
            })
          },size)
        }
      }
      if(give){
        const f=give.w,[a,b,c]=chefGrip(state);
        const ix=X+dx*c+dz*a,iz=Z+dz*c-dx*a;
        const yy=(y+b)*(1-f)+(job.upper?upperY:lowerY)*f+.065*sin(PI*f);
        dishAt(B,{...give.r,upper:job.upper&&f>.65,order:job.order&&f>.63},
          ix*(1-f)+give.dx*f,yy,iz*(1-f)+give.dz*f,yaw*(1-f),true)
      }
      if(isVisitor(id)||p.notable||p.candidate){
        badge(B,X,y+1.28,Z,t);
        if(uid!=null)mark(X,y+1.28,Z,{uid},.21)
      }
      if(uid!=null)mark(X,y+(seated?.41:.54),Z,{uid,cookId:p.cookId})
    }
    if(!over&&view3)Patrol23.hands(B,view);
    solidView.render(ctx,A.finish(),B.finish(),view,baseKey);
    return hits.sort((a,b)=>a.d-b.d)
  }
  function walkMove(camera,dx,dz,scene) {
    fitCamera(camera,scene);
    // Sweep independently on both axes to slide along straight and concave counters.
    const steps=fastMax(1,fastCeil(Math.hypot(dx,dz)/.08)),props=scene.props||[];
    dx/=steps;dz/=steps;
    for(let i=0;i<steps;i++){
      if(clear(camera.x+dx,camera.z,props))camera.x+=dx;
      if(clear(camera.x,camera.z+dz,props))camera.z+=dz;
    }
  }
  Object.assign(globalThis,{walkDraw,walkMove,walkSafe});
})();
