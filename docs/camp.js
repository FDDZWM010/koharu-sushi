'use strict';
// 修行来信。只存主题和菜品的编号，课程说明、费用与游戏文案不写进存档。
;(()=>{
 const skills=['刀工','创意','卫生'], labels=['外出访学','在店实战','请师到店'];
 const counts={orders:['售出寿司','盘'],hits:['满足心愿','次'],likes:['收获好评','次'],tea:['亲手送茶','次'],custom:['送达单点','盘'],cross:['跨区送达','盘'],premium:['售出高级菜','盘'],newSales:['售出自创菜','盘']};
 // 每个主题都有不同的师傅、店内试题和回信。地点为原创剧情的背景。
 const stories=[
  {place:'三崎',name:'清晨的第一箱',fish:[0,1],base:0,skill:0,days:2,goal:'orders',target:45,
   note:'上次切到鱼尾，最后三片忽厚忽薄。三崎的老师傅答应留一箱鱼，让我从头练到尾。',
   trip:'跟着港口师傅分切整鱼',trial:'给每一批出餐核对分量',visit:'请师傅示范顺纹分切',reply:'我留了一片尾肉给您。尝尝，这回和第一片一样厚。'},
  {place:'小樽',name:'海苔的脆响',fish:[6,8],base:1,skill:2,days:1,goal:'custom',target:8,
   note:'有位客人说，军舰刚出手时最香。我想试试等见到点单牌再包海苔，把那一声脆响留给他。',
   trip:'在小樽海边的吧台跟单',trial:'练习接单后分批包制',visit:'请海苔铺掌柜教我分装',reply:'今天那位客人吃第一口时，我在吧台里面都听见了。'},
  {place:'京都',name:'一片花瓣的空位',fish:[2,7],base:0,skill:1,days:3,goal:'newSales',target:12,
   note:'我给每盘都摆了三朵小花，可画画的常客说，只放一片倒更像春天。想去学一学留白。',
   trip:'去花见小路学四季盛盘',trial:'给自创寿司试排新盘面',visit:'请花艺师带着小盘子来上课',reply:'空着的半边盘子，正好映出窗前那棵樱花。'},
  {place:'浅草',name:'玉子的第七层',fish:[2],base:0,skill:0,days:1,goal:'hits',target:7,
   note:'团子说想吃像被子一样软的玉子烧。我数过了，总是卷到第七层就压得太紧。',
   trip:'到浅草老铺跟一班早市',trial:'听常客的口味调整手劲',visit:'借来方锅，请老师傅纠正手法',reply:'这次切开能数清每一层，团子还给它起名叫小枕头。'},
  {place:'大阪',name:'竹帘里的小鱼',fish:[4],base:2,skill:1,days:2,goal:'newSales',target:10,
   note:'有个孩子把卷寿司看成了鱼眼睛。我想把小鱼卷进去，切开每片都像在游泳。',
   trip:'拜访大阪的花卷工作室',trial:'在自创菜上练习图案排列',visit:'请花卷老师带一套迷你竹帘',reply:'第一条小鱼有点歪，孩子却说它在转弯。'},
  {place:'函馆',name:'扇贝与冰盒',fish:[3,7],base:0,skill:2,days:2,goal:'premium',target:10,
   note:'新食材一来，盒盖上的字条全挤在一起。我想学港口厨房怎样分批交接，让每盒都有来处。',
   trip:'在函馆晨市练习批次交接',trial:'为高级菜逐批登记出餐',visit:'请鲜货师傅来教分区收纳',reply:'现在一看盒签，我就知道下一盘该用哪一批了。'},
  {place:'高知',name:'炙香的边界',fish:[5,9],base:0,skill:0,days:3,goal:'premium',target:14,
   note:'同一块食材，边缘已经焦香，中间却还差一点。我想研究厚薄和火候怎么配合。',
   trip:'去高知的炙烧屋练三班',trial:'记录高级菜的切面和熟度',visit:'请炙烧屋师傅指导切片',reply:'现在连边角都能和中间同时飘出香气。'},
  {place:'新潟',name:'一粒米的重量',fish:[],base:0,skill:0,days:2,goal:'orders',target:55,
   note:'客人吃到最后一盘时，总会问能不能少一点饭。我想练到闭上眼睛也握得出两种分量。',
   trip:'随新潟米铺师傅练习握制',trial:'忙时练习大小两种饭团',visit:'请米铺师傅校准手感',reply:'大小两种饭团都站得稳，夹起来又能轻轻散开。'},
  {place:'静冈',name:'茶汤和山葵',fish:[4,0],base:2,skill:1,days:1,goal:'tea',target:4,
   note:'同样一口寿司，喝过茶再吃就换了滋味。能不能让我给常客做几组茶和寿司的搭配？',
   trip:'到静冈茶园做一日品鉴',trial:'请店长给客人送茶，我来记搭配',visit:'请茶师带三种焙度的茶来',reply:'我把最清淡那款茶留给了甜虾，竟然尝到了第二层甜。'},
  {place:'横滨',name:'两座吧台的暗号',fish:[],base:1,skill:2,days:2,goal:'cross',target:3,
   note:'从这边送一盘到那边，中间要换好几双手。我想学一套大家一看就懂的颜色签。',
   trip:'到港边食堂跟班学交接',trial:'给跨区单逐盘核对座号',visit:'请前厅班长来排练传菜',reply:'蓝签往东，红签往西，隔着两座吧台也知道该递给谁。'},
  {place:'江之岛',name:'写在小票背面的愿望',fish:[1,3],base:1,skill:1,days:1,goal:'custom',target:12,
   note:'小票上写着少葱，背面却画了一颗星。我想知道，点同一道菜的人还各自期待什么。',
   trip:'到海边小店做一天点单员',trial:'给单点顾客留一行口味笔记',visit:'请菜单画师来设计点单卡',reply:'那颗星是客人给同行朋友的生日暗号。下次我一定记得。'},
  {place:'金泽',name:'换班前的一盏灯',fish:[8,9],base:2,skill:2,days:3,goal:'likes',target:15,
   note:'收台后我总要多点一盏灯，才能看清漆盘上的水迹。金泽的老师说，换班时就能把细节做好。',
   trip:'去金泽小料理屋跟完整轮班',trial:'每轮翻台做器皿检查，听取好评',visit:'请漆器师傅教我们养护食器',reply:'把漆盘转过半圈，灯影就能帮我找到最后一点水迹。'}
 ];
 const maxRank=i=>chefLevel(i)>=100;
 const lessonXP=42;
 const stampXP=unique=>unique*2;
 const area=i=>i<0?'机动组':String.fromCharCode(65+i)+' 区';
 const zoneOf=i=>(G.estate?.zones||[]).findIndex(z=>z.crew.includes(i));
 function campStart(){
  return {scale:100,letter:null,trips:[],log:[],marks:Array(stories.length).fill(0),bonus:chefs.map(()=>[0,0,0]),wait:chefs.map(()=>0),next:0,serial:0,unread:false}
 }
 // 旧手记只记录职称和进修点。按职称门槛换算展示，不重复发放奖励，也不改动在途课程。
 function campMigrate(g){
  const a=g?.camp;
  if(!a||a.scale===100)return;
  for(const t of a.log){
   t.rank=chefGradeLv(t.rank);
   t.prev=chefGradeLv(t.prev);
   t.xp*=lessonXP;
   t.legacy=true
  }
  a.scale=100
 }
 function validCamp(g){
  const a=g?.camp,n=g.version>=8?chefs.length:6;
  const nat=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
  const arr=(v,n,fn)=>Array.isArray(v)&&v.length===n&&v.every(x=>fn(x));
  const person=i=>nat(i,chefs.length-1)&&!!g.career?.staff?.[i];
  const record=v=>v&&nat(v.chef,n-1)&&nat(v.story,stories.length-1)&&nat(v.dish,g.recipes.length-1)&&Number.isInteger(v.zone)&&v.zone>=-1&&v.zone<26&&nat(v.day,g.day);
  if(!a||!nat(a.serial)||!nat(a.next)||typeof a.unread!=='boolean'||!arr(a.wait,n,nat)||!arr(a.marks,stories.length,nat)||
    !arr(a.bonus,n,v=>arr(v,3,x=>nat(x,12))))return false;
  const q=a.letter;
  if(q!==null&&(!person(q?.chef)||!record(q)||!nat(q.why,3)||!nat(q.amount,600)||!nat(q.total,150)||!nat(q.show)))return false;
  if(!Array.isArray(a.trips)||a.trips.length>chefs.length||!a.trips.every(v=>person(v?.chef)&&record(v)&&nat(v.mode,1)&&nat(v.end,g.day+4)&&v.end>g.day&&nat(v.base)&&nat(v.cost)))return false;
  const busy=a.trips.map(v=>v.chef);if(new Set(busy).size!==busy.length||busy.includes(q?.chef))return false;
  const top=a.scale===100?100:5;
  return (a.scale==null||a.scale===100)&&Array.isArray(a.log)&&a.log.length<=24&&a.log.every(v=>record(v)&&nat(v.mode,3)&&nat(v.rank,top)&&v.rank>0&&nat(v.prev,v.rank)&&v.prev>0&&nat(v.cost)&&nat(v.xp,a.scale===100?3*lessonXP:3)&&nat(v.plus,4)&&nat(v.rep,120)&&typeof v.ok==='boolean')
 }
 function campAway(id){return id===Lab18.chef()||!!G?.camp?.trips.some(t=>t.chef===id&&t.mode===0)}
 function campBusy(id){return id===Lab18.chef()||!!G?.camp?.trips.some(t=>t.chef===id)}
 function campBonus(id,k){return G?.camp?.bonus?.[id]?.[k]||0}
 function campBadge(){const a=G?.camp;return !!(a&&(a.unread||a.letter?.show<=G.day))}
 function campSummary(id){
  const a=G?.camp;if(!a)return '';
  const t=a.trips.find(t=>t.chef===id),q=a.letter;
  const note=t?(t.mode?'店内实战':'外出修行')+' · 第 '+t.end+' 天结业':q?.chef===id?(q.show>G.day?'第 '+q.show+' 天再议':'有修行来信'):'';
  return note?'<div class="sub"><button class="camp-link" data-go="'+(t?'camp:trips':'camp:mail')+'">'+note+' ›</button></div>':''
 }
 function newLetter(q){
  G.camp.letter=q;
  dispatch('up',chefs[q.chef].name+' 递来修行申请，可到职人名册查看')
 }
 // 不强制弹窗。优先解决缺人、跨区支援，轮换最近没有申请过的厨师和主题。
 function campCheck(){
  const a=G?.camp;if(!a||G.pending)return;
  const c=G.career,day=G.day;
  if(a.letter){
   if(!maxRank(a.letter.chef))return;
   a.letter=null
  }
  if(day<a.next)return;
  const menu=active(),count=menu.length;if(!count)return;
  const high=menu.filter(r=>dishRank(r)>=3),premium=high.length>count/2;
  let best=null;
  for(let i=0;i<chefs.length;i++){
   const rank=c.staff[i],zone=zoneOf(i);
   if(foreignChef(i)||!rank||maxRank(i)||campBusy(i)||a.wait[i]>day||c.trained[i]===day)continue;
   const z=G.estate.zones[zone],crew=z?.crew.filter(id=>!campAway(id))||[];
   const top=Math.max(rank,...crew.map(id=>c.staff[id]));
   const gap=menu.filter(r=>dishRank(r)>rank),remote=high.filter(r=>dishRank(r)>top);
   const pressure=z&&G.estate.zones.length>1&&remote.length;
   const rush=z&&z.route.length>Math.max(40,34*crew.length)&&G.stats.orders>=16;
   if(!premium&&gap.length<=count/2&&!pressure&&!rush)continue;
   const why=pressure?2:premium?0:gap.length>count/2?1:3;
   const amount=[high.length,gap.length,remote.length,z?.route.length||0][why];
   const score=gap.length*6+(pressure?10:0)+(rush?4:0)+(zone>=0?4:0)+(chefs.length-(i-a.serial%chefs.length+chefs.length)%chefs.length)/8;
   if(!best||best.score<score)best={chef:i,why,zone,amount,total:count,score,recipes:pressure?remote:gap.length?gap:premium?high:menu}
  }
  if(!best)return;
  const {chef,why,zone,amount,total,recipes}=best;
  const dish=G.recipes.indexOf(recipes[a.serial%recipes.length]),r=G.recipes[dish];
  const recent=[...a.trips,...a.log.slice(0,5)].map(v=>v.story);
  const picks=stories.map((s,j)=>{
   let weight=(s.fish.includes(r.fish)?7:0)+(s.base===r.base?2:0)+(s.base===chefs[chef].special?1:0)+(why===2&&s.goal==='cross'?10:0);
   if(recent.includes(j))weight-=18;
   if(!a.marks[j])weight+=4;
   if(s.goal==='cross'&&G.estate.zones.length<2||s.goal==='newSales'&&!menu.some(m=>G.recipes.indexOf(m)>=3)||s.goal==='premium'&&!high.length)weight-=50;
   return {j,weight:weight+((j+day*3+a.serial*5)%stories.length)/stories.length}
  }).sort((x,y)=>y.weight-x.weight);
  a.serial++;
  newLetter({chef,story:picks[0].j,dish,zone,why,amount,total,day,show:day})
 }
 // 课程与日常进修共用厨师经验曲线，预览不改变正式存档。
 function advance(i,points){
  return craftPreview(i,points*lessonXP)
 }
 function quote(v,mode){
  const s=stories[v.story],i=v.chef,days=mode===0?s.days+(G.elapsed>DAY*.65?1:0):mode===1?2:0;
  const rate=mode===0?[0,1.72,1.55,1.82][s.days]:mode===1?[.55,.68,.44,.73][v.story%4]:[1.3,1.1,1.45][s.skill];
  const cost=Math.round(studyCost(i)*rate/10)*10;
  const xp=mode===0?(s.days===3?3:2):mode===1?2:1;
  const axis=(s.skill+mode)%3,plus=[s.days+1,2,1][mode];
  return {cost,xp,axis,plus,end:G.day+days}
 }
 function denied(v,mode){
  const i=v.chef,c=G.career;
  if(c.trained[i]===G.day)return '今天已进修，明天再安排。';
  if(campBusy(i)||maxRank(i))return '这位厨师暂时无法修行。';
  if(mode===0&&c.entry?.chef===i)return '已报名比赛，请先更换参赛厨师。';
  if(mode===0&&!canStudy(i))return '离店后无人能做常规菜，请先调班或调整菜单。';
  const diff=quote(v,mode).cost-G.cash;
  return diff>0?'资金还差 '+money(diff):''
 }
 function progress(t){
  const k=stories[t.story].goal;
  let n=G.history.reduce((sum,d)=>sum+(d.day>=t.day&&d.day<t.end?(d[k]||0):0),0);
  if(!G.pending&&G.day>=t.day&&G.day<t.end)n+=G.stats[k]||0;
  return Math.max(0,n-t.base)
 }
 function log(entry){
  const a=G.camp;
  a.log.unshift(entry);
  if(a.log.length>24)a.log.length=24
 }
 function complete(t){
  const a=G.camp,i=t.chef,s=stories[t.story];
  const ok=t.mode!==1||progress(t)>=s.target;
  const {axis,xp,plus}=quote(t,t.mode);
  const gain=craftEarn(i,(ok?xp:1)*lessonXP);
  const boost=ok?Math.max(0,Math.min(12-a.bonus[i][axis],plus,99-chefSkills(i)[axis])):0;
  a.bonus[i][axis]+=boost;
  let rep=0;
  if(ok){
   const first=a.marks[t.story]++===0,unique=a.marks.filter(Boolean).length;
   if(first&&unique%4===0){rep=stampXP(unique);changeRep(rep)}
  }
  a.wait[i]=G.day+3;
  log({chef:i,dish:t.dish,story:t.story,zone:t.zone,mode:t.mode,cost:t.cost,day:G.day,prev:gain.prev,rank:gain.level,ok,xp:gain.xp,plus:boost,rep});
  if(t.mode!==2)a.unread=true
 }
 function campDay(){
  const a=G?.camp;if(!a)return;
  const done=a.trips.filter(t=>G.day>=t.end);a.trips=a.trips.filter(t=>G.day<t.end);
  for(const t of done)complete(t);
  if(a.letter?.show===G.day&&a.letter.day<G.day)newLetter(a.letter);
  campCheck()
 }
 function begin(mode){
  const a=G.camp,q=a.letter;
  if(!q||![0,1,2].includes(mode))return;
  const reason=denied(q,mode);if(reason){toast(reason);return}
  const i=q.chef,{cost,end}=quote(q,mode);
  if(!spend(cost))return;
  const t={chef:i,story:q.story,zone:zoneOf(i),dish:q.dish,day:G.day,mode,cost,end,base:G.stats[stories[q.story].goal]||0};
  a.next=G.day+2;a.letter=null;G.career.trained[i]=G.day;
  if(mode===2)complete(t);else a.trips.push(t);
  sound('up');campPage(mode===2?'log':'trips')
 }
 function caption(q){
  return ['菜单上 '+q.total+' 道菜里有 '+q.amount+' 道得由板长以上的师傅来做。','上架的 '+q.total+' 道菜里，有 '+q.amount+' 道我还不能独立做。',area(q.zone)+' 有 '+q.amount+' 道高级菜得请其他区帮忙。',area(q.zone)+' 的回转带足有 '+q.amount+' 格，忙时我得跟上节奏。'][q.why]
 }
 function dishLine(q){
  const r=G.recipes[q.dish],need=chefGradeLv(dishRank(r));
  return '<div class="camp-dish">'+food(r,40)+'<span>想练的菜　<b>'+esc(r.name)+'</b> · 需要厨师 Lv.'+need+'</span></div>'
 }
 function taskText(t,n=false){
  const s=stories[t.story],[name,unit]=counts[s.goal];
  return name+' '+(n?progress(t)+' / ':'')+s.target+' '+unit
 }
 function stampCount(){return G.camp.marks.filter(Boolean).length}
 function nextStamp(){
  const n=stampCount(),next=4+4*Math.floor(n/4);
  return n===stories.length?'已集齐全部印章':('集齐 '+next+' 枚不同印章，店铺经验 +'+stampXP(next))
 }
 function chefToken(id){return chefs[id].name+' · Lv.'+chefLevel(id)+' '+titles[G.career.staff[id]]}
 function offer(v,mode,detailed=false){
  const s=stories[v.story],i=v.chef,{xp,axis,plus,cost,end}=quote(v,mode);
  const block=denied(v,mode),after=advance(i,xp),rank=G.career.staff[i];
  const d=[s.trip,s.trial,s.visit][mode],date=['即刻离店 · 第 '+end+' 天返岗','留店 · 第 '+end+' 天结业','留店 · 即刻结业'][mode];
  const extra=Math.min(plus,12-campBonus(i,axis),Math.max(0,99-chefSkills(i)[axis]-(after.rank-rank)*7-(after.practice-G.career.practice[i])*2));
  let result='厨师经验 +'+after.xp+(after.level!==chefLevel(i)?' · 升至 Lv.'+after.level:'')+' · '+skills[axis]+(extra?'专精 +'+extra:'专精已满');
  let content='<div class="camp-option camp-opt'+mode+'"><div class="camp-offer"><div class="fill"><div><span class="camp-kind">'+labels[mode]+'</span><b>'+d+'</b></div>'+
    '<div class="sub">'+date+'</div>'+(mode===1?'<div class="sub">门店目标　'+taskText(v)+'</div>':'')+
    '<div class="camp-yield">'+(mode===1?'达标后':'')+result+'</div></div>';
  if(!detailed)content+='<div class="camp-select"><b>'+money(cost)+'</b>'+btn('campOffer:'+mode,'查看',mode===0?'mint':'')+'</div>';
  content+='</div>';
  if(block)content+='<div class="sub red">'+block+'</div>';
  return content+'</div>'
 }
 function mail(){
  const a=G.camp,q=a.letter;
  if(!q){
   const high=active().filter(r=>dishRank(r)>=3).length;
   return '<div class="camp-empty">'+icon('badge,mail',74)+'<b>今天的信箱是空的</b><div>高级料理　'+high+' / '+active().length+' 道</div><p class="sub">超过半数在售菜需要 Lv.'+chefGradeLv(3)+' 及以上的厨师，或超出某位厨师的能力，厨师就会主动写信。分区缺人或长回转带忙不过来，也可能收到申请。</p>'+
     (a.next>G.day?'<div class="sub">第 '+a.next+' 天起再收新信。</div>':'')+'<p>'+btn('menu','看看菜单','mint')+'</p></div>'
  }
  const s=stories[q.story],i=q.chef;
  let out='<div class="camp-letter"><div class="camp-from">'+portrait(chefFace(i),65)+'<div class="fill"><b>'+chefToken(i)+'</b><div class="sub">第 '+q.day+' 天 · '+area(q.zone)+' 来信</div></div><span class="camp-seal">'+s.place+'</span></div>'+chefProgress(i)+
    '<p>「店长，'+caption(q)+s.note+'」</p>'+dishLine(q)+'</div>';
  if(q.show>G.day)return out+'<div class="row"><b>第 '+q.show+' 天再议</b>'+btn('campRecall','现在处理','mint')+'</div>';
  out+='<div class="row"><b>'+s.name+'</b><small>资金 '+money(G.cash)+'</small></div>';
  for(let m=0;m<3;m++)out+=offer(q,m);
  out+='<div class="row">'+btn('campPass','婉拒这次')+btn('campLater','两天后再议')+'</div>';
  return out
 }
 function confirmation(mode){
  const q=G.camp.letter;if(!q||![0,1,2].includes(mode))return campPage();
  const {cost,end,xp}=quote(q,mode),chef=q.chef,zone=zoneOf(chef),next=advance(chef,xp),blocked=denied(q,mode);
  const explains=[
   '现在离店，原岗位保留。修行期间无法制作菜品或参赛。'+(zone<0?'':area(zone)+' 其他在岗厨师可继续接单。'),
   '从批准起到第 '+(end-1)+' 天打烊，全店合力完成目标。未达标仍获 '+advance(chef,1).xp+' 点厨师经验，无法获得额外专精和印章。',
   '老师到店一对一指导，占用今天的进修机会，照常营业。'
  ];
  let a='<div class="camp-letter"><div class="camp-from">'+portrait(chefFace(chef),53)+info(chefToken(chef),floorNameFor(chef)+' · '+stories[q.story].name)+'</div>'+dishLine(q)+'</div>'+offer(q,mode,true);
  const remaining=chefGradeLv(dishRank(G.recipes[q.dish]))-next.level;
  a+='<div class="notice"><b>'+[ '留出替班人手','全店一起练习','当场授课' ][mode]+'</b><p>'+explains[mode]+'</p><div class="sub">'+(mode===1?'达标':'结业')+'后'+(remaining>0?'还差 '+remaining+' 级才能独立制作这道菜。':'可以独立制作这道菜。')+'</div></div>';
  a+=row('现有资金',money(G.cash))+row('学费'+(partner(2)?' · 教练七五折':''),money(cost));
  if(G.cash>=cost)a+=row('付费后余额',money(G.cash-cost));
  a+='<div class="row">'+btn('camp','返回来信')+btn('campStart:'+mode,'批准修行','primary',!!blocked)+'</div>';
  panel('campOffer',labels[mode],'badge,staff',a,true)
 }
 function itineraries(){
  const list=G.camp.trips;
  if(!list.length)return '<div class="camp-empty">'+icon('badge,staff',60)+'<b>暂无进行中的修行</b><div class="sub">外出访学会暂时离岗，在店实战可继续接单。</div></div>';
  return list.map(t=>{
   const s=stories[t.story],v=progress(t),n=t.mode?Math.min(100,v*100/s.target):(G.day-t.day+G.elapsed/DAY)*100/(t.end-t.day);
   return '<div class="camp-option camp-opt'+t.mode+'"><div class="camp-from">'+portrait(chefFace(t.chef),48)+info(chefs[t.chef].name+' · '+s.name,labels[t.mode]+' · '+(t.mode?'在岗':'离店')+' · 第 '+t.end+' 天'+(t.mode?'结业':'返岗'))+'<span class="camp-seal">'+s.place+'</span></div>'+
   '<div class="camp-meter"><i style="width:'+Math.round(n)+'%"></i></div><div class="sub">'+(t.mode?taskText(t,true)+(v>=s.target?' · 已达标':''):'正在'+s.place+'修行 · 还需 '+(t.end-G.day)+' 天')+'</div></div>'
  }).join('')
 }
 function outcome(t){
  const s=stories[t.story],axis=(s.skill+t.mode)%3;
  const msg=t.mode===3?'婉拒了这次申请':t.ok?'「'+s.reply+'」':'没赶上实战目标，这次先记下练习心得。';
  return '<div class="camp-option camp-opt'+t.mode+'"><div class="camp-from">'+portrait(chefFace(t.chef),44)+info(chefs[t.chef].name+' · '+s.name,'第 '+t.day+' 天 · '+(labels[t.mode]||'未出发')+(t.cost?' · '+money(t.cost):''))+(t.ok?'<span class="camp-seal">'+s.place+'</span>':'')+'</div><p>'+msg+'</p>'+
    (t.mode<3?'<div class="camp-yield">'+(t.legacy?'旧制折算 · ':'')+'厨师经验 +'+t.xp+(t.prev!==t.rank?' · Lv.'+t.prev+' → Lv.'+t.rank:'')+(t.plus?' · '+skills[axis]+'专精 +'+t.plus:'')+(t.rep?(t.legacy?' · 集章声望 +':' · 店铺经验 +')+t.rep:'')+'</div>':'')+'</div>'
 }
 function journal(){
  return '<div class="camp-journal"><div class="row"><b>修行印谱　'+stampCount()+' / '+stories.length+'</b><small>'+nextStamp()+'</small></div><div class="camp-stamps">'+stories.map((s,i)=>'<span title="'+s.name+'" class="camp-seal '+(G.camp.marks[i]?'':'camp-blank')+'">'+s.place+'</span>').join('')+'</div><div class="sub">完成每个主题可盖一枚印章。集章奖励计入打烊结算，活动奖励每天合计最多 24 点，店铺经验每天最多 100 点。专精永久计入比赛属性，每项专精最多加 12 点，单项属性上限为 99。</div></div>'+G.camp.log.map(outcome).join('')
 }
 function campPage(tab=''){
  campCheck();
  const a=G.camp;
  if(!tab)tab=a.unread?'log':a.letter?'mail':a.trips.length?'trips':'mail';
  if(tab==='log')a.unread=false;
  const controls=[['mail','来信'+(a.letter?.show<=G.day?' 1':'')],['trips','日程'+(a.trips.length?' '+a.trips.length:'')],['log','手记'+(a.unread?' !':'')]];
  const head='<div class="camp-tabs">'+btn('crew','职人名册')+controls.map(([k,label])=>btn('camp:'+k,label,k===tab?'mint':'')).join('')+'</div>';
  panel('camp','修行手帐','badge,mail',head+(tab==='log'?journal():tab==='trips'?itineraries():mail()))
 }
 function campAction(code){
  const [op,arg]=code.split(':');
  if(!['camp','campLater','campRecall','campPass','campOffer','campStart'].includes(op))return false;
  if(G.pending||!G.camp)return true;
  const a=G.camp,q=a.letter;
  if(op==='camp')campPage(arg);
  else if(!q)campPage();
  else if(op==='campRecall'){q.show=G.day;campPage('mail')}
  else if(op==='campLater'){q.show=G.day+2;campPage('mail');toast('已约好第 '+q.show+' 天再谈')}
  else if(op==='campPass'){
   a.next=G.day+2;a.wait[q.chef]=G.day+5;a.letter=null;
   const rank=chefLevel(q.chef);
   log({chef:q.chef,dish:q.dish,story:q.story,zone:q.zone,day:G.day,mode:3,cost:0,prev:rank,rank,ok:false,xp:0,plus:0,rep:0});
   campPage('mail');toast(chefs[q.chef].name+' 会先专心上班，五天内不会再申请')
  }
  else if(op==='campOffer')confirmation(+arg);
  else if(op==='campStart'&&q.show<=G.day)begin(+arg);
  hud();save();return true
 }
 function campManagerFee(){
  const q=G.camp.letter;
  return !q||denied(q,1)?null:quote(q,1).cost
 }
 function campManagerStart(){if(campManagerFee()===null)return false;begin(1);return true}
 Object.assign(globalThis,{campManagerFee,campManagerStart,campStart,campMigrate,validCamp,campCheck,campDay,campAction,campPage,campAway,campBusy,campBadge,campBonus,campSummary})
})();
