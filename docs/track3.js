// Koharu · solid cabinet sections and articulated serving track.
// Coordinates are measured in whole placement cells. The longitudinal parameter
// is the same one used by beltPos(), even on a reversed or concave loop.
;(()=>{
 'use strict';
 const low=47/80,high=73/80,halfPI=Math.PI/2;
 const wood='#a65332',dark='#54323a',cedar='#ecad58',cream='#ffda87';
 const accent=['#cc3c32','#008478','#3861a0','#af3972','#a36432'];
 const steel='#918f96',metal='#bcbcc2',highlight='#efefde',rail='#524955';
 const curves=new WeakMap();
 function path(q){
  const r=q.route,n=r.length;
  let line=curves.get(r);if(line)return line;
  let area=0;
  for(let i=0;i<n;i++){
   const [x,z]=r[i],[u,v]=r[(i+1)%n];
   area+=x*v-z*u
  }
  // Positive lateral distance always points to the guest, regardless of motor direction.
  const sign=area>=0?1:-1;
  line=r.map(([x,z],i)=>{
   const [a,b]=r[(i+n-1)%n],[u,v]=r[(i+1)%n];
   const x0=x-a,z0=z-b,x1=u-x,z1=v-z,bend=x0!==x1||z0!==z1;
   const X=x+.5-.5*x0,Z=z+.5-.5*z0;
   function at(t){
    if(!bend)return {x:X+t*x0,z:Z+t*z0,nx:sign*z0,nz:-sign*x0};
    const sa=Math.sin(t*halfPI),ca=Math.cos(t*halfPI);
    return {x:X+.5*(sa*x0+(1-ca)*x1),z:Z+.5*(sa*z0+(1-ca)*z1),
            nx:sign*(ca*z0+sa*z1),nz:-sign*(ca*x0+sa*x1)}
   }
   const center=at(.5);
   return {x,z,bend,at,i,center,sign,insideBend:sign*(x0*z1-z0*x1)<0,yaw:Math.atan2(center.nx,center.nz)}
  });
  curves.set(r,line);return line
 }
 const point=(p,r,y)=>[p.x+p.nx*r,y,p.z+p.nz*r];
 function face(B,sign,a,b,c,d,color){
  if(sign>0)B.quad(a,b,c,d,color);else B.quad(d,c,b,a,color)
 }
 // Sweep a shaped cross-section along the centre line. Continuous faces
 // meet at tile boundaries, including two successive 90 degree turns.
 function sweep(B,seg,profile,squared=false){
  const count=seg.bend?10:1;
  let ring;
  for(let j=0;j<=count;j++){
   const p=seg.at(j/count),last=ring;
   // The serving shelf flares out under a soft square corner. Only its
   // outer edge changes shape. Link hinges and guide rails stay concentric.
   if(squared&&seg.bend&&!seg.insideBend){
    const extra=1/Math.pow(p.nx**4+p.nz**4,.25)-1;
    ring=profile.map(([r,y])=>point(p,r+Math.max(0,r-.30)*extra*2.3,y))
   }else ring=profile.map(([r,y])=>point(p,r,y));
   if(!last)continue;
   for(let k=1;k<profile.length;k++){
    const color=profile[k][2];
    if(color)face(B,seg.sign,last[k-1],ring[k-1],ring[k],last[k],color)
   }
  }
 }
 function baseProfile(code){
  // Recessed kick plate, enamel cabinets, ash moulding, counter and both steel guides.
  return [
   [-.42,.001],[-.42,.105,'#50404b'],[-.455,.105,'#615058'],
   [-.455,.462,'#87868c'],[-.485,.462,rail],[-.485,.527,steel],
   [-.499,.538,'#e3c59d'],[-.499,.565,wood],[-.487,.577,'#ffe8b4'],
   [-.283,.577,'#efb56b'],[-.27,.586,wood],[-.254,.586,highlight],
   [-.235,.59,'#c3c7c6'],[-.227,.59,highlight],[-.227,.558,rail],
   [.227,.558,'#3b3843'],[.227,.59,rail],[.248,.59,highlight],
   [.269,.584,metal],[.277,.58,dark],[.294,.58,'#b87338'],
   [.464,.58,cream],[.493,.571,'#ffe3a4'],[.499,.559,cedar],
   [.499,.536,'#ba632e'],[.492,.523,'#894025'],[.483,.518,cream],
   [.483,.488,wood],[.466,.488,dark],[.466,.46,code],
   [.466,.448,'#ffd659'],[.45,.44,dark],[.45,.128,'#b86535'],
   [.465,.123,cream],[.465,.097,wood],[.421,.097,dark],[.421,.015,'#59383a'],
   [.405,.001,'#3c2430'],[-.42,.001,'#513536']
  ]
 }
 function dinerProfile(code,wide){
  // Half-cell clearance in concave islands keeps the returns from crossing.
  // Both ledges stay at the same height as the diner's plate stack.
  const edge=wide?.653:.499;
  return [
   [-.42,.001],[-.42,.105,'#454049'],[-.455,.105,rail],[-.455,.46,'#898789'],
   [-.487,.46,rail],[-.487,.53,steel],[-.499,.54,'#f6e7ca'],[-.499,.573,'#675356'],
   [-.476,.58,'#fffbec'],[-.315,.58,'#c5c1b9'],[-.302,.581,'#847578'],
   [-.302,.608,'#61515a'],[-.283,.632,'#fff6df'],[-.247,.632,'#e6ddcb'],
   [-.234,.619,'#aca29e'],[-.234,.558,'#35303c'],[.234,.558,'#464047'],
   [.234,.645,'#473841'],[.245,.66,'#917243'],[.281,.66,'#fffef3'],
   [.297,.65,'#edca8a'],[.297,.605,'#80716b'],[.309,.599,'#c09662'],[.319,.58,'#543332'],
   [edge-.043,.58,'#ffda73'],[edge-.015,.579,'#643126'],[edge,.566,'#53272a'],
   [edge,.53,'#442739'],[edge-.015,.503,'#c67331'],[edge-.034,.472,'#84402b'],
   [.486,.472,'#472c38'],[.466,.448,code],[.45,.44,dark],[.45,.128,'#a95d37'],
   [.465,.123,cream],[.465,.097,wood],[.421,.097,dark],[.421,.015,'#59383a'],
   [.405,.001,'#3c2430'],[-.42,.001,'#513536']
  ]
 }
 function cabinetry(B,seg,code,diner){
  const {center:p,yaw,bend}=seg;
  if(bend){
   // Slats follow the actual radius. Narrow corner fronts on concave pockets
   // are covered by the continuous moulding rather than colliding stiles.
   for(let i=0;i<10;i++){
    const a=seg.at((i+.5)/10);
    const left=point(seg.at(i/10),.452,.2),right=point(seg.at((i+1)/10),.452,.2);
    if(Math.hypot(left[0]-right[0],left[2]-right[2])<.055)break;
    B.at(a.x,0,a.z,Math.atan2(a.nx,a.nz),()=>{
     B.box(0,.285,.455,.136,.302,.019,(i%3)?'#eaaa59':'#f4bb6a');
     B.box(.049,.285,.465,.012,.292,.003,'#fac873')
    })
   }
   return
  }
  B.at(p.x,0,p.z,yaw,()=>{
   // Twin inset drawers with iron hanging pulls face the cook.
   for(const s of [-1,1]){
    const x=s*.245;
    B.box(x,.302,-.461,.475,.306,.028,'#bbc0bf');
    B.box(x,.314,-.477,.438,.273,.009,'#dddbd0');
    B.box(x,.436,-.483,.412,.01,.003,'#fff4dd');
    B.box(x,.371,-.488,.143,.027,.017,'#4c4653');
    B.box(x,.38,-.493,.119,.012,.013,'#aaa5a4');
    B.box(x,.285,.458,.46,.302,.021,'#eaab5c');
    B.box(x,.29,.471,.396,.242,.011,s===1?'#f6c172':'#f5bb6b');
    for(const d of [-1,1])B.box(x+d*.125,.29,.479,.017,.24,.007,'#d79046')
   }
   B.box(0,.287,.471,.029,.307,.023,wood);
   B.box(-.471,.287,.471,.03,.307,.023,wood);
   B.box(.471,.287,.471,.03,.307,.023,wood);
   // Timber joins and a narrow inlaid edge.
   if(diner){
    B.box(-.49,.581,-.39,.013,.003,.151,'#7c7375');
    B.box(0,.582,-.462,.99,.004,.016,'#fbf4e2');
   }else{
    B.box(-.49,.5807,.375,.014,.002,.17,'#cd9246');
    B.box(0,.5807,.452,.98,.002,.012,'#e8ab55');
    B.box(.113,.5776,-.35,.44,.002,.01,cream)
   }
   if(!(seg.i%3)){
    B.box(0,.291,.483,.145,.144,.015,dark);
    B.box(0,.291,.492,.118,.119,.008,code);
    B.box(0,.286,.497,.082,.032,.002,'#fff2b6');
    B.box(.01,.312,.497,.056,.016,.002,'#ffd16a')
   }
  })
 }
 // A complete glazed ceramic cup, tea surface and narrow wood or lacquer utensils.
 function tea(B){
  B.shade(0,.58,0,.103,.082,.29);
  B.cyl(0,.591,0,.056,.022,.056,'#325550',10);
  B.cyl(0,.647,0,.067,.104,.067,'#6a9a8b',10);
  B.cyl(0,.626,0,.068,.012,.068,'#527f79',10);
  B.cyl(0,.7,0,.071,.018,.071,'#e3e9be',10);
  B.cyl(0,.71,0,.059,.004,.059,'#324a3a',10);
  B.cyl(0,.713,0,.052,.003,.052,'#8cab48',10);
  B.box(.017,.715,.024,.034,.002,.008,'#cfdf73')
 }
 function soy(B){
  B.shade(0,.58,0,.079,.079,.26);
  B.cyl(0,.64,0,.052,.12,.052,'#482636',8);
  B.cyl(0,.642,0,.053,.049,.053,'#fff2cd',8);
  B.box(0,.64,.052,.034,.032,.006,'#cf4b37');
  B.box(-.03,.681,.038,.008,.022,.009,'#ad6b48');
  B.cyl(0,.704,0,.034,.033,.034,'#5a3239',8);
  B.cyl(0,.73,0,.044,.028,.044,'#e53a2d',8);
  B.box(0,.731,-.044,.024,.015,.035,'#ad262c')
 }
 function sticks(B){
  B.box(0,.588,0,.045,.014,.094,'#274b66');
  B.box(0,.599,0,.037,.01,.083,'#88c4bb');
  for(const s of [-1,1]){
   const z=s*.018;
   B.box(-.08,.61,z,.324,.012,.012,'#58454b');
   B.box(-.202,.611,z,.092,.014,.014,'#b72a35');
   B.box(-.151,.611,z,.009,.014,.014,'#ffdf91')
  }
 }
 function serviceSet(B,seg,stools,wide){
  const {x,z,center:p,yaw,i}=seg;
  const seat=stools.has((x+p.nx)+','+(z+p.nz));
  const phase=(x*13+z*7+30)%5;
  if(!seat&&phase!==1)return;
  B.at(p.x+p.nx*(wide?.058:0),0,p.z+p.nz*(wide?.058:0),yaw,()=>{
   if(seat){
    B.at(-.343,0,.366,0,()=>B.cache('track:tea',()=>tea(B)));
    B.at(.176,0,.384,0,()=>B.cache('track:chopsticks',()=>sticks(B)))
   }
   if(phase===1||seat&&phase===0)B.at(.34,0,.365,0,()=>B.cache('track:soy',()=>soy(B)))
  })
 }
 function raisedProfile(tier){
  const [trim,brass,beam]=tier>2?['#a04548','#ffb232','#fff2b0']:['#116973','#3ecabd','#d5fff1'];
  return [
   [-.258,.858],[-.258,.873,rail],[-.258,.897,trim],[-.258,.907,brass],
   [-.244,.92,beam],[-.223,.92,brass],[-.212,.914,rail],[-.212,.899,rail],
   [.212,.899,'#383d53'],[.212,.914,rail],[.221,.92,beam],
   [.247,.92,brass],[.258,.907,beam],[.258,.898,brass],[.258,.872,trim],
   [.258,.858,rail],[.24,.851,'#4b4954'],[-.246,.851,'#a0adaf'],[-.258,.858,rail]
  ]
 }
 function elevatedFrame(B,seg,tier){
  const {center:p,yaw}=seg,accent=tier>2?'#fab549':'#22b4ac';
  B.at(p.x,0,p.z,yaw,()=>{
   // The front half of each post stays open for the chef's hands.
   for(const u of [-.443,.443]){
    B.box(u,.602,-.322,.098,.052,.098,rail);
    B.box(u,.704,-.322,.054,.222,.054,steel);
    B.box(u+.014,.704,-.295,.012,.219,.006,highlight);
    B.box(u,.61,-.322,.1,.016,.102,accent);
    B.box(u,.831,-.322,.069,.064,.068,rail);
    B.box(u,.863,-.284,.067,.032,.131,metal)
   }
  })
 }
 function modelTrack(B,q,scene){
  const line=path(q),tier=q.tier||1,code=accent[q.index%accent.length]||accent[0];
  const diner=replayLayout19(),wide=diner&&!line.some(seg=>seg.insideBend);
  const base=diner?dinerProfile(code,wide):baseProfile(code),upper=tier>1&&raisedProfile(tier);
  const stools=new Set(scene.props.filter(o=>o.type==='stool').map(o=>Math.floor(o.x)+','+Math.floor(o.z)));
  for(const [x,z] of q.inside){
   B.box(x+.5,.064,z+.5,1,.128,1,'#989392');
   B.box(x+.5,.1315,z+.5,.985,.007,.985,(x+z)&1?'#c9c5b9':'#d3cfc1');
   B.box(x+.023,.1355,z+.5,.015,.0015,.969,'#e9e4d0')
  }
  for(const seg of line){
   sweep(B,seg,base,diner);
   // Overlap narrow contact ellipses along the drawer fronts, so the
   // shadow follows a continuous base instead of separate tiled spots.
   const samples=seg.bend?4:3;
   for(let i=0;i<samples;i++){
    const p=seg.at((i+.5)/samples);
    B.at(p.x,0,p.z,Math.atan2(p.nx,p.nz),()=>B.shade(0,.001,.042,seg.bend?.54:.86,.536,.103))
   }
   cabinetry(B,seg,code,diner);
   if(!seg.bend)serviceSet(B,seg,stools,wide);
   if(upper){
    sweep(B,seg,upper);
    if(!seg.bend)elevatedFrame(B,seg,tier)
   }
  }
 }
 // Each link follows its own two tangent planes. They converge on the
 // small radius of a corner like the leaves of a fan, instead of cutting
 // through the rails as rigid boxes rotating around their centres would.
 function links(B,line,seg,j,phase,y,express,tier,slat,diner){
  const n=line.length,sign=seg.sign,i=seg.i;
  const a=t=>t<0?line[(i+n-1)%n].at(1+t):t>1?line[(i+1)%n].at(t-1):seg.at(t);
  const travel=phase+j/6,p=a(travel+.008),r=a(travel+.144),s=a(travel+.159);
  const width=express?.206:.222;
  const shade=express?['#53566b','#5d6173','#575b6a']:diner?['#c7b48d','#cdbb94','#c1ae88']:['#c1c3c5','#c6c9ca','#bdbfc0'];
  const id=(j+6-slat)%3;
  const l0=point(p,-width,y),r0=point(p,width,y),l1=point(r,-width,y),r1=point(r,width,y);
  const l2=point(s,-width,y-.003),r2=point(s,width,y-.003);
  face(B,sign,l0,l1,r1,r0,shade[id]);
  if(diner){
   // Polished leading edge and two steel shoulders on each hinged brass slat.
   for(const [u,v] of [[-.222,-.164],[.164,.222]])
    face(B,sign,point(p,u,y+.0015),point(r,u,y+.0015),point(r,v,y+.0015),point(p,v,y+.0015),id?'#c3c4c2':'#ababa8')
  }
  face(B,sign,l1,l2,r2,r1,express?'#81879b':'#f8f6e8');
  face(B,sign,l2,point(s,-width,y-.015),point(s,width,y-.015),r2,rail);
  face(B,sign,l0,r0,point(p,width,y-.015),point(p,-width,y-.015),steel);
  if(!id){
   const v=express?.183:.187,w=v-.029;
   face(B,sign,point(p,w,y+.001),point(r,w,y+.001),point(r,v,y+.001),point(p,v,y+.001),express?(tier>2?'#ffb02b':'#56d8c6'):'#8f9094')
  }
 }
 function movingTrack(B,q,scene,visible){
  const line=path(q),tier=q.tier||1,now=q.t??scene.t??0;
  const offset=(q.belt||0)*6,phase=(offset-Math.floor(offset))/6,diner=replayLayout19();
  const rapid=now*(tier>2?9.4:6.8),aux=(rapid*6-Math.floor(rapid*6))/6;
  for(const seg of line){
   const {center:p,i}=seg;
   if(visible&&!visible(p.x,p.z))continue;
   for(let j=0;j<6;j++)links(B,line,seg,j,phase,low,false,tier,Math.floor(offset)%3,diner);
   if(tier>1){
    for(let j=0;j<6;j++)links(B,line,seg,j,aux,high,true,tier,Math.floor(rapid*6)%3);
    const n=line.length,d=(rapid-i)%n;
    if((d+n)%n<1.5){
     B.at(p.x,0,p.z,seg.yaw,()=>B.box(0,high+.011,.235,.167,.011,.032,tier>2?'#ffe586':'#86ffef'))
    }
   }
  }
 }
 Object.assign(globalThis,{modelTrack,movingTrack})
})();
