'use strict';
// North is a public footpath. Passers live in street pixel coordinates.
// Only crossing the noren converts a passer into a diner with a real seat.
const entryX=320,streetMin=-528,streetMax=1690;
function busyHour(){
 return (G.elapsed>17&&G.elapsed<46)||(G.elapsed>119&&G.elapsed<150)
}
function passing(id,x,dir,lane=dir>0?-28:-53){
 return {id,x,y:lane+Math.floor(Math.random()*7)-3,dir,v:43+Math.random()*21,mode:'walk'}
}
function freshStreet(){
 const people=[];
 for(let i=0;i<26;i++){
  const dir=i%2?1:-1,x=streetMin+40+i*84+Math.random()*38;
  people.push(passing(1+(i*7)%23,x,dir))
 }
 G.street={people,next:[.5,1.3]};
 G.stats.passed=G.stats.turns=0
}
function streetValid(s,ix){
 const stamps=s.G.stamps;
 if(stamps!=null&&(!Array.isArray(stamps)||stamps.length>24||new Set(stamps).size!==stamps.length||!stamps.every(i=>Number.isInteger(i)&&traveller(i))))return false;
 const a=s.G.street;
 if(a!=null&&(!Array.isArray(a.people)||a.people.length>96||!a.people.every(p=>p&&ix(p.id,58)&&!invitedGuest(p.id)&&[p.x,p.y,p.v].every(Number.isFinite)&&p.x>=-535&&p.x<=1730&&p.y>=-70&&p.y<=116&&[-1,1].includes(p.dir)&&p.v>0&&p.v<=120&&['walk','enter','out','away'].includes(p.mode))||
 !Array.isArray(a.next)||a.next.length!==2||!a.next.every(Number.isFinite)))return false;
 const t=s.G.lesson;
 if(t==null)return true;
 if(!ix(t,7)||s.G.day!==1||s.G.elapsed!==0||s.G.pending||s.tower?.index||!a||!s.G.recipes[2])return false;
 const guest=s.guests.find(v=>v.id===0);
 return t===0||t===1&&(guest||a.people.some(p=>p.id===0&&p.mode==='enter'))||t>=2&&!!guest
}
function needSeat(id){
 return G.street?.people.some(p=>p.id===id&&p.mode==='enter')
}
function streetFree(){
 return pressSeats(seats.map((_,i)=>i).filter(i=>!guests.some(g=>!g.queued&&!Register18.active(g)&&g.si===i&&g.state!=='out')))
}
function newPasser(dir){
 const a=G.street.people,origin=dir>0?streetMin:streetMax;
 const ids=customerPool().filter(i=>!(i===0&&inLesson())&&!guests.some(g=>g.id===i)&&!needSeat(i));
 // Prefer a new face. If all neighbours are out, choose the one whose
 // previous appearance will be farthest away when crossing the shop.
 const v=47+Math.random()*12,eta=Math.abs(entryX-origin)/v;
 const candidates=ids.length?ids:neighbours.map((_,i)=>i);
 let id=-1,best=-Infinity;
 for(const i of candidates){
  let score=Math.random()*4+(fishOpen(favouriteFish(i))?2:0)+(active().some(r=>r.fish===favouriteFish(i))?2:0);
  for(const p of a)if(p.id===i){
   const lap=(entryX-p.x)*p.dir/p.v;
   score-=3+Math.max(0,15-Math.abs(lap-eta))*2
  }
  if(score>best){id=i;best=score}
 }
 return {...passing(id,origin,dir),v}
}
function turnIn(pool,open){
 const a=G.street.people;
 if(a.filter(p=>p.mode==='enter'&&p.bay17==null).length>=open.length)return false;
 const prefer=pool.includes(G.preferred)?G.preferred:-1;
 // The next passer decides while still on the pavement. Prefer regulars
 // and people who can see a favourite on today's menu.
 const range=G.rush>0?218:158;
 let best,score=-Infinity;
 for(const p of a){
  const d=(entryX-p.x)*p.dir;
  if(p.mode!=='walk'||d<0||d>range||!pool.includes(p.id))continue;
  if(prefer>=0&&p.id!==prefer)continue;
  const fan=loungeStations().some(i=>!G.lounge.closed.includes(i)&&loungeCatalog[G.props[i]].fans.includes(p.id));
  const value=buzzLure(p.id)+ +active().some(r=>r.fish===favouriteFish(p.id))*2+(fan?1.5:0)+Math.min(3,G.book[p.id]?.hearts||0)*.45+Math.random()*2-d*.006;
  if(value>score){score=value;best=p}
 }
 // A direct invitation reserves a visitor even if nobody matching is
 // walking past. They still approach from the street and use the same door.
 if(!best&&prefer>=0&&a.length<85){
  best=passing(prefer,entryX-222,1);a.push(best)
 }
 if(!best&&level()>=10&&a.length<76&&Math.random()<.2+.7*annexProgress(G.estate.bounds)){
  // As the shop draws visitors from further away, some customers
  // arrive from the side streets as well as the regular foot traffic.
  const dir=Math.random()<.5?1:-1;
  const id=rand(pool.filter(i=>!a.some(p=>p.id===i&&Math.abs(p.x-entryX)<335)))??rand(pool);
  best=passing(id,entryX-dir*(240+Math.random()*88),dir);best.v=76;
  best.fromShop=true;best.lane=best.y;best.y=-68;a.push(best)
 }
 if(!best)return false;
 best.mode='enter';
 if(best.id===G.preferred)G.preferred=-1;
 return true
}
function streetDepart(g){
 if(floorNo||invitedGuest(g.id)||!G.street||G.street.people.length>91)return;
 const p=passing(g.id,entryX,Math.random()<.5?1:-1);
 p.lane=p.y;p.y=105;p.mode='out';G.street.people.push(p)
}
function countFront(p){
 if(p.counted||inLesson()&&p.mode!=='enter')return;
 p.counted=true;G.stats.passed=(G.stats.passed||0)+1
}
function streetTick(dt){
 const a=G.street;if(!a)return;
 for(let i=0;i<2;i++){
  a.next[i]-=dt;
  if(a.next[i]<=0){
   if(a.people.length<53)a.people.push(newPasser(i?1:-1));
   a.next[i]=(2.35+Math.random()*1.45)*(busyHour()?.68:1)*(G.rush?.6:1)
  }
 }
 for(const p of a.people){
  const step=p.v*dt;
  if(p.mode==='enter'){
   if(G.waitForMe&&G.lesson===1)continue;
   if(p.fromShop){
    p.y=Math.min(p.lane,p.y+dt*68);if(p.y===p.lane)delete p.fromShop;
    continue
   }
   if(p.x!==entryX){
    const dx=entryX-p.x;
    p.x+=Math.sign(dx)*Math.min(Math.abs(dx),step*1.24);
    if(p.x===entryX)countFront(p)
   }else{
    countFront(p);
    p.y+=dt*(p.y>6&&p.y<73?195:72);
    if(p.y>=109){
     const open=streetFree();
     const blocked=guests.some(g=>g.id===p.id)||hiddenSeat(p.id)||loungeIds().includes(p.id);
     if(!blocked&&!inLesson()&&G.elapsed<DAY-12&&p.id<24&&(p.bay17!=null||!open.length)&&loungeInvite(p)){
      p.done=true;continue
     }
     if(!open.length||blocked){
      p.mode='out';p.lane=-28;p.y=105;continue
     }
     const si=Islands17.seat(open,p.id);
     addGuest(p.id,si);G.stats.turns=(G.stats.turns||0)+1;p.done=true
    }
   }
  }else if(p.mode==='out'){
   p.y-=dt*(p.y>6&&p.y<73?195:74);
   if(p.y<=(p.lane??-30))p.mode='away'
  }else{
   const old=p.x;
   // Walk in single file on each side of the street. Small differences
   // in speed shouldn't make a crowd collapse into one stack of sprites.
   let travel=step;
   for(const q of a.people){
    if(p===q||q.dir!==p.dir||Math.abs(q.y-p.y)>12||q.mode==='out'||q.mode==='enter'&&G.waitForMe)continue;
    const gap=(q.x-p.x)*p.dir;
    if(gap>0&&gap<31+step)travel=Math.min(travel,Math.max(0,gap-31))
   }
   p.x+=travel*p.dir;
   if(p.mode==='walk'&&(p.x-entryX)*(old-entryX)<=0)countFront(p)
  }
 }
 a.people=a.people.filter(p=>!p.done&&p.x>=streetMin&&p.x<=streetMax)
}
function drawStreet(now){
 const a=G.street;if(!a)return;
 for(const p of a.people.slice().sort((u,v)=>u.y-v.y)){
  const x=Math.round(p.x),y=Math.round(p.y),enter=p.mode==='enter',tunnel=p.mode==='out'||enter&&x===entryX;
  if(x+offsetX<-45||x+offsetX>world.width+45)continue;
  ctx.save();
  // Pass behind the wooden sign, then appear under the hanging cloth.
  if(p.fromShop){ctx.beginPath();ctx.rect(x-32,-74,64,80);ctx.clip()}
  if(tunnel){
   ctx.beginPath();ctx.rect(x-36,-145,72,145);ctx.rect(x-36,76,72,52);ctx.clip()
  }
  shadow(x,y,19);
  const dir=p.fromShop?'down':tunnel?(enter?'down':'up'):p.dir>0?'right':'left';
  ctx.save();ctx.translate(x,y);ctx.scale(1.08,1.08);
  person(ctx,0,0,dinerFace(p.id),dir,enter&&G.lesson===1&&G.waitForMe?'idle':'walk',now*p.v/53+p.id*.2);ctx.restore();ctx.restore();
  if(enter&&p.y<0&&!p.fromShop){
   const by=y-46+Math.round(1.5*Math.sin(now*4));
   rim(x-14,by-10,28,20,ink,4);rim(x-12,by-8,24,16,'#fff9db',3);
   rect(x-3,by+9,7,3,ink);rect(x-2,by+7,5,3,'#fff9db');
   dishArt(ctx,x,by,favouriteFish(p.id),0,0,false)
  }
 }
}
function nextInterval(){
 const pace=G.gentle?([0,11.4,7.5,5.25][G.day]||3.95):3.95;
 const normal=pace*(.84+Math.random()*.32)*(busyHour()?.84:1.06);
 return (G.rush>0?1.35:normal)*(has('tank')?.88:1)*(1-(level()-1)*.0025)*(partner(3)?.85:1)/footfall(G.estate.bounds)/shopTraffic()/buzzTraffic()/Almanac18.traffic()
}
function streetCall(x,y){
 const p=G.street.people.filter(v=>v.y<0&&v.mode==='walk'&&Math.hypot(v.x-x,v.y-y-18)<23).sort((a,b)=>Math.abs(x-a.x)-Math.abs(x-b.x))[0];
 if(!p)return false;
 const name=dinerName(p.id);
 if(G.elapsed>=DAY-15)toast('快打烊啦，明天再来吧');
 else if((G.street.bell||0)>G.elapsed)toast('稍等 '+Math.ceil(G.street.bell-G.elapsed)+' 秒再跟街坊打招呼');
 else if(!fishOpen(favouriteFish(p.id)))toast(name+' 想吃'+fishNames[favouriteFish(p.id)]+'，等食材解锁再邀请吧');
 else if(guests.some(v=>v.id===p.id)||needSeat(p.id)||loungeIds().includes(p.id)||hiddenSeat(p.id))toast(name+' 已在店里或正在赶来');
 else if(G.street.people.filter(v=>v.mode==='enter'&&v.bay17==null).length>=streetFree().length){
  const bay=loungeStations().find(i=>!G.lounge.closed.includes(i)&&!G.lounge.queue.some(q=>q.slot===i)&&!G.street.people.some(q=>q.mode==='enter'&&q.bay17===i)&&loungeTarget(i)!=null);
  if(bay==null||p.id>=24||G.lounge.queue.length>=6)return toast('座位和候位区都满了，稍后再邀请吧');
  p.mode='enter';p.bay17=bay;p.dir=p.x<entryX?1:-1;p.v=Math.max(p.v,60);
  G.street.bell=G.elapsed+12;G.stats.invited++;sound('call');toast(name+' 先去候位区歇一歇');save()
 }
 else {
  p.mode='enter';p.dir=p.x<entryX?1:-1;p.v=Math.max(p.v,60);G.street.bell=G.elapsed+12;
  G.stats.invited++;sound('call');toast(name+' 要来了，想吃'+wishName(p.id)+'！');save()
 }
 return true
}
// A dining room with more than 24 stools needs a wider customer pool.
// Residents keep the old heart book. Travellers leave stamps instead.
// Customer IDs 24..33 stay reserved for press and VIP appointments.
const journeys=[
 ['镰仓','千穗',0],['横须贺','藤井',1],['箱根','柚丸',2],['川越','茜',3],
 ['江之岛','阿翔',0],['伊豆','康太',5],['京都','清子',4],['神户','凉介',2],
 ['福冈','白桃',1],['札幌','夕叶',6],['仙台','遥',3],['大阪','豆助',0],
 ['富山','杏',3],['长崎','高木',1],['奈良','圆仔',4],['那霸','凛',5],
 ['台北','阿南',0],['首尔','松糕',2],['上海','小雨',1],['新加坡','阿乔',7],
 ['悉尼','棕太',0],['巴黎','路易',8],['纽约','诺亚',9],['温哥华','云朵',6]
];
const traveller=id=>id>=34&&id<34+journeys.length;
const invitedGuest=id=>id>=24&&id<34;
const favouriteFish=id=>traveller(id)?journeys[id-34][2]:faves[id];
const streetIds=neighbours.map((_,i)=>i),townIds=streetIds.concat(journeys.map((_,i)=>34+i));
const touristSeason=()=>areaOf(G.estate.bounds)>532||level()>=10&&fame()>=150;
const customerPool=()=>touristSeason()?townIds:streetIds;
const stampCount=()=>G.stamps?.length||0;
function earnStamp(id){
 G.stamps??=[];
 if(G.stamps.includes(id))return;
 G.stamps.push(id);
 const [city,name]=journeys[id-34];
 if(G.stamps.length===1||G.stamps.length%6===0)dispatch('up',name+' 留下了'+city+'的印章 · 已集齐 '+stampCount()+' / 24')
}
function stampBook(){
 const heading='<div class="row">'+btn('guests','街坊图鉴')+'<b>已收集 '+stampCount()+' / 24</b></div>';
 const how='<div class="notice">店铺达到 Lv.10 且名气达到 150，或本层店面超过 532 格，就会有旅行客来访。满足心愿后，他们会留下家乡的印章。</div>';
 const book=journeys.map(([city,name,fish],i)=>{
  const id=34+i,got=G.stamps?.includes(id),inside=guests.some(g=>g.id===id);
  return '<button class="choice" data-go="profile:'+id+'"><span style="'+(got||inside?'':'filter:grayscale(1);opacity:.57')+'">'+portrait(dinerFace(id),51)+'</span><b>'+city+'</b><small class="'+(got?'green':'')+'">'+(inside?'用餐中':got?'已盖章':fishNames[fish])+'</small></button>'
 }).join('');
 panel('stamps','旅人印章册','guests',heading+how+'<div class="guests">'+book+'</div>')
}
