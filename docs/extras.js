// Extra hand-drawn furniture, room service and navigation icons. All anchors
// match the base atlas, including in the editor and the walk-through camera.
;(()=>{
  'use strict';
  const {propArt:prop,person:actor,iconArt:icon}=globalThis;
  const ink='#382338',dark='#683542',wood='#9c4c38',oak='#cf7442',pine='#f5ac5f',sand='#ffda89',
    milk='#fff1ce',white='#fffcef',skin='#ffdaac',peach='#f9b48e',shy='#fb917c',
    plum='#8a2544',red='#cb3640',coral='#f75645',salmon='#ff9075',ochre='#c66320',gold='#ffad2e',sun='#ffea69',
    navy='#322b55',blue='#395293',sky='#57bce0',ice='#baf6fb',denim='#40556b',
    forest='#1e5055',jade='#247b6b',tea='#48ad89',mint='#9be3b6',leaf='#81bd48',lime='#d3ed72',
    grape='#633872',lilac='#b378c1',violet='#8651a4',peony='#c84671',rose='#fc8096',pink='#ffc3b7';
  let c;
  const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
  const h=(x,y,w,col)=>r(x,y,w,1,col), v=(x,y,b,col)=>r(x,y,1,b,col), p=(x,y,col)=>r(x,y,1,1,col);
  function box(x,y,w,b,col,d=1){
    r(x+d,y,w-2*d,b,col);
    for(let i=0;i<d;i++){v(x+i,y+d-i,b-2*d+2*i,col);v(x+w-1-i,y+d-i,b-2*d+2*i,col)}
  }
  function gem(x,y,w,b,col,hi,shade=ink){
    box(x,y,w,b,shade,w>=9&&b>=8?2:1);
    box(x+1,y+1,w-2,b-2,col,w>=7&&b>=6?1:0);
    if(hi)h(x+2,y+1,Math.max(w-5,1),hi)
  }
  function shape(y,col,rows){for(let [a,b] of rows)h(a,y++,b-a+1,col)}
  function spark(x,y,col=white){v(x,y-2,5,col);h(x-1,y,3,col)}
  function mug(x,y){
    box(x+4,y+1,5,5,ink);r(x+5,y+2,3,3,milk);p(x+7,y+3,wood);
    gem(x,y,7,7,white);v(x+5,y+2,4,peach);h(x+1,y+1,5,wood);p(x+2,y+1,pine);
    h(x+2,y+5,3,peach);p(x+2,y+3,coral)
  }
  function surface(y,width=28){
    const x=16-width/2;
    for(const a of [x+2,x+width-6]){r(a,y+2,4,40-y,ink);v(a+1,y+4,37-y,oak);v(a+2,y+4,36-y,wood)}
    r(x+3,y+4,width-6,4,dark);h(x+4,y+5,width-8,wood);
    box(x,y,width,6,ink);r(x+1,y+1,width-2,4,wood);r(x+1,y+1,width-2,2,pine);
    h(x+2,y+1,width-5,sand);h(x+2,y+3,width-5,oak)
  }
  function cafe(f){
    // A calico kitten behind a café awning. A dark hole between the ears
    // and the roof keeps the silhouette legible on dark wood.
    for(const x of [3,25]){r(x,10,4,32,ink);r(x+1,12,2,29,wood);v(x+1,13,26,pine)}
    r(7,14,18,17,dark);r(7,18,18,12,wood);
    for(let x=7;x<25;x+=3)v(x,17,13,'#803c38');
    box(3,31,26,10,ink);r(4,33,24,7,jade);r(5,34,22,5,tea);
    for(let x=5;x<27;x+=5)v(x,34,5,jade);
    h(4,39,24,forest);
    gem(10,32,12,9,milk,sand,dark);
    h(14,38,4,oak);r(15,37,2,2,wood);p(13,36,wood);p(15,35,wood);p(17,35,wood);p(18,36,wood);
    box(1,28,30,6,ink);r(2,29,28,3,pine);h(3,29,25,sand);h(2,32,28,wood);
    // Scalloped alternating fabric.
    shape(5,ink,[[4,27],[3,28],[3,28],[2,29],[2,29],[1,30],[1,30],[0,31]]);
    for(let a=0;a<6;a++){
      const x=1+5*a,base=a%2?tea:milk,hi=a%2?mint:white,low=a%2?jade:peach;
      for(let i=0;i<6;i++){
        const l=x+Math.floor((3-a)*(6-i)/6),w=(i<3?4:5);
        h(l,6+i,w,base);p(l,6+i,hi)
      }
      box(x-1,11,7,5,ink);r(x,11,5,3,base);h(x,11,5,hi);h(x+1,14,3,low);v(x+4,12,2,low);
    }
    gem(8,0,16,10,wood,pine);h(10,8,12,dark);mug(12,1);
    const y=17+(f===2||f===3?1:0);
    for(let i=0;i<2;i++){
      const x=i?15:6,a=i?2:0;
      h(x+a,y-2,3,ink);h(x+(i?1:0),y-1,4,ink);r(x,y,5,5,ink);
      v(x+(i?3:1),y-1,4,pink);v(x+2,y,3,rose)
    }
    gem(5,y+2,16,11,white,milk);
    for(const x of [7,16]){h(x,y+2,3,gold);h(x+1,y+1,2,white)}
    r(6,y+4,4,3,gold);r(7,y+3,5,2,gold);h(7,y+3,3,sand);
    r(16,y+4,4,3,denim);h(15,y+3,4,denim);h(17,y+4,2,navy);
    for(let x of [9,15]){
      if(f===6)h(x,y+7,2,ink);else v(x+1,y+6,3,ink);
      h(x===9?7:17,y+9,2,rose)
    }
    p(13,y+8,plum);p(12,y+9,ink);p(14,y+9,ink);
    for(let x of [7,15]){box(x,28,5,4,ink);r(x+1,29,3,2,white);p(x+2,30,peach)}
    mug(21,24);
    if(f%4!==0){v(24,21-(f%4),2,milk);p(25,20-(f%4),pink)}
  }
  function slide(f){
    // A sea-lion slide with a rounded snout, fins and a small pool.
    box(0,33,32,9,ink,3);box(1,34,30,7,blue,2);box(2,34,28,5,sky,2);h(4,34,24,ice);h(4,38,23,ice);
    for(let [x,col] of [[2,rose],[6,sun],[11,leaf],[24,lilac],[27,mint]]){
      box(x,36,4,4,ink);h(x+1,37,2,col);p(x+1,37,white);h(x+1,38,2,col)
    }
    for(const x of [4,12]){r(x,13,4,22,ink);r(x+1,15,2,19,jade);v(x+1,15,19,mint)}
    for(let y of [17,22,27,32]){r(6,y,8,3,ink);h(7,y+1,6,gold)}
    gem(2,8,17,11,jade,mint);box(3,9,15,8,tea,2);h(6,9,8,mint);
    box(14,12,7,5,ink);r(14,13,6,3,lime);h(17,15,2,forest);
    r(12,10,3,4,white);v(14,11,3,ink);p(13,12,ink);
    h(10,14,2,salmon);r(4,12,3,2,jade);
    // Streamers behind the tiny flag.
    r(6,1,2,8,ink);
    const dy=f%4===1?1:0;
    for(let i=0;i<8;i++){
      let z=1+(i>>2)*dy;v(8+i,z,5-(i>>1),ink);if(i<6)v(8+i,z+1,3-(i>>1),coral)
    }
    h(8,2,3,salmon);
    for(let i=0;i<18;i++){
      const x=13+Math.floor((i/17)**1.45*10);
      h(x,17+i,9,ink);h(x+1,17+i,7,red);h(x+2,17+i,5,gold);h(x+2,17+i,2,sun);p(x+7,17+i,coral)
    }
    h(13,17,9,ink);h(14,18,7,sun);h(13,19,2,ink);
    box(22,32,10,5,ink);r(23,33,8,3,red);r(24,33,6,2,gold);h(25,33,4,sun);
    for(let j=0;j<4;j++){const x=12+2*j,y=21+j*4;box(x,y,4,4,plum);r(x+1,y+1,2,2,rose)}
    for(let j=0;j<3;j++)p(17+j,23+j*2,white);
    if(f<4)spark(25,15-f,sun)
  }
  function bookcase(f){
    box(2,6,28,35,ink);r(3,7,26,32,dark);r(5,9,22,28,'#4b2935');
    for(const x of [3,27]){r(x,7,2,35,ink);v(x,7,32,pine);v(x+1,9,30,oak)}
    for(let y of [7,18,29,39]){
      box(1,y-1,30,4,ink);r(2,y,28,2,wood);h(2,y,27,oak);h(3,y,19,pine)
    }
    const spine=[[coral,plum],[ice,blue],[leaf,jade],[sand,ochre],[rose,peony],[lilac,grape],[milk,oak]];
    for(let j=0;j<3;j++)for(let i=0;i<5;i++){
      let x=6+4*i,y=17+j*11-(j===2?1:0);
      if(j===1&&i>1||j===2&&i<2)continue;
      const z=6+(i*13+j)%3,[col,edge]=spine[(i+3*j)%7];
      r(x,y-z,4,z,edge);r(x,y-z,3,z,col);v(x+2,y-z+1,z-1,edge);h(x,y-z+1,3,white);h(x,y-2,3,milk);p(x+1,y-z+3,edge)
    }
    // Face-out blue manga volume.
    r(15,19,10,9,ink);r(16,20,8,8,blue);v(16,20,8,sky);h(17,21,6,ice);
    box(18,23,5,5,white);p(18,22,white);p(22,22,white);p(19,25,ink);p(21,25,ink);p(20,26,rose);
    for(let i=0;i<3;i++){r(6,32+2*i,8,2,spine[1+i][0]);h(7,32+2*i,6,white)}
    // Open picture book and a sprig on top.
    for(let x of [6,13]){
      h(x,5,7,ink);r(x,1,7,5,ink);r(x+1,2,5,4,milk);h(x+1,2,5,white);h(x+2,4,3,oak)
    }
    r(12,3,2,3,coral);p(13,2,peach);
    box(22,3,6,4,ink);r(23,4,4,2,jade);h(23,4,4,mint);
    for(let i=0;i<3;i++){let x=20+i*3+(f===2&&i===0?1:0);box(x,i%2,4,3,forest);h(x+1,1+i%2,2,leaf);p(x+1,1+i%2,lime)}
  }
  // The board and the two food trays double as small menu symbols.
  function ichthyology(x,y){
    gem(x,y,20,16,white,ice,denim);
    h(x+2,y+2,5,blue);h(x+8,y+2,3,sky);h(x+15,y+2,3,coral);
    // Ink profile, forked caudal fin, gill plate and lateral line.
    for(let i=0;i<7;i++){
      const inset=[3,1,0,0,0,1,3][i];
      h(x+2+inset,y+5+i,12-2*inset,denim)
    }
    p(x+9,y+4,denim);h(x+9,y+5,3,denim);
    h(x+5,y+6,6,sky);h(x+4,y+7,8,ice);
    h(x+3,y+8,10,white);h(x+5,y+9,6,ice);p(x+5,y+7,navy);
    v(x+7,y+7,3,blue);h(x+9,y+8,2,sky);p(x+10,y+9,sky);
    for(let i=0;i<4;i++){
      v(x+14+i,y+8-i,1+2*i,denim);
      if(i>1)h(x+13+i,y+8,2,sky)
    }
    for(let i=0;i<6;i++)v(x+3+2*i,y+13,1+i%2,sky);
    h(x+11,y+15,4,red);h(x+4,y+15,5,navy)
  }
  function archive(f){
    // Bound volumes and a wheeled display board behind a writing table.
    gem(18,5,14,32,wood,pine);
    r(20,7,10,28,dark);
    for(let i=0;i<3;i++){
      const y=15+9*i;
      for(let j=0;j<5;j++){
        const x=20+2*j,n=5+(j+i)%3;
        r(x,y-n,2,n,[blue,jade,plum][i]);
        v(x,y-n,n,[sky,tea,coral][i]);p(x,y-2,milk)
      }
      h(19,y,12,sand);h(19,y+1,12,oak)
    }
    gem(17,3,15,5,oak,sand);
    for(const x of [2,16]){r(x,20,2,14,denim);h(x-1,34,4,ink)}
    ichthyology(0,8);
    for(const x of [3,20]){r(x,31,3,10,ink);v(x+1,32,8,pine)}
    gem(1,26,24,8,oak,sand);r(2,27,22,4,pine);h(3,27,20,sand);
    // A book open to a two-page spread, with a red bookmark.
    for(const x of [6,12]){
      r(x,25,6,6,wood);r(x,25,5,5,white);
      h(x+1,26,3,sky);h(x+1,28,3,peach)
    }
    v(11,29,3,coral);
    gem(20,33,12,5,wood,pine);
    for(const x of [21,29]){r(x,37,2,5,ink);v(x,37,4,oak)}
    for(const x of [24,29]){r(x,25,3,11,ink);v(x+1,26,9,pine)}
    for(const y of [26,30])gem(23,y,9,4,oak,sand);
    if(f===3)spark(2,8)
  }
  function greens(x,y){
    // Separate stainless pans, each with its own topping and rim.
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      const a=x+j*10,b=y+i*8,k=i*2+j;
      gem(a,b+2,11,8,denim,ice);
      h(a+2,b+8,7,ice);h(a+3,b+9,5,denim);
      const base=[jade,ochre,forest,wood][k],tone=[leaf,gold,tea,coral][k];
      box(a+1,b+1,9,6,base);box(a+3,b,4,5,base);
      for(const [u,l] of [[2,3],[4,1],[6,3],[4,5]]){
        r(a+u,b+l,3,2,tone);
        h(a+u,b+l,2,[lime,sun,mint,salmon][k])
      }
      h(a+1,b+7,9,white);p(a+8,b+3,white)
    }
  }
  function china(x,y){
    box(x,y,15,8,denim,3);box(x+1,y+1,13,6,ice,2);
    box(x+2,y+1,11,5,white,2);h(x+4,y+2,7,'#d9f0ff')
  }
  function salad(f){
    gem(8,9,24,29,white,ice,ink);
    h(10,12,20,pine);h(10,13,20,oak);
    r(10,18,20,15,'#c0d6e5');h(11,35,18,denim);
    greens(10,11);
    for(let j=0;j<5;j++){p(26-j,23+j,denim);p(27-j,23+j,white)}
    // Stack of porcelain plates on a pedestal and a low wooden stool.
    gem(3,37,11,5,denim,white);r(6,32,5,7,denim);v(7,33,5,ice);
    for(const y of [28,26,24])china(0,y);
    for(const x of [17,24]){r(x,36,3,6,ink);v(x+1,37,4,pine)}
    gem(15,33,14,5,wood,sand);
    for(const x of [16,25]){r(x,27,3,9,ink);v(x+1,28,7,pine)}
    gem(15,28,14,4,oak,sand);
    if(f===1||f===2)spark(3,25);
    if(f===5)spark(30,13,sun)
  }
  function vanity(f){
    // Hollywood lights around a sakura-coloured mirror.
    gem(5,3,22,23,peony,pink);
    box(8,6,16,17,ink,3);box(9,7,14,15,sky,3);box(9,7,13,13,ice,3);
    for(let i=0;i<9;i++){p(11+i,17-i,white);p(13+i,18-i,white);p(12+i,18-i,white)}
    for(let [x,y] of [[8,5],[13,4],[18,4],[23,5],[6,10],[6,15],[6,20],[24,10],[24,15],[24,20]]){
      r(x,y,2,2,sun);p(x,y,white)
    }
    if(f===2||f===3)spark(18,13,white);
    for(let a of [5,23]){
      r(a,28,4,13,ink);v(a+1,29,11,rose);v(a+2,29,11,peony)
    }
    box(2,24,28,7,ink);r(3,25,26,5,peony);r(3,25,26,3,pink);h(5,25,21,white);h(4,28,24,rose);
    for(let i=0;i<3;i++){
      const x=4+i*5,y=19+(i===1?-2:0);
      r(x+1,y,3,8,ink);v(x+2,y,3,denim);
      box(x,y+3,5,9-(y-17),ink);
      r(x+1,y+4,3,7-(y-17),[coral,lilac,sky][i]);v(x+1,y+4,2,white)
    }
    // A tiny manicure lamp.
    gem(20,21,8,6,white,pink);r(21,24,6,2,grape);h(22,24,4,f%4===1?white:lilac);
    r(14,33,4,8,ink);v(15,34,6,ice);box(10,39,12,3,ink);h(11,40,10,pink);
    gem(8,28,16,9,peony,pink);box(9,29,13,5,rose);h(10,29,11,pink);
    for(let i of [12,16,20])p(i,32,peony);
    spark(28,5,f%3?sun:white)
  }
  function chess(f){
    surface(29,30);
    for(let x of [1,24]){box(x,35,7,5,ink);r(x+1,36,5,3,red);h(x+1,36,5,salmon)}
    // Stepped perspective on the chessboard.
    for(let i=0;i<8;i++){
      const d=(7-i)>>1;h(d+1,14+2*i,30-2*d,ink);h(d+1,15+2*i,30-2*d,ink);
      for(let j=0;j<8;j++){
        const a=2+d+Math.floor((28-2*d)*j/8),b=2+d+Math.floor((28-2*d)*(j+1)/8);
        r(a,14+2*i,b-a,2,(i+j)%2?wood:sand)
      }
    }
    h(4,13,24,ink);h(1,30,30,ink);
    function piece(x,y,col,light,rook=false){
      box(x-4,y-2,9,4,ink);h(x-3,y-1,7,col);h(x-2,y,5,light);
      r(x-2,y-6,5,5,ink);r(x-1,y-6,3,5,col);v(x-1,y-5,3,light);
      box(x-3,y-10,7,6,ink);r(x-2,y-9,5,4,col);h(x-1,y-9,3,light);p(x-2,y-8,light);
      if(rook){
        r(x-3,y-11,7,3,ink);
        for(let i of [-2,0,2])v(x+i,y-11,3,light)
      }
      h(x-2,y-5,5,ink)
    }
    piece(20,16,denim,sky,true);piece(10,19,denim,sky);piece(23,24,peach,white);
    piece(12,27,milk,white,true);
    if(f===1||f===2)spark(25,9,sun)
  }
  function snacks(f){
    // Sweet dumplings, soft drinks, and tiny wrapped snacks.
    surface(32,30);
    box(3,9,26,26,ink);r(4,10,24,24,wood);r(5,11,22,22,dark);
    for(let i=0;i<6;i++){
      let x=5+i*4;const color=[tea,sky,coral,gold,rose,lilac][i];
      r(x+1,12,2,3,milk);h(x+1,12,2,color);r(x,15,4,8,ink);r(x,15,3,7,color);h(x,17,3,white);h(x,19,3,sand);p(x,16,white)
    }
    box(2,21,28,4,ink);h(3,22,26,sand);h(3,23,26,oak);
    for(let i=0;i<4;i++){
      const x=4+6*i,y=24+i%2;
      box(x,y,7,9,ink);r(x+1,y+1,5,7,[gold,coral,tea,lilac][i]);h(x+1,y+1,5,milk);h(x+1,y+7,5,sand);
      box(x+2,y+3,3,3,white);p(x+3,y+4,oak)
    }
    for(let i=0;i<5;i++){
      const x=1+6*i,col=i%2?milk:coral;
      box(x-1,5,8,8,ink,2);r(x,6,6,5,col);h(x,6,5,i%2?white:salmon);h(x+1,11,4,i%2?peach:red);v(x+5,7,4,i%2?peach:red)
    }
    gem(7,0,18,10,ink);
    for(let i=0;i<3;i++){let x=9+4*i;box(x,2,5,5,[rose,white,leaf][i]);h(x+1,2,2,[pink,white,lime][i]);p(x+3,5,[peony,peach,jade][i])}
    h(22,4,2,sand);
    box(6,34,20,6,ink);r(7,35,18,4,red);h(7,35,18,salmon);h(12,37,8,milk);p(9,37,sun);p(22,37,sun);
    if(f===3||f===4)spark(27,3,sun)
  }
  function paper(f){
    surface(31,30);
    // Paper swatches, stamp, lacquer scissors and red tsuru.
    for(let i=0;i<4;i++){
      const x=3+i,y=28-i*2;
      box(x,y,13,6,ink);r(x+1,y+1,11,4,[coral,sky,jade,sun][i]);h(x+2,y+4,9,milk)
    }
    r(19,21,9,10,ink);r(20,22,7,8,wood);h(20,23,7,pine);v(20,24,6,oak);h(20,28,7,dark);
    for(let [x,y,col] of [[20,16,navy],[23,15,coral],[25,17,tea]]){
      r(x,y,3,9,ink);v(x+1,y+1,7,col);p(x+1,y+1,white)
    }
    box(3,34,26,6,ink);r(4,35,24,4,jade);h(4,35,24,mint);
    for(let x of [7,12,17,22]){h(x,37,3,sand);p(x+1,36,white);p(x+1,38,white)}
    const y=3+(f>2&&f<7?1:0);
    c.save();c.translate(0,y);
    shape(0,ink,[[9,10],[9,11],[10,12],[10,13],[10,14],[11,15],[11,16],[11,17],[11,18],[12,18],[12,18],[12,17],[12,17]]);
    for(let i=1;i<=10;i++)h(10+(i>>2),i,Math.min(5,Math.ceil(i*.7)),i<7?salmon:red);
    // Outspread folded paper wings.
    shape(2,ink,[[28,29],[26,28],[24,27],[22,27],[20,26],[18,25],[16,24],[14,23],[12,22],[12,21],[12,20],[13,19],[14,18],[14,17],[14,16],[14,15]]);
    shape(4,coral,[[26,26],[24,26],[22,25],[20,24],[18,23],[16,22],[14,21],[13,20],[13,19],[14,18],[15,17],[15,16],[15,15]]);
    for(let i=0;i<9;i++)h(24-i,5+i,2,i<4?pink:salmon);
    shape(4,ink,[[4,7],[3,8],[2,9],[1,10],[4,11],[6,12],[7,13],[8,14],[9,15],[10,16],[11,17],[12,17],[13,16],[14,15]]);
    shape(5,salmon,[[5,6],[4,7],[3,8],[6,10],[7,11],[8,12],[9,13],[10,14],[11,15],[12,16],[13,15],[14,15]]);
    for(let i=0;i<6;i++)h(9+i,10+i,2,red);
    h(3,7,4,sand);h(4,6,2,sand);p(7,6,ink);
    c.restore();
    if(f===2||f===3)spark(5,5,sun)
  }
  function bench(f){
    // Tufted moss-green upholstery with a peach print cushion.
    for(let x of [4,24]){r(x,36,4,6,ink);r(x+1,37,2,4,wood);p(x+1,39,oak)}
    box(2,14,28,23,ink,3);box(3,15,26,20,forest,2);
    for(let x of [4,16]){
      box(x,15,12,16,jade,2);box(x,15,11,13,tea,2);h(x+2,15,8,mint);h(x+1,16,3,mint);
      for(let k of [2,7]){h(x+k,21,2,jade);p(x+k+1,21,forest);p(x+k,22,mint)}
    }
    gem(2,26,28,13,jade,mint);r(4,27,24,5,mint);r(4,29,24,3,tea);h(4,32,24,forest);h(4,34,24,tea);h(3,37,26,forest);
    v(16,28,4,jade);v(17,28,4,mint);h(4,38,24,wood);
    for(let x of [0,25]){
      gem(x,24,7,14,forest,mint);r(x+1,25,5,8,jade);r(x+1,25,4,6,tea);h(x+1,25,4,mint);p(x+1,26,white);h(x+1,35,5,wood)
    }
    gem(6,19,10,10,peony,pink);r(7,20,8,7,rose);h(8,20,6,pink);
    h(8,23,5,white);v(10,21,5,white);r(10,23,2,2,sun);
    if(f===5)p(11,23,white)
  }
  function game(f){
    // Mini arcade with an animated pixel ships.
    box(3,1,26,40,ink,2);r(4,2,24,38,grape);r(5,2,20,38,violet);v(4,3,34,lilac);v(26,3,34,lilac);
    gem(2,0,28,8,blue,sky);h(4,6,24,navy);
    for(let x of [7,13,19]){h(x,3,5,gold);h(x+1,2,3,sun);h(x+1,4,3,coral);p(x+2,1,sun);p(x+2,5,red)}
    box(5,8,22,15,ink);box(7,9,18,12,navy);r(7,10,18,8,'#263963');
    for(let j=0;j<7;j++)p(8+(j*7)%16,10+((j*5+f)%8),sky);
    for(let x of [10,15,20]){
      let y=11+(f%2);h(x,y,3,lime);h(x-1,y+1,5,leaf);p(x-1,y+2,mint);p(x+3,y+2,mint);p(x+1,y+1,ink)
    }
    const ship=12+[0,1,3,5,6,4,2,1][f];
    h(ship-2,19,5,white);h(ship-1,18,3,coral);p(ship,17,sun);p(ship,14+f%3,white);p(ship,20,sky);
    box(1,22,30,8,ink);r(2,23,28,6,grape);r(2,23,28,4,lilac);h(3,23,26,pink);h(3,27,26,violet);
    r(8,22,3,5,ink);v(9,23,3,ice);gem(6,19,7,6,red,salmon);
    for(let x of [17,22]){box(x,24,5,4,ink);r(x+1,24,3,3,x===17?gold:coral);h(x+1,24,2,white)}
    box(8,31,16,8,ink);r(9,32,14,6,navy);r(11,33,4,4,ink);v(12,33,3,gold);v(13,33,3,ochre);h(17,33,4,coral);h(17,35,4,sky);
    r(4,40,24,2,ink);h(6,40,20,grape)
  }

  function orders(){
    // A checked order slip tucked behind a silver food cover.
    box(10,1,13,18,ink);r(11,2,11,16,pine);r(11,2,10,15,milk);
    h(13,4,6,oak);h(13,6,4,oak);h(18,8,2,oak);
    for(let i=0;i<4;i++)r(17+i,13-i,2,2,jade);
    p(15,12,jade);p(16,13,jade);
    gem(7,5,6,5,gold,sun);
    box(2,11,16,9,ink,2);box(4,9,12,6,ink);r(6,8,8,4,ink);
    box(3,12,14,6,blue);box(5,10,10,6,sky);r(6,9,8,5,sky);r(4,12,10,5,ice);r(6,10,6,3,ice);
    h(5,17,10,sky);v(15,13,4,sky);h(6,16,5,white);h(7,10,3,white);h(6,11,2,white);v(5,12,2,white);
    box(0,17,21,5,ink);r(1,18,19,2,red);h(1,18,18,coral);h(3,18,10,salmon);h(4,20,13,plum);
    spark(3,5,sun)
  }
  function express(){
    // White and blue delivery train.
    h(1,6,6,coral);h(3,8,4,gold);h(0,10,5,sky);
    shape(5,ink,[[9,14],[8,16],[7,17],[7,18],[6,19],[6,20],[3,21],[2,22],[1,23],[1,23],[1,23],[1,22],[2,21],[3,20]]);
    shape(6,ice,[[9,14],[8,16],[8,17],[7,18],[7,19],[6,20],[4,21],[3,22],[2,22],[2,21],[3,20],[4,19]]);
    shape(7,white,[[10,15],[9,16],[8,17],[8,18],[7,19],[5,20],[4,21],[4,20]]);
    shape(7,ink,[[10,14],[9,15],[9,16],[8,17],[8,17]]);
    shape(8,blue,[[10,14],[10,15],[9,16]]);
    h(11,8,3,sky);h(10,9,2,sky);p(10,9,white);
    h(3,13,15,blue);h(2,14,19,blue);h(4,16,15,sky);h(5,17,13,denim);
    h(18,12,3,gold);h(19,13,3,sun);p(20,12,sun);h(1,20,19,ink);h(2,21,15,denim);h(0,16,2,sky);
    spark(20,4,sun)
  }
  function training(){
    gem(5,13,14,9,milk,white);r(6,16,12,3,red);h(6,16,12,coral);h(7,20,10,white);
    for(let [x,y] of [[1,7],[9,7],[5,4]])gem(x,y,11,10,peach,white);
    r(3,9,15,5,white);r(7,6,7,5,white);h(8,5,5,milk);h(3,8,3,white);v(2,10,4,white);
    r(7,14,7,2,milk);r(6,15,12,1,milk);
    v(6,12,3,peach);v(10,11,4,peach);v(15,12,3,peach);
    shape(0,ink,[[17,18],[16,19],[15,20],[14,21],[13,22],[12,23],[12,23],[15,20],[15,20],[15,20],[15,20],[15,20]]);
    shape(1,sun,[[17,18],[16,19],[15,20],[14,21],[13,22],[16,19],[16,19],[16,19],[16,19],[16,19]]);
    v(19,4,7,ochre);v(18,6,5,gold);h(20,5,3,gold);v(17,2,5,white);spark(3,3,gold)
  }

  function courier(id,side,back,carry,step,blink){
    const girl=id===34,bob=step%2,cloth=girl?tea:blue,shadow=girl?forest:navy,light=girl?mint:sky;
    const hair=girl?wood:denim,deep=girl?dark:navy,glint=girl?pine:'#7d91ab';
    // Distinct feet and apron ties, even when walking away.
    for(let i of [-1,1]){
      const stride=step===0||step===2?0:step===1?i:-i;
      const x=(i<0?11:16)+stride*(side?2:0),lift=stride>0?2:0;
      box(x,30,5,8-lift,ink);r(x+1,32,3,3-lift,white);h(x+1,36-lift,3,wood);p(x+1,35-lift,pine);
      if(side){r(x+3,35-lift,3,2,ink);p(x+4,35-lift,oak)}
    }
    c.save();c.translate(0,-bob);
    // Wrap-front serving jacket with contrasting apron, bow and lapels.
    box(9,22,14,13,ink,2);box(10,23,12,11,shadow);r(11,24,10,8,cloth);h(11,26,10,light);
    r(10,28,12,3,plum);h(10,28,12,coral);h(11,29,9,sun);
    if(back){
      for(let x of [11,17]){box(x,27,5,5,ink);r(x+1,28,3,3,coral);h(x+1,28,3,salmon)}
      r(15,28,3,3,ink);p(16,29,gold);v(15,31,3,red);v(18,31,3,salmon);
    }else{
      const dx=side?4:0;
      for(let i=0;i<4;i++){h(12+i+dx,24+i,2,white);h(18-i+dx,24+i,2,skin)}
      r(12+dx,29,side?6:8,5,white);h(12+dx,29,side?6:8,peach);
      h(13+dx,32,side?4:6,skin);p(14+dx,31,gold)
    }
    function arm(x,y){
      box(x,y,6,7,ink);r(x+1,y+1,4,5,shadow);r(x+1,y+1,3,4,cloth);h(x+1,y+1,3,light);
      h(x+1,y+4,4,milk);box(x,y+5,5,4,ink);r(x+1,y+6,3,2,skin)
    }
    if(!side)arm(6,24+(step===3?1:0));
    if(!carry||back)arm(side?12:21,24+(step===1?1:0));
    // Lift the tray on the far side when walking away.
    if(carry&&back){
      r(22,25,9,3,ink);h(22,26,8,coral);h(22,24,8,milk);
      box(22,21,8,4,ink);h(23,22,6,coral);h(23,23,6,white);p(25,22,skin)
    }
    // Back hair. The waitress wears a single chignon with a sakura pin.
    if(girl){
      const bx=side?3:6;
      gem(bx,2,11,10,deep,hair);r(bx+2,4,6,4,hair);h(bx+3,3,4,glint);
      if(side||back){box(4,9,7,12,ink,2);r(5,11,5,8,deep)}
    }
    box(5,5,22,20,ink,4);box(6,6,20,18,deep,3);box(7,6,17,14,hair,3);
    if(girl){v(6,14,8,hair);v(25,13,7,hair)}
    if(!back){
      const x=side?12:7,w=side?14:18;
      box(x,12,w,12,peach,3);box(x+1,13,w-2,10,skin,2);h(x+4,22,w-7,milk);
      r(x+2,13,w-4,3,skin);h(x+3,14,w-7,peach);
      if(side){
        box(10,16,5,6,deep);r(11,17,3,4,peach);h(11,17,3,skin);p(12,19,shy)
      }
      for(const ex of (side?[20]:[10,19])){
        if(!blink){r(ex,16,3,4,ink);p(ex,17,white);h(ex,15,3,girl?ink:deep);p(ex+2,19,deep)}
        else h(ex,18,3,ink);
        if(girl&&!blink)p(ex<15?ex-1:ex+3,16,ink);
        h(side?17:ex<15?9:20,20,3,shy)
      }
      const mx=side?23:15;
      h(mx,20,2,plum);p(mx-1,19,plum);p(mx+2,19,plum);
      // Jagged fringe and side locks.
      const shift=side?4:0;
      for(let i=0;i<4;i++){
        h(8+shift+i,11+i,8-i,deep);h(14+shift+i,11+i,5-i,hair)
      }
      if(!side){h(17,11,7,deep);h(19,12,6,hair);h(22,13,4,deep);v(7,14,5,deep)}
      h(11+shift,11,5,hair);p(13+shift,14,hair);
    }else{
      for(let i of [7,11,15,19,23]){v(i,15,4,deep);v(i+1,18,4,hair)}
      h(11,21,11,deep);h(8,12,16,hair);h(10,14,8,glint)
    }
    if(girl){
      // Folded red kerchief.
      h(9,5,14,ink);h(8,6,16,red);h(7,7,18,coral);h(6,8,20,salmon);
      h(6,9,20,red);h(7,10,18,plum);h(11,7,6,pink);
      for(let i of [8,15,22])p(i,8,white);
      const xx=back?24:7;
      for(let [a,b] of [[-2,0],[0,-2],[2,0],[0,2]]){box(xx+a-2,9+b-2,5,5,plum);r(xx+a-1,9+b-1,3,3,rose);p(xx+a-1,9+b-1,pink)}
      r(xx-1,8,3,3,gold);p(xx-1,8,white);v(xx-2,13,3,gold);p(xx-2,16,coral)
    }else{
      // Tied blue hachimaki and crest.
      for(let x of [9,14,18]){h(x,4,6,ink);h(x,5,5,hair);h(x+1,5,3,glint)}
      v(22,5,2,hair);h(11,6,4,glint);p(16,6,glint);
      r(5,8,22,4,ink);r(6,9,20,2,milk);h(6,9,19,white);
      const x=side?20:14;
      if(back||side){
        const a=back?15:5;box(a-3,8,7,5,ink);r(a-2,9,5,3,white);
        v(a-2,12,5,peach);v(a-1,12,4,white);v(a+1,12,3,milk)
      }
      if(!back){r(x,9,4,2,coral);p(x+1,9,salmon);p(x+2,10,red)}
    }
    if(carry&&!back){
      const x=side?13:16;
      box(x-4,25,12,7,ink);r(x-3,26,10,5,shadow);r(x-3,26,8,4,cloth);h(x-3,26,5,light);
      v(x+3,27,4,white);r(x+4,28,7,4,ink);r(x+5,29,5,2,skin);
      // A lacquer tray, hand-roll and salmon nigiri.
      const tx=16;
      c.translate(0,2);
      box(tx,24,15,4,ink);h(tx+1,25,13,coral);h(tx+2,26,11,plum);
      box(tx+1,22,13,3,white);h(tx+2,24,11,peach);
      box(tx+2,19,5,5,ink);r(tx+3,20,3,3,forest);h(tx+3,20,3,mint);p(tx+4,20,coral);
      box(tx+6,19,8,5,ink);r(tx+7,20,6,3,white);h(tx+7,20,6,coral);h(tx+8,21,4,salmon);p(tx+9,20,sand);p(tx+11,20,milk)
    }
    c.restore()
  }
  function hedge(){
    for(const x of [4,23])gem(x,37,5,5,wood,pine);
    gem(1,28,30,11,milk,sand);r(2,36,28,2,jade);
    for(let x=5;x<30;x+=5){v(x,32,3,jade);h(x-1,33,3,jade);p(x,33,gold)}
    gem(0,26,32,5,jade,tea);
    for(let j=0;j<6;j++){
      const x=1+j*5,y=[16,14,15,13,15,16][j];
      box(x-1,y,7,28-y,ink,2);box(x,y+1,5,26-y,forest);
      box(x,y+1,5,8,leaf);h(x+1,y+1,3,lime);p(x+2,y+4,tea);h(x,y+6,3,jade);
      if(j%2===0){h(x,22,5,rose);r(x+1,21,3,3,rose);p(x+1,21,white);p(x+2,22,sun)}
    }
  }
  function screen(){
    for(const x of [1,24])gem(x,37,7,5,wood,pine);
    r(3,7,26,30,wood);r(5,10,22,20,milk);
    for(const x of [6,25])v(x,10,20,oak);
    for(const y of [13,19,25])h(4,y,24,oak);
    gem(7,8,18,24,jade,tea,wood);gem(9,12,14,14,milk,sand,oak);
    box(16,14,4,4,gold);for(let j=0;j<7;j++)p(11+j,24-j,wood);
    for(let y=15;y<22;y++)p(13,y,wood);
    for(const [x,y] of [[13,16],[14,21],[18,19]]){v(x,y-1,3,rose);h(x-1,y,3,peony);p(x,y,sun)}
    for(const x of [1,27])gem(x,5,4,34,oak,pine);
    gem(0,4,32,5,wood,pine);gem(2,31,28,5,wood,oak);
    for(const x of [3,28]){p(x,6,sun);p(x,33,sun)}
  }
  function soda(f){
    for(const x of [6,22])r(x,38,4,4,ink);
    gem(3,2,26,38,red,white);h(5,4,22,salmon);v(26,5,32,plum);
    r(5,6,21,16,navy);
    for(let j=0;j<2;j++){
      const y=7+j*8;
      r(6,y,19,5,ice);h(6,y+5,19,white);
      for(let k=0;k<5;k++){
        const x=6+4*k;
        r(x,y+1,3,4,[rose,tea,violet,gold][(k+2*j)%4]);
        p(x+1,y+2,white);h(x,y+4,3,milk);p(x+1,y+6,k===f%5?sun:sky)
      }
    }
    h(6,24,11,white);h(6,25,10,peach);h(9,25,4,gold);
    r(19,23,6,10,ink);h(20,24,4,mint);h(20,27,4,white);r(21,30,2,2,gold);
    r(6,28,12,6,ink);r(7,29,10,3,denim);h(7,32,10,ice);
    h(6,36,19,plum);h(6,38,19,dark)
  }
  function lab18(f,state,id,dish){
    gem(0,24,32,18,wood,sand);
    r(1,25,30,11,leaf);r(2,26,28,7,'#e2dc9b');v(15,25,8,forest);
    for(let i=0;i<10;i++)r(1+3*i,37,3,4,i%2?red:milk);
    r(1,1,3,31,ink);v(2,2,28,oak);p(2,1,gold);h(0,3,14,ink);
    gem(3,4,11,19,jade,mint);
    r(5,6,7,12,milk);r(7,7,3,3,gold);
    box(5,10,7,5,ink);h(6,11,5,coral);h(6,13,5,white);
    h(6,16,5,forest);h(7,20,3,sun);
    r(27,16,2,12,wood);
    gem(24,12,8,9,state==='ready'?mint:id>=0?gold:milk,white);
    for(let i=0;i<2;i++)h(25,15+i*2,6,oak);
    if(id>=0){
      c.save();c.translate(19,31);c.scale(.6,.6);
      actor(c,0,0,chefFace(id),'down','cook',f/3);
      c.restore()
    }
    gem(3,26,28,11,oak,pine);r(4,27,26,5,sand);r(11,27,11,4,milk);
    gem(2,24,10,8,jade,milk);r(3,25,8,5,milk);v(7,25,5,wood);
    for(const y of [26,28]){h(4,y,2,oak);h(8,y,2,oak)}
    r(23,26,7,6,ink);
    for(let i=0;i<4;i++)r(24+(i%2)*3,27+Math.floor(i/2)*2,2,2,[coral,rose,leaf,white][i]);
    h(4,33,25,wood);gem(11,32,11,6,jade,tea);h(14,34,5,sand);h(15,35,3,sun);
    if(state==='ready'){
      c.save();c.translate(17,27);c.scale(.45,.45);
      dishArt(c,0,0,dish?.fish||0,dish?.base||0,dish?.extra||0,true);c.restore();
      spark(14+f,20-f%3,sun)
    }else if(id>=0){
      h(14,28,6,coral);h(15,29,4,white);
      box(12,24+(f%2),4,4,skin);box(18,24,4,4,skin)
    }
  }
  function upholstered(grade){
    const cloth=[null,jade,blue,grape][grade],trim=[null,mint,ice,pink][grade];
    for(const x of [7,20])gem(x,30,5,12,wood,oak);
    if(grade>=2){
      for(const x of [6,24])gem(x,18,3,15,wood,pine);
      gem(5,grade===3?9:15,23,grade===3?14:8,cloth,sand);
      if(grade===3){spark(16,16,pink);h(14,16,5,rose);p(16,16,sun)}
      else for(const x of [10,15,20])h(x,19,3,ice)
    }
    gem(4,26,24,11,wood,pine);gem(4,24,24,10,cloth,trim);
    for(const x of [10,20])for(const y of [27,30])p(x,y,milk);
    if(grade===3)for(const x of [3,25])gem(x,20,4,12,wood,sun)
  }
  const shelf={hedge,screen,soda,catcafe:cafe,play:slide,library:bookcase,archive,salad,nails:vanity,chess,snack:snacks,origami:paper,bench,game};
  const marks={orders,express,training,
    archive(){for(const x of [5,17])r(x,17,2,5,denim);h(3,22,18,ink);ichthyology(2,2)},
    salad(){greens(2,1);china(0,16)}
  };
  const cache=new Map();
  // Only eight animation phases per furnishing. Never key the cache by time.
  function draw(ctx,x,y,w,b,key,paint){
    let tile=cache.get(key);
    if(!tile){
      if(typeof document!=='undefined')tile=document.createElement('canvas');
      else if(typeof OffscreenCanvas!=='undefined')tile=new OffscreenCanvas(w,b);
      else {ctx.save();ctx.translate(Math.round(x),Math.round(y));c=ctx;paint();ctx.restore();return}
      tile.width=w;tile.height=b;c=tile.getContext('2d');paint();cache.set(key,tile)
    }
    ctx.drawImage(tile,Math.round(x),Math.round(y))
  }
  // A separate, hand-drawn overhead sprite. The same four orientations as
  // the walkable checkout survive moving a register into a tight corner.
  function counter(ctx,x,y,t,slot,people){
    const desk=slot!=null&&typeof Register18!=='undefined'?Register18.front(slot):null;
    const staff=slot!=null&&typeof Cash19!=='undefined'?Cash19.person(slot):{id:0,face:15};
    const payer=people?.find(g=>g.till18===slot&&g.state==='checkout');
    const q=payer?checkoutPhase(payer,t):0;
    const dir=desk?.dir,side=dir==='left'||dir==='right',back=dir==='down';
    const wave=(a,b,d,e)=>Math.max(0,Math.min(1,(q-a)/(b-a),(e-q)/(e-d)));
    const bow=Math.round(3*wave(.717,.85,.89,1)),keys=wave(.02,.1,.26,.31),cash=wave(.39,.52,.56,.7);
    const take=wave(.31,.45,.57,.7),pass=wave(.46,.58,.62,.69);
    const old=c;c=ctx;c.save();c.translate(Math.round(x)-16,Math.round(y)-42);
    if(dir==='right'){c.translate(32,0);c.scale(-1,1)}
    box(0,22,32,20,ink);r(1,23,30,17,wood);r(1,25,30,12,oak);
    for(let a=2;a<31;a+=4){r(a,19,2,15,dark);v(a,19,14,pine)}
    r(1,18,30,3,ink);h(1,19,30,sand);
    function table(x,y,w,l){
      box(x,y,w,42-y,ink);
      r(x+1,y+1,w-2,40-y,wood);
      for(let a=x+2;a<x+w-1;a+=3)v(a,y+l,40-y-l,pine);
      r(x+1,y+1,w-2,l,oak);r(x+1,y+1,w-2,l-2,sand);
      h(x+2,y+1,w-4,milk);h(x+2,y+l,w-4,dark);
      h(x+1,39,w-2,dark)
    }
    function terminal(x,y){
      gem(x,y,10,10,milk,white);r(x+1,y+2,8,4,denim);
      for(let j=0;j<3;j++)v(x+2+2*j,y+3,2,!staff?dark:q>.46&&q<.91?sun:mint);
      for(let j=0;j<4;j++)p(x+1+j*2,y+7,j===3?red:denim)
    }
    function tray(x,y){
      box(x,y,8,5,ink);r(x+1,y+1,6,3,red);h(x+2,y+1,4,coral);
      if(q>.44&&q<.65)gem(x+2,y-1,4,4,gold,sun)
    }
    if(back){table(0,20,32,8);terminal(21,11);tray(1,20)}
    if(staff){
      const bx=side?12:16,blink=bow>1||(t+.17*staff.id)%3.67<.15;
      gem(bx-6,18,13,14,white,milk);r(bx-4,26,9,7,navy);
      for(let k=0;k<4;k++){p(bx-3+k,21+k,navy);p(bx+3-k,21+k,navy)}
      h(bx-3,26,7,red);r(bx+3,23,2,2,gold);
      // Reuse the employee's own face and hair from the roster. Clip above
      // the shoulders so the uniform always stays behind the counter.
      c.save();c.translate(bx+(side?bow:0),2+bow);c.scale(.75,.75);
      c.imageSmoothingEnabled=false;c.beginPath();c.rect(-16,0,32,25);c.clip();
      actor(c,0,38,staff.face,side?'right':back?'up':'down','idle',blink?7.97-staff.face*.31:t);
      c.restore();
      if(staff.face===15){
        const a=bx-8+(side?bow:0);
        box(a,9+bow,5,5,coral);p(a+2,11+bow,sun);p(a+2,8+bow,ink)
      }
    }
    if(side){table(21,21,11,15);table(0,32,23,5);tray(23,27);terminal(12,24)}
    else if(!back){table(0,27,32,7);tray(15,29);terminal(2,21);gem(25,27,6,6,white,ice);h(26,29,4,blue)}
    if(staff&&!back){
      const a=Math.round((side?18:12)+(side?2:-5)*keys+take*(side?3:-3)+pass*6);
      const b=Math.round((side?26:27)+2*keys-4*take+pass*4+bow/2);
      if(q>.345&&q<.575){gem(a-3,b-7,5,8,white,milk);h(a-2,b-5,3,red);h(a-2,b-3,2,ink)}
      gem(a-2,b-2,5,5,skin,milk);
      const u=Math.round((side?19:22)+cash*(side?7:-3));
      gem(u-2,Math.round(24+cash*4+bow*.5),5,5,skin,milk)
    }
    if(back){table(1,33,30,3);for(let a=2;a<31;a+=4)v(a,30,10,sand);h(1,31,30,wood)}
    if(side){gem(2,28,7,6,red,sand);box(1,23,9,7,forest);box(2,24,7,5,leaf);h(4,24,3,lime)}
    c.restore();c=old
  }
  globalThis.propArt=function(ctx,x,y,type,t=0,grade=0,slot,people){
    if(type==='till')return counter(ctx,x,y,t,slot,people);
    if(type==='stool'&&grade)return draw(ctx,x-16,y-42,32,42,'stool/'+grade,()=>upholstered(grade));
    if(type==='lab18'){
      const lab=typeof Lab18==='undefined'?null:Lab18,state=lab?.status()||'idle';
      const id=state==='working'?lab.chef():-1,dish=state==='ready'?lab.recipe():null;
      const f=state==='idle'?0:Math.floor(t*3)&7;
      const k=[type,state,id,dish?.fish,dish?.base,dish?.extra,f].join('/');
      return draw(ctx,x-16,y-42,32,42,k,()=>lab18(f,state,id,dish))
    }
    if(!Object.hasOwn(shelf,type))return prop(ctx,x,y,type,t);
    const f=Math.floor(t*(type==='game'?6:3))&7;
    draw(ctx,x-16,y-42,32,42,type+'/'+f,()=>shelf[type](f))
  };
  globalThis.iconArt=function(ctx,x,y,type){
    if(!Object.hasOwn(marks,type))return icon(ctx,x,y,type);
    draw(ctx,x-12,y-12,24,24,'icon/'+type,marks[type])
  };
  globalThis.person=function(ctx,x,y,id,dir='down',act='idle',t=0){
    if(id!==34&&id!==35)return actor(ctx,x,y,id,dir,act,t);
    const side=dir==='left'||dir==='right',back=dir==='up',carry=act!=='return'&&act!=='empty',clock=t+id*.31,
      step=act==='walk'||act==='return'?Math.floor(clock*9)&3:0,blink=clock%3.97<.145;
    draw(ctx,x-16,y-38,32,38,[id,dir,+carry,step,+blink].join('/'),()=>{
      if(dir==='left'){c.translate(32,0);c.scale(-1,1)}
      courier(id,side,back,carry,step,blink)
    })
  }
})();
