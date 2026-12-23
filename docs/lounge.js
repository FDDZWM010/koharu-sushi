'use strict';
// Leisure activities rent no extra space: each occupies one existing furniture bay.
// A visitor reserves one interaction tile, then walks to a real sushi counter seat.
const loungeCatalog={
 catcafe:{title:'猫咪咖啡屋',price:12800,earn:240,rest:5,duration:8,doing:'陪猫咪晒太阳',says:'那只小橘猫把尾巴绕在我的鞋带上了。',fans:[0,2,6,8,12,17,19]},
 play:{title:'儿童游乐区',price:8600,earn:100,rest:9,duration:7,doing:'玩彩虹滑梯',says:'滑梯底下还有藏起来的小鱼！',fans:[0,3,4,5,10,14,23]},
 soda:{title:'汽水自贩机',price:2650,earn:220,rest:4,duration:5,doing:'挑选一罐汽水',says:'开罐时的气泡声，听着就很清爽。',fans:[0,4,5,7,10,15,18,22,23]},
 archive:{title:'鱼类资料馆',price:50000,earn:260,rest:9,duration:8,doing:'翻阅鱼类图鉴',says:'原来鲣鱼春天和秋天的味道不一样！',fans:[0,2,6,10,12,13,21]},
 salad:{title:'自助色拉吧',price:30000,earn:300,rest:5,duration:6,doing:'拌一碗时蔬色拉',says:'脆黄瓜配上芝麻酱，真想再盛一碗。',fans:[3,5,8,14,15,18,20]},
 bench:{title:'候位长椅',price:1250,earn:0,rest:5,duration:3,doing:'坐下歇脚',says:'刚好能从这里看见师傅捏寿司。',fans:[1,6,13,16,20]},
 library:{title:'街角书架',price:2400,earn:0,rest:9,duration:5,doing:'翻阅漫画',says:'这本漫画正好到了我最喜欢的那一话。',fans:[0,2,6,7,10,21]},
 nails:{title:'美甲小铺',price:7900,earn:200,rest:3,duration:8,doing:'挑选美甲图案',says:'想要樱花粉，再点一颗小星星。',fans:[8,9,12,15,18,22]},
 chess:{title:'将棋棋盘',price:3150,earn:60,rest:8,duration:6,doing:'破解将棋残局',says:'再推一步，这局就有转机了。',fans:[1,6,11,13,19,21]},
 snack:{title:'和菓子摊',price:4600,earn:120,rest:4,duration:4,doing:'尝一串小团子',says:'糯米团子很香，寿司还是能吃得下！',fans:[3,4,11,14,18,20]},
 origami:{title:'折纸工坊',price:1900,earn:50,rest:6,duration:5,doing:'学折千纸鹤',says:'折一只小纸鹤，留给下一位客人。',fans:[0,3,5,8,10,12,14]},
 game:{title:'像素街机',price:5800,earn:140,rest:6,duration:6,doing:'挑战街机纪录',says:'还差两百分就打破店内纪录啦。',fans:[4,5,7,10,15,17,22,23]}
};
const loungePairs=[
 ['archive','salad','海陆食育'],
 ['archive','library','海洋阅览室'],
 ['salad','soda','轻食套餐'],
 ['catcafe','library','猫与漫画'],
 ['play','origami','亲子手作'],
 ['bench','snack','团子茶歇'],
 ['chess','game','棋艺擂台'],
 ['nails','bench','指尖沙龙'],
 ['soda','bench','树荫下的汽水']
];
// One feature per floor. A ticket snapshots its price and flavour on issue.
const sodaFlavors=['樱桃','蜜瓜','葡萄','柚子'],sodaColors=['#ed5d7f','#63c977','#9253be','#ffb036'];
const sodaSeason=()=>seasons.indexOf(season()),sodaPick=()=>G.lounge.flavor??1;
const sodaValid=n=>Number.isInteger(n)&&n>=0&&n<4;
const loungeBuilding=i=>globalThis.Site20?.left(i)||0;
const loungeSeated=type=>type==='archive'||type==='salad';
function sodaFront(slot){
 const s=slots[slot];if(!s)return null;
 for(const [dx,dz] of (G.opening17===5&&s.x===5.5?[[1,0],[0,1],[-1,0],[0,-1]]:[[0,1],[1,0],[-1,0],[0,-1]])){
  const k=at(s.x-.5+dx,s.z-.5+dz);
  if(furnishDoor(s.x-.5+dx,s.z-.5+dz)||!floorPlan.from.has(k))continue;
  const fallback=Math.atan2(dx,dz),angle=typeof Build20==='undefined'?fallback:Build20.angle(slot,fallback);
  const x=s.x-.5+Math.round(Math.sin(angle)),z=s.z-.5+Math.round(Math.cos(angle)),dest=at(x,z);
  if(!furnishDoor(x,z)&&floorPlan.from.has(dest))return {angle,dest};
  // Keep the register reachable if a legacy layout points it into a wall.
  return G.props[slot]==='till'?{angle:fallback,dest:k}:null
 }
 return null
}
function sodaSale(i){
 const v=G.lounge.queue.find(v=>v.slot===i&&v.type==='soda'&&!v.path.length&&!v.ready);
 return {q:v?1-v.left/v.duration:0,flavor:v?.flavor??sodaPick(),closed:!v&&G.lounge.closed.includes(i)}
}
function sodaMenu(i){
 const l=G.lounge,f=sodaPick(),seasonal=sodaSeason();
 return '<div class="notice"><b>本层主推 · '+sodaFlavors[f]+'汽水</b><p>累计售出 '+(l.records.soda||0)+' 罐，收入 '+money(l.sodaSales||0)+'。'+season()+'季主推'+sodaFlavors[seasonal]+'每罐多收 '+money(30)+'。喝到偏爱口味的客人多等 3 秒。</p>'+
  '<div class="wrap">'+sodaFlavors.map((name,k)=>btn('loungeSoda:'+i+':'+k,name+(k===seasonal?' · 当季':''),k===f?'mint':'',k===f)).join('')+'</div><small>更换主推口味从下一张候位券生效。</small></div>'
}
const isLounge=type=>Object.hasOwn(loungeCatalog,type);
for(const [k,f] of Object.entries(loungeCatalog)){
 const item=facilities[k]=[f.title,f.price];
 // The shop's display currency is decided only after loading a save.
 Object.defineProperty(item,2,{enumerable:true,configurable:true,get:()=>
  (f.earn?'每次 '+money(f.earn):'免费体验')+' · 等餐耐心 +'+f.rest+' 秒'})
}
function loungeStart(){
 return {queue:[],next:1,seq:0,focus:-1,uses:0,records:{},closed:[]}
}
function validLounge(g){
 const l=g?.lounge;
 if(!validFurnishing(g.estate.bounds,g.props))return false;
 if(!l||!Array.isArray(l.queue)||l.queue.length>6||!Array.isArray(l.closed)||l.closed.length>fixtures(g.estate.bounds).length||
    ![l.seq,l.uses].every(n=>Number.isSafeInteger(n)&&n>=0)||!Number.isFinite(l.next)||!Number.isInteger(l.focus)||
    !l.records||typeof l.records!=='object'||Array.isArray(l.records))return false;
 if(l.flavor!==undefined&&!sodaValid(l.flavor)||l.sodaSales!==undefined&&(!Number.isSafeInteger(l.sodaSales)||l.sodaSales<0))return false;
 const slot=i=>Number.isInteger(i)&&i>=0&&i<fixtures(g.estate.bounds).length;
 if(globalThis.Site20&&!Site20.valid(g))return false;
 if(!l.closed.every(slot)||(l.focus!==-1&&!slot(l.focus)))return false;
 if(!Object.entries(l.records).every(([type,n])=>isLounge(type)&&Number.isSafeInteger(n)&&n>=0))return false;
 const ids=new Set(),taken=new Set();
 return l.queue.every(v=>{
  if(!v||!Number.isInteger(v.id)||v.id<0||v.id>=24||ids.has(v.id)||taken.has(v.slot)||!slot(v.slot)||
     !isLounge(v.type)||g.props[v.slot]!==v.type||!Number.isInteger(v.uid)||v.uid<500000||v.uid>=600000||
     ![v.x,v.z,v.left,v.duration,v.price,v.rest,v.delay].every(Number.isFinite)||v.left<0||v.duration<1||v.duration>15||v.price<0||v.price>(v.type==='soda'?1600:500)||
     v.rest<0||v.rest>20||typeof v.ready!=='boolean'||!Number.isInteger(v.dest)||!['down','right','up','left'].includes(v.dir)||
     !Array.isArray(v.path)||v.path.length>4096||!v.path.every(a=>Array.isArray(a)&&a.length===2&&a.every(Number.isFinite)))return false;
  if(v.type==='soda'&&!sodaValid(v.flavor))return false;
  ids.add(v.id);taken.add(v.slot);return true
 })
}
function loungeIds(){return G.lounge.queue.map(v=>v.id)}
function loungeGuest(uid){return G.lounge.queue.find(v=>v.uid===uid)}
function loungeStations(includeSites=false){
 return Object.keys(G.props).map(Number).filter(i=>isLounge(G.props[i])&&slots[i]&&(includeSites||!loungeBuilding(i)))
}
function loungePair(i){
 const type=G.props[i],l=G.lounge;
 if(l.closed.includes(i)||loungeBuilding(i))return null;
 for(const pair of loungePairs){
  const [a,b]=pair,other=a===type?b:b===type?a:null;
  if(!other)continue;
  if(loungeStations().some(j=>G.props[j]===other&&!l.closed.includes(j)&&Math.hypot(slots[j].x-slots[i].x,slots[j].z-slots[i].z)<=3))return pair
 }
 return null
}
// Select a public tile beside this bay. A new conveyor may isolate a bay, in
// which case the manager sees a warning instead of an NPC crossing the counter.
function loungeTarget(i,busy=new Set()){
 const s=slots[i];if(!s||loungeBuilding(i))return null;
 if(G.props[i]==='soda'||loungeSeated(G.props[i])){
  const k=sodaFront(i)?.dest;return k!==undefined&&!busy.has(k)?k:null
 }
 if(G.estate.bounds.furniture){
  const near=furnitureApproach(s.x-.5,s.z-.5);
  return near.find(k=>floorPlan.from.has(k)&&!busy.has(k))??null
 }
 let dest=null,best=2.35;
 for(const k of floorPlan.from.keys()){
  if(busy.has(k))continue;
  const [x,z]=cell(k);
  if(z<=1&&Math.abs(x-7.5)<1)continue;
  const dist=Math.hypot(x+.5-s.x,z+.5-s.z);
  if(dist<best){best=dist;dest=k}
 }
 return dest
}
function loungeWalk(v,dest){
 v.dest=dest;v.path=pathTo(floorPlan.from,dest);v.x=8;v.z=.35;v.dir='down'
}
function loungeReset(){
 const l=G.lounge;if(!l)return;
 // A refund in the older management page also frees the construction bay.
 globalThis.Site20?.tick();
 const possible=loungeStations(),busy=new Set();
 l.closed=l.closed.filter(i=>possible.includes(i));
 if(!possible.includes(l.focus))l.focus=-1;
 // Preserve paid visits through furniture moves, and put the existing ticket
 // back on a safe walking route rather than paying for the same visit twice.
 const live=new Set();
 l.queue=l.queue.filter(v=>{
  let i=v.slot;
  if(!possible.includes(i)||G.props[i]!==v.type||live.has(i))
   i=possible.find(k=>G.props[k]===v.type&&!live.has(k)&&!l.closed.includes(k));
  if(i===undefined)return false;
  const dest=loungeTarget(i,busy);if(dest===null)return false;
  live.add(i);busy.add(dest);v.slot=i;
  const clear=floorPlan.from.has(at(Math.floor(v.x),Math.floor(v.z)))&&v.path.every(([x,z])=>floorPlan.from.has(at(Math.floor(x),Math.floor(z))));
  if(!clear||dest!==v.dest)loungeWalk(v,dest);
  return true
 });
 l.next=Math.min(l.next,.9)
}
// On the street floor a reserved activity is only settled once the same
// passer crosses the doorway. A remodel may change the available machine
// while a guest is still approaching, so the tile is checked on arrival.
function loungeInvite(arrival=null){
 const l=G.lounge;
 if(l.queue.length>=6)return false;
 const busy=new Set(l.queue.map(v=>v.dest)),occupied=new Set(l.queue.map(v=>v.slot));
 if(!floorNo&&!arrival)for(const p of G.street.people)if(p.mode==='enter'&&p.bay17!=null)occupied.add(p.bay17);
 const candidates=loungeStations().filter(i=>!l.closed.includes(i)&&!occupied.has(i)).map(i=>({i,dest:loungeTarget(i,busy)})).filter(s=>s.dest!==null);
 if(!candidates.length)return false;
 const ids=arrival?[arrival.id]:vacantDiners(neighbours.map((_,i)=>i).filter(i=>fishOpen(faves[i])&&!hiddenSeat(i)&&!guests.some(g=>g.id===i)&&!l.queue.some(v=>v.id===i)&&!needSeat(i)&&i!==G.preferred));
 if(!ids.length)return false;
 // The featured station gets three tickets in the draw, and each character
 // favours activities that fit their biography.
 const {i,dest}=candidates.find(s=>s.i===arrival?.bay17)||rand(candidates.flatMap(s=>s.i===l.focus?[s,s,s]:[s]));
 const type=G.props[i],f=loungeCatalog[type],fans=ids.filter(id=>f.fans.includes(id));
 if(!floorNo&&!arrival){
  const approaching=G.street.people.filter(p=>p.mode==='walk'&&ids.includes(p.id)&&(entryX-p.x)*p.dir>=0&&(entryX-p.x)*p.dir<235);
  if(!approaching.length)return false;
  const liked=approaching.filter(p=>fans.includes(p.id));
  const p=rand(liked.length&&Math.random()<.78?liked:approaching);
  p.mode='enter';p.bay17=i;return true
 }
 const id=arrival?arrival.id:rand(fans.length&&Math.random()<.78?fans:ids);
 // A ticket locks in this exact machine's fee and patience at the door.
 // Later upgrades and moves affect only future tickets.
 const bonus=loungePair(i)?40:0,upgrade=Seats18.facility(i);
 const v={uid:500000+l.seq++%100000,id,slot:i,type,left:f.duration,duration:f.duration,price:upgrade.price+bonus,rest:upgrade.rest,ready:false,delay:0};
 if(type==='soda'){
  v.flavor=sodaPick();if(v.flavor===sodaSeason())v.price+=30;
  if(v.flavor===id%4)v.rest+=3
 }
 if(arrival){v.street17=true;G.stats.visit17=(G.stats.visit17||0)+1}
 loungeWalk(v,dest);l.queue.push(v);return true
}
function loungeComplete(v){
 if(v.ready)return;
 const l=G.lounge;
 v.ready=true;v.left=0;l.uses++;l.records[v.type]=(l.records[v.type]||0)+1;
 if(v.type==='soda')l.sodaSales=(l.sodaSales||0)+v.price;
 const cost=Economy21.supplies(v);
 G.stats.leisure=(G.stats.leisure||0)+v.price;G.stats.tips+=v.price;G.cash+=v.price-cost;
 G.stats.cost+=cost;G.stats.supplies21=(G.stats.supplies21||0)+cost;
 mote(v,v.price?'+'+money(v.price):'耐心 +'+v.rest+'秒');
 spawnIn=Math.min(spawnIn,.7);
}
function loungeTick(dt){
 globalThis.Site20?.tick();
 const l=G.lounge;
 l.next-=dt;
 if(l.next<=0&&G.elapsed<DAY-30){
  const accepted=loungeInvite(),n=loungeStations().length;
  l.next=accepted?(Math.max(3.2,8.8-n*.84)+Math.random()*1.6)*(G.rush>0?.73:1):1.7
 }
 for(const v of l.queue){
  if(v.path.length){
   const [tx,tz]=v.path[0],dx=tx-v.x,dz=tz-v.z,d=Math.hypot(dx,dz),step=dt*2.85;
   if(d<=step){
    v.x=tx;v.z=tz;v.path.shift();
    if(!v.path.length){
     const s=slots[v.slot],a=s.x-v.x,b=s.z-v.z;
     v.dir=Math.abs(a)>Math.abs(b)?(a>0?'right':'left'):(b>0?'down':'up');
     if(v.ready)spawnIn=Math.min(spawnIn,.7)
    }
   }else{v.x+=dx/d*step;v.z+=dz/d*step;v.dir=Math.abs(dx)>Math.abs(dz)?(dx>0?'right':'left'):(dz>0?'down':'up')}
  }else if(!v.ready){
   v.left=Math.max(0,v.left-dt);if(v.left===0)loungeComplete(v)
  }else v.delay+=dt
 }
}
function loungePeople(){
 return G.lounge.queue.map(v=>{
  if(loungeSeated(v.type)&&!v.path.length){
   const q=v.ready?1:1-v.left/v.duration,s=slots[v.slot],dx=v.x-s.x,dz=v.z-s.z;
   // Follow the same rotated axes as the physical platform seat in props3.
   const [across,out]=v.type==='archive'?[.16,.32]:[.22,.33];
   const seated=q>=.15&&q<=.86,t=Math.min(1,q/.15,(1-q)/.14),step=t*t*(3-2*t);
   const forward=1+(out-.027-1)*step+(seated?.065:0);
   return {uid:v.uid,id:v.id,leisure:true,dir:v.dir,
    x:s.x+dx*forward+dz*step*across,z:s.z+dz*forward-dx*step*across,
    act:seated?'sit':v.ready?'idle':'walk',lounge20:seated?v.type:null,stage20:(q-.15)/.71}
  }
  if(v.type==='soda'&&!v.path.length){
   const q=v.ready?1:1-v.left/v.duration;
   const t=Math.min(1,q/.15,(1-q)/.11),step=.31*t*t*(3-2*t),s=slots[v.slot];
   return {uid:v.uid,id:v.id,x:v.x+(s.x-v.x)*step,z:v.z+(s.z-v.z)*step,dir:v.dir,leisure:true,act:'idle',soda:q,sodaColor:sodaColors[v.flavor]}
  }
  return {uid:v.uid,id:v.id,x:v.x,z:v.z,dir:v.dir,leisure:true,act:v.path.length?'walk':v.ready&&v.delay<1.3?'happy':v.type==='snack'||v.type==='catcafe'?'eat':v.type==='bench'||v.type==='chess'?'sit':'idle'}
 })
}
function loungePaint(c){
 for(const v of G.lounge.queue){
  if(v.path.length)continue;
  const x=px(v.x),y=py(v.z)-48;
  const r=(a,b,w,h,t)=>{c.fillStyle=t;c.fillRect(x+a,y+b,w,h)};
  r(-8,-5,16,10,'#472337');r(-7,-6,14,12,'#472337');r(-2,6,4,2,'#472337');
  r(-7,-4,14,8,'#ffefc5');r(-6,-5,12,10,'#ffefc5');r(-1,4,2,3,'#ffefc5');
  if(v.ready){
   for(let j=0;j<3;j++)r(j-4,j,2,2,'#397966');
   for(let j=0;j<6;j++)r(j-2,2-j,2,2,'#397966')
  }else{
   r(-6,-2,12,4,'#bf8353');r(-6,-2,Math.max(1,Math.round(12*(1-v.left/v.duration))),4,'#55af83')
  }
 }
}
// Find a shortest route from the lounge to any *open* seat, using only the
// connected customer aisle. Each seat's final step is on its own stool.
function admitWaiting(openIndices){
 if(!openIndices.length)return false;
 const l=G.lounge,v=l.queue.find(a=>a.ready&&!a.path.length);
 if(!v)return false;
 const from=new Map([[v.dest,-1]]),q=[v.dest],targets=new Map();
 for(const si of openIndices){
  const path=floorPlan.paths[si];if(!path||path.length<2)continue;
  const [x,z]=path.at(-2);targets.set(at(x-.5,z-.5),si)
 }
 for(let i=0;i<q.length;i++){
  const k=q[i],si=targets.get(k);
  if(si!==undefined){
   const path=pathTo(from,k).slice(1);path.push(floorPlan.paths[si].at(-1).slice());
   const g=addGuest(v.id,si);g.x=v.x;g.z=v.z;g.path=path;g.dir=v.dir;g.loungePatience=v.rest;
   if(v.street17){G.stats.turns=(G.stats.turns||0)+1;G.stats.fromLounge17=(G.stats.fromLounge17||0)+1}
   l.queue.splice(l.queue.indexOf(v),1);return true
  }
  for(const j of [k-tileStride,k+1,k+tileStride,k-1])if(!from.has(j)&&floorPlan.from.has(j)){q.push(j);from.set(j,k)}
 }
 return false
}
function loungeClose(){
 G.lounge.queue=[];G.lounge.next=1;G.lounge.uses=0
}

const loungeGifts={archive:'送一枚小鱼书签',salad:'添一勺芝麻酱',soda:'送一根彩色吸管',catcafe:'递逗猫棒',play:'送星星贴纸',bench:'送一把团扇',library:'送手作书签',nails:'挑一枚亮片',chess:'给一步提示',snack:'配一碟抹茶粉',origami:'送一张和纸',game:'送一次续关'};
function loungeStatus(v){
 if(v.path.length)return '正在前往'+facilities[v.type][0];
 if(v.ready)return '等候入座 · '+Math.floor(v.delay)+' 秒';
 if(v.type==='soda'){
  const q=1-v.left/v.duration;
  return (q<.3?'投币选购':q<.57?'取出':'品尝')+sodaFlavors[v.flavor]+'汽水 · '+Math.ceil(v.left)+' 秒'
 }
 if(loungeSeated(v.type)){
  const q=1-v.left/v.duration,reading=v.type==='archive';
  const doing=q<.15?'拉椅入座':q>.86?'整理桌面':reading?
   (q<.44?'查找鱼类图鉴':q<.68?'翻看鱼的插画':'对照鱼类标本'):
   (q<.44?'挑选时蔬':q<.62?'拌匀色拉':'品尝色拉');
  return doing+' · 还需 '+Math.ceil(v.left)+' 秒'
 }
 return loungeCatalog[v.type].doing+' · 还需 '+Math.ceil(v.left)+' 秒'
}
function loungeVisitorCard(v){
 const f=loungeCatalog[v.type];
 const phase=v.path.length?0:Math.round(100*(1-v.left/v.duration));
 const card='<div class="box lg-guest">'+portrait(v.id,58)+info(neighbours[v.id]+'　<small>候位券 '+String(v.uid-500000+1).padStart(2,'0')+'</small>',loungeStatus(v)+'<div class="lg-meter"><i style="width:'+phase+'%"></i></div>')+prop(v.type,41)+'</div>'+
 '<div class="notice">「'+f.says+'」</div>'+row(v.ready?'体验已结算':'完成体验可收入',money(v.price))+
 row('入座后的等餐耐心','+'+v.rest+' 秒')+
 '<div class="wrap">'+btn('loungeHelp:'+v.uid,v.helped?'已招待':loungeGifts[v.type],'mint',!!v.helped)+btn('loungeCall:'+v.uid,'提前叫号','primary',v.ready||!!v.path.length)+'</div>'+
 '<div class="sub">亲手招待会增加 4 秒等餐耐心。提前叫号会结束本次体验，放弃本次费用和设施耐心加成，客人等到空座后入席。</div>'+
 '<div class="row">'+btn('lounge:queue','看全部候位券')+btn('close','返回营业','mint')+'</div>';
 panel('loungeGuest','候位中的街坊','guests',card,true)
}
function loungeCard(type){
 const f=loungeCatalog[type],cost=furnishCost(facilities[type][1]),on=loungeStations(true).filter(i=>G.props[i]===type);
 const full=Object.keys(G.props).length>=slots.length;
 const detail=f.earn?'新设 '+money(f.earn)+'/次':'免费体验';
 return '<article class="lg-card lg-'+type+'"><button type="button" class="lg-image" data-go="showroom:'+type+'" aria-label="查看'+f.title+'详情">'+prop(type,44)+'</button><div class="lg-body">'+
  '<div class="lg-title"><b>'+f.title+'</b>'+(on.length?'<small class="lg-ready">已设 '+on.length+'</small>':'')+'</div>'+
  '<div class="sub">'+detail+' · 耐心 +'+f.rest+' 秒</div>'+
  '<div class="lg-buttons">'+btn('buy:'+type,(on.length?'增设 ':'摆放 ')+money(cost),on.length?'':'mint',G.cash<cost||full)+
  (on.length?btn('loungeSpot:'+on[0],'管理'):'<small>'+(full?'没有空位':G.cash<cost?'差 '+money(cost-G.cash):f.duration+' 秒 / 次')+'</small>')+'</div></div></article>'
}
function loungeStatusRow(i){
 const type=G.props[i],l=G.lounge,v=l.queue.find(v=>v.slot===i),closed=l.closed.includes(i);
 const state=loungeBuilding(i)?'施工中 · 还需 '+Math.ceil(loungeBuilding(i))+' 秒':v?neighbours[v.id]+' · '+loungeStatus(v):closed?'暂停接待':loungeTarget(i)===null?'过道受阻，请移动设施':'空闲中';
 const pair=loungePair(i);
 return '<div class="item lg-station">'+prop(type,42)+info(facilities[type][0]+' <small>'+loungeSlot(i)+'</small>'+(l.focus===i?' <em class="tag">推荐</em>':''),loungeSpec18(i)+'<br>'+state+(pair?'<br><span class="green">'+pair[2]+' · 体验 +'+money(40)+'</span>':''))+
  btn('loungeSpot:'+i,'管理','mint')+'</div>'
}
function loungeSlot(i){
 const s=slots[i];return furnishLabel(s.x,s.z)
}
function loungeSpec18(i){
 const q=Seats18.facility(i);
 return '品质 '+q.quality+' · '+(q.price?'基础收费 '+money(q.price):'免费')+' · 耐心 +'+q.rest+' 秒'
}
function loungeStationPage(i,keep=false){
 if(!isLounge(G.props[i])||!slots[i])return loungePage();
 const type=G.props[i],f=loungeCatalog[type],l=G.lounge,v=l.queue.find(v=>v.slot===i);
 if(loungeBuilding(i)){
  const body='<div class="box">'+prop(type,54)+info(f.title+' · '+loungeSlot(i),'施工中 · 还需 '+Math.ceil(loungeBuilding(i))+' 秒')+'</div>'+
   '<div class="notice">恢复营业后继续施工，完工后自动开放。</div>'+
   '<div class="wrap">'+btn('close','返回营业','mint')+btn('sell:'+i,'回收')+'</div>';
  return panel('loungeSpot','设施施工','build',body,true,keep)
 }
 const pair=loungePair(i),closed=l.closed.includes(i),active=l.focus===i;
 const partners=loungePairs.filter(p=>p.includes(type)).map(([a,b])=>facilities[a===type?b:a][0]);
 const q=Seats18.facility(i),fee=q.price+(pair?40:0)+(type==='soda'&&sodaPick()===sodaSeason()?30:0);
 const body='<div class="box">'+prop(type,54)+info(f.title+' · '+loungeSlot(i),loungeSpec18(i)+'<br>本层同类体验 '+(l.records[type]||0)+' 次 · 新券 '+money(fee))+'</div>'+
  (type==='soda'?sodaMenu(i):'')+
  Seats18.fixtureTools(i)+
  (v?'<div class="item">'+portrait(v.id,41)+info(neighbours[v.id],loungeStatus(v))+btn('loungeGuest:'+v.uid,'招待','mint')+'</div>':'<div class="sub">'+(closed?'暂停接待新客。':loungeTarget(i)===null?'附近没有可达的过道，请移动设施。':'正在等下一位客人。')+'</div>')+
  '<div class="notice">'+(pair?'<b class="green">'+pair[2]+' · 联动中</b><p>两处新接待的客人每次各多付 '+money(40)+'。</p>':'与'+partners.join('或')+'相距不超过 3 格且同时开放，新体验可多收 '+money(40)+'。')+'</div>'+
  '<div class="wrap">'+btn('loungeFocus:'+i,active?'取消推荐':'设为推荐',active?'':'mint',closed)+btn('loungeToggle:'+i,closed?'恢复接待':'暂停接待')+btn('move:'+i,'移动')+btn('sell:'+i,'回收')+'</div>'+
  '<div class="sub">推荐位获得 3 倍抽选权重，同一时间可推荐一处。暂停只影响新客。</div>'+btn('lounge:manage','返回设施管理');
 panel('loungeSpot','休闲设施','build',body,true,keep)
}
function loungePage(keep=false,tab='all'){
 const l=G.lounge,placed=loungeStations(true),open=slots.length-Object.keys(G.props).length;
 const tabs=[['all','布置'],['manage','管理 '+placed.length],['queue','候位 '+l.queue.length]];
 let body='<div class="lg-wrap"><div class="lg-tabs">'+tabs.map(([k,n])=>btn('lounge:'+k,n,tab===k?'mint':'')).join('')+'<b>'+money(G.cash)+'</b></div>'+
  '<div class="lg-overview"><span>今日体验 <b>'+l.uses+' 次</b></span><span>收入 <b>'+money(G.stats.leisure||0)+'</b></span><span>空位 <b>'+open+' 个</b></span></div>';
 if(tab==='all'){
  body+='<div class="lg-caption"><b>猫咖与亲子区</b><small>每处可接待 1 人</small></div>'+
  '<div class="lg-list">'+['catcafe','play'].map(loungeCard).join('')+'</div>'+
  '<div class="lg-caption"><b>候位区</b><small>体验结束后自动入席</small></div>'+
  '<div class="lg-list">'+Object.keys(loungeCatalog).slice(2).map(loungeCard).join('')+'</div>'+
  '<div class="notice lg-pairs"><b>邻近搭配</b><div class="sub">以下组合相距不超过 3 格，两边每次体验各加收 '+money(40)+'，单次不叠加。</div>'+
  loungePairs.map(([a,b,pair])=>row(facilities[a][0]+' ＋ '+facilities[b][0],pair)).join('')+'</div>';
  if(!open)body+='<div class="row"><span class="sub">设施位已满，扩建或回收后再摆放。</span>'+btn('planner:land','扩建','mint')+'</div>'
 }else if(tab==='manage'){
  body+='<div class="sub">点管理，可使用道具提升品质及收费。每处都可单独营业或暂停，挂上推荐牌可吸引更多客人。</div>'+
    (placed.length?placed.map(loungeStatusRow).join(''):'<div class="box">'+prop('catcafe',52)+info('还没有休闲设施','在店内空格布置一处，旁边留出过道，街坊就能来体验。')+btn('lounge','去布置','mint')+'</div>')
 }else{
  body+='<div class="sub">最多同时接待 6 位候位客人。体验结束后，按候位券顺序优先前往空座。</div>'+
   (l.queue.length?l.queue.map(v=>'<div class="item">'+portrait(v.id,42)+info(neighbours[v.id]+' · '+facilities[v.type][0],loungeStatus(v))+btn('loungeGuest:'+v.uid,'查看','mint')+'</div>').join(''):
   '<div class="box">'+prop('bench',54)+info('暂时没有人候位',placed.length?'恢复营业后，新来的街坊有机会先到休闲区。':'添置设施后，客人会在入席前来玩一会儿。')+btn('lounge','去布置','mint')+'</div>')
 }
 panel('lounge','休闲与候位区','prop,catcafe',body+'</div>',false,keep)
}
function loungeAction(code){
 const [op,key]=code.split(':'),i=+key;
 if(!op.startsWith('lounge'))return false;
 const l=G.lounge;
 switch(op){
  case 'lounge':loungePage(false,key||'all');break;
  case 'loungeSpot':loungeStationPage(i);break;
  case 'loungeSoda':{
   const flavor=+code.split(':')[2];
   if(G.props[i]!=='soda'||loungeBuilding(i)||!sodaValid(flavor))break;
   l.flavor=flavor;loungeStationPage(i);sound('up');break
  }
  case 'loungeFocus':
   if(!isLounge(G.props[i])||loungeBuilding(i)||l.closed.includes(i))break;
   l.focus=l.focus===i?-1:i;loungeStationPage(i);break;
  case 'loungeToggle':
   if(!isLounge(G.props[i])||loungeBuilding(i))break;
   if(l.closed.includes(i)){l.closed=l.closed.filter(v=>v!==i);l.next=.5}
   else {l.closed.push(i);if(l.focus===i)l.focus=-1}
   loungeStationPage(i);break;
  case 'loungeGuest':{const v=loungeGuest(i);if(v)loungeVisitorCard(v);else loungePage(false,'queue');break}
  case 'loungeHelp':{
   const v=loungeGuest(i);if(!v||v.helped)break;
   v.helped=true;v.rest+=4;loungeVisitorCard(v);sound('up');toast(neighbours[v.id]+' 很开心 · 等餐耐心 +4 秒');break
  }
  case 'loungeCall':{
   const v=loungeGuest(i);if(!v||v.ready||v.path.length)break;
   v.ready=true;v.rest=v.helped?4:0;v.price=0;v.left=0;spawnIn=Math.min(spawnIn,.2);dismiss();toast('已叫号 · 有空座后按顺序入席');break
  }
  default:return false
 }
 save();return true
}
