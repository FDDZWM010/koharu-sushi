// Koharu • solid, articulated miniature residents. Origin at heels or stool top.
;(()=>{
'use strict';
const ink='#35213a',milk='#fff9e9',wine='#c93547',red='#ef4145',pink='#ff9084',gold='#ffc34b',jade='#258d84',night='#31385a',silver='#90aabd',snow='#fffefa',sea='#347ca4',shadow='#62405b',nori='#233d42';
const looks=[
 ['#673539','#ef485b','bob'],['#32253c','#395077','suit'],['#e79934',jade,'cat'],
 ['#7d334c','#eb617a','odango'],['#d99038','#378ec2','cap'],['#a85c32','#5dab62','dog'],
 ['#857b8d','#865580','bun'],['#265464','#f5a437','phones'],['#fff4ec','#e95078','bunny'],
 ['#39263e','#c92a49','hime'],['#643436','#3f5883','school'],['#985330','#518dbb','raccoon'],
 ['#9e4633','#2e9a8a','beret'],['#c5bcc8','#39858b','elder'],['#fffaf3','#e3464b','panda'],
 ['#71335a','#50bcac','pony'],['#593639','#74ac42','hiker'],['#423652','#8b62bf','kitten'],
 ['#e9a340','#408ad4','tails'],['#603039','#d13d47','pompom'],['#ae623f','#f4a126','bear'],
 ['#944631','#418570','student'],['#3c4883','#383551','rock'],['#ffa58f','#369a8a','pig'],
 ['#473143',milk,'toque'],['#673642','#354972','redband'],['#4b293c','#28a591','scarf'],
 ['#413452',milk,'band'],['#894330',red,'band'],['#cbc2bd','#483954','band'],
 ['#503743','#46628e','buyer'],['#904c3c','#437879','builder'],['#693147','#ce556d','trainer'],
 ['#323451','#4f5473','agent'],['#653342','#22988f','maid'],['#38253a','#365885','waiter'],
 ['#363753','#518ad8','scarf'],['#ad5731','#fc9932','band'],['#5d3541','#74b04f','toque'],
 ['#783958','#9563b7','band'],['#342d4b','#342f54','scarf'],['#633248','#bd3841','toque'],
 ['#804838','#7d436a','critic'],['#372840','#39456a','agent'],['#a64629','#e2643a','beret'],
 ['#643644','#ad3864','odango'],['#643644',jade,'sport'],['#372339',red,'cap'],['#32263f','#3d68ad','sport'],
 ['#c2b5bc','#355080','mayor'],['#6d3b3a','#df4866','pony'],['#ece2d6','#303458','mayor'],
 ['#604153','#352f4d','suit'],['#c7513e','#a773ad','hime']
];
const sides=[-1,1],mix=(a,b,f)=>a+(b-a)*f,clamp=n=>Math.min(1,Math.max(0,n)),
ease=(n,a,b)=>{let x=clamp((n-a)/(b-a));return x*x*(3-2*x)};
const flash=(color,f=.18)=>'#'+[1,3,5].map((i,j)=>Math.round(mix(parseInt(color.slice(i,i+2),16),[255,214,180][j],f)).toString(16).padStart(2,'0')).join('');
const catalog=Array.from({length:90},(_,i)=>{
 const [hair,coat,kind]=looks[i]||looks[(i+12)%24], cook=i>=24&&i<30||i>=36&&i<42, server=i===34||i===35;
 const c=i>=60?[jade,'#d96423','#a258a1','#59bcbe',red,sea,'#e65d92','#9864c2','#70af49'][i%9]:coat;
 const animal=['cat','kitten','pig','panda','bunny','bear','dog','raccoon'].includes(kind);
 const kimono=['hime','odango','bun'].includes(kind), suit=['agent','suit','buyer','mayor','critic'].includes(kind);
 const glasses=['suit','bun','student','buyer','critic'].includes(kind);
 const skin=animal?hair:['#ffd1a1','#f8b989','#ffcf9c','#ffcfac','#f3aa78','#ffd3a3','#fbc594','#ca805e'][i%8];
 const accent=kind==='redband'||i===24||i===40?red:i===27?night:c===red||i===29||kimono?gold:milk;
 const pants=cook||server?(c===milk?night:'#26304a'):suit||kimono?c:kind==='school'?red:night;
 return {i,hair,highlight:flash(hair),c,kind,cook,server,animal,kimono,suit,glasses,skin,accent,pants,tour:i>=60};
});
function blossom(B,x,y,z,c){
 for(let i=0;i<5;i++){let a=i*1.2566;B.box(x+.031*Math.sin(a),y+.031*Math.cos(a),z,.036,.036,.037,c)}
 B.box(x,y,z+.012,.034,.035,.039,gold);
}
function head(B,l,face){
 const {skin,hair,c,kind:k,cook,server,animal,glasses,accent,i,highlight}=l;
 const pale=k==='kitten'||k==='raccoon'||k==='panda';
 B.box(0,.173,.009,.426,.35,.351,skin,.056);
 if(animal){
   const ear=k==='panda'?ink:hair;
   for(const s of sides){
     if(k==='cat'||k==='kitten'||k==='bunny'||k==='pig'){
       let h=k==='bunny'?.197:.096;
       B.pose(.145*s,.344+h*.2,.016,0,0,-s*.16,()=>{
        B.box(0,0,0,.116,h,.104,ear,.021);
        B.box(.004*s,.007,.05,.056,h*.69,.021,pink);
        if(k!=='bunny')B.box(s*.017,h*.56,0,.064,.039,.071,ear);
       });
     }else if(k==='dog'){
       B.box(s*.21,.232,-.009,.103,.25,.188,'#65323f',.031);
     }else B.box(s*.163,.328,0,.123,.12,.115,ear,.028);
     if(k==='panda'||k==='raccoon') B.box(s*.094,.143,.182,.117,.117,.041,k==='panda'?'#362c41':'#663138',.018);
     if(k==='cat'||k==='kitten') for(let j=0;j<2;j++)B.box(s*(.163+j*.008),.065+j*.031,.18,.066,.009,.014,ink);
   }
   B.box(0,.082,.19,.146,.094,.064,k==='pig'?pink:'#ffedcf',.024);
   if(k==='pig'){for(const s of sides)B.box(s*.023,.085,.227,.017,.031,.016,wine)}
   else B.box(0,.101,.227,.038,.022,.018,ink);
   if(k==='cat'||k==='kitten')for(let j=-1;j<=1;j++){
     B.box(j*.057,.29,.183,.025,.067,.019,k==='cat'?'#b7572b':highlight);
     B.box(j*.057,.348,.066,.025,.013,.121,k==='cat'?'#b7572b':highlight);
   }
   if(k==='dog'||k==='pig')B.box(.065,.316,.13,.072,.052,.053,highlight,.009)
 }else{
   B.box(0,.231,-.073,.467,.335,.286,hair,.049);
   B.box(0,.337,.011,.463,.14,.393,hair,.042);
   const long=['bob','hime','school','beret'].includes(k);
   if(long)B.box(0,.064,-.151,.44,.251,.129,hair,.033);
   for(const s of sides){
     B.box(.205*s,.127,.016,.075,.096,.084,skin,.019);
     B.box(.196*s,long?.172:.222,.123,.063,long?.28:.143,.112,hair,.015);
     if(l.kimono||k==='trainer'||k==='maid')B.box(.223*s,.076,.065,.029,.042,.025,gold);
     if(k==='odango'||k==='tails'){
       B.box(s*.226,.296,-.088,.14,.137,.154,hair,.028);
       B.box(s*.194,.268,-.044,.04,.101,.121,gold);
       if(k==='tails')B.box(s*.237,.165,-.116,.088,.237,.106,hair,.014)
     }
   }
   for(let j=0;j<5;j++){
     const h=(k==='hime'?.078:[.069,.089,.056,.043,.075][j])+(i%3)*.005;
     B.box((j-2)*.074,.307-h/2,.177,.078,h,.052,hair);
   }
   // Staggered locks and a side part stay visible above the headband.
   if(!['toque','scarf','cap','hiker','builder','critic','pompom','beret','rock','phones'].includes(k)){
     let side=i%2?-1:1;
     for(let j=0;j<3;j++){
       let x=side*(.12-j*.096),z=.047-j*.022;
       B.box(x,.409,z,.093,.024+.019*(j%2),.269+.018*j,hair,.007);
       B.box(x,.424+.009*(j%2),z+.07,.064,.006,.041-.006*j,highlight)
     }
     B.box(-.187*side,.365,.064,.094,.069,.161,hair,.012);
     if(!cook&&!server){
       B.box(-.094,.334,.208,.071,.016,.013,highlight);
       B.box(-.036,.327,.209,.022,.014,.014,highlight)
     }
   }
   if(k==='bun'||k==='pony'||k==='maid'||k==='trainer'){
     B.box(0,.31,-.227,.19,.168,.163,hair,.046);
     B.box(0,.287,-.192,.211,.048,.142,accent);
     if(k==='pony'||k==='trainer')B.box(0,.133,-.275,.151,.289,.105,hair,.021)
   }
   if(l.kimono||k==='bob'||k==='maid')blossom(B,.168,.256,.206,k==='maid'?milk:red);
   if(k==='phones'){
     B.box(0,.406,0,.389,.043,.076,ink);
     for(const s of sides){B.box(s*.223,.259,0,.04,.265,.075,ink);B.box(s*.244,.15,0,.087,.143,.131,c,.016);B.box(s*.29,.15,0,.023,.079,.076,milk)}
   }
   if(k==='rock')for(let j=-2;j<=2;j++)B.box(.066*j,.406,.022,.071,.153-Math.abs(j)*.029,.12,hair,.012);
   if(k==='cap'||k==='hiker'||k==='builder'||k==='critic'||k==='pompom'||k==='beret'){
     let hat=k==='builder'?gold:k==='critic'?night:c;
     B.box(k==='beret'?-.032:0,.379,0,.492,.173,.43,hat,.045);
     B.box(0,.319,0,.482,.051,.447,k==='pompom'?milk:hat,.012);
     if(k==='pompom')B.ball(0,.49,0,.065,.064,.062,milk,7,4);
     else if(k==='beret')B.box(-.038,.465,0,.046,.042,.046,ink);
     else{
       B.box(0,.304,.205,.42,.038,.218,hat,.013);
       if(k==='critic'||k==='hiker')B.box(0,.304,-.028,.579,.041,.541,hat,.013);
       B.box(0,.37,.221,.081,.068,.018,milk);B.box(0,.373,.235,.041,.038,.014,red);
     }
   }
   if(k==='toque'){
     B.box(0,.334,-.002,.477,.091,.442,milk,.018);
     B.box(0,.318,-.002,.485,.023,.449,accent);
     B.box(0,.448,-.002,.494,.159,.452,snow,.036);
     for(let j=-2;j<=2;j++){
       let h=.146+(2-Math.abs(j))*.011;
       B.box(j*.095,.449,0,.078,h,.462,milk,.015);
       B.box(0,.446,j*.081,.501,h,.063,milk,.014);
     }
     B.box(0,.359,.226,.105,.079,.014,'#ffdfa4');
     B.box(0,.358,.236,.063,.052,.015,red);
     B.box(0,.36,.247,.036,.017,.01,milk)
   }else if(cook||k==='sport'||server){
     let band=k==='redband'?red:k==='scarf'||server?c:accent;
     if(k==='scarf')B.box(0,.345,0,.481,.168,.426,c,.041);
     B.box(0,.305,0,.48,.07,.431,band,.012);
     B.box(0,.319,0,.483,.012,.435,band===milk?red:milk);
     B.box(0,.303,-.23,.088,.09,.072,band,.014);
     for(let s of sides)B.beam(0,.301,-.238,s*.121,.223+.048*s,-.271,.054,.038,band);
     if(cook){B.box(0,.302,.218,.067,.058,.012,milk);B.box(0,.302,.229,.033,.033,.014,red)}
   }
 }
 const closed=face===1||face===2||face===4,ez=animal&&['panda','raccoon'].includes(k)?.21:.188;
 for(const s of sides){
   let x=s*.092;
   if(!animal)B.box(x,.206,.19,.055,.013,.02,hair);
   if(!closed){
     if(pale)B.box(x,.145,ez,.062,.078,.015,milk,.007);
     B.box(x,.147,ez+.004,.045,.072,.021,pale?'#20192e':ink,.006);
     B.box(x-.007,.165,ez+.014,.018,.017,.011,snow);
     B.box(x+.008,.123,ez+.013,.017,.008,.009,'#a85c4d');
   }else{
     B.box(x,.148,ez,.054,.015,.021,ink);
     if(face===2)B.box(x,.158,ez,.03,.012,.02,ink)
     if(face===4)B.box(x+s*.025,.139,ez,.024,.016,.021,ink)
   }
   B.box(s*.13,.088,ez-.001,.057,.022,.016,pink);
   if(glasses){
     for(let k of sides){
       B.box(x,.148+.051*k,.21,.139,.014,.019,ink);
       B.box(x+.061*k,.148,.21,.015,.097,.02,ink);
     }
     B.box(0,.158,.211,.053,.013,.021,ink)
   }
 }
 const mz=animal?.228:glasses?.215:.192;
 if(face===4){
   B.box(0,.071,mz,.035,.011,.015,ink);
   for(let s of sides)B.box(.023*s,.063,mz,.015,.014,.014,ink)
 }else if(face===3||face===2){
   B.box(0,.075,mz,.058,.045,.016,'#853243');
   B.box(0,.06,mz+.005,.038,.016,.014,'#ff7170')
 }else{
   B.box(0,.068,mz,.037,.012,.014,ink);
   for(let s of sides)B.box(.022*s,.076,mz,.011,.012,.013,ink)
 }
 if(k==='elder'||k==='mayor'||i===29)for(let s of sides)B.box(.032*s,.092,.211,.065,.026,.025,hair);
}
function coat(B,l){
 const {c,accent,skin,pants,cook,server,kind:k,kimono,suit,tour}=l;
 B.box(0,.43,0,.122,.105,.139,skin);
 B.box(0,.302,0,.277,.265,.211,c,.024);
 B.box(0,.19,0,.28,.086,.215,pants,.016);
 if(cook||server||kimono){
   let edge=c===milk?night:milk, belt=kimono?gold:server?milk:pants;
   for(let s of sides){
     B.beam(s*.086,.433,.098,-s*.038,.32,.111,.037,.021,edge);
     B.beam(s*.087,.419,.112,-s*.056,.304,.119,.011,.014,accent)
   }
   B.box(0,.242,0,.292,.056,.224,belt);
   B.box(0,.247,0,.295,.018,.228,accent);
   B.box(0,.19,.11,.223,.113,.024,belt);
   B.box(0,.155,.125,.213,.01,.017,accent);
   B.box(-.079,.318,.117,.053,.046,.022,c===red?milk:red);
   B.box(-.077,.32,.132,.024,.011,.012,gold);
   for(let s of sides)B.box(s*.04,.236,-.124,.065,.059,.04,accent);
   B.box(0,.233,-.142,.035,.051,.034,belt);
   if(kimono){
     B.box(0,.17,0,.31,.118,.235,c,.012);
     B.box(0,.126,0,.317,.022,.243,accent);
     for(let s of sides)B.box(.067*s,.208,-.158,.14,.121,.052,gold,.016)
   }else if(cook){
     B.box(0,.352,-.109,.118,.097,.012,c===milk?red:milk);
     B.box(0,.355,-.119,.083,.053,.013,c===milk?milk:red);
     B.box(0,.375,-.131,.094,.027,.013,c===milk?night:gold);
     for(let s of sides)B.beam(.013*s,.225,-.143,.058*s,.165,-.151,.027,.017,belt)
   }
 }else{
   B.box(0,.372,.11,.124,.098,.019,milk);
   B.box(0,.349,.126,.036,.102,.015,suit?red:c);
   if(k==='sport'||k==='cap'||k==='phones'){
     B.box(0,.294,.133,.119,.151,.014,c);
     B.box(0,.238,0,.286,.023,.226,milk);
     B.box(-.021,.336,.144,.049,.013,.011,milk);
     B.box(-.002,.299,.144,.017,.084,.011,milk);
     B.box(.03,.301,.144,.016,.047,.011,milk)
   }else if(k==='school'||k==='tails'||k==='bob'||k==='pony'){
     B.box(0,.169,0,.319,.088,.23,l.pants,.012);
     for(let j=-2;j<=2;j++)B.box(.057*j,.167,.114,.043,.084,.023,l.pants);
     for(let s of sides)B.box(s*.042,.376,.144,.061,.056,.029,k==='school'?wine:gold);
     B.box(0,.352,.137,.021,.04,.022,wine)
   }else if(k==='rock'||k==='raccoon'||k==='kitten'||k==='dog'||k==='bunny'||k==='cat'||k==='panda'){
     const stripe=k==='rock'?red:milk;
     B.box(0,.277,.121,.243,.128,.022,c);
     B.box(0,.369,0,.306,.064,.264,stripe);
     B.box(-.056,.302,.151,.074,.177,.047,stripe);
     B.box(-.056,.236,.177,.076,.029,.009,k==='rock'?milk:gold)
   }else{
     for(let j=0;j<2;j++)B.box(0,.271-.039*j,.113,.018,.015,.013,gold);
     if(!suit)for(let s of sides)B.box(s*.045,.38,.131,.06,.044,.022,gold)
   }
   if(suit)B.box(.092,.336,.115,.061,.014,.012,gold);
   if(k==='mayor')B.beam(.11,.425,.14,-.117,.185,.124,.054,.025,red)
 }
 if(l.animal&&!tour){
   let col=k==='panda'?ink:l.hair;
   if(['cat','kitten','raccoon'].includes(k)){
      for(let i=0;i<4;i++)B.beam(i*.043,.19+i*.048,-.109-i*.033,(i+1)*.043,.24+i*.048,-.143-i*.033,.063,.062,i%2?l.highlight:col)
   }else B.box(0,.19,-.148,.097,.103,.084,col,.022)
 }
 if(k==='hiker'||tour){
   B.box(0,.285,-.14,.246,.239,.124,'#9e5732',.028);
   B.box(0,.331,-.207,.201,.094,.022,'#cc7540');
   B.box(0,.286,-.229,.049,.044,.029,gold);
   for(let s of sides)B.box(.096*s,.357,.001,.03,.151,.236,shadow);
   if(tour){B.box(0,.27,.141,.16,.088,.06,ink);B.box(0,.27,.175,.07,.07,.028,silver);B.box(0,.27,.192,.042,.043,.018,night)}
 }
}
const keyframes=[
 [0,-.175,.079,.235,.172,.08,.247],
 [.045,-.211,.087,.237,.35,.114,.329],
 [.074,-.217,.091,.25,.249,.157,.397],
 [.105,-.232,.091,.297,.11,.091,.397],
 [.158,-.172,.199,.33,.11,.088,.397],
 [.216,-.147,.087,.37,.11,.088,.397],
 [.268,-.238,.071,.313,.117,.088,.397],
 [.304,-.271,.125,.257,.155,.077,.39],
 [.33,-.345,.124,.311,.165,.075,.395],
 [.365,-.173,.167,.345,.17,.082,.395],
 [.39,-.102,.104,.389,.112,.091,.395],
 [.445,-.092,.065,.388,.092,.066,.388],
 [.466,-.099,.074,.389,.097,.077,.388],
 [.5,-.113,.061,.381,.177,.094,.395],
 [.53,-.111,.057,.382,.118,.196,.391],
 [.566,-.116,.057,.39,.027,.186,.39],
 [.604,-.127,.072,.394,.026,.169,.391],
 [.632,-.12,.069,.39,.032,.187,.394],
 [.654,-.134,.074,.39,.181,.206,.39],
 [.681,-.146,.071,.395,.057,.222,.393],
 [.704,-.149,.112,.381,.143,.115,.393],
 [.733,-.201,.049,.409,.201,.049,.409],
 [.78,-.201,.092,.42,.201,.092,.42],
 [.93,-.201,.092,.42,.201,.092,.42],
 [.948,-.247,.094,.42,.247,.094,.42],
 [1,-.175,.079,.235,.172,.08,.247]
];
function chefGrip(p){return [0,(p.tableY??.35)+.055,.42]}
const fish=['#ff7147','#ef4965','#ffcb2a','#fc9775','#92c846','#b85c30','#ff7420','#ffe3b7','#ff9631','#da524b'];
function fillet(B,col,roe,w){
 if(roe){
  for(let i=-1;i<=1;i++)for(let j of sides)B.box(i*w*.29,0,j*.023,.05,.047,.05,col,.011);
 }else{
  B.box(0,0,0,w,.042,.105,col,.011);
  for(let j of [-1,0,1]) B.beam(j*w*.22-.023,.022,-.044,j*w*.22+.022,.022,.044,.012,.008,'#ffe2b8');
 }
}
function knife(B,x,y,z,scoop,col,loaded,angle){
 B.pose(x,y,z,angle,0,0,()=>{
  B.box(.008,0,.027,.193,.033,.034,'#56343f');
  B.box(.095,0,.027,.023,.037,.039,gold);
  if(scoop){
    B.rod(.063,0,.027,.149,-.031,.061,.011,silver,6);
    B.ball(.163,-.037,.061,.071,.024,.048,silver,8,4);
    if(loaded)B.at(.163,-.013,.061,0,()=>fillet(B,col,true,.138),.69)
  }else{
    B.box(.183,-.027,.042,.168,.075,.017,'#b9d4de');
    B.box(.181,-.061,.043,.167,.015,.021,snow);
    B.box(.268,-.012,.042,.028,.045,.017,'#b9d4de');
    B.tri([.281,.01,.053],[.285,-.035,.053],[.304,.01,.053],snow);
    B.box(.161,-.012,.054,.056,.011,.008,silver)
  }
 });
}
function cook(B,p,q,l,r){
 const h=p.tableY??.35;
 let i=1;
 while(i<keyframes.length-1&&q>keyframes[i][0])i++;
 const a=keyframes[i-1],b=keyframes[i],f=ease(q,a[0],b[0]);
 for(let j=0;j<3;j++){
   l[j]=mix(a[1+j],b[1+j],f);
   r[j]=mix(a[4+j],b[4+j],f)
 }
 l[1]+=h;r[1]+=h;
 if(!p.job)return;
 const dish=p.job.recipe||{},col=fish[dish.fish||0]||fish[0],roe=[6,8].includes(dish.fish);
 if(q>=.78){
   let reach=clamp(p.reach??ease(q,.78,.93)*(1-ease(q,.93,1)));
   // Hold both sides at pickup. Slide fingertips toward the near rim as the
   // body leans forward, then push the last few centimetres and withdraw.
   const reachZ=.42+(.705-.085*reach)*reach;
   const push=ease(reach,.22,.97),lift=(p.job.upper?.245:-.08)*reach+.065*Math.sin(Math.PI*reach);
   for(const hand of [l,r]){
     hand[2]+=reachZ-.42-.177*push;
     hand[0]*=1-.51*push;
     hand[1]+=lift
   }
   return
 }
 if(q>.09&&q<.307){
   if(roe)l[1]=h+.122-.048*ease(q,.113,.17)+.076*ease(q,.194,.25)-.039*ease(q,.25,.30);
   knife(B,...l,roe,col,roe&&q>.212&&q<.274,1.06*(1-ease(q,.09,.144))+.89*ease(q,.266,.307))
 }
 if(q>=.044&&q<.567){
   const out=ease(q,.212,.335),grab=ease(q,.476,.506),lay=ease(q,.498,.564);
   let x=q<.105?r[0]-.063:mix(.04,.179,out),y=q<.105?r[1]-.054:h+.033,z=q<.105?r[2]:.395;
   x=mix(x,r[0]-.019,grab);y=mix(y,r[1]-.059,grab);
   if(dish.base===1&&q>.475){y+=.018*lay}
   B.at(x,y,z,-.14*lay,()=>fillet(B,col,roe,.233-.074*out+.118*lay));
   if(q>.207&&q<.301)B.box(-.046,h+.029,.381,.079,.044,.106,col,.012)
 }
 if(q>=.33&&q<.567){
   let take=ease(q,.33,.402),press=ease(q,.392,.47),lift=ease(q,.475,.566);
   let x=mix(l[0]+.027,0,take),y=mix(l[1]-.041,h+.045,take),z=mix(.316,.392,take);
   if(dish.base===1&&lift>0)B.box(x,h+.062*lift,z,.261,.112*lift+.013,.158,nori,.012);
   if(dish.base===2){
    B.box(x,h+.011,z,.248,.019,.17,nori);
    for(const s of sides)B.pose(x,h+.008+.034*lift,z+s*(.116-lift*.044),0,s*1.6*(1-lift),0,()=>B.box(0,0,0,.244,.087,.012,nori))
   }
   B.box(x,y+lift*.015,z,(dish.base===2?.223:.137)+.092*lift+.028*(1-press),.083-.009*press,.105+.02*lift,milk,.018);
   for(let j of [-1,0,1])B.box(x+.044*j,y+.038,z,.033,.018,.06,snow)
 }
 if(q>=.567&&typeof modelDish==='function'){
   const plate=q>=.731,up=ease(q,.731,.78),z=mix(.39,.42,ease(q,.69,.742));
   const plateY=h+.003+.052*up,offset=.06*ease(q,.683,.704)-.026*ease(q,.71,.731);
   if(!plate&&q>.686){
     let place=ease(q,.686,.731);
     B.at(0,h-.052+.055*place,z-.26*(1-place),0,()=>modelPlate(B,dish))
   }
   B.at(0,plateY+(plate?0:offset),z,0,()=>modelDish(B,dish.extra&&dish.extra<5&&q<.673?{...dish,extra:0}:dish,.91+.09*ease(q,.59,.722),plate))
 }
 if(q>.641&&q<.686&&dish.extra&&dish.extra<5)B.box(r[0],r[1]-.05,r[2],.039,.034,.037,['',jade,'#ffefa3','#b56229','#ff7493'][dish.extra]||gold);
}
function arm(B,l,s,x0,y0,z0,wrist){
 const [x,y,z]=wrist;
 const a=x0+.138*s,b=y0+.379,d=z0+.002;
 let e=(a+x)*.5+s*(.052-.029*clamp(z/.47)),f=(b+y)*.5-.069,g=(d+z)*.5-.036;
 if(l.clerk)f=Math.max(f,.492);
 B.beam(a,b,d,e,f,g,.107,.111,l.c);
 B.box(e,f,g,.099,.096,.099,l.c,.016);
 B.beam(e,f,g,mix(e,x,.61),mix(f,y,.61),mix(g,z,.61),.093,.095,l.c);
 const color=l.cook?'#f8e8cc':l.skin;
 B.beam(mix(e,x,.42),mix(f,y,.42),mix(g,z,.42),x,y,z,.066,.068,color);
 B.beam(mix(e,x,.45),mix(f,y,.45),mix(g,z,.45),mix(e,x,.616),mix(f,y,.616),mix(g,z,.616),.097,.097,l.accent);
 B.box(x,y,z,.083,.08,.085,color,.014);
 B.box(x-.036*s,y+.01,z+.006,.031,.044,.039,color)
 if(l.cook||l.server)for(let j=-1;j<=1;j++)B.box(x+j*.024,y-.004,z+.041,.019,.051,.019,color)
}
function service(B,p,L,R){
 const k=p.pickup?clamp(1-p.pickup.progress):clamp(p.serving||0),z=.349+.19*k,h=.408+.114*k;
 for(const w of [L,R]){w[0]=Math.sign(w[0])*.211;w[1]=h;w[2]=z}
 if(p.pickup&&p.pickup.progress<.82||p.serving>.93)return;
 B.cyl(0,h+.028,z,.246,.022,.224,'#732c34',14);
 B.cyl(0,h+.042,z,.24,.014,.218,red,14);
 if(typeof modelDish==='function')B.at(0,h+.049,z,0,()=>modelDish(B,p.dish||{},.925,true))
}
const platePairs=[
 ['#0c8178','#56ddc6'],['#254c82','#79baff'],['#b42640','#ff6964'],['#ad487d','#ff91bb'],
 ['#32498f','#9cb8ff'],['#cb671c','#ffce57'],['#31405b','#8294c7'],['#156796','#4ad3d5'],
 ['#33487c','#b9d0ff'],['#772659','#e58fb9']
];
function modelPlate(B,dish){
 const e=dish?.extra|0;
 if(e>=5&&typeof modelDish==='function')return modelDish(B,{...dish,empty19:true});
 const f=dish?.fish|0;
 B.cache('actor15plate'+f,()=>{
   const [low,rim]=platePairs[f]||platePairs[0];
   B.cyl(0,.009,0,.131,.018,.131,low,12);
   B.cyl(0,.02,0,.174,.015,.174,milk,12);
   B.cyl(0,.03,0,.203,.012,.203,low,12);
   B.cyl(0,.037,0,.215,.011,.215,rim,12);
   B.cyl(0,.044,0,.213,.009,.213,low,12);
   B.cyl(0,.047,0,.19,.005,.19,'#fff4dc',12)
 })
}
// A single transaction clock drives both actors. The clerk's local +Z points
// toward the payer, whose +Z points back. Keep the bill and tray in desk
// coordinates, even as the payer steps closer and shifts their weight.
const pulse19=(q,a,b,c,d)=>ease(q,a,b)-ease(q,c,d);
function slip19(q){
 const reach=ease(q,.483,.624);
 return [mix(-.23,-.013,reach),.605-.066*reach+.075*Math.sin(Math.PI*reach),mix(.33,.45,reach)]
}
// The seven segments are actual raised bars. Show sales while entering keys,
// then the exact outstanding amount including tips in the save's currency.
function terminal19(B,live,q,bill){
 const due=bill&&q>=.1?bill.sales+(q>=.285?bill.tips||0:0):0;
 const decimal=typeof G!=='undefined'&&G?.opening17>=3;
 const digits=String(Math.round(due)).padStart(4,'0');
 const size=Math.min(.049,.225/digits.length);
 const color=!live?'#5b5960':q>.476&&q<.9?'#89ffc0':q>0?'#ffe786':'#60cecd';
 const masks=[63,6,91,79,102,109,125,7,127,111];
 for(let j=0;j<digits.length;j++){
  const x=-.29+(j-(digits.length-1)/2)*size,mask=masks[+digits[j]];
  for(let i=0;i<7;i++)if(mask&(1<<i)){
   const u=[0,1,1,0,-1,-1,0][i],v=[2,1,-1,-2,-1,1,0][i];
   B.box(x+u*.277*size,.581+.012*v,.45,(u?.18:.59)*size,u?.022:.008,.008,color)
  }
  if(decimal&&j===digits.length-3)B.box(x+.49*size,.557,.45,.007,.008,.008,color)
 }
}
function modelCounterStaff(B,clerk,q,t,bill,look=0){
 const live=clerk!=null;
 terminal19(B,live,q,bill);
 if(!live)return;
 const i=clerk.face|0,portrait=catalog[i]||catalog[15];
 const hair=i===15?'#56313e':portrait.hair;
 const l={...portrait,clerk:true,skin:[4,10,16,19,22].includes(i)?'#ffbf85':'#ffdbad',c:milk,pants:night,kimono:true,accent:red,hair,highlight:flash(hair)};
 const ph=t*2.1+clerk.id*.39,blink=ph%8<.214;
 const enter=pulse19(q,.015,.087,.238,.327),count=pulse19(q,.392,.523,.56,.706);
 const hand=pulse19(q,.287,.435,.609,.748),bow=pulse19(q,.717,.849,.89,1);
 const key=Math.floor(clamp((q-.076)/.17)*3.98),press=enter*Math.sin(Math.PI*clamp((q-.074)/.176)*4)**2;
 const lx=.035-.055*enter-.025*hand,ly=.104+.008*Math.sin(ph)-.022*bow,lz=-.097+.046*count+.041*bow;
 const face=bow>.48?2:blink?1:0;
 B.shade(.04,.106,-.085,.22,.145,.32);
 for(let s of sides){
  B.box(.035+s*.067,.201,-.097,.108,.178,.118,night,.012);
  B.box(.035+s*.067,.145,-.065,.117,.07,.174,ink,.012)
 }
 B.pose(lx,ly,lz,0,.15*bow,0,()=>B.cache('clerk19coat:'+i,()=>{
   coat(B,l);
   B.box(0,.227,.117,.249,.202,.03,night,.011);
   B.box(0,.145,.137,.234,.013,.009,red);
   B.box(.073,.343,.133,.093,.044,.013,night,.003);
   B.box(.073,.345,.14,.069,.016,.006,gold);
   for(const s of sides)B.beam(s*.108,.307,.127,s*.129,.405,.06,.021,.014,night)
 }));
 B.pose(lx,ly+.45,lz+.031*bow,(q>0?0:look)-.36*enter-.17*hand+.087*Math.sin(ph*.55),.435*bow+.145*enter+.132*count+.02*Math.sin(ph),0,
  ()=>B.cache('clerk19head:'+i+':'+face,()=>{
    head(B,{...l,c:portrait.c,kimono:portrait.kimono},face);
    if(i===15){
      // The binding, knot and kanzashi are visible even from behind.
      B.box(0,.354,-.196,.176,.177,.183,hair,.04);
      B.box(0,.334,-.212,.195,.035,.179,red,.009);
      B.beam(-.142,.378,-.223,.107,.307,-.223,.015,.015,gold);
      blossom(B,-.141,.378,-.217,red);
      blossom(B,.178,.264,.192,red)
    }
  }));
 const [sx,sy,sz]=slip19(q);
 const idle=.055+.018*bow;
 const right=[mix(mix(-idle,-.34+key*.039,enter),sx-.039,hand),
   mix(mix(.484,.62-.026*press,enter),sy+.035,hand),
   mix(mix(.143+.081*bow,.201+.027*(key%2),enter),sz-.031,hand)];
 const left=[mix(.15,.12,count),.488+.053*count+.068*Math.sin(Math.PI*count),mix(.14+.066*bow,.358,count)];
 // The tray stays put. Only the accepted coins move to the cashier's palm.
 if(q>.481&&q<.697){
   const lift=ease(q,.518,.57);
   coins19(B,mix(.117,left[0]-.011,lift),mix(.482,left[1]-.049,lift),mix(.37,left[2],lift),1-ease(q,.626,.697))
 }
 arm(B,l,-1,lx,ly,lz,right);
 arm(B,l,1,lx,ly,lz,left)
}
function coins19(B,x,y,z,scale){
 B.at(x,y,z,0,()=>B.cache('settle19coins',()=>{
   for(let j=0;j<2;j++){
    B.cyl(.042*j,.012*j,.009*j,.042,.012,.042,'#bc6815',10);
    B.cyl(.042*j,.012*j+.007,.009*j,.039,.005,.039,gold,10);
    B.cyl(.042*j,.012*j+.011,.009*j,.025,.004,.025,'#fff499',10)
   }
 }),scale)
}
// A fallback meal settled at the seat still uses its own, portable tray.
function settle(B,p,q,L,R){
 const standing=p.till18!=null,step=standing?1-(p.offset||0):0;
 const up=pulse19(q,0,.19,.676,.786),open=pulse19(q,.122,.24,.642,.72),pinch=pulse19(q,.065,.245,.655,.755);
 const pay=pulse19(q,.282,.462,.633,.71),dip=pulse19(q,.744,.855,.903,1);
 const x=.074+.104*(1-up),y=(standing?.205:.115)+(standing?.207:.225)*up,z=.166+.165*up;
 R.splice(0,3,x+.072-.154*dip,y-.012+.052*dip,z+.078*dip);
 if(q>.013&&q<.786){
  const size=pulse19(q,.012,.073,.73,.787);
  B.pose(x,y,z,-.2,.17,0,()=>{
   B.box(0,0,0,.167,.088,.073,night,.019);
   B.box(0,0,.018,.155,.081,.058,jade,.015);
   B.box(0,.037,0,.162,.012,.073,ink);
   for(const sign of sides){
    B.box(0,.045,sign*(.011+.026*open),.154,.011,.013,gold);
    B.box(sign*.014,.056,sign*(.009+.025*open),.023,.018,.018,gold,.004)
   }
   blossom(B,0,-.008,.045,'#ffdbad')
  },size)
 }
 const tx=-.095,ty=.352,tz=.516,slide=pulse19(q,.02,.205,.612,.762);
 const take=standing?ease(q,.475,.613):0;
 const lX=mix(-.194,x-.046,pinch)+(tx+.119*take-x+.046)*pay+.164*dip;
 const lY=mix(.175,y+.058,pinch)+(standing?.06+.047*take:.017)*pay+.066*Math.sin(Math.PI*pay)+.025*dip;
 const lZ=mix(.177,z,pinch)+((standing?step-.389-.11*take:tz)-z)*pay+.068*dip;
 L.splice(0,3,lX,lY,lZ);
 if(!standing&&slide>0)B.at(tx,ty,tz+.125*(1-slide),0,()=>{
  B.cache('settle17tray',()=>{
   B.box(0,0,0,.245,.018,.152,'#601c34',.008);
   B.box(0,.011,0,.224,.008,.136,red);
   for(const a of sides){
    B.box(a*.116,.013,0,.012,.023,.152,'#832638');
    B.box(0,.013,a*.072,.228,.024,.011,'#832638')
   }
  })
 },slide);
 if(q>.222&&q<=(standing?.481:.762)){
  const deposit=ease(q,.429,.481);
  const cx=mix(lX+.015,standing?-.117:tx-.037,deposit),cy=mix(lY-.025,standing?.478:ty+.025,deposit);
  const cz=mix(lZ+.024,standing?step-.37:tz+.125*(1-slide),deposit);
  coins19(B,cx,cy,cz,Math.min(slide,ease(q,.222,.26)))
 }
 if(q>(standing?.346:.515)&&q<.735){
  // Only one piece of paper exists. The printer feeds it, the cashier
  // extends it, and the customer takes it and tucks it into their purse.
  const print=standing?ease(q,.346,.462):ease(q,.515,.598),pull=standing?ease(q,.596,.643):ease(q,.59,.63);
  const [a,b,c]=slip19(q),sx=standing?-a:tx+.086,sy=standing?b-.004:ty+.01,sz=standing?step-c:tz+.035;
  B.pose(mix(sx,lX+.022,pull),mix(sy,lY,pull)+.025*Math.sin(pull*Math.PI),mix(sz,lZ+.038,pull),-.12*pull,-.31*pull,0,()=>{
   B.box(0,.061,0,.096,.122,.009,milk);
   B.box(0,.1,0,.069,.009,.012,red);
   for(let i=0;i<3;i++)B.box(-.004*i,.078-i*.019,0,.067-i*.008,.006,.012,night)
  },print-ease(q,.691,.735))
 }
 return dip>.4?(p.liked||p.tea?2:1):0
}
function diner(B,p,t,L,R){
 const eating=p.state==='eat',age=Number.isFinite(p.mealAt)?(t-p.mealAt)/(p.mealLength||4.2):Math.max(.2,1-(p.timer||0)/4.2);
 const s=eating?clamp(age):-1,end=p.tea?.75:.93;
 const count=Math.max(0,Math.min(10,Number(p.count||0)-(eating&&s<end?1:0)));
 const x=.21,z=.47,table=.34;
 const dish=p.dish||(typeof G!=='undefined'&&G?.recipes?.[p.lastDish])||{};
 if(count>0){
   B.shade(x,table,z,.123,.112,.28);
   for(let i=0;i<count;i++)B.at(x,table+.001+i*.022,z,.2*i,()=>modelPlate(B,i===count-1?dish:{fish:(i*3+2)%10}),.54)
 }
 if(p.state==='checkout'&&p.count)return settle(B,p,checkoutPhase(p,t),L,R);
 if(eating){
   const lift=ease(s,.237,.461)-ease(s,.54,.709),grab=ease(s,0,.139)-ease(s,.625,.766);
   const relocate=ease(s,end-.191,end),arc=Math.sin(relocate*Math.PI);
   const plateX=mix(-.071,x,relocate),plateZ=mix(.535,z,relocate),plateH=table+mix(.036,.001+count*.022,relocate)+.046*arc;
   const handoff=ease(s,.08,.167),take=ease(s,.156,.265);
   const drink19=dish.extra===10,pair19=[5,7,8,9].includes(dish.extra);
   const empty19=drink19||pair19?{...dish,empty19:true}:null;
   if(s>=.08&&s<end){
     const scale=mix(.72,.54,relocate);
     B.shade(-.071,table,.535,.17,.113,.24);
     B.cyl(-.071,table+.017,.535,.115,.034,.105,'#994539',10);
     B.cyl(-.071,table+.032,.535,.123,.008,.112,'#f2a753',10);
     B.at(plateX*handoff,plateH,plateZ,0,()=>{
       if(empty19)modelDish(B,empty19,scale,true);
       else if(s<.237&&typeof modelDish==='function')modelDish(B,dish,scale,true);
       else B.at(0,0,0,0,()=>modelPlate(B,dish),scale)
     })
   }
   if(empty19){
    const assist=ease(s,0,.084)-ease(s,end-.015,end+.065);
    R.splice(0,3,mix(.193,plateX+.157-.038*relocate,assist),mix(.18,plateH+.018,assist),mix(.182,plateZ-.057,assist));
    if(drink19){
     // The sealed box leaves the saucer only after both hands reach it.
     const hold=pulse19(s,.106,.24,.665,.753),rise=pulse19(s,.221,.362,.552,.689);
     const sip=pulse19(s,.288,.35,.401,.439)+pulse19(s,.439,.488,.545,.628);
     const drop=ease(s,.65,.735);
     const u=mix(-.071*handoff,0,rise)-.088*drop,v=mix(.49,.377,rise)+.015*sip-.065*drop,w=mix(.535,.329,rise)+.084*drop;
     const scale=.72*(1-drop);
     if(s>=.08&&scale>.001)B.pose(u,v,w,0,-.78*rise-.46*sip,0,()=>{
      B.at(0,-.125*scale,0,0,()=>modelDish(B,dish,scale,false))
     });
     for(const side of sides){
      const hand=side<0?L:R;
      hand.splice(0,3,mix(hand[0],u+.076*side,hold),mix(hand[1],v,hold),mix(hand[2],w,hold))
     }
     return sip>.6?3:rise>.56?1:s>.7?2:0
    }
    // Pick up each piece separately. The second remains seated on the plate.
    const piece=s<.435?-1:1,local=s-(piece===1?.24:0);
    const pin=pulse19(local,.149,.215,.318,.401);
    const raise=pulse19(local,.205,.319,.342,.433),grip=pulse19(s,.071,.186,.624,.725);
    const px=plateX*handoff,pz=plateZ,py=plateH+.024;
    const tipX=mix(px+piece*.017,0,raise),tipZ=mix(pz+piece*.054,.204,raise),tipY=mix(py+.048,.372,raise);
    if(s>=.08&&s<.435)B.at(px+.017,py,pz+.054,0,()=>modelDish(B,{...dish,single19:true},.72,false));
    if(s>=.08&&local<.365){
     const scale=.72*(1-ease(local,.319,.365));
     B.at(tipX,tipY-.068*scale,tipZ,0,()=>modelDish(B,{...dish,single19:true},scale,false))
    }
    const ax=mix(-.192,-.188+.044*raise,grip),ay=mix(.207,.485-.069*raise,grip),az=mix(.188,.397-.18*raise,grip);
    L.splice(0,3,ax,ay,az);
    if(s>.052&&s<.742)for(const j of sides){
     const end=[ax-.084,ay+.029,az-.049+.027*j];
     B.rod(...end,tipX,tipY+.121*(1-grip),tipZ+j*(.045-.027*pin),.009,'#633b30',5);
     B.rod(...end,ax-.016,ay+.004,az-.008+.018*j,.011,'#d34134',5)
    }
    return local>.298&&local<.357?3:local>.36?2:0
   }
   // Pinch the food from opposite sides, lift it to the mouth and withdraw both sticks.
   const tipX=mix(-.071,0,lift),tipZ=mix(.535,.204,lift),tipY=mix(.449,.372,lift);
   if(s>=.237&&s<.516&&typeof modelDish==='function'){
      const scale=.72-.254*lift-.22*ease(s,.461,.516);
      B.at(tipX,tipY-.068*scale,tipZ,0,()=>modelDish(B,dish,scale,false))
   }
   const ax=mix(-.192,-.188+.044*lift,grab),ay=mix(.207,.485-.069*lift,grab),az=mix(.188,.397-.18*lift,grab);
   L.splice(0,3,ax,ay,az);
   const assist=ease(s,0,.084)-ease(s,end-.015,end+.065);
   R.splice(0,3,mix(.193,plateX+.157-.038*relocate,assist),mix(.18,plateH+.018,assist),mix(.182,plateZ-.057,assist));
   if(s>.052&&s<.765){
     const part=.018-.007*take+.008*ease(s,.46,.5);
     for(let side of sides){
       const back=[ax-.084,ay+.029,az-.049+.027*side],front=[tipX,tipY+.121*(1-grab),tipZ+side*part];
       B.rod(...back,...front,.009,'#633b30',5);
       B.rod(...back,ax-.016,ay+.004,az-.008+.018*side,.011,'#d34134',5)
     }
   }
   if(s>.412&&s<.518)return 3;
   if(s>.525&&s<.741)return 2
 }else if(p.state==='wait'&&p.tea&&t-p.teaAt<1.65&&t>=p.teaAt){
   const u=(t-p.teaAt)/1.65,a=ease(u,.115,.393)-ease(u,.592,.904);
   const grab=ease(u,0,.1)-ease(u,.904,1);
   let x=.205-.2*a,h=.402-.066*a,z=.463-.226*a;
   R.splice(0,3,mix(.183,x+.068,grab),mix(.172,h,grab),mix(.168,z,grab));
   L.splice(0,3,-.15+.078*a,.171+.152*a,.182+.054*a);
   B.pose(x,h,z,0,-.55*a,0,()=>{
     B.cyl(0,0,0,.059,.118,.059,jade,9);
     B.cyl(0,.046,0,.061,.014,.061,milk,9);
     B.cyl(0,.059,0,.049,.008,.049,'#abc448',9)
   });
   if(a>.72)return 1
 }else{
   for(let w of [L,R]){w[1]=.177+.007*Math.sin(2.3*t);w[2]=.173}
 }
 return 0
}
// Coordinates relative to the seat centre, looking into the display.
// Both activities use the customer's regular sleeves, hands and face.
function useLounge20(B,p,L,R){
 const q=p.stage20,hold=ease(q,0,.1)-ease(q,.89,1);
 if(p.lounge20==='archive'){
  // Two page turns pivot about the spine of the open guide on the desk.
  const cycle=(q*2)%1,turn=ease(cycle,.26,.74),angle=turn*Math.PI;
  const high=Math.sin(angle),point=.06+.125*Math.cos(angle)+.25*ease(cycle,.74,1);
  B.pose(.06,.183,.33,.13,0,angle,()=>{
   B.box(.067,0,0,.134,.004,.153,milk);
   for(let k=-2;k<=2;k++)B.box(.067,0,.026*k,.087,.005,.008,k===-2?sea:silver)
  });
  L.splice(0,3,-.104,.188,.259);
  R.splice(0,3,mix(.171,point,hold),.201+.119*high,mix(.155,.283,hold));
  return q>.86?2:0
 }
 const pick=ease(q,.04,.19)-ease(q,.22,.41);
 const toss=ease(q,.36,.44)-ease(q,.59,.66),a=(q-.36)*34;
 const lift=ease(q,.65,.8)-ease(q,.85,.97);
 const x=.032+.18*pick+.058*toss*Math.sin(a)-.032*lift;
 const z=.323+.101*pick+.049*toss*Math.cos(a)-.141*lift;
 const y=.184+.065*pick+.096*Math.sin(Math.PI*pick)+.017*toss+.068*lift;
 L.splice(0,3,-.088,.187,.281);R.splice(0,3,x+.096,y+.044,z-.055);
 B.cyl(.028,.157,.323,.122,.022,.109,sea,12);
 B.cyl(.028,.173,.323,.133,.013,.12,milk,12);
 for(let i=0;i<7;i++){
  const phase=i*2.4+a*toss;
  B.ball(.028+.069*Math.cos(phase),.198+.015*(i%2),.323+.066*Math.sin(phase),.037,.027,.034,
   i%3===2?red:i%3===1?'#67a744':'#b0dd54',7,4)
 }
 // Lift a leaf from the back pan, toss it, then raise a bite to the lips.
 B.rod(x+.129,y+.069,z-.087,x,y+.013,z,.009,silver,6);
 for(let i=-1;i<2;i++)B.rod(x+.02,y+.022,z+i*.007,x-.024,y-.002,z+.019+i*.01,.004,snow,5);
 if(q>.18&&q<.82)B.ball(x,y+.008,z,.038,.023,.03,'#99d241',7,4);
 return lift>.78?3:q>.85?2:0
}
function buySoda(B,p,l,L,R){
 const q=p.soda;
 // Pay, wait for the shutter, take the can, tilt to drink and return it.
 const pay=ease(q,.115,.208)-ease(q,.247,.32);
 const grab=ease(q,.342,.44)-ease(q,.884,.971);
 const lift=ease(q,.44,.60),drink=ease(q,.60,.675)-ease(q,.741,.78);
 const back=ease(q,.777,.862),drop=ease(q,.863,.89);
 L.splice(0,3,-.195-.035*pay,.207+.148*pay,.037+.26*pay);
 if(q>.144&&q<.231)B.box(L[0],L[1],L[2]+.04,.069,.018,.04,gold);
 const x=.09*(1-lift)+.283*back;
 const y=.236+lift*.206+drink*.054-.036*back-.128*drop;
 const z=.35-.06*lift-(!l.animal&&!l.glasses?.032:0)*drink+.008*back;
 R.splice(0,3,mix(.195,x+.065,grab),mix(.207,y+.128*drop,grab),mix(.037,z,grab));
 if(q>=.44&&q<.89)B.pose(x,y,z,0,-1.15*drink,0,()=>{
   B.cyl(0,0,0,.048,.13,.048,p.sodaColor,9);
   for(const s of sides)B.cyl(0,s*.06,0,.049,.013,.049,milk,9);
   B.box(0,0,-.045,.05,.04,.013,milk)
 });
 return drink>.7?3:q>.78?2:0
}
function modelActor(B,p,t=0){
 const id=Number(p.id)||0,l=catalog[id]||catalog[((id%24)+24)%24];
 const phase=t*2.22+(p.uid||id)*.771,walk=['walk','return'].includes(p.act)&&!p.pickup&&!p.serving&&p.bow==null&&!p.seated;
 const paying=p.state==='checkout',missed=p.state==='out'&&!p.count;
 const checkout=paying?checkoutPhase(p,t):0;
 const step=walk?Math.sin(t*8.9+id*.629):0,bow=paying?.64*(ease(checkout,.744,.855)-ease(checkout,.903,1)):Math.sin(Math.PI*clamp(p.bow||0));
 const chef=!!p.staffed,q=clamp(p.job?.progress||0),active=chef&&p.job;
 const reach=clamp(p.reach||0),dip=active?ease(q,.13,.213)-ease(q,.246,.31)+ease(q,.533,.6)-ease(q,.64,.701):0;
 const base=p.seated?-.149:0,sway=.008*step;
 let y0=base+.009*Math.sin(phase)+.024*Math.abs(step)-.026*dip-.05*bow-.011*reach;
 let x0=sway+(active?.051*(ease(q,0,.052)-ease(q,.056,.107)-ease(q,.245,.303)+ease(q,.334,.405)):0);
 let z0=chef?.026+.033*dip+.122*reach:.077*bow;
 let L=[-.195,base+.207,.037+.112*step],R=[.195,base+.207,.037-.112*step];
 let face=0;
 if(chef)cook(B,p,q,L,R);
 else if(p.lounge20)face=useLounge20(B,p,L,R);
 else if(p.soda!=null)face=buySoda(B,p,l,L,R);
 else if(p.carrying!=null)service(B,p,L,R);
 else if(p.seated)face=diner(B,p,t,L,R);
 else if(paying&&p.count)face=settle(B,p,checkout,L,R);
 else if(p.state==='tillLine'){
  // Look down at the check, purse in the right hand, before stepping up.
  const inspect=.5+.5*Math.sin(phase);
  L.splice(0,3,-.085,.235+.037*inspect,.225);
  R.splice(0,3,.156,.232,.162);
  B.pose(.119,.238,.187,-.23,.18,0,()=>{
   B.box(0,0,0,.159,.084,.071,night,.016);
   B.box(0,0,.016,.147,.078,.055,jade,.011);
   B.box(0,.04,0,.155,.013,.05,gold);
   blossom(B,0,-.004,.046,'#ffdbad')
  });
  B.pose(-.062,.272+.037*inspect,.241,.1,-.42,0,()=>{
   B.box(0,0,0,.083,.109,.01,milk);
   B.box(0,.032,.006,.057,.009,.004,red);
   for(let i=0;i<3;i++)B.box(0,.014-i*.017,.006,.051-i*.006,.006,.004,night)
  })
 }
 if(missed){
  face=4;L.splice(0,3,-.066,.237,.157);R.splice(0,3,.062,.203,.166);
  // Drop of sweat glides from the temple to the cheek of a hungry guest.
  B.at(.247,.693-.084*(.5+.5*Math.sin(4*t)),.166,0,()=>{
   B.box(0,0,0,.053,.062,.051,'#3fabe2',.015);
   B.box(0,.03,0,.027,.039,.027,'#77dafa');
   B.box(.01,.002,.024,.012,.02,.008,snow)
  })
 }
 if(p.act==='happy'||active&&q>.89&&q<.969)face=2;
 if(face===0&&((t+id*.377)%4.35)<.132)face=1;
 for(let s of sides){
   let x=s*.072,h=.036+Math.max(0,s*step)*.06,z=.02+s*step*.105;
   if(p.seated){
     B.box(x,.045,.117,.102,.095,.221,l.pants,.013);
     B.box(x,-.024,.198,.088,.141,.09,l.pants);
     h=-.113;z=.222
   }else B.beam(x,.19,0,x,h,z-.015,.102,.108,l.pants);
   B.box(x,h,z,.113,.069,.154,l.cook?ink:night,.016);
   B.box(x,h-.023,z,.116,.019,.156,l.cook?'#72535a':milk)
 }
 B.pose(x0,y0,z0,0,.073*bow,0,()=>B.cache('actor15c'+l.i,()=>coat(B,l)));
 arm(B,l,-1,x0,y0,z0,L);arm(B,l,1,x0,y0,z0,R);
 let yaw=active?.132*(ease(q,0,.044)-ease(q,.071,.133)-ease(q,.216,.282)+ease(q,.316,.39)):.116*Math.sin(.68*phase),
 pitch=chef?(active?.067+.097*dip-.13*reach:-.041):.035*Math.sin(phase)+bow*.437+(p.state==='eat'?.077:missed?.236:p.state==='tillLine'?.148+.055*Math.sin(phase):paying?.124*(ease(checkout,0,.21)-ease(checkout,.63,.74)):0);
 B.pose(x0,y0+.447,z0+.053*bow,yaw+(p.glance23||0),pitch,-.043*step+.026*Math.sin(phase*.62),()=>B.cache('actor15h'+l.i+'/'+face,()=>head(B,l,face)));
}
Object.assign(globalThis,{chefGrip,modelActor,modelCounterStaff})
})();
