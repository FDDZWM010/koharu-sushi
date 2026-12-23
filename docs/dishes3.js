// Modelling is in local station coordinates. All plate profiles and flesh
// stripes are geometry, seen from above, underneath and across the counter.
;(()=>{
 'use strict';
 const tau=Math.PI*2,cream='#fff6da',pearl='#fffdec',nori='#193038',noriEdge='#365153';
 const fish=[
  ['#ff6b32','#d93922','#ffe7a9','#f96a37','#0c8178','#56ddc6'],
  ['#ed324b','#a8153d','#ffadb0','#ff6075','#254c82','#79baff'],
  ['#ffcf24','#dd7816','#fff494','#f7a51d','#b42640','#ff6964'],
  ['#ff856c','#de3c22','#fff2c0','#ff644d','#ad487d','#ff91bb'],
  ['#86cb38','#257950','#dfff86','#82af3e','#32498f','#9cb8ff'],
  ['#ad4d21','#733623','#fba23b','#76301e','#cb671c','#ffce57'],
  ['#ff6710','#de2312','#fff37b','#ff8f2c','#31405b','#8294c7'],
  ['#ffddaa','#f8a765','#fffde3','#fcb879','#156796','#4ad3d5'],
  ['#ffa41a','#c7450f','#fff07d','#d96b1f','#33487c','#b9d0ff'],
  ['#d83c3b','#8b1d34','#ffce9c','#ed5d55','#772659','#e58fb9']
 ];
 // The last point can retreat inward to form the shallow dish of a plate.
 function turn(B,n,profile,base,cap){
  let last;
  for(const [w,y,d,color] of profile){
   const row=Array.from({length:n},(_,i)=>[w*Math.cos(tau*i/n),y,d*Math.sin(tau*i/n)]);
   for(let i=0;i<n;i++){
    const j=(i+1)%n;
    if(last)B.quad(last[i],row[i],row[j],last[j],color);
    else if(base)B.tri([0,y,0],row[i],row[j],base)
   }
   last=row;
  }
  if(cap)for(let i=0;i<n;i++)B.tri([0,last[0][1],0],last[(i+1)%n],last[i],cap);
 }
 function porcelain(B,colors){
  const [, , , ,low,rim]=colors;
  turn(B,16,[
   [.124,0,.124],[.132,.009,.132,low],[.139,.014,.139,cream],
   [.195,.028,.195,low],[.215,.041,.215,rim],[.215,.049,.215,low],
   [.202,.049,.202,rim],[.19,.045,.19,pearl],[.175,.038,.175,'#edc899'],
   [.144,.033,.144,'#fff4d4']
  ],low,'#fff4dc');
  B.shade(0,.033,0,.154,.098,.36)
 }
 function riceBite(B){
  turn(B,10,[
   [.1,0,.05],[.121,.016,.067,'#efc9a0'],[.129,.055,.074,'#ffead2'],
   [.116,.089,.07,pearl],[.099,.099,.055,cream]
  ],'#d5996a',pearl);
  // A few discrete pearls pick up the light along the two leading edges.
  for(const sign of [-1,1]){
   for(let j=0;j<6;j++){
    const x=(j-2.5)*.037;
    B.box(x,.028+(j%2)*.027,sign*(.07-.021*Math.pow(x/.1,2)),.024,.015,.012,j%3?pearl:'#f6dcb6')
   }
  }
 }
 // Five curved longitudinal sections. The ivory fat narrows toward each
 // edge and continues over the cut face, including the far side of the fillet.
 function cut(B,f){
  const [main,edge,fat,pink]=fish[f],eel=f===5,beef=f===9;
  const N=beef?5:f===1?2:3, width=beef?.051:f===1?.049:.088;
  const cuts=[[-1,edge],[-.905,main]];
  for(let i=0;i<N;i++){
   const t=((i+.5)/N)*1.56-.78;
   cuts.push([t-width,i%2?pink:main],[t+width,eel?'#713623':fat])
  }
  cuts.push([.9,main],[1,pink]);
  const bottom=[],top=[],nc=cuts.length;
  for(let i=0;i<nc;i++){
   const t=cuts[i][0],row=[],rim=[];
   for(const u of [-1,-.65,.1,.65,1]){
    const x=t*.149+(1-Math.abs(t))*.047*u;
    const z=.081*u*(1-.15*t*t);
    const sag=.036*t*t+.009*u*u;
    row.push([x,.147-sag-(Math.abs(u)===1?.008:0),z]);
    rim.push([x,.099-sag,z])
   }
   bottom.push(rim);top.push(row)
  }
  for(let i=1;i<nc;i++){
   const a=top[i-1],b=top[i],c=bottom[i-1],d=bottom[i],tone=cuts[i][1];
   for(let k=0;k<4;k++){
    B.quad(a[k],a[k+1],b[k+1],b[k],tone);
    if(i===1)B.quad(c[k],c[k+1],a[k+1],a[k],pink);
    if(i===nc-1)B.quad(d[k],b[k],b[k+1],d[k+1],edge)
   }
   B.quad(c[4],d[4],b[4],a[4],tone===fat?fat:edge);
   B.quad(c[0],a[0],b[0],d[0],tone===fat?fat:edge);
   B.quad(c[0],d[0],d[4],c[4],edge)
  }
  if(eel)for(let i=0;i<6;i++)B.box(-.072+i*.028,.146-.0009*(i-3)**2,.017*(i%3-1),.014,.006,.008,'#ffc668');
  if(beef)for(let j=-1;j<2;j++)B.beam(.05*j-.023,.147-.003*j*j,-.024,.05*j+.028,.147-.003*j*j,-.017,.006,.006,fat)
 }
 function roe(B,x,y,z,i){
  B.ball(x,y,z,.024,.022,.024,i%3===2?'#ff8e0b':i%3===1?'#ff5010':'#dc260d',6,3);
  if(i%2)B.box(x-.005,y+.019,z+.004,.01,.005,.009,'#fff19f')
 }
 function pearlCluster(B,h){
  for(let j=0;j<3;j++){
   const n=j===1?6:5;
   for(let k=0;k<n;k++)roe(B,(k-(n-1)/2)*.044,h+.015,(j-1)*.038,k+j)
  }
  for(let k=-1;k<=1;k++)roe(B,k*.044,h+.047,-.006,k+2)
 }
 function uni(B,h){
  for(let k=-2;k<=2;k++){
   const x=k*.043,y=h+.021-.002*k*k;
   B.ball(x,y,0,.025,.031,.067-.005*k*k,k%2===0?'#ff9f13':'#ff7310',7,4);
   B.box(x-.005,y+.029,-.01,.009,.004,.028,'#ffd462')
  }
 }
 function nigiri(B,f){
  riceBite(B);
  const [main,edge,light]=fish[f];
  if([0,1,5,9].includes(f)){cut(B,f);return .147}
  if(f===2){
   B.box(0,.12,0,.272,.075,.157,main,.011);
   for(const s of [-1,1]){
    B.box(.136*s,.116,0,.004,.007,.132,edge);
    B.box(.136*s,.128,.011,.004,.006,.107,light)
   }
   B.box(0,.086,0,.049,.155,.164,nori,.005);
   B.box(-.014,.163,0,.006,.002,.15,noriEdge);return .163
  }
  if(f===3){
   for(let i=0;i<5;i++){
    const x=-.102+i*.05;
    B.ball(x,.118-.003*(i-2)**2,0,.037,.037-.002*i,.076-i*.007,i%2===0?main:light,8,4);
    B.box(x-.01,.147-.003*(i-2)**2,0,.017,.01,.04,i%2===0?light:main)
   }
   for(const s of [-1,1])B.beam(.115,.104,0,.176,.151,s*.039,.025,.039,edge);
   return .15
  }
  if(f===4){
   for(let i=0;i<3;i++){
    B.pose((i-1)*.077,.107+i*.008,0,0,0,-.20,()=>{
     B.cyl(0,0,0,.066,.027,.064,edge,9);
     B.cyl(0,.015,0,.057,.008,.056,main,9);
     B.cyl(0,.02,0,.036,.006,.036,light,7);
     for(let j=-1;j<=1;j++)B.box(j*.021,.024,j*j*.01,.009,.002,.013,pearl)
    })
   }return .139
  }
  if(f===6||f===8){
   B.cyl(0,.101,0,.135,.034,.08,edge);
   if(f===6)pearlCluster(B,.108);else uni(B,.111);
   return f===6?.174:.162
  }
  for(const s of [-1,1]){
   B.cyl(s*.058,.113,0,.073,.056,.073,main,11);
   B.cyl(s*.058,.144,0,.067,.014,.068,light,11);
   for(let k=-1;k<=1;k++)B.box(s*.058+.025*k,.151,.032,.006,.002,.044,main)
  }
  return .151
 }
 function diced(B,f,h){
  const colors=fish[f];
  for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
   const y=h+.013+.005*((i+j+4)%3);
   B.at(.044*i,y,j*.038*(1-.07*i*i),(i-j)*.17,()=>{
    B.box(0,0,0,.042,.034,.034,colors[(i+j+5)%3===0?1:0]);
    if((i+j)%2===0)B.box(-.004,.018,0,.008,.003,.027,colors[2])
   })
  }
 }
 function boat(B,f){
  turn(B,12,[[.13,0,.069],[.147,.015,.082,'#101824'],[.149,.114,.085,nori],[.14,.128,.08,noriEdge],[.127,.12,.071,nori]],nori,cream);
  B.box(-.036,.067,.081,.014,.091,.006,noriEdge);
  if(f===6)pearlCluster(B,.121);
  else if(f===8)uni(B,.122);
  else diced(B,f,.119);
  return f===6?.184:f===8?.172:.157
 }
 function rolls(B,f){
  const [main,edge,light]=fish[f];
  for(const s of [-1,1]){
   B.at(s*.083,0,s*.018,s*.24,()=>{
    B.cyl(0,.062,0,.082,.124,.082,nori,11);
    B.box(.025,.062,.076,.012,.116,.007,noriEdge);
    B.cyl(0,.124,0,.071,.009,.071,pearl,11);
    B.cyl(0,.13,0,.043,.009,.042,edge,8);
    if(f===6)for(let k=0;k<3;k++)roe(B,.021*Math.cos(k*tau/3),.139,.021*Math.sin(k*tau/3),k);
    else{
     B.box(-.011,.138,0,.054,.019,.06,main,.006);
     B.box(.019,.139,.006,.018,.021,.052,light)
    }
    B.box(.037,.135,-.024,.017,.012,.037,'#79b436')
   })
  }
  return f===6?.162:.147
 }
 function season(B,extra,y){
  if(extra===1){
   for(let k=0;k<5;k++){
    B.pose((k%3-1)*.028+.006*k,y+.006+(k%3)*.004,(k%2-.5)*.029,k*1.25,.3,-.18,()=>{
     B.cyl(0,0,0,.017,.015,.013,k%2?'#4e982e':'#83c83c',6);
     B.cyl(0,.008,0,.009,.002,.008,'#d5f390',6)
    })
   }
  }else if(extra===2||extra===3){
   const col=extra===2?'#fff1ae':'#a02916';
   for(let k=0;k<5;k++)B.rod(-.075+k*.03,y+.007,(k%2-.5)*.075,-.045+k*.03,y+.007,(.5-k%2)*.075,.008,col,5)
  }else if(extra===4){
   for(let i=0;i<5;i++)B.at(0,y+.006,0,i*tau/5,()=>B.box(0,0,.022,.019,.014,.034,i%2?'#ff9ea5':'#ff74ad'));
   B.cyl(0,y+.013,0,.014,.014,.014,'#ffe354',6)
  }
 }
 // A folded gable-top carton. The raised orange, leaves, cap and seams are
 // separate solids so they stay readable as a guest raises the box to drink.
 function carton(B){
  const orange='#ff8613',amber='#c34d14',leaf='#27853b';
  B.box(0,.11,0,.157,.22,.135,pearl,.006);
  B.box(0,.02,0,.16,.032,.138,'#6ab7c9');
  B.box(0,.041,0,.159,.009,.137,leaf);
  B.box(0,.189,0,.159,.018,.137,'#90d839');
  B.box(0,.206,0,.16,.018,.138,orange);
  for(const sign of [-1,1]){
   const z=sign*.068,x=sign*.079;
   B.quad([-.08,.216,z],[.08,.216,z],[.08,.26,0],[-.08,.26,0],orange);
   B.tri([x,.215,-.068],[x,.261,0],[x,.215,.068],amber);
   B.box(x,.117,0,.005,.122,.123,orange);
   for(let n=0;n<3;n++)B.box(x*1.045,.101+.021*n,-.009,.004,.009,.077-.013*n,cream);
   for(let n=0;n<4;n++)B.box(x*1.04,.026,(n-1.5)*.016,.006,.017,.007,nori);
   B.ball(-.004,.105,z,.054,.054,.008,amber,10,3);
   B.ball(-.005,.107,z*1.08,.048,.048,.007,orange,10,3);
   for(let j=0;j<6;j++){
    const a=j*tau/6;
    B.rod(-.005,.106,z*1.176,.033*Math.sin(a)-.005,.106+.033*Math.cos(a),z*1.18,.0035,cream,4)
   }
   B.pose(.031,.151,z*1.08,0,0,.46,()=>B.box(0,0,0,.043,.019,.012,leaf,.004))
  }
  B.box(0,.268,0,.161,.021,.018,amber,.003);
  B.box(0,.275,0,.163,.007,.019,'#ffbd39');
  B.pose(-.033,.242,.037,0,.59,0,()=>B.cyl(0,0,0,.021,.011,.021,pearl,8))
 }
 function shrimpFan(B){
  riceBite(B);
  for(let i=0;i<4;i++){
   B.at(-.006+(i%2)*.013,.113-.005*(i-1.5)**2,(i-1.5)*.043,(1.5-i)*.044,()=>{
    for(let j=0;j<5;j++){
     const q=j-1.8,x=-.107+.05*j,y=-q*q*.006;
     B.ball(x,y,0,.038,.031-.0015*j,.024-.001*j,'#f46348',7,3);
     B.ball(x+.004,y+.009,0,.031,.028-.002*j,.021-.001*j,j%2?'#ffd6c3':'#fff1da',7,3)
    }
    for(const s of [-1,1]){
     B.beam(.104,-.027,0,.171,-.052,s*.016,.017,.021,'#c73922');
     B.beam(.111,-.019,0,.17,-.044,s*.016,.009,.014,'#ff7954')
    }
   })
  }
 }
 function chefPair(B,e){
  if(e===5)return nigiri(B,2);
  turn(B,12,[[.13,0,.073],[.147,.015,.082,'#101824'],[.149,.128,.085,nori],[.14,.139,.08,noriEdge],[.127,.131,.071,nori]],nori,cream);
  for(const s of [-1,1]){
   B.box(.036*s,.069,.081*s,.014,.108,.006,noriEdge);
   B.box(.049*s,.095,.08*s,.006,.044,.006,'#517060')
  }
  if(e===7){
   const colors=['#f8ca51','#85be41','#ffdba5','#f5784c','#fff0c7'];
   B.ball(0,.143,0,.127,.061,.073,pearl,9,4);
   for(let j=0;j<16;j++){
    const a=j*2.4,d=Math.sqrt((j+.5)/16);
    B.pose(Math.cos(a)*.107*d,.202-.034*d*d,Math.sin(a)*.062*d,a,.32,-.21,()=>{
     B.box(0,0,0,.031,.026,.036,colors[j%5],.004)
    })
   }
  }else if(e===8){
   for(let j=0;j<2;j++){
    B.pose((j-.5)*.094,.165,0,.13,0,-.57,()=>{
     B.cyl(0,0,0,.087,.028,.066,'#187443',11);
     B.cyl(0,.016,0,.081,.005,.059,'#a7ee87',11);
     B.cyl(0,.019,0,.058,.004,.045,'#e5ffc6',9);
     for(let k=-1;k<=1;k++)for(const s of [-1,1]){
      B.box(.024*k,.022,.014*s,.012,.004,.01,'#ffffed')
     }
    })
   }
  }else{
   for(let a=-1;a<=1;a++){
    for(let j=-3;j<3;j++){
     const point=k=>[k*.037,.174+.021*Math.cos(k*2+a),a*.039+.012*Math.sin(k*1.5)];
     const p=point(j),q=point(j+1);
     B.beam(...p,...q,.036,.036,j%2?'#803615':'#9f4717');
     B.beam(p[0],p[1]+.015,p[2],q[0],q[1]+.015,q[2],.013,.023,j%2?'#dc772b':'#ffb344')
    }
   }
  }
 }
 globalThis.modelDish=function(B,recipe,scale=1,plate=true){
  const f=fish[recipe?.fish|0]?recipe?.fish|0:0,b=recipe?.base|0,e=recipe?.extra|0;
  const single=!!recipe?.single19,empty=!!recipe?.empty19;
  B.at(0,0,0,0,()=>B.cache('sushi19/'+[f,b,e,Number(plate),+single,+empty].join('/'),()=>{
   if(e>=5){
    if(plate)porcelain(B,[0,0,0,0,...([6,9,10].includes(e)?['#cb8914','#ffed28']:['#aeafb7',pearl])]);
    if(empty)return;
    const y=plate?.034:0;
    if(e===10)B.at(0,y,0,-.13,()=>carton(B));
    else if(e===6)B.at(0,y,0,-.27,()=>shrimpFan(B),.95);
    else if(single)B.at(0,y,0,-.28,()=>chefPair(B,e),.80);
    else for(const s of [-1,1])B.at(s*.024,y,s*.075,-.28,()=>chefPair(B,e),.80);
    return
   }
   if(plate)porcelain(B,fish[f]);
   B.at(0,plate?.034:0,0,-.14,()=>{
    const y=b===2?rolls(B,f):b===1?boat(B,f):nigiri(B,f);
    if(e&&b===2)for(const s of [-1,1])B.at(s*.083,y,s*.018,0,()=>season(B,e,0),.52);
    else if(e)season(B,e,y)
   })
  }),scale)
 };
 const ink='#462933',cedar='#ac542d',maple='#db8238',cypress='#fac576',brass='#eeb044',bronze='#886138',charcoal='#333744';
 function mat(B,y){
  const h=y-.135;
  B.box(0,.135+(h-.02)/2,-.232,.958,h-.02,.49,ink,.007);
  B.box(0,y-.025,-.232,.97,.018,.495,bronze);
  for(let j=0;j<7;j++){
   const z=-.442+j*.07;
   B.box(0,y-.009,z,.96,.018,.065,j%2?'#bb743f':'#cc8546');
   if(j%3===0)for(const s of [-1,1])B.box(s*.447,y-.001,z,.012,.003,.012,charcoal)
  }
  for(const s of [-1,1])B.box(s*.473,y-(h+.014)/2,-.479,.03,h-.016,.014,cedar)
 }
 function cabinet(B,y){
  // The cabinet ends have stiles, solid panels, finger pulls and brass feet.
  B.box(0,.165,.26,.92,.06,.414,ink);
  B.box(0,.371,.261,.952,.364,.438,cedar,.01);
  B.box(0,.204,.26,.964,.025,.448,maple);
  B.box(0,.531,.262,.956,.095,.444,ink);
  for(const s of [-1,1]){
   B.box(s*.478,.35,.264,.01,.24,.37,bronze);
   B.box(s*.483,.351,.262,.01,.215,.339,'#d58342');
   for(let i=0;i<5;i++)B.box(s*.488,.351,.144+i*.059,.003,.203,.014,'#b46738');
   B.box(s*.48,.531,.263,.017,.079,.393,cypress);
   B.box(s*.487,.541,.26,.006,.022,.125,ink);
   for(const z of [.052,.47])B.box(s*.452,.324,z,.036,.356,.034,cedar)
  }
  for(let i=-1;i<=1;i++){
   const x=i*.307;
   B.box(x,.37,.056,.294,.337,.03,ink);
   B.box(x,.359,.044,.278,.215,.021,'#b9bfbd');
   B.box(x,.419,.033,.089,.026,.016,bronze);
   B.box(x,.52,.043,.28,.081,.02,maple);
   B.box(x,.521,.034,.092,.014,.018,ink);
   B.box(x,.345,.481,.287,.238,.02,'#be6b39');
   B.box(x,.523,.487,.282,.077,.018,'#d27a3b');
   B.box(x,.53,.496,.09,.018,.007,ink)
  }
  B.box(0,.56,.26,.978,.053,.469,ink);
  B.box(0,.58,.26,.98,.028,.47,'#899898');
  B.box(0,.592,.26,.98,.009,.469,'#c2d3ca');
  B.box(0,(.594+y)/2,.26,.494,y-.594,.465,cypress,.005);
  B.box(0,y-.013,.484,.476,.012,.019,maple);
  // Tiny raised blonde and amber grain in the end strips of the cutting board.
  for(let k=0;k<8;k++){
   const a=k%2===0?-1:1;
   B.box(a*(.12+.03*(k%3)),y,.052+k*.058,.048+(k%4)*.013,.0018,.004,k%3?'#ecaa58':'#ffde96')
  }
  // Folded indigo cloth, parked at the left rear of the work surface.
  B.box(-.162,y+.006,.084,.142,.012,.093,'#eef3de',.004);
  for(let k=0;k<5;k++)for(let j=0;j<3;j++){
   if((j+k)%2===0)B.box(-.214+.026*k,y+.012,.058+.026*j,.026,.002,.026,'#294863')
  }
 }
 function riceTub(B){
  // Conical staves are held by two hoops. The top rim folds into the vessel.
  turn(B,14,[
   [.083,0,.083],[.089,.011,.089,bronze],[.09,.024,.09,brass],[.096,.093,.096,cedar],
   [.098,.104,.098,brass],[.098,.119,.098,maple],[.087,.119,.087,'#ffd48b'],
   [.083,.096,.083,'#7c3824']
  ],ink,'#f3dfba');
  for(let j=0;j<14;j++){
   const a=j*tau/14;
   B.at(0,0,0,a,()=>B.beam(0,.024,.089,0,.092,.095,.005,.004,'#7b3d25'))
  }
  B.ball(0,.105,0,.082,.028,.082,cream,12,4);
  for(let i=0;i<16;i++){
   const a=i*2.4,r=.019*Math.sqrt(i),x=Math.cos(a)*r,z=Math.sin(a)*r;
   B.at(x,.135-r*r*3,z,a,()=>B.box(0,0,0,.012,.01,.022,i%3?pearl:'#f5d291'))
  }
  // A wooden rice paddle is planted diagonally in the back of the rice.
  B.pose(.008,.144,-.026,0,-.36,.42,()=>{
   B.cyl(0,.003,0,.029,.044,.012,'#e7974d',9);
   B.box(0,.061,0,.026,.088,.019,'#f7b45d',.006);
   B.box(0,.069,.01,.009,.043,.003,'#c67e3c')
  })
 }
 function fishBox(B){
  // Two open stainless wells with raised rims and overlapping fillets.
  B.box(0,.013,0,.216,.026,.438,charcoal,.005);
  B.box(0,.028,0,.191,.01,.421,'#49665d');
  for(const s of [-1,1]){
   B.box(s*.101,.039,0,.015,.039,.442,'#ccdbd9');
   B.box(0,.039,s*.214,.204,.039,.013,'#f3fcfa')
  }
  B.box(0,.04,0,.197,.031,.013,'#e5f3ef');
  for(let r=0;r<2;r++){
   const z=r===0?-.102:.102;
   for(let j=0;j<4;j++){
    B.pose(0,.053+.003*j,z-.06+j*.039,0,-.25,0,()=>{
     B.box(0,0,0,.159,.03,.058,fish[r][j%2?3:0],.006);
     for(let i=-1;i<=1;i++)B.beam(i*.042-.014,.015,-.023,i*.042+.014,.015,.022,.005,.009,fish[r][2])
    })
   }
   for(let k=-1;k<2;k++)B.pose(-.064+.017*k,.078,z+.078,k*.52,-.55,k*.21,()=>B.box(0,0,0,.018,.039,.015,k===0?'#b1d757':'#6cb74d'))
  }
 }
 function relish(B){
  B.cyl(0,.022,0,.078,.044,.076,'#16767b',10);
  B.cyl(0,.046,0,.083,.013,.081,'#78d2bf',10);
  B.cyl(0,.052,0,.068,.006,.067,'#dcf5d5',10);
  B.ball(-.022,.062,-.008,.041,.022,.044,'#74a326',7,3);
  B.ball(-.023,.08,-.007,.029,.018,.027,'#bade3e',7,3);
  for(let i=0;i<3;i++)B.pose(.027,.058+.009*i,.012,.5*i,0,.14*i,()=>{
   B.box(0,0,0,.033,.009,.055,i===1?'#fb8278':'#ffb49c')
  })
 }
 globalThis.modelBench=function(B,p){
  const deck=p.apron??21/80,work=globalThis.shopGrid?.bench??49/80;
  B.cache('bench15/'+deck+'/'+work,()=>{
   mat(B,deck);
   cabinet(B,work);
   B.shade(-.368,.597,.176,.107,.11,.41);
   B.shade(-.368,.597,.382,.087,.083,.32);
   B.at(-.368,.597,.176,0,()=>riceTub(B));
   B.at(-.368,.597,.382,0,()=>relish(B));
   B.at(.369,.597,.26,0,()=>fishBox(B))
  })
 }
})();
