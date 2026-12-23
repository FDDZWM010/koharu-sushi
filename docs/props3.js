/* Koharu · freestanding furniture. Width, depth and height below use
   hundredths of a tile. Nothing is oriented towards the camera. */
;(()=>{
 'use strict';
 const tau=2*Math.PI, pi=Math.PI, sin=Math.sin, cos=Math.cos;
 const ink='#31202d',black='#22243c',wood='#91452e',cedar='#cd793f',lacquer='#6e2926',sand='#f5bd74',
   ivory='#fff2ce',milk='#fffcf0',clay='#ee7146',red='#cf3637',ruby='#9c2431',moss='#518754',fern='#82b746',
   leaf='#bdd650',teal='#1b8274',aqua='#44c8c0',navy='#355176',blue='#669bb2',mist='#b3e3df',
   amber='#ffa52e',gold='#ffdb59',rose='#eb7593',peach='#ffb6b5',plum='#8a406c',paper='#fff9dc',
   iron='#63526a',stone='#899198',slate='#575b6b',alum='#b6bdbe',mint='#91e3b9';
 const pairs=[-1,1];
 const palette=[red,teal,amber,blue,rose,fern,clay,navy,plum];
 function modelProp(B,p,t=0){
   if(p.build20!=null)return B.at(0,0,0,0,()=>Site20.model(B,p.build20,p.slot),.01);
   const type=p.type;
   if(type==='till'&&p.slot==null&&typeof modelCounterStaff==='function')modelCounterStaff(B,{id:0,face:15},0,t);
   // Cache locally, including the shadows at the bottom of each model.
   B.at(0,0,0,0,()=>{
     const grade=type==='stool'?p.grade||0:0;
     B.cache('sushi:fixture:'+replayLayout19()+':'+type+(grade?':'+grade:''),()=>fixed(B,type,grade));
     if(type==='lab18')research(B,t);
     else if(type==='soda')vend(B,p,t);
     else if(movers.has(type))motion(B,type,t);
   },.01)
 }
 const movers=new Set(['cat','tank','lamp','arcade','game','catcafe','tea']);
 function fixed(B,type,grade){
  const box=(...a)=>B.box(...a),round=(x,y,z,w,h,c,n=10)=>B.cyl(x,y,z,w,h,w,c,n),
    orb=(x,y,z,w,h,d,c)=>B.ball(x,y,z,w,h,d,c,8,5),
    beam=(...a)=>B.beam(...a),rod=(...a)=>B.rod(...a),
    shift=(...a)=>B.at(...a),shade=(...a)=>B.shade(...a),
    pitch=(x,y,z,a,f)=>B.pose(x,y,z,0,a,0,f),
    roll=(x,y,z,a,f)=>B.pose(x,y,z,0,0,a,f);
  const top=(x,y,z,w,h,c,n=10)=>pitch(x,y,z,pi/2,()=>round(0,0,0,w,h,c,n));
  function cabinet(height,width=81,depth=51,base=wood){
   const half=width/2,d=depth*.5;
   shade(0,0,1,half+5,d+8,.32);
   box(0,4,0,width-10,8,depth-5,ink);
   box(0,height*.5,0,width-4,height-6,depth-2,base,1.8);
   box(0,7,0,width-3,3,depth-1,lacquer);
   for(const s of pairs){
    const x=s*(half/2-1);
    box(x,(height+4)/2,d,half-5,height-15,2,cedar);
    box(x,(height+4)/2,d+1.45,half-9,height-19,1.1,wood);
    box(x-s*7,height-12,d+3,9,2.4,3,gold);
    box(s*(half-2),height*.52,-d+3,2.5,height-8,4,sand)
   }
   box(0,height-4,0,width,4,depth+1,lacquer);
   box(0,height-1.4,0,width+1,3,depth+2,sand,.7)
  }
  function yaki(x,y,z,r,h,c){
   round(x,y+.1*h,z,r*.75,.2*h,c);
   round(x,y+.49*h,z,r,.75*h,c);
   round(x,y+.76*h,z,r+.1,.13*h,ivory);
   round(x,y+.91*h,z,r,.16*h,c);
   round(x,y+h,z,r*.8,.04*h,moss)
  }
  function bottle(x,y,z,r,h,c,cap=amber){
   round(x,y+.29*h,z,r,.58*h,c,8);
   round(x,y+.62*h,z,r*.78,.12*h,c,8);
   round(x,y+.8*h,z,r*.41,.28*h,c,8);
   round(x,y+.95*h,z,r*.52,.1*h,cap,8);
   round(x,y+.33*h,z,r+.18,.24*h,ivory,8);
   box(x,y+.33*h,z+r*.94,r*.78,h*.14,.85,red)
  }
  function plates(x,y,z,r,n,c){
   round(x,y+1,z,r*.57,2,c);
   for(let j=0;j<n;j++){
    round(x,y+2+j*3,z,r*.92,1.8,c);
    round(x,y+3+j*3,z,r,1.5,j%2?ivory:milk)
   }
   round(x,y+3.85+(n-1)*3,z,r*.72,.45,mist)
  }
  function leaves(x,y,z,h,w,angle,shade1,shade2){
   // A folded, two-sided blade with a raised vein.
   shift(x,y,z,angle,()=>{
    const a=[0,0,0],b=[-w,h*.5,w*.7],c=[0,h,w*2.2],d=[w,h*.44,w*.7],e=[0,h*.42,w*1.12];
    B.tri(a,b,e,shade1);B.tri(b,c,e,shade1);B.tri(c,d,e,shade2);B.tri(d,a,e,shade2)
   })
  }
  function planter(){
   shade(0,0,0,33,30,.3);
   round(0,3,0,22,6,navy);
   round(0,10,0,24,9,teal);
   round(0,18,0,26,9,teal);
   round(0,19,0,26.5,2,mist);
   round(0,24,0,28,5,aqua);
   round(0,26.7,0,24,.8,'#5a3829');
   for(let j=0;j<7;j++)orb(19*cos(j*.89),27,18*sin(j*.89),3,1.8,3,j%3?moss:alum)
  }
  function bamboo(){
   planter();
   for(const [i,q] of [[0,[-9,-4,105,-6]],[1,[10,-5,88,5]],[2,[3,9,69,-3]]]){
    const [x,z,h,slant]=q;
    rod(x,26,z,x+slant,h,z,4.1,i===1?fern:moss,8);
    rod(x-1,26,z+3.2,x+slant-1,h,z+3.2,1.25,leaf,5);
    for(let j=0;j<4;j++){
     const b=(j+1)/4,y=26+(h-26)*b,u=x+slant*b;
     round(u,y,z,4.8,2.4,fern,8);
     round(u,y+.95,z,4.9,.8,leaf,8);
     if(j===0)continue;
     const a=j*2.1+i*3,v=u+sin(a)*13,w=z+cos(a)*13;
     rod(u,y,z,v,y+10,w,1.2,moss,5);
     for(let k=0;k<5;k++)leaves(v,y+10,w,k%2?15:5+k,4.5,a+k*1.26,k%2?fern:moss,k%2?leaf:fern)
    }
   }
   for(let i=0;i<9;i++)leaves(15*cos(i*2),27,15*sin(i*2),14,5,i*3.8,fern,leaf)
  }
  function sakura(){
   planter();
   beam(0,26,0,-5,57,-2,10,11,lacquer);
   beam(-5,55,-2,4,93,1,7,7,wood);
   for(let i=0;i<10;i++){
    const a=i*2.41,x=(i>7?10:23)*sin(a),z=(i>7?9:21)*cos(a),y=70+4.3*i;
    rod(-4+i,48+4*i,0,x*.76,y-7,z*.7,3.2,wood,6);
    rod(x*.76,y-7,z*.7,x,y,z,2.2,wood,5);
    for(let j=0;j<6;j++){
     const b=j*2.14+i*.2;
     const u=x+10*sin(b),v=y+5*sin(j*4),w=z+11*cos(b);
     box(u,v,w,18,15,16,j===1||j===4?rose:j%2?'#ff9eb8':peach);
     if(j%2===0)box(u+1,v+7.8,w,13,5,11,'#ffc9c1');
     box(u+3,v+2,w+8,5,3,3,'#ffe4d2');
     if(j===i%6||j===(i+2)%6){
      shift(u,v+9,w,b,()=>{
       for(let k=0;k<5;k++)box(4*cos(k*1.256),1.3,4*sin(k*1.256),4.7,4.2,4.7,k%3?peach:rose);
       box(0,2.6,0,4,4,4,gold)
      })
     }
    }
   }
   for(let i=0;i<8;i++)box(33*cos(i),.7,25*sin(i*3.29),3.3,1,2.1,peach)
  }
  function stoneLamp(){
   shade(0,0,0,34,33,.36);
   for(const [y,r,h,c] of [[3,29,6,slate],[8,25,4,stone],[12,18,4,alum],[17,14,6,slate],[35,11,32,stone],[51,15,5,slate],[55,24,4,stone],[58,23,2,alum]])round(0,y,0,r,h,c,8);
   for(const x of pairs)for(const z of pairs)box(x*13,72,z*13,4,28,4,slate);
   for(let j=0;j<4;j++)shift(0,0,0,j*pi/2,()=>{
    for(const x of [-6,0,6])box(x,72,13,1.6,26,1.7,wood);
    box(0,71,13,25,1.8,1.8,wood);
    box(0,85,13,29,4,5,slate)
   });
   for(const [k,c] of [slate,stone,stone,alum,stone].entries())round(0,87+3.5*k,0,33-5.4*k,4,c,8);
   orb(0,107,0,7,7,7,slate);round(0,114,0,3,4,stone,8);
   for(let i=0;i<3;i++)box(-17+i*4,92+i*3,12-i*2,7,3,8,i===2?fern:moss)
  }
  function shelf(books){
   shade(0,0,0,48,27,.35);
   box(0,57,-18,78,107,5,'#602d2b');
   for(const s of pairs){
    box(38*s,56,0,6,110,42,wood);
    box(38*s,56,22,4,110,2,cedar)
   }
   for(let j=0;j<4;j++){
    const base=6+34*j;
    box(0,base,0,85,4,46,wood);
    box(0,base+1,23,85,2,2,sand);
    box(0,base-2,22,83,1.2,2,lacquer);
    if(j>=3)break;
    if(books){
     for(let i=0;i<10;i++){
      const h=19+((i*13+j*7)%10),x=-31+6.8*i,y=base+2,z=2+cos(i*5);
      box(x,y+h*.5,z,6.1,h,24,palette[(i+j*4)%palette.length]);
      box(x,y+h-.12,z-.4,4,.5,21,paper);
      box(x,y+5,z+12.4,6,1.35,.85,sand);
      box(x,y+h-6,z+12.4,3,6,.85,paper)
     }
    }else if(j===2){
     for(let i=0;i<4;i++)bottle(-25.5+i*17,base+2,1,6.6,23+(i*5)%7,[teal,ruby,navy,fern][i])
    }else{
     plates(j?14:-15,base+2,0,15,j?6:4,j?blue:fern);
     yaki(j?-15:15,base+2,2,9,14,j?clay:teal);
     yaki(j?-15:15,base+16,2,8,10,navy)
    }
   }
   box(0,111.5,0,88,3,47,cedar,1);
   if(books)for(let j=0;j<3;j++)box(-11+j*2,115+j*4.6,0,35,4.3,23,palette[j*2+1])
  }
  function checkout(){
   // One square: raised cedar floor, slatted screen, short return and
   // a clear space behind the counter for the attendant. Customers stand at +Z.
   shade(0,0,0,54,54,.35);
   box(0,4,0,97,8,97,lacquer,1);
   for(let j=0;j<7;j++)box(0,9,-42+j*14,96,3,13.6,j%2?cedar:'#de8a46');
   function rail(x,z,w,h,angle){
    shift(x,0,z,angle,()=>{
     for(let j=-w/2+4;j<w/2;j+=8){
      box(j,10+h/2,0,6,h,3,wood);
      box(j-1,10+h/2,1.6,2,h,1,sand)
     }
     for(let a of pairs)box(a*(w/2-2),10+h/2,0,5,h+6,5,wood,1);
     for(let y of [14,h+9]){
      box(0,y,0,w,4,5,lacquer);
      box(0,y+2,0,w,1.5,6,sand)
     }
    })
   }
   // Tall koshi screen at the rear. All four faces have relief so a turn of
   // the camera reveals real gaps above the wainscot. Keep the back of the
   // coiffure clear of the screen, and the entire screen within the tile.
   const walnut='#522c21',oak='#b4753f',honey='#eeb06a';
   shift(0,0,-46,0,()=>{
    box(0,32,0,92,44,3,walnut);
    for(let i=-5;i<=5;i++){
     const x=i*8;
     for(const a of pairs){
      box(x,32,a*1.85,7.3,31,1.3,i%2?oak:'#c98947');
      box(x-2.9,32,a*2.65,1,30,1,honey)
     }
     box(x,71,0,5.4,40,4,walnut);
     for(const a of pairs)box(x-.55,71,2.1*a,3.3,40,1.1,honey)
    }
    for(const y of [14,51,90]){
     box(0,y,0,98,6,6,walnut);
     box(0,y+1,0,98,2.7,6.6,oak);
     box(0,y+3.2,0,98,1.6,7,honey)
    }
    for(const a of pairs){
     box(a*46,51,0,6,85,7,walnut);
     for(const b of pairs)box(a*46,51,b*3.5,3.8,84,1,honey);
     box(a*46,94,0,7,3,8,walnut)
    }
   });
   rail(-46,-13,64,38,pi/2);
   rail(46,-17,56,32,-pi/2);
   box(-37,24,0,20,30,37,wood,1);
   box(-37,40,0,22,5,39,sand,1);
   box(0,23,31,92,30,30,wood,2);
   box(0,11,31,93,5,31,lacquer);
   for(let j=-5;j<=5;j++){
    box(j*8,25,46,7.5,23,2,cedar);
    box(j*8-2,25,47,1.4,22,1,sand)
   }
   box(0,38,31,96,5,34,lacquer,1);
   box(0,42,31,96,4,34,'#ffce86',1);
   box(0,43,48,94,1,1,ivory);
   // Cream point-of-sale unit. Keypad faces the employee, display the guest.
   box(-29,45,29,34,2,29,ink,1);
   box(-29,48,29,34,5,29,'#dad6bd',1);
   box(-29,49,43,32,3,2,milk);
   box(-29,49,44.2,14,1.3,.8,iron);
   // Keep the display in the same plane as the dynamic 7-segment digits.
   box(-29,57,39,33,15,10,ivory,1);
   box(-29,60,39,32,11,10.3,milk,1);
   box(-29,58,44.25,28,9,.65,ink);
   box(-29,58,44.5,25,7.7,.2,'#0b292e');
   box(-29,64,39,34,3,11,'#fffce9',1);
   box(-39,60,31,10,17,7,'#d7d8c6',1);
   box(-39,68,31,11,3,8,milk,1);
   box(-39,69.5,31,8,.8,1.3,iron);
   pitch(-39,73,31,.18,()=>box(0,0,0,7.1,7,.9,paper));
   pitch(-31,52,23,-.26,()=>{
    box(0,0,0,22,3,13,milk,1);
    for(let j=0;j<3;j++)for(let i=0;i<5;i++)
     box((i-2)*4.1,2,j*3.6-3.6,3,1.5,2.6,i===4?red:i===3?teal:slate)
   });
   box(-23,55,33,18,9,8,alum,1);
   box(-23,59,33,16,2,8,milk,1);
   box(-23,60,33,13,1,2,ink);
   // Lacquer coin tray, brass trim and a folded blue counter card.
   box(9,45,38,24,2,15,'#721e31',1);
   box(9,46.2,38,22,1,13,red);
   for(const a of pairs){
    box(9+11.5*a,46.5,38,1,2,15,ruby);
    box(9,46.5,38+7*a,22,2,1,ruby)
   }
   if(replayLayout19()){
    // Cord-bound ledger at the right end of the counter.
    shift(34,44.5,32,-.12,()=>{
     box(0,0,0,19,1,14,ruby);
     box(0,1.4,0,18,2,13,ivory);
     box(0,2.7,0,19,1.4,14,'#bc3f23');
     box(-8,1.5,0,3,4,14,wood);
     for(const a of pairs)box(-8,2,a*4,3.5,4,1,gold);
     box(4,3.6,-2,3.5,.5,7,sand)
    })
   }else pitch(36,50,38,-.32,()=>{
    box(0,0,0,15,12,2,navy,1);
    box(0,0,1,13,10,1,milk);
    box(0,3,2,13,3,1,teal);
    for(let j=0;j<2;j++)box(j,1-3*j,2,9-j*2,1.4,1,blue)
   });
   // A low pot of leaves on the short return beside the till.
   shift(-37,43,-7,0,()=>{
    round(0,5,0,7,10,ruby,8);round(0,10,0,8,3,milk,8);
    round(0,12,0,6,1,wood,8);
    for(let i=0;i<6;i++){
     const a=i*tau/6;
     beam(0,12,0,6*cos(a),20+3*(i%2),6*sin(a),2,2,moss);
     orb(6*cos(a),21+i%3*3,6*sin(a),5,6,5,[moss,fern,leaf][i%3])
    }
    orb(0,28,0,6,7,6,fern)
   })
  }
  function tea(){
   cabinet(41,72,55);
   box(0,73,-13,55,63,19,teal,2);
   box(0,88,4,54,25,35,moss,2);
   box(0,89,22,48,17,2,ivory);
   for(const s of pairs){
    box(s*24,60,8,6,40,30,teal,1);
    box(s*24,62,23,4,24,1.5,mint);
    roll(s*4,89,24,s*.68,()=>box(0,0,0,5,13,2,fern,1))
   }
   box(0,56,-3,44,32,3,black);
   box(0,45,11,45,5,27,slate);
   for(let i=-4;i<5;i++)box(i*5,47.8,11,2,.8,23,alum);
   box(0,73,11,12,9,11,alum,1);
   round(0,68,11,3,5,iron);
   box(0,104,0,58,8,47,fern,2);
   box(0,106,24,54,2,1,leaf);
   top(17,89,24,4.5,3,amber);
   yaki(0,48.2,11,8,11,milk)
  }
  function aquarium(){
   cabinet(43,90,48,navy);
   box(0,69,-21,82,50,3,teal);
   box(0,73,-19,79,38,1.5,'#45bfc5');
   box(0,87,-18,79,6,1,mist);
   box(0,45,0,89,5,48,navy);box(0,47,0,84,2,42,sand);
   for(let j=0;j<3;j++)for(let i=0;i<9;i++){
    const x=-35+i*8.5+sin(i+j)*2,z=-10+11*j;
    box(x,49,z,6+(i%3),2+(j+i)%3,5,[mist,slate,blue,alum,moss][(j+i)%5],.6)
   }
   for(const s of pairs)for(const v of pairs)box(42*s,69,21*v,3,48,3,blue);
   for(let i=0;i<12;i++)leaves((i%2?1:-1)*(23+i%6*2),49,i%3*6-10,11+i%5*5,2.7,i,fern,moss);
   box(0,94,0,90,6,50,navy,1.5);
   box(0,97,0,76,2,41,teal);
   for(const v of pairs){
    box(0,90,v*21,83,1.35,1,mist);
    box(0,95,v*25,79,1,1,aqua)
   }
   box(0,98,-4,34,4,8,slate,1.2);
   for(let i=-3;i<=3;i++)box(4*i,100,-4,2,1,5,ink)
  }
  function drum(){
   shade(0,0,0,42,39,.29);
   for(const s of pairs){
    for(const q of pairs)beam(s*31,3,q*23,-s*20,40,q*23,7,6,wood);
    box(s*27,3,0,13,6,56,lacquer);
    box(0,22,s*23,55,5,5,sand);
    box(0,22,s*26,4,4,2,gold)
   }
   pitch(0,51,0,.72,()=>{
    round(0,0,0,32,43,red,16);
    round(0,0,0,33,21,clay,16);
    for(const s of pairs){
     round(0,s*21,0,34,5,ink,16);
     round(0,s*23.5,0,30,2,ivory,16);
     round(0,s*25,0,10,1.6,red,12);
     for(let i=0;i<12;i++){
      const a=tau*i/12;
      round(31*cos(a),24*s,31*sin(a),1.5,1.8,gold,5)
     }
    }
    for(const s of pairs)rod(s*23,26,11,-s*16,28,-17,1.7,cedar)
   })
  }
  function stool(){
   if(replayLayout19()&&!grade){
    shade(0,0,0,25,21,.34);
    for(const x of pairs)for(const z of pairs){
     box(x*16,10,z*13,4,20,4,wood);box(x*16+1,11,z*13+1,3,20,3,sand);
     box(0,7,z*13,33,3,2,cedar)
    }
    box(0,20,0,40,4,34,wood);box(0,23,0,39,3,33,sand);
    for(const x of pairs){box(x*16,32,-15,4,25,4,cedar);box(x*16,33,-14,2,25,3,sand)}
    box(0,39,-15,36,10,4,wood);box(0,39,-14,34,7,4,sand);return
   }
   if(grade)return upholstered(grade);
   shade(0,0,0,26,25,.36);
   round(0,2,0,17,4,ink,12);
   round(0,4,0,15,2,cedar);
   round(0,9,0,12,9,wood);
   round(0,10,0,13,2,sand);
   round(0,14,0,20,4,lacquer,12);
   round(0,16,0,22,2,sand,12);
   round(0,19,0,23,5,ruby,12);
   round(0,21,0,23.1,1,clay,12);
   round(0,22.5,0,22,3,red,12);
   for(let i=0;i<6;i++)round(22*cos(i*pi/3),18.9,22*sin(i*pi/3),1.4,1.6,sand,5)
  }
  // All three seats retain the same sitting height and face their own rail.
  // The upholstery, piping, braces, metalwork and backs are separate solids.
  function upholstered(rank){
   const high=rank===3,frame=high?lacquer:wood,trim=high?gold:sand,
    cloth=[red,teal,navy,plum][rank],edge=[clay,mint,mist,peach][rank];
   shade(0,0,0,32,29,.34);
   for(const s of pairs){
    for(const t of pairs){
     box(17*s,8,15*t,5,16,5,frame);
     box(17*s,2.5,15*t,5.5,2,5.5,trim)
    }
    box(17*s,7,0,3,3,31,cedar);
    box(0,9,15*s,33,3,3,frame)
   }
   if(rank===1){
    round(0,15,0,24,4,frame,12);
    round(0,17.6,0,24.6,2,trim,12);
    round(0,20,0,25,4,cloth,12);
    round(0,22.2,0,24,1.2,edge,12);
    round(0,23,0,23,2.1,cloth,12);
    for(let i=0;i<6;i++)round(14*cos(i*pi/3),24,14*sin(i*pi/3),1.3,1,edge,6);
    round(0,24,0,2,1,gold,6);
    return
   }
   box(0,15,0,49,5,44,frame,2);
   box(0,17.5,0,49,1.2,44,trim);
   box(0,20,0,47,5,40,cloth,2);
   box(0,21.8,0,47,1.1,40,edge);
   box(0,22.6,0,46,3,39,cloth,1);
   for(const s of pairs){
    for(const t of pairs)round(10*s,24,9*t,1.2,1,edge,6);
    box(s*21,26,-22,4,32,4,frame);
    box(s*21,39,-22,5,2.5,5,trim);
    if(high){
     box(s*24,24,12,3,16,4,frame);
     box(s*24,32,-4,5,4,38,frame,1);
     box(s*24,34,-4,4,1,35,trim);
    }
   }
   for(let k=-2;k<=2;k++)box(k*7,32,-22,2.5,23,2.5,cedar);
   box(0,42,-22,50,5,5,frame,1);
   box(0,44.5,-22,48,1.3,5,trim);
   if(!high){
    box(0,40,-20,37,8,4,cloth,1);
    for(const x of [-10,0,10])for(const r of [2,4]){
     for(let k=0;k<4;k++){
      const a=k*pi/4,b=a+pi/4;
      rod(x+r*cos(a),37+r*sin(a),-17.7,x+r*cos(b),37+r*sin(b),-17.7,.5,mist)
     }
    }
    box(0,42,-25,23,2,1,trim);
    return
   }
   box(0,42,-23,41,21,6,frame,2);
   box(0,42,-20,37,17,4,cloth,1);
   box(0,42,-26,36,16,2,plum,1);
   for(const s of pairs){
    box(0,42+7*s,-27,32,1,1,trim);
    box(15*s,42,-27,1,13,1,trim)
   }
   for(const z of [-27.5,-17.75]){
    for(let i=0;i<5;i++)top(4*cos(i*tau/5),42+4*sin(i*tau/5),z,2.3,1,edge,6);
    top(0,42,z,1.9,1,gold,8)
   }
   box(0,53,-23,38,2,5,gold);
   box(0,54.5,-23,32,2,5,lacquer)
  }
  function bench(){
   shade(0,0,0,49,28,.33);
   for(const s of pairs){
    for(const d of pairs)box(36*s,10,16*d,7,20,7,wood);
    box(36*s,7,0,6,4,37,cedar);
    box(37*s,33,-20,6,49,6,lacquer);
    box(39*s,27,13,5,24,5,wood);
    box(39*s,38,0,7,5,40,cedar,1);
    box(18*s,24,0,34,8,36,teal,2);
    box(18*s,27,0,33,3,35,aqua,1);
    box(18*s,29,0,3,1,3,mist)
   }
   box(0,18,0,86,5,46,wood,1);
   for(let i=0;i<3;i++)box(0,32+9*i,-19,74,7,4,cedar);
   box(0,57,-19,85,4,7,sand,1)
  }
  function kitty(goldCat){
   const fur=goldCat?ivory:sand;
   box(0,16,-1,29,29,24,fur,5);
   box(0,13,11,20,20,4,milk,1);
   box(0,31,0,31,5,27,red,1);
   box(0,46,1,40,29,32,fur,5);
   for(const s of pairs){
    box(12*s,6,11,12,11,15,milk,2);
    roll(13*s,60,1,s*.25,()=>{
     box(0,0,0,11,13,14,s<0?clay:ink,2);
     box(0,2,7,6,6,2,peach)
    });
    box(8*s,45,17,4,6,2,ink);
    box(8*s-1,47,18.3,1.4,1.4,.7,milk);
    box(14*s,41,16.8,6,3,2,rose);
    box(3*s,39,18.1,5,1.6,2,wood);
    for(let i=0;i<2;i++)box(18*s,40+4*i,16.4,7,1.4,1.5,wood)
   }
   box(0,42,18,4,3,2,red);
   box(0,57,16,7,6,2,clay);
   orb(0,28,15,5,5,5,amber);box(0,27,20,3,2,1,wood);
   if(goldCat){
    roll(9,17,18,-.35,()=>{
     box(0,0,0,14,24,6,amber,2);
     box(0,0,3,11,20,2,gold);
     for(let i=0;i<3;i++)box(0,6-6*i,4,7,2,1,wood)
    });
    box(16,20,10,9,14,12,milk,2)
   }else for(const s of pairs)box(15*s,21,11,8,14,9,milk,2);
   rod(0,8,-11,18,9,-19,4,clay);
   rod(18,9,-19,22,25,-18,4,clay);
   orb(22,26,-18,4,4,4,milk)
  }
  function cat(){
   shade(0,0,0,35,31,.32);
   box(0,4,0,58,8,49,lacquer,2);
   box(0,8,0,56,2,47,amber);
   box(0,11,0,56,6,47,red,2);
   shift(0,14,0,0,()=>kitty(true))
  }
  function lounge(){
   shade(0,0,0,52,42,.3);
   box(0,3,0,89,6,68,wood,2);
   box(0,6,0,86,3,66,peach,1);
   for(const x of [-27,25]){
    round(x,29,-11,7,48,cedar);
    for(let j=0;j<6;j++)round(x,13+6*j,-11,7.4,3,sand)
   }
   box(0,53,-9,87,7,42,wood,2);
   yaki(25,59,-12,7,10,teal);
   round(25,69.3,-12,5,1,wood);
   round(25,69.9,-12,3,1,paper);
   box(0,57,-9,84,4,41,rose,1);
   shift(-13,59,-9,.29,()=>kitty(false),.73);
   for(let j=0;j<3;j++)box(26,19+j*8,21-j*8,28,6,10,cedar);
   box(26,12,21,27,10,8,sand);
   round(-19,10,17,13,6,teal);
   round(-19,13,17,10,2,wood);
   for(let j=0;j<7;j++)box(-19+6*sin(j*2),14,17+6*cos(j*2),4,3,4,amber)
  }
  function play(){
   shade(0,0,0,52,46,.3);
   for(let i=0;i<4;i++)for(let j=0;j<4;j++)
    box(-34.5+i*23,2,-34.5+j*23,22.6,4,22.6,[mint,sand,mist,peach][(j*3+i)%4],.5);
   for(const x of pairs){
    for(const z of [-39,-18])box(x*18,27,z,6,50,6,teal);
    box(x*19,56,-28,5,22,28,amber,1);
    beam(x*19,62,-17,x*19,17,27,6,13,clay);
    box(x*19,14,33,6,12,16,red,1);
    orb(x*19,67,-38,5,5,5,red)
   }
   for(let i=0;i<5;i++)box(0,12+i*8,-39,36,4,6,i%2?fern:aqua);
   for(let i=0;i<5;i++)box(23+i*3.7,47-i*9,-29,7,6,20,[aqua,fern,amber,clay,red][i]);
   for(const z of [-37,-21])beam(21,46,z,38,7,z,4,4,teal);
   box(0,48,-28,37,6,26,aqua);
   beam(0,48,-16,0,8,27,34,5,gold);
   box(0,7,33,36,5,17,gold,1);
   for(const [x,z,c] of [[31,9,red],[-34,21,amber],[-27,4,teal]])orb(x,11,z,7,7,7,c)
  }
  function nails(){
   cabinet(42,85,54);
   box(0,45,0,86,5,56,rose,1);box(0,48,0,84,2,55,peach);
   box(0,66,-17,6,35,5,iron);
   top(0,80,-17,26,6,rose,16);
   top(0,80,-13,22,3,ivory,16);
   top(0,80,-11,20,2,mist,16);
   for(const s of pairs){
    roll(s*6,80,-9.5,-.55,()=>box(0,0,0,4,s<0?22:14,1,paper));
    box(s*28,52,6,23,5,36,plum,1);
    for(let i=0;i<3;i++)for(let j=0;j<2;j++){
     const x=s*28-5+j*10,z=i*11-5;
     box(x,59,z,8,9,8,palette[i+j*4],1);
     round(x,67,z,2.6,8,black,6)
    }
   }
   box(0,54,13,29,11,17,milk,3);
   box(0,54,13,6,11.3,17.3,rose,1)
  }
  function gameTable(){
   shade(0,0,0,49,45,.28);
   for(const x of pairs)for(const z of pairs)box(x*29,14,z*25,9,27,9,lacquer);
   box(0,27,0,72,8,63,wood,2);
   box(0,32,0,80,5,74,cedar,1)
  }
  function chess(){
   gameTable();box(0,37,0,61,6,61,sand,1);
   for(let i=0;i<10;i++){
    box(-27+6*i,40.2,0,.5,.5,54,wood);
    box(0,40.2,-27+6*i,54,.5,.5,wood)
   }
   for(const s of pairs)shift(0,40,0,s>0?0:pi,()=>{
    for(const [i,j] of [[0,3],[1,4],[-3,2],[-1,4],[2,2],[4,1],[3,3],[1,0],[-4,4],[-1,2]]){
     box(i*6,1,j*6,4.8,2,5.3,ivory,.45);
     box(i*6,2.1,j*6,1.6,.3,3,s>0?ink:red)
    }
    box(0,-31,43,28,10,13,teal,2);
    box(0,-34,43,30,7,14,navy,1)
   })
  }
  function origami(){
   gameTable();
   for(let i=0;i<4;i++)shift(-20,36+1.6*i,9,.24*i,()=>box(0,0,0,24,1.65,24,palette[i+1]));
   for(let i=0;i<3;i++)shift(13,35.5+1.4*i,-10,.3*i,()=>box(0,0,0,28,1.45,28,palette[i+4]));
   for(const [x,y,z,a,c,mid,scale] of [[13,39,-12,.43,red,clay,1.1],[-19,42,9,-.9,teal,aqua,.77],[19,35,19,2.33,plum,rose,.67]]){
    shift(x,y,z,a,()=>{
     const chest=[0,6,6],tail=[0,7,-7],peak=[0,12,0],low=[0,0,0];
     for(const s of pairs){
      const tip=[s*21,14,-5],rib=[s*5,6,1];
      B.tri(chest,tip,rib,c);B.tri(rib,tip,tail,mid);B.tri(rib,tail,peak,c);
      B.tri(rib,peak,chest,mid);B.tri(chest,rib,low,c);B.tri(rib,tail,low,mid);
      B.tri([s*3,4,-1],[0,21,-16],tail,c);B.tri([s*3,4,2],chest,[0,24,13],mid);
      B.tri([0,24,13],[0,19,20],[s*1.5,20,12],c)
     }
    },scale)
   }
  }
  function snack(){
   cabinet(42,83,54);
   for(const s of pairs)box(38*s,71,-17,5,61,5,wood);
   pitch(0,100,0,.21,()=>{
    for(let i=0;i<9;i++){
     const x=(i-4)*10,c=i%2?ivory:red;
     box(x,0,0,10,6,58,c);
     box(x,-6,27,9.7,13,5,c,1);
     top(x,-11,27,4.7,5,c,8)
    }
   });
   for(const s of pairs){
    box(19*s,45,0,36,5,49,ink,1);
    box(19*s,47,0,33,2,46,ruby);
    for(let i=-1;i<2;i++){
     const x=19*s+10*i;
     round(x,51,2,1,1,sand);
     rod(x,51,-17,x,51,26,.9,cedar,5);
     for(let j=0;j<3;j++)orb(x,52,10*j-12,5,5.2,5,[fern,milk,rose][(j+(s>0?1:0))%3])
    }
   }
   for(const s of pairs)for(let j=0;j<3;j++)box(s*(10+j*6),27,28,3,9,2,sand)
  }
  // The reading corner and buffet each sit entirely on one cedar tile.
  function platformSeat(x,z){
   shade(0,0,0,49,49,.3);
   box(0,1.9,0,96,3.8,96,wood,1);
   for(let i=0;i<8;i++)box(0,4,i*11.8-41.3,94,1.5,11.5,i%3===1?'#e49b56':'#eeab66');
   shift(x,4.75,z,0,()=>{
    shade(0,0,0,17,15,.4);
    for(const s of pairs){
     box(s*11.5,10,-9,3.5,20,3.5,wood);
     box(s*11.5,22,10,3.5,44,3.5,wood);
     box(s*11.5,7,0,2,3,18,cedar)
    }
    box(0,19,0,28,4,25,lacquer,1);
    box(0,22,0,28,2,25,sand);
    for(const y of [31,40])box(0,y,10,23,6,3,cedar);
    box(0,44,10,28,3,4,sand)
   })
  }
  function salad(){
   platformSeat(22,33);
   // White porcelain serving plates on a round pedestal.
   round(-24,7,25,15,4,navy,12);
   round(-24,19,25,5,23,alum);
   round(-24,31,25,20,4,wood,16);
   round(-24,33,25,20.5,2,sand,16);
   plates(-24,34,25,18.5,3,'#aebbd1');
   round(-24,44,25,17,.8,milk,16);
   round(-24,44.5,25,13,.7,'#e7edf5',16);
   // Two ascending rows of chilled ingredient pans, stainless dividers,
   // vents and a front utensil shelf.
   box(0,8,-19,84,7,43,slate);
   box(0,23,-19,90,28,47,milk,1);
   box(0,40,-32,90,21,22,ivory);
   for(const s of pairs){
    for(let i=0;i<4;i++)box(45*s,16+i*3,-19,1,1,25,alum);
    box(s*18,23,5,31,18,1.7,'#d8e2e9');
    box(s*18,29,6,12,2,2,slate)
   }
   for(let row=0;row<2;row++){
    const z=-9-23*row,h=37+13*row;
    box(0,h,z,92,4,23,alum,1);
    for(let i=0;i<3;i++){
     const x=29*(i-1),group=i+row*3;
     box(x,h+2,z,28,3,21,milk,1);
     box(x,h+3.3,z,25,2,18,slate);
     if(group===1||group===3||group===4){
      for(let j=0;j<7;j++){
       const a=j*2.2,u=x+7*sin(a),v=z+4*cos(a);
       orb(u,h+6,v,5,4+(j%3),4,j%2?fern:teal);
       leaves(u,h+6,v,7+j%4,3.6,a,j%3?fern:moss,j%3?leaf:mint)
      }
     }else for(let j=0;j<6;j++){
      const u=x+7*(j%3-1),v=z+(j<3?-3:3);
      if(group===0){
       orb(u,h+7,v,4,3.8,4,j%2?clay:red);
       box(u,h+10.8,v,4,1,2,fern)
      }else if(group===2){
       roll(u,h+7,v,j*.18,()=>box(0,0,0,6,6,6,j%2?sand:wood,1))
      }else round(u,h+7,v,3.7,6,j%2?amber:gold,7)
     }
    }
   }
   box(21,36,9,45,3,11,slate);
   box(21,38,9,44,1,10,milk);
   top(35,40,9,2,1.9,slate,8);
   for(const s of pairs){
    rod(35,40,9,12,40,9+s*2.7,1,stone,6);
    box(9,40,9+s*2.7,6,2,3,alum,1);
    for(let k=-1;k<=1;k++)box(5,40,9+s*2.7+k,2,.9,.6,slate)
   }
  }
  function archive(){
   platformSeat(16,32);
   // Double bookcase with paired sets of marine field guides.
   shift(6,5,-36,0,()=>{
    box(0,36,-8,76,72,4,wood);
    for(const x of [-36,0,36])box(x,36,0,4,72,21,cedar);
    for(const y of [3,35,68]){
     box(0,y,0,77,4,22,wood);
     box(0,y+1,11,77,2,1,sand)
    }
    box(0,72,0,79,4,23,sand,1);
    for(const s of pairs)for(const y of [5,37])for(let i=0;i<5;i++){
     const x=18*s+(i-2)*6,h=21+((i*5+s+y)%7),z=2+(i%2);
     box(x,y+h*.5,z,5.6,h,15,(y===5?[teal,moss,fern]:[navy,'#4953bc',blue])[i%3]);
     box(x,y+h,z-.4,4,.8,13,paper);
     box(x,y+4,z+7.6,5.5,1.3,.7,gold);
     box(x,y+h-6,z+7.6,2.8,6,.7,ivory)
    }
   });
   // A relief specimen, fins, lateral line and a graduated ruler on
   // the metal-framed teaching board. Leg supports continue to the back.
   shift(-42,5,5,pi/2,()=>{
    for(const s of pairs){
     box(s*26,17,0,3,34,3,slate);
     box(s*26,2,1,4,4,13,iron);
     box(s*26,48,-2,3,40,3,stone)
    }
    box(0,50,0,65,44,4,alum,1);
    box(0,50,2,61,40,2,milk);
    box(0,29,4,65,3,7,slate);
    for(let i=0;i<3;i++)box(i*11-23,31.4,5,9,2,2,[navy,ruby,teal][i]);
    box(0,39,3.4,47,1,1,stone);
    for(let i=-5;i<=5;i++)box(i*4.5,38,3.5,.8,i%5?2:4,.9,slate);
    orb(-4,53,4,17,7.8,2.4,navy);
    orb(-4,51,4.5,16,5.8,2.4,blue);
    orb(-4,49,5.5,13,3,1.9,mist);
    for(const s of pairs){
     beam(10,53,4,21,53+s*7,4,5,2,teal);
     beam(-3,53+s*4,4,3,53+s*10,4,5,2,navy)
    }
    top(-14,54,6.8,2.7,1.4,paper);
    top(-14,54,7.7,1.5,1,ink);
    for(let j=0;j<4;j++)box(4*j-7,54,7,1.3,3,1,navy);
    top(25,65,4,2.6,1.8,red)
   });
   for(const x of [-23,34])for(const z of [-14,11])box(x,20,z,5,31,5,wood);
   box(5,34,-2,66,5,35,wood);
   box(5,37,-2,69,3,37,'#fbd18c',1);
   shift(10,39,-1,.13,()=>{
    box(0,0,0,29,1,18,teal);
    for(const s of pairs){
     box(s*7,1.5,0,13,2,16,paper);
     for(let j=-2;j<3;j++)box(s*7,2.6,j*2.7,9,.4,.9,j===-2?blue:alum)
    }
    box(1,2.9,5,1.5,.6,11,red)
   });
   yaki(-19,38.5,-8,5,9,teal);
   rod(30,40,-10,32,40,5,1.1,red)
  }
  function gacha(){
   shade(0,0,0,41,36,.29);
   box(0,5,0,64,10,53,black,2);
   box(0,34,0,61,52,49,red,3);
   box(0,34,24,53,43,4,ivory,1);
   box(0,22,27,30,16,3,ruby,1);
   box(0,22,29,24,11,2,ink);
   box(0,17,33,29,4,11,red,1);
   box(18,42,27,9,12,3,alum);
   box(18,42,29,2,9,1,ink);
   top(-3,43,28,12,4,navy);
   top(-3,43,31,10,4,amber);
   round(0,60,0,32,7,red,12);
   round(0,64,0,31,2,gold,12);
   for(const x of pairs)for(const z of pairs)box(21*x,83,z*21,3,38,3,mist);
   for(let j=0;j<3;j++)for(let i=0;i<7;i++){
    const a=i*tau/7+j*.41,x=17*sin(a),z=17*cos(a);
    orb(x,72+j*12,z,7.5,7.5,7.5,palette[(i+j*4)%9]);
    round(x,72+j*12,z,7.8,1.6,milk,8)
   }
   round(0,104,0,32,7,red,12);
   round(0,108,0,29,3,clay,12);
   round(0,111,0,17,5,red,12)
  }
  function arcade(){
   shade(0,0,0,42,37,.36);
   box(0,4,0,65,8,58,ink);
   box(0,57,-12,66,109,33,navy,2);
   box(0,29,8,64,48,30,teal,2);
   box(0,27,24,27,23,3,navy);
   for(const s of pairs){
    box(s*7,29,26,8,11,3,red);box(s*7,29,28,2,8,2,black);
    box(31*s,78,-2,6,51,31,teal);
    box(31*s,79,14,4,56,3,gold)
   }
   box(0,80,4,56,46,5,black);
   box(0,80,7,48,36,2,'#13243c');
   box(0,53,16,68,8,39,amber,2);
   box(0,57,18,65,2,33,navy);
   round(-17,64,22,2,13,alum,7);
   orb(-17,71,22,5,5,5,red);
   for(let i=0;i<3;i++)round(6+i*9,59,23-i*3,4,3,[clay,leaf,aqua][i]);
   box(0,112,-3,70,19,54,teal,2);
   box(0,112,24,61,14,2,red);
   for(const s of [-1,0,1])roll(17*s,112,26,.785,()=>box(0,0,0,7,7,2,s?gold:milk))
  }
  function hedge(){
   // Glazed trough with fitted cedar feet, brass bands, dark soil and
   // a clipped evergreen crown that reads equally well from either aisle.
   shade(0,0,0,49,23,.32);
   for(const s of pairs)box(s*32,4,0,13,8,36,lacquer,1);
   box(0,8,0,89,5,35,teal,1);
   box(0,19,0,90,19,36,ivory,1);
   box(0,27,0,95,5,40,teal,1);
   box(0,29,0,88,2,35,'#493532');
   for(const s of pairs){
    box(0,13,18*s,87,2,1.5,sand);
    for(const x of [-37,-18,0,18,37]){
     roll(x,20,18*s,pi/4,()=>box(0,0,0,5,5,2,teal));
     box(x,20,19*s,2,2,1.5,gold)
    }
    for(const x of [-45,45])box(x,19,13*s,2,17,4,cedar)
   }
   for(let j=0;j<7;j++){
    const x=(j-3)*12,dy=sin(j*2.3)*3;
    round(x,36,0,2.5,14,wood,6);
    B.ball(x,44+dy,0,12,13,17,'#276b4e',7,4);
    for(const s of pairs)B.ball(x-1,49+dy,8*s,10,10,11,j%2?moss:fern,6,4);
    for(let a=0;a<3;a++)leaves(x-4+a*4,55+dy,0,6+a%2,3.4,2*a+j,fern,leaf);
    for(const s of pairs){
     const h=45+dy+4*(j%2);
     leaves(x-2,h-6,s*15,9,3,.9*s,moss,leaf);
     if((j+(s+1)/2)%2)continue;
     for(let a=0;a<5;a++){
      const angle=tau*a/5;
      top(x+cos(angle)*3.6,h+sin(angle)*3.6,19*s,3.2,2.8,j%3?rose:milk,6)
     }
     top(x,h,21*s,2.45,2.2,gold,6)
    }
   }
  }
  function screen(){
   // Open hinoki lattice, two lacquered feet and a little circular window.
   // The brass moon and flowering plum relief are constructed on both sides.
   shade(0,0,0,48,19,.27);
   for(const s of pairs){
    box(37*s,3,0,13,6,38,lacquer,1);
    box(37*s,7,0,10,3,27,cedar,1);
    box(42*s,49,0,6,86,8,wood,1);
    box(42*s,90,0,8,5,10,sand,1);
    box(42*s,92,0,9,3,11,lacquer,1);
    box(23*s,52,0,4,72,5,cedar);
    for(const x of [28,34])box(x*s,52,0,2,72,3,sand);
    for(const y of [27,42,57,72])box(32*s,y,0,16,2.5,4,wood);
    for(const y of [17,84])top(42*s,y,0,1.8,9,gold,7)
   }
   for(const y of [14,23,86])box(0,y,0,85,5,7,wood);
   box(0,19,0,80,6,4,cedar);
   box(0,54,0,40,59,3,teal);
   for(const y of [27,81,89])box(0,y,0,81,2,6,sand);
   top(0,57,0,18,5,cedar,20);
   top(0,57,0,16,5.6,paper,20);
   for(const s of pairs){
    top(5*s,63,s*3,5,1,gold,12);
    beam(-15*s,42,s*4,-5*s,56,s*4,2,1.6,lacquer);
    beam(-7*s,53,s*4,12*s,57,s*4,1.4,1.5,wood);
    beam(-6*s,54,s*4,-8*s,66,s*4,1.3,1.6,wood);
    for(const [x,y] of [[-8,63],[-5,56],[7,56],[-11,49]]){
     for(let a=0;a<5;a++)top((x+2*cos(a*tau/5))*s,y+2*sin(a*tau/5),5*s,1.7,1.2,rose,5);
     top(x*s,y,6*s,1.2,1.5,amber,6)
    }
    for(let j=-1;j<2;j++)box(j*11,33,2*s,8,1.4,1.6,mist)
   }
  }
  function soda(){
   // Enamel, an inset chilled display and a collection bin open at the front.
   shade(0,0,0,47,37,.32);
   for(const x of [-30,30])for(const z of [-18,18])box(x,4,z,13,8,11,slate);
   box(0,59,-5,84,110,48,ruby,3);
   box(0,59,-1,82,109,45,red,2);
   box(0,113,-2,84,5,54,ivory,1);
   box(0,114,1,74,4,43,milk,1);
   for(const s of pairs){
    box(39*s,60,24,6,105,10,clay,1);
    box(42*s,74,-3,2,50,34,ivory);
    box(43*s,73,-4,2,19,19,amber,3);
    box(43*s,85,1,2,6,10,fern);
    for(let j=0;j<5;j++)box(42*s,12+3*j,-5,1,1.5,28,ink)
   }
   box(0,82,23,74,57,6,ivory,2);
   box(0,82,26,69,52,2,navy);
   for(let row=0;row<2;row++){
    const y=58+row*25;
    box(0,y+11,27,66,20,2,mist);
    box(0,y,28,68,5,6,milk);
    box(0,y+22,29,67,2,4,milk);
    for(let j=0;j<6;j++){
     const x=(j-2.5)*10.6,c=sodaColors[(j+row*2)%4];
     round(x,y+10,31,3.95,14,c,7);
     for(let h of [4,16])round(x,y+h,31,4,1.6,milk,7);
     box(x,y+10,35,5,4,1.3,ivory);
     box(x-1,y+10,35.8,2,2,1,amber);
     box(x,y,31,8,3,2,teal)
    }
   }
   box(0,10,25,76,10,9,ruby);
   for(let y of [8,11])box(0,y,30,68,1.5,2,ink);
   box(0,46,24,74,13,9,red);
   box(0,33,22,75,33,2,ink);
   for(const [x,w] of [[-32,10],[23,27]])box(x,27,27,w,25,9,red);
   box(-9,15,29,42,4,16,iron);
   box(-9,39,29,42,4,16,iron);
   // Matching can return below the left edge of the display.
   box(-28.3,24,36,16,24,14,teal,1);
   box(-28.3,36,36,17,3,15,ivory);
   round(-28.3,38,36,6,1.5,black,10);
   box(23,37,32,20,30,3,navy,1);
   box(23,45,34,13,6,2,black);
   box(23,36,35,12,3,3,milk);
   top(23,27,34,3.4,3,alum);
   box(-11,47,30,39,8,3,ivory,1);
   for(const i of [-1,0,1])top(-11+i*10,47,32,2.7,2,i===0?gold:clay);
   for(let i=0;i<6;i++)box(0,14+i*8,-29,65,2,2,slate)
  }
  function lab18(){
   // A raised pair of rush mats, a tasting bench and an embroidered
   // salmon banner. The working tile remains clear behind the counter.
   shade(0,0,0,52,52,.37);
   box(0,5,0,94,10,91,wood,2);
   box(0,1,0,95,2,91,lacquer);
   for(const d of pairs){
    for(let i=-5;i<=5;i++){
     box(i*8,6,d*45,8,8,2,i%2?ivory:red);
     box(d*47,6,i*8,2,8,8,i%2?ivory:red)
    }
    box(d*23,11.5,0,45,3,90,moss);
    box(d*23,13,0,41,1,85,'#dfde9a');
    for(let k=-5;k<=5;k++)box(d*23,13.51,k*7,41,.2,1,'#bfc37c')
   }
   for(const s of pairs){
    box(37*s,27,20,6,27,33,wood);
    box(37*s,16,20,7,3,36,lacquer)
   }
   box(0,26,36,76,21,4,cedar);
   for(let k=-5;k<=5;k++)box(7*k,26,38,5,20,3,k%2?red:ivory);
   box(0,28,40,29,15,3,teal,1);
   for(const s of pairs)box(9*s,28,42,1,10,1,gold);
   top(0,28,41.7,5.5,1.7,paper,8);
   top(0,28,42.8,3.4,1,clay,8);
   box(0,38,20,85,4,41,wood,1);
   box(0,41,20,87,3,43,sand,1);
   box(2,43.5,18,44,2,34,ivory,1);
   // Four sample trays, pickled ginger, and a bottle of soy.
   box(33,43,16,16,2,31,ink);
   for(const j of [0,1,2,3]){
    const x=j%2?36.5:29.5,z=j<2?9:23;
    box(x,45,z,6,3,12,alum);
    for(let i=-1;i<=1;i++)box(x,47,z+3*i,5,2,2.8,[clay,red,leaf,peach][j])
   }
   bottle(30,42.5,36,3.5,14,ink,red);
   yaki(39,42.5,36,3.5,6,teal);
   // Open recipe journal on an angled lectern, with a cloth bookmark.
   box(-31,45,22,19,5,24,wood);
   pitch(-31,49,23,.54,()=>{
    box(0,0,0,20,2,22,teal);
    for(const s of pairs){
     box(s*4.7,1.6,0,9,2,20,ivory);
     for(const k of [-6,-3,0,3,6])box(s*4.8,2.7,k,k===6?4:6,.4,.7,k===-6?red:slate)
    }
    box(1,3,6,1.3,.4,13,red)
   });
   plates(-31,42.5,6,6,3,navy);
   // Freestanding banner carrying a relief nigiri and seal on both sides.
   round(-43,15,-32,6,4,ink);
   round(-43,69,-32,1.8,110,wood);
   round(-43,123,-32,3,5,gold);
   rod(-47,119,-32,-14,119,-32,1.4,wood);
   for(const x of [-37,-29,-21])box(x,117,-32,3,7,2,ivory);
   box(-29,87,-32,24,56,2,teal);
   box(-29,92,-32,22,43,2.6,milk);
   box(-29,113,-32,24,3,3,gold);
   for(const s of pairs){
    const z=-32+s*2;
    top(-29,102,z,7.5,2,amber,10);
    box(-29,91,z,17,7,3,navy,1.5);
    box(-29,90,z+s,14,4,3,paper,1);
    box(-29,94,z+s,19,5,3,red,1);
    for(let j=-1;j<=1;j++)beam(-30+5*j,92,z+s*2.5,-28+5*j,96,z+s*2.5,1.2,.8,peach);
    for(let j=0;j<3;j++)box(-29,83-j*4,z,j===2?9:14,1.5,1,teal);
    top(-29,65,z,3.5,1,ivory,6)
   }
   // Brass lamp with an indicator for idle, in progress and ready.
   round(37,16,-24,7,5,ink);
   round(37,41,-24,2,51,wood);
   round(37,65,-24,8,3,ink);
   round(37,81,-24,8,3,ink);
   round(37,84,-24,4,4,gold)
  }
  const actions={lab18,hedge,screen,soda,bamboo,sakura,lamp:stoneLamp,shelf:()=>shelf(false),library:()=>shelf(true),till:checkout,tea,tank:aquarium,drum,cat,catcafe:lounge,bench,play,nails,chess,snack,salad,archive,origami,arcade:gacha,game:arcade,stool};
  (actions[type]||stool)()
 }
 function research(B,t){
  const lab=typeof Lab18==='undefined'?null:Lab18;
  const state=lab?.status()||'idle',id=state==='working'?lab.chef():-1;
  const dish=lab?.recipe?.()||{fish:0,base:0,extra:1};
  const signal=state==='ready'?mint:id>=0?gold:paper;
  B.cyl(37,73,-24,8,14,8,signal,10);
  for(let k=-1;k<=1;k++)B.cyl(37,73+4*k,-24,8.3,1,8.3,id>=0?amber:teal,10);
  if(id>=0){
   // The board sits 31 cm in model units above the mat. Reuse the chef's
   // real chopping, moulding and plating cycle without a rail handoff.
   const progress=(t%11)/11;
   B.at(2,13.6,-17,0,()=>{
    modelActor(B,{id:chefFace(id),staffed:true,act:'cook',tableY:.35,reach:0,job:{recipe:dish,progress}},t);
    if(progress>=.78){
     const lower=Math.min(1,(progress-.78)/.17);
     B.at(0,.405-.052*lower,.42,0,()=>modelDish(B,dish,1,true))
    }
   },88)
  }else if(state==='ready'){
   B.at(2,44.6,18,0,()=>modelDish(B,dish,1,true),97);
   for(let k=0;k<3;k++){
    const a=t*1.4+k*tau/3,h=69+5*sin(a*2),x=2+14*cos(a),z=18+13*sin(a);
    B.box(x,h,z,2,11,2,gold);B.box(x,h,z,7,2,2,milk)
   }
  }
 }
 // At 44% the actor takes ownership of the same can at the lip of the bin.
 function vend(B,p,t){
  const {q,flavor,closed}=p.slot==null?{q:0,flavor:1}:sodaSale(p.slot);
  const ease=(a,b)=>{let v=Math.max(0,Math.min(1,(q-a)/(b-a)));return v*v*(3-2*v)};
  const open=ease(.285,.37)-ease(.54,.615);
  B.box(-9,27+18*open,24,35,19*(1-open)+.1,1,slate);
  B.box(-9,18+18*open,26,34,2,3,alum);
  if(closed)return;
  B.box(23,45,35,9,3,1,q>.22&&q<.42?gold:mint);
  for(let i=0;i<4;i++)B.box((i-2.5)*10.6,58,32,6,1.7,2,flavor===i?gold:mist);
  if(q===0)B.box((Math.floor(t*2)%6-2.5)*10.6,83,32,6,2,2,gold);
  if(q>=.307&&q<.44)can(B,-9,33-9*ease(.31,.397),31+3*ease(.397,.44),sodaColors[flavor])
 }
 function can(B,x,y,z,c){
  B.cyl(x,y,z,4.8,13,4.8,c,9);
  for(const h of [-6,6])B.cyl(x,y+h,z,4.9,1.3,4.9,ivory,9);
  B.box(x,y,z+4.5,5,4,1.3,milk)
 }
 function motion(B,type,t){
  if(type==='lamp'){
   B.box(0,72,0,22,24,22,sin(t*2)+.45*sin(t*5)>0?'#ffd467':'#ffd979')
  }else if(type==='tea'){
   const u=(t%5)*.2;
   if(u<.24)B.box(0,65-u*22,11,1.7,2.1,1.7,leaf)
  }else if(type==='arcade'){
   B.pose(-3,43,34,0,0,.7+Math.max(0,sin(t*.83))*pi,()=>B.box(0,0,0,6,17,4,milk,1))
  }else if(type==='catcafe'){
   const x=18+13*sin(t*1.95);
   B.rod(18,53,7,x,34+3*sin(t*1.95)**2,11,1,wood,5);
   B.ball(x,31+3*sin(t*1.95)**2,11,5,5,5,red,8,4)
  }else if(type==='cat'){
   B.pose(-15,33,10,.05,.48+.39*sin(t*2),.45,()=>{
    B.box(0,10,0,10,24,10,ivory,2);
    B.box(0,16,0,11,4,11,clay,1);
    B.box(0,23,2,12,12,14,milk,2);
    B.box(0,22,9,6,5,2,rose,1);
    for(const x of [-3,0,3])B.box(x,26,9,2,2,1.5,rose)
   })
  }else if(type==='game'){
   const d=Math.floor(t*2)%2;
   for(let i=0;i<3;i++){
    const x=(i-1)*13+4*sin(1.8*t),y=87+i%2*3;
    B.box(x,y,9,9,6,1.6,[aqua,rose,gold][i]);
    for(const s of pairs){
     B.box(x+s*2,y,10,1.6,2,1,ink);
     B.box(x+s*4,y+(d?-3:3),9,1.6,3,1.6,ivory)
    }
   }
   B.box(15*sin(t),67,9,9,3,1.6,mint);
   B.box(15*sin(t),70,9,3,3,1.6,milk);
   B.box(15*sin(t),72+(t%1)*11,9,1.7,2,1.6,gold)
  }else if(type==='tank'){
   for(let i=0;i<4;i++){
    const a=i*2.4+t*(.48+.08*i);
    B.at(26*sin(a),59+i*7+sin(a*3),i%2?11+4*cos(a):3*cos(a)-4,Math.atan2(sin(a)*.25,cos(a)),()=>{
     B.cache('sushi:fixture:fish'+i,()=>{
      const c=[clay,ivory,amber,red][i];
      B.ball(0,0,0,7,4,3.1,c,7,4);
      B.box(0,0,0,3,7,6.2,i===1?red:milk);
      for(const s of pairs){
       B.box(4,1,s*2.6,1.6,1.6,1.3,ink);
       B.beam(-6,0,0,-10,s*3,0,3,2,c)
      }
     })
    })
   }
   for(let i=0;i<4;i++)B.box(27+2*sin(i+t*3),54+(i*8+t*6)%31,15,1.6,1.6,1.6,mist)
  }
 }
 globalThis.modelProp=modelProp;
})();
