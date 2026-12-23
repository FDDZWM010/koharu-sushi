'use strict';
// One picture, one floor per row. The elevation is redrawn from the same
// snapshots that populate the occupancy cards, including the owner’s decor.
;(()=>{
 const title=i=>['一层','二层','三层'][i];
 const glyphs=['010110010010111','110001010100111','110001010001110','111100110100100'];
 function elevation(canvas,floors,active){
  if(!canvas?.getContext)return;
  const c=canvas.getContext('2d'),n=floors.length;
  const ink='#392439',night='#382c4a',ridge='#665674',tile='#8c7892',glint='#d59ba0',wall='#bc5f3a',sun='#ffeb9a',dark='#71363b',red='#e8403b',tea='#24716b';
  function box(x,y,w,h,k){c.fillStyle=k;c.fillRect(x,y,w,h)}
  const h=(x,y,w,k)=>box(x,y,w,1,k),v=(x,y,t,k)=>box(x,y,1,t,k);
  function bevel(x,y,w,d,k){box(x+1,y,w-2,d,k);box(x,y+1,w,d-2,k)}
  function label(x,y,i,color){
   for(let a=0;a<2;a++){
    const g=glyphs[a?3:i];
    for(let j=0;j<15;j++)if(g[j]==='1')box(x+j%3+4*a,y+Math.floor(j/3),1,1,color)
   }
  }
  // Sunset over the shopping street.
  ['#54708f','#7499ad','#8cb8ba','#b6d2c4','#e5d6b1','#ffd098','#ffac7f'].forEach((k,i)=>box(0,i*24,116,24,k));
  for(let y=-10;y<=10;y++){
   const w=Math.floor(Math.sqrt(100-y*y));h(88-w,23+y,1+w+w,sun)
  }
  for(let [x,y] of [[10,13],[2,19],[86,35],[77,8],[51,22],[9,53]]){
   h(x-7,y,22,'#ffd997');h(x,y-1,11,'#fff1cc');h(x+4,y-2,4,'#fff1cc');h(x+16,y+1,6,'#ffd997')
  }
  for(let j=0;j<13;j++){
   const x=j*10-6,y=84+(j*37+15)%36;
   box(x,y,14,170-y,'#8e7888');box(x+2,y-3,4,4,'#8e7888');
   for(let i=0;i<15;i++)box(x+1+i%3*3,y+4+Math.floor(i/3)*5,2,2,i%4===0?sun:'#ad8e8e')
  }
  box(0,149,116,43,'#567374');box(0,170,116,22,'#ac7975');
  for(let j=0;j<5;j++){
   h(0,171+j*5,116,'#e0a67e');
   for(let x=(j%2)*6;x<116;x+=12)v(x,172+j*5,4,'#8c626d')
  }
  function light(x,y){
   v(x,y-4,5,ink);bevel(x-4,y,9,13,ink);box(x-2,y-1,5,15,ink);
   bevel(x-3,y+1,7,11,red);box(x-2,y+2,4,9,'#ff8451');box(x-2,y+3,2,7,sun);
   h(x-3,y+3,7,'#c04436');h(x-3,y+9,7,'#c04436');
  }
  function roof(y){
   for(let j=0;j<9;j++){
    const x=12-Math.floor(j*.65);
    h(x,y+j,116-x*2,ink);h(x+1,y+j,114-x*2,j%4===0?ridge:night);
    for(let i=x+4;i<114-x;i+=5)h(i,y+j,2,j%4?ridge:tile)
   }
   for(let x=7;x<107;x+=5){box(x,y+8,4,2,ink);h(x+1,y+8,3,tile)}
   h(13,y-1,90,ink);h(14,y,88,glint);
   for(let x of [6,106]){box(x,y+5,4,5,ink);box(x+1,y+5,2,3,tile)}
  }
  for(let i=2;i>=0;i--){
   const y=18+51*(2-i),f=floors[i];
   if(!f){
    box(13,y+3,90,47,'#32627460');
    for(let x=14;x<103;x+=5)for(let b of [y+3,y+49])h(x,b,3,'#fff0d2');
    for(let t=y+5;t<y+49;t+=5)for(let x of [13,102])v(x,t,3,'#fff0d2');
    for(let x=20;x<=98;x+=15)v(x,y+11,33,'#f5f5de80');
    for(let b of [y+11,y+22,y+33,y+44])h(20,b,76,'#fffef190');
    bevel(51,y+20,15,15,'#456676');box(56,y+24,5,6,sun);bevel(54,y+28,9,4,sun);
    box(55,y+26,1,3,sun);box(61,y+26,1,3,sun);v(57,y+24,4,'#f6b869');v(59,y+24,4,'#f6b869');
   }else{
    const cloth=['#254b70','#b74a64','#1e6e68'][f.theme]||tea;
    box(12,y+5,92,49,ink);box(14,y+9,88,41,dark);box(15,y+10,86,37,wall);
    for(let x=15;x<101;x+=5)v(x,y+10,36,'#974436');
    box(17,y+14,82,27,ink);box(18,y+15,80,24,'#f5a65b');box(18,y+18,80,19,sun);
    for(let x=18;x<98;x+=4)v(x,y+15,24,'#d68042');
    for(let j=1;j<4;j++)h(18,y+15+j*6,80,'#d68042');
    for(let x=17;x<100;x+=20)box(x,y+14,2,26,dark);
    for(let x of [12,33,79,100]){box(x,y+9,4,39,ink);v(x+1,y+11,34,'#d78a51');v(x+2,y+11,34,dark)}
    for(let x of [22,84]){
     if(f.occupied>0&&(x===22||f.occupied>3)){
      bevel(x,y+27,9,8,ink);box(x+2,y+30,5,5,'#f99c6d');box(x+2,y+33,1,1,ink);box(x+6,y+33,1,1,ink);
      box(x+1,y+35,7,4,x===22?red:tea)
     }
    }
    box(39,y+14,38,33,ink);
    if(i===0){
     for(let x of [40,59]){box(x,y+16,17,32,wall);box(x+1,y+17,15,23,'#fabb63');for(let t=1;t<8;t++)v(x+2*t,y+17,23,dark);h(x,y+35,17,dark);box(x+2,y+41,13,5,dark)}
    }else{
     box(40,y+15,36,22,sun);
     for(let x=41;x<76;x+=5)v(x,y+15,22,'#c66f35')
    }
    for(let x of [39,49,59,69]){box(x,y+13,9,13,ink);box(x,y+15,8,10,cloth);h(x,y+23,8,'#fff8d9');bevel(x+2,y+17,4,4,sun)}
    if(i>0){
     box(14,y+36,88,11,dark);for(let x=16;x<101;x+=4)v(x,y+37,9,'#ef9153');
     h(12,y+36,92,ink);h(12,y+37,92,'#ffd48f')
    }
    box(11,y+47,94,4,ink);h(12,y+47,92,'#faa969');h(12,y+48,92,dark);
    roof(y);light(16,y+13);light(99,y+13);
    if(i===n-1){
     bevel(40,y-5,36,16,ink);bevel(41,y-4,34,14,'#ffe4a8');bevel(42,y-3,32,12,dark);
     for(let x of [44,54,64]){
      bevel(x,y+2,8,4,'#fff8cf');bevel(x-1,y,10,4,ink);bevel(x,y,8,3,x===54?'#fcca55':'#ff735d');
      h(x+2,y+1,3,'#ffd394')
     }
    }
   }
   bevel(1,y+34,20,12,ink);bevel(2,y+35,18,10,i===active?'#137869':f?wall:'#416176');
   label(7,y+37,i,i===active?sun:'#fff4d6');
   if(i===active){h(16,y+38,1,sun);h(16,y+39,2,sun);h(16,y+40,1,sun)}
  }
  for(let j=0;j<3;j++){box(35-3*j,171+j*3,46+j*6,3,dark);h(35-3*j,171+j*3,46+j*6,'#edbe89')}
  for(let x of [8,25,89,105]){
   box(x-3,165,7,9,ink);box(x-2,166,5,7,wall);
   for(let i=0;i<5;i++){let a=x-7+i*2,b=160-Math.min(i,4-i)*2;bevel(a,b,7,8,tea);bevel(a,b,6,4,'#89b54c');h(a+2,b,3,'#c7da6a')}
  }
 }
 function floorCard(i,f,count,active){
  const current=active===i,decor=themes[f.theme]||themes[0];
  const b='<b>'+title(i)+' · '+esc(decor)+'</b>'+(current?'<span class="tag">当前楼层</span>':btn('tower:go:'+i,'切换至此层','mint'));
  return '<section class="tw-card'+(current?' tw-hot':'')+'"><div class="row">'+b+'</div>'+
   '<div class="tw-tally"><b>'+f.occupied+' / '+f.seats+' 席</b><span>'+f.orders+' 盘</span><b class="green">'+money(f.sales)+'</b></div>'+
   '<div class="sub">'+f.area+' 格 · '+f.zones+' 条回路 · 日租 '+money(f.rent)+'</div>'+
   '<div class="row"><div class="tw-crew" title="'+esc(f.crew.map(k=>chefs[k].name).join('、'))+'">'+
   (f.crew.length?f.crew.slice(0,3).map(k=>portrait(chefFace(k),23)).join('')+(f.crew.length>3?' +'+(f.crew.length-3):''):'<span class="red">待派遣</span>')+'</div>'+
   '<div class="tw-links">'+btn('tower:crew:'+i,'派厨师')+btn('tower:design:'+i,'规划')+'</div></div></section>'
 }
 const met=(ok,label)=>'<span class="'+(ok?'green':'red')+'">'+label+'</span>';
 function construction(i,q){
  return '<section class="tw-card tw-offer"><div class="row"><b>'+title(i)+' · 加盖新楼层</b><b class="price">'+money(q.cost)+'</b></div>'+
   '<div class="sub">'+met(level()>=q.lv,'店铺 Lv.'+q.lv)+' · '+met(G.career.sales>=q.sales,'累计营业额 '+money(q.sales))+'</div>'+
   '<div class="sub">'+esc(q.can?'可施工，开业时派入合格厨师。':q.why||'还未达到施工条件')+'</div><div class="tw-links">'+
   (q.needChef?btn('talent','去面试','mint'):'')+btn('tower:offer:'+i,'查看施工单',q.can?'primary':'')+'</div></section>'
 }
 function towerPage(){
  const n=towerCount(),here=towerIndex(),floors=Array.from({length:n},(_,i)=>towerInfo(i));
  const sum=k=>floors.reduce((s,f)=>s+f[k],0);
  let a='<div class="tw-main"><div class="tw-sky"><canvas width="116" height="192" id="twDrawing" role="img" aria-label="寿司店立面图，已开业 '+n+' 层"></canvas></div>'+
   '<div class="tw-summary">'+stat('开业楼层',n+' / 3')+stat('全店占座',sum('occupied')+' / '+sum('seats'))+stat('合计日租',money(sum('rent')))+'</div><div class="tw-deck">';
  for(let i=2;i>=0;i--){
   if(i<n)a+=floorCard(i,floors[i],n,here);
   else if(i===n)a+=construction(i,towerQuote());
   else a+='<section class="tw-card tw-locked">'+icon('plan,land',40)+'<div><b>'+title(i)+' · 待开放</b><div class="sub">二层开业后可查看施工条件。</div></div></section>'
  }
  a+='</div></div><div class="sub">各层独立布置、派遣厨师。菜单、资金和名气全店共享。切换楼层后，其他楼层照常营业。</div>';
  panel('tower','楼层管理','plan,map',a);
  elevation($('twDrawing'),floors,here)
 }
 function offer(i){
  if(i!==towerCount()||i>2)return towerPage();
  const q=towerQuote();
  let a='<div class="box">'+icon('plan,land',48)+info('加盖'+title(i),'新增 '+areaOf(actualEstate().bounds)+' 格店面和一条独立回转带')+'</div>';
  a+='<div class="tw-bill">'+row('店铺等级',met(level()>=q.lv,'Lv.'+level()+' / Lv.'+q.lv))+row('累计营业额',met(G.career.sales>=q.sales,money(G.career.sales)+' / '+money(q.sales)))+row('现有资金',money(G.cash))+row('本次施工费',money(q.cost))+row('施工后余额',G.cash>=q.cost?money(G.cash-q.cost):met(false,'还差 '+money(q.cost-G.cash)))+'</div>';
  a+='<div class="notice">新楼层每日租金、前台及 10 席维护约 '+money(floorRent(actualEstate().bounds,10)+seatFee19()*10+400+(G.opening17>=3?0:200))+'，并调入一名合格厨师。优先从待命席选择，人手不足时会从其他楼层调班。上层扩建范围受下层店面大小限制。</div>';
  if(!q.can)a+='<b class="red">'+esc(q.why||'还未达到施工条件')+'</b>';
  a+='<div class="wrap">'+btn('tower','返回楼层')+(q.needChef?btn('talent','去面试','mint'):'')+btn('tower:build:'+i,'确认加盖 '+money(q.cost),'primary',!q.can)+'</div>';
  panel('tower','施工确认','plan,land',a,true)
 }
 function towerAction(code){
  const [root,op,key]=code.split(':'),i=Number(key);
  if(root!=='tower')return false;
  if(G.pending)return true;
  if(op==='offer')offer(i);
  else if(op==='build'){
   if(i!==towerCount()||i>2||!towerQuote().can)return towerPage(),true;
   if(towerBuild()){dismiss();toast(title(i)+'开业了！可以开始安排厨师和设施了。')}
   else offer(i)
  }else if(['go','design','crew'].includes(op)&&Number.isInteger(i)&&i>=0&&i<towerCount()){
   if(i!==towerIndex()&&!towerGo(i))return towerPage(),true;
   dismiss();
   if(op==='go')toast('已切换至'+title(i));
   else action(op==='crew'?'station':'planner:land')
  }else towerPage();
  return true
 }
 Object.assign(globalThis,{towerPage,towerAction})
})();
