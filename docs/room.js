// Small Spring • A hand-pixelled tile set, drawn once in world coordinates.
function room(ctx,theme=0,night=false,shopName='小春寿司',curtain=theme,bounds={mask:2},lot=bounds,margin=0){
  // Every plot, building and decoration keeps the same door at world x=320.
  const built=bounds.mask??2, held=(lot.mask??built)|built;
  const has=(mask,c,j)=>c>=0&&c<4&&j>=0&&j<4&&!!(mask&(1<<(4*j+c)));
  const left=64,right=576,span=512,bottom=422;
  ctx.save();
  theme = [0,1,2].includes(+theme)?+theme:0;
  ctx.imageSmoothingEnabled=false;
  let seed=39816652;
  const rand=(n)=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)},
  pick=arr=>arr[rand(arr.length)],
  ink='#392132',dk='#52293a',wood='#874031',red='#d74c34',sun='#ffe795',
  r=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h)},
  p=(x,y,c)=>r(x,y,1,1,c),
  b=(x,y,w,h,c,e=ink)=>{r(x,y,w,h,e);r(x+1,y+1,w-2,h-2,c)},
  stepBox=(x,y,w,h,c,k=2)=>{r(x+k,y,w-k*2,h,c);r(x,y+k,w,h-2*k,c);if(k>1)r(x+1,y+1,w-2,h-2,c)},
  l=(x,y,a,d,c,w=1)=>{
    let n=Math.max(Math.abs(a-x),Math.abs(d-y),1);
    for(let i=0;i<=n;i++)r(x+(a-x)*i/n,y+(d-y)*i/n,w,w,c)
  },
  o=(x,y,a,d,c)=>{
    for(let j=-d;j<=d;j++){
      let i=Math.round(a*Math.sqrt(1-j*j/((d+.25)*(d+.25))));
      r(x-i,y+j,i*2+1,1,c);
    }
  },
  glow=(x,y,size,rgba)=>{
    let g=ctx.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0,rgba);g.addColorStop(1,'rgba(255,157,58,0)');r(x-size,y-size,size*2,size*2,g);
  };
  // Eleven-pixel sign calligraphy, seven-pixel hanging paper menus.
  const kanji={
    '茶':['...#...#...','###########','...#...#...','.....#.....','...##.##...','.##.....##.','#....#....#','..#######..','.....#.....','..#..#..#..','.#...#...#.','.....#.....'],
    'め':['....#..','.#..#..','.#.###.','###..##','#.##..#','#.##..#','.##..#.'],
    'ん':['..#....','..#....','.#.....','.#.#...','.##.#..','#...#.#','#....#.'],
    'ー':['...#...','...#...','...#...','...#...','...#...','...#...','...#...'],
    '小':['.....#.....','.....##....','.....#.....','..#..#..#..','..#..#..##.','.##..#...#.','.##..#...##','##...#....#','#....#.....','...###.....','....#......'],
    '春':['.....#.....','.#########.','....#......','..#######..','...#...#...','###########','.##.....##.','###########','..#.....#..','..#######..','..#.....#..','..#######..'],
    '寿':['.....#.....','.#########.','....#......','..#######..','....#......','###########','...#...#...','..########.','.##.#..#...','##..##.#...','#......#...','.....###...'],
    '司':['##########.','.........##','.#######.#.','.........#.','.#######.#.','.#.....#.#.','.#.....#.#.','.#######.#.','.#.....#.#.','.........#.','.......###.','........#..'],
    'す':['....#..','#######','....#..','..###..','..#.#..','...##..','..##...'],
    'し':['.#.....','.#.....','.#.....','.#.....','.#....#','.#...##','..###..'],
    'え':['..###..','.......','.#####.','...##..','..###..','.##.#..','#...###'],
    'び':['.....#.','###..#.', '..#.#..','.#..##.','.#..#.#','.#..#..','..##...'],
    'い':['.......','#...#..','#....#.','#....#.','#....#.','##.#...','.##....'],
    'く':['....#..','...#...','..#....','.#.....','..#....','...#...','....#..'],
    'ら':['.####..','.......','.#.....','.#.###.','.##...#','......#','...###.'],
    'ま':['...#...','.#####.','...#...','.#####.','...#...','.####..','.###.#.'],
    'ぐ':['....#.#','...#..#','..#....','.#.....','..#....','...#...','....#..'],
    'ろ':['.#####.','....#..','...#...','..####.','.#....#','......#','..####.'],
    'た':['..#....','####...','..#.###','.#.....','.#..#..','#...#..','#....##'],
    'ご':['.....##','.###...','...#...','.......','.#.....','.#.....','..####.'],
    'う':['..###..','.......','.####..','.....#.','.....#.','....#..','..##...'],
    'に':['.......','.#.###.','.#.....','.#.....','.#.#...','.#.#...','.#..###'],
    'あ':['..#....','.#####.','..#.#..','.#####.','#.#.#.#','#.##..#','.##..#.'],
    'じ':['.#..#.#','.#..#.#','.#.....','.#.....','.#....#','.#...##','..###..']
  };
  function glyph(ch,x,y,c,s=1){kanji[ch].forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='#')r(x+i*s,y+j*s,s,s,c)}))}
  function sakura(x,y,c,k=1){
    [[0,-2],[-2,0],[2,0],[-1,2],[1,2]].forEach(([a,d])=>r(x+a*k,y+d*k,2*k,2*k,c));
    r(x,y,2*k,2*k,'#ffc867')
  }
  function floor(){
    const [a,stitch,edge,light]=[
      [['#f2b273','#f4b975','#f5bc7b','#f7bf7c','#f5b678','#f9c47f'],'#d9935a','#e49f61','#ffce88'],
      [['#f4b399','#f7bea0','#fcbda5','#ffcaad','#f9bea3','#ffcdaf'],'#d58b75','#e4a08a','#ffd6b0'],
      [['#ad7a65','#bd866b','#bf8a73','#c48c76','#b87d6c','#c38e77'],'#87554e','#986254','#dca280']
    ][theme]||[null];
    r(left,102,span,320,stitch);
    for(let row=0;row<32;row++){
      const y=102+row*10;
      for(let x=left;x<right;){
        let w=Math.min(right-x,x===left?14+rand(50):46+rand(28));
        if(x+w>right-15)w=right-x;
        const base=pick(a);
        r(x,y,w-1,9,base);r(x,y,w-1,1,light);r(x+w-1,y+1,1,8,edge);
        for(let i=0;i<3;i++){
          let d=1+rand(6),u=x+rand(w-10);
          r(u,y+d,4+rand(Math.min(22,x+w-u-4)),1,i? '#ad592717':'#fff9bd42')
        }
        if(rand(5)===1){
          let u=x+rand(w-15),d=y+3+rand(3);
          r(u,d,4,1,'#ac512324');r(u+4,d-1,5,1,'#ac512324');r(u+9,d,5,1,'#ac512324');r(u+5,d+1,3,1,'#ac512320')
        }
        if(rand(2))p(x+2,y+7,edge);
        x+=w;
      }
    }
  }
  function floorEdges(w,e,n,s){
    for(const [pad,c] of [[12,'#893c311a'],[6,'#69293322'],[2,'#50253740']]){
      if(w)r(left,102,pad,320,c);
      if(e)r(right-pad,102,pad,320,c);
      if(n)r(left,102,span,pad,c);
      if(s)r(left,bottom-pad,span,pad,c)
    }
    if(n)for(let x of [116,524]){
      for(let j=0;j<42;j++){
        const off=(x<320?1:-1)*Math.floor(j*.53);
        for(let i=-3;i<3;i++)r(x+off+i*12,102+j,10,1,'rgba(255,237,154,'+((42-j)*(night?.003:.007))+')')
      }
    }
    if(night)r(left,102,span,320,'#39143854')
  }
  function post(x,y,h,w=10){
    b(x,y,w,h,'#85422e');r(x+1,y+1,1,h-2,'#cf7440');r(x+3,y+1,2,h-2,'#a25430');r(x+w-3,y+1,2,h-2,'#633133');
    for(let j of [1,h-8]){
      b(x-1,y+j,w+2,7,'#67343a');r(x,y+j+1,w,1,'#a65d3b');r(x+1,y+j+1,1,4,'#d38044');p(x+4,y+j+3,sun);p(x+w-3,y+j+3,sun)
    }
  }
  function roof(x,y,w,h,t=0){
    // Separate cap and trough tiles. Each run ends in a rounded ceramic face.
    const a=t?['#442438','#793b38','#a65736','#ce7042','#ffb964']:['#252034','#393047','#4a465c','#64627c','#8f8da3'];
    r(x,y,w,h+1,a[0]);
    for(let j=0;j<h;j++){
      let k=(h-j-1)%10,d=Math.floor((h-j)/4);
      r(x+d,y+j,w-d*2,1,k===0?a[0]:k===1?a[1]:k===9?a[3]:a[2]);
      for(let i=0;i<w;i+=10){
        let q=x+i+Math.round(d*(1-2*i/w));
        r(q,y+j,6,1,a[0]);r(q+1,y+j,4,1,a[k<2?1:2]);
        if(k>0&&k<9)r(q+2,y+j,2,1,a[k<3?2:3]);
        if(k===8||k===6)r(q+2,y+j,1,1,a[4]);
      }
    }
    for(let i=0;i<w;i+=10){
      let q=x+i;
      stepBox(q,y+h-2,7,5,a[0],1);r(q+1,y+h-2,5,3,a[2]);r(q+2,y+h+1,3,1,a[1]);r(q+2,y+h-2,3,1,a[4]);p(q+3,y+h-1,a[0])
    }
  }
  function windowPanel(x){
    // Frosted paper lantern glow behind the deep red-brown shoji frames
    b(x-2,39,84,49,'#7c3730');r(x,42,80,42,'#482433');
    for(let i=0;i<10;i++){
      let q=x+1+i*8;
      for(let j=0;j<4;j++){
        let y=43+j*10;
        r(q,y,i===4?5:7,9,['#f69c57','#ffca6a','#ffdfa0','#ffe595'][j]);
        r(q,y+1,i===4?5:7,7,['#ffc067','#ffdf82','#fff3ad','#ffec99'][j]);
        r(q,y,1,9,'#fffbd58a');
      }
      r(q+6,43,1,40,'#be653baa');r(q+7,43,1,40,'#8e462e')
    }
    for(let j=0;j<4;j++)r(x,42+j*10,80,1,'#8b412b');
    r(x+38,42,4,42,'#692d2c');r(x+39,42,1,42,'#ad542d');
    b(x-4,83,88,6,'#b45a2e');r(x-3,84,86,1,'#ffb350');r(x-2,86,84,1,'#8d3f30');
    glow(x+40,65,49,night?'#ffb94566':'#ffb94522')
  }
  function menu(x){
    const labels=['まぐろ','えび','たまご','いくら','うに','あじ'];
    b(x-1,40,81,43,'#a95832');r(x,41,79,2,'#d17b36');
    for(let i=0;i<6;i++){
      let q=x+1+i*13,y=44+i%2;
      r(q+1,y+1,12,36,'#692936');b(q,y,12,36,'#ffe09c','#793636');
      r(q+1,y+1,10,1,'#fff3ba');r(q+1,y+2,1,32,'#fff3ba');
      r(q+10,y+1,1,34,'#df9847');r(q+1,y+34,9,1,'#eeae53');
      p(q+5,y+1,wood);p(q+6,y+1,wood);
      [...labels[i]].forEach((a,j)=>glyph(a,q+2,y+4+j*8,ink));
      r(q+3,y+29,6,4,'#c6412c');r(q+4,y+30,4,1,'#ff9b5b');p(q+5,y+31,'#ff9b5b')
    }
    b(x-3,81,85,4,'#833832');r(x-2,82,83,1,'#e28b3e')
  }
  function fuji(x){
    // Framed woodblock print with cloud bands, setting sun & Mt Fuji
    b(x-2,40,84,45,'#93482c');r(x-1,41,82,2,'#df873c');b(x+1,43,78,39,'#ffdd8e');b(x+4,46,72,33,'#b55232');
    for(let j=0;j<31;j++)r(x+5,47+j,70,1,['#ffcf91','#ffdf9b','#f5d59a','#f6bf87'][Math.min(3,j>>3)]);
    o(x+53,56,7,7,'#e94c34');r(x+47,54,13,4,'#f76033');
    for(let j=0;j<7;j++){
      let q=x+6+rand(48),y=50+rand(16);
      r(q,y,7+rand(10),1,'#fff4c8');r(q+3,y-1,8,1,'#fff4c8')
    }
    for(let j=0;j<17;j++){
      let d=x+32-2*j;
      r(Math.max(x+5,d),55+j,Math.min(67,8+4*j)-Math.max(0,x+5-d),1,'#344767');
      r(x+37-j,55+j,3+3*j,1,'#507899');
      if(j<8){
        r(x+32-2*j,55+j,8+j,1,'#fffbe1');
        r(x+40-j,55+j,3*j,1,'#ffeaca')
      }
    }
    for(let j=0;j<9;j++)l(x+19+j*4,61,x+15+j*5,64+rand(4),j<4?'#fffbe1':'#ffeaca');
    r(x+5,71,70,7,'#47898f');r(x+5,71,70,1,'#345562');
    for(let i=0;i<21;i++)r(x+6+rand(60),72+rand(6),3+rand(5),1,pick(['#bed9bb','#faeaac','#2d6070']));
    for(let i=0;i<17;i++){
      let q=rand(14),d=rand(5);
      r(x+5+q,70+d-Math.floor((14-q)/3),3,3,'#33424a');r(x+72-q,68+d-Math.floor((14-q)/2),3,4,'#33424a')
    }
    r(x+8,49,4,5,red);p(x+10,51,sun);p(x+9,52,sun)
  }
  function lantern(x,y){
    r(x-1,31,2,y-29,ink);b(x-5,y,11,4,'#754135');b(x-5,y+25,11,4,'#4e2930');
    r(x-1,y+29,3,4,'#922832');r(x-1,y+29,1,4,'#ffae42');r(x-2,y+30,1,4,'#c03f2b');r(x+1,y+30,1,4,'#ed4b2c');
    r(x-3,y+28,7,1,'#ffb13d');glow(x,y+14,30,'#ff962b5e');
    for(let j=0;j<24;j++){
      let a=j<12?j:23-j,d=[4,6,7,8,8,9][a]||9;
      r(x-d,y+2+j,2*d+1,1,ink);
      if(a===0)continue;
      r(x-d+1,y+2+j,2*d-1,1,a<3?'#992639':'#cb2935');
      r(x-d+2,y+2+j,2*d-4,1,j%3===0?'#db3932':a<4?'#f44930':'#ff6738');
      if(j%3!==0){r(x-d+2,y+j+2,2,1,'#ff9b49');p(x+d-3,y+j+2,'#ff8846')}
    }
    glyph('す',x-3,y+6,'#511b27');glyph('し',x-3,y+15,'#511b27');
    r(x-4,y+1,9,1,'#cb7341');r(x-4,y+26,9,1,'#562337')
  }
  function doorway(){
    b(281,32,78,70,'#75412e');b(285,37,70,64,'#562c35');r(290,45,60,55,'#292336');
    // A glimpse of the street under the noren
    r(291,61,58,33,night?'#5a586e':'#d89272');
    for(let j=0;j<3;j++)for(let i=0;i<6;i++)r(291+i*10,78+j*5,9,4,night?'#8f7789':'#facb91');
    for(let x of [289,340]){
      b(x,57,11,38,'#8b462e');r(x+2,60,7,31,'#ef9940');r(x+5,60,1,32,'#8b462e');r(x+2,82,7,2,'#6a3031');r(x+2,87,7,1,'#6a3031')
    }
    r(286,94,68,2,'#ba6537');r(286,96,68,1,'#542730');r(286,98,68,2,'#e78c49');r(286,100,68,2,wood);
    const [c,s,t,z]=[['#273451','#445583','#6376a2','#1b243f'],['#ac3253','#dc5471','#ff8c9b','#852442'],['#205859','#359787','#6bc7a3','#153943']][curtain];
    // Four dyed cloth panels, fish on the outside and hand-drawn crests in the centre.
    b(278,41,84,4,wood);r(279,42,82,1,'#ffcb6c');
    for(let i=0;i<4;i++){
      let x=283+19*i,h=32+(i===1||i===2?-1:2);
      r(x,43,17,h+2,'#221d2f');r(x,43,17,h,c);
      r(x+1,43,14,h,s);r(x+3,43,2,h,t);r(x+11,43,1,h,c);
      r(x+13,43,2,h,c);r(x+16,43,1,h,z);
      r(x,44,17,3,c);r(x+2,42,4,6,s);r(x+10,42,4,6,s);r(x+3,42,1,6,t);
      r(x+1,42+h,15,1,c);r(x+1,40+h,15,1,'#fff0bf');
      let f='#fff4cd';
      if(i===1||i===2)glyph(i===1?'寿':'司',x+3,53,f);
      else {
        o(x+8,59,6,6,f);o(x+8,59,5,5,s);
        for(let j=0;j<8;j++){let d=i===0?j:7-j,k=[1,3,5,5,3,1,3,5][j];r(x+5+d,59-(k>>1),1,k,f)}
        p(x+(i===0?7:10),58,c)
      }
    }
    post(276,32,10+60,10);post(354,32,70,10)
  }
  function sign(){
    // Carved cedar, gilt edge, sakura medallions.
    stepBox(254,5,132,38,'#21192b',3);
    stepBox(255,5,130,35,'#ba592e',2);r(257,5,126,2,'#ffb250');r(256,8,1,29,'#ea8542');r(257,37,126,2,'#8d3829');
    stepBox(258,8,124,29,'#57252a',2);stepBox(259,9,122,27,'#ffc15a',2);stepBox(260,10,120,25,'#722b27',2);
    r(262,11,116,23,'#823328');
    for(let i=0;i<29;i++)r(263+rand(96),12+rand(21),6+rand(12),1,pick(['#893927','#7c2c26']));
    for(let x of [266,370]){
      r(x,17,3,3,'#ffe89d');r(x-3,20,3,3,'#ffe89d');r(x+3,20,3,3,'#ffe89d');
      r(x-2,23,3,3,'#ffe89d');r(x+2,23,3,3,'#ffe89d');r(x,20,3,3,'#ffc668');p(x+1,21,'#e86b39')
    }
    if(shopName!=='小春寿司'){
      ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='900 21px "Noto Serif CJK SC","Microsoft Yahei",serif';
      ctx.fillStyle='#481d28';ctx.fillText(shopName,321,23,94);
      ctx.fillStyle='#fff1bf';ctx.fillText(shopName,320,22,94);ctx.restore();return
    }
    ;[...'小春寿司'].forEach((a,j)=>{
      let x=273+j*24;
      glyph(a,x,12,'#481d28',2);glyph(a,x-1,11,'#fff1bf',2)
    })
  }
  function printPanel(x,fish){
    // Each new bay has a hand-painted luck motif in a gilt frame.
    b(x-22,41,45,44,'#ba6232');b(x-20,43,41,40,'#ffe090');b(x-18,45,37,36,fish?'#2e4e66':'#bf4133');
    r(x-21,42,43,1,'#ffc36a');r(x-20,82,40,1,'#71353a');
    if(fish){
      // Sea bream and seigaiha waves.
      for(let j=0;j<2;j++)for(let i=0;i<3;i++)for(let u=0;u<=5;u++){
        let xx=x-12+i*12,yy=76+j*4-Math.round(Math.sqrt(25-u*u)*.67);
        p(xx+u,yy,'#8ec9b9');p(xx-u,yy,'#8ec9b9');p(xx+u,yy+1,'#55868f');p(xx-u,yy+1,'#55868f')
      }
      o(x+7,54,6,6,'#facc6d');
      for(let i=0;i<7;i++){
        r(x+9+i,60-i,1,5+2*i,'#ed5b3d');
        if(i>2)r(x+9+i,60,1,1+i,'#2e4e66');
        r(x-6+i,51-i%2,2,5,'#e64830')
      }
      o(x-2,61,11,8,'#fc7040');o(x-3,64,10,5,'#ffaf67');o(x-3,66,8,3,'#ffdc8b');
      for(let i=-1;i<8;i+=3)for(let j=0;j<3;j++)r(x+i-j%2,56+j*3,2,1,'#ffd070');
      o(x-8,59,3,3,'#ffefb3');o(x-8,59,1,2,ink);p(x-9,58,'#ffffff');
      r(x-14,63,4,1,'#8d342f');r(x-2,62,4,2,red);r(x,64,5,2,red);
      p(x-14,54,'#fffed4');o(x-11,50,1,1,'#fffed4')
    }else{
      // Calico maneki-neko, waving its left paw.
      const white='#fff2c7',gold='#f68a38';
      o(x,62,15,15,'#e3613d');o(x-2,73,10,8,white);o(x+10,62,4,5,white);r(x+7,63,7,11,white);
      for(let k of [-1,1]){
        for(let j=0;j<7;j++)r(x-3+k*8-(k===1?6:0),49+j,j+1,1,white);
      }
      o(x-3,60,10,9,white);
      r(x-11,52,2,3,'#ff9071');r(x+4,52,2,3,'#ff9071');
      o(x-7,54,3,2,gold);o(x+1,54,2,2,'#725043');
      for(let q of [-8,2]){r(x+q-1,59,3,1,ink);p(x+q-2,60,ink);p(x+q+2,60,ink);r(x+q-1,62,3,1,'#ef895f')}
      p(x-3,62,red);p(x-3,63,ink);r(x-5,64,2,1,ink);r(x-2,64,2,1,ink);
      r(x-10,68,16,3,'#d82b27');o(x-2,71,3,3,'#9c562e');o(x-2,71,2,2,'#ffcc4b');p(x-2,72,ink);
      r(x+8,59,5,1,'#e2ac7d');p(x+9,61,gold);p(x+11,61,gold);r(x+8,66,6,2,gold);
      r(x-10,77,15,2,'#ebb163');r(x-10,79,15,1,'#fce395')
    }
  }
  function roundWindow(x){
    // Circular shoji break up the prints in each new wing.
    o(x,63,22,22,ink);o(x,63,21,21,'#8d3b2b');o(x,63,19,19,'#d58037');o(x,63,18,18,'#642935');
    for(let j=-17;j<=17;j++){
      let v=Math.round(Math.sqrt(17*17-j*j));
      r(x-v,63+j,v*2+1,1,j%8===0?'#a15229':j<-5?'#ffb34d':j<6?'#ffdf80':'#fff5ae');
      for(let i=-16;i<=16;i+=8)if(Math.abs(i)<=v)p(x+i,63+j,'#9c472c');
    }
    b(x-23,83,47,6,'#b45a2e');r(x-22,84,45,1,'#ffb350');r(x-21,86,43,1,'#8d3f30');
    glow(x,64,32,night?'#ffb94566':'#ffb94522')
  }
  function back(index){
    r(53,22,534,80,ink);
    for(let x=54;x<586;x+=7){
      r(x,29,6,71,pick(['#a85331','#ae5431','#9f4a31']));r(x,32,1,67,'#cf7137');r(x+5,32,1,67,'#89382b')
    }
    b(54,30,532,61,'#f1ad57');
    for(let x=56;x<585;x+=4){r(x,35,3,52,'#e3934b');r(x,35,1,52,'#d88142')}
    b(54,85,532,6,'#9b4a2b');r(54,86,532,2,'#ef8c43');
    b(54,97,532,5,'#75312a');r(54,98,532,1,'#d97536');
    for(let x of [57,161,260,370,469,573])post(x,30,72);
    windowPanel(77);windowPanel(483);menu(178);fuji(382);
    const lights=[73,167,271,369,473,567];
    if(index===1)doorway();
    else if(index%2)roundWindow(320);
    else printPanel(320,index%3===0);
    b(48,25,544,15,'#8f4028');r(49,34,542,2,'#ed8440');r(49,38,542,1,'#e99842');
    for(let x=48;x<590;x+=16){b(x,22,9,11,wood);r(x+1,29,7,2,'#c65b2c');p(x+4,29,'#fab245')}
    for(let x of lights)lantern(x,x===271||x===369?44:42);
    roof(42,-9,554,35);
    if(index===1)sign();
    if(night){r(56,29,528,73,'#3415382a');for(let x of lights)glow(x,58,36,'#ff994448')}
  }
  function rails(w,e,s){
    // Chest-high cutaway rails: shadowed inside, worn brass post caps.
    function cap(x,y){
      b(x-1,y-1,14,14,'#7a382d');b(x,y,12,10,'#cd6e36');r(x+1,y+1,10,1,'#ee9953');
      b(x+2,y+2,8,6,'#9e5031','#a25734');r(x+3,y+3,6,3,'#bf6434');r(x+5,y+4,2,1,'#e29946')
    }
    for(let x of [52,576]){
      if((x<64&&!w)||(x>=64&&!e))continue;
      r(x,94,12,336,ink);r(x+2,95,8,332,'#753328');r(x+3,96,6,328,'#b7592e');r(x+3,96,1,324,'#e99745');r(x+5,96,2,326,'#c96e33');
      for(let y=100;y<421;y+=44)cap(x+(x<300?-1:1),y)
    }
    if(!s)return;
    ctx.save();ctx.translate(0,100);
    r(49,322,542,30,ink);r(50,323,540,28,'#82402c');
    for(let x=53;x<582;x+=6){r(x,331,4,18,'#9d492e');r(x,331,1,18,'#bf6130')}
    for(let y of [329,345]){b(51,y,538,5,'#713027');r(52,y+1,536,1,'#df7d3a')}
    b(49,322,542,9,'#b85c2f');r(50,323,540,1,'#f89c47');r(50,326,540,1,'#c36a32');r(50,328,540,2,'#783228');
    let count=10;
    for(let i=0;i<=count;i++){let x=52+Math.round(i*(524)/count);post(x,326,26,12);cap(x,322)}
    r(49,350,542,3,ink);r(51,350,538,1,'#894237');
    r(50,353,541,5,'#41324755');ctx.restore()
  }
  function tuft(x,y,size,c){
    // Broken-edged leaf bunches.
    const k=Math.max(2,Math.round(size*.66));
    o(x,y,size,k,c);
    for(let j=0;j<size*2;j++){
      let f=rand(64)*.098175;
      let w=1+rand(2+Math.round(size*.25)),h=1+rand(2+Math.round(size*.2));
      r(x+Math.sin(f)*size-w/2,y+Math.cos(f)*k-h/2,w,h,c)
    }
  }
  // Reuse a handful of seeded sprite variants, so a shop refit never has to
  // repaint thousands of leaves. The fallback also handles bare 2D contexts.
  const art=room._garden||(room._garden=Object.create(null));
  function layer(w,h){
    if(!ctx.drawImage)return null;
    if(typeof document!=='undefined'&&document.createElement){
      const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
      return canvas.getContext&&canvas.getContext('2d')?canvas:null
    }
    if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h);
    if(ctx.canvas&&ctx.canvas.getContext)return new ctx.canvas.constructor(w,h);
    return null
  }
  function stamp(key,x,y,w,h,dx,dy,paint){
    if(!(key in art)){
      let tile=layer(w,h);
      if(tile){
        let main=ctx,start=seed;
        seed=7305;for(let i=0;i<key.length;i++)seed=(seed*31+key.charCodeAt(i))>>>0;
        ctx=tile.getContext('2d');paint(dx,dy);
        ctx=main;seed=start
      }
      art[key]=tile
    }
    if(art[key])ctx.drawImage(art[key],x-dx,y-dy);else paint(x,y)
  }
  function bush(x,y,u=9,flower=false){
    stamp('b'+u+'-'+Number(flower)+'-'+rand(2),x,y,48,40,24,22,(a,d)=>leaves(a,d,u,flower))
  }
  function cherry(x,y,flip=1){
    stamp('c'+flip+'-'+rand(3),x,y,122,117,61,106,(a,d)=>tree(a,d,flip))
  }
  function leaves(x,y,u,flower){
    const a=['#334344','#38705b','#659149','#9eb94c','#d3d96c'];
    tuft(x,y,u+1,a[0]);tuft(x,y-2,u,a[1]);tuft(x-1,y-3,u-1,a[2]);tuft(x-1,y-u*.35-3,Math.floor(u*.55),a[3]);
    for(let j=0;j<u+1;j++){
      let q=x-u+rand(2*u),d=y-2-rand(u*.6);
      r(q,d,2+rand(2),1,pick([a[1],a[3],a[3],a[4]]))
    }
    if(flower)for(let j=0;j<Math.ceil(u*.36);j++){
      let q=x-u+rand(2*u),d=y-4-rand(u*.4);r(q,d,3,2,'#de5d58');r(q,d,2,1,'#ffe08b');p(q+1,d-1,'#fffac1')
    }
  }
  function blossom(x,y,u){
    // Offset planes are deliberately warm in sunlight and mauve in shadow.
    const c=['#653c53','#95475e','#c96376','#ec8e93','#ffaeaa','#ffd2ba','#ffe1cc'];
    tuft(x,y,u+1,c[0]);tuft(x,y-2,u,c[1]);tuft(x-2,y-5,u-1,c[2]);
    const groups=6+Math.round(u*.4);
    for(let j=0;j<groups;j++){
      let dx=-u+3+rand(2*u-6),dy=Math.floor(Math.sqrt(u*u-dx*dx)*.58);
      let xx=x+dx,yy=y+dy-Math.round((dy*2)*j/groups)-5;
      let k=3+rand(2+Math.floor(u*.26)),f=j>groups*.43?4:3;
      tuft(xx,yy+1,k,c[f-1]);tuft(xx-1,yy-1,k,c[f]);tuft(xx-1,yy-3,k-1,c[f+1]);
      for(let i=0;i<7;i++)r(xx+rand(2*k)-k,yy+rand(k+1)-k-2,1+rand(2),1+rand(2),c[f+rand(3)])
    }
    for(let i=0;i<u*2;i++){
      let q=x-u+rand(2*u),d=y+.52*u-rand(6);
      r(q,d,1+rand(3),1+rand(2),pick(c.slice(1,5)))
    }
  }
  function tree(x,y,flip){
    o(x,y+1,27,6,'#36304744');o(x,y,14,4,'#41304655');
    const limb=(a,d,e,f,w)=>{
      const xx=x+a*flip,x1=x+e*flip;
      for(let [shift,color,shrink] of [[-1,ink,-2],[0,'#76414a',0],[1,'#a25b4b',Math.ceil(w*.65)]])
        l(xx+shift,y+d+shift,x1+shift,y+f+shift,color,w-shrink)
    };
    for(let a of [-11,-6,4,9])limb(a,-2-Math.abs(a%3),-4,-12,4);
    limb(-4,-8,-6,-27,9);limb(-5,-26,3,-46,8);
    limb(-4,-21,-21,-38,4);limb(-21,-38,-24,-51,3);limb(-20,-37,-35,-41,3);
    limb(-1,-30,16,-43,6);limb(19,-42,33,-44,4);limb(19,-39,23,-54,3);
    for(let [a,d,k] of [[-25,-44,16],[29,-48,15],[-11,-42,14],[13,-46,16],[-28,-62,15],[24,-65,17],[-5,-56,17],[1,-72,22]])blossom(x+a*flip,y+d,k);
    for(let j=0;j<20;j++){
      let a=x-30+rand(60),d=y-3+rand(11);r(a,d,2,1,'#ffd0b0');p(a+1,d-1,'#f19e9d')
    }
  }
  function pond(x,y){stamp('pond'+rand(3),x,y,144,192,72,96,koi)}
  function koi(x,y){
    ctx.save();ctx.translate(x+33,y-198);
    o(-33,198,57,79,'#303844');o(-33,197,55,75,'#30576a');o(-30,198,51,70,'#368485');
    for(let j=0;j<160;j++){
      let q=rand(90)-80,d=rand(118)+136;
      r(q,d,2+rand(11),1,pick(['#4cab99','#a0cdaa','#33757b','#468e8b']))
    }
    for(let i=0;i<36;i++){
      let q=-33+Math.round(54*Math.cos(i*Math.PI/18)),d=198+Math.round(76*Math.sin(i*Math.PI/18));
      let u=7+rand(5);
      o(q,d,u,6,'#423f4c');o(q-1,d-2,u-2,5,'#82737b');o(q-1,d-4,u-3,3,'#b1a492');r(q-3,d-6,5,1,'#dfc6a2');
      if(rand(2))bush(q,d-3,4+rand(4))
    }
    for(let [q,d] of [[6,181],[-7,216],[-17,164],[3,226]]){
      let c=rand(2)?'#ff7a3b':'#fff1c8';o(q,d+2,5,2,'#236776');o(q,d,4,2,c);r(q-6,d+2,3,1,c);r(q-5,d+1,3,1,c);r(q,d-2,2,3,'#ee563b');p(q+3,d-1,ink);r(q-1,d-1,2,1,'#fff2b4')
    }
    for(let i=0;i<9;i++){
      let d=153+rand(95),q=-73+rand(48);
      o(q,d,5,3,'#244d54');o(q,d-1,5,3,'#77aa44');r(q,d-1,6,1,'#368485');r(q-3,d-3,3,1,'#bad05b');
      if(i%3===0)sakura(q,d-4,'#ffd3b1')
    }
    ctx.restore();
  }
  function stoneLight(x,y){stamp('stone',x,y,44,66,22,54,lanternStone)}
  function lanternStone(x,y){
    o(x,y,11,3,'#39334977');
    b(x-5,y-21,11,23,'#786572');r(x-3,y-20,4,17,'#bfa88a');
    b(x-8,y-7,17,8,'#706476');r(x-7,y-6,15,2,'#c5b699');
    b(x-10,y-19,21,5,'#847584');r(x-9,y-18,19,1,'#bba296');
    b(x-7,y-31,15,13,'#806873');b(x-5,y-29,11,10,'#ffb142');r(x-3,y-28,7,7,'#fff691');
    r(x,y-28,1,9,'#bc6635');r(x-5,y-25,10,1,'#bc6635');
    for(let d=0;d<7;d++){
      r(x-2-d*2,y-37+d,5+4*d,2,ink);r(x-1-d*2,y-37+d,3+4*d,1,d===6?'#76636e':'#a89a8e');
      r(x-1-d*2,y-37+d,3+2*d,1,'#dac5a7')
    }
    o(x,y-39,3,3,ink);o(x,y-40,2,2,'#bdae9c');glow(x,y-24,20,'#ffba435e')
  }
  function bike(x,y){stamp('bike',x,y,54,36,5,29,cycle)}
  function cycle(x,y){
    o(x+20,y,24,3,'#4a324555');
    for(let q of [9,35]){
      for(let j=0;j<360;j+=4){
        let x1=Math.cos(j*Math.PI/180),y1=Math.sin(j*Math.PI/180);
        p(x+q+x1*8,y-9+y1*8,ink);p(x+q+x1*7,y-9+y1*7,'#fff6c5');p(x+q+x1*6,y-9+y1*6,'#a48179');
        if(j%36===0)l(x+q,y-9,x+q+x1*6,y-9+y1*6,'#a2837a')
      }
    }
    let frame=(a,b1,c,d,e='#e64d32')=>{l(x+a,y+b1,x+c,y+d,ink,2);l(x+a,y+b1,x+c,y+d,e)};
    frame(9,-9,21,-8);frame(9,-9,17,-19);frame(21,-8,16,-21);frame(18,-16,30,-16);frame(21,-8,31,-15);
    frame(35,-9,28,-24,'#eee2c2');frame(28,-24,32,-25,'#ede1c6');r(x+26,y-25,3,2,ink);
    stepBox(x+11,y-23,10,4,ink,1);r(x+12,y-23,6,1,'#985042');
    b(x+32,y-23,10,7,'#efa94c');r(x+31,y-24,12,2,ink);r(x+33,y-22,8,1,'#ffdc7b');
    for(let i=0;i<3;i++)r(x+34+i*2,y-21,1,4,'#bf6534');
    o(x+21,y-8,3,3,ink);o(x+21,y-8,2,2,'#e5bd7c');r(x+21,y-8,1,4,ink);r(x+19,y-5,5,1,ink)
  }
  function pavers(x,y,w,h,dx=20,dy=10){
    r(x,y,w,h,'#9d8071');
    for(let j=0;j<h;j+=dy)for(let i=(j/dy)%2?-Math.floor(dx/2):0;i<w;i+=dx){
      let xx=x+Math.max(0,i),yy=y+j,ww=Math.min(w,i+dx)-Math.max(0,i)-1;
      r(xx,yy,ww,dy-1,pick(['#c4a68f','#d5ba9d','#cda899','#cfb298','#d6b599']));
      r(xx+1,yy,ww-2,1,'#e6c9a6');
      if(ww>10&&!rand(3))r(xx+rand(ww-8),yy+2+rand(dy-4),3+rand(4),1,'#b3928555')
    }
  }
  // A pedestrian shopping street. Keep the whole width between the two
  // curbs unobstructed: passers-by use both lanes, then turn in at x=320.
  function avenue(lamps){
    const cream='#fff1c3',gold='#ffb958';
    const colors=[
      ['#872e40','#ca4040','#f87047',cream],
      ['#285047','#3b8062','#80ae70','#ffefab'],
      ['#773b58','#db6374','#ff9994','#fff2d0'],
      ['#2b3856','#425784','#658bb1',cream],
      ['#8f402c','#df7536','#ffb743','#fff5ca']
    ];
    function lamp(x,y,tone=0){
      const a=tone?['#b86a3c','#f7b653','#ffe68b',cream]:['#8d2837','#df3b30','#ff743e','#ffc167'];
      r(x-1,y-7,2,9,ink);b(x-4,y,9,4,'#754134');
      stepBox(x-6,y+3,13,15,ink,3);stepBox(x-5,y+4,11,13,a[0],2);
      stepBox(x-5,y+4,9,11,a[1],2);r(x-3,y+5,5,10,a[2]);
      for(let d=5;d<16;d+=3){r(x-5,y+d,10,1,a[0]);r(x-4,y+d,7,1,a[1]);r(x-3,y+d,2,1,a[3])}
      b(x-4,y+17,9,3,'#643235');r(x,y+20,1,3,gold);
      lamps.push([x,y+10,29])
    }
    function planter(x,y,flowers=false,u=9){
      o(x+2,y,12,3,'#41314966');
      b(x-7,y-11,15,12,'#a1543c');r(x-5,y-8,7,7,'#d87942');r(x-4,y-7,2,5,'#efa95b');
      b(x-9,y-11,19,5,'#b96344');r(x-7,y-10,13,1,'#ffc677');bush(x,y-12,u,true);
      if(flowers)for(let j=0;j<5;j++)sakura(x-8+j*4,y-12-rand(8),pick(['#f86367','#fff3bc','#ff9982']))
    }
    function signboard(x,y,tone){
      o(x+2,y+1,12,3,'#41314966');
      for(let i of [-8,6])b(x+i,y-19,4,21,'#a86a41');
      b(x-10,y-21,20,20,'#f2a555');b(x-8,y-19,16,16,tone%2?'#2c5348':'#743844');
      for(let j=0;j<3;j++)r(x-5,y-10+2*j,6+rand(5),1,cream);
      sakura(x-1,y-15,'#fc9870')
    }
    // Tricolour skewers, the tea house crest and the noodle shop bowl.
    function emblem(x,y,t){
      if(t===1){
        b(x-10,y-6,19,11,'#f1dda0');b(x-8,y+4,15,3,'#bd7542');r(x-8,y-3,3,6,cream);
        o(x-1,y-5,9,3,ink);o(x-1,y-5,8,2,'#77a446');r(x-6,y-6,7,1,'#d7dc67');
        for(let i of [-4,1]){r(x+i,y-12,1,3,cream);r(x+i+1,y-10,1,2,cream)}
      }else if(t===0){
        for(let i=0;i<6;i++)r(x-11+i,y-1+i,23-2*i,2,i?i===1?red:cream:ink);
        r(x-5,y+6,11,2,ink);o(x,y-1,11,3,ink);o(x,y-1,10,2,'#feaf49');o(x+4,y-2,3,2,cream);p(x+4,y-2,red);
        for(let i of [-4,-1])r(x+i,y-7,1,7,gold);
        for(let i of [0,2])l(x-6,y-6-i,x+10,y-8-i,cream)
      }else if(t===3){
        for(let j=-6;j<=5;j++)r(x-5-Math.floor(j*.65),y+j,11+Math.floor(j*1.3),1,cream);
        r(x-3,y-1,7,8,'#275046');r(x-2,y,2,4,'#477462')
      }else if(t===2){
        for(let [a,d] of [[-6,-2],[0,-6],[6,-2],[-4,5],[4,5]]){
          o(x+a,y+d,4,4,'#ff9781');o(x+a,y+d-1,3,3,cream)
        }
        o(x,y,3,3,'#f18d56');o(x,y,2,2,gold)
      }else{
        l(x-9,y+8,x+7,y-8,ink,3);l(x-8,y+9,x+8,y-7,cream);
        ['#a4bf57',cream,'#ff9c97'].forEach((c,i)=>{
          let a=x-4+i*5,d=y+4-i*5;o(a,d,4,4,ink);o(a,d,3,3,c);r(a-1,d-2,2,1,'#fff')
        })
      }
    }
    function shade(x,y,w,t,striped=false){
      const a=colors[t];
      if(striped){
        for(let j=0;j<16;j++){
          let d=Math.floor((15-j)/3);
          r(x+d-1,y+j,w+2-2*d,2,ink);
          for(let k=0;k<11;k++){
            let i=Math.round(k*(w-2*d)/11),u=Math.round((k+1)*(w-2*d)/11)-i;
            r(x+d+i,y+j,u,1,k%2?j%6?'#ffedbf':'#fff5db':j%6?a[1]:a[2])
          }
        }
        for(let k=0;k<11;k++){
          let i=Math.round(k*w/11),u=Math.round((k+1)*w/11)-i;
          stepBox(x+i-1,y+15,u+2,9,ink);stepBox(x+i,y+15,u,8,k%2?'#d4ab83':a[0]);
          r(x+i+1,y+16,u-2,5,k%2?'#ffe4ac':a[1]);r(x+i+1,y+16,u-2,1,k%2?cream:a[2])
        }
      }else{
        b(x,y,w,4,'#c17640');
        let n=Math.floor(w/16);
        for(let i=0;i<n;i++){
          let q=x+Math.round(w*i/n),u=x+Math.round(w*(i+1)/n)-q-1,h=17+rand(3);
          r(q,y+2,u,h,ink);r(q+1,y+3,u-2,h-2,a[0]);r(q+1,y+4,u-4,h-5,a[1]);
          r(q+1,y+4,1,h-6,a[2]);r(q+3,y+4,1,4,a[2]);r(q+1,y+h-1,u-2,1,a[2]);
          if(i%2===0)sakura(q+Math.floor(u/2)-1,y+10,a[3])
        }
      }
    }
    function shop(x,y,w,t,flip=0){
      const a=colors[t],cx=x+Math.floor(w/2),door=flip?x+w-51:x+10;
      const sx=flip?x+9:x+57,sw=w-66;
      r(x-2,y-118,w+10,125,'#452c425c');b(x,y-124,w,125,'#814033');
      r(x+3,y-120,w-6,112,t===2?'#ffd39a':t===3?'#dbb085':'#ecc184');
      b(x-3,y-6,w+6,8,'#72515a');r(x-2,y-5,w+4,2,'#d0a57c');
      for(let q=x+6;q<x+w-17;q+=19){
        b(q,y-99,18,27,'#985435');
        for(let k=0;k<3;k++)for(let j=0;j<3;j++)r(q+2+k*5,y-97+j*8,4,7,j===0?'#b98c73':j===1?'#e3b778':'#ffe199')
      }
      for(let q of [x,x+w-7,cx-3])post(q,y-109,44,7);
      b(x-3,y-73,w+6,8,'#88452e');r(x-2,y-72,w+4,2,'#e68c4a');
      for(let q=x+3;q<x+w;q+=6)r(q,y-82,3,12,dk);
      b(x-1,y-83,w+2,4,'#a55338');
      roof(x-7,y-129,w+14,26,t===4||t===2);
      b(x-5,y-132,w+10,5,'#62536a');r(x-4,y-131,w+8,1,'#c2a39a');
      b(x+3,y-60,w-6,56,'#6f3430');
      for(let q=x+5;q<x+w-6;q+=5){r(q,y-58,3,53,'#924c35');r(q,y-58,1,53,'#c57743')}
      for(let q of [x+1,x+w-8,flip?door-6:door+40])post(q,y-57,54,7);
      b(door-2,y-51,44,49,dk);
      for(let q of [door,door+20]){
        b(q,y-50,20,47,'#98462b');r(q+2,y-43,16,32,'#ffda87');
        for(let j=3;j<17;j+=4)r(q+j,y-44,1,35,'#9e5233');
        for(let j of [-29,-20,-11])r(q+1,y+j,18,2,'#733331');
        b(q+2,y-9,16,5,'#aa4e30')
      }
      r(door+17,y-19,2,5,ink);r(door+21,y-19,2,5,ink);
      b(door-5,y-2,50,7,'#a67a66');r(door-4,y-1,48,2,'#ffe3ac');
      b(sx,y-52,sw,39,'#643340');r(sx+2,y-45,sw-4,28,'#b76843');
      for(let i=0;i<sw-13;i+=12){
        let q=sx+i+4;
        r(q,y-41,8,22,'#ffca7e');r(q,y-40,1,21,cream);
        if(t===2)bush(q+4,y-20,6,true);
        else if(t===4||t===3){
          for(let j=0;j<2;j++){o(q+2+j*5,y-21,3,3,dk);o(q+2+j*5,y-22,2,2,j?cream:'#ff9281')}
          o(q+5,y-25,3,3,dk);o(q+5,y-25,2,2,'#bfc857')
        }else{
          const c=pick([a[1],wood,'#526844']);b(q,y-27,8,10,c);b(q+2,y-31,4,6,c);r(q+1,y-25,6,4,cream);r(q+2,y-24,3,1,red)
        }
      }
      b(sx-2,y-19,sw+4,6,'#b66235');r(sx-1,y-18,sw+2,1,'#ffbf6a');
      if(t===4||t===2)shade(x-2,y-56,w+4,t,true);
      else shade(door-3,y-46,46,t);
      if(t!==4&&t!==2)shade(sx-1,y-46,sw+2,t);
      roof(x-6,y-66,w+12,16,t===4||t===2);
      let h=sx+Math.round(sw/2);
      b(h-22,y-75,44,27,'#b06935');b(h-20,y-73,40,23,a[0]);r(h-18,y-72,36,1,gold);
      for(let q of [h-17,h+16]){r(q,y-66,1,8,gold);p(q,y-56,cream)}
      emblem(h,y-60,t);
      for(let q of [x+5,x+w-6])lamp(q,y-45,t===0||t===2);
      lamps.push([door+20,y-23,42],[h,y-26,46]);
      if(t===2)for(let q=sx+9;q<sx+sw;q+=18)planter(q,y+8,true,10);
      else if(t===1){bench(h,y+8);planter(h+28,y+7,false,8)}
      else if(t===3)bike(h-22,y+7);
      else signboard(h+9,y+8,t);
      planter(flip?x+w-3:x+3,y+6,false);
      if(t===0||t===1){
        let q=flip?x+20:x+w-26;
        b(q-2,y-53,4,60,'#b47237');r(q-1,y-52,1,56,gold);
        b(q-1,y-53,21,3,'#d49050');r(q+3,y-49,16,42,ink);
        r(q+4,y-48,14,39,a[1]);r(q+5,y-47,1,37,a[2]);r(q+7,y-12,10,2,cream);
        if(t===1){glyph('茶',q+5,y-38,cream);sakura(q+10,y-20,'#ffdf9c')}
        else [...'らーめん'].forEach((v,i)=>glyph(v,q+7,y-46+i*8,cream))
      }
    }
    function cart(x,y,t){
      o(x,y,42,6,'#44274466');
      for(let q of [x-33,x+29])post(q,y-61,55,5);
      b(x-36,y-25,72,21,'#a14631');
      for(let q=x-34;q<x+35;q+=5){r(q,y-24,3,17,'#c67038');r(q,y-24,1,17,'#f1a64c')}
      b(x-39,y-26,78,6,'#824332');r(x-38,y-25,76,2,gold);
      for(let q of [x-26,x+26]){
        o(q,y-8,10,10,ink);o(q,y-8,8,8,'#b15f35');o(q,y-8,6,6,dk);
        for(let i=-1;i<=1;i++)l(q+6*i,y-13,q-6*i,y-3,'#b86841');
        r(q-6,y-8,13,1,'#b86841');o(q,y-8,3,3,ink);o(q,y-8,1,1,gold)
      }
      b(x-13,y-21,26,19,ink);r(x-12,y-20,24,17,colors[t][0]);emblem(x,y-11,t);
      for(let q=x-25;q<=x+25;q+=10){
        if(t===3){
          for(let j=0;j<8;j++)r(q-1-Math.floor(j*.5),y-34+j,3+2*Math.floor(j*.5),1,cream);
          r(q-2,y-30,5,4,'#295247');continue
        }
        if(t===0||t===1){
          b(q-4,y-32,9,6,t===0?red:'#759545');r(q-3,y-31,7,1,cream);r(q-3,y-32,7,1,gold);
          r(q,y-35,1,3,'#fffde4');r(q+1,y-37,1,2,'#ffedd7');continue
        }
        r(q,y-35,1,9,'#e29a50');
        ['#b2cf60',cream,'#fb9789'].forEach((c,k)=>{o(q,y-30-k*4,3,3,ink);o(q,y-30-k*4,2,2,c);p(q,y-31-k*4,cream)})
      }
      shade(x-40,y-63,80,t,true);
      for(let q of [x-36,x+36])lamp(q,y-42,1)
    }
    function dispenser(x,y){
      r(x+1,y-43,35,47,'#49304555');b(x,y-48,33,49,'#ac2f36');r(x+1,y-47,30,46,'#ed4937');r(x+2,y-47,28,2,'#ff9563');
      b(x+2,y-44,28,25,'#fff2c6');
      for(let i=0;i<3;i++){
        r(x+3,y-37+i*7,26,2,'#74404a');
        for(let j=0;j<5;j++){
          let q=x+5+j*5,h=y-42+i*7;
          r(q,h,3,5,pick(['#278dad','#ad4646','#71b765','#fab948']));r(q,h+1,3,1,cream);p(q,h+5,'#8edeeb')
        }
      }
      b(x+20,y-18,10,8,'#9d6857');r(x+22,y-16,5,1,'#a3e1cd');
      b(x+5,y-9,22,6,'#553745');r(x+6,y-8,19,1,'#caaa91');lamps.push([x+16,y-32,23])
    }
    // The alley between the shops continues into the distant neighbourhood.
    pavers(-560,-220,2280,147,18,9);
    for(let x=-560;x<1720;x+=28)if(Math.abs(x-320)>58)bush(x,-199+rand(8),15,true);
    for(let x of [-294,3,232,410,773,979,1243,1587])cherry(x,-148,rand(2)?1:-1);
    for(const data of [[-507,-92,145,1],[-345,-91,156,4,1],[-172,-99,142,3],
      [44,-93,174,0,1],[416,-90,158,1],[587,-94,142,2,1],[769,-92,150,3,1],[959,-96,176,0],[1160,-94,143,4],[1338,-90,164,1,1],[1557,-90,159,3]]){
      shop(...data)
    }
    for(let x of [264,376]){
      b(x-3,-205,7,100,'#9f4e31');r(x-2,-203,1,96,'#ffb76e');
      b(x-4,-207,9,6,'#9d5a44');b(x-5,-119,11,16,'#714c4e');
      bush(x,-105,11,true)
    }
    for(let k=0;k<=112;k++){
      let d=-199+Math.round(Math.sin(Math.PI*k/112)*15);
      r(k+264,d,1,2,ink);
      if(k%21===14)lamp(k+264,d+1,k%2)
    }
    cart(-419,-75,4);cart(-8,-74,3);cart(240,-75,4);cart(936,-74,0);cart(1304,-75,3);
    for(let x of [-189,374,745,1140,1517]){
      cherry(x,-90,x===374?-1:1);bush(x-16,-84,11,true);bush(x+20,-85,11,true)
    }
    umbrella(358,-76,0);bench(369,-77);cat(378,-80,false);
    dispenser(-91,-81);dispenser(569,-78);dispenser(1024,-76);dispenser(1625,-76);
    // Granite edging, inset drainage and a warm, quiet running-bond path.
    r(-560,-73,2280,64,'#b79880');
    for(let i=0;i<6;i++)for(let j=-574+(i%2)*12;j<1720;j+=24){
      let d=-65+i*9;
      r(j,d,23,8,pick(['#e4c69f','#dabc9e','#e0c4a7','#e1bfa3','#e3c4a6']));
      r(j+1,d,21,1,'#f7dcb1');r(j+1,d+7,22,1,'#cdab91');
      if(!rand(4))r(j+2+rand(10),d+2+rand(5),2+rand(6),1,'#c5a38880')
    }
    for(let x=-570;x<1720;x+=27){
      b(x,-73,28,8,'#958086','#66525a');r(x+1,-72,26,3,'#d9bca4');r(x+1,-72,26,1,cream);
      if(rand(8)===0){b(x+4,-72,19,6,'#534859');for(let j=0;j<5;j++)r(x+6+j*3,-71,1,4,'#ae938b')}
      r(x,-12,26,3,'#9f7f74');r(x,-12,26,1,'#f1d19e')
    }
    for(let j=0;j<220;j++){
      let q=-560+rand(2280),d=(rand(2)?-65:-25)+rand(13);
      r(q,d,2,1,'#df8f8d');r(q+1,d-1,2,1,'#ffe0bc')
    }
  }
  // South service road lies beyond the last possible building line.
  function street(){
    pavers(-560,667,2280,30);pavers(-560,751,2280,20);
    for(let y of [690,747])for(let x=-578;x<1720;x+=30){
      b(x,y,31,9,'#8e7b7f','#584452');r(x+1,y+1,29,4,'#c7b19a');r(x+1,y+1,29,1,'#f6d79d');
      if(!(x%7)){
        b(x+3,y+2,24,6,'#55505c');for(let j=0;j<6;j++)r(x+6+j*3,y+3,1,4,'#958186')
      }
    }
    r(-560,699,2280,48,'#686473');r(-560,699,2280,2,'#4e4557');r(-560,745,2280,2,'#524757');
    for(let j=0;j<410;j++)r(-560+rand(2280),702+rand(41),2+rand(5),1,pick(['#76707c','#605c6e']));
    for(let y of [705,739])r(-560,y,2280,1,'#dccdb5');
    for(let x of [246,390])r(x,707,4,31,'#e1d9be');
    for(let y=704;y<742;y+=7){
      r(279,y,82,4,'#dfd6bf');r(280,y,80,1,'#fff2ce');
      r(279+rand(77),y+rand(4),2+rand(3),1,'#938b8b')
    }
    for(let x of [-105,763]){
      o(x,725,14,8,'#4b4356');o(x,724,12,6,'#98909a');o(x,724,11,5,'#655c70');
      for(let i=-3;i<=3;i++)r(x+i*3,722,1,5,'#3f3a4a')
    }
  }
  function lawn(x,y,w,h,owned){
    // Light grass inside the fence, cooler wild meadow outside.
    const colors=owned?['#b1cc68','#aaca61','#bdcf6d','#a5c55b','#d9e382','#86ad54']:
      ['#79995a','#719455','#80a15d','#71935d','#9bb65e','#638457'];
    r(x,y,w,h,colors[0]);
    for(let i=0;i<w*h/610;i++){
      let xx=x+rand(w),yy=y+rand(h);
      let k=8+rand(28),c=colors[1+rand(3)];
      for(let j=0;j<4;j++){
        let q=xx-rand(k),d=yy-rand(12);
        r(q,d,Math.floor(k*.8)+rand(k),3+rand(5),c)
      }
    }
    for(let j=0;j<w*h/102;j++){
      let q=x+rand(w),d=y+rand(h);
      const c=colors[4+rand(2)];
      r(q,d,1+rand(4),1,c);
      if(!rand(4)){
        r(q+1,d-2,1,2,colors[5]);r(q+3,d-1,1,1,colors[5]);p(q+1,d-3,colors[4]);
        r(q-1,d-1,2,1,colors[4])
      }
      if(!rand(29)){
        const petal=pick(['#fff1bf','#f77c6e','#fda4a1','#ffd64d']);
        for(let k=0;k<3;k++){
          let a=q-5+rand(11),e=d-3+rand(8);
          r(a,e,1,4,'#549351');r(a+1,e+2,2,1,'#6f914c');r(a-1,e,3,1,petal);r(a,e-1,1,3,petal);p(a,e,'#fff9c5')
        }
      }
    }
  }
  function fencePost(x,y){
    o(x+1,y,7,2,'#342a4056');
    b(x-3,y-14,7,14,'#9b5c3d','#552f36');r(x-2,y-11,2,10,'#df8d4e');
    r(x+1,y-10,1,9,'#ba683d');p(x,y-7,'#613537');
    b(x-4,y-16,9,6,'#b97a42','#553438');r(x-3,y-15,7,2,'#ffda8c');r(x-3,y-13,7,1,'#ebad5e')
  }
  function fenceH(x,y,w){
    r(x,y-4,w,7,'#46334a42');
    for(let q=x+4;q<x+w-3;q+=8){
      r(q,y-10,4,9,'#653539');r(q+1,y-10,2,8,'#ecb967')
    }
    for(let j of [-10,-5]){
      b(x,y+j,w,4,'#da8752','#723f37');r(x+1,y+j+1,w-2,1,'#ffcf77')
    }
    for(let q=x;q<x+w-10;q+=32)fencePost(q,y);
    fencePost(x+w,y)
  }
  function fenceV(x,y,h){
    r(x-4,y,11,h,'#28233736');
    b(x-2,y-8,6,h+8,'#ab6842','#633236');r(x-1,y-7,2,h+5,'#ffce77');r(x+1,y-7,1,h+5,'#e1954d');
    for(let j=y+24;j<y+h-12;j+=24)fencePost(x,j)
  }
  function bench(x,y){
    o(x,y,29,4,'#3f37435e');
    for(let q of [x-17,x+13]){
      b(q,y-20,5,21,'#58404a');r(q+1,y-17,1,15,'#af8181')
    }
    for(let d of [-19,-14,-8,-5]){
      b(x-23,y+d,46,d<-8?5:4,'#c6633e');r(x-22,y+d+1,44,1,'#ffb75e');
      p(x-15,y+d+2,'#692f31');p(x+15,y+d+2,'#692f31')
    }
  }
  function cat(x,y,reverse){
    ctx.save();ctx.translate(x,y);if(reverse)ctx.scale(-1,1);
    o(0,0,12,2,'#42344c52');
    l(5,-3,11,-5,ink,3);l(10,-4,11,-8,ink,3);l(5,-2,11,-4,'#ed9c40',2);r(11,-7,2,4,'#fff4cf');
    o(0,-4,8,5,ink);o(0,-4,7,4,'#fff2bf');o(3,-6,3,2,'#eb9940');r(-1,-7,4,3,'#665048');
    for(let k of [-10,-4])for(let j=0;j<4;j++){
      r(k,-14+j,j+2,1,ink);if(j)r(k+1,-14+j,j,1,'#ee9751')
    }
    stepBox(-11,-11,12,10,ink);stepBox(-10,-10,10,8,'#fff4ce');r(-10,-10,4,3,'#e78e3e');
    r(-9,-7,2,1,ink);r(-4,-7,2,1,ink);p(-6,-5,'#d45650');r(-7,-2,6,1,'#d64536');p(-5,-2,'#ffc662');
    ctx.restore()
  }
  function umbrella(x,y,tone){stamp('sunshade'+tone,x,y,88,78,44,64,(a,d)=>parasol(a,d,tone))}
  function parasol(x,y,tone){
    o(x+5,y+3,33,9,'#33294251');
    b(x-2,y-39,5,40,'#914b36');r(x-1,y-37,1,35,'#ffcd72');
    o(x,y-1,7,3,ink);o(x,y-2,6,2,'#86747a');
    const c=tone?['#2b5553','#52958b','#73bb98','#d3db9a']:['#963342','#c3383e','#ed5443','#ff8d59'];
    for(let j=-36;j<=36;j++){
      let d=Math.round(Math.sqrt(36*36-j*j)*.37);
      r(x+j,y-40-d,1,2*d+2,ink);
      r(x+j,y-40-d+1,1,Math.max(1,2*d-3),c[1]);r(x+j,y-39,1,d,c[0]);
      r(x+j,y-40-d+1,1,Math.max(1,Math.floor(d*1.55)),c[j>0?1:2])
    }
    for(let i=0;i<16;i++){
      let dx=Math.cos(i*Math.PI/8)*35,dy=Math.sin(i*Math.PI/8)*13;
      l(x,y-48,x+Math.round(dx),y-40+Math.round(dy),i<8?c[0]:c[3])
    }
    o(x,y-48,11,5,c[2]);o(x,y-50,8,3,c[3]);o(x,y-52,4,3,ink);o(x,y-53,3,2,'#edaf56')
  }
  // Streets beyond the lot, seen when zooming out on portrait screens.
  function neighbourhood(light){
    const state=seed;seed=4427;
    function house(x,y,w,color){
      r(x+6,y+6,w,86,'#49303b4d');b(x,y,w,82,'#a44f35');
      r(x+2,y+35,w-4,43,'#f1c986');r(x,y+75,w,4,dk);
      for(let q=x+9;q<x+w-25;q+=28){
        b(q,y+40,23,30,'#763e36');
        for(let j=0;j<3;j++)for(let k=0;k<4;k++)r(q+2+j*7,y+42+k*7,5,5,'#ffebac')
      }
      for(let q of [x+1,x+w-8])post(q,y+32,43,7);
      roof(x-6,y,w+12,31,color);r(x-3,y-3,w+6,4,ink);
      r(x-2,y-2,w+4,1,'#ac7890');
      b(x+Math.floor((w-38)/2),y+55,38,26,'#6b3231');
      for(let j=0;j<4;j++)r(x+Math.floor((w-34)/2)+j*9,y+43,8,17,color?'#375978':'#ba3d35')
    }
    const rows=[];
    for(let y=-451;y+233>=-220-margin&&margin>0;y-=242)rows.push(y);
    for(let y=1633;y-26<1610+margin&&margin>0;y+=242)rows.push(y);
    for(const y of rows){
      stamp('row'+(y<0?0:1),-560,y-26,2280,242,0,0,(a,d)=>{
        ctx.save();ctx.translate(a+560,d+26);row();ctx.restore()
      });
      light(252,y+96);light(389,y+96)
    }
    function row(){
      const y=0;
      pavers(-560,y+88,2280,64);
      pavers(277,y-26,86,243);
      for(let x of [-517,-342,-163,13,455,629,803,974,1157,1337,1523]){
        house(x,y+rand(7),139+rand(20),rand(2));
        bush(x+3,y+86,12,true);if(rand(2))bike(x+84,y+99)
      }
      for(const x of [202,438]){cherry(x,y+97,rand(2)?1:-1);bench(x-11,y+130)}

      for(let k=0;k<34;k++){
        const q=-525+rand(2220);
        if(Math.abs(q-320)>64)bush(q,y+169+rand(46),10+rand(7),!rand(3))
      }
      for(let x of [-449,-143,63,527,932,1310,1624]){
        cherry(x,y+204,rand(2)?1:-1);bush(x-19,y+204,10,true);bush(x+15,y+206,12);
        if(rand(2))bench(x+52,y+204)
      }
    }
    seed=state
  }
  const lamps=[];
  function light(x,y){stoneLight(x,y);lamps.push([x,y-24])}
  function garden({i,x,y,n,s,j,c}){
    const owned=!!(held&(1<<i));
    seed=(15691+i*1351)*237;
    if(owned)for(let q=0;q<2;q++)for(let d=0;d<2;d++)
      stamp('yard'+q,x+q*256,y+d*160,256,160,0,0,(a,b)=>lawn(a,b,256,160,true));
    // Stepping stones link the gardens, with a clear central landmark space.
    const stop=s?308:202;
    for(let d=j===0?-107:(n?4:42);d<stop;d+=15){
      const q=x+251+Math.round(Math.sin((d+30)/43)*18)+rand(9);
      o(q,y+d,12,5,'#534e4a88');o(q,y+d-2,11,5,'#9b826d');
      o(q,y+d-3,10,4,pick(['#e4bf8f','#cfa47a','#ebd3a2']));
      r(q-6,y+d-5,9,1,'#ffebbb')
    }
    function treeAt(dx,dy){
      cherry(x+dx,y+dy,rand(2)?1:-1);bush(x+dx-16,y+dy+3,10,true);bush(x+dx+17,y+dy+4,12)
    }
    if(!j){
      treeAt(70,0);treeAt(436,6);
      for(let q=18;q<498;q+=23)if(Math.abs(q-259)>52)bush(x+q,y-88+rand(8),12,!rand(3));
      light(x+206,y-51);light(x+307,y-51)
    }
    const mirror=i%3===0||i===7||i===14;
    const q=(mirror?386:125)+rand(40)-20,t=512-q;
    const offset=n?rand(17):48;
    if(!owned&&[0,3,6,8,11,13,14].includes(i)){
      pond(x+q,y+(s?148+rand(18):115));treeAt(q-38,92+offset);
      bush(x+q+56,y+74,12,true);light(x+q+64,y+131);
      treeAt(t+45,100+offset);
      umbrella(x+t-43,y+137,i%2);bench(x+t-14,y+152);cat(x+t-20,y+150,i%2)
    }else{
      treeAt(72+rand(29),95+offset);treeAt(404+rand(26),93+offset);
      bench(x+159,y+133);
      if(i%3===2)bike(x+360,y+138);
      else umbrella(x+375,y+150,i%2);
      if(i%2)cat(x+149,y+131,false);
      light(x+197,y+132);light(x+316,y+132);
      for(const q of [80,425])for(let k=-2;k<3;k++)bush(x+q+k*19,y+167+rand(9),10+rand(4),true)
    }
    if(s){
      treeAt(t-41,247+rand(43));
      if(i%2)treeAt(q+38,260+rand(31));
      else{bench(x+q+40,y+269);bike(x+q-27,y+264)}
      for(let q=24;q<499;q+=25)if(Math.abs(q-256)>64&&(owned||rand(4)))bush(x+q,y+298+rand(5),11+rand(4),!rand(4));
      light(x+312,y+285)
    }
    if(owned){
      if(!has(held,c-1,j))fenceV(x+8,y+14,296);
      if(!has(held,c+1,j))fenceV(x+504,y+14,296);
      for(const d of [14,310]){
        if(has(held,c,j+(d===14?-1:1)))continue;
        fenceH(x+8,y+d,192);fenceH(x+312,y+d,192)
      }
    }
    for(let k=0;k<165;k++){
      const q=x+rand(512),d=y+rand(319);
      r(q,d,2,1,pick(['#f89a9c','#ffe4ca','#ffb7a9']));if(rand(2))p(q+1,d-1,'#ffe6cd')
    }
  }
  const plots=Array.from({length:16},(_,i)=>{
    const c=i%4,j=i>>2;
    return {i,c,j,x:-448+c*512,y:102+j*320,built:has(built,c,j),
      w:!has(built,c-1,j),e:!has(built,c+1,j),n:!has(built,c,j-1),s:!has(built,c,j+1)}
  });
  // Every pixel gets a seeded grass underlay, including the camera overscan.
  for(let x=-560;x<1720;x+=512)for(let y=-220-Math.ceil(margin/320)*320;y<1610+margin;y+=320){
    stamp('meadow',x,y,512,320,0,0,(a,d)=>{
      for(let u=0;u<2;u++)for(let v=0;v<2;v++)
        stamp('grass'+(u^v),a+256*u,d+160*v,256,160,0,0,(q,t)=>lawn(q,t,256,160,false))
    })
  }
  neighbourhood(light);
  ctx.save();ctx.translate(0,778);street();ctx.restore();
  for(let x of [-560,1648])pavers(x,-13,72,1458);
  for(let x of [-515,1670])for(let y=85;y<1440;y+=136){
    cherry(x+rand(15)-7,y);bush(x-14,y+3,10,true);bush(x+14,y+1,11)
  }
  for(let x=-544;x<1720;x+=19)if(Math.abs(x-320)>58)bush(x,1437+rand(6),10+rand(4),!rand(4));
  pavers(277,1416,86,31);
  for(const plot of plots)if(!plot.built)garden(plot);
  seed=519455;
  stamp('avenue',-560,-280,2280,271,0,0,(a,d)=>{
    ctx.save();ctx.translate(a+560,d+280);
    avenue(art.streetLights=[]);ctx.restore()
  });
  lamps.push(...art.streetLights);
  for(let x=-540;x<1710;x+=32)if(Math.abs(x-320)>75)bush(x,1591+rand(7),15,rand(2));
  pavers(277,1547,86,62);
  if(night){
    r(-560,-220-margin,2280,1830+2*margin,'#211b508a');
    ctx.save();ctx.globalCompositeOperation='screen';
    for(let [x,y,size=35] of lamps)glow(x,y,size,y<0?'#ffac54b0':'#ffc756aa');
    for(let x of [91,240,416,568,920,1270,1564])glow(x,-72,42,'#ffb25435');
    ctx.restore();
    for(let j=0;j<258;j++){
      const x=-560+rand(2280),y=-8+rand(1440);
      glow(x,y,6,'#f4c7625e');p(x,y,'#fffda1')
    }
  }
  // The frontage on B1 is the sole entrance. North-facing inside corners
  // receive windows. Only exposed edges have a wall or a drop shadow.
  const rooms=plots.filter(p=>p.built);
  for(const {x,y,w,e,n,s} of rooms){
    if(w)r(x-23,y,23,320,'#41273a50');
    if(e)r(x+512,y,24,320,'#41273a50');
    if(n)r(x-23,y-102,558,102,'#41273a50');
    if(s)r(x-23,y+320,558,41,'#41273a50')
  }
  for(const {i,x,y,n} of rooms)if(n){
    ctx.save();ctx.translate(x-64,y-102);seed=335422+i;
    back(i);ctx.restore()
  }
  for(const {x,y,w,e,s} of rooms){
    ctx.save();ctx.translate(x-64,y-102);rails(w,e,s);ctx.restore()
  }
  for(const {i,x,y,w,e,n,s} of rooms){
    stamp('floor'+theme+'-'+(i%2),x,y,512,320,0,0,(a,d)=>{
      ctx.save();ctx.translate(a-64,d-102);floor();ctx.restore()
    });
    ctx.save();ctx.translate(x-64,y-102);floorEdges(w,e,n,s);ctx.restore()
  }
  ctx.restore()
} /* end */
