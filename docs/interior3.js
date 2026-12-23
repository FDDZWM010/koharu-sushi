// Koharu • timber joinery, paper lanterns, menu tags and the shop entrance.
// Every object in the room is built of solid parts. Wall models face local +Z.
;(()=>{
 'use strict';
 const pi=Math.PI;
 const palettes=[
  {oak:['#e4a264','#e5a465','#ebae6a','#e2a061','#efb977','#e7a76b'],grain:'#d99155',beam:'#803c2e',cedar:'#b35d36',edge:'#d28848',wainscot:'#a44e32',wall:'#ffdda2',wash:'#ffedb9',screen:'#ffe8ab'},
  {oak:['#e4a78f','#e5a48a','#eeb29a','#e6a38e','#f3bfa2','#edaa91'],grain:'#d9907c',beam:'#78303c',cedar:'#a14b43',edge:'#d17854',wainscot:'#9e4940',wall:'#ffd1bb',wash:'#fff1d1',screen:'#ffe3bd'},
  {oak:['#9b6b59','#a3745b','#ad7a60','#aa725e','#b7836c','#ac7966'],grain:'#915c4f',beam:'#532e33',cedar:'#7b453d',edge:'#ba7959',wainscot:'#67363a',wall:'#dec291',wash:'#ffe3b3',screen:'#ffe6bb'}
 ];
 const fabric=[['#233858','#385580','#182840'],['#b23f57','#db5f72','#8b2d4e'],['#215955','#348277','#164240']];
 const ink='#352433',iron='#4c3740',chestnut='#5a2f2a',rice='#fff1c5',gold='#f1bb58',brass='#b67c36',red='#d5462a';
 // Stroke coordinates on a 12 x 12 square. The inlay stands proud of the wood.
 const letters={
  '小':[[5.8,.8,5.8,11,1.35],[5.9,10.9,3.7,10.3],[2.9,4.4,.7,8.6,1.22],[8.7,4.2,11.2,8.2,1.17]],
  '春':[[1.4,1.7,10.6,1.7],[2,3.7,10,3.7],[.6,5.7,11.4,5.7],[6,.4,5.2,4.5],[5.2,4.5,.6,8.6],[7.6,5.7,11.4,8.4],[3.4,7.5,8.6,7.5],[3.4,7.4,3.4,11.3],[8.6,7.4,8.6,11.3],[3.4,9.4,8.6,9.4],[3.4,11.3,8.6,11.3]],
  '寿':[[1.2,1.6,10.6,1.6],[1.8,3.7,10.1,3.7],[.6,5.7,11.4,5.7],[5.5,.5,4.8,4.6],[4.8,4.6,3.6,7],[3.6,7,.6,9.8],[3.1,7.8,11.2,7.8],[8.1,5.7,8.1,11.3],[8.1,11.3,6.4,11],[4.2,9,5.3,10.3]],
  '司':[[1.1,1,10.9,1,1.2],[10.9,1,10.9,11.3,1.2],[10.9,11.3,8.9,11],[.6,3.6,8.5,3.6,1.2],[2,6,2,10.2,1.2],[2,6,7.4,6,1.2],[7.4,6,7.4,9.7,1.2],[2,9.5,7.4,9.5,1.2]],
  '玉':[[1,1,11,1],[1.7,5.8,10.3,5.8],[.6,11,11.4,11],[6,1,6,11],[8,7.5,9.6,9.1]],
  '子':[[1.8,1.2,10,1.2],[10,1.2,6,4.6],[6,4.6,6,11.1],[6,11.1,3.9,10.8],[.7,6.5,11.3,6.5]],
  'す':[[.5,3,11.5,3],[7,.8,7.1,7.4],[7.1,7.4,6,10.1],[6,10.1,4.3,11.2],[6.7,5.4,4.6,4.8],[4.6,4.8,3.6,6.2],[3.6,6.2,4.4,7.5],[4.4,7.5,6.5,7.2]],
  'し':[[3.5,1.1,3.2,8.7],[3.2,8.7,4.8,10.6],[4.8,10.6,7.8,10.2],[7.8,10.2,10,7.4]],
  'う':[[4,1.2,7.9,1.9],[2,5,7.7,4.1],[7.7,4.1,9,5.6],[9,5.6,8.3,8.5],[8.3,8.5,5.1,11.3]],
  'に':[[2.4,1.6,1.7,7.9],[1.7,7.9,2.5,10.4],[2.5,10.4,3.6,8],[5.9,3.3,10.6,3],[5.6,7.5,6.4,9.5],[6.4,9.5,11.1,9.6]],
  'い':[[1.5,2,2,7.2],[2,7.2,3.8,9.8],[3.8,9.8,5.4,7.2],[8.4,2.9,10.3,5.4],[10.3,5.4,10.9,7.6]],
  'か':[[1,4.7,7,4],[7,4,7.5,6.5],[7.5,6.5,6.2,10.6],[6.2,10.6,4.6,10.2],[4.8,.8,3.4,6.3],[3.4,6.3,1.5,10.8],[9,2.9,11.4,6.9]],
  'え':[[4,1,7.9,1.8],[2.1,4.6,9.4,3.8],[9.4,3.8,1.2,10.3],[5,7.4,6.8,7.4],[6.8,7.4,7.1,10.4],[7.1,10.4,11,10.4]],
  'び':[[.8,3.8,4.9,2.4],[4.9,2.4,2.6,6.1],[2.6,6.1,3,9.3],[3,9.3,5.5,10.9],[5.5,10.9,8.1,8.6],[8.1,8.6,8.5,4.3],[8.5,4.3,11,6.8],[8.6,1.6,9.6,2.9],[10.5,.8,11.4,2.1]]
 };
 function letter(B,char,x,y,z,size,color,weight=1){
  const d=size/12;
  for(const [u,v,U,V,t=1] of letters[char]||[]){
   const a=x+(u-6)*d,b=y+(6-v)*d,c=x+(U-6)*d,e=y+(6-V)*d;
   const w=d*t*weight,angle=Math.atan2(e-b,c-a);
   B.pose((a+c)/2,(b+e)/2,z,0,0,angle,()=>B.box(0,0,0,Math.hypot(c-a,e-b)+w*.68,w,.019,color))
  }
 }
 const casts=new Map();
 // For player-entered names only, read a system font once as a stencil.
 // Merge runs into solid, extruded metal pieces. No canvas enters the renderer.
 function character(B,char,x,y,z,size,color){
  if(letters[char])return letter(B,char,x,y,z,size,color,1.02);
  const n=22;
  if(!casts.has(char)){
   const stamp=document.createElement('canvas');stamp.width=stamp.height=n;
   const pen=stamp.getContext('2d',{willReadFrequently:true});
   pen.font='bold 20px "Noto Sans CJK SC","PingFang SC",system-ui,sans-serif';
   pen.textAlign='center';pen.textBaseline='middle';pen.fillText(char,n*.5,n*.49,n-1);
   const pixels=pen.getImageData(0,0,n,n).data;
   const parts=[],index=new Map();
   for(let v=0;v<n;v++){
    for(let u=0;u<n;){
     const a=u;while(u<n&&pixels[4*(v*n+u)+3]>=90)u++;
     if(u===a){u++;continue}
     const key=a*n+u,last=index.get(key);
     if(last&&last[1]+last[3]===v)last[3]++;
     else {const box=[a,v,u-a,1];index.set(key,box);parts.push(box)}
    }
   }
   stamp.width=stamp.height=1;
   if(casts.size>80)casts.clear();
   casts.set(char,parts)
  }
  const d=size/n;
  for(const [a,b,w,h] of casts.get(char))B.box(x+(a+w*.5-n*.5)*d,y+(n*.5-b-h*.5)*d,z,w*d,h*d,.019,color)
 }
 // Fine, offset courses of cedar over a continuous recessed base. The seams
 // and individual grain marks follow the wood through every camera angle.
 function cedarFloor(B,w,h){
  const shades=['#ffb263','#ffae61','#ffab59','#ffb867','#ffb15b','#ffb461'];
  const n=Math.round(h*6),d=h/n;
  B.box(w*.5,-.063,h*.5,w,.123,h,'#e38c4b');
  const strip=(a,b,z1,z2,y,col)=>B.quad([a,y,z1],[a,y,z2],[b,y,z2],[b,y,z1],col);
  let seed=7303;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<n;i++){
   const z=i*d;
   for(let a=0;a<w;){
    let len=a===0?.52+rand()*1.58:1.38+rand()*1.03;
    if(a+len+.46>w)len=w-a;
    const left=a+.007,right=a+len-.007;
    strip(left,right,z+.007,z+d-.007,0,shades[Math.floor(rand()*6)]);
    strip(left,right,z+.007,z+.025,.001,'#ffc374');
    const u=left+len*(.05+.21*rand()),v=u+len*(.28+.36*rand());
    const t=z+.044+rand()*.071;
    strip(u,v,t,t+.014,.001,rand()<.33?'#ffce7d':'#f5974f');
    a+=len
   }
  }
 }
 function floorboards(B,P,w,h){
  const n=Math.max(1,Math.round(h*2)),depth=h/n;
  B.box(w/2,-.09,h/2,w,.122,h,P.beam);
  for(let row=0;row<n;row++){
   for(let a=0,j=0;a<w;j++){
    let L=Math.min(w-a,j?3+(row+j*7)%3*.25:1.35+(row*7)%5*.45);
    if(w-a-L<1.2)L=w-a;
    const x=a+L/2,z=(row+.5)*depth;
    // Every board has actual thickness and a narrow expansion joint.
    B.box(x,-.016,z,L-.013,.032,depth-.012,P.oak[(row*5+j*3+Math.floor(row/2))%6]);
    if((j+row)%3===1)B.box(x+L*.125,.0009,z+(row%3-1)*.11,L*.34,.0019,.012,P.grain);
    a+=L
   }
  }
 }
 function lantern(B,pale){
  B.cache('inside.chochin.'+(pale?1:0),()=>{
   const base=pale?'#ffe693':'#f55429',rib=pale?'#d99848':'#c33622';
   B.cyl(0,0,0,.138,.296,.138,base,10);
   for(const dir of [-1,1]){
    B.cyl(0,.162*dir,0,.123,.044,.123,pale?'#ffd97c':'#e74420',10);
    B.cyl(0,.193*dir,0,.098,.036,.098,ink,10);
    B.cyl(0,.176*dir,0,.105,.012,.105,gold,10)
   }
   for(const y of [-.115,0,.115])B.cyl(0,y,0,.141,.012,.141,rib,10);
   B.box(0,-.23,0,.032,.052,.032,gold);B.box(0,-.282,0,.053,.073,.053,pale?red:'#af2731');
   B.box(0,.00,.139,.116,.168,.018,pale?red:rice);
   letter(B,'寿',0,.005,.151,.105,pale?rice:ink,1.16)
  })
 }
 function shoji(B,w,h,P,night,door=false){
  const frame=door?P.beam:P.cedar,paper=night?(door?'#ffbd68':'#ffcf8e'):P.screen;
  B.box(0,0,.013,w,h,.094,frame);
  B.box(0,0,.067,w-.067,h-.076,.025,paper);
  const n=Math.max(3,Math.round(w/.29)),m=Math.max(4,Math.round(h/.29));
  for(let j=1;j<n;j++)B.box(w*(j/n-.5),0,.094,j%4?.026:.061,h,.036,frame);
  for(let j=1;j<m;j++)B.box(0,h*(j/m-.5),.089,w,.028,.028,frame);
  for(const dx of [-1,1]){
   B.box(.5*dx*w,0,.086,.059,h,.085,P.beam);
   B.box(0,.5*dx*h,.093,w+.09,.072,.09,P.beam)
  }
 }
 function sake(B,x,y,h,col,n){
  const r=h*(n%3===0?.218:.184);
  B.cyl(x,y+h*.33,.13,r,h*.66,r,col,8);
  B.cyl(x,y+h*.68,.13,r*.8,h*.092,r*.8,col,8);
  B.cyl(x,y+h*.825,.13,r*.442,h*.247,r*.442,col,8);
  B.cyl(x,y+h*.96,.13,r*.55,h*.08,r*.55,n%3?gold:red,8);
  B.box(x,y+h*.342,.13+r,r*1.32,h*.352,.014,n%4?rice:'#f99c6e');
  B.box(x,y+h*.33,.14+r,r*.33,h*.239,.01,n%2?ink:red)
 }
 function shelf(B,P,w){
  const bottles=['#188366','#31506a','#f3cfac','#a84a31','#3b7882','#e9a342'];
  B.box(0,1.384,-.02,w,1.22,.13,P.beam);
  B.box(0,1.4,.052,w-.11,1.072,.028,chestnut);
  for(const s of [-1,1])B.box(s*(w-.085)*.5,1.39,.083,.09,1.21,.312,P.cedar);
  for(let k=0;k<3;k++) {
   const y=.807+k*.566;
   B.box(0,y,.116,w+.038,.082,.295,P.cedar);
   B.box(0,y+.02,.264,w+.024,.015,.018,P.edge)
  }
  for(let row=0;row<2;row++){
   const base=.848+.566*row;
   for(let i=-3;i<=3;i++){
    const x=i*w*.135,n=i+3+row;
    if(n%4===2){
     for(let j=0;j<3;j++)B.cyl(x,base+.035+j*.05,.149,.103,.052,.103,j===1?'#256794':rice,9);
     B.cyl(x,base+.175,.149,.101,.019,.101,'#4c627b',9)
    }else sake(B,x,base,[.354,.43,.384,.317][n%4],bottles[(n+row)%6],n)
   }
  }
 }
 function tags(B,P,w){
  const items=['えび','玉子','かに','うに','いか','すし'];
  const gap=w/items.length;
  B.box(0,1.99,.035,w+.06,.073,.099,P.beam);
  for(let j=0;j<items.length;j++){
   const x=(j+.5)*gap-w*.5,y=1.416+(j%2)*.019;
   B.box(x,1.954,.076,.035,.12,.025,brass);
   B.box(x,y,.059,gap*.852,1.02,.08,P.beam);
   B.box(x,y,.107,gap*.80,.979,.034,j%2?'#ffd88c':P.wash);
   B.box(x,y+.438,.128,.051,.036,.013,brass);
   letter(B,items[j][0],x,y+.205,.131,Math.min(gap*.67,.302),ink,1.28);
   letter(B,items[j][1],x,y-.112,.131,Math.min(gap*.67,.302),ink,1.28);
   B.box(x,y-.364,.13,.127,.112,.016,red);
   B.box(x-.018,y-.364,.139,.028,.067,.013,rice)
  }
 }
 function blossom(B,x,y,z,r){
  for(let j=0;j<5;j++){
   const a=j*2*pi/5;
   B.pose(x+r*.53*Math.sin(a),y+r*.53*Math.cos(a),z,0,0,-a,()=>{
    B.box(0,0,0,r*.484,r*.734,.016,rice)
   })
  }
  B.box(x,y,z+.009,r*.52,r*.52,.02,gold)
 }
 function lampHook(B,x,y,pale){
  B.box(x,y+.34,.077,.097,.192,.26,iron);
  B.box(x,y+.377,.2,.063,.056,.37,brass);
  B.box(x,y+.279,.322,.023,.165,.023,ink);
  B.at(x,y,.322,0,()=>lantern(B,pale))
 }
 // Raised seasonal embroidery on the four side curtains and the entry mat.
 function crest(B,q,x,y,z,r){
  if(q===0){blossom(B,x,y,z,r);return}
  B.at(x,y,z,0,()=>{
   if(q===1){
    // A blue paper fan, gilded edge, handle and radiating bamboo ribs.
    B.box(0,-.56,0,.16,1,.10,gold);
    for(let j=-3;j<4;j++)B.pose(0,-.24,.016,0,0,j*.38,()=>{
     B.box(0,.75,0,.43,.79,.13,j%2?'#b5e6ed':'#5bb9cc');
     B.box(0,1.145,0,.45,.09,.15,rice);
     B.box(0,.519,.087,.056,.988,.042,rice)
    });
   }else if(q===2){
    B.box(0,-.588,0,.107,.866,.13,gold);
    for(let j=-2;j<=2;j++)B.pose(0,-.244,.018,0,0,j*.71,()=>{
     const h=1.35-Math.abs(j)*.17;
     B.quad([0,0,0],[.27,h*.60,0],[0,h,0],[-.27,h*.6,0],j%2?'#ffb738':'#ff763f');
     B.box(0,h*.351,.053,.044,h*.69,.07,rice)
    })
   }else{
    for(let j=0;j<6;j++)B.pose(0,0,0,0,0,j*pi/3,()=>{
     B.box(0,.51,0,.118,1.037,.105,'#e3f3ff');
     for(const d of [-1,1])B.beam(0,.535,.01,.264*d,.779,.01,.11,.1,'#94dcec')
    });
    B.box(0,0,.074,.336,.336,.09,rice)
   }
  },r)
 }
 function entrance(B,P,night,scene,q){
  const [cloth,fold,dark]=fabric[scene.curtain]||fabric[scene.theme]||fabric[0];
  // Open doorway with two hand-pulled leaves, shoe plate and inset rug.
  B.box(0,.014,0,3.23,.044,.388,iron);
  B.box(0,.036,.002,3.142,.012,.291,P.edge);
  B.box(0,.009,.657,2.1,.02,.936,'#882c33');
  B.box(0,.023,.657,2.042,.01,.875,gold);
  B.box(0,.032,.657,2.001,.01,.834,'#c83d2c');
  B.pose(0,.043,.657,0,-pi/2,0,()=>crest(B,q,0,0,0,.234));
  for(const s of [-1,1]){
   B.at(1.16*s,.971,-.054,0,()=>shoji(B,.823,1.853,P,night,true));
   B.box(1.16*s,.25,.037,.803,.397,.061,P.beam);
   B.box(1.16*s,.25,.075,.721,.304,.045,P.cedar);
   B.box(.829*s,.835,.061,.091,.309,.04,iron);
   B.box(.83*s,.836,.097,.033,.211,.051,brass);
   B.box(s*1.595,.91,.02,.195,1.82,.284,P.beam);
   B.box(s*1.595,.18,.015,.215,.36,.308,iron);
   B.box(s*1.595,.337,.019,.219,.035,.326,brass);
   B.box(s*1.595,.221,.173,.06,.061,.019,gold);
   B.box(s*1.595,1.848,.001,.251,.235,.347,P.beam);
   B.box(s*1.595,1.781,.015,.258,.036,.36,P.edge);
   lampHook(B,s*1.595,1.498,false);
   B.box(.598*s,.039,.662,.604,.008,.042,gold)
  }
  B.box(0,2.196,-.022,3.27,.692,.28,P.beam);
  B.box(0,1.884,.119,3.456,.125,.182,P.cedar);
  B.rod(-1.486,1.877,.244,1.486,1.877,.244,.031,brass,8);
  // Each narrow noren panel has its own loop, stitched edge, fold and hem.
  for(let i=-2;i<=2;i++){
   const x=.536*i,b=1.172+Math.abs(i)*.02,y=.5*(1.827+b),h=1.827-b;
   B.box(x,y,.225,.507,h,.05,cloth);
   B.box(x-.222,y,.25,.051,h,.028,fold);
   B.box(x+.223,y,.25,.049,h,.029,dark);
   B.box(x,b+.048,.26,.49,.027,.013,gold);
   for(const s of [-1,1])B.box(x+.158*s,1.852,.243,.084,.111,.102,cloth);
   if(i===0){
    B.rod(x,1.52,.246,x,1.52,.272,.185,rice,14);
    B.box(x+.024,1.516,.283,.162,.117,.02,red);
    B.box(x+.024,1.516,.283,.22,.067,.02,red);
    B.box(x+.008,1.578,.282,.085,.035,.018,red);
    B.box(x-.095,1.516,.283,.06,.083,.02,red);
    B.box(x-.121,1.516,.283,.038,.138,.02,red);
    B.box(x+.076,1.532,.294,.027,.027,.012,ink)
   }else crest(B,q,x,1.518,.268,Math.abs(i)===1?.132:.09)
  }
  // Mortised sign frame, lacquered inset, brass trim, studs and inlaid name.
  B.box(0,2.211,.151,3.11,.654,.192,chestnut,.041);
  B.box(0,2.211,.248,2.982,.602,.054,gold,.012);
  B.box(0,2.211,.28,2.93,.552,.045,'#672b29',.014);
  for(const s of [-1,1]){
   B.box(s*1.386,2.21,.31,.07,.232,.033,brass);
   B.box(s*1.386,2.21,.328,.117,.073,.026,gold)
  }
  const name=Array.from(scene.shopName||'小春寿司').slice(0,6);
  const gap=Math.min(.578,2.61/name.length);
  name.forEach((ch,i)=>character(B,ch,(i-(name.length-1)*.5)*gap,2.21,.311,Math.min(.425,gap*.908),rice))
 }
 function carving(B,P,w){
  B.box(0,1.376,.053,w,1.247,.149,P.beam);
  B.box(0,1.376,.133,w-.108,1.148,.037,gold);
  B.box(0,1.376,.151,w-.164,1.092,.036,'#b3dfdb');
  B.rod(w*.194,1.613,.17,w*.194,1.613,.196,.224,'#ed573a',18);
  // Four-sided, layered woodcuts, with indigo foothills and a separate snow cap.
  function ridge(y0,y1,x1,x2,x3,x4,z,col){
   const a=[x1,y0,z],b=[x2,y0,z],c=[x3,y1,z],d=[x4,y1,z];
   const e=[x1,y0,.165],f=[x2,y0,.165],g=[x3,y1,.165],h=[x4,y1,.165];
   B.quad(a,b,c,d,col);B.quad(b,f,g,c,col);B.quad(c,g,h,d,col);B.quad(d,h,e,a,col);B.quad(a,e,f,b,col)
  }
  ridge(1.033,1.758,-.377*w,.239*w,-.053*w,-.129*w,.211,'#377190');
  ridge(1.557,1.761,-.196*w,.027*w,-.052*w,-.13*w,.222,rice);
  ridge(1.016,1.312,-.105*w,.438*w,.287*w,.236*w,.235,'#246c6d');
  ridge(1.016,1.237,-.44*w,-.014*w,-.231*w,-.266*w,.241,'#2b546c');
  B.box(0,.978,.205,w-.167,.261,.122,'#248c9d');
  for(let j=0;j<8;j++)B.box((j-3.5)*w*.098,.913+.057*(j%3),.271,w*.073,.024,.019,j%2?rice:'#95ebdd');
  for(let j=0;j<3;j++)B.box((j<2?-.29:.302)*w-j*.037,1.668-.067*j,.192,.252+.216*(j%2),.052,.06,rice)
 }
 function wall(B,P,scene,len,door,side,q){
  const n=5,span=len/n;
  for(let i=0;i<n;i++){
   const x=(i+.5)*span,w=span-.038;
   if(i===2&&door){
    B.at(x,0,0,0,()=>entrance(B,P,scene.night,scene,q));
    continue
   }
   B.box(x,1.252,-.094,span,2.504,.179,P.wall);
   B.box(x,.351,.011,span,.702,.059,P.beam);
   for(let j=0;j<9;j++)B.box(x+span*(j-4)/9,.346,.045,span/9-.011,.61,.049,j%3===1?P.cedar:P.wainscot);
   B.box(x,.078,.063,span,.141,.145,P.beam);
   B.box(x,.681,.058,span,.083,.122,P.cedar);
   B.box(x,.735,.076,span,.035,.142,P.edge);
   B.box(x,2.196,.03,span,.288,.13,P.wainscot);
   B.box(x,2.074,.076,span,.073,.131,P.beam);
   if(i===2)B.at(x,0,0,0,()=>carving(B,P,w-.468));
   else if(i===1&&(!side||side===2))B.at(x,0,0,0,()=>tags(B,P,w-.437));
   else if(i===3&&(!side||side===1))B.at(x,0,0,0,()=>shelf(B,P,w-.537));
   else B.at(x,1.404,.015,0,()=>shoji(B,w-.388,1.094,P,scene.night));
  }
  for(let i=0;i<=n;i++){
   if(door&&(i===2||i===3))continue;
   const x=i*span;
   B.box(x,1.187,.012,.152,2.374,.249,P.beam);
   B.box(x,1.265,.134,.083,1.971,.028,P.cedar);
   B.box(x,.124,.015,.184,.248,.267,iron);
   B.box(x,.24,.015,.19,.039,.278,brass);
   B.box(x,2.145,.015,.259,.211,.299,P.beam);
   B.box(x,2.226,.015,.31,.046,.332,P.edge);
   if(i===1||i===4)lampHook(B,x,1.664,door)
  }
  // Sill, overhead lintel, joined eave and visible rafter tails.
  B.box(len/2,2.325,-.04,len+.2,.18,.392,P.beam);
  B.box(len/2,2.424,-.046,len+.244,.086,.45,P.edge);
  for(let j=0;j<len*2;j++)B.box((j+.5)*.5,2.438,.02,.139,.088,.506,P.cedar);
  B.box(len/2,2.492,-.033,len+.302,.088,.543,'#463742');
  B.box(len/2,2.523,-.03,len+.346,.04,.559,'#655563')
 }
 function ceiling(B,w,h,P){
  B.box(w/2,2.612,h/2,w,.158,h,P.cedar);
  for(let j=0;j<16;j++)B.box(w/2,2.521,h*(j+.5)/16,w,.027,h/16-.02,j%2?P.wainscot:P.edge);
  for(let j=1;j<4;j++)B.box(w/2,2.468,j*h/4,w,.112,.148,P.beam);
  // Keep a clear view down the aisle towards the entrance and raised lettering.
  for(let i=0;i<4;i++){
   const x=(i+.5)*w/4;
   B.box(x,2.422,h/2,.156,.172,h,P.beam);
   B.box(x,2.336,h/2,.065,.024,h,P.cedar);
   for(let j=0;j<2;j++){
    const z=(j+.5)*h/2;
    B.box(x,2.274,z,.024,.166,.024,iron);
    B.at(x,2.01,z,0,()=>lantern(B,(i+j)%2===0),.94)
   }
  }
 }
 globalThis.modelRoom=function(B,scene,{x,z,w=16,h=16,edges=15,entry=false,over=true,quarter=0}){
  const P=palettes[scene.theme]||palettes[0],key='koharu.'+palettes.indexOf(P)+'.';
  B.at(x,0,z,0,()=>{
   const fine=replayLayout19()&&P===palettes[0];
   B.cache(key+'boards.'+w+'.'+h+'.'+fine,()=>fine?cedarFloor(B,w,h):floorboards(B,P,w,h));
   if(!over)B.cache(key+'ceiling.'+w+'.'+h,()=>ceiling(B,w,h,P));
   for(const [bit,a,b,yaw,len,side] of [[1,0,0,0,w,0],[2,w,0,-pi/2,h,1],[4,w,h,pi,w,2],[8,0,h,pi/2,h,3]]){
    if(!(edges&bit))continue;
    if(over&&replayLayout19()&&!(entry&&bit===1)){
     B.at(a,0,b,yaw,()=>{
      B.box(len/2,.51,-.05,len,1.04,.13,'#ffefc1');
      B.box(len/2,.155,.025,len,.31,.044,'#b66839');
      for(let j=0;j<7*len;j++)B.box((j+.5)/7,.165,.051,.115,.325,.02,j%3?'#f2b76a':'#eda253');
      B.box(len/2,.351,.04,len,.054,.074,'#94522d');
      B.box(len/2,1.04,-.05,len,.07,.18,'#944c2f');
      B.box(len/2,1.09,-.05,len,.052,.2,'#303457')
     });
     continue
    }
    const door=entry&&bit===1;
    const wallKey=key+'wall.'+side+'.'+len+'.'+(scene.night?1:0)+(door?'.entry.'+quarter+'.'+scene.curtain+'.'+scene.shopName:'');
    B.at(a,0,b,yaw,()=>B.cache(wallKey,()=>wall(B,P,scene,len,door,side,quarter)))
   }
  })
 }
})();
