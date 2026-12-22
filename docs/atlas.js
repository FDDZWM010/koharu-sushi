// The garden under the land register. Its 512 px square is surrounded
// by the shopping street, canal and footpaths. Keep this drawing off the
// simulation RNG: looking at a lot should never alter a day's visitors.
function drawAtlasGarden(c){
 c.save();c.imageSmoothingEnabled=false;
 let seed=29315;
 const roll=n=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
 const pick=a=>a[roll(a.length)],R=Math.round,ink='#47283b',sand='#fee8ac',white='#fff5cf',rose='#ff98a6',red='#d94238',leaf='#508147';
 const r=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(R(x),R(y),R(w),R(h))};
 function box(x,y,w,h,t,out=ink){r(x,y,w,h,out);r(x+1,y+1,w-2,h-2,t)}
 function oval(x,y,w,h,t){
  for(let j=-h;j<=h;j++){let d=R(w*Math.sqrt(1-(j/(h+.35))**2));r(x-d,y+j,2*d+1,1,t)}
 }
 function line(x,y,u,v,t,d=1){
  const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
  for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,d,d,t)
 }
 const cherry=['#763751','#ac4b65','#da687d','#f48f9a','#ffb6b0','#ffe4d0'];
 const green=['#395943','#437557','#599657','#7dab51','#b5cc61','#dee77b'];
 const dark=['#344754','#345958','#407961','#539359','#77b764','#a7d36d'];
 const ochre=['#694540','#a76140','#ce7e39','#ec9e36','#fdca56','#ffe485'];
 function shadow(x,y,w,h){oval(x+3,y+1,w,h,'#36484c30');oval(x,y,w*.72,Math.max(2,h-1),'#4e4a4939')}
 function puff(x,y,w,h,p){
  oval(x,y,w+1,h+1,p[0]);oval(x,y,w,h,p[1]);oval(x-1,y-2,w-1,h-2,p[2]);
  oval(x-1,y-3,w-2,h-2,p[3]);oval(x-2,y-4,w-3,h-3,p[4]);
  for(let i=0;i<w*1.5;i++){
   let u=x+roll(w*2-3)-w+1,v=y+roll(2*h-3)-h+1;
   if(((u-x)/w)**2+((v-y)/h)**2>.87)continue;
   let tone=v>y+1?1:v>y-3?2:3;
   let shade=p[tone+roll(3)];
   r(u,v,2+roll(3),2,shade);r(u+1,v-1,1,4,shade)
  }
  r(x-R(w/2),y-h+2,5,2,p[5]);r(x-R(w/2)+2,y-h+1,4,2,p[5])
 }
 function tree(x,y,p=cherry){
  shadow(x,y,20,6);
  line(x-1,y-25,x+2,y-5,ink,6);line(x+3,y-10,x-6,y-3,ink,4);
  line(x+2,y-12,x+8,y-3,ink,4);line(x,y-25,x+3,y-5,'#934937',3);
  line(x+4,y-8,x-5,y-2,'#c47543',1);line(x+2,y-12,x-14,y-25,ink,3);
  line(x+3,y-20,x+15,y-26,ink,4);
  puff(x-11,y-27,11,9,p);puff(x+12,y-23,10,10,p);puff(x,y-24,13,10,p);
  puff(x+8,y-33,12,9,p);puff(x-6,y-36,11,10,p);puff(x+2,y-40,9,8,p);
  if(p===cherry)for(let i=0;i<15;i++)r(x+roll(41)-20,y+roll(12)-7,2,1,p[4+roll(2)])
 }
 function pine(x,y){
  shadow(x,y,13,4);box(x-2,y-15,6,16,'#a45a42');
  for(let k=0;k<3;k++){
   const h=y-k*9,w=14-k*3;
   for(let j=0;j<14;j++){
    const dx=2+Math.floor(j*(w-1)/14);
    r(x-dx-1,h-23+j,2*dx+3,4,dark[0]);
    r(x-dx,h-23+j,2*dx+1,3,dark[1]);r(x-dx,h-23+j,dx+4,2,dark[2]);
    r(x-dx,h-23+j,Math.max(2,dx-1),2,dark[3]);r(x-dx,h-23+j,3,1,dark[4])
   }
   for(let j=0;j<8;j++){let a=x+roll(w+2)-w+1,b=h-roll(5)-13;r(a,b,2,3,dark[a<x?4:3])}
  }
 }
 function flowers(x,y,count=5){
  let tone=pick([rose,'#fff6bc','#f0795e','#b9a6fa']);
  for(let k=0;k<count;k++){
   let a=x+roll(20)-10,b=y+roll(7)-3;
   r(a,b+1,1,3,leaf);r(a-2,b+2,5,1,leaf);r(a-1,b-1,3,2,tone);r(a,b-2,1,4,tone);r(a,b-1,1,1,white)
  }
 }
 function shrub(x,y,p=green){
  shadow(x,y,11,3);puff(x-2,y-6,8,6,p);puff(x+5,y-4,6,4,p)
 }
 function rock(x,y,u=6){
  oval(x,y,u,3,'#525451');oval(x,y-2,u-1,3,'#838376');oval(x-1,y-4,u-3,1,'#d9c494')
 }
 function ripples(x,y,w){
  r(x-w*.65,y,w,1,'#a3efe1');r(x+w*.1,y-2,w*.6,1,'#baf6e6')
 }
 function pond(x,y){
  for(let [a,b,clr] of [[3,5,'#638347'],[0,4,'#b8b66b'],[0,3,'#6c704c'],[0,0,'#286977'],[0,-2,'#46929a'],[1,-3,'#54bbb0']]){
   oval(x+a,y+b,34,19,clr);oval(x-26+a,y+3+b,16,12,clr);oval(x+20+a,y-7+b,18,13,clr)
  }
  for(let i=0;i<22;i++)ripples(x+roll(56)-27,y+roll(20)-12,3+roll(6));
  for(let [u,v] of [[-20,8],[-13,5],[22,-7],[17,-2],[23,-1]]){
   oval(x+u,y+v,4,2,'#27665b');oval(x+u-1,y+v-1,3,2,'#91bf54')
  }
  for(let i=0;i<2;i++){
   r(x-9+i*16,y+i*4-7,7,3,white);r(x-8+i*16,y+i*4-7,3,3,'#ed6140');r(x-12+i*16,y+i*4-8,3,2,'#f57c44')
  }
  for(let [u,v] of [[-41,11],[-35,13],[-29,11],[29,13],[35,10],[39,6],[29,-19],[23,-20],[-15,-18]])rock(x+u,y+v,5+roll(3))
 }
 function fence(x,y,w){
  for(let j of [-9,-4]){box(x,y+j,w,4,'#a6613c','#6a4034');r(x+1,y+j+1,w-2,1,'#ffc776')}
  for(let i=x;i<=x+w;i+=13){box(i-2,y-13,5,15,'#ae6438','#593536');r(i-1,y-11,1,11,'#efa863');r(i-1,y-13,3,2,'#ffe39c')}
 }
 function lamp(x,y){
  shadow(x,y,8,2);
  box(x-5,y-5,11,6,'#82675c');box(x-2,y-16,5,13,'#b8a083');box(x-5,y-24,11,10,'#ad733f');
  r(x-3,y-22,7,6,'#ffcf59');r(x-2,y-22,3,6,white);r(x,y-22,1,6,'#815147');
  for(let j=0;j<6;j++){r(x-j-2,y-29+j,5+2*j,3,ink);r(x-j-2,y-29+j,4+2*j,1,'#8f877b');r(x-j-2,y-29+j,4,1,'#d1bea0')}
  box(x-1,y-32,4,4,'#eac784')
 }
 function stool(x,y){
  shadow(x,y,14,3);
  for(let i of [-10,8])box(x+i,y-10,4,11,'#954038');
  for(let j of [-14,-10,-6]){box(x-14,y+j,28,5,'#c6713c');r(x-13,y+j+1,26,1,'#ffc271')}
 }
 function brick(x,y,w,h){
  r(x,y,w,h,'#9e7866');
  for(let j=0;j<h;j+=7)for(let i=-(j%2)*7;i<w;i+=15){
   let a=Math.max(i,0),b=Math.min(w,i+14);
   r(x+a,y+j,b-a,6,pick(['#e2bf93','#dcb690','#dcaf88']));r(x+a,y+j,b-a,1,'#ffdfab')
  }
 }
 function canal(x,y,w,h,vertical=true){
  const band=(i,col)=>vertical?r(x+i,y,w-i*2,h,col):r(x,y+i,w,h-i*2,col);
  for(let [i,t] of [[0,'#695350'],[1,'#ffe3a3'],[3,'#c7956b'],[5,'#695350'],[7,'#205970'],[10,'#287686'],[14,'#3b95a2'],[19,'#52aca9']])band(i,t);
  for(let j=0;j<Math.round(w*h/190);j++)ripples(x+roll(w-30)+15,y+roll(h-26)+13,roll(8)+4)
 }
 function bridge(x,y,w=79){
  r(x,y+1,w,28,'#243c536b');
  for(let j=0;j<w;j++){
   const d=R(8*Math.sin(j*Math.PI/w));
   r(x+j,y-d,1,26,ink);r(x+j,y-d+1,1,21,j%5?'#e2874c':'#9e4d35');r(x+j,y-d+5,1,12,j%5?'#ffc676':'#cd6946');
   for(let k of [0,22]){r(x+j,y-d-4+k,1,4,'#7a2d3d');r(x+j,y-d-4+k,1,2,'#f35a3f');if(j%13===0){box(x+j-2,y-d-8+k,5,12,red);r(x+j-1,y-d-7+k,3,3,sand)}}
  }
 }
 function gate(x,y){
  shadow(x,y,31,5);
  for(let dx of [-21,15]){
   box(x+dx,y-45,7,46,red);r(x+dx+1,y-43,2,40,'#ff9162');box(x+dx-1,y-7,9,9,'#554151')
  }
  box(x-29,y-38,59,5,'#f45336');box(x-3,y-46,7,12,red);
  for(let j=-34;j<=34;j++){
   const d=Math.floor((j/17)**2);
   r(x+j,y-d-51,1,9,ink);r(x+j,y-d-50,1,2,'#6f5160');r(x+j,y-d-47,1,4,'#ef5738')
  }
 }
 function storefront(x,y,w,i){
  const t=['#cc3b46','#286f68','#455487','#bd4647','#704870'][i];
  box(x,y-69,w,69,'#8e503c');r(x+3,y-66,w-6,59,'#ecaa65');
  for(let a=5;a<w-4;a+=7)r(x+a,y-60,1,50,'#c27b49');
  for(let a=9;a<w-12;a+=17){
   box(x+a,y-37,15,32,'#775361');r(x+a+2,y-34,11,16,'#ffdf8d');
   for(let u=0;u<3;u++)r(x+a+4+u*3,y-34,1,16,'#ab6846');
   r(x+a+1,y-26,13,1,'#854739')
  }
  const cx=x+R(w/2);
  box(cx-14,y-37,29,37,'#543044');
  for(let u=-12;u<13;u+=9){r(cx+u,y-32,8,16,t);r(cx+u,y-32,8,2,'#ecb373');r(cx+u+3,y-27,2,5,sand)}
  r(x-4,y-61,w+8,24,ink);r(x-2,y-62,w+4,19,'#484055');
  for(let a=0;a<w+3;a+=6){
   r(x+a-2,y-62,2,21,'#79617a');r(x+a,y-61,1,19,'#362942');
   r(x+a-2,y-50,5,1,'#393147');r(x+a-2,y-42,5,2,'#786277')
  }
  r(x-4,y-65,w+8,4,ink);r(x-3,y-64,w+6,1,'#96797c');
  for(let a=0;a<w;a+=6)box(x+a,y-39,6,7,a%12?t:sand,'#7d4740');
  for(let dx of [7,w-8]){
   oval(x+dx,y-26,5,7,ink);oval(x+dx,y-26,4,6,'#ed4842');r(x+dx-2,y-30,2,8,'#ffac62');
   r(x+dx-4,y-27,9,1,'#b33937');r(x+dx-1,y-21,3,3,ink)
  }
  box(cx-17,y-58,35,16,t);box(cx-16,y-57,33,14,t,'#f3be7b');
  for(let j=-9;j<=9;j+=9){oval(cx+j,y-50,3,3,white);r(cx+j-1,y-51,3,3,t)}
 }
 // Above the north gate the pavement is lined with tiny stores.
 r(-320,-128,1152,768,'#b5c966');
 for(let i=0;i<1850;i++){
  const a=-320+roll(1152),b=roll(640);
  oval(a,b,roll(18)+4,roll(5)+2,pick(['#bfd16d','#acc35f','#b9ca62','#afc765']))
 }
 for(let i=0;i<5600;i++){
  const a=roll(1152)-320,b=roll(640),t=pick(['#89ae57','#cad774','#e3dc84','#a0bc5e']);
  r(a,b,2+roll(3),1,t);if(i%3===0){r(a+2,b-2,1,2,t);r(a,b-1,1,1,t)}
 }
 brick(-320,-128,1152,128);r(-320,-3,1152,3,'#85574b');
 r(-320,-48,1152,4,'#a88268');r(-320,-47,1152,1,'#ffdaad');
 for(let j=0;j<10;j++){
  const x=j*118-308;
  storefront(x,-57,90+roll(13),j%5);
  if(j%2)tree(x-9,-51);else shrub(x-8,-55)
 }
 if(typeof person==='function'){
  for(let i=0;i<20;i++){
   let x=i*59-302+roll(25),y=-7-roll(22);
   shadow(x,y,8,3);c.save();c.translate(x,y);c.scale(.72,.72);person(c,0,0,(i*7)%24,i%3?'right':'left','walk',i*.13);c.restore()
  }
 }
 canal(-320,536,1152,72,false);
 canal(-170,0,69,536);canal(632,0,74,536);
 for(let j of [0,1]){
  const bank=j?512:-320;
  for(let i=0;i<9;i++){
   const y=i*60+41;
   for(let x of (j?[534,603,727,777,820]:[-300,-257,-207,-76,-24])){
    if((x>-194&&x<-12||x>518&&x<733)&&(i===2||i===6))continue;
    const a=x+roll(12)-6;
    if(i%3===1||roll(3))tree(a,y,pick([cherry,green,green,cherry,ochre]));else pine(a,y);
    shrub(a-14,y+3);flowers(a+18,y+1)
   }
  }
  for(let i of [130,370]){
   const x=j?626:-176;
   for(let u=0;u<9;u++)rock(j?525+u*11:-95+u*10,i+13+roll(6),6);
   bridge(x,i,85);lamp(x-7,i+21);lamp(x+94,i+21)
  }
 }
 for(let j=0;j<2;j++){
  const left=j?568:-64;
  for(let i=0;i<35;i++){
   let u=R(6*Math.sin(.42*i));
   oval(u+left,i*15+7,9,7,'#9e935e');oval(u+left,i*15+6,9,7,'#d8b982');oval(u+left,i*15+4,7,4,'#f3d698')
  }
  for(let y of [71,252,450])gate(left,y)
 }
 for(let i=-306;i<837;i+=57){
  shrub(i+8,530);flowers(i+26,527);tree(i+roll(12),656,pick([green,cherry]));stool(i+23,637)
 }
 for(let x of [-47,57,245,384,523,747])lamp(x,533);
 // Each lot has a small scene at its edge instead of an object in the
 // label area. No path or point of interest connects separate parcels.
 c.beginPath();c.rect(0,0,512,512);c.clip();
 for(let i=0;i<16;i++){
  c.save();c.translate((i%4)*128,(i>>2)*128);c.beginPath();c.rect(0,0,128,128);c.clip();
  const flip=[1,4,7,10,13].includes(i);
  if(flip){c.translate(128,0);c.scale(-1,1)}
  const water=[2,4,11,13].includes(i),violet=[0,7,8,10,15].includes(i);
  if(water){pond(75,92);shrub(47,74);flowers(100,118);shrub(99,120)}
  else {
   for(let t=0;t<8;t++){
    let x=22+t*9,y=93+R(13*Math.sin(.58*t+1));
    oval(x,y+1,5,3,'#9ca259');oval(x,y,5,2,'#ead092');r(x-3,y-1,5,1,'#fff0b4')
   }
   if(i%2)stool(86,112);else fence(54,115,52)
  }
  if(violet){
   tree(94,53);shrub(111,56);shrub(79,54);flowers(75,49)
  }else{
   pine(92,43);pine(110,52);shrub(103,56);flowers(86,52)
  }
  if(i%3===0){tree(24,106,i===6?green:cherry);shrub(31,112);flowers(38,114)}
  else if(i%3===1){lamp(19,90);shrub(26,97);flowers(40,110);flowers(28,111)}
  else{pine(17,89);shrub(26,93);shrub(20,101);flowers(26,113)}
  if(!water&&i%3!==1)lamp(113,99);
  if(i%2)fence(10,30,39);else shrub(29,31);
  flowers(43,36);flowers(63,25);
  for(let k=0;k<11;k++)r(7+roll(113),12+roll(102),2,2,pick([sand,'#ffbfc1']))
  c.restore()
 }
 c.restore()
}
