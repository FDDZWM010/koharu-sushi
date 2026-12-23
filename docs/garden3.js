// Koharu's harbour district. A complete immutable three-dimensional parcel,
// with no image assets and no calls into the shop simulation's random stream.
;(() => {
 'use strict';
 const pi=Math.PI,turn=pi*2,wood='#965335',cedar='#b96a3c',bark='#633c38',dark='#44303c',
   slate='#464860',cream='#fff1bb',gold='#ffc45d',stone='#ad9981',red='#df4336',
   newLeaf='#93be55',leaf='#5f9448',moss='#397251';
 const paving=['#e3ba8b','#dfb788','#f0c796','#eac18e','#dcb494'];
 const pink=['#ca5973','#e47885','#f1919b','#ffafb5','#ffd1c4','#fff0d4'];
 const green=['#225743','#30714b','#509454','#7ab453','#a8ca58','#e3e789'];
 const autumn=['#a34330','#da4a31','#eb6934','#ff8d39','#ffc149','#ffea83'];
 const snow=['#416579','#50808a','#80bac2','#b8e2e9','#eef8fa','#ffffff'];
 const lime=['#1e625b','#268454','#4d9e4b','#7cbc4c','#b4dc54','#e3f693'];
 const amber=['#8e4d27','#bd732a','#eb9625','#ffc83b','#ffe17c','#fff3c2'];
 const gardens=[
  {trees:[pink,green,pink],grass:'#98bd64',flecks:['#abc96a','#7ba458'],buds: ['#ff99bc','#fff2e8','#e881a8']},
  {trees:[green,lime,lime],grass:'#78b85d',flecks:['#b1dc54','#5a9e57'],buds:['#8e90e4','#8addeb','#c3b7fe']},
  {trees:[autumn,amber,autumn],grass:'#cb9f50',flecks:['#edbb55','#ae743e'],buds:['#ff7747','#fbd154','#fff1bf']},
  {trees:[snow,snow,snow],grass:'#d6e9ed',flecks:['#fffafa','#bed8df'],buds:['#db425c','#fbf4eb','#e66783']}
 ];
 function rng(x,z){
  let a=Math.imul(0x85157af5,x+37)^Math.imul(0xe10da5c5,z+111);
  return ()=>((a=Math.imul(1664525,a)+1013904223>>>0)/4294967296)
 }
 function tree(B,x,z,size,c,r){
  const u=r()*.34-.16;
  B.at(x,0,z,turn*r(),()=>{
   B.shade(.15,.004,.06,.94,.72,.26);
   B.shade(0,.003,0,.35,.27,.4);
   B.rod(0,-.06,0,u,.78,.06,.12,bark,6);
   B.rod(u,.64,.06,-u,1.46,-.08,.086,wood,6);
   for(let j=0;j<4;j++){
    const a=pi*.5*j+.44,radius=.48+.13*r(),tx=Math.cos(a)*radius,tz=Math.sin(a)*radius;
    B.rod(0,.03,0,tx*.49,.033,tz*.49,.055,bark,4);
    B.rod(u,.61+j*.065,.06,tx,1.17+j*.074,tz,.061,bark,5);
    B.rod(tx*.65+u*.3,1+j*.05,tz*.65,tx*.9,1.46+j*.05,tz*.8,.047,wood,5);
   }
   // Layered polyhedral clusters shade one another, with coloured buds at
   // branch tips. The trunk and low canopy remain visible from below.
   B.ball(0,1.38,0,.72,.53,.73,c[1],7,4);
   for(let j=0;j<7;j++){
    const a=turn*j/7,tx=Math.cos(a),tz=Math.sin(a),y=1.16+r()*.35;
    B.ball(tx*.57,y,tz*.57,.47,.31+r()*.07,.46,c[j%2+1],6,3);
    B.ball(tx*.53,y+.17,tz*.53,.44,.30,.43,c[2+j%3],6,3);
    B.box(tx*.947,y+.21,tz*.947,.13,.092,.126,c[5]);
    B.box(tx*.75,y+.43,tz*.75,.125,.086,.111,c[5-j%2]);
   }
   B.ball(.03,1.73,-.06,.66,.45,.61,c[3],7,4);
   B.ball(.15,1.98,.09,.40,.24,.38,c[4],6,3);
   for(let j=0;j<10;j++){
    const a=turn*r(),d=.33+r()*.84;
    B.box(Math.cos(a)*d,.013,Math.sin(a)*d,.085,.02,.04,c[2+j%3]);
   }
  },size)
 }
 function lamp(B,x,z,k,night){
  B.at(x,0,z,0,()=>{
   const granite='#766972',light=night?'#ffda60':'#ffe9a8';
   B.shade(.04,.008,0,.38,.32,.32);
   B.box(0,.042,0,.58,.09,.58,granite);
   B.box(0,.13,0,.43,.09,.43,stone);
   B.cyl(0,.36,0,.116,.4,.116,'#a59081',6);
   B.box(0,.565,0,.56,.12,.56,granite);
   B.box(0,.632,0,.48,.052,.48,'#d7bb91');
   B.box(0,.81,0,.32,.31,.32,light);
   for(const s of [-.17,.17])for(const v of [-.17,.17])B.box(s,.81,v,.052,.33,.052,bark);
   B.box(0,.97,0,.65,.08,.65,granite);
   for(let j=0;j<3;j++)B.box(0,1.04+j*.062,0,.51-j*.123,.069,.51-j*.123,j===1?stone:'#968581');
   B.ball(0,1.25,0,.079,.092,.079,slate,5,3)
  },k)
 }
 function bench(B,x,z,a,verm=false){
  B.at(x,0,z,a,()=>{
   const timber=verm?red:cedar;
   B.shade(.06,.008,.03,1.09,.4,.27);
   for(const k of [-.79,.79]){
    for(const v of [-.211,.211])B.box(k,.16,v,.104,.32,.112,bark);
    B.box(k,.30,0,.11,.09,.6,dark);
    B.box(k,.5,-.251,.09,.48,.083,bark)
   }
   for(const v of [-.206,0,.206])B.box(0,.365,v,2,.081,.19,timber);
   for(const y of [.54,.698]){
    B.box(0,y,-.197,2,.139,.072,timber);
    for(const s of [-.79,.79])B.box(s,y,-.155,.035,.035,.02,gold)
   }
  })
 }
 function planter(B,x,z,flowers,r){
  B.at(x,0,z,0,()=>{
   B.shade(.02,0,0,.57,.25,.24);
   B.box(0,.126,0,.95,.251,.41,wood);
   B.box(0,.236,0,1,.082,.458,cedar);
   B.box(0,.276,0,.9,.028,.36,dark);
   for(let j=0;j<4;j++){
    const a=j*.21-.305,b=(r()-.5)*.12,h=.415+r()*.07;
    B.box(a,.337,b,.22,.161,.221,j%2?leaf:moss);
    B.box(a+.05,h-.066,b+.077,.14,.14,.127,newLeaf);
    B.ball(a,h,b,.112,.098,.104,flowers[j%flowers.length],5,3);
    B.box(a,h+.065,b+.015,.056,.055,.054,cream)
   }
  })
 }
 function pond(B,x,z,r){
  B.at(x,0,z,0,()=>{
   B.cyl(0,.012,0,2.625,.05,2.18,'#345e65',20);
   B.cyl(0,.035,0,2.46,.042,2.05,'#4394a0',20);
   for(let j=0;j<24;j++){
    const a=j*turn/24;
    B.ball(Math.cos(a)*2.53,.135,Math.sin(a)*2.13,.37,.21+r()*.097,.39,
     ['#887f76','#ae9c80','#d6bf92','#847974'][j%4],6,3)
   }
   // Rock shadows, carp with separate tails and three small lotus clusters.
   for(let j=0;j<18;j++){
    const a=r()*turn,d=.30+r()*1.5;
    B.box(Math.cos(a)*d,.064,Math.sin(a)*d*.84,.1+r()*.32,.017,.044,j%3?'#6cc4c0':'#aff1ce')
   }
   for(const [u,v,a] of [[-.82,.22,-.39],[.64,-.46,1.78],[.47,.79,-1.23]]){
    B.at(u,.081,v,a,()=>{
     B.ball(0,0,0,.325,.081,.105,cream,7,3);
     B.box(.11,.054,0,.15,.067,.143,'#ff693f');
     B.box(-.1,.058,-.031,.09,.06,.11,red);
     for(const s of [-1,1])B.beam(-.25,0,0,-.42,.026,s*.083,.064,.055,'#f38450')
    })
   }
   for(const [u,v] of [[-1.46,-.89],[1.77,.32],[-1.05,1.18]]){
    B.cyl(u,.09,v,.295,.07,.24,moss,7);B.cyl(u+.241,.103,v-.19,.205,.08,.17,newLeaf,6);
    B.ball(u,.161,v,.125,.097,.134,'#ffb6b9',5,3);
    B.box(u,.236,v,.086,.067,.088,gold)
   }
  })
 }
 function teaShade(B,x,z){
  B.at(x,0,z,0,()=>{
   B.shade(.11,.009,.07,1.49,1.4,.23);
   B.cyl(0,.058,0,.22,.12,.22,slate,8);
   B.cyl(0,.86,0,.05,1.69,.05,cedar,7);
   const edge=a=>[Math.cos(a)*1.26,1.38,Math.sin(a)*1.26];
   for(let i=0;i<16;i++){
    const p=edge(i*turn/16),q=edge((i+1)*turn/16);
    B.tri([0,1.83,0],q,p,i%2?'#eb5839':'#cc3630');
    B.beam(0,1.79,0,p[0],1.349,p[2],.032,.034,wood);
    B.beam(...p,...q,.055,.056,i%4?red:cream)
   }
   B.cyl(0,1.836,0,.11,.1,.11,dark,8)
  })
 }
 // Two traditional snow hares. Nandina leaves for ears, red berries for eyes.
 function rabbit(B,x,z,a,k){
  B.at(x,0,z,a,()=>{
   B.shade(0,.01,0,.44,.57,.27);
   B.ball(0,.205,0,.36,.31,.489,'#f8fcfe',9,5);
   B.ball(0,.232,-.456,.134,.144,.152,'#daeefa',7,4);
   for(const d of [-1,1]){
    B.ball(d*.149,.305,.411,.044,.044,.038,'#b8243e',6,3);
    B.pose(d*.123,.474,.067,0,-.7,-d*.31,()=>{
     B.ball(0,.155,0,.086,.26,.043,'#296751',6,4);
     B.beam(0,0,.04,0,.327,.04,.015,.018,'#91bf51')
    })
   }
  },k)
 }
 function park(B,x,z,r,index,night,q){
  const {trees,grass,flecks,buds}=gardens[q];
  B.box(8,-.23,8,16,.32,16,grass);
  B.at(0,-.07,0,0,()=>{
   // Garden lanterns flank a dry stone walk. The next block always starts
   // at the same path centre even when its theme is different.
   for(let j=0;j<16;j++){
    const u=8+.5*Math.sin(j*turn/16)+.16*(j%2*2-1);
    B.cyl(u,.01,j+.5,.68,.059,.431,'#967e66',7);
    B.cyl(u-.038,.039,j+.47,.62,.045,.393,j%3?'#d9be95':'#c9a980',7)
   }
   for(let j=0;j<56;j++){
    const u=.3+r()*15.4,v=.26+r()*15.48;if(Math.abs(u-8)<1.2)continue;
    B.box(u,.01,v,.09+r()*.34,.022,.088,flecks[j%3?0:1]);
    if(!(j%3))B.box(u+.08,.048,v,.075,.09,.068,buds[j%2])
   }
   tree(B,3.76,3.94,1.21,trees[0],r);
   tree(B,12.37,4.11,1.12,trees[index%2?1:2],r);
   tree(B,3.86,12.36,1.10,trees[index===1?2:1],r);
   lamp(B,6.37,2.17,.89,night);lamp(B,9.52,13.82,.92,night);
   bench(B,4.68,7.64,pi*.5);
   if(q===3){
    rabbit(B,6.26,4.22,.76,1.18);rabbit(B,6.33,5.19,1.72,.76);
    B.box(4.431,.786,7.64,.129,.064,2.04,snow[4]);
   }
   if(index%2===0){
    pond(B,11.97,10.38,r);
    lamp(B,13.78,7.71,.85,night);
   }else{
    teaShade(B,11.23,9.78);bench(B,12.2,9.84,-pi*.5,true);
    planter(B,12.18,11.71,buds,r);
    planter(B,11.12,11.71,[gold,cream],r)
   }
   for(const [x0,z0] of [[1.45,6.3],[5.39,1.43],[14.65,4],[3.02,14.54],[12.19,13.59],[6.18,9.39]]){
    if(q===3)B.ball(x0-.02,.413,z0,.518,.144,.369,snow[4],7,3);
    B.shade(x0,.003,z0,.65,.418,.25);
    B.ball(x0,.176,z0,.56,.318,.42,moss,6,3);
    B.ball(x0-.23,.237,z0+.18,.36,.254,.32,newLeaf,6,3);
    for(let h=0;h<3;h++)B.box(x0-.3+.24*h,.458,z0+.16+r()*.11,.086,.112,.089,buds[h])
   }
  })
 }
 const facades=[
  ['#278784','#46445a','#68687b','#e49a49'],
  ['#bf3939','#3a4355','#52657a','#ffd881'],
  ['#4e6591','#6b4446','#8f6056','#f9b75e'],
  ['#678641','#39445e','#506780','#ffe082']
 ];
 function streetShop(B,x,type,night,winter){
  const [cloth,roof,ribs,glass]=facades[type],paper=night?'#ffae47':glass;
  B.at(x,0,6.43,0,()=>{
   B.shade(0,0,1.79,3.87,1.25,.33);
   B.box(0,.086,0,7.17,.18,4.71,'#72605a');
   B.box(0,1.306,0,7.04,2.35,4.42,'#ffdea2');
   B.box(0,.423,-2.224,7.055,.537,.135,wood);
   B.box(0,2.198,-2.224,7.07,.298,.143,bark);
   for(const u of [-2.159,0,2.159]){
    const window=u!==0;
    B.box(u,window?1.40:1.13,-2.231,1.48,window?.95:1.93,.166,bark);
    B.box(u,window?1.40:1.36,-2.325,1.335,window?.74:1.214,.07,window?paper:cedar);
    for(const s of [-.433,0,.433])B.box(u+s,window?1.41:1.36,-2.38,.055,window?.78:1.275,.056,wood);
    B.box(u,1.33,-2.382,1.38,.052,.061,bark);
    B.box(u,1.946,-2.391,1.73,.127,.438,ribs)
   }
   // Gables, rafters and sloping roof pans. Timber strips follow pitch.
   for(const s of [-1,1]){
    const a=s*3.52;
    B.tri([a,2.474,-2.21],[a,2.474,2.21],[a,3.062,0],cream);
    for(const k of [-2.17,0,2.17])B.box(a,1.207,k,.156,2.21,.16,bark);
    B.box(a,.39,0,.14,.49,4.44,wood);
    B.box(a,2.239,0,.143,.18,4.5,bark);
    B.pose(0,2.785,s*1.335,0,s*.254,0,()=>{
     B.box(0,0,0,7.78,.18,2.78,roof);
     for(let j=-12;j<=12;j++)B.box(.316*j,.11,0,.092,.086,2.85,j%4?ribs:'#786978');
     if(winter){
      // A layer of snow on each pan, broken by narrow strips of dark tile.
      for(let j=-3;j<=3;j++){
       const size=2.14+.18*Math.cos(3*j+type);
       B.box(1.08*j,.193,s*(size*.5-1.26),1.086,.09,size,snow[4]);
       B.ball(1.08*j,.181,s*(size-1.29),.54,.061,.133,snow[4],7,3);
      }
     }
     B.box(0,-.09,s*1.238,7.74,.14,.18,bark);
     B.box(0,-.043,s*1.374,7.91,.109,.111,ribs)
    })
   }
   B.box(0,3.201,0,7.85,.185,.365,ribs);
   if(winter)B.box(0,3.376,0,7.98,.085,.311,snow[4]);
   B.box(0,3.298,0,7.94,.11,.194,roof);
   for(const k of [-3.48,-1.12,1.12,3.48]){
    B.box(k,1.236,2.266,.185,2.26,.218,bark);
    B.box(k,.25,2.271,.234,.232,.244,stone);
    B.box(k,1.932,2.385,.267,.156,.395,cedar)
   }
   B.box(0,2.157,2.258,7.2,.307,.254,wood);
   B.box(0,2.293,2.419,7.32,.094,.15,bark);
   B.box(0,1.994,2.347,7.23,.081,.175,bark);
   // Warm lattice windows and sliding doors, wooden steps and hanging noren.
   for(const s of [-1,1]){
    B.box(s*2.28,1.167,2.222,2.158,1.533,.084,paper);
    B.box(s*2.28,.417,2.291,2.17,.52,.147,wood);
    for(let j=0;j<7;j++)B.box((1.46+.277*j)*s,1.206,2.286,.045,1.427,.064,bark);
    for(const y of [.69,1.164,1.61])B.box(2.28*s,y,2.306,2.18,.057,.091,wood);
    B.box(s*2.28,.683,2.411,2.25,.125,.395,cedar);
    B.box(s*.526,1.049,2.257,1.031,1.823,.122,bark);
    B.box(s*.514,1.198,2.326,.88,1.302,.059,'#ffe5ae');
    for(const j of [.288,.511,.736])B.box(j*s,1.16,2.37,.055,1.38,.055,wood);
    for(const y of [.593,1.139])B.box(.514*s,y,2.384,.94,.058,.056,wood);
    B.box(s*.105,.856,2.378,.043,.165,.044,gold);
    const u=3.198*s;
    B.box(u,2.131,2.632,.045,.502,.045,bark);
    B.cyl(u,1.708,2.632,.174,.562,.174,'#f2492d',8);
    B.cyl(u,1.7,2.632,.198,.362,.198,'#fc6739',8);
    for(const h of [1.446,1.968])B.cyl(u,h,2.632,.145,.086,.145,dark,7);
    B.box(u,1.681,2.829,.085,.14,.041,cream)
   }
   B.box(0,.093,2.516,2.447,.185,.62,stone);
   B.box(0,.046,2.94,2.604,.094,.34,'#ba9676');
   B.box(0,2.098,2.623,2.93,.06,.061,wood);
   for(let j=-2;j<=2;j++){
    B.pose(j*.478,1.758,2.656,0,.036*(1+j%3),0,()=>{
     B.box(0,0,0,.455,.71,.047,cloth);
     B.box(0,-.281,0,.45,.04,.061,cream);
     if(!j){
      B.box(0,.061,.028,.214,.212,.034,cream);
      B.box(0,.064,.049,.1,.102,.026,cloth)
     }
    })
   }
   // Market stand with real trays of fruit or skewers of dango.
   const s=type%2?1:-1;
   B.at(s*2.275,0,2.919,0,()=>{
    B.box(0,.281,0,1.417,.541,.596,wood);
    B.box(0,.55,0,1.56,.08,.687,bark);
    for(const u of [-.56,.56])B.box(u,.31,.301,.078,.479,.063,cedar);
    for(let j=-1;j<=1;j++){
     B.box(j*.461,.618,0,.441,.113,.574,cedar);
     for(let k=-1;k<=1;k++){
      B.ball(j*.461,.711,k*.133,.124,.108,.107,(type%2?[pink[4],cream,newLeaf]:['#f28e27',red,'#b8c83e'])[j+1],5,3)
     }
    }
   })
  })
 }
 function approach(B,col,q){
  // Stone pavers, with a shallow recess for the joints in the mortar.
  const stone=['#f5ebe1','#eee1d6','#e2d7cd','#e7dfd6','#ebe2d8'];
  B.box(8,-.076,12.75,16,.144,6.5,'#b3a79f');
  const rows=32,step=6.5/rows,cols=38;
  for(let i=0;i<rows;i++){
   const s=9.5+i*step+.012,t=s+step-.024;
   for(let j=0;j<cols+(i&1);j++){
    const l=(j-(i&1)*.5)*16/cols;
    const a=Math.max(0,l)+.012,b=Math.min(16,l+16/cols)-.012;
    B.quad([a,0,s],[a,0,t],[b,0,t],[b,0,s],stone[(j*7+i*3+i*j)%5])
   }
  }
  if(col!==0)return;
  // Keep the 3.8-unit entrance, the ramp and both pedestrian lanes clear.
  const leaves=q===3?['#accdba','#fbf8eb','#d5e4df']:['#549931','#79b835','#98cf44'];
  for(const [a,b] of [[0,6.1],[9.9,16]]){
   const m=(a+b)*.5,w=b-a;
   B.box(m,.055,15.81,w,.11,.38,'#73625c');
   B.box(m,.118,15.81,w,.036,.405,'#fff3e0');
   B.box(m,.171,15.808,w-.06,.104,.33,'#386629');
   for(let j=0;j<36;j++){
    const x=a+.04+(j+.5)*(w-.08)/36;
    const h=.095+.011*((j*13)%5);
    B.box(x,.2+h*.5,15.81,.173,h,.295,leaves[j%2]);
    B.box(x+.018,.193+h,15.84+.069*Math.sin(j*1.7),.143,.052,.125,leaves[1+(j%2)])
   }
  }
 }
 function market(B,col,r,night,q){
  const {trees,buds}=gardens[q];
  B.box(8,-.29,8,16,.205,16,'#79635a');
  B.at(0,-.07,0,0,()=>{
   // A service road behind the row of shops.
   B.box(8,-.093,1.75,16,.105,3.5,'#666270');
   for(let j=0;j<4;j++)B.box(j*4+1.12,-.041,1.75,1.79,.012,.082,'#faf0cc');
   B.box(8,-.038,3.149,16,.01,.072,'#ffca69');
   B.box(8,-.06,6.496,16,.12,6.02,'#c79874');
   B.box(8,-.043,3.514,16,.102,.22,stone);
   streetShop(B,4,(col*2)&3,night,q===3);
   streetShop(B,12,(1+col*2)&3,night,q===3);
   // Brick by brick sidewalk. Its southern edge meets the shop door.
   const stoneWalk=replayLayout19();
   if(stoneWalk)approach(B,col,q);
   else B.box(8,-.084,12.75,16,.099,6.5,'#af8666');
   if(!stoneWalk)for(let j=0;j<9;j++){
    for(let h=0;h<12+(j&1);h++){
     const x=Math.max(h-.5*(j&1),0)*4/3,b=Math.min(h+1-.5*(j&1),12)*4/3;
     B.box((x+b)*.5,-.022,9.5+(j+.5)*6.5/9,b-x-.021,.044,6.5/9-.018,paving[Math.floor(r()*5)])
    }
   }
   for(let j=0;j<16;j++)B.box(j+.5,.009,10.334,.974,.025,.165,'#ecae4d');
   if(!stoneWalk)for(let j=0;j<4;j++){
    const x=j*4+2;
    B.box(x,.005,14.733,.93,.018,.231,'#665553');
    for(let i=-3;i<=3;i++)B.box(x+.113*i,.017,14.733,.036,.011,.204,'#b9957a')
   }
   tree(B,.925,9.86,.796,trees[0],r);
   const lightZ=stoneWalk?11.15:15.24;
   lamp(B,4.81,lightZ,.59,night);lamp(B,11.19,lightZ,.59,night);
   // A small bamboo screen at the end of the service lane. The canes
   // vary in height, with raised nodes and angular leaves in pairs.
   B.box(8,.22,9.46,.934,.44,.452,bark);
   for(let j=-1;j<=1;j++){
    const x=8+j*.299,h=[1.376,1.903,1.568][j+1];
    B.cyl(x,.19+h*.5,9.417,.062,h-.22,.062,j?leaf:newLeaf,6);
    for(let k=0;k<3;k++){
     const y=h-.299*k,s=(j+k)%2?1:-1;
     B.cyl(x,y,9.417,.075,.041,.075,moss,6);
     B.beam(x,y,9.417,x+s*.298,y+.153,9.517,.096,.057,k===1?leaf:newLeaf);
     B.beam(x,y,9.417,x-s*.187,y+.173,9.548,.094,.062,moss)
    }
   }
   planter(B,8,9.986,buds,r);
   if(q===3){
    for(let j=0;j<12;j++){
     if(col!==0||j<5||j>6)B.ball(.8+j*1.3,.012,15.72+.07*Math.cos(j),.66,.074,.208,snow[4],7,3);
     B.ball(.8+j*1.3,.01,9.57,.755,.11,.261,snow[4],7,3)
    }
    rabbit(B,9.12,9.934,-.26,.94);rabbit(B,9.75,9.856,-.61,.63)
   }
   if(col===0){
    B.pose(8,-.01,15.625,0,-Math.atan(.07/.75),0,()=>{
     B.box(0,0,0,2.2,.09,.751,wood);
     for(let j=-4;j<=4;j++)B.box(j*.236,.047,0,.211,.01,.712,cedar)
    })
   }
  })
 }
 function shoreline(B,col,row,r){
  B.box(8,-.35,8,16,.251,16,'#468e9e');
  for(let i=0;i<72;i++)B.box(.612+r()*14.739,-.23,.081+r()*15.83,.08+r()*1.13,.023,.046+r()*.1,i%3?'#54aead':'#89d8c3');
  function quay(x,z,a){
   B.at(x,0,z,a,()=>{
    B.box(0,-.227,0,16,.315,.53,'#806c75');
    for(let j=0;j<16;j++)B.box(j-7.5,-.042,0,.96,.089,.62,'#c5a580');
    for(let j=0;j<8;j++)B.box(j*2-7.41,.171,0,.145,.457,.136,bark);
    B.box(0,.29,0,16,.074,.082,wood)
   })
  }
  if(row>=-1&&row<=4&&col===-3)quay(15.71,8,pi/2);
  if(row>=-1&&row<=4&&col===4)quay(.29,8,pi/2);
  if(col>=-2&&col<=3&&row===-2)quay(8,15.71,0);
  if(col>=-2&&col<=3&&row===5)quay(8,.29,0)
 }
 // World-space particles stay outdoors, drift at simulation speed and are
 // occluded by walls and eaves in both the cutaway and walking cameras.
 globalThis.gardenBreeze=function(B,view,scene,x,z,q){
  if(q===1&&!scene.night||x< -32||x>48||z< -16||z>64)return;
  const t=scene.t||0,r=rng(x+97,z-19),street=z===-16,winter=q===3;
  const count=winter?34:16;
  for(let i=0;i<count;i++){
   const seed=r()*turn,speed=.09+.07*r();
   const u=x+1+14*r()+.64*Math.sin(seed+1.15*t);
   const v=z+(street?10.3+5*r():1+14*r())+.29*Math.cos(seed+.7*t);
   const a=seed+2*t,progress=(seed/turn+speed*t)%1;
   const h=q===1?.72+.45*Math.sin(a*.64):(1-progress)*(winter?4.3:2.69);
   if(!view.visible(u,v,.14,h))continue;
   const size=q===1?.038+.018*Math.sin(a):winter?.045:.077;
   const color=q===1?'#fff99d':winter?'#ffffff':q===0?pink[3+i%3]:autumn[1+i%4];
   if(winter||q===1)B.box(u,h,v,size,size,size,color);
   else B.pose(u,h,v,a*.66,.87*Math.sin(a),.44*Math.cos(a),()=>{
    B.quad([-size,0,0],[0,.013,size*.5],[size,0,0],[0,.013,-size*.5],color);
    B.tri([-size,0,0],[0,-.025,size*.48],[size,0,0],color)
   })
  }
 };
 globalThis.modelGarden=function(B,scene,{x,z,w=16,h=16,quarter=0}){
  const col=Math.round(x/16),row=Math.round(z/16),r=rng(x,z);
  B.at(x,0,z,0,()=>{
   if(col< -2||col>=4||row< -1||row>=5)shoreline(B,col,row,r);
   else if(row===-1)market(B,col,r,scene.night,quarter);
   else park(B,x,z,r,(col*3+row*5+col*row)&3,scene.night,quarter)
  })
 }
 globalThis.orchard19=function(B,q,cut){
  const r=rng(83,91),g=gardens[q];
  B.box(2.47,.009,8,4.93,.012,16,g.grass);
  B.box(4.47,.03,8,.58,.045,16,'#b2b094');
  B.box(4.12,.035,8,.065,.07,16,'#806041');
  if(!cut&&q===0){
   // Three staggered rows of low-trunked flowering cherries. A closed,
   // scalloped mesh under the blossom clusters keeps the crowns full in
   // profile and from above without drawing hidden layers of branches.
   const petals=['#ff9fba','#ffb8d1','#ffcadb','#ffdde7','#ffe9ef'];
   function cherry(x,z,size){
    B.at(x,0,z,r()*turn,()=>{
     B.shade(.05,.014,.04,.63,.58,.24);
     B.rod(0,.012,0,.04,.63,.03,.092,'#b67a57',6);
     for(const side of [-1,1])B.rod(.02,.28,0,side*.32,.68,.1,.047,'#be805a',4);
     // Bell-shaped envelope, irregular at the hem and round at the tip.
     let prev;
     const layers=[[.41,.3],[.62,.74],[.95,.75],[1.3,.61],[1.73,.47],[1.98,.31]];
     for(let k=0;k<layers.length;k++){
      const [h,radius]=layers[k],ring=[];
      for(let j=0;j<12;j++){
       const angle=j*turn/12,reach=radius*(j%2?.95:1.02);
       ring.push([Math.sin(angle)*reach,h+(j%2?.032:-.044),Math.cos(angle)*reach])
      }
      for(let j=0;j<12;j++){
       const n=(j+1)%12;
       if(prev)B.quad(prev[j],prev[n],ring[n],ring[j],petals[k-1]);
       else B.tri([0,.415,0],ring[n],ring[j],'#e194ac');
       if(k===layers.length-1)B.tri(ring[j],ring[n],[0,2.06,0],petals[4])
      }
      prev=ring
     }
     for(let j=0;j<12;j++){
      const a=j*turn/12,upper=j%2,u=Math.sin(a),v=Math.cos(a);
      const h=(upper?1.25:.78)+r()*.09,d=upper?.358:.502;
      B.ball(d*u,h,d*v,.424,.405,.424,petals[2+upper+(j%3===1?1:0)],5,3);
      if(upper)B.tri([u*.65,.95,v*.65],[u*.722-v*.05,1.12,v*.722+u*.05],
       [u*.742+v*.05,1.1,v*.742-u*.05],petals[4])
     }
    },size)
   }
   for(let row=0;row<3;row++)for(let i=0;i<(row===1?11:12);i++){
    cherry(3.33-1.33*row,(i+.5+(row%2)*.5)*4/3,.98+.058*r())
   }
  }else if(!cut)for(let i=0;i<11;i++){
   tree(B,3.13+.13*(i%2),.76+i*1.44,1.14+.08*r(),g.trees[i%3],r);
   if(i%2)tree(B,1.17,.53+i*1.39,1.26,g.trees[(i+2)%3],r)
  }
  for(let j=0;j<66;j++)B.box(3.74+r()*.46,.04,r()*16,.076,.04,.06,g.buds[j%3]);
  B.box(4.91,cut?.1:.548,8,.15,cut?.2:1.096,16,'#fff1c6');
  B.box(4.99,.1,8,.03,cut?.18:.32,16,'#bb7134');
  if(!cut)for(let j=0;j<112;j++)B.box(5.011,.19,(j+.5)/7,.015,.35,.112,j%3?'#e5a14f':'#f4c475');
  B.box(4.905,cut?.22:1.1,8,.19,.072,16.05,'#94532a');
  B.box(4.905,cut?.269:1.155,8,.18,.04,16.05,'#323858')
 }
})();
