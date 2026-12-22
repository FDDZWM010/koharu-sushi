// 手绘像素人物。脚底中心为锚点。旋转朝向只改变图案，角色编号始终不变。
var person = (function(){
  const memo = new Map(), ink='#382338', white='#fff9e8', peach='#ffd39d', rose='#fb8580', pink='#ffb4a0', gold='#ffd454';
  // 每套调色板从暗部到高光。
  const swatches = {
    choco:'542b34 824334 b9573c ed9557', black:'30243b 45304b 584263 846188',
    coffee:'543144 784139 9f5d49 e4936a', chestnut:'7e3640 b85338 e37b3d ffbc63',
    gold:'a45435 dd8539 ffb840 ffe58a', straw:'bc6a46 e89e4b ffce62 fff1a1',
    ash:'62536b 867890 bab0b1 f1eada', snow:'96818f bfb4b8 f0eae1 fffbe8',
    sea:'263e54 255868 388783 77d2ae', blue:'343156 3d4380 4b69b1 78b9e5',
    plum:'572958 7c3c7e a258a1 e893bb', berry:'a34365 dd607c ff9092 ffbeb2',
    cherry:'802641 b93449 ee524b ff8974', teal:'154656 176366 25a78e 8de3b4',
    navy:'2a2843 3f3e68 585887 8885c6', sky:'274069 3260a2 4896cc 8ce5f2',
    leaf:'245549 4c885a 83b94b d5ed73', honey:'ae4b25 e98828 ffb831 ffe068',
    violet:'633266 86539f b379d2 efaaff', seafoam:'255f74 2c92a2 59cfbe cbefc3',
    peach:'ae5364 df7d80 ffac99 ffe1bd', melon:'a63a59 d94a7a f97b9a ffc1c0',
    rust:'6d2f34 a44530 d96423 ff9434', bear:'66363b 934f36 b96c3e ec9c5b'
  };
  for(const k in swatches) swatches[k]=swatches[k].split(' ').map(x=>'#'+x);
  const jobs=[
    ['choco','cherry','bob'], ['black','navy','suit'], ['gold','teal','cat'], ['berry','melon','odango'],
    ['gold','sky','cap'], ['chestnut','leaf','dog'], ['ash','plum','bun'], ['sea','honey','phones'],
    ['snow','melon','bunny'], ['black','cherry','hime'], ['coffee','navy','school'], ['coffee','sky','tanuki'],
    ['chestnut','teal','artist'], ['ash','teal','old'], ['snow','cherry','panda'], ['plum','seafoam','pony'],
    ['choco','leaf','hiker'], ['black','violet','kitten'], ['straw','sky','tails'], ['choco','cherry','pompom'],
    ['bear','honey','bear'], ['chestnut','leaf','student'], ['blue','black','rock'], ['peach','seafoam','pig'],
    ['black','snow','hat'], ['choco','navy','band'],
    // 26–29 二至五星厨师，30–33 采购、建筑、大赛及营销顾问。
    ['chestnut','teal','kerchief'], ['navy','snow','itamae'], ['black','cherry','laureate'], ['snow','black','master'],
    ['coffee','teal','buyer'], ['choco','honey','architect'], ['rust','violet','trainer'], ['straw','navy','agent']
  ];
  // 60–83 are visiting versions of the 24 neighbourhood silhouettes.
  // Hair, clothes, travel accessory, headwear, accent. Cache by full face ID.
  const visitors=[
    ['straw','teal','camera','ribbon','sky'], ['ash','rust','case','fedora','navy'],
    ['snow','plum','pack','bud','leaf'], ['black','seafoam','tote','pins','honey'],
    ['choco','cherry','pack','badge','honey'], ['ash','sky','camera','scarf','cherry'],
    ['coffee','melon','tote','pins','teal'], ['gold','violet','case','star','seafoam'],
    ['peach','leaf','pack','ribbon','violet'], ['plum','sky','camera','pins','berry'],
    ['sea','honey','pack','visor','cherry'], ['straw','cherry','tote','bud','teal'],
    ['berry','navy','camera','badge','seafoam'], ['snow','rust','case','fedora','honey'],
    ['straw','sky','camera','visor','blue'], ['gold','plum','tote','ribbon','berry'],
    ['sea','honey','pack','badge','cherry'], ['ash','cherry','case','scarf','honey'],
    ['black','melon','pack','star','leaf'], ['plum','honey','camera','badge','berry'],
    ['snow','leaf','tote','bud','teal'], ['rust','seafoam','case','star','honey'],
    ['snow','teal','camera','visor','rust'], ['berry','navy','pack','ribbon','sky']
  ];
  const visitingSkin={1:['#b86449','#8e4140'],4:['#e9955e','#bc5840'],7:['#ce744a','#a44d43'],
    12:['#f4b476','#c96752'],15:['#dc8057','#ad5144'],18:['#f2a970','#cc6957'],22:['#b95e45','#8e3c3e']};
  function paint(c,id,side,back,act,step,blink,bob){
    const guest=visitors[id-60];
    if(guest)id-=60;
    const [hair,shirt]=guest||jobs[id], [H,h,m,l]=swatches[hair], [B,b,d,u]=swatches[shirt];
    const a=id<24&&id%3===2, // 小动物
          long=[0,3,9,12,15,18,21,26,28,30,32].includes(id), cooking=act==='cook',
          eating=act==='eat', joy=act==='happy', walking=act==='walk', sitting=act==='sit'||act==='dine'||eating||joy,
          chef=id>=24&&id<=29, glasses=id===1||id===6||id===21||id===30, kimono=id===3||id===9||id===6,
          complexion=guest&&visitingSkin[id],
          skin=complexion?complexion[0]:[4,10,16,19,22,25,27,31,33].includes(id)?'#ffbf85':'#ffdbad',
          shade=complexion?complexion[1]:skin===peach?'#e38d66':'#ed956e',
          pet=a?(id===17?m:id===5||id===11||id===2?'#ffdfad':m):skin;
    let dy=0;
    function r(x,y,w,z,col){c.fillStyle=col;c.fillRect(16+x,y+dy,w,z)}
    const line=(x,y,w,col)=>r(x,y,w,1,col), p=(x,y,col)=>r(x,y,1,1,col);
    // Horizontal scanlines with individually stepped corners.
    function shape(x,y,w,rows,col){
      rows.forEach((n,i)=>line(x+n,y+i,w-2*n,col))
    }
    function inset(rows){
      return rows.slice(1,-1).map((v,i)=>Math.max(v+1,rows[i],rows[i+2]))
    }
    function q(x,y,w,z,col,n=1){
      r(x+n,y,w-n*2,z,col);
      if(z>n*2)r(x,y+n,w,z-2*n,col);
      if(n===2)r(x+1,y+1,w-2,z-2,col)
    }
    function orb(x,y,w,z,col,light,edge=ink){
      const n=w>=8&&z>=7?2:1;
      q(x,y,w,z,edge,n); q(x+1,y+1,w-2,z-2,col,n>1&&w>=10&&z>=9?2:1);
      if(light){line(x+2,y+1,Math.max(w-5,1),light);if(z>=6)p(x+1,y+2,light)}
    }
    function bow(x,y,red='#ec4247',light='#ff9e7b'){
      // x,y is the knot
      for(const i of [-1,1]){
        let xx=x+(i<0?-5:1);
        q(xx,y-3,5,6,ink);r(xx+1,y-2,3,4,red);
        p(xx+(i<0?1:3),y-3,ink);line(xx+1,y-2,2,light);
        line(xx+(i<0?2:1),y,2,'#ae3244');
        p(xx+(i<0?4:0),y-2,ink)
      }
      r(x-1,y-2,3,4,ink);r(x,y-1,1,2,gold)
    }
    function flower(x,y){
      for(const [i,j] of [[-2,0],[0,-2],[2,0],[0,2]]){
        q(x+i-2,y+j-2,5,5,'#682144');q(x+i-1,y+j-1,3,3,'#ff7283');p(x+i-1,y+j-1,pink)
      }
      r(x-1,y-1,3,3,'#df4047');r(x-1,y-1,2,2,gold);
      r(x,y+4,1,4,gold);r(x+2,y+3,1,3,pink)
    }
    // Legs and shoes
    for(const i of [-1,1]){
      const stride=walking?(step===1?i:step===3?-i:0):0, lift=stride>0?2:0,
            xx=(i<0?-5:0)+(side?stride*2:0);
      q(xx,31+(sitting?1:0),5,7-lift-(sitting?1:0),ink);
      r(xx+1,32,3,3-lift,kimono||chef||id===10?white:swatches.navy[1]);
      line(xx+1,36-lift,3,kimono?'#c85436':'#6e3c3d');
      if(side)r(xx+4,35-lift,2,2,ink);
      p(xx+1,35-lift,'#c68a67');
    }
    dy=bob;
    // A small tail and backpack behind clothing.
    if(a&&!back&&(id===2||id===5||id===17||id===11)){
      let x=side?-11:6;
      orb(x,27,6,6,id===17?h:m,l);
      r(side?-8:6,31,3,2,ink);line(side?-8:6,31,2,h);
      if(id===2||id===11)line(x+1,29,4,H)
    }
    if(side&&id===16)orb(-10,24,6,9,'#b76237',gold);
    // Tunic
    const X=side?-5:-6,W=side?10:12;
    q(X,22,W,13,ink,2);q(X+1,23,W-2,11,B);
    r(X+1,25,W-2,7,b);r(X+2,25,W-4,6,d);
    line(X+2,28,W-6,u);
    if(!back){
      const f=side?3:0;
      r(f-3,24,6,2,B);r(f-1,26,2,2,B);r(f-2,24,4,2,white);
      if(id>=26){
        // Jackets, medals and apron cords distinguish the team even from behind.
        if(chef){
          const trim=id===26?'#9dfad0':id===27?'#435483':gold;
          for(let k=0;k<4;k++){
            line(f-4+k,25+k,2,id===29?'#e75239':white);
            line(f+2-k,25+k,2,trim)
          }
          r(X+1,30,W-2,4,id===29?B:id===27?'#383861':white);
          line(X+1,30,W-2,trim);line(X+2,31,W-4,id===26?'#52cebf':id===27?'#746e98':'#cb6135');
          p(f-3,27,gold);p(f-3,29,gold);
          if(id===29){r(f-2,30,3,3,'#ed9b35');p(f-1,31,white);p(f,32,gold)}
        }else if(id===30||id===33){
          r(f-2,25,4,7,white);r(f-1,26,2,5,id===30?'#ffbd4d':'#eb4937');
          for(let i=0;i<3;i++){p(f-3+i,26+i,u);p(f+2-i,26+i,u)}
          p(f-3,28,gold);p(f,32,gold);line(f-4,29,2,white);
        }else if(id===31){
          r(f-2,25,4,9,'#39527e');line(f-2,26,4,'#84b5e2');
          for (const i of [-4,2])r(f+i,25,2,6,white);
          line(X+1,30,W-2,white);line(X+1,32,W-2,'#97533c')
        }else{
          r(f-1,25,2,8,'#e2ecec');
          for(let i=0;i<4;i++){line(f-4+i,25+i,2,'#452a5b');line(f+2-i,25+i,2,'#55decc')}
          orb(f-3,28,6,6,'#e38a31',white);r(f-2,30,4,2,gold);p(f-1,30,white);
        }
      }else if(chef){
        for(let i=0;i<4;i++){line(f-3+i,25+i,2,'#c0a4a1');line(f+2-i,25+i,2,white)}
        r(X+1,30,W-2,4,white);line(X+1,31,W-2,id===24?swatches.navy[2]:swatches.cherry[1]);
        p(f+1,28,ink)
      } else if(kimono){
        for(let i=0;i<4;i++){line(f-3+i,25+i,2,white);line(f+2-i,25+i,2,gold)}
        r(X+1,29,W-2,3,'#cc7226');line(X+1,29,W-2,gold);line(X+1,30,W-2,'#ffcc59');p(f,30,white);
      } else if(id===1||id===10){
        r(f-2,25,4,2,white);r(f-1,26,2,4,id===1?'#ec5043':gold);
        if(id===10)line(f-3,27,2,'#c6bce9');
        p(f,31,gold);p(f,33,gold);
      } else if(id===12||id===4){
        for(let k=0;k<3;k++)line(X+1,27+2*k,W-2,white);
      } else if(id===22||id===7||id===16||id===21){
        r(f-1,25,3,8,white);r(f-1,25,1,8,'#b0c5cc');
        p(f+1,28,B);p(f+1,30,B)
      } else if(id===0||id===18||id===15){
        r(f-3,25,2,6,white);r(f+1,25,2,6,white);
        r(f-3,28,6,5,white);p(f-2,27,ink);p(f+1,27,ink);
        line(f-1,30,2,id===18?swatches.sky[2]:rose)
      } else {
        const scarf=id===19?gold: '#f79139';
        r(X+1,25,W-2,2,scarf);
        line(X+1,25,W-2,id===19?'#fff5a4':gold);
        if(a){r(f-2,26,4,3,ink);r(f-1,26,2,2,gold);p(f-1,26,white)}
        else r(f+2,26,2,4,scarf);
      }
    } else {
      line(X+2,26,W-4,u);
      if(id===16||id===10){orb(-5,24,10,9,'#a74c31','#ed9151');r(-3,28,6,3,'#773641');p(0,28,gold)}
      if(chef){line(-5,31,10,white);q(-2,30,4,4,'#eac6b8');p(-2,33,white);p(1,33,white)}
      if(kimono){r(-5,29,10,3,gold);bow(0,29,'#ed8a35',gold)}
      if(id===0||id===18||id===15){r(-3,25,2,8,white);r(1,25,2,8,white);line(-4,30,8,white)}
      if(a){line(-4,26,8,gold);orb(-3,29,6,6,id===5?white:m,l)}
    }
    if(back&&id>=26){
      if(chef){line(-5,30,10,id===26?'#9dfad0':id===27?'#3e4575':gold);p(0,31,gold)}
      if(id===31){r(-4,25,2,8,white);r(2,25,2,8,white);line(-5,30,10,white)}
      if(id===32){line(-4,27,8,white);line(-3,28,6,'#66dfd6');line(-1,29,2,white)}
      if(id===33)line(-4,30,8,b)
    }
    function arm(i){
      const swing=walking?(step===1?i:step===3?-i:0):0;
      let ax=(side?-4:i<0?-9:4)+swing,ay=25+(swing>0?-1:0), end=ay+(sitting?3:4);
      if(side&&i===1) return;
      q(ax,ay,5,6,ink);r(ax+1,ay+1,3,4,b);r(ax+1,ay+1,2,3,d);line(ax+1,ay+1,2,u);
      if(id>=26){line(ax+1,ay+3,3,id===28||id===29?gold:white)}
      if(kimono){r(ax,ay+4,5,3,ink);r(ax+1,ay+4,3,2,d);line(ax+1,ay+5,3,gold)}
      else {
        q(ax,end,5,4,ink);r(ax+1,end+1,3,2,pet);
        if(side&&sitting){r(ax+2,end+1,6,3,ink);line(ax+2,end+2,5,pet)}
      }
    }
    if(!joy&&act!=='dine'&&act!=='craftBody'&&act!=='craftLook'&&(!cooking||back)){arm(-1);arm(1)}
    // Back hair and ornaments behind the head.
    dy+=sitting?1:0;
    function bun(x,y,w,z){
      orb(x,y,w,z,h,m);
      line(x+3,y+2,w-5,m);p(x+2,y+3,l);line(x+3,y+1,2,l);
      line(x+2,y+z-2,w-4,H)
    }
    if(id===28||id===30)bun(side?-13:-6,1,12,9);
    if(id===32){
      const px=-16;
      shape(px,7,10,[3,2,1,0,0,0,0,1,1,1,2,2,2,2,3,3],ink);
      shape(px+1,8,8,[3,1,0,0,0,0,1,1,1,2,2,2,2,3],m);
      r(px+2,11,2,5,h);r(px+3,10,2,4,l);r(px+4,16,1,4,h);
      orb(-13,6,6,6,'#cc78ed','#f8bce4')
    }
    if(id===6)bun(side?-12:-5,1,11,9);
    if(id===3){bun(-14,2,10,10);if(!side)bun(4,2,10,10)}
    if(id===18||id===15){
      const count=id===18&&!side?2:1;
      for(let i=0;i<count;i++){
        const x=i?8:-15;
        shape(x,9,7,[2,1,0,0,0,1,1,1,1,1,1,1,1,0,0,1,2],ink);
        shape(x+1,10,5,[1,0,0,0,1,1,1,1,1,1,1,1,0,0,1],m);
        r(x+2,12,1,10,l);r(x+4,16,1,6,h);
        r(x+1,21,1,3,h);p(x+2,24,h);
        orb(i?7:-12,7,5,5,id===18?'#ef4b5d':'#67efe9',white);
      }
    }
    const base=long?[8,5,3,2,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,4]:[8,5,3,2,1,1,0,0,0,0,0,0,0,0,0,0,1,1,2,3,5,8];
    shape(-12,4,24,base,ink);
    const headInside=inset(base);
    shape(-12,5,24,headInside,H);
    shape(-12,5,24,headInside.slice(0,-2),h);
    shape(-10,5,20,[6,3,2,1,0,0,0,0,0,1,2,4,7],m);
    if(a){
      shape(-12,5,24,headInside.slice(0,-2),m);
      shape(-9,5,18,[6,3,1,1,0,0,2,4],l);
      if(id===2||id===5||id===20||id===11)r(-5,7,11,5,m)
    }
    // Front and profile use the same face with the nose and eyes displaced.
    const f=side?4:0, right=side?1:0;
    if(!back){
      if(!a){
        if(!long&&id!==7){
          orb(-12,16,5,6,skin,shade);
          if(!side)orb(7,16,5,6,skin,shade);
        }
        const fx=side?-6:-10,fw=side?18:20;
        const jaw=[5,3,2,1,1,0,0,0,0,0,0,1,2,4,6];
        shape(fx,11,fw,jaw,ink);
        shape(fx,12,fw,inset(jaw),shade);
        shape(fx,13,fw,inset(jaw).slice(1),skin);
        if(id===13){
          shape(fx,5,fw,[7,5,3,2,2,1,1,1,1,1,1,1,1],skin);
          line(fx+5,6,6,'#ffedca');line(fx+4,7,2,'#ffedca');
        }
        if(side)orb(-7,17,5,5,skin,shade)
      } else {
        const animalSkin=id===5||id===2||id===11||id===20;
        if(animalSkin){
          if(id===5||id===2){
            shape(-10+right*4,15,20-right*4,[7,6,5,2,0,0,1,2,4,6],id===5?'#ffefd1':'#ffe8b7');
          }else shape(f-6,18,12,[4,2,1,0,0,1,2],id===20?'#ffca7c':'#ffdb99')
        }
        if(id===11||id===14){
          for(let i=0;i<2;i++)q(f+(i?-9:1)-(i===0?right:0),14,i===0&&side?6:8,8,id===14?'#48324a':'#613138',2);
          line(f-1,19,2,white)
        }
        if(id===2||id===17){
          for(let i=-1;i<=1;i++)r(f-1+i*4,7,2,i===0?5:3,id===2?'#d77132':'#835073')
        }
        if(id===5){line(f-6,13,3,'#ffe89e');line(f+3,13,3,'#ffe89e')}
        if(id===2||id===17||id===5){
          line(-11,18,3,H);line(-10,20,3,H);if(!side){line(8,18,3,H);line(7,20,3,H)}
        }
      }
    }
    if(!a&&id!==13){
      // Curved fringes and locks.
      if(!back){
        const left=side?-6:-10, span=side?17:20;
        if(id===9||id===3||id===0){
          r(left,10,span,5,H);r(left,9,span,5,m);
          for(const xx of [left+3,left+8,left+12]){r(xx,12,1,3,h);p(xx+1,14,shade)}
          line(left+1,13,2,h);line(left+9,13,3,h);
        }else{
          r(left,10,span,3,m);
          for(let i=0;i<3;i++){
            let s=left+1+i*5;
            const high=i===0?3:i===1?2:1;
            for(let j=0;j<=high;j++){
              line(s-j,12+j,5-j,H);line(s-j,11+j,5-j,m);
              p(s-j,11+j,h);
            }
          }
          line(left+13,12,4,h);line(left+15,13,2,H)
        }
        if(!side){
          for(const i of [-1,1]){
            let xx=i<0?-11:8;
            r(xx,11,3,5,h);r(xx,12,3,2,m);r(xx+(i<0?0:2),14,1,long?9:4,h);
            r(xx+(i<0?1:1),14,1,4,H);r(xx+(i<0?2:0),13,1,2,H);
            if(long){r(i<0?-11:9,18,2,6,h);p(i<0?-11:10,24,H);r(i<0?-10:9,19,1,3,m)}
          }
        }else{
          r(-10,11,6,5,h);r(-9,11,7,4,m);r(-4,13,2,4,h);
          r(-3,16,1,3,H);r(-2,14,1,2,H);
          if(long){r(-10,17,4,7,h);r(-9,16,2,7,m);r(-7,19,1,4,H)}
        }
      } else {
        shape(-10,10,20,[1,0,0,0,0,0,0,0,1,2,3],m);
        for(let i=0;i<6;i++){let x=-9+3*i;r(x,16+(i%3),1,4,h);r(x+1,18+(i%3),1,4,h)}
        if(long)for(let i=0;i<4;i++)r(-8+i*5,20,2,4,h);
      }
      line(-8,9,3,l);line(-6,8,5,l);line(1,8,3,l);line(5,9,2,l);
      p(-9,10,l);p(-4,9,l);line(-6,6,3,l);p(4,8,l);
      if(id===10||id===22||id===7||id===25){
        for(let i=0;i<(id===22?3:1);i++){
          const k=i*6-7;
          for(let j=0;j<6;j++){
            line(k+(j>>1),3+j,2+j,ink);if(j>0)line(k+1+(j>>1),3+j,j,j===2?l:m)
          }
          line(k+4,8,4,m)
        }
      }
    }
    if(back&&id===13)shape(-9,5,18,[6,3,2,1,0,0,0,1,2,4],skin);
    // Eyes, blush and mouths.
    if(!back){
      for(const i of [-1,1]){
        const ex=f+(i<0?-5:(side?4:5)), ey=act==='craftLook'?18:17, thin=side&&i===1;
        const eyeWhite=id===14||id===11||id===17;
        const eyeColor=eyeWhite?'#25192e':ink;
        if(id===13||id===6)line(ex-2,14,4,'#947177');
        else if(!a&&!glasses)line(ex-1,15,thin?2:3,H);
        if(eyeWhite)q(ex-2,16,5,5,id===17?'#fbe167':'#ffe3be');
        if(blink||joy||(eating&&step===1)){
          line(ex-1,ey+1,3,eyeColor);
          if(!blink||joy){p(ex-1,19,eyeColor);p(ex+1,19,eyeColor);p(ex,17,eyeColor)}
        }else{
          const eyeW=thin?2:3;
          r(ex-1,ey-1,eyeW,5,eyeColor);
          line(ex-1,ey+3,eyeW-1,id===7||id===18?'#227690':a?'#754037':'#854442');
          p(ex-1,ey,white);if(!thin&&long){p(ex+(i*2),ey-1,eyeColor);p(ex+1,ey+2,'#d07e70')}
        }
        if(glasses){
          const glassesInk=id===21?'#97403f':'#472e40';
          line(ex-2,15,5,glassesInk);line(ex-2,21,5,glassesInk);r(ex-3,16,1,5,glassesInk);
          if(!thin)r(ex+3,16,1,5,glassesInk);
          if(i<0)line(ex+3,17,4,glassesInk);
          p(ex-2,16,white);p(ex-2,17,'#ffefe7')
        }
        const bx=i<0?ex-3:ex;
        if(!thin){line(bx,21,3,rose);line(bx+1,20,2,pink);p(bx,20,rose)}
        else line(ex-1,21,2,rose)
      }
      if(id===13){
        shape(f-5,20,10,[3,1,0,0,1,3],ink);shape(f-4,21,8,[2,0,0,1],m);
        line(f-1,21,2,H);line(f-1,23,2,h)
      }
      if(id===23){
        orb(f-3,19,6,5,'#fc7e80',pink,'#aa3b52');r(f-2,21,1,2,H);r(f+1,21,1,2,H)
      }else if(a&&id!==8){
        line(f-2,19,4,ink);line(f-1,20,2,ink);
        p(f-1,19,'#926352');line(f-1,21,2,ink);line(f-3,22,2,ink);line(f+1,22,2,ink);
        if(joy||id===5){r(f-1,22,2,2,'#f4566a');line(f-1,24,2,ink)}
      }else if(joy||eating&&step===1){
        r(f-2,21,4,2,ink);line(f-1,23,2,ink);line(f-1,22,2,'#ff6161')
      }else if(id!==13){
        line(f-1,22,2,'#8f4039');
        if(id===8||id===0||id===18){p(f-2,21,'#8f4039');p(f+1,21,'#8f4039')}
      }
    }
    if(a){
      for(const i of [-1,1]){
        const x=i<0?-12:4,earCol=id===14?'#412c42':m;
        if(id===2||id===5||id===17){
          for(let j=0;j<8;j++){
            let xx=i<0?x:x+6-j;
            if(j<5)line(xx,2+j,j+2,ink);
            else p(i<0?x:x+7,2+j,ink);
            if(j>0)line(xx+1,2+j,j,l);
            if(j>1)line(xx+(i<0?1:2),2+j,j-1,m);
            if(!back&&j>2&&j<7)line(xx+(i<0?2:3),2+j,j-2,j>4?'#f88a71':pink);
          }
          if(!back&&id!==5){r(f-1,8,2,3,id===2?'#d77132':h);p(f-1,11,h)}
        }
        else if(id===8){
          let ex=i<0?-9:3;
          orb(ex,0,6,11,m,l);
          if(!back)r(ex+2,2,2,6,rose);
          r(ex+1,8,4,3,m);
          if(i<0&&!guest)bow(-7,7,'#e64371',pink);
        }else if(id===23){
          orb(x,4,8,7,m,l);r(x+2,6,3,3,h);line(x+1,10,6,m)
        }else{
          orb(x,2,8,8,earCol,id===14?'#644e60':l);
          q(x+2,4,4,4,id===14?'#261e31':H);
          r(i<0?x+4:x,7,4,3,m);
        }
      }
    }
    // Unique hats, hairpins, scarves and work uniforms.
    if(id===0&&!guest)bow(side?-7:5,6);
    if(id===3){flower(-9,10);if(!side)flower(9,10)}
    if(id===9)flower(-9,11);
    if(id===6&&back)bun(-6,3,12,9);
    if(id===15&&back){bun(-6,6,12,12);bun(-5,11,10,15);line(-4,11,8,u)}
    if(id===7){
      for(const i of [-1,1]){
        let xx=i<0?-11:8;
        if(side&&i===1)continue;
        for(let j=0;j<5;j++)r(i<0?xx+j:xx-j,9-j,3,3,ink);
        r(xx,10,3,7,ink);r(xx+1,10,1,7,d);
        orb(side?-10:i<0?-14:9,13,side?9:5,9,ink,'#719db3');
        q(side?-8:i<0?-13:10,15,side?5:3,5,d);
        if(side){line(-7,16,3,u);p(-6,18,ink)}
      }
      line(-6,4,12,ink);line(-6,5,12,d);line(-7,6,14,ink);line(-7,5,1,ink);line(6,5,1,ink)
    }
    if(id===4||id===16||id===19||id===12||id===24){
      const primary=guest?d:id===12?'#db3943':id===19?'#4ebdae':id===24?'#fff9eb':d,
        edge=guest?b:id===12?'#892539':id===19?'#267083':id===24?'#b3a4ae':b,
        top=guest?u:id===12?'#ff7858':id===19?'#a5ffe2':id===24?'#ffffff':u;
      if(id===24){
        shape(-12,0,24,[3,1,0,0,0,0,1,1,1,1,1,1,2,5],ink);
        shape(-11,1,22,[2,0,0,0,0,1,1,1,1,1,1,2],primary);
        for(let x=-8;x<11;x+=5)r(x,4,1,3,edge);
        line(-10,8,20,edge);r(8,2,2,6,'#d5cccf');r(7,9,3,3,'#d5cccf');
        line(-9,11,18,'#ede1df');line(-9,10,18,'#d73640');line(-5,10,3,'#ff7654')
      }else{
        shape(-12,2,24,[9,6,4,3,2,1,1,1,1,1,2],ink);
        shape(-11,3,22,[8,5,3,2,1,1,1,1,1],primary);
        line(-5,5,9,top);line(-7,6,5,top);line(-8,7,3,top);line(6,7,2,edge);r(7,8,2,3,edge);
        if(id===16){
          q(-14,10,28,4,ink);r(-13,11,26,2,primary);line(-10,9,20,'#fff8a4');
          r(-12,7,4,4,'#ffde58');r(-11,8,2,2,'#f55b48')
        } else if(id===19){
          orb(-3,0,6,5,gold,white);q(-12,9,24,5,ink);r(-11,10,22,3,primary);
          for(let k=-10;k<11;k+=3)r(k,10,1,3,edge);
          line(-10,11,20,top);
          q(side?-10:-8,10,5,3,white);line(side?-9:-7,11,3,'#c75537')
        } else if(id===12){
          q(-13,6,24,5,ink);q(-12,6,22,4,primary);
          line(-10,7,7,top);line(-8,10,16,edge);
          r(-4,1,3,3,ink);r(-4,3,2,1,edge);r(-10,8,3,2,gold);
        } else {
          line(-2,2,4,ink);line(-1,3,2,edge);
          if(!back){
            q(f-3,5,6,5,white);r(f-1,6,2,3,rose);line(f-2,7,4,rose);
            q(side?0:-10,10,15+(side?0:5),4,ink);line(side?1:-9,11,side?13:18,top);
            line(side?1:-9,12,side?13:18,edge)
          } else {
            q(-4,9,8,4,H);line(-4,11,8,top)
          }
        }
      }
    }
    if(id===25){
      r(-12,9,24,5,ink);r(-11,10,22,3,'#dc303c');line(-10,10,20,'#ff7560');
      if(!back)q(f-2,10,5,3,white);
      if(side||back){let x=side?-11:0;bow(x,11);r(x-3,13,2,6,'#b82139');r(x,13,2,4,'#ee554d')}
    }
    if(id===26){
      // Seafoam patterned tenugui tied at the nape.
      const rows=[8,5,4,3,2,1,1,0,0,0,0,1];
      shape(-12,2,24,rows,ink);shape(-12,3,24,inset(rows),'#2f9588');
      shape(-11,3,22,[7,4,3,2,1,1,0,0,0],'#56cdb2');
      line(-8,6,5,'#cbffda');line(-5,5,7,'#96efd4');
      line(-11,11,22,'#d5ffed');line(-10,12,20,'#196056');
      for(let k=-9;k<=9;k+=5){line(k,8,2,white);p(k+1,9,'#8cf2c9');p(k+2,9,'#217777')}
      if(!back){r(f-2,9,4,2,white);line(f-1,9,2,'#f37659')}
      if(side||back){
        const x=side?-10:0;
        q(x-4,12,5,9,ink);r(x-3,13,3,6,'#46b9a9');p(x-3,17,white);
        bow(x,12,'#56cdb2','#b6ffda')
      }
      if(!back){p(f-2,21,'#9c4540');p(f+1,21,'#9c4540')}
    }
    if(id===27){
      const rows=[4,2,1,1,0,0,0,0,0,0,0,1];
      shape(-12,2,24,rows,ink);shape(-12,3,24,inset(rows),'#363b68');
      line(-9,4,17,'#7d85b9');r(-10,5,3,5,'#535891');r(7,5,2,5,'#252d52');
      line(-11,9,22,'#6d72ad');line(-11,11,22,white);
      if(!back){
        q(f-6,5,12,6,'#242448');q(f-5,5,10,5,white);
        q(f-2,6,6,3,'#dc553e');r(f-4,6,1,3,'#dc553e');p(f-3,7,'#dc553e');p(f+2,7,ink);
        for(let i=0;i<2;i++){
          const ex=f+(i?3:-7);line(ex,14,4,H);line(ex+(i?0:2),15,2,H)
        }
        line(f-4,22,8,H);line(f-3,21,6,h);line(f-1,22,2,'#ae664c');
        line(f-2,24,4,H);line(f-1,25,2,h)
      }
    }
    if(id===28){
      // Laurel, gold hairpin and a crossed silk sash.
      if(back)bun(-6,2,12,10);
      for(let i=0;i<5;i++){
        const x=(side?-13:-8)+i*2;line(x,3+i,3,gold);p(x+2,3+i,'#bc722b')
      }
      orb(side?-15:-10,1,5,5,'#e17522',white);p(side?-13:-8,3,gold);
      r(-12,9,24,5,ink);r(-11,10,22,3,'#d2313b');line(-10,10,20,'#ff7362');line(-11,12,22,gold);
      for(let i=-7;i<=7;i+=5){line(i,11,2,'#ffae58');p(i+2,10,white)}
      if(!back){r(f-1,9,3,3,gold);p(f,10,white)}
      flower(-9,9);r(-11,13,1,6,gold);r(-12,17,2,2,'#ff7856');p(-11,19,white);
      if(!back){line(f-1,22,2,'#e24844');p(f+1,21,'#b94145')}
    }
    if(id===29){
      const rows=[3,1,0,0,0,0,0,1,1,1,1,1,2];
      shape(-13,0,26,rows,ink);shape(-13,1,26,inset(rows),'#322a45');
      line(-10,1,20,'#806176');line(-11,2,22,'#5a4161');
      for(let i=-10;i<=10;i+=4){r(i,3,2,4,'#564161');p(i,3,'#846371')}
      line(-11,7,22,'#cb6824');line(-11,8,22,gold);line(-10,11,20,'#ffb640');
      if(!back){
        orb(f-4,4,8,8,'#d14038',white,'#f6ad37');q(f-2,6,4,4,gold);p(f-1,7,white);
        for(const i of [-1,1]){
          const xx=f+(i<0?-8:2);
          line(xx,14,5,h);line(xx+1,14,4,white);line(xx+(i<0?3:0),15,3,h);
        }
        const beard=[5,3,0,1,2,4,5,6];
        shape(f-7,20,14,beard,ink);shape(f-7,21,14,inset(beard),h);
        line(f-4,21,8,m);line(f-5,22,10,white);line(f-2,23,4,m);line(f-1,23,2,'#a06560');
        line(f-2,24,4,white);line(f-1,25,2,m);
      }
    }
    if(id===30){
      if(back)bun(-6,2,12,9);
      r(-10,10,6,2,ink);line(-10,10,5,gold);line(-9,12,4,'#ffd8af');
      orb(-12,8,5,5,'#12b199',white);p(-10,11,'#7cfbdf');
      if(!back){r(side?-6:-11,20,2,3,gold);p(side?-6:-11,21,white);if(!side)r(9,20,2,3,gold)}
    }
    if(id===31){
      const rows=[8,5,3,2,1,1,0,0,0,0,0,1];
      shape(-12,2,24,rows,ink);shape(-12,3,24,inset(rows),'#d86621');
      shape(-11,3,22,[7,4,2,1,1,0,0,0],'#ffb32c');line(-7,6,4,'#fff598');line(-5,5,5,'#ffe86e');
      r(f-2,2,4,8,'#c16b27');r(f-1,2,2,8,'#ffdf54');line(f-1,2,2,ink);
      if(!back){q(f-4,6,8,6,white);line(f-2,8,5,'#208476');r(f,7,1,3,'#208476')}
      q(side?-12:-14,10,28,4,ink);line(side?-11:-13,11,26,'#ffe16b');line(side?-11:-13,12,26,'#e3841f');
      if(!back){p(f+1,21,'#ad443a');line(f-1,22,2,'#ad443a')}
    }
    if(id===32){
      if(back){bun(-6,5,12,11);bun(-4,10,10,15);line(-3,10,9,'#d381df')}
      for(let i=0;i<7;i++){
        const x=-12+i,y=11-i;
        r(x,y,3,4,ink);r(x+1,y+1,1,3,'#b76be5')
      }
      r(-12,11,3,6,ink);r(-11,11,1,5,'#ab78df');
      if(side||back){line(-6,5,10,ink);line(-5,6,9,'#bb7eea')}
      const ap=side?-9:-14;
      orb(ap,13,7,8,'#413857','#f4b0ed');q(ap+2,15,3,4,'#b865cd');p(ap+3,16,white);
      if(!back){
        line(ap+3,20,2,ink);line(ap+4,21,2,ink);line(ap+5,22,5,ink);
        q(ap+8,21,4,3,ink);line(ap+9,22,2,'#70dfce')
      }
      line(-5,10,4,gold);line(-4,12,4,white)
    }
    if(id===33){
      // Brushed blond quiff, blue reflections on shaded lenses.
      for(let y=0;y<6;y++){
        line(-8+y,2+y,6+y,ink);if(y>0)line(-7+y,2+y,4+y,m)
      }
      line(-7,3,7,ink);line(-6,3,5,m);line(-5,4,6,m);line(-4,5,6,m);
      line(-5,5,4,l);line(-3,6,6,l);
      if(!back){
        line(side?-8:-11,16,side?18:22,'#3c2a39');
        for(let i=0;i<2;i++){
          const xx=f+(i===0?-9:1),ww=side&&i===1?6:8;
          q(xx,15,ww,6,ink);line(xx+1,15,ww-2,'#835249');line(xx+1,16,ww-2,'#395781');
          line(xx+1,17,ww-3,'#344266');line(xx+2,16,2,'#80dded');p(xx+1,17,'#c4ecf3');
          line(xx+2,20,ww-4,'#5b3f53');
        }
        line(f-1,22,3,'#993733');p(f+2,21,'#993733')
      }
    }
    if(id===21){line(-10,12,4,gold);line(-10,14,4,white)}
    if(id===22)r(side?-6:-11,20,2,3,gold);
    dy=bob;
    if(guest){
      const [, ,bag,hat,accent]=guest,[base,shade,main,lit]=swatches[accent];
      const swing=walking?(step===1?-1:step===3?1:0):0;
      dy+=sitting?1:0;
      if(hat==='fedora'){
        q(-9,2,18,10,ink,2);q(-8,3,16,8,'#edb262',2);
        line(-6,3,12,'#ffe38b');r(-8,7,16,3,shade);line(-7,7,12,main);
        q(-13,9,26,4,ink);r(-12,10,24,2,'#ffd87e');line(-10,10,14,white)
      }else if(hat==='visor'){
        q(-12,7,24,5,ink);r(-11,8,22,3,main);line(-10,8,20,lit);
        if(!back){q(side?-3:-10,10,side?18:20,4,ink);r(side?-2:-9,11,side?16:18,2,shade);line(side?-1:-8,11,side?14:16,lit)}
      }else if(hat==='ribbon'){
        bow(side?-8:id===8?-7:6,id===8?8:6,main,lit)
      }else if(hat==='pins'){
        const x=side?-10:8;
        for(let j=0;j<2;j++){
          const z=x+j*3;
          r(z,5+j,1,9,gold);orb(z-2,3+j,5,5,main,lit);
          line(z-1,13+j,3,lit);p(z,15+j,white)
        }
      }else if(hat==='bud'){
        r(-1,4,2,5,ink);r(0,4,1,4,main);
        orb(-6,1,7,5,main,lit);orb(0,2,6,5,main,lit);
        p(-2,4,base);p(1,5,base)
      }else if(hat==='scarf'){
        q(-11,8,22,4,ink);r(-10,9,20,2,main);line(-9,9,16,lit);
        bow(-10,10,main,lit)
      }else{
        const x=hat==='star'?-9:side?-8:-6,y=hat==='star'?10:8;
        orb(x-3,y-3,7,7,shade,lit);r(x-2,y,5,1,gold);r(x,y-2,1,5,gold);p(x,y,white)
      }
      dy=bob;
      if(bag==='pack'||(back&&bag==='camera')){
        if(side||back){
          const x=side?-12:-6,w=side?8:12;
          orb(x,23,w,12,shade,lit);q(x+1,27,w-2,6,main);
          line(x+1,28,w-2,lit);r(x+Math.floor(w/2)-1,28,2,3,gold);p(x+2,25,white)
        }else{
          for(const x of [-5,3]){r(x,25,2,7,base);r(x,25,1,6,main);line(x,29,2,gold)}
          line(-3,29,6,shade);line(-1,29,2,white)
        }
      }else if(bag==='camera'){
        const x=side?2:-5;
        r(x+1,25,1,4,base);r(x+8,25,1,4,base);
        q(x,27,11,7,ink);r(x+1,28,9,5,'#59637e');line(x+1,28,9,'#c4ced5');
        orb(x+3,28,6,5,'#234979','#8ce9f8');line(x+5,29,2,white);p(x+1,30,rose);p(x+1,31,gold)
      }else if(!sitting){
        const x=(side?-12:-14)+swing,y=28+(swing>0?-1:0);
        q(x+2,y-3,6,5,ink);r(x+3,y-2,4,3,lit);
        if(bag==='case'){
          orb(x,y,10,9,main,lit);r(x+2,y+2,1,5,shade);r(x+6,y+2,1,5,shade);
          r(x+3,y+3,4,3,white);line(x+4,y+4,2,rose);
          p(x+2,y+9,ink);p(x+7,y+9,ink)
        }else{
          q(x,y,10,8,ink);r(x+1,y+1,8,6,white);line(x+1,y+1,8,lit);
          line(x+3,y+4,4,main);r(x+4,y+3,2,3,main);p(x+5,y+4,gold)
        }
      }
    }
    // Props move with the advisor's hand during a walking cycle.
    if(id>=30&&!joy){
      const swing=walking?(step===1?-1:step===3?1:0):0;
      if(id===30&&!back){
        const x=(side?-3:-10)+swing,y=26;
        q(x,y,9,10,ink);r(x+1,y+1,7,8,'#a45530');r(x+2,y+2,5,6,white);
        line(x+2,y,5,ink);line(x+3,y+1,3,'#b1b7b6');
        line(x+3,y+3,3,'#479883');line(x+3,y+5,3,'#8cbdb9');line(x+3,y+6,2,'#8cbdb9');
        r(x,y+4,3,3,ink);r(x,y+4,2,2,skin)
      }
      if(id===31){
        const x=(side?-4:-11)+swing,y=26;
        q(x,y,7,10,ink);r(x+1,y+1,5,8,'#4094cf');r(x+1,y+1,1,8,'#87e4ed');
        line(x+1,y+1,5,white);line(x+1,y+7,5,white);r(x+4,y+1,1,8,'#246693');
        r(x-1,y+3,4,4,ink);r(x,y+4,3,2,skin)
      }
      if(id===33){
        const x=(side?-8:-13)+swing,y=31;
        q(x+3,y-3,6,5,ink);r(x+4,y-2,4,2,skin);
        q(x,y,11,6,ink);r(x+1,y+1,9,4,'#8c462f');line(x+1,y+1,9,'#c27645');
        line(x+1,y+3,9,'#5f2d34');r(x+4,y+2,3,2,gold);p(x+5,y+2,white)
      }
    }
    // Arms and props held in front of the face.
    if(joy){
      for(const i of [-1,1]){
        let x=i<0?-11:6;
        q(x,23,5,7,ink);r(x+1,24,3,5,d);
        orb(x,21,5,5,pet,white);
      }
    }
    if(eating&&!back){
      const y=step===1?22:26,xx=side?5:-4;
      q(xx-1,y-1,10,6,ink);q(xx,y,8,4,white);q(xx,y,8,3,'#fa673e');line(xx+2,y,2,'#ffc18a');
      orb(xx-4,y+1,5,5,pet,white);if(!side)orb(xx+6,y+1,5,5,pet,white);
    }
    if(cooking)itamaeHands(c,side,back,step,d,u,skin);
  }
  // Cache finite poses, never time values, so a busy restaurant stays cheap to draw.
  return function person(ctx,x,y,id,dir='down',act='idle',t=0){
    id=(id|0);if(!jobs[id]&&!visitors[id-60])id=0;
    const side=dir==='left'||dir==='right',back=dir==='up',clock=t+id*0.31;
    const step=act==='walk'?Math.floor(clock*9)%4:
      act==='eat'?Math.floor(clock*2.4)%2:act==='cook'?cookPose(clock):0;
    const blink=clock%3.97<0.145&&act!=='happy',
      bob=act==='walk'?(step%2?-1:0):act==='happy'?(Math.floor(clock*5)%2?-1:0):
      act==='cook'?cookLean(step):Math.floor(clock*1.45)%2;
    const key=[id,dir,act,step,+blink,bob].join('/');
    let s=memo.get(key);
    if(!s){
      if(typeof document!=='undefined')s=document.createElement('canvas');
      else if(typeof OffscreenCanvas!=='undefined')s=new OffscreenCanvas(32,38);
      else {
        ctx.save();ctx.translate(Math.round(x),Math.round(y)-38);
        if(dir==='left')ctx.scale(-1,1);ctx.translate(-16,0);
        paint(ctx,id,side,back,act,step,blink,bob);ctx.restore();return;
      }
      s.width=32;s.height=38;const c=s.getContext('2d');
      if(dir==='left'){c.translate(32,0);c.scale(-1,1)}
      paint(c,id,side,back,act,step,blink,bob);
      if(memo.size>1600)memo.clear();memo.set(key,s)
    }
    ctx.drawImage(s,Math.round(x)-16,Math.round(y)-38)
  }
})();

// 12 件厨师服共用同一套刀工、捏饭和装盘动作，画面的左侧由镜像生成。
// 8 帧为一轮。人物只有手臂和肩膀在动，站位的格心永远不挪动。
function cookPose(clock){return Math.floor(clock*6)&7}
function cookLean(phase){return phase===1||phase===3||phase===4?1:0}
function itamaeHands(g,side,back,phase,cloth,trim,skin){
  const ink='#382338',rice='#fffbe7';
  function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  const p=(x,y,c)=>r(x,y,1,1,c);
  function palm(x,y){
    r(x-1,y-2,3,5,ink);r(x-2,y-1,5,3,ink);r(x-1,y-1,3,3,skin);
    p(x-1,y-1,rice);p(x+1,y+1,'#de895f')
  }
  function sleeve(x,y){
    r(x-2,25,5,y-24,ink);r(x-1,26,3,y-25,cloth);
    r(x-1,26,2,2,trim);r(x-1,y-1,3,1,rice)
  }
  const cut=phase<4,rise=cut&&(phase&1)===0;
  if(back){
    // Only the outward sleeve, hand and tip clear the shoulder from behind.
    const y=rise?25:28;
    if(cut){
      r(25,y-2,4,3,ink);r(27,y-5,3,5,ink);r(28,y-4,1,3,'#bbf4ff');
      p(28,y-4,rice)
    }else if(phase===6){
      r(24,23,6,4,ink);r(25,24,4,2,rice);r(25,23,4,2,'#ff7652')
    }
    r(23,y,4,3,ink);r(23,y,3,2,cloth);p(24,y,trim);p(25,y,skin);
    return
  }
  const lift=phase===6?3:phase===5||phase===7?1:0;
  const a=side?17:10,b=side?24:22,y=30-lift;
  if(!side)sleeve(9,30);
  sleeve(side?15:23,30);
  if(side){
    r(15,28,6,4,ink);r(16,29,4,2,cloth);r(17,29,1,2,trim);
  }
  if(cut){
    // Fillet on a palm-sized board. The blade drops twice before plating.
    const x=side?24:16;
    r(x-4,30,9,3,ink);r(x-3,31,7,1,'#f6c775');
    r(x-1,28,5,3,'#bb3342');r(x,28,3,2,'#ff774f');p(x+1,28,'#ffdfad');
    const d=rise?3:0;
    r(a-1,27-d,7,4,ink);r(a+2,27-d,6,4,ink);
    r(a+3,28-d,5,1,'#8cbfd7');r(a+3,29-d,4,1,rice);
    r(a,28-d,2,1,'#d56239');
    palm(a,29-d);
    if(!side)palm(b-1,30);else p(x+3,29,rice);
    if(rise&&phase===2){p(a+7,22,rice);r(a+6,23,3,1,'#fff6ba');p(a+7,24,rice)}
  }else{
    const x=side?22:16;
    r(x-5,y-2,10,6,ink);r(x-4,y-1,8,4,rice);r(x-4,y-2,8,3,'#dd4141');
    r(x-3,y-2,6,2,'#ff8150');p(x-1,y-2,rice);p(x,y-1,rice);
    if(phase>=6){
      r(x-5,y+3,10,1,'#5bd8c2');r(x-4,y+4,8,1,ink);
      r(x+2,y-3,2,1,'#89c442')
    }
    palm(x-5,y+1);palm(x+5,y+1)
  }
}
