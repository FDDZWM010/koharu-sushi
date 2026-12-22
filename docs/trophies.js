/* Koharu competition medals and management icons. Draw at integral scale. */
(()=>{
  'use strict';
  const ink='#402335', dark='#663744', wood='#a55b43', oak='#d98b52', pine='#f8c37b', pale='#ffe7a5',
    cream='#fff1ce', white='#fffcef', peach='#f5c2a0', blush='#fa8777', red='#da393d', coral='#fc6350', ruby='#922638',
    deep='#233044', blue='#3f5467', slate='#6a8191', mint='#94dac5', jade='#388f72', leaf='#86c74d', lime='#cfed73',
    gold='#ffa92d', ochre='#cd6325', yellow='#ffe767', sky='#72cbe1', cobalt='#3160ae';
  let c;
  function r(x,y,w,b,k){c.fillStyle=k;c.fillRect(x,y,w,b)}
  const h=(x,y,w,k)=>r(x,y,w,1,k),v=(x,y,b,k)=>r(x,y,1,b,k),p=(x,y,k)=>r(x,y,1,1,k);
  function box(x,y,w,b,k,d=1){
    r(x+d,y,w-2*d,b,k);
    for(let i=0;i<d;i++){v(x+i,y+d-i,b-2*d+2*i,k);v(x+w-1-i,y+d-i,b-2*d+2*i,k)}
  }
  function disk(x,y,w,b,k){
    const rad=w/2;
    for(let j=0;j<b;j++){
      const dx=Math.max(0,Math.round(rad-rad*Math.sqrt(1-((j+.5)*2/b-1)**2)));
      h(x+dx,y+j,w-2*dx,k)
    }
  }
  function shape(y,k,rows){for(const [a,b] of rows)h(a,y++,b-a+1,k)}
  function mirrored(fn){
    fn();c.save();c.translate(32,0);c.scale(-1,1);fn();c.restore()
  }
  function sparkle(x,y,a=yellow,b=white){h(x-1,y,3,a);v(x,y-2,5,a);p(x,y,b)}
  function star(x,y,s,main,shade,rim){
    const rows=['....0....','...010...','...010...','000111000','011111120','.0111120.','..01120..','..01120..','.0110120.','.010.020.','.00...00.'];
    for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
      const a=+rows[j][i];
      if(a>=0)r(x+i*s,y+j*s,s,s,[rim,main,shade][a])
    }
  }
  function cup(){
    // Curved handles, bowl and fluted stem.
    mirrored(()=>{
      shape(6,ink,[[3,8],[2,8],[1,8],[1,8],[1,8],[1,8],[2,8],[2,8],[3,9],[4,10],[5,11],[7,12]]);
      shape(7,ochre,[[3,8],[2,8],[2,8],[2,8],[2,8],[3,8],[3,8],[4,9],[5,10],[7,11]]);
      shape(7,yellow,[[3,7],[2,6],[2,5],[2,5],[2,5],[3,5],[3,6],[4,7],[6,8]]);
      shape(9,ink,[[5,6],[4,7],[4,7],[5,8],[5,8],[7,9]]);
      h(3,8,3,white);p(4,12,gold);r(4,10,2,2,pale);p(5,12,pale);
      shape(4,ink,[[6,15],[6,15],[6,15],[6,15],[6,15],[6,15],[6,15],[7,15],[7,15],[7,15],[8,15],[8,15],[9,15],[10,15],[11,15],[13,15],[13,15],[13,15],[12,15],[10,15],[9,15]]);
      shape(6,ochre,[[7,15],[7,15],[7,15],[7,15],[7,15],[8,15],[8,15],[8,15],[9,15],[9,15],[10,15],[11,15],[12,15],[14,15],[14,15],[14,15],[13,15],[11,15]]);
      shape(7,gold,[[8,15],[8,15],[8,15],[8,15],[8,15],[9,15],[9,15],[10,15],[11,15],[12,15],[14,15]]);
      v(15,20,3,gold)
    });
    shape(7,yellow,[[7,15],[7,14],[7,13],[8,12],[8,11],[8,11],[9,11],[9,12],[10,12],[11,13],[12,15]]);
    v(9,7,5,white);v(10,11,3,white);p(11,14,white);v(21,7,4,yellow);h(12,23,5,yellow);
    box(5,3,22,4,ink);r(6,4,20,2,gold);h(6,4,18,yellow);h(8,4,9,white);
    star(12,7,1,cream,yellow,ochre);
    box(8,24,16,6,ink);r(9,25,14,4,wood);r(9,26,14,3,dark);
    box(6,28,20,3,ink);h(7,29,18,ruby);r(11,25,10,5,ink);r(12,26,8,3,gold);h(12,26,7,yellow);h(14,27,4,ochre);
    sparkle(3,3,cream);sparkle(27,19,yellow);sparkle(25,3,white)
  }
  function expand(){
    r(5,12,21,16,ink);r(6,13,19,14,oak);r(7,15,17,11,pine);
    for(let x of [7,21]){r(x,16,3,8,pale);v(x+1,17,6,oak);h(x,20,3,wood);h(x-1,24,5,dark)}
    r(11,13,9,15,ink);r(12,16,7,11,dark);r(13,17,2,10,wood);r(16,17,2,10,wood);v(16,18,5,oak);
    h(3,27,24,ink);h(4,28,24,dark);h(4,29,23,ink);h(10,27,10,pine);
    for(let x=5;x<25;x+=5){
      box(x,11,6,7,ink);r(x+1,12,4,5,ruby);r(x+1,12,4,4,red);h(x+1,14,3,blush);p(x+2,15,coral)
    }
    shape(4,ink,[[6,24],[5,25],[5,25],[4,26],[3,27],[2,28],[1,29],[1,29],[2,28]]);
    shape(5,blue,[[6,24],[6,24],[5,25],[4,26],[3,27],[2,28],[3,27]]);
    for(let i=0;i<6;i++){
      const x=6+i*3;h(x,5,3,slate);h(4+i*4,8,3,slate);h(2+i*5,10,2,mint);h(3+i*5,11,2,deep)
    }
    box(10,2,11,7,ink);r(11,3,9,5,ochre);r(11,3,9,4,gold);h(11,3,9,yellow);h(13,5,5,ruby);h(14,6,3,ruby);
    disk(16,16,16,16,ink);disk(17,17,14,14,'#1b6d54');disk(17,17,14,12,jade);disk(18,17,12,10,leaf);
    h(21,18,5,lime);h(19,20,2,mint);
    r(22,20,4,10,jade);r(19,23,10,4,jade);r(22,19,4,10,white);r(19,22,10,4,white);h(22,28,4,cream)
  }
  function staff(){
    const ice='#c2dce1',shade='#85a1b6';
    box(6,12,20,17,ink,2);r(8,14,16,15,ink);
    for(const [x,y,w,b] of [[1,7,14,14],[17,7,14,14],[7,2,18,16]])disk(x,y,w,b,ink);
    for(const [x,y,w,b] of [[2,8,12,12],[18,8,12,12],[8,3,16,14]]){
      disk(x,y,w,b,shade);disk(x,y,w-1,b-1,ice);disk(x,y,w-2,b-3,white)
    }
    r(7,13,18,14,shade);r(7,13,16,14,ice);r(8,11,14,12,white);
    box(10,11,4,12,ice);v(10,14,7,white);v(13,12,10,white);
    r(14,12,4,11,white);v(16,14,8,ice);r(19,12,2,10,ice);v(19,14,8,white);
    h(7,12,3,white);h(12,4,7,cream);h(12,5,3,peach);h(10,6,2,cream);v(4,12,3,cream);v(27,12,2,cream);
    r(6,21,20,6,ink);r(7,22,18,4,ruby);r(7,22,15,3,red);h(8,22,11,coral);h(9,23,5,blush);h(8,27,16,ink);
    box(15,19,9,9,ink,2);box(16,20,7,7,ochre,2);box(16,20,7,6,yellow,2);h(18,21,3,white);
    r(18,22,3,3,ruby);p(19,22,coral);sparkle(3,23,gold);sparkle(26,4,gold)
  }
  function advisor(){
    box(10,4,12,10,ink,2);box(11,5,10,8,wood);r(12,6,8,6,ink);r(13,7,6,4,pine);h(12,5,7,pine);
    box(2,10,27,18,ink,2);box(3,11,25,16,dark);r(4,14,22,12,wood);h(4,25,19,oak);
    box(1,9,29,12,ink,2);box(2,10,27,10,dark);box(2,10,26,9,wood);r(3,10,24,7,oak);h(4,10,21,pine);h(4,11,10,'#efad68');
    for(let x of [6,22]){
      r(x,10,3,17,dark);v(x,11,15,wood);r(x-1,16,5,6,ink);r(x,17,3,4,gold);h(x,17,3,yellow);h(x,20,3,ochre);p(x+1,18,dark)
    }
    box(12,15,7,6,ink);r(13,16,5,4,ochre);h(13,16,5,yellow);h(14,17,3,gold);p(15,18,ink);
    disk(16,15,16,16,ink);disk(17,16,14,14,ruby);disk(17,16,13,12,red);star(19,17,1,yellow,gold,ochre);h(21,21,3,white);p(20,20,yellow);p(26,20,gold);sparkle(28,16,cream)
  }
  function mail(){
    box(2,7,28,20,ink,2);box(3,8,26,18,oak);r(3,9,26,16,pine);r(4,9,23,15,pale);h(5,24,21,peach);
    for(let i=0;i<10;i++){
      h(4+i,23-i,2,oak);h(4+i,24-i,2,cream);h(26-i,23-i,2,oak)
    }
    for(let i=0;i<12;i++){
      h(4+i,10+i,24-2*i,wood);h(4+i,9+i,24-2*i,pine);h(4+i,8+i,24-2*i,cream);
      if(i<9)h(6+i,9+i,19-2*i,white)
    }
    h(7,9,18,white);h(10,10,11,pale);
    disk(10,13,12,12,dark);disk(10,13,12,11,ruby);disk(11,13,10,10,red);disk(12,14,8,7,coral);
    h(14,14,4,blush);h(13,15,2,pale);h(18,16,2,red);h(13,21,5,ruby);
    shape(16,cream,[[14,14],[13,18],[13,18],[14,17],[15,16]]);p(17,16,cream);
    sparkle(26,5,gold);sparkle(4,25,white)
  }
  // Enamel pins use the same silhouette so new tiers remain legible at 1x.
  const metals=[
    [dark,wood,oak,pine,pale,'#8e2937',red,'#83ccb9'],
    [deep,'#506c91','#90aec9','#c3e7ef',white,'#23428f','#448be2','#8bdded'],
    [dark,ochre,gold,yellow,white,'#4d266d','#914cb9','#86bfe9'],
    ['#62243f','#b62d51','#f5736b','#ffc16e',cream,ruby,red,cream],
    ['#633446',ochre,gold,yellow,cream,'#2f286d','#6857c7',sky]
  ];
  function medal(t){
    const [shadow,d,metal,hi,light,bg,ribbon,enamel]=metals[t];
    const y=t>=3?4:2;
    mirrored(()=>{
      // Split ribbon tails.
      shape(16,ink,[[9,15],[9,15],[8,15],[8,15],[7,15],[7,15],[6,15],[6,15],[5,14],[5,14],[4,13],[4,13],[3,12],[3,7],[3,5]]);
      shape(20,bg,[[8,14],[8,14],[7,14],[7,14],[6,13],[6,13],[5,12],[5,12],[4,11],[4,6]]);
      shape(21,ribbon,[[8,10],[8,11],[8,11],[7,11],[7,11],[6,10],[6,10],[5,8],[5,5]]);
      h(8,25,2,hi);h(7,26,2,hi);h(7,27,2,hi);p(5,28,hi);
      if(t>=2){
        // Folded wings.
        shape(10,ink,[[1,4],[1,6],[1,7],[2,7],[2,7],[2,7],[3,7],[3,7],[3,7],[4,7],[5,8],[6,8]]);
        shape(12,d,[[2,6],[2,6],[3,6],[3,6],[3,6],[4,6],[4,7],[5,7],[6,8]]);
        h(2,12,3,hi);h(3,13,3,metal);h(3,15,3,hi);h(4,16,3,metal);h(4,18,3,hi);h(5,19,3,metal)
      }
    });
    disk(5,y,22,23,ink);disk(6,y+1,20,21,shadow);disk(6,y+1,20,20,d);disk(6,y+1,20,18,metal);
    disk(7,y+1,17,17,hi);disk(7,y+2,18,18,metal);disk(8,y+3,16,16,shadow);disk(9,y+4,14,14,enamel);
    h(12,y+1,7,light);h(10,y+2,3,light);h(8,y+4,2,hi);h(14,y+19,5,hi);p(20,y+18,hi);
    v(6,y+9,3,light);v(7,y+7,4,hi);h(8,y+16,2,hi);
    c.save();c.translate(0,y);
    if(t===0){
      r(11,9,10,7,ink);r(12,11,8,4,pine);r(14,11,4,5,dark);r(15,12,2,4,wood);
      shape(7,ink,[[12,19],[11,20],[10,21],[10,21],[11,20]]);
      h(12,8,8,blue);h(11,9,10,slate);h(11,10,10,deep);
      r(12,11,8,2,red);h(12,11,8,coral);v(14,11,2,ruby);v(17,11,2,ruby);
      h(12,16,8,oak);h(13,17,6,wood)
    }else if(t===1){
      h(11,8,4,cream);v(16,5,4,red);p(16,5,white);
      r(10,11,4,4,blue);r(14,8,5,8,deep);r(15,7,3,2,deep);r(19,10,3,5,cobalt);v(19,11,4,slate);
      v(11,12,2,yellow);v(20,11,3,white);
      for(let i=9;i<=14;i+=2){v(15,i,1,white);v(17,i,1,yellow)}
      h(11,15,10,deep);h(12,16,8,cobalt);h(13,17,6,'#55a6d0')
    }else if(t===2){
      disk(16,6,5,6,coral);h(11,9,3,white);h(18,11,4,cream);
      shape(8,cobalt,[[14,16],[14,16],[13,17],[13,17],[12,18],[11,19],[10,20],[11,20],[12,19],[13,18]]);
      shape(10,blue,[[16,17],[16,17],[16,18],[17,19],[17,20],[18,20],[18,19]]);
      shape(8,white,[[14,16],[14,16],[13,17],[13,17]]);p(13,12,white);p(15,11,cobalt);p(17,12,cream);
      h(11,15,10,jade);h(12,16,8,leaf);h(14,17,4,jade)
    }else if(t===3){
      disk(9,4,14,13,white);disk(12,7,8,8,ruby);disk(12,7,8,7,red);disk(13,7,5,5,coral);h(14,8,3,blush);
      h(13,17,6,pine)
    }else{
      disk(9,4,14,14,cobalt);disk(9,4,13,12,'#218cd2');disk(10,4,10,10,sky);
      shape(5,jade,[[13,16],[11,16],[10,15],[10,14],[10,13],[10,12],[11,12],[12,14],[13,15],[13,15],[13,14],[14,14]]);
      shape(5,leaf,[[13,15],[11,15],[10,14],[10,13],[10,12],[10,11],[11,11],[12,13],[13,14],[13,14],[13,13]]);
      shape(6,jade,[[18,20],[17,21],[17,21],[18,22],[17,22],[17,21],[18,21],[18,20],[19,20]]);
      shape(6,leaf,[[18,19],[17,20],[17,20],[18,21],[17,21],[17,20],[18,20],[18,19]]);
      h(12,6,3,lime);h(11,7,3,white);p(10,8,white);h(18,7,2,lime);h(18,10,3,lime);p(13,12,lime);
      h(16,16,3,sky)
    }
    c.restore();
    if(t>=3){
      // Crown at the regional finals, then the world champion's jewel.
      shape(0,ink,[[15,16],[14,17],[10,21],[10,21],[10,21],[11,20],[11,20]]);
      shape(1,ochre,[[15,16],[14,17],[11,20],[11,20],[12,19]]);
      h(15,1,2,yellow);h(14,2,4,gold);h(11,3,10,yellow);h(12,4,8,gold);
      h(15,3,2,t===3?ruby:cobalt);h(13,5,4,yellow);
      if(t===4){sparkle(4,6,yellow);sparkle(27,22,yellow)}
    }
    if(t>=1)sparkle(24,y+5,light);
    if(t>=2)sparkle(8,y+16,light)
  }
  const art={cup,expand,staff,advisor,mail};
  globalThis.badgeArt=function(ctx,x,y,type){
    c=ctx;c.save();c.translate(Math.round(x-16),Math.round(y-16));
    if(/^tier[0-4]$/.test(type))medal(+type[4]);
    else if(Object.hasOwn(art,type))art[type]();
    c.restore()
  };
})();
