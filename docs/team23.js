'use strict';
// Staff use the same events as the kitchen, runner and register. No elapsed
// wall-clock time, external services or simulated sales affect relationships.
const Team23=(()=>{
 const chefs23=[
  ['今天这道菜，我想再练一遍。','一忙就容易把饭握紧。我得记着松手。','我的本子快记满了，还想再跟您学一招。'],
  ['前边缺人就喊我，两双手比一双快。','先别催隔壁，喊一声单号，我接着做。','跟别人搭台久了，听刀声就知道该递什么。'],
  ['下次想把黄瓜卷成一只兔子。','花纹先简单点，客人都把筷子拿起来了。','我留了一张新花样的草图，您来得正好。'],
  ['您看，这几片鱼的厚度终于一样了。','刀口不齐，下一片还得重切。给我一点时间。','现在我敢让您站在旁边看我切第一片了。'],
  ['怎么还没来新单？我手都痒了。','好，听见催单声我反而来劲了！','您放心，忙起来才是我的主场。'],
  ['砧板收拾干净，下一贯才不会串味。','这块板还得擦一遍，急也得擦。','老规矩，手湿、板净。您现在懂我了。'],
  ['第一盘总慢半拍，等我多练几回。','还差一点，我能跟上。','上次那道难的，我收工后又练了好几遍。'],
  ['第一张单给我！','单子别叠，摊开给我看，快！','这回我给自己留了半口气，晚市也能跟上了。'],
  ['米饭留一点空气，徒弟最容易忘。','别慌。把单子一张张念给我听。','等打烊我想把今天的手法画给新人看。'],
  ['我还在想，这盘鱼配哪只碟子好。','再给我一秒，把这片鱼摆正。','我想挑只深蓝的碟子，配银色鱼皮给您看。'],
  ['码头那边的船，是不是快回来了？','唔……手里的这单我会做完的。','您都亲自来了，茶就留到打烊再喝吧。'],
  ['晚市前先把海苔收好，别让它受潮。','您看着前面，我来稳住后头几单。','晚市有我守着，您放心去照看别处吧。']
 ];
 const clerks=[
  ['数盘的时候慢一点，客人才看得清。','别让后面的客人着急，我来报一下进度。'],
  ['小票撕好了，下一位请。','零钱在左，票在右，趁这会儿赶两笔。'],
  ['每种碟子都要分开数，错一盘可就麻烦了。','人一多更得对着小票数一遍。'],
  ['结账的时候跟人笑一笑，有人会笑着回来。','有人在等了，我先跟他们打声招呼。'],
  ['收款时只听得见按键的声音。','再报一遍盘数，我手上不停。'],
  ['您听，收银机响起来像打拍子。','后面几位我都记得，轮到谁就叫谁！'],
  ['账本和钱匣都对上了，心里才踏实。','我会把每一笔都核好，不会漏。'],
  ['今天街坊们心情不错，都愿意多聊两句。','聊两句就好，别让下一位久等。'],
  ['找钱、递票，一气呵成。','这几桌我来，您先去看厨房。']
 ];
 const runners=[
  ['千晴','体贴周到','我连哪一桌是左撇子都想记住。','等久了吧？先跟客人说一声抱歉。'],
  ['拓海','脚下生风','空盘别留在过道里，我要借道。','让一下，下一盘已经在等我了！'],
  ['琴音','沉着谨慎','我会先看桌号，再看盘子。','转角得慢一点，海胆可经不起晃。'],
  ['良介','爱开玩笑','您一来，我的脚步都轻快了。','催单声都快凑成一首歌了！'],
  ['知夏','默契搭档','看到师傅抬手，我就知道该接盘了。','我来跑这一趟，您看着下一盘吧。'],
  ['航平','好胜心强','今天想比昨天多送一桌。','刚好，来试试我新记住的近路。']
 ];
 const tales={
  chef:[
   '我有本沾满酱油的小本子。每学会一道菜，我就画一个圈。','家里开小食堂，我从小就习惯替隔壁炉子看火。','我侄女不爱吃黄瓜，卷成兔子以后她倒要抢第二盘。',
   '我切第一片鱼时手会发抖。把十片摆齐，那点紧张就没了。','以前在夜市摆摊，客人排到街口的时候，我才觉得有意思。','我师父看人先看砧板。到今天，我进厨房也会先看一眼。',
   '学徒时别人练十遍，我得练二十遍。早到半小时，刚好够用。','小时候跟哥哥比谁先卷完一条。现在听见叫单，我还想赢他。','带新人那天，我会故意留一卷给他收尾。第一盘有人吃光，才敢接第二盘。',
   '我会收集碎瓷片。试着把不同颜色放在鱼片边上，能看出哪只碟子更衬它。','我爱看渔船靠岸。要是发呆太久，您敲两下柜台就行。','小时候父亲守夜摊，我替他理最后几张单子。晚市我最有精神。'
  ],
  clerk:[
   '我奶奶算零钱慢，我小时候总陪她慢慢数。如今客人掏钱，我也不催。','我习惯把硬币按大小排好，摸一下就知道该找多少。','我喜欢做拼图。两摞混在一起的碟子，数清了才安心。',
   '我想让一个人来吃饭的客人，也能笑着跟谁说声再见。','我不太会闲聊，可心里会跟着客人的筷子数盘。','我下班还去练太鼓呢。听听这台收银机，像不像鼓点？',
   '打烊前账本对上，我才能安心去赶末班车。','街坊爱讲哪家的猫又走丢了。听着听着，我连猫的名字都记住了。','我在车站卖过便当。再有半分钟要发车，也得把零钱找齐。'
  ],
  server:[
   '我自己用左手吃饭，最怕茶杯搁错边，所以会先看看客人怎么拿筷子。','我以前跑接力，师傅把盘子交给我那一下，最像接棒。','第一天跑堂差点打翻汤，后来我转弯都要先收半步。',
   '小时候想讲落语。现在客人肯笑一下，我就算开场成功啦。','我家里几个兄弟一起做饭，常常连话都不用说就能接上手。','我把每条过道都走过一遍。今天想再找一条更快的近路。'
  ]
 };
 const preferences=[1,2,2,1,0,1,0,0,2,1,2,2],cashPref=[2,0,1,2,1,0,1,2,0],runPref=[2,0,1,0,2,0];
 const choices=['鼓鼓劲','放慢些','听你安排'],roles={chef:'寿司师傅',clerk:'收银员',server:'服务员'},units={chef:'盘',clerk:'桌',server:'趟'};
 const paceMod=[1,1.08,.96,.92,1.11,.94],energyMod=[1,1.21,.74,.56,1.16,.52];
 const newDay=()=>({day:G.day,today:0,mode:0,last:-1,choice:-1,until:0,reply:0,highlight:0,effort:0});
 const fresh=()=>({...newDay(),bond:30,total:0,chats:0,mem:[]});
 const ref=(role,id)=>role==='chef'?'C'+id:role==='clerk'?'K'+floorNo+id:'S'+floorNo+id;
 const lookup=(role,id)=>G.team23?.[ref(role,id)];
 function record(role,id){
  const k=ref(role,id),all=G.team23??={};
  const a=all[k]??=fresh();
  if(a.day!==G.day)Object.assign(a,newDay());
  return a
 }
 // A chef keeps the same card after moving floors or being rehired. Runners
 // occupy permanent posts per floor, cashiers are keyed by their applicant ID.
 function valid(g){
  if(g.team23===undefined)return true;
  if(!g.team23||Array.isArray(g.team23)||typeof g.team23!=='object')return false;
  const nat=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
  return Object.entries(g.team23).every(([key,a])=>/^(C([0-9]|1[01])|K[0-2][0-8]|S[0-2][01])$/.test(key)&&a&&
   nat(a.bond,100)&&nat(a.total)&&nat(a.chats)&&nat(a.day,g.day)&&nat(a.today,a.total)&&nat(a.mode,paceMod.length-1)&&
   Number.isInteger(a.last)&&a.last>=-1&&a.last<(g.recipes?.length||0)&&[-1,0,1,2].includes(a.choice)&&nat(a.reply,2)&&Number.isFinite(a.effort)&&a.effort>=0&&a.effort<=20&&
   [a.highlight,a.until].every(v=>Number.isFinite(v)&&v>=0&&v<=DAY+36)&&
   Array.isArray(a.mem)&&a.mem.length<=3&&a.mem.every(n=>Array.isArray(n)&&n.length===2&&nat(n[0],g.day)&&typeof n[1]==='string'&&n[1].length<160))
 }
 // Draw a different rotation of six people in each store. Derive this from
 // the existing permanent chef roll rather than consuming simulation RNG.
 const runnerId=i=>((G.talent?.types[0]||0)+floorNo*2+i)%runners.length;
 const clerk=id=>G.service.desk19?.team.find(p=>p.id===id);
 function actor(role,id){
  if(role==='cash'){
   if(id!=null&&G.props[id]!=='till')return null;
   role='clerk';id=G.service.desk19?.active
  }
  if(!Number.isInteger(id)||id<0)return null;
  let kind,name,face,trait,words,prefer,active=true,energy=20,place;
  if(role==='chef'&&G.career.staff[id]){
   kind=G.talent.types[id];name=chefs[id].name;face=chefFace(id);trait=talentTrait(id);
   words=chefs23[kind];prefer=preferences[kind];energy=chefEnergy(id);
   const z=cookArea(id);active=z>=0&&!campAway(id);place=active?sectionName(z):campAway(id)?'修行中':foreignChef(id)?'其他楼层':'待命'
  }else if(role==='clerk'){
   const p=clerk(id);if(!p)return null;
   kind=id;name=p.name;face=p.face;trait=p.style;words=clerks[id];prefer=cashPref[id];
   active=G.service.desk19.active===id;place=active?'前台':'替班';energy=20-Math.round(p.tired/5)
  }else if(role==='server'&&id<G.service.servers){
   kind=runnerId(id);[name,trait]=runners[kind];words=runners[kind].slice(2);prefer=runPref[kind];face=34+id;place='跑堂'
  }else return null;
  const a=lookup(role,id),current=a?.day===G.day?a:null;
  if(role==='server')energy=20-Math.round(current?.effort||0);
  return {role,id,kind,name,face,trait,words,prefer,active,energy,place,a,current}
 }
 function pressure(x){
  if(!x.active)return false;
  if(x.role==='chef')return G.rush>0||G.service.tickets.filter(t=>t.step==='prep'&&t.cook===x.id).length>=2;
  if(x.role==='clerk')return guests.some(g=>g.state==='tillLine');
  return G.service.tickets.some(t=>t.kind==='walk'&&(t.step==='ready'||t.server===x.id&&t.age>=9))
 }
 const preference=(x,busy)=>x.energy<=6?1:busy&&x.prefer!==1?0:x.prefer;
 function strategyFor(x,busy){
  const m=x.current;
  if(!x.active)return 0;
  if(m?.until>G.elapsed&&m.choice<2)return m.choice===0?4:5;
  if(x.energy<=5)return 3;
  if(busy)return x.prefer===1?2:1;
  return x.prefer===1&&x.energy<=12?2:0
 }
 function efficiency(a,e=false){
  if(!a||a.day!==G.day)return 1;
  if(e)return energyMod[a.mode];
  const boost=a.bond>=80?.03:a.bond>=55?.02:0;
  return paceMod[a.mode]+boost+(a.until>G.elapsed&&a.choice===2?.04:0)
 }
 const chefRate=i=>efficiency(lookup('chef',i));
 const chefEffort=i=>efficiency(lookup('chef',i),true);
 const pace=i=>efficiency(lookup('server',i));
 const cashRate=p=>efficiency(lookup('clerk',p.id));
 const cashEffort=p=>efficiency(lookup('clerk',p.id),true);
 function remember(a,text){
  a.mem.unshift([G.day,text.slice(0,140)]);a.mem.length=Math.min(3,a.mem.length)
 }
 function finish(role,id,index,success,text){
  const a=record(role,id);a.today++;a.total++;a.last=index;
  if(role==='server')a.effort=Math.min(20,a.effort+1.1*efficiency(a,true));
  if(success){
   a.highlight=G.elapsed+7;
   if(a.today===1||a.today%8===0)a.bond=Math.min(100,a.bond+1)
  }
  if(a.today===1||a.today%10===0)remember(a,text)
 }
 function servedChef(i,liked,index){
  if(!G.career.staff[i])return;
  const dish=G.recipes[index]?.name;
  finish('chef',i,dish?index:-1,liked,'出了今天第 '+(1+(lookup('chef',i)?.day===G.day?lookup('chef',i).today:0))+' 盘'+(dish?'「'+dish+'」':'')+(liked?'，客人特别喜欢。':'。'))
 }
 function delivered(t,g){
  if(!Number.isInteger(t.server)||!G.recipes[t.recipe])return;
  finish('server',t.server,t.recipe,t.age<=12,'把「'+G.recipes[t.recipe].name+'」送到'+sectionName(t.zone)+'，用时 '+t.age.toFixed(1)+' 秒。')
 }
 function cashierPaid(p,g,wait){
  if(g.state!=='checkout'||g.checkoutLeft>0)return;
  finish('clerk',p.id,-1,wait<=2,'核完一桌 '+g.count+' 盘的小票。'+(wait>2?'有人等了 '+Math.ceil(wait)+' 秒，得盯紧队伍。':'收款很顺利。'))
 }
 // Reconsider work once a second per floor, never in a renderer or tooltip.
 const checks=new WeakMap();
 function tick(dt){
  if(!G.talent||G.pending||inLesson()||dt<=0)return;
  const old=checks.get(G.service);
  if(old?.day===G.day&&G.elapsed<old.next)return;
  checks.set(G.service,{day:G.day,next:G.elapsed+1});
  function decide(role,id){
   const a=record(role,id),x=actor(role,id);
   if(x)a.mode=strategyFor(x,pressure(x))
  }
  for(const zone of G.estate.zones)for(const id of zone.crew)decide('chef',id);
  for(const p of G.service.desk19?.team||[])decide('clerk',p.id);
  for(let i=0;i<G.service.servers;i++)decide('server',i)
 }
 function peek(role,id){
  const x=actor(role,id);if(!x)return null;
  const {name,face,words,active,energy,current:m,a}=x,busy=pressure(x);
  let mood=busy?'忙碌':'平静',line=words[+busy];
  if(!active){mood=x.place;line=x.place==='修行中'?'回店时，我想带一道新手艺回来。':x.place==='其他楼层'?'我在另一层，等您过来看看。':'我在待命。说一声就来接班。'}
  else if(m?.until>G.elapsed){
   mood=['振奋','放松','被信任'][m.choice];line=reply(x,m.choice,m.reply)
  }else if(energy<=6){
   mood='有点累';line=x.role==='chef'?'手腕有点酸了。我会放慢些，单子不会漏掉。':x.role==='clerk'?'数字看得有点花了，我慢一点核对。':'腿有点沉，我先稳稳地把手上这趟送完。'
  }else if(x.role==='chef'&&workMood(id)==='摸鱼'){
   mood='走神';line='只看一眼窗外……哎，老板您什么时候来的？'
  }else if(m?.highlight>G.elapsed&&!busy){
   mood='开心';line=x.role==='chef'?'那一盘，客人好像特别喜欢！':x.role==='clerk'?'刚才这笔账结得真顺。':'这一趟没让客人久等！'
  }else if(!busy&&a?.bond>=55&&words[2]){mood='亲近';line=words[2]}
  else if(!busy&&x.role==='chef'){
   const j=G.service.jobs?.[id];
   if(j?.ticket!=null&&j.progress<handRelease){mood='专注';line='「'+G.recipes[j.recipe].name+'」这就好，别让客人等急了。'}
   else mood=workMood(id)||mood
  }else if(!busy&&x.role==='server'){
   const trip=G.service.tickets.find(t=>t.step==='serving'&&t.server===id);
   if(trip){mood='送餐中';line=sectionName(trip.zone)+' 的「'+G.recipes[trip.recipe].name+'」，我去送！'}
  }
  return {name,face,mood,line}
 }
 function members(){
  const list=[];
  for(const [i,n] of G.career.staff.entries())if(n&&!foreignChef(i))list.push(actor('chef',i));
  for(const p of G.service.desk19?.team||[])list.push(actor('clerk',p.id));
  for(let i=0;i<G.service.servers;i++)list.push(actor('server',i));
  return list.filter(Boolean)
 }
 function status(){
  const a=members().filter(x=>x.active),tired=a.filter(x=>x.energy<=6).length;
  return tired?tired+' 人有些累':a.length+' 人在岗'
 }
 function mini(){
  return '<div class="row staff23link">'+portrait(Cash19.person().face,42)+info('店员心声 · '+status(),'师傅、收银员、服务员各有想法。')+btn('team23','去聊聊','mint')+'</div>'
 }
 function roster(){
  const list=members();
  let html='<section class="staff23"><div class="staff23head"><b>'+(floorNo+1)+' 楼 · '+status()+'</b><span>点店员听听近况</span></div>'+
   list.map(x=>{
    const p=peek(x.role,x.id);
    return '<button class="staff23row" data-go="team23:'+x.role+':'+x.id+'">'+portrait(x.face,48)+
     '<span class="staff23body"><b>'+x.name+' <small>'+roles[x.role]+' · '+x.place+'</small></b><span>'+x.trait+' · 默契 '+(x.a?.bond??30)+'</span><span class="staff23line">'+esc(p.line)+'</span></span><em>'+p.mood+'</em></button>'
   }).join('')+'<p class="sub">忙时会加快手脚，疲惫时会主动放慢。每位在岗店员每天可谈一次工作安排，日常对话不限次数。</p><div class="wrap">'+btn('talent','职人招聘')+btn('cash19:staff','前台排班')+btn('orders','配送')+'</div></section>';
  panel('team23','店员心声','badge,staff',html,true)
 }
 function reply(x,k,response){
  if(k===0&&response===2)return '我会尽力，等忙过去了让我喘口气吧。';
  if(k===1&&response===2)return '我其实还想再冲一阵。好吧，先慢一点。';
  if(k===2)return x.role==='chef'?'您放心，我会按手上的单子排好节奏。':x.role==='clerk'?'好，那我看着队伍调节，您去忙吧。':'交给我吧，送到桌上我再回来。';
  if(k===1)return x.role==='chef'?'谢谢，我先松松手，再把饭团握仔细。':x.role==='clerk'?'我会放慢一点，把零钱清点好。':'那我走稳一点，盘子也不会晃。';
  return x.role==='chef'?'收到，我把手上的单子再赶一赶。':x.role==='clerk'?'听见了！下一张小票我来赶。':'好嘞！我跑快些，转弯会小心的。'
 }
 function respond(x,k){
  if(!x.active||G.pending||![0,1,2].includes(k)||x.current?.choice>=0)return;
  const a=record(x.role,x.id),busy=pressure(x),best=preference(x,busy);
  const reaction=k===best?0:k!==2&&best!==2?2:1;
  const points=[6,3,-1][reaction];
  a.choice=k;a.reply=reaction;a.until=G.elapsed+30;a.bond=clamp(a.bond+points,0,100);a.chats++;
  a.mode=strategyFor({...x,current:a},busy);
  if(k===1){
   if(x.role==='chef'){
    const m=G.talent.memory[x.id];m.energy18=Math.min(20,(m.energy18??20)+2)
   }else if(x.role==='clerk'){const p=clerk(x.id);p.tired=Math.max(0,p.tired-10)}
   else a.effort=Math.max(0,a.effort-2)
  }
  remember(a,'老板说「'+choices[k]+'」，默契 '+(points>=0?'+':'')+points+'。');
  sound('up')
 }
 function story(x,topic){
  const a=x.a,m=x.current;
  if(topic===0){
   if(!x.active)return x.place==='修行中'?'先学会这道新菜，回去我就做给大家尝。':'今天不当班，您找我聊聊，我还挺高兴的。';
   if(x.role==='clerk'){
    const p=clerk(x.id),q=G.service.desk19.peak;
    return q?'今天排队最多有 '+q+' 人，'+(x.prefer===0?'我提前把零钱分好了。':'我会照顾好后面等着的客人。'):p.today?'今天已经结了 '+p.today+' 桌，没有人排过长队。':'今天的第一张小票，我还在等呢。'
   }
   if(m?.last>=0){
    const dish=G.recipes[m.last].name;
    if(x.role==='server')return '我刚送的是「'+dish+'」。今天一共跑了 '+m.today+' 趟，哪条路挤我心里有数。';
    return '最近出的是「'+dish+'」。'+(G.talent.memory[x.id].praise?'连同前面几盘，今天已经满足了 '+G.talent.memory[x.id].praise+' 个心愿！':x.words[0])
   }
   return x.role==='chef'?x.words[0]:'还没接到送餐单。我先记一遍桌号，等跨区上菜就不慌了。'
  }
  if(topic===1){
   const intro=tales[x.role][x.kind];
   if(a?.bond>=55)return intro+(x.words[2]||'现在不用您招手，我一看您往哪边走就知道哪儿需要帮忙。');
   if(m?.choice>=0)return intro+(m.reply===0?'有人听我说话，干活也安心。':'有时我更想按自己的办法来。');
   const past=a?.mem.find(v=>v[0]<G.day);
   if(past)return intro+'记得第 '+past[0]+' 天吗？'+past[1].replace(/，默契 .+$/,'。');
   return intro
  }
  return peek(x.role,x.id).line
 }
 function detail(role,id,k,topic){
  let x=actor(role,id);
  if(!x)return roster();
  if(k!==undefined){respond(x,k);x=actor(role,id)}
  const {name,face,trait,energy,place,active,a,current:m}=x,p=peek(role,id);
  const bond=a?.bond??30,mode=m?.mode??0;
  const key=x.role+':'+x.id,busy=pressure(x),best=preference(x,busy);
  const job=x.role==='chef'?G.service.jobs?.[x.id]:null;
  const now=x.role==='chef'?job&&job.progress<handRelease?'在做 '+esc(G.recipes[job.recipe].name):'今天已售出 '+G.talent.memory[x.id].n+' 盘':
   x.role==='clerk'?'已结 '+clerk(x.id).today+' 桌 · 排队 '+guests.filter(g=>g.state==='tillLine').length+' 人':'今天已送 '+(m?.today||0)+' 趟';
  const count=x.role==='chef'?G.talent.memory[x.id].total:x.role==='clerk'?clerk(x.id).served:a?.total||0;
  const modeText=[x.role==='server'?'匀速走动':'按平常的速度','忙起来会提速','放稳节奏','主动省力','临时提速','临时放慢'][mode];
  const speed=Math.round(100*efficiency(m));
  let h='<section class="staff23"><div class="staff23intro">'+portrait(face,62)+info(name+' · '+roles[x.role],trait+'<br>'+place+' · '+p.mood+' · 累计 '+count+' '+units[x.role])+'</div>'+
   '<p class="staff23talk">「'+esc(story(x,topic))+'」</p><div class="staff23topics">'+['今天怎样','聊聊自己','现在呢'].map((s,i)=>btn('team23:talk:'+key+':'+i,s,(topic??2)===i?'mint':'')).join('')+'</div><div class="staff23meters">'+[['默契',bond,100],['体力',energy,20]].map(([label,n,max])=>'<div><span>'+label+' <b>'+n+' / '+max+'</b></span><i><u style="width:'+100*n/max+'%"></u></i></div>').join('')+'</div>'+
   '<p class="staff23now">'+now+'<br>'+(active?modeText+' · 节奏 '+speed+'%'+(m?.until>G.elapsed?' · 还剩 '+Math.ceil(m.until-G.elapsed)+' 秒':''):'暂不接单')+'</p>';
  if(active&&!G.pending){
   if(m?.choice>=0)h+='<div class="staff23said">你说「'+choices[m.choice]+'」 · '+['正合心意','接受了','有点勉强'][m.reply]+'<div class="sub">今天谈过了，明天再聊工作安排。</div></div>';
   else h+='<div class="staff23want">现在更希望你'+['给些鼓励','同意放慢一点','让自己安排节奏'][best]+'</div><div class="staff23choices">'+choices.map((s,i)=>'<button data-go="team23:ask:'+key+':'+i+'"><b>'+s+'</b><small>'+['提速 11%','放慢 6%','自主调节 +4%'][i]+'</small></button>').join('')+'</div><p class="sub">持续 30 秒，打烊结束。顺应心意能增进默契，勉强会扣 1 点。默契达 55 / 80 时节奏额外提高 2% / 3%。</p>'
  }
  if(a?.mem?.length)h+='<div class="staff23memo"><b>工作手记</b>'+a.mem.map(([d,line])=>'<p>第 '+d+' 天　'+esc(line)+'</p>').join('')+'</div>';
  h+='<div class="wrap">'+btn('team23','所有店员')+(x.role==='chef'?btn('talentPlan:'+x.id,'带教与缓班','mint'):x.role==='clerk'?btn('cash19:staff','前台排班','mint'):btn('orders','查看配送','mint'))+'</div></section>';
  panel('team23',name+' 的近况','badge,staff',h,true)
 }
 function action(code){
  const [,op,k,j,l]=code.split(':');
  if(op==='ask')return detail(k,+j,+l);
  if(op==='talk')return detail(k,+j,undefined,+l);
  if(op)return detail(op,k===undefined?undefined:+k);
  roster()
 }
 return {valid,tick,peek,status,mini,action,chefRate,chefEffort,cashRate,cashEffort,pace,servedChef,delivered,cashierPaid}
})();
