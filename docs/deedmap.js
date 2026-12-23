'use strict';
// Multi-source BFS. Every owned site can serve as the start of the next
// purchase, including an undeveloped site. Construction uses the built mask.
function deedPath(mask,dest,allowed=ALL_LAND){
 const paths=[],queue=[];
 for(const q of parcels)if(containsPlot(mask,q.i)){paths[q.i]=[q.i];queue.push(q.i)}
 for(const i of queue){
  if(i===dest)return paths[i];
  for(const j of parcels[i].neighbors)if(!paths[j]&&containsPlot(allowed,j)){
   paths[j]=[...paths[i],j];queue.push(j)
  }
 }
 return []
}
function deedState(z){
 if(z.built)return ['built',z.i===1?'本店':'已建'];
 if(floorNo&&!z.supported)return ['far','下层未建'];
 if(z.room)return ['vacant','可施工'];
 if(z.owned)return ['vacant','已购'];
 if(!z.adjacent)return ['far','未相邻'];
 if(z.ready)return ['choice','可购买'];
 return ['next','相邻']
}
function deedPanel(z){
 const {i,p,b,l,price,cost,rental,room,ready,owned,connected,built}=z;
 const counts=[plotCount(l.mask),plotCount(b.mask)],t=deedState(z);
 const total=price+cost,reserve=rent()+(G.payable21||0)+(connected&&!built?extension21(z).daily:rental)+total-G.cash;
 const available=parcels.filter(q=>!(l.mask&1<<q.i)&&(q.edges&l.mask));
 const name=p.i===1?esc(G.shopName):p.name;
 let a='<div class="deedTop"><b>'+p.label+'</b><strong>'+name+'</strong><span class="'+t[0]+'">'+t[1]+'</span></div>';
 const pathRow=(mask,text,limit)=>{
  const seq=deedPath(mask,i,limit);
  if(seq.length<2)return '';
  return '<div class="routeBox">'+text+'<div class="deedPath">'+seq.map((j,k)=>'<b class="'+(!k?'from':j===i?'to':'')+'">'+plotCode(j)+'</b>').join(' → ')+'</div></div>'+
   (seq.length>2?btn('zone:'+seq[1],'先看 '+plotCode(seq[1])+' · '+parcels[seq[1]].name,'mint apply'):'')
 };
 if(built){
  const next=firstExtension();
  a+='<div class="deedNote">'+(i===1?'临街入口在 B1，客人从这里进店。':'这里已经和店面打通，可以铺回转带、摆设施。')+'</div>';
  if(i!==next&&counts[1]<16&&next!==1)a+=btn('zone:'+next,'查看相邻地块 '+plotCode(next),'mint apply');
  a+=btn('tab:belt','设计本层回转带','apply')
 }else if(floorNo&&!z.supported){
  a+='<div class="deedNote">请先将 '+floorNo+' 楼的店面扩到 '+p.label+'，再回来加盖。</div>';
  a+=btn('deedFloor','去 '+floorNo+' 楼查看地契','mint apply',!railQuote().same);
  if(!railQuote().same)a+='<div class="sub">请先应用或撤回回转带的修改。</div>'
 }else if(!owned&&!z.adjacent){
  a+=pathRow(l.mask,'这块地还没连到你家。沿这条路就能到');
 }else{
  if(!z.qualified){
   const deficit=p.sales-G.career.sales;
   a+='<div class="routeBox">第 '+p.no+' 块地的扩建条件'+row('店铺等级','Lv.'+level()+' / '+p.lv)+
    row('累计销售',shortMoney(G.career.sales)+' / '+shortMoney(p.sales))+
    '<div class="progress"><div style="height:100%;width:'+Math.min(100,G.career.sales*100/Math.max(1,p.sales))+'%;background:#398d72"></div></div>'+
    (deficit>0?'<small>还需销售 '+money(deficit)+'</small>':'')+'</div>'
  }
  if(connected){
   const preview=(room||ready)?analyzeZones(z.next,allZones(),G.seatCount):null;
   const eligible=(room||ready)&&!preview?.error;
   a+='<div class="deedPrice">'+(owned?'':row('地价',money(price)))+row('施工费'+(partner(1)?' · 已打折':''),money(cost))+row('本层日租',money(floorRent(b,G.seatCount))+' → '+money(floorRent(z.next,G.seatCount)))+'</div>';
   if(preview?.error)a+='<div class="sub red">'+preview.error+'</div>';
   a+=btn(owned?'buildSide':'expandPlot',(owned?'扩建 256 格':'购地并扩建')+'　'+money(total),'primary apply',!eligible||G.cash<total);
   if(!owned)a+=btn('buyLand','只买地　'+money(price),'mint apply',!ready||G.cash<price);
   if(eligible)a+=shortCash(total)||(reserve>0?'<div class="sub red">扩建后还需赚 '+money(reserve)+' 才够付今天的固定开支。</div>':'');
   const boost=Math.round(100*(footfall(z.next)/footfall(b)-1));
   a+='<div class="effectLine">面积 +256 格　客流约 +'+boost+'%　每日开支 +'+money(extension21(z).daily);
   if(eligible){
    a+='<br>座位 '+capacity()+' → '+preview.places.length+' 席　设施位 '+slots.length+' → '+preview.slots.length+' 个';
    if(preview.places.length<seatAllowance(z.next,G.seatCount))a+='<br>延长回转带或增设分区可利用更多座位。'
   }
   a+='</div>'
  }else{
   a+=pathRow(b.mask,'施工要沿着店面接过去。建议顺序',floorNo?atLevel(floorNo-1).estate.bounds.mask:l.mask|1<<i);
   if(!owned)a+=btn('buyLand','只买地　'+money(price),'mint apply',!ready||G.cash<price)+(ready?shortCash(price):'')
  }
 }
 a+='<div class="deedSummary"><div class="deedTitle">'+planIcon('map',25)+'土地总览 <small>'+(floorNo+1)+' 楼</small></div>'+
  planStats([['持有地契',counts[0]+' / 16'],['已建店面',counts[1]+' 块'],['本层面积',areaOf(b)+' 格']])+
  '<div class="sub">'+(counts[1]===16?'本层 16 块已全部打通。':floorNo?'本层只能沿店面扩建，且下方必须有店面。':'从 B1 起步，沿上下左右买地。只碰到角不算相邻。空地不加租，施工要紧挨店面。')+'</div>';
 if(!floorNo&&available.length)a+='<div class="deedList">相邻地块 '+available.map(q=>'<button data-go="zone:'+q.i+'" '+(q.i===i?'class="current"':'')+'>'+q.label+'</button>').join('')+'</div>';
 return a+'</div>'
}
let atlasBuffer;
function gardenAtlas(){
 if(!atlasBuffer){
  const page=document.createElement('canvas');page.width=1152;page.height=768;
  const g=page.getContext('2d');g.translate(320,128);drawAtlasGarden(g);
  atlasBuffer=page
 }
 return atlasBuffer
}
// One miniature shop fills the built plots. The open corners and counters
// are taken from the same masks and route coordinates as the walkable floor.
function deedShop(c,q,mask){
 const x=128*(q.i%4),y=128*Math.floor(q.i/4);
 c.save();c.translate(x,y);c.beginPath();c.rect(0,0,128,128);c.clip();
 const r=(x,y,w,h,v)=>{c.fillStyle=v;c.fillRect(x,y,w,h)};
 const ink='#442637',wood='#985034',gold='#feca6a',cream='#ffedbb',dark='#633435';
 r(0,0,128,128,'#cc8453');
 for(let j=0;j<16;j++)for(let k=-1;k<4;k++){
  const a=k*43+(j%3)*14,b=j*8;
  r(a,b,42,7,['#f4be79','#f3b36a','#fac682'][(j+k+3)%3]);r(a+1,b,41,1,'#ffe09d');r(a+7,b+4,19,1,'#ecad6e')
 }
 const exposed=(dx,dy)=>!containsPlot(mask,plotIndex(q.left+8+dx*16,q.top+8+dy*16));
 for(const x of [0,121])if(exposed(x?1:-1,0)){
  r(x,0,7,128,ink);r(x+1,0,5,128,wood);r(x+2,0,2,128,gold);
  for(const y of [0,36,82,118]){r(x-1,y,9,10,ink);r(x,y+1,7,5,'#bb6440');r(x+1,y+1,6,2,gold)}
 }
 if(exposed(0,1)){r(0,118,128,10,ink);r(1,120,126,5,wood);r(1,120,126,1,gold);for(let x=6;x<128;x+=14)r(x,119,2,7,dark)}
 if(exposed(0,-1)){
  r(1,0,126,28,ink);r(4,10,120,14,'#fbad5c');
  for(let x=5;x<125;x+=5)r(x,9,1,16,wood);
  for(let x=4;x<125;x+=20)r(x,8,3,18,dark);
  r(5,17,118,1,wood);r(0,0,128,11,'#29263e');
  for(let x=0;x<128;x+=6){r(x,1,4,7,'#52516f');r(x,1,2,7,'#847b90');r(x-1,9,5,1,'#ad9ca0')}
  r(45,10,38,18,dark);r(48,10,32,14,'#3f4662');for(let i=0;i<4;i++)r(51+i*8,18,2,6,cream);
  r(40,2,48,12,ink);r(42,3,44,9,'#c05834');r(43,4,42,1,gold);
  for(let x of [13,87]){r(x,9,8,13,ink);r(x-1,11,10,8,'#e23e2d');r(x+1,12,2,5,'#ffca67')}
  r(58,8,12,2,cream);r(59,6,10,2,'#ff9b5e')
 }
 for(const zone of allZones()){
  const line=zone.route;
  for(const [w,v] of [[12,ink],[9,'#a65135'],[7,'#f4a54e'],[5,'#3d354a'],[3,'#868397']]){
   c.beginPath();
   for(const [a,b] of line)c.lineTo((a-q.left)*8+4,(b-q.top)*8+4);
   c.closePath();c.strokeStyle=v;c.lineWidth=w;c.lineJoin='round';c.stroke()
  }
  line.forEach(([a,b],j)=>{
   if(j%2)return;
   const x=(a-q.left)*8+4,y=(b-q.top)*8+4;
   r(x-4,y-1,9,5,ink);r(x-3,y,7,3,'#6ac4bc');r(x-2,y-2,6,3,cream);r(x-2,y-3,6,2,j%4?'#dd5035':gold)
  })
 }
 for(const seat of seats){
  const x=(seat[0]-q.left)*8,y=(seat[1]-q.top)*8;
  r(x-3,y-2,6,6,dark);r(x-2,y-2,4,3,'#c94c2c');r(x-2,y-2,4,1,'#ff9969')
 }
 for(const id of Object.keys(G.props)){
  const p=slots[id];if(!p)continue;
  const x=Math.round((p.x-q.left)*8),y=Math.round((p.z-q.top)*8);
  r(x-4,y-4,8,7,dark);r(x-3,y-3,6,4,wood);r(x-2,y-7,4,4,'#39816a');r(x-3,y-6,5,2,'#a0d059')
 }
 c.restore()
}
function deedView(c,w,h){
 const small=h<458||w<500,pad=h<330?20:small?44:98;
 const a=Math.max(1,Math.floor(Math.min(w-20,h-pad)/4)),k=a/128;
 const side=4*a,left=Math.round((w-side)/2),top=Math.round((h-side)*.62);
 const mask=G.estate.bounds.mask;
 const page=gardenAtlas(),bgW=a*9,bgH=a*6;
 c.save();c.fillStyle='#8fc57f';c.fillRect(0,0,w,h);
 const start=left-a*2.5;
 for(let x=start-Math.ceil(start/bgW)*bgW;x<w;x+=bgW){
  for(let y=top-a-Math.ceil((top-a)/bgH)*bgH;y<h;y+=bgH)c.drawImage(page,Math.floor(x),y,bgW,bgH)
 }
 c.fillStyle='#31243133';c.fillRect(0,0,w,h);
 c.fillStyle='#3f2435';c.fillRect(left-6,top-6,side+12,side+13);
 c.fillStyle='#ffc970';c.fillRect(left-4,top-4,side+8,side+8);
 c.drawImage(page,320,128,512,512,left,top,side,side);
 c.save();c.translate(left,top);c.scale(k,k);
 for(const p of parcels)if(containsPlot(mask,p.i))deedShop(c,p,mask);
 c.restore();
 const html=[];
 for(const q of parcels){
  const i=q.i,z=gridQuote(i),[t,word]=deedState(z),chosen=i===plot.zone;
  const x=left+i%4*a,y=top+Math.floor(i/4)*a;
  c.fillStyle={far:'#231d38a3',next:'#6a42252b',choice:'#39ffc321',built:'#00000000',vacant:'#51b6de4f'}[t];c.fillRect(x,y,a,a);
  c.fillStyle='#392537';c.fillRect(x,y,a,2);c.fillRect(x,y,2,a);
  if(t!=='far'&&t!=='built'){
   c.strokeStyle=t==='next'?'#ffe193':t==='vacant'?'#9be8ff':'#86ffb5';
   c.lineWidth=a<87?2:3;c.setLineDash([7,4]);c.strokeRect(x+4,y+4,a-6,a-6);c.setLineDash([])
  }
  const title=q.label+' '+(i===1?G.shopName:q.name)+' · '+word;
  const pin=t==='far'?'':t==='built'?(i===1?'本店':'已建'):t==='next'?'Lv.'+z.p.lv:t==='vacant'?word:'＋';
  html.push('<button type="button" class="plotCell '+t+'" aria-pressed="'+chosen+'" aria-label="'+esc(title)+'" data-go="zone:'+i+'" style="left:'+x+'px;top:'+y+'px;width:'+a+'px;height:'+a+'px;--unit:'+Math.min(22,Math.max(12,Math.round(a*.14)))+'px"><b>'+q.label+'</b>'+(pin?'<span>'+pin+'</span>':'')+'</button>')
 }
 const focus=gridQuote(plot.zone);
 // Only show the way to a distant target. The player must explicitly
 // select and purchase each step, and can choose a different route.
 const steps=focus.built||!focus.supported?[]:!focus.owned&&!focus.adjacent?deedPath(focus.l.mask,focus.i):!focus.connected?deedPath(mask,focus.i,floorNo?atLevel(floorNo-1).estate.bounds.mask:focus.l.mask|1<<focus.i):[];
 if(steps.length>2){
  const radius=Math.max(3,Math.round(a*.038)),pos=i=>[left+(i%4+.5)*a,top+((i>>2)+.5)*a];
  c.save();c.lineJoin='round';c.lineCap='round';
  for(const [style,weight] of [['#382338db',radius*1.55],['#ffe586',radius*.85]]){
   c.beginPath();for(const i of steps)c.lineTo(...pos(i));c.strokeStyle=style;c.lineWidth=weight;c.stroke()
  }
  for(const [j,i] of steps.entries()){
   const [u,v]=pos(i),rad=radius*(j===steps.length-1?1.45:1);
   c.fillStyle=j===0?'#50e7ab':j===steps.length-1?'#ff9d3f':'#ffea94';
   c.beginPath();c.arc(u,v,rad,0,Math.PI*2);c.fill();c.strokeStyle='#452540';c.lineWidth=2;c.stroke()
  }
  c.restore()
 }
 const x=left+plot.zone%4*a,y=top+Math.floor(plot.zone/4)*a;
 c.lineWidth=6;c.strokeStyle='#642c24';c.strokeRect(x+2,y+2,a-3,a-3);
 c.lineWidth=4;c.strokeStyle='#ffcf38';c.strokeRect(x+2,y+2,a-3,a-3);
 const r=Math.min(16,Math.round(a*.15));
 for(const dx of [1,-1])for(const dy of [1,-1]){
  const u=x+(dx===1?2:a-1),v=y+(dy===1?2:a-1);
  c.beginPath();c.moveTo(u+dx*r,v);c.lineTo(u,v);c.lineTo(u,v+dy*r);
  c.lineWidth=5;c.strokeStyle='#fff7bf';c.stroke()
 }
 c.restore();
 if(!small&&top>48)html.push('<div class="atlasTitle">商店街　·　'+(floorNo+1)+' 楼地契图</div>');
 $('planMarks').innerHTML=html.join('');
 return {x:left+a,y:top,k:a/16,w,h}
}
