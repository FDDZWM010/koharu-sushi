// The same timeline drives the chef's hands in the restaurant, the walking
// camera and the close-up. Positions use the person's feet as the origin.
;(()=>{
  'use strict';
  const ink='#382338', white='#fffbed', gold='#ffde63',steel='#8fbbce',
   riceShadow='#f4bc92', glove='#e2fbff', gloveShade='#8cc3d3',nori='#273044';
  const outfits=[
    ['#a6909a','#eee7df',white,'#536299'],['#383654','#585887','#8989c5','#ec4b47'],
    ['#176366','#25a78e','#8de3b4','#bbf7cb'],['#998895','#f4eee2',white,'#464b89'],
    ['#ae2d46','#f35349','#ff8f74',gold],['#3f2c43','#594461','#876690',gold],
    ['#2d65ba','#499fdd','#94eafd','#c7fcfd'],['#e8722d','#ffae34','#ffe775',white],
    ['#3d8c62','#83c656','#d8f079',white],['#6d4694','#aa72c6','#f8b0db','#c7fcfd'],
    ['#483356','#634774','#96648b','#ff6350'],['#99334e','#cf5359','#f99c75',gold]
  ];
  const ingredients=[
    ['#b33130','#ff7147','#ffdc99'],['#9d2441','#ee425e','#ffad9a'],
    ['#c26429','#ffc62a','#fffaaf'],['#bb2d3b','#f9886f','#fff4bf'],
    ['#237050','#99ca40','#dff889'],['#723131','#c96a37','#ffbd65'],
    ['#b73227','#ff7c20','#ffec65'],['#b85445','#ffe0b7','#fffdf1'],
    ['#bf3c26','#ff952b','#ffe46b'],['#882939','#da524b','#ffd6b8']
  ];
  const grips={down:{x:0,y:-11},up:{x:10,y:-16},right:{x:14,y:-12},left:{x:-14,y:-12}};
  const scooped=f=>f===6||f===8;
  function craftStage(p,r={}){
    if(p==null||p<0)return '整理案台';
    if(p<.105)return '取食材';
    if(p<.3)return scooped(r.fish)?'舀取馅料':'落刀切片';
    if(p<.38)return '取醋饭';
    if(p<.475)return r.base===2?'摊平醋饭':'捏合饭团';
    if(p<.565)return r.base===1?'围上海苔':r.base===2?'铺上馅料':'覆上食材';
    if(p<.64)return r.base===1?'填入馅料':r.base===2?'卷紧定形':'轻压定形';
    if(p<.69&&r.extra&&r.extra<5)return ['','撒香葱','挤蛋黄酱','刷味噌','点缀樱花'][r.extra];
    if(p<.74)return '装盘';
    if(p<.78)return '双手托起';
    if(p<.93)return '递出寿司';
    return '收手'
  }
  const craftGrip=dir=>grips[dir]||grips.down;
  const mix=(a,b,p)=>a+(b-a)*p;
  function ease(p,a,b){
    const x=Math.max(0,Math.min(1,(p-a)/(b-a)));
    return x*x*(3-2*x)
  }
  // Fraction of the live job, wrists, torso shift, shoulder dip.
  // Complete one long drawing cut. The other hand anchors the fillet;
  // the body follows the blade and settles before the next reach.
  const keys=[
    [0,-6,1,6,1,0,0],
    [.043,-7,1,10,0,1,0],[.074,-7,0,8,-3,1,0],[.106,-8,-1,5,0,0,1],
    [.148,-7,-4,5,0,0,1],[.17,-6,-4,5,0,0,1],
    [.21,-4,0,5,0,0,1],[.26,-9,0,5,0,-1,1],[.274,-9,0,5,0,-1,1],
    [.301,-11,-1,5,0,-1,0],
    // Draw rice into the palm, fold the fingers once, then hold the shape.
    [.325,-12,1,6,0,-1,0],[.36,-8,-2,6,0,-1,0],[.392,-5,0,5,0,0,0],
    [.433,-3,1,3,-1,0,1],[.462,-3,1,3,-1,0,1],
    // Reach for the topping and settle it with one measured press.
    [.501,-5,0,8,-1,1,0],[.528,-5,0,6,-5,1,0],
    [.563,-4,0,3,-3,0,0],[.602,-4,1,3,-1,0,1],[.627,-4,1,3,-1,0,1],
    [.65,-7,1,5,-3,0,1],[.675,-9,2,3,-4,0,0],
    [.705,-8,2,7,1,0,0],[.726,-8,1,8,1,0,0],
    // Both palms lift together. Keep the rim still through a blocked outlet.
    [.77,-8,0,8,0,0,0],[.78,-8,0,8,0,0,0],
    [.896,-8,0,8,0,0,1],[.93,-8,0,8,0,0,1],
    // Open the hands only after release. Elbows fold in before coming to rest.
    [.943,-10,1,10,1,0,1],[.977,-8,1,8,1,0,0],[1,-6,1,6,1,0,0]
  ];
  function pose(p,scoop,garnish){
    let i=1;
    while(i<keys.length-1&&p>keys[i][0])i++;
    const a=keys[i-1],b=keys[i],f=ease(p,a[0],b[0]);
    const q=[1,2,3,4,5,6].map(k=>mix(a[k],b[k],f));
    // Spoon goes down into the roe first and comes out level.
    if(scoop&&p>.106&&p<.301){
      q[0]=-8+2*ease(p,.106,.193)-5*ease(p,.211,.301);
      q[1]=-1+2*ease(p,.106,.176)-5*ease(p,.194,.253)+3*ease(p,.262,.301)
    }
    if(!garnish&&p>.627&&p<.705){
      const f=ease(p,.627,.705);
      q[2]=3+4*f;q[3]=-1+2*f
    }
    return q
  }
  function sheet(w,h){
    const a=typeof document!=='undefined'?document.createElement('canvas'):new OffscreenCanvas(w,h);
    a.width=w;a.height=h;return a
  }
  const bodies=new Map(),dishStamps=new Map();
  function body(id,dir,blink,look){
    const key=id+'/'+dir+'/'+Number(blink)+Number(look);
    if(!bodies.has(key)){
      const a=sheet(32,38);
      person(a.getContext('2d'),16,38,id,dir,look?'craftLook':'craftBody',(blink?.08:.3)-id*.31);
      bodies.set(key,a)
    }
    return bodies.get(key)
  }
  // Faces, shoes and apron are cached separately from the moving wrists.
  // A fixed raster preserves crisp pixel edges during camera zoom.
  const layers=new Map();
  // 'station' draws the complete figure on an existing counter. 'both'
  // adds a small board for previews. 'body' and 'hands' are separate passes
  // for placing a countertop between the apron and forearms.
  function craftPerson(ctx,x,y,id,dir='down',t=0,job=null,pass='both'){
    const idle=job?.progress==null,p=idle?0:Math.min(1,Math.max(0,job.progress)),
      r=job?.recipe||{},clock=t+id*.313,blink=clock%4.83<.13,
      slow=idle?Math.floor(clock*7)%42:0,slot=id+'/'+dir+'/'+pass,
      key=[Math.floor(p*200),+blink,+idle,slow,r.fish,r.base,r.extra].join('/');
    let item=layers.get(slot);
    if(!item){
      const canvas=sheet(54,50),g=canvas.getContext('2d');
      g.imageSmoothingEnabled=false;item={canvas,g};layers.set(slot,item)
    }
    if(item.key!==key){
      const g=item.g;g.clearRect(0,0,54,50);g.save();g.translate(27,44);
      if(dir==='left')g.scale(-1,1);
      paint(g,id,dir==='left'?'right':dir,p,r,blink,idle,slow,pass);
      g.restore();item.key=key
    }
    ctx.drawImage(item.canvas,Math.round(x)-27,Math.round(y)-44)
  }
  function paint(g,id,dir,p,recipe,blink,idle,slow,pass){
    const {fish=0,base=0,extra=0}=recipe,side=dir==='right',back=dir==='up';
    const [shade,cloth,high,trim]=outfits[id>=36?id-30:id-24]||outfits[0];
    const [low,main,lit]=ingredients[fish]||ingredients[0];
    const round=Math.round;
    function r(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),w,h)}
    const dot=(x,y,c)=>r(x,y,1,1,c);
    function box(x,y,w,h,c){
      r(x+1,y,w-2,h,c);r(x,y+1,w,h-2,c)
    }
    function line(ax,ay,bx,by,w,color){
      const d=Math.max(1,Math.ceil(Math.max(Math.abs(bx-ax),Math.abs(by-ay)))),pad=w>>1;
      g.fillStyle=color;
      for(let i=0;i<=d;i++)g.fillRect(round(mix(ax,bx,i/d))-pad,round(mix(ay,by,i/d))-pad,w,w)
    }
    const [lx,ly,rx,ry,sway,dip]=pose(p,scooped(fish),extra);
    const lift=ease(p,.728,.77),reach=ease(p,.78,.93)-ease(p,.943,.99);
    const breathe=idle?Math.sin(slow*.299):0,shift=idle?Math.max(0,Math.cos(slow*.15))**12:0;
    const look=p>.052&&p<.75||shift>.38;
    const lean=round(side?(look?1:0)+2*reach+shift:back?Math.max(0,sway*.4)+(look?1:0):sway-shift);
    const nod=round(idle?breathe*.55+shift:back?-dip:dip);
    const hips=round(lean*.48),shoulder=round(nod*.6);
    const chest=()=>{
      const b=body(id,dir,blink,look);
      g.drawImage(b,0,30,32,8,-16,-8,32,8);
      g.drawImage(b,0,24,32,11,-16+hips,-14+shoulder,32,11);
      g.drawImage(b,0,0,32,26,-16+lean,-38+nod,32,26)
    };
    if(pass==='body'){chest();return}
    const workX=side?10:back?11:0,workY=side?-10:back?-13:-9;
    const grip=grips[dir],support=ease(p,.673,.726)-ease(p,.943,.988),
      pushX=side?4*reach:back?-2*reach:0,
      pushY=side?-.5*reach:back?-5*reach:11.4*reach-.84*Math.sin(Math.PI*reach);
    const settle=lift-ease(p,.944,.99);
    const centerX=mix(workX,grip.x,settle)+pushX,centerY=mix(workY,grip.y,settle)+pushY;
    function hand(s,a,b){
      const sideFactor=side?.51:back?.57:1;
      let dx=round(centerX+a*sideFactor),dy=round(centerY+b-(side?s*1.4:0)+support*1.8);
      if(back&&s<0){dx=round(-7+Math.min(0,a+5)*.45);dy=round(-10+b*.39-3*reach)}
      if(idle){
        dx=round((side?4+s*4:s*7)-s*shift*3);dy=round(-7+breathe*.55-(side?s:0)-shift*(s<0?3:1))
      }else{
        const relax=1-ease(p,0,.054)+ease(p,.952,.992);
        dx=round(mix(dx,side?4+s*4:s*7,relax));dy=round(mix(dy,-7-(side?s:0),relax))
      }
      const ax=(side?1+s*2:s*5)+hips,ay=-11+shoulder-(side&&s>0?1:0);
      const elbowX=round(mix(ax,dx,.44)+(side?-1:s*2.3)),elbowY=round(mix(ay,dy,.44)+2);
      return {s,dx,dy,ax,ay,elbowX,elbowY}
    }
    const left=hand(-1,lx,ly),right=hand(1,rx,ry);
    if(back&&!idle&&p>.088&&p<.31){
      const guide=ease(p,.088,.106)-ease(p,.28,.31);
      right.dy=round(mix(right.dy,workY+ly,guide));
      right.dx=round(mix(right.dx,workX+lx+3,guide));
      right.elbowX=round(mix(right.ax,right.dx,.53));
      right.elbowY=round(mix(right.ay,right.dy,.48)+2)
    }
    function sleeve({s,dx,dy,ax,ay,elbowX:x,elbowY:y}){
      const far=side&&s>0;
      const wx=round(mix(x,dx,.62)),wy=round(mix(y,dy,.62));
      line(ax,ay,x,y,5,ink);line(x,y,dx,dy,5,ink);
      line(ax,ay,x,y,3,shade);line(x,y,wx,wy,3,far?shade:cloth);
      line(ax,ay-1,x,y-1,2,far?cloth:high);
      if(Math.abs(dx-x)>Math.abs(dy-y))r(wx,wy-1,1,3,trim);
      else r(wx-1,wy,3,1,trim);
      line(wx,wy,dx,dy,2,gloveShade)
    }
    function palm({s,dx:x,dy:y},grip=false){
      box(x-2,y-2,5,5,ink);r(x-1,y-1,3,3,gloveShade);
      r(x-1,y-1,3,2,glove);dot(x-1,y-1,white);
      if(grip){
        const a=x-s*2; r(a,y-1,1,2,ink);dot(a,y,glove)
      }else{
        dot(x-s,y+1,white);dot(x+s,y+1,glove)
      }
    }
    function raw(x,y,w=10){
      x-=w>>1;box(x,y-2,w,5,ink);r(x+1,y-1,w-2,3,low);
      if(scooped(fish)){
        for(let j=1;j<w-1;j+=2){
          const v=y-1-j%3%2;r(x+j,v,2,2,main);dot(x+j,v,lit)
        }
      }else{
        r(x+1,y-1,w-2,2,main);
        for(let j=2;j<w-2;j+=3){dot(x+j,y-1,lit);dot(x+j+1,y,lit)}
        if(fish===3){r(x+w-1,y-2,3,2,low);dot(x+w+1,y-3,main)}
        if(fish===4)r(x+2,y,w-5,1,lit)
      }
    }
    function pillow(x,y,w){
      x-=w>>1;box(x,y-2,w,6,ink);box(x+1,y-1,w-2,4,riceShadow);
      r(x+1,y,w-3,2,white);r(x+2,y-1,w-4,2,white);
      dot(x+2,y+2,white);dot(x+w-4,y+2,white);dot(x+3,y+1,'#fad8be')
    }
    function knife({dx:x,dy:y}){
      const up=scooped(fish)?0:Math.max(0,Math.round((workY-y)*.49));
      if(scooped(fish)){
        line(x,y,x+6,y-up,3,ink);line(x,y,x+6,y-up,1,white);
        box(x+5,y-up-2,6,5,ink);r(x+6,y-up-1,4,3,steel);r(x+6,y-up-1,3,1,white);
        if(p>.19){r(x+6,y-up-2,4,2,main);dot(x+7,y-up-2,lit)}
      }else{
        r(x-2,y-1,6,3,ink);r(x-1,y,5,1,'#ba5944');
        for(let j=0;j<9;j++){
          const a=x+3+j,b=y-Math.round(up*j/8),length=j<7?5:12-j;
          r(a,b-3,1,length,ink);
          if(j===0||j===8)continue;
          r(a,b-2,1,length-2,steel);dot(a,b+length-5,white)
        }
        dot(x+2,y,gold);
        if(up>=3){
          const a=x+9,b=y-up-3;r(a-1,b,3,1,'#b9ffff');r(a,b-2,1,5,white)
        }
      }
    }
    function serving(x,y,plate,e=extra){
      const code=fish*30+base*10+e*2+Number(plate);
      let stamp=dishStamps.get(code);
      if(!stamp){
        stamp=sheet(24,18);dishArt(stamp.getContext('2d'),12,9,fish,base,e,plate);
        dishStamps.set(code,stamp)
      }
      g.drawImage(stamp,round(x)-9,round(y)-7,18,14)
    }
    function food(){
      if(idle||p<.04||p>=.78)return;
      const x=workX,y=workY;
      if(p<.305){
        const settle=ease(p,.04,.105),a=round(x+(1-settle)*7);
        raw(a,y+1-round(Math.sin(settle*Math.PI)*3),11);
        if(!scooped(fish)&&p>=.224)r(x,y,1,3,low);
        return
      }
      if(p<.58){
        const move=ease(p,.305,.35)-ease(p,.498,.562);
        const raise=ease(p,.486,.528)-ease(p,.528,.562);
        if(base===2) {
          for(let j=-6;j<=6;j+=2)r(x+j,y-2,2,7,j%4?'#c0773b':'#fce19e');
          r(x-6,y-2,13,5,nori)
        }
        if(p>.31){
          const carry=ease(p,.31,.39);
          // The rice follows the pressure of the cook's hands, not a clock.
          const w=base===2?round(8+4*ease(p,.385,.461)):round(9-2*ease(p,.387,.432)+ease(p,.462,.501));
          pillow(x-round((1-carry)*8),y+1-round(Math.sin(carry*Math.PI)*3),w);
          if(base===1&&p>.47){
            const height=Math.ceil(5*ease(p,.472,.542));
            box(x-5,y+4-height,11,height+1,nori);r(x-4,y+4-height,2,height,'#526375')
          }
        }
        raw(x+round(move*6),y-1-round(raise*5),8);
        if(base===2&&p>.55)r(x-6,y+1,13,2,'#c4813d');
        return
      }
      if(p<.69){
        if(base===2&&p<.621){
          const d=round(ease(p,.58,.614)*3);
          box(x-6,y-2,13,6,nori);r(x-5,y-1,11,1,main);
          for(let j=0;j<=d;j++)r(x-6,y+3-j,13,1,j%2?'#e5b15e':'#ac652e')
        }else serving(x,y,false,p>.666?extra:0);
        if(extra&&p>.635&&p<=.666){
          const c=['', '#7fd846',white,'#e43c35','#f782ae'][extra];
          for(let j=0;j<3;j++)dot(x-3+2*j,y-6+round((p-.635)*95)+j%2,c)
        }
        return
      }
      // Slide the saucer under the finished piece before both hands lift.
      if(p<.725){
        const a=x-round((1-ease(p,.688,.725))*7);
        box(a-9,y+1,18,6,ink);box(a-8,y+2,16,4,'#85c9d4');
        r(a-7,y+2,14,2,white);serving(x,y,false)
      }else serving(centerX,centerY,true)
    }
    const whole=pass==='both'||pass==='station';
    if(whole&&!back)chest();
    // The cedar cutting surface is part of each work station, so the
    // rice never appears suspended between the cook and the counter.
    if(pass==='both'){
      const x=workX,y=workY+2;
      box(x-9,y,18,5,ink);r(x-8,y+1,16,3,'#bf662c');
      r(x-8,y+1,16,2,'#ffe091');r(x-6,y+1,6,1,white);
      r(x+4,y+1,2,2,'#8bb046');dot(x+5,y+1,'#d4f985')
    }
    sleeve(right);sleeve(left);
    food();
    if(!idle&&p>.088&&p<.309){
      knife(back?{dx:right.dx-3,dy:right.dy}:left)
    }
    const holding=!idle&&p>.04&&p<.93;
    palm(right,holding);palm(left,holding);
    if(back&&whole)chest();
  }
  Object.assign(globalThis,{craftPerson,craftGrip,craftStage});
})();
