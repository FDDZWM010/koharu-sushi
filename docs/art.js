/* Original 1-px sushi, counter ornaments and UI sprites. All coordinates
   refer to a virtual pixel grid so the game can scale them as a unit. */
(()=>{
  'use strict';
  const ink='#402335', dark='#663744', wood='#a55b43', oak='#d98b52', pine='#f8c37b', pale='#ffe7a5',
    cream='#fff1ce', white='#fffcef', peach='#f5c2a0', blush='#fa8777', red='#da393d', coral='#fc6350', ruby='#922638',
    deep='#233044', blue='#3f5467', slate='#6a8191', mint='#94dac5', jade='#388f72', leaf='#86c74d', lime='#cfed73',
    gold='#ffa92d', ochre='#cd6325', yellow='#ffe767';
  let c;
  function start(ctx,x,y){c=ctx;c.save();c.translate(Math.round(x),Math.round(y))}
  function r(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
  function h(x,y,w,col){r(x,y,w,1,col)}
  function v(x,y,l,col){r(x,y,1,l,col)}
  function p(x,y,col){r(x,y,1,1,col)}
  function box(x,y,w,b,col,d=1){
    r(x+d,y,w-d*2,b,col);
    for(let i=0;i<d;i++){v(x+i,y+d-i,b-2*d+2*i,col);v(x+w-i-1,y+d-i,b-2*d+2*i,col)}
  }
  // One row per pair of coordinates. A stepped shape keeps all edges aliased.
  function shape(y,col,rows){for(let [a,b] of rows)h(a,y++,b-a+1,col)}
  function spots(col,list){for(let [x,y] of list)p(x,y,col)}
  function shine(x,y,col=white){v(x,y-2,5,col);h(x-1,y,3,col)}
  function disk(x,y,w,b,col){
    const rad=w/2;
    for(let j=0;j<b;j++){
      const dx=Math.max(0,Math.round(rad-rad*Math.sqrt(1-((j+.5)*2/b-1)**2)));
      h(x+dx,y+j,w-2*dx,col)
    }
  }
  // Every fish has a light surface, an edge in shadow, a highlight,
  // a dark cut edge, and its own glaze on the porcelain plate.
  const fishColor=[
    ['#ff7942','#df4231','#ffda98','#97213a','#178782','#68d2af'],
    ['#f74b62','#bb2748','#ff9d9c','#8e213d','#243f79','#5d93de'],
    ['#ffd633','#f9921e','#fff6a0','#bd4528','#b82c41','#fe6859'],
    ['#ff9579','#ed4832','#fff0b4','#b82a35','#be5d8f','#ffb6ba'],
    ['#87c845','#32965d','#d7f98e','#266960','#364e87','#89aeff'],
    ['#cc6b35','#98402e','#ffc46a','#6b232d','#d97a23','#ffce44'],
    ['#ff8020','#dc3328','#ffdf55','#ad2133','#3e4962','#929cbe'],
    ['#ffe6b9','#ffa26f','#fffdf0','#b25444','#186997','#51c9db'],
    ['#ffa02f','#e65c1c','#ffe16b','#ad3721','#395488','#a0bdfc'],
    ['#da524b','#a12d34','#ffd6b8','#7a2436','#61365b','#cd73a1']
  ];
  function porcelain(low,hi){
    disk(1,8,22,10,ink);
    disk(0,5,24,12,ink);
    disk(1,6,22,10,low);disk(1,6,22,9,hi);
    disk(2,6,20,8,white);disk(4,7,16,7,'#efc8aa');
    h(7,14,9,cream);h(4,13,3,cream);h(17,13,2,cream);p(2,12,white);
    h(6,15,5,white);p(12,15,white);h(16,15,2,low);h(7,16,10,low);
  }
  function filling(f,y){
    const [mid,shade,light,edge]=fishColor[f];
    // Small cut details also appear inside seaweed boats.
    if(f===0||f===1||f===9||f===5){
      for(let i=0;i<3;i++){
        let x=8+i*3;
        h(x,y,2,light);h(x-1,y+1,2,light)
      }
      if(f===9){h(8,y,3,light);p(9,y+1,light);h(13,y+1,3,light)}
      if(f===5)spots(edge,[[8,y],[12,y],[14,y+1],[10,y+1]])
    }else if(f===6){
      for(let i=0;i<7;i++){
        let x=i<4?6+i*3:8+(i-4)*3,Y=i<4?y-1:y+1;
        r(x,Y,2,2,mid);p(x,Y,light);p(x+1,Y+1,shade)
      }
    }else if(f===4||f===8){
      for(let i=0;i<4;i++){
        let x=7+i*3;
        h(x,y,2,light);v(x+1,y+1,2,shade)
      }
    }else{
      h(7,y,4,light);p(12,y,light);h(14,y+1,2,light);
      if(f===3){v(10,y,2,shade);v(13,y,2,shade)}
    }
  }
  function nigiri(f){
    const [mid,shade,light,edge]=fishColor[f];
    // Rounded rice pillow, individual grains and cast shadow.
    disk(4,5,16,9,ink);
    box(5,6,14,7,peach,2);box(5,6,13,6,white,1);
    h(7,12,3,white);h(11,12,3,white);spots(peach,[[9,10],[6,11],[14,10],[16,11],[12,11]]);
    p(5,10,cream);
    if(f===6||f===8){
      disk(4,1,16,9,ink);disk(5,2,14,7,edge);disk(6,2,12,6,shade);
      if(f===6){
        for(let j=0;j<3;j++)for(let i=0;i<4-j%2;i++){
          let x=6+3*i+(j%2),y=2+2*j;
          box(x,y,3,3,edge);r(x,y,2,2,mid);p(x,y,light)
        }
      }else{
        for(let i=0;i<4;i++){let x=6+i*3;box(x,2+i%2,3,6,mid);v(x,4,3,shade);v(x+1,3+i%2,2,light)}
      }
      return
    }
    if(f===7){
      for(let x of [4,10]){
        disk(x,1,10,9,ink);disk(x+1,2,8,7,shade);disk(x+1,2,8,6,mid);
        h(x+3,3,4,light);h(x+2,4,2,light);v(x+5,6,2,peach)
      }
      return
    }
    shape(1,ink,[[11,16],[8,18],[6,19],[5,20],[4,20],[3,20],[3,19],[3,16],[4,12],[5,8]]);
    shape(2,shade,[[11,16],[8,18],[6,19],[5,19],[4,19],[4,16],[4,12],[5,8]]);
    shape(2,mid,[[11,16],[8,17],[6,18],[5,17],[4,14],[4,11],[5,8]]);
    h(8,3,3,light);h(6,4,2,light);p(5,5,light);
    h(6,9,2,edge);h(10,8,2,edge);h(15,7,2,edge);p(19,6,edge);
    if(f===0||f===1||f===9){
      for(let i=0;i<3;i++){
        let x=7+i*4,y=5-i;
        p(x,y,light);h(x+1,y+1,2,light);p(x+3,y+2,light);
        if(f===1)p(x+2,y+1,mid)
      }
      if(f===9){h(13,3,3,light);h(8,6,4,light);p(8,7,light);p(16,5,light);p(6,7,light)}
    }else if(f===2){
      r(10,2,3,11,deep);r(10,3,2,3,blue);p(10,4,slate);h(5,7,4,light);h(14,5,4,light)
    }else if(f===3){
      for(let i=0;i<3;i++){
        let x=6+i*4,y=5-i;
        r(x,y,2,2,light);r(x+1,y+1,2,2,light);p(x+3,y+2,mid)
      }
      shape(0,ink,[[19,20],[18,21],[17,23],[17,23],[18,21],[18,20]]);
      h(19,1,2,coral);v(18,2,3,red);h(19,3,4,coral);p(19,4,shade);
    }else if(f===4){
      for(let x of [5,9,13]){let y=x===5?4:2;disk(x,y,6,6,edge);disk(x+1,y+1,4,4,light);v(x+2,y+2,2,mid);p(x+3,y+2,mid)}
    }else{
      for(let i=0;i<4;i++){
        let x=6+i*3,y=5-Math.floor(i*.6);
        p(x,y,edge);h(x+1,y+1,2,edge);p(x,y+1,light);p(x+1,y+2,light)
      }
      p(15,3,light);p(9,4,cream)
    }
  }
  function gunkan(f){
    const [mid,shade]=fishColor[f];
    box(4,4,16,9,ink,2);h(8,13,8,ink);box(5,4,14,8,deep,2);h(8,12,7,deep);
    r(6,6,2,5,blue);v(8,7,5,blue);v(7,8,2,slate);v(16,7,4,'#314a57');
    disk(4,1,16,8,ink);disk(5,2,14,6,cream);disk(6,2,12,5,shade);disk(6,2,12,4,mid);
    filling(f,4);h(6,9,3,blue);v(7,9,2,slate);h(15,9,2,blue);p(10,8,peach)
  }
  function maki(f){
    const [mid,shade,light]=fishColor[f];
    for(let [x,y] of [[11,1],[2,4]]){
      box(x,y,11,10,ink,2);box(x+1,y+2,9,7,deep);
      r(x+1,y+4,2,4,blue);v(x+2,y+5,3,slate);
      disk(x,y,11,8,ink);disk(x+1,y+1,9,6,white);h(x+3,y+6,4,peach);
      box(x+2,y+2,7,4,shade);box(x+3,y+2,5,3,mid);
      h(x+4,y+2,2,light);p(x+6,y+3,light);p(x+3,y+4,leaf)
    }
  }
  function garnish(e,b){
    const x=b===2?16:12,y=4;
    if(e===1){
      for(let [dx,dy] of [[-4,-1],[-1,0],[2,-2],[-1,-3]]){
        r(x+dx,y+dy,3,2,'#185541');h(x+dx,y+dy,2,leaf);p(x+dx,y+dy,lime)
      }
    }else if(e===2||e===3){
      for(let i=0;i<3;i++){
        const X=x-5+i*3,Y=y+1-i;
        h(X,Y,2,e===2?peach:ruby);h(X+1,Y+1,2,e===2?peach:ruby);
        h(X,Y-1,2,e===2?white:red);h(X+1,Y,2,e===2?white:red);p(X+3,Y-1,e===2?white:red)
      }
    }else if(e===4){
      for(let [dx,dy] of [[0,-3],[2,-1],[-2,-1],[-1,1],[1,1]]){
        box(x+dx-1,y+dy-1,3,3,'#ac2163');r(x+dx-1,y+dy-1,2,2,'#fa66a0');p(x+dx-1,y+dy-1,'#ffdae2')
      }
      r(x-1,y-1,2,2,yellow);p(x,y,gold)
    }
  }
  // The carton, the plate and the two pieces of sushi are separate sprites.
  function carton(){
    shape(0,ink,[[9,14],[8,16],[7,17],[6,17],[6,17],[6,17],[6,17],[6,17],[6,17],[6,17],[6,17],[6,17],[7,16],[10,14]]);
    r(7,4,7,8,white);r(14,4,3,8,slate);r(14,4,3,5,ochre);
    h(8,2,8,gold);h(9,1,6,ochre);h(8,3,9,gold);h(10,2,3,white);
    h(7,4,7,lime);h(7,5,7,leaf);h(7,11,7,mint);h(10,12,4,slate);
    disk(8,6,5,5,ochre);disk(8,6,4,4,gold);p(9,7,white);p(10,9,yellow);
    h(11,6,2,jade);p(13,7,leaf);h(15,5,2,gold);h(15,7,2,cream);
    v(15,9,2,white)
  }
  function pairPiece(e,x,y){
    c.save();c.translate(x,y);
    if(e===5){
      box(0,2,11,7,ink,2);box(1,3,9,5,peach);box(1,3,9,4,white);
      box(0,0,11,6,ink,1);r(1,1,9,4,ochre);r(1,1,9,3,gold);h(1,1,8,yellow);
      r(4,0,2,8,deep);v(4,1,4,blue);p(4,2,slate)
    }else{
      box(0,2,10,8,ink,2);box(1,3,8,6,deep);v(2,5,3,blue);p(2,6,slate);
      disk(0,1,10,6,ink);disk(1,2,8,4,cream);
      if(e===7){
        box(2,0,6,6,peach);r(3,0,4,5,white);h(1,3,8,cream);
        spots(coral,[[2,2],[6,3],[4,4]]);spots(leaf,[[5,1],[3,3],[7,4]]);p(5,2,yellow)
      }else if(e===8){
        for(const dx of [4,1]){
          for(let j=0;j<6;j++){
            const i=dx+Math.floor(j/2);
            h(i,j,3,jade);if(j>0&&j<5)h(i+1,j,2,j%2?'#edfdbb':'#a7ec7c');
          }
          p(dx+2,2,white)
        }
      }else{
        disk(1,1,8,5,wood);
        shape(0,ochre,[[3,6],[2,3],[2,5],[5,7],[3,5]]);
        spots(pine,[[3,0],[6,1],[2,2],[5,2],[6,4],[2,4]]);
        h(3,1,3,dark);h(2,3,3,dark);h(5,5,2,dark)
      }
    }
    c.restore()
  }
  function amaebi(){
    disk(3,4,16,10,ink);disk(4,5,14,8,peach);disk(4,5,13,7,white);
    for(let i=0;i<4;i++){
      c.save();c.translate(2+i*3,6-i*2);
      shape(0,ruby,[[1,3],[0,5],[0,7],[0,8],[2,10],[4,11],[7,11],[9,10]]);
      shape(1,blush,[[1,4],[1,6],[1,7],[3,8],[5,9],[8,10]]);
      h(1,2,4,white);h(2,3,4,cream);h(5,4,3,white);p(7,5,peach);
      h(8,5,3,red);h(9,6,3,coral);p(10,7,red);c.restore()
    }
  }
  globalThis.dishArt=function(ctx,x,y,fish,base=0,extra=0,plate=true,single=false){
    start(ctx,x-12,y-9);
    const f=fishColor[fish]?+fish:0;
    if(+extra>=5){
      const e=+extra,lemon=e===6||e===9||e===10;
      if(plate)porcelain(lemon?ochre:slate,lemon?yellow:white);
      if(e===10)carton();
      else if(e===6)amaebi();
      else if(single)pairPiece(e,7,4);
      else{pairPiece(e,11,1);pairPiece(e,3,4)}
      c.restore();return
    }
    if(plate)porcelain(fishColor[f][4],fishColor[f][5]);
    if(+base===2)maki(f);else if(+base===1)gunkan(f);else nigiri(f);
    garnish(+extra,+base);c.restore()
  };
  function catFace(x,y){
    c.save();c.translate(x,y);
    // Calico cheek, bangs, inner ears and whiskers.
    for(let i=0;i<2;i++){
      c.save();
      if(i){c.translate(20,0);c.scale(-1,1)}
      shape(0,ink,[[2,4],[1,5],[1,6],[1,7],[1,8],[1,9],[1,9],[1,9]]);
      shape(1,i?oak:cream,[[2,4],[2,5],[2,6],[2,7],[2,7],[2,7]]);
      shape(2,blush,[[3,3],[3,4],[3,5],[3,5]]);c.restore()
    }
    shape(3,ink,[[6,13],[4,15],[3,16],[2,17],[1,18],[1,18],[0,19],[0,19],[0,19],[1,18],[2,17],[3,16],[5,14]]);
    shape(4,peach,[[6,13],[4,15],[3,16],[2,17],[2,17],[1,18],[1,18],[1,18],[2,17],[3,16],[5,14]]);
    shape(4,white,[[6,13],[4,15],[3,16],[2,17],[2,17],[1,18],[1,18],[2,17],[3,15],[5,13]]);
    shape(4,oak,[[6,9],[4,9],[3,8],[2,6],[2,4]]);
    shape(4,blue,[[10,12],[10,14],[11,15],[13,16]]);
    h(5,5,3,pine);h(11,5,2,slate);
    r(4,8,2,3,ink);r(14,8,2,3,ink);p(4,8,white);p(14,8,white);
    h(2,11,4,blush);h(14,11,4,blush);h(9,10,2,ruby);
    h(7,12,2,dark);h(11,12,2,dark);h(9,11,2,dark);
    spots(dark,[[1,9],[2,9],[1,12],[18,9],[17,9],[18,12]]);
    c.restore()
  }
  function coin(x,y){
    disk(x,y,18,19,ink);disk(x+1,y+1,16,17,ochre);disk(x+1,y+1,16,15,gold);
    disk(x+2,y+1,14,14,yellow);disk(x+4,y+3,11,11,ochre);disk(x+5,y+4,10,10,gold);
    h(x+6,y+1,5,white);h(x+4,y+2,2,white);h(x+3,y+3,2,white);v(x+2,y+5,3,white);
    h(x+7,y+14,5,yellow);h(x+6,y+16,4,gold);p(x+12,y+15,gold);
    r(x+7,y+6,5,6,ochre);r(x+7,y+7,5,5,yellow);r(x+7,y+6,4,5,ink);r(x+8,y+7,3,4,dark)
  }
  function facade(){
    r(3,8,18,14,ink);r(4,9,16,12,wood);r(5,10,14,10,pine);
    r(8,11,8,10,ink);r(9,12,6,9,dark);v(12,13,8,wood);
    for(let x of [5,17]){r(x,12,2,6,pale);h(x,15,2,oak);h(x-1,18,4,dark)}
    h(2,22,20,ink);h(4,20,4,oak);h(16,20,4,oak);
    for(let x=4;x<=16;x+=4){box(x,7,5,7,ink);r(x+1,8,3,5,red);h(x+1,12,3,ruby);h(x+1,10,3,blush)}
    shape(2,ink,[[4,19],[3,20],[3,20],[2,21],[1,22],[0,23],[0,23],[1,22]]);
    shape(3,blue,[[4,19],[4,19],[3,20],[2,21],[1,22],[2,21]]);
    for(let i=0;i<6;i++){
      const x=4+i*3;h(x,3,2,slate);h(2+i*3+(i>2?1:0),6,2,slate);h(1+i*4,7,2,'#a1c8ce');h(2+i*4,8,2,deep)
    }
    box(8,1,8,6,ink);r(9,2,6,4,gold);h(9,2,6,pale);h(11,3,2,ruby);h(10,4,4,ruby)
  }
  function recipeBook(){
    box(2,2,19,20,ink,2);box(3,3,17,18,ruby);r(5,17,15,5,ink);
    r(5,18,14,3,cream);h(7,19,12,peach);h(5,18,14,white);
    box(2,1,19,17,ink,2);box(3,2,17,15,red);h(4,2,15,blush);v(3,3,13,coral);
    v(6,2,15,ruby);v(7,3,13,coral);r(8,4,11,10,ruby);r(8,4,10,9,cream);
    box(9,7,8,5,ink);r(10,8,6,3,white);box(9,6,8,4,ruby);r(10,6,6,3,coral);h(11,6,3,white);h(12,7,2,peach);
    for(let y of [5,12]){h(3,y,3,ochre);h(3,y-1,3,yellow)}
    r(14,18,4,5,ink);r(15,18,2,4,leaf);p(15,21,jade)
  }
  function ledger(){
    for(let [x,y,n] of [[1,11,3],[10,5,5]]){
      for(let i=n-1;i>=0;i--){
        const Y=y+i*3;
        box(x,Y,13,6,ink);box(x+1,Y,11,5,ochre);r(x+2,Y+2,6,3,gold);h(x+1,Y+3,10,gold);v(x+3,Y+2,3,yellow);p(x+9,Y+3,yellow)
      }
      disk(x,y-1,13,5,ink);disk(x+1,y,11,3,yellow);h(x+3,y+1,7,gold);h(x+5,y+1,3,ochre);h(x+3,y,5,white)
    }
    shine(5,5,ochre);shine(4,4,yellow);p(4,4,white);shine(20,2,white)
  }
  function quest(){
    box(3,3,18,20,ink,2);box(4,4,16,18,wood);r(4,5,16,14,oak);
    r(5,5,14,16,dark);r(5,5,13,15,cream);r(5,5,12,13,white);
    box(7,2,10,5,ink);box(9,0,6,4,ink);r(8,3,8,3,slate);r(10,1,4,3,slate);h(11,2,2,ink);h(9,3,6,mint);h(8,5,8,blue);
    h(7,8,9,peach);h(7,17,9,peach);
    for(let [x,y] of [[7,11],[8,12],[9,13],[10,14],[11,13],[12,12],[13,11],[14,10],[15,9]]){r(x,y,2,2,jade);h(x,y,2,leaf)}
  }
  function heart(){
    const rows=[[4,8],[3,9],[2,10],[1,11],[1,11],[1,11],[1,11],[1,11],[2,11],[3,11],[4,11],[5,11],[6,11],[7,11],[8,11],[9,11],[10,11],[11,11]];
    for(let i=0;i<2;i++){
      c.save();if(i){c.translate(24,0);c.scale(-1,1)}
      shape(3,ink,rows);
      shape(4,ruby,rows.slice(1,-1).map(([x,j])=>[x+1,Math.min(11,j-(j<=10?1:0))]));
      shape(4,red,[[4,8],[3,9],[2,10],[2,11],[2,11],[2,11],[2,11],[3,11],[4,11],[5,11],[6,11],[7,11],[8,11],[9,11]]);
      c.restore()
    }
    h(11,6,2,ink);
    shape(5,coral,[[4,8],[3,9],[3,10],[3,10],[3,10],[3,10],[4,9],[5,8]]);
    h(5,6,3,white);h(4,7,2,white);v(3,8,2,blush);h(15,5,4,blush);p(19,6,blush)
  }
  function star(){
    for(let i=0;i<2;i++){
      c.save();if(i){c.translate(24,0);c.scale(-1,1)}
      const steps=[[11,11],[10,11],[10,11],[9,11],[9,11],[8,11],[5,11],[1,11],[1,11],[2,11],[3,11],[4,11],[5,11],[6,11],[6,11],[6,11],[5,11],[5,10],[5,8],[4,6],[4,5]];
      shape(1,ink,steps);
      shape(2,ochre,[[11,11],[11,11],[10,11],[10,11],[9,11],[9,11],[6,11],[3,11],[4,11],[5,11],[6,11],[7,11],[7,11],[7,11],[7,11],[6,10],[6,8],[6,6]]);
      shape(2,gold,[[11,11],[11,11],[10,11],[10,11],[9,11],[9,11],[6,11],[3,11],[4,11],[5,11],[6,11],[7,11],[7,11],[7,11],[6,9],[6,7]]);
      c.restore()
    }
    shape(3,yellow,[[11,11],[10,11],[10,11],[9,11],[9,11],[6,12],[3,13],[4,13],[5,12],[6,12],[7,11],[7,10],[7,9],[7,8]]);
    h(5,9,5,white);h(9,8,2,white);v(11,5,2,white);p(17,10,yellow)
  }
  function sun(){
    for(let i=0;i<4;i++){c.save();c.translate(12,12);c.rotate(i*Math.PI/2);r(-1,-12,2,4,ochre);r(-1,-12,1,3,gold);r(-9,-9,2,2,ochre);r(-8,-8,2,2,gold);c.restore()}
    disk(5,5,14,14,ink);disk(6,6,12,12,ochre);disk(6,6,12,11,gold);disk(7,6,10,10,yellow);
    h(9,8,3,white);h(8,9,2,white);p(8,10,white)
  }
  function moon(){
    const o=[[8,13],[6,13],[5,12],[4,11],[3,11],[3,11],[2,11],[2,12],[2,12],[2,13],[2,14],[2,16],[3,21],[3,21],[4,20],[5,19],[6,18],[8,16],[10,14]];
    shape(3,ink,o);shape(4,gold,o.slice(1,-1).map(([a,b])=>[a+1,b-1]));
    shape(4,yellow,[[8,11],[6,10],[5,10],[4,10],[4,10],[3,10],[3,11],[3,11],[3,12],[3,13],[4,14],[5,16],[6,19],[8,17],[10,15]]);
    h(7,6,3,white);v(5,8,3,white);shine(18,5,ochre);shine(17,4,yellow);shine(20,10,white)
  }
  function bell(){
    box(1,17,22,5,ink);r(2,18,20,3,deep);r(3,18,18,1,slate);
    r(10,5,4,4,ink);box(8,3,8,4,ink);r(9,4,6,2,red);h(10,4,3,blush);
    disk(3,7,18,16,ink);disk(4,8,16,15,ochre);disk(4,8,14,15,gold);disk(5,8,11,15,yellow);
    r(2,15,20,7,ink);r(3,16,18,2,gold);h(3,16,9,yellow);r(2,19,20,2,blue);h(4,19,8,slate);r(10,21,4,3,ink);h(11,22,2,gold);
    h(8,10,3,white);h(7,11,2,white);v(6,12,2,white)
  }
  function mug(){
    for(let x of [8,13]){v(x,1,2,wood);v(x-1,3,2,wood);h(x-1,5,2,wood);v(x+1,1,2,white);v(x,3,2,white)}
    disk(0,16,24,7,ink);disk(1,17,22,5,peach);disk(1,17,22,4,white);
    box(4,7,16,14,ink,3);box(5,8,14,12,jade,2);box(5,8,12,11,mint,2);
    v(7,12,5,white);h(6,17,11,jade);h(8,18,7,'#25625a');
    disk(4,6,16,7,ink);disk(5,7,14,5,white);disk(6,8,12,4,jade);disk(7,9,10,3,leaf);h(9,9,4,lime);p(8,10,lime);
    h(11,14,3,jade);v(12,13,3,jade)
  }
  const icons={menu(){globalThis.dishArt(c,12,13,0);shine(3,5,ochre);shine(2,4,yellow);shine(21,4,white)},build:facade,book:recipeBook,guests(){catFace(2,3)},ledger,quest,coin(){coin(3,2)},heart,star,sun,moon,bell,tea:mug};
  globalThis.iconArt=function(ctx,x,y,type){
    start(ctx,x-12,y-12);if(icons[type])icons[type]();c.restore()
  };
  // Furniture occupies one 32-wide tile. Feet are on row 47.
  function cabinet(y=31){
    box(3,y,26,47-y,ink);r(4,y+2,24,44-y,wood);
    r(5,45,3,3,ink);r(24,45,3,3,ink);
    for(let x of [5,17]){
      r(x,y+3,10,42-y,dark);r(x+1,y+4,8,40-y,oak);h(x+1,y+4,8,wood);v(x+8,y+5,39-y,wood);
      v(x+2,y+5,39-y,pine);
      r(x===5?12:18,y+6,2,3,ink);p(x===5?12:18,y+6,gold)
    }
    box(2,y-2,28,6,ink);box(3,y-1,26,4,oak);h(4,y-1,24,pine);h(3,y+2,26,wood);h(6,y,18,pine);
    h(4,45,23,oak)
  }
  function stool(){
    for(let x of [6,22]){
      r(x,36,4,11,ink);v(x+1,38,8,oak);v(x+2,39,7,wood)
    }
    r(9,42,14,3,dark);h(10,43,12,oak);h(9,44,14,ink);
    r(14,38,4,10,ink);r(15,40,2,7,wood);v(15,44,3,oak);
    disk(5,31,22,12,ink);disk(6,32,20,10,wood);disk(6,32,20,9,gold);disk(5,31,22,10,ink);disk(6,32,20,8,'#80472c');disk(6,32,19,7,'#b97437');disk(7,32,17,5,'#ebac4e');h(10,33,7,'#ffde88');h(8,34,3,peach);p(18,33,'#ffcf6e');
    h(10,38,6,'#dca049')
  }
  function luckyCat(t){
    box(2,39,28,9,ink,3);box(3,40,26,7,ruby,2);box(3,40,25,5,red,2);h(6,44,19,coral);h(8,46,14,gold);h(4,43,3,gold);h(24,43,4,gold);
    box(7,23,18,20,ink,3);box(8,24,16,18,peach,3);box(8,24,14,17,white,3);
    box(8,38,7,5,ink);box(9,38,5,4,white);v(11,40,2,peach);
    box(17,38,7,5,ink);box(18,38,5,4,white);v(20,40,2,peach);
    box(4,25,7,12,ink,2);box(5,25,5,11,white);
    box(21,20,7,16,ink,2);box(22,21,5,14,white);r(22,29,3,2,oak);
    let y=16+Math.floor((1+Math.sin(t*4))*1.5);
    box(22,y,8,10,ink,2);box(23,y+1,6,8,peach,2);box(23,y+1,5,6,white);v(25,y+1,3,peach);v(27,y+1,3,peach);
    disk(9,26,14,6,ink);disk(10,27,12,4,red);disk(12,28,7,6,dark);disk(13,28,5,5,gold);h(14,29,3,yellow);
    catFace(5,12);
    disk(10,32,11,10,ink);disk(11,33,9,8,ochre);disk(11,33,8,7,gold);h(13,33,4,yellow);v(12,35,3,yellow);h(14,35,4,dark);h(14,37,4,dark);h(14,39,4,dark);
    box(6,31,7,6,ink);box(7,31,5,5,white);h(10,33,2,peach);
    if(Math.sin(t*3)>.25)shine(4,11,yellow)
  }
  function planter(a,b,d){
    r(10,45,12,3,ink);h(11,46,10,d);
    box(6,34,20,12,ink,3);box(7,35,18,10,a,3);box(7,35,15,9,b,2);
    r(8,37,16,2,a);v(10,39,5,d);h(9,39,8,d);h(11,43,9,a);h(12,44,8,b);
    disk(4,31,24,9,ink);disk(5,32,22,7,a);disk(5,32,22,6,d);disk(6,32,20,5,ink);disk(8,33,16,3,dark);h(8,37,5,white)
  }
  function bamboo(){
    planter('#285369','#598399','#cce9de');
    const shade='#214e42',stem='#498437';
    for(let [x,y] of [[10,9],[18,12],[14,3]]){
      r(x,y,4,36-y,shade);r(x+1,y,2,35-y,stem);v(x+1,y+1,34-y,leaf);
      for(let k=y+4;k<34;k+=7){h(x,k,4,shade);h(x+1,k-1,2,lime)}
    }
    for(let [x,y,sgn] of [[10,11,-1],[19,13,1],[11,21,-1],[21,22,1],[15,6,-1],[16,5,1],[13,17,1],[19,28,-1]]){
      c.save();c.translate(x,y);c.scale(sgn,1);
      shape(-4,shade,[[6,8],[4,8],[3,7],[2,6],[0,5],[2,7],[4,8],[5,9],[6,9],[7,9],[9,9]]);
      shape(-3,stem,[[5,7],[4,6],[3,6],[1,4],[3,6],[4,7],[6,8],[7,8],[8,8]]);
      h(5,-3,3,lime);h(3,-2,3,leaf);h(2,-1,2,leaf);h(4,1,3,leaf);h(6,2,2,leaf);p(8,3,lime);
      shape(1,shade,[[1,3],[1,4],[2,4],[3,5],[3,5],[4,5],[5,5]]);
      v(2,2,2,leaf);v(3,3,2,stem);v(4,4,2,stem);
      c.restore()
    }
    h(11,35,3,stem);h(15,34,6,stem);p(20,35,leaf)
  }
  function sakura(){
    planter('#733448','#bb535e','#ffbe8d');
    // Twisting trunk, crooks and blossom tufts.
    shape(10,ink,[[18,20],[18,20],[17,20],[16,19],[15,19],[13,18],[12,17],[11,15],[10,15],[9,14],[9,14],[9,14],[9,14],[10,15],[11,16],[12,17],[13,18],[14,19],[15,20],[15,20],[15,20],[15,20],[14,19],[13,19],[11,20],[10,21]]);
    shape(13,wood,[[17,18],[16,17],[14,16],[13,15],[12,14],[11,13],[10,12],[10,12],[10,12],[10,12],[11,13],[12,14],[13,15],[14,16],[15,17],[16,17],[16,18],[16,18],[16,18],[15,17],[14,17],[12,18]]);
    for(let i=0;i<11;i++){r(6+i,17+i,3,3,dark);r(13+i,26-i,3,3,dark);p(6+i,17+i,oak);p(14+i,26-i,wood)}
    v(10,20,3,oak);v(16,30,3,oak);h(13,34,6,wood);h(9,35,5,jade);h(19,35,4,leaf);
    for(let [x,y] of [[1,12],[6,8],[15,6],[21,12],[16,16],[9,2],[4,15],[21,17],[14,3],[9,10]]){
      box(x,y+2,10,6,'#812f59',2);box(x+1,y,8,9,'#9f3355',2);
      box(x+1,y+1,8,7,'#ec537b');box(x,y+2,8,4,'#f66a92');box(x+2,y,6,6,'#ff93ae');h(x+1,y+2,3,'#ffd3d2');h(x+3,y+1,3,'#ffc2c4');
      p(x+2,y+3,white);p(x+7,y+4,cream);h(x+4,y+6,2,'#ff9bb0');p(x+5,y+4,'#ff648d')
    }
    spots('#f880ac',[[5,26],[8,32],[21,30],[25,28],[28,5],[2,6],[14,29]]);h(23,32,2,'#ffd7e1')
  }
  function aquarium(t){
    cabinet(34);
    box(1,9,30,26,ink);r(2,10,28,24,deep);r(3,11,26,21,'#217bb1');r(3,12,26,13,'#28a8cb');r(3,12,26,6,'#40c8d8');h(3,12,26,'#8bf4e8');h(6,13,8,white);h(19,13,5,mint);
    r(3,30,26,2,pine);h(4,29,6,oak);h(19,29,10,oak);h(7,30,5,peach);h(20,30,3,pale);
    for(let x of [5,8,10,21,23,26]){let y=20+(x*31)%9;v(x,y,30-y,jade);v(x+1,y+2,28-y,leaf);v(x-1,y+3,3,leaf);v(x,y,3,lime)}
    for(let [x,y] of [[11,29],[16,30],[23,28],[6,28]]){box(x-1,y-1,5,3,blue);h(x,y-1,3,slate);h(x,y-1,2,mint)}
    for(let i=0;i<2;i++){
      const a=t*.75+i*3.14,sgn=Math.cos(a)>0?1:-1;
      c.save();c.translate(16+Math.round(7*Math.sin(a)),18+i*5+Math.round(Math.sin(a*2)));c.scale(sgn,1);
      box(-3,-2,7,5,'#194361',2);box(-3,-1,7,3,i?yellow:coral);v(-4,-1,3,i?coral:gold);v(-5,-2,5,i?red:coral);v(-2,-1,3,white);p(2,-1,ink);h(-1,1,3,cream);v(0,-2,3,i?coral:white);c.restore()
    }
    for(let i=0;i<4;i++)p(7+15*(i%2)+Math.round(Math.sin(t+i)),28-((i*5+Math.floor(t*5))%15),white);
    h(3,10,26,slate);h(3,33,26,blue);h(6,10,12,mint);v(4,14,7,mint);v(4,14,3,white);p(4,22,mint);v(27,21,6,mint)
  }
  function lantern(t){
    const lit=Math.sin(3*t)>0?yellow:pale;
    box(4,41,24,7,ink,2);box(5,42,22,5,blue);r(6,42,19,3,slate);h(7,42,16,mint);
    box(7,38,18,6,ink);r(8,39,16,4,slate);r(20,39,4,4,blue);h(9,39,10,mint);
    r(11,28,10,12,ink);r(12,29,8,10,blue);r(12,31,5,8,slate);v(13,32,6,mint);h(12,31,8,blue);
    box(6,25,20,6,ink,2);r(7,26,18,3,blue);h(8,27,13,slate);h(9,28,8,mint);
    r(8,15,16,13,ink);r(9,16,14,10,ochre);r(10,17,12,9,gold);r(11,18,10,7,lit);r(12,20,8,3,white);
    for(let x of [11,15,19])v(x,17,9,wood);
    h(9,21,14,dark);
    shape(7,ink,[[13,18],[12,19],[11,20],[10,21],[9,22],[7,24],[5,26],[2,29],[2,29],[3,28],[6,25],[9,22]]);
    shape(8,blue,[[13,18],[12,19],[11,20],[10,21],[8,23],[6,25],[5,26],[3,28],[4,27],[7,24]]);
    shape(9,slate,[[12,17],[11,17],[10,17],[8,18],[7,18],[5,18],[4,26]]);
    h(6,14,9,mint);h(10,12,5,mint);h(12,10,4,mint);h(6,16,17,deep);h(5,15,5,leaf);h(8,14,4,jade);
    disk(12,2,8,8,ink);disk(13,3,6,6,blue);disk(13,3,5,5,slate);h(14,4,3,mint);r(15,0,2,4,ink)
  }
  function dispenser(){
    cabinet(35);
    box(5,8,22,27,ink);box(6,9,20,25,'#326051');r(7,10,16,23,jade);r(7,12,15,8,cream);
    r(10,21,12,12,ink);r(11,22,10,9,blue);h(11,31,10,slate);h(12,32,8,mint);
    r(14,21,4,4,ink);r(15,21,2,3,slate);p(15,25,'#5cdabc');
    box(12,26,8,6,deep);r(13,27,6,4,white);h(13,27,6,leaf);v(18,28,3,mint);h(13,30,6,'#8fc797');
    v(8,21,11,mint);v(23,19,13,'#327460');r(23,14,2,3,ink);h(23,14,2,gold);p(24,18,leaf);
    box(4,5,24,7,ink,2);box(5,6,22,5,leaf);h(6,6,19,lime);h(6,10,20,jade);
    h(10,8,11,lime);h(7,9,4,white);v(8,14,5,peach);
    shape(13,jade,[[16,19],[15,19],[14,18],[13,17],[13,16],[12,14]]);
    h(16,14,3,leaf);h(15,15,2,leaf);h(14,16,2,leaf);h(11,15,2,leaf);h(12,16,2,jade)
  }
  function till(){
    cabinet(35);
    box(5,28,22,7,ink);r(6,29,20,5,blue);h(6,29,20,slate);h(7,31,17,deep);h(13,33,6,mint);p(23,33,leaf);
    box(6,19,20,12,ink,2);box(7,20,18,10,peach);r(7,21,17,8,cream);
    box(7,11,17,12,ink);r(8,12,15,10,peach);r(8,12,14,9,white);r(9,13,12,7,deep);
    h(10,14,10,blue);v(10,15,3,blue);h(12,16,2,leaf);v(15,15,4,leaf);box(17,15,3,4,lime);v(18,16,2,deep);
    for(let y of [24,26,28])for(let x of [9,12,15,18,21])h(x,y,2,x===21?red:x===18?jade:blue);
    r(6,15,2,5,cream);h(6,14,2,ink);h(6,20,2,dark);h(8,30,14,wood)
  }
  function arcade(){
    box(4,4,24,44,ink,2);box(5,5,22,42,ruby);r(5,6,20,39,red);v(6,7,37,blush);
    r(6,10,20,18,ink);r(7,11,18,16,blue);r(7,11,18,10,slate);h(8,11,15,mint);
    for(let [x,y,a] of [[9,16,leaf],[15,14,gold],[19,17,coral],[12,18,'#cb65ba'],[7,21,coral],[13,21,'#3acdeb'],[19,21,yellow]]){
      box(x,y,6,6,ink);box(x+1,y+1,4,4,white);r(x+1,y+3,4,2,a);p(x+1,y+2,peach)
    }
    v(8,13,5,white);v(9,12,3,mint);p(8,19,mint);v(23,17,5,mint);
    h(6,6,19,coral);h(9,7,13,pale);h(11,8,9,yellow);h(7,28,18,coral);
    disk(9,29,10,9,ink);disk(10,30,8,7,slate);disk(10,30,7,6,white);r(10,32,8,3,blue);h(11,32,6,mint);
    r(21,30,3,7,ink);v(21,30,6,slate);v(23,30,6,white);
    box(8,38,16,8,ink);r(9,39,14,6,ruby);r(10,40,12,4,deep);h(10,40,12,ink);h(10,44,12,wood);h(6,46,18,coral)
  }
  function drum(){
    for(let i=0;i<12;i++){
      r(5+i,45-i,5,3,ink);r(22-i,45-i,5,3,ink);r(6+i,45-i,3,2,wood);r(23-i,45-i,3,2,wood)
    }
    for(let i=0;i<7;i++){h(7+i,46-i,2,oak);h(23-i,46-i,2,wood)}
    r(4,35,24,5,ink);r(5,36,22,3,wood);h(5,36,22,oak);p(8,37,gold);p(23,37,gold);
    disk(2,12,28,26,ink);r(3,21,26,9,ink);disk(3,13,26,24,ruby);r(4,21,24,9,ruby);disk(3,14,26,20,red);
    for(let x of [5,9,13,18,22,26]){let y=36-Math.round((x-16)**2/30);v(x,21,y-21,ink);p(x,y-2,gold);v(x+1,23,y-25,coral)}
    disk(2,9,28,20,ink);disk(3,10,26,18,wood);disk(4,10,24,17,dark);disk(5,11,22,15,pine);disk(5,11,21,14,cream);
    disk(8,12,12,6,white);disk(10,15,12,8,red);disk(11,15,9,6,coral);
    for(let [x,y] of [[4,19],[6,23],[10,26],[16,27],[22,26],[25,23],[27,19]])p(x,y,yellow);
    for(let i=0;i<9;i++){r(8+i,11+i,3,2,wood);r(23-i,10+i,3,2,wood);h(8+i,11+i,2,pine);h(23-i,10+i,2,pine)}
  }
  function shelf(){
    box(2,4,28,43,ink);r(3,5,26,41,dark);r(5,6,22,38,'#5a3030');r(6,10,20,32,'#783b36');
    for(let x of [3,27]){r(x,6,2,39,wood);v(x,6,38,oak);r(x,45,2,3,ink)}
    for(let y of [5,18,31,44]){
      box(1,y-1,30,4,ink);r(2,y,28,2,wood);h(2,y,27,oak);h(3,y,15,pine)
    }
    for(let [x,y,a,b] of [[6,16,jade,leaf],[12,16,blue,mint],[18,16,ruby,red],[8,29,blue,slate],[19,42,jade,lime]]){
      r(x+1,y-8,3,5,ink);box(x,y-5,5,6,ink);r(x+1,y-4,3,5,a);v(x+2,y-7,3,b);h(x+1,y-8,3,gold);v(x+1,y-4,3,b);r(x+1,y-3,3,3,cream);v(x+2,y-3,2,ruby)
    }
    for(let [x,y] of [[15,30],[6,43]]){
      for(let i=0;i<4;i++){box(x,y-i*2-3,11,4,deep);h(x+1,y-i*2-2,9,cream);h(x+2,y-i*2-1,7,mint)}
      h(x+2,y-8,7,white)
    }
  }
  const props={bamboo,cat:luckyCat,tea:dispenser,tank:aquarium,sakura,lamp:lantern,arcade,drum,till,shelf,stool};
  globalThis.propArt=function(ctx,x,y,type,t=0){
    start(ctx,x-16,y-48);if(props[type])props[type](t);c.restore()
  };
})();
