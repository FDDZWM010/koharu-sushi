/* 小春寿司屋 / parcel and conveyor planning icons. 32 px, anchored at center. */
(() => {
  'use strict';
  const ink='#402335', dk='#663744', wood='#a55b43', oak='#d98b52', pine='#f8c37b',
    pale='#ffe7a5', cream='#fff1ce', white='#fffcef', peach='#f5c2a0', pink='#ff9781',
    red='#da393d', coral='#fc6350', ruby='#922638', deep='#233044', blue='#3f5467',
    slate='#6a8191', ice='#bddde2', jade='#388f72', teal='#1e6560', aqua='#56c4b5',
    mint='#94e2c7', leaf='#86c74d', lime='#cfed73', moss='#508749', grass='#6ab647',
    gold='#ffa92d', ochre='#cd6325', yellow='#ffe767', sky='#72cbe1', cobalt='#3160ae';
  let c;
  function r(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
  const h=(x,y,w,k)=>r(x,y,w,1,k), v=(x,y,d,k)=>r(x,y,1,d,k), p=(x,y,k)=>r(x,y,1,1,k);
  function box(x,y,w,b,k,d=1){
    r(x+d,y,w-2*d,b,k);
    for(let i=0;i<d;i++){v(x+i,y+d-i,b-2*d+2*i,k);v(x+w-1-i,y+d-i,b-2*d+2*i,k)}
  }
  function oval(x,y,w,b,k){
    for(let j=0;j<b;j++){
      const d=Math.round(w/2*(1-Math.sqrt(1-((j+.5)*2/b-1)**2)));
      h(x+d,y+j,w-2*d,k)
    }
  }
  function shape(y,k,rows){for(const [a,b] of rows)h(a,y++,b-a+1,k)}
  function light(x,y,k=yellow){h(x-1,y,3,k);v(x,y-2,5,k);p(x,y,white)}
  function map(){
    // Folded paper, illustrated garden paths and a stream crossing all three panels.
    for(let j=0;j<30;j++){
      let x=1+j,top=7+Math.floor((j<10?9-j:j<20?j-10:29-j)/2);
      v(x,top,20,ink);
      if(j===0||j===29)continue;
      v(x,top+1,18,j<10?cream:j<20?pine:pale);
      if(j===9||j===19){v(x,top,19,wood);continue}
      if(j===1||j===28)continue;
      v(x,top+3,14,j<10?leaf:j<20?grass:leaf);
      v(x,top+3,3,j<10?lime:j<20?leaf:lime);
      v(x,top+15,2,j<10?grass:moss);
      v(x,17+Math.floor((j<11?10-j:j<19?j-11:26-j)/3),2,j<10?cream:j<20?pine:pale);
      if(j>=8&&j<16)h(x,22-Math.floor((j-8)/3),1,cream);
      if(j<10)h(x,top+1,1,white);
      if(j<8)v(x,26-Math.floor(j/2),1,pale);
    }
    for(let j=0;j<26;j++){
      const x=3+j,y=23-Math.floor(j/3)+Math.floor(Math.sin(j*.56)*1.3);
      v(x,y,4,blue);v(x,y,3,'#348fca');v(x,y,2,sky);
      if(j%6===0)h(x,y,2,ice);
      if(x===10||x===20)v(x,y,4,cobalt)
    }
    v(6,14,5,cream);v(7,14,4,pale);r(5,15,3,2,jade);
    h(5,14,2,moss);h(4,22,3,lime);p(7,22,white);p(12,16,moss);
    h(13,21,2,white);h(24,21,3,cream);v(25,22,2,cream);r(22,24,3,2,moss);
    // Red enamel pin with a hollow, cream-colored center.
    oval(14,19,12,4,teal);oval(16,19,8,2,blue);
    shape(10,ink,[[12,27],[12,27],[13,26],[13,26],[14,25],[15,24],[16,23],[17,22],[18,21],[19,20]]);
    oval(12,1,16,15,ink);
    shape(11,ruby,[[13,26],[14,25],[14,25],[15,24],[16,23],[17,22],[18,21],[19,20]]);
    oval(13,2,14,13,ruby);oval(13,2,14,11,red);oval(14,2,12,8,coral);
    shape(10,red,[[14,24],[14,24],[15,23],[16,23],[17,22],[18,21],[19,20]]);
    h(17,3,5,pink);h(15,4,3,white);h(15,5,1,white);v(14,6,2,pink);
    oval(16,5,8,8,ruby);oval(17,6,6,6,cream);r(18,6,4,4,white);h(18,11,4,peach);
    light(7,6,gold);
  }
  function belt(){
    // Oak apron under a dark, segmented steel conveyor.
    box(1,16,30,13,ink,2);r(2,19,28,8,wood);r(3,21,26,5,oak);h(3,25,26,pine);
    box(1,13,30,12,ink,2);box(2,14,28,10,deep,2);
    h(4,14,24,slate);h(3,15,26,blue);h(3,22,26,blue);
    for(let x=4;x<29;x+=4){r(x,16,3,6,slate);h(x,16,3,ice);v(x+2,17,5,blue)}
    for(let x of [6,16,26]){
      oval(x-3,22,6,6,ink);box(x-2,23,4,4,slate);h(x-1,23,2,ice);r(x-1,24,2,2,deep)
    }
    // Blue ceramic plate, steamed rice, striped salmon and a shiso leaf.
    oval(3,12,26,10,ink);oval(4,12,24,9,cobalt);oval(4,12,24,7,sky);oval(5,12,22,6,white);
    h(10,19,10,ice);h(11,20,8,blue);
    shape(7,ink,[[26,26],[24,26],[24,27],[23,26],[22,26],[21,25],[21,25],[21,24],[21,23]]);
    shape(9,moss,[[25,26],[24,25],[23,25],[22,24],[22,24],[22,23]]);v(24,10,3,lime);
    box(7,8,17,10,ink,3);box(8,9,15,8,peach,2);box(8,10,14,6,white,2);h(12,16,8,cream);
    p(11,15,peach);h(15,14,2,peach);h(20,14,2,pine);
    shape(4,ink,[[11,20],[9,22],[8,23],[7,24],[6,24],[6,25],[5,25],[5,25],[5,8],[6,7]]);
    shape(5,ruby,[[11,20],[9,22],[8,23],[7,23],[7,24],[6,24],[6,24],[6,7]]);
    shape(5,coral,[[11,20],[9,22],[8,22],[8,23],[7,23],[7,22],[6,7]]);
    h(11,5,8,pink);h(10,6,3,pale);h(7,10,3,red);
    for(const x of [14,19,23]){
      for(let i=0;i<5;i++)h(x-2-Math.floor(i/2),6+i,2,i===4?pink:cream)
    }
    light(27,4,gold);light(4,8,yellow);
  }
  function land(){
    // A miniature bevelled plot with sod, strata and a wooden marker.
    for(let i=0;i<30;i++){
      const x=i+1,d=Math.floor(Math.min(i,29-i)/2);
      v(x,17-d,7+2*d,ink);
      if(i===0||i===29)continue;
      v(x,18-d,5+2*d,wood);v(x,18-d,4+2*d,oak);v(x,18-d,3+2*d,dk);
      v(x,18-d,2+2*d,moss);v(x,18-d,1+2*d,grass);v(x,18-d,2*d,leaf);
      if(i<15)p(x,18-d,lime);
      if(i%4===3)v(x,21+d,2,wood)
    }
    h(9,21,3,moss);h(12,22,5,moss);h(14,25,4,grass);h(4,19,2,lime);
    p(12,23,white);p(11,23,gold);p(7,22,pale);h(17,24,2,lime);
    oval(4,17,13,4,moss);box(7,11,6,9,ink);r(8,14,4,5,wood);r(8,14,2,4,oak);v(8,15,3,pine);
    const clusters=[[5,2,10,10],[2,6,15,9],[1,9,17,7]];
    for(let [x,y,a,b] of clusters)box(x,y,a,b,ink,2);
    for(let [x,y,a,b] of clusters)box(x+1,y+1,a-2,b-2,teal,2);
    box(3,7,12,7,moss,2);box(6,3,8,10,moss,2);box(6,3,8,7,leaf,2);
    box(3,7,8,5,leaf);r(10,8,5,3,grass);h(7,4,5,lime);h(4,8,3,lime);
    h(8,3,3,cream);p(7,5,white);h(8,11,2,moss);p(4,13,leaf);p(12,12,leaf);
    box(20,10,5,12,ink);r(21,11,3,10,wood);v(21,16,4,pine);
    box(14,5,17,13,ink);r(15,6,15,11,wood);r(15,6,15,10,oak);
    r(16,7,13,9,red);h(15,6,15,pale);v(29,8,7,wood);
    h(18,8,3,white);h(24,8,3,white);h(19,9,3,white);h(23,9,3,white);
    r(21,10,3,5,white);h(19,11,7,white);h(19,13,7,white);
  }
  function home(){
    box(3,9,26,21,ink);r(4,10,24,18,wood);r(6,11,20,16,pine);
    box(10,16,12,14,ink);r(11,17,10,12,dk);
    for(let i of [12,16]){r(i,17,3,11,wood);v(i,20,8,oak)}
    for(let i of [5,23]){
      r(i,17,4,10,pale);v(i+2,17,10,oak);h(i,24,4,oak);
      box(i-1,15,6,9,ink);box(i-1,17,6,5,ruby);
      r(i,16,4,6,red);h(i,16,4,pine);v(i,17,4,coral);h(i+1,18,2,cream);h(i+1,20,2,pale)
    }
    r(2,27,28,3,ink);h(3,28,26,oak);h(10,28,12,pale);h(10,29,12,wood);h(9,30,14,ink);
    for(let x of [9,16]){
      box(x,12,8,9,ink);r(x+1,13,6,7,teal);r(x+1,14,5,5,jade);
      h(x+2,15,3,pale);h(x+1,16,5,pale);h(x+2,17,3,pale);p(x+3,16,teal);
      h(x+1,19,5,mint)
    }
    // Tiled crimson roof, curved eaves, gilt shop emblem.
    shape(4,ink,[[6,25],[5,26],[5,26],[4,27],[4,27],[3,28],[2,29],[1,30],[1,30],[1,30],[2,29]]);
    shape(5,ruby,[[6,25],[6,25],[5,26],[5,26],[4,27],[3,28],[2,29],[2,29]]);
    h(6,5,20,coral);h(5,7,22,red);h(4,9,24,red);h(2,11,28,red);
    for(let j=0;j<6;j++){
      h(5+j*4,7,2,pink);h(4+j*4,9,3,coral);h(2+j*5,11,4,coral);h(3+j*5,12,2,pink);h(3+j*5,13,2,ruby);
    }
    box(11,2,10,9,ink,2);box(12,3,8,7,ochre);box(12,3,8,6,yellow);r(14,4,4,4,ruby);r(14,4,3,3,coral);h(14,4,2,white);
  }
  function hand(){
    // Glove lifted from the board, separate four fingers, bent thumb and red cuff.
    const fingers=[[7,6,6,14],[12,3,6,17],[17,4,6,16],[22,8,5,13]];
    for(const [x,y,w,b] of fingers)box(x,y,w,b,ink,2);
    shape(11,ink,[[4,5],[3,6],[2,7],[2,8],[2,9],[3,9],[3,10],[4,12],[4,14],[5,16],[6,20],[7,23],[8,24],[9,23],[10,22]]);
    r(9,14,18,7,ink);r(9,19,17,3,ink);r(10,21,15,3,ink);
    for(const [x,y,w,b] of fingers){
      box(x+1,y+1,w-2,b-2,ice);r(x+1,y+3,w-3,b-4,white);h(x+2,y+1,w-4,white);h(x+1,y+2,w-3,white)
    }
    shape(12,ice,[[4,5],[3,6],[3,7],[3,8],[4,9],[4,11],[5,12],[5,15],[6,18],[7,22],[8,23],[9,22],[10,21]]);
    r(8,15,18,5,ice);r(9,18,16,4,ice);r(10,20,14,3,ice);
    shape(12,white,[[4,5],[3,6],[3,6],[4,7],[5,8],[5,10],[6,15],[6,20],[7,20],[8,21],[9,20],[10,18]]);
    r(9,14,15,7,white);r(13,12,8,4,white);h(9,14,5,ice);
    h(10,16,3,slate);h(12,17,2,slate);v(14,18,2,ice);h(20,21,3,ice);
    box(9,23,15,7,ink);r(10,24,13,5,ruby);r(10,24,12,4,red);h(10,24,12,coral);h(11,25,5,pink);
    r(19,25,2,2,yellow);
  }
  function pencil(){
    // The diagonal is made from one-pixel stair steps so its facets stay sharp.
    shape(19,ink,[[5,12],[5,13],[5,13],[5,13],[4,13],[4,12],[4,11],[3,10],[3,7],[3,5]]);
    shape(20,wood,[[6,12],[6,12],[6,12],[5,12],[5,11],[5,10],[4,9],[4,6]]);
    shape(20,pale,[[6,11],[6,11],[6,11],[5,10],[5,9],[5,8],[5,6]]);
    shape(24,ink,[[5,5],[5,6],[4,7],[4,6],[4,5]]);
    for(let j=0;j<22;j++){
      const x=5+j,y=19-j;
      if(j>=17)break;
      for(let i=0;i<9;i++){
        const k=j>15?[ink,ruby,coral,red,red,ruby,ruby,ruby,ink]:j>=13?[ink,deep,white,ice,slate,ice,blue,slate,ink]:[ink,pale,yellow,yellow,gold,gold,ochre,ochre,ink];
        r(x+i,y+i,1,2,k[i]);
      }
    }
    for(let j=0;j<9;j++){p(18+j,6+j,ink);p(21+j,3+j,ink)}
    shape(2,ink,[[22,25],[21,26],[22,27],[23,28],[24,29],[25,29],[26,29],[27,29],[28,29]]);
    shape(3,ruby,[[22,25],[22,26],[23,27],[24,28],[25,28],[26,28],[27,28]]);
    shape(3,coral,[[22,24],[22,25],[23,26],[24,26],[25,26]]);
    h(23,4,2,pink);p(23,3,white);h(6,20,2,cream);p(5,23,cream);
    light(7,8,gold);light(24,21,yellow);
  }
  function arrowHead(){
    // Right-pointing arrowhead with embossed edges, spans [18..29, 2..18].
    shape(2,ink,[[18,19],[18,21],[18,22],[18,23],[18,25],[18,26],[18,27],[18,28],[18,29],[18,28],[18,27],[18,26],[18,25],[18,23],[18,22],[18,21],[18,19]]);
  }
  function undo(mirror){
    if(mirror){c.translate(32,0);c.scale(-1,1)}
    const base=mirror?teal:ruby,mid=mirror?jade:red,front=mirror?aqua:coral,hi=mirror?mint:pink;
    shape(3,ink,[[12,13],[10,13],[9,13],[8,13],[7,13],[6,19],[4,22],[3,24],[2,25],[2,26],[3,27],[4,28],[6,28],[7,28],[8,17],[9,13],[10,13],[12,13]]);
    shape(16,ink,[[18,28],[20,29],[21,29],[22,29],[22,29],[23,29],[23,28],[23,28],[22,27],[22,26],[21,25],[20,24],[19,21]]);
    shape(5,base,[[12,12],[10,12],[9,12],[8,12],[7,19],[5,22],[4,24],[4,25],[5,26],[7,26],[8,19],[9,12],[10,12],[12,12]]);
    shape(14,base,[[19,27],[20,27],[21,27],[22,28],[23,28],[24,28],[24,28],[24,28],[24,27],[24,27],[23,26],[23,25],[22,24],[21,22]]);
    shape(5,mid,[[12,12],[10,12],[9,12],[8,12],[7,19],[5,22],[4,24],[4,25],[6,25],[7,21],[9,12],[10,12],[12,12]]);
    shape(13,mid,[[22,25],[21,26],[22,26],[23,27],[24,27],[25,27],[25,27],[25,27],[25,27],[25,26],[25,26],[24,25]]);
    shape(6,front,[[11,12],[10,12],[8,12],[7,18],[5,21],[5,23],[6,22],[7,18]]);
    h(6,10,3,hi);h(13,9,6,hi);h(9,8,2,hi);h(18,10,4,hi);h(23,12,2,hi);v(26,16,2,front);
  }
  function turn(){
    shape(4,ink,[[11,19],[9,21],[7,23],[6,24],[5,25],[5,25],[4,26],[4,26],[3,27],[3,12],[3,11],[3,10],[3,10],[3,10],[3,10],[4,11],[4,12],[5,13],[5,15],[6,23],[7,23],[8,23],[10,23],[11,22],[13,21]]);
    shape(5,teal,[[11,19],[9,21],[8,23],[7,24],[6,24],[6,25],[5,25],[5,11],[4,10],[4,9],[4,9],[4,9],[4,9],[4,9],[5,10],[5,11],[6,12],[7,14],[8,21],[10,22],[11,22],[13,21]]);
    shape(5,jade,[[12,19],[10,20],[8,22],[7,23],[6,23],[6,24],[5,24],[5,10],[4,9],[4,8],[4,8],[4,8],[4,8],[4,8],[5,9],[5,10],[6,11],[7,13],[8,20],[10,21],[12,21]]);
    shape(5,aqua,[[12,18],[10,20],[8,21],[7,22],[6,15],[6,12],[5,10],[5,9],[4,8],[4,7],[4,7],[4,7],[4,7],[5,7],[5,8],[6,8],[7,10],[8,11],[10,19],[12,21]]);
    h(11,6,6,mint);h(9,7,3,white);h(7,9,2,mint);v(5,13,4,mint);h(12,23,6,mint);
    shape(7,ink,[[28,29],[27,29],[25,29],[24,29],[23,29],[16,29],[16,29],[17,29],[18,29],[19,29],[21,29],[22,29],[24,29]]);
    shape(9,teal,[[28,28],[26,28],[25,28],[20,28],[18,28],[19,28],[20,28],[21,28],[23,28],[25,28]]);
    shape(10,jade,[[27,28],[25,28],[20,28],[18,28],[20,28],[21,28],[23,28],[25,28]]);
    shape(11,aqua,[[26,27],[21,27],[19,27],[21,26],[22,25]]);h(20,13,5,mint);
  }
  function reverse(){
    const half=(base,mid,front,hi)=>{
      arrowHead();
      box(3,7,20,7,ink);
      shape(4,base,[[19,20],[19,21],[19,23],[19,24],[19,25],[19,26],[19,27],[19,26],[19,25],[19,24],[19,23],[19,21],[19,20]]);
      shape(5,mid,[[19,20],[19,21],[19,23],[19,24],[19,26],[19,27],[19,26],[19,24],[19,23],[19,21],[19,19]]);
      r(4,8,19,5,base);r(4,8,20,4,mid);r(4,8,20,2,front);h(5,8,14,hi);v(19,5,4,hi);h(23,9,2,front);
    };
    half(teal,jade,aqua,mint);c.translate(32,32);c.scale(-1,-1);half(ochre,gold,yellow,white);
  }
  const tools={map,belt,land,home,hand,pencil,turn,reverse,undo:()=>undo(false),redo:()=>undo(true)};
  globalThis.layoutArt=function(ctx,x,y,type){
    if(!Object.hasOwn(tools,type))return;
    c=ctx;c.save();c.translate(Math.round(x-16),Math.round(y-16));tools[type]();c.restore()
  };
})();
