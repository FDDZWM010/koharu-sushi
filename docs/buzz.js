'use strict';
// In-game only. Organic posts originate in actual meals. Paid placements
// increase demand without buying review scores or a place in editorial.
;(()=>{
 const plans=[
  {name:'街坊动态',spot:'网络推广',icon:'posts',days:.5,cost:2200,reach:35,lv:1},
  {name:'港报美食版',spot:'城市报纸',icon:'press',days:2,cost:7800,reach:24,lv:2},
  {name:'港城美食特辑',spot:'网络＋报纸',icon:'ad',days:3,cost:18600,reach:45,lv:15},
  {name:'街坊带朋友',spot:'街坊分享与剪报',icon:'posts',days:1,cost:1400,reach:22,lv:1,fans:1},
  {name:'常客推荐周',spot:'常客联名专栏',icon:'press',days:7,cost:16800,reach:28,lv:1,fans:5}
 ];
 const pledges=[
  ['每个人的时间都很宝贵。我们会盯紧出餐速度。','让客人吃饱，每盘等候不超过 10 秒',6],
  ['谢谢你认真写下这段话。我们会多留心客人的心愿。','满足客人的用餐心愿',4],
  ['下次来坐坐，让我们请你喝茶。','为用餐的客人送茶',2],
  ['谢谢你喜欢这里的味道。我们会继续试做新菜！','售出自创寿司',6]
 ];
 const voices=[
  '放学的路上又拐进来了。','今天得赶车，留给晚饭的时间不多。','刚到路口就闻到鱼香了。','今天把和菓子留到了饭后。','练完棒球，肚子早就在叫。','送完信刚好绕过来。',
  '坐上吧台就想起从前的商店街。','摘下耳机，听着盘子轻轻响。','想把这顿饭画在明信片上。','从后台出来，最想吃口热饭。','写完作业来给自己加个餐。','今天换了条路，路过这里。',
  '在速写本上多画了一间寿司铺。','海上待久了，就惦记这一口米饭。','今天又来找喜欢的那盘菜。','跑完步，来商店街歇歇脚。','给今天的旅行多记一笔。','挑了个能看清回转带的位置。',
  '我习惯把喜欢的留到最后。','海风吹起来的时候，想起北边的家。','又是认真觅食的一天。','今天也想研究一下寿司的搭配。','排练结束，和队友聊到这家店。','我这回认真数盘子了。'
 ];
 const stamp=n=>n>0?'+'+n:String(n);
 const delta=n=>'<span class="bz-change '+(n<0?'red':n>0?'green':'')+'">知名度 '+stamp(n)+'</span>';
 const stars=n=>'<span class="bz-stars" aria-label="'+n+' 星">'+'★'.repeat(n)+'<span>'+'★'.repeat(5-n)+'</span></span>';
 const clip=(s,n=180)=>String(s??'').slice(0,n);
 function buzzStart(){
  return {serial:0,posts:[],paper:[],ad:null,archive:[],pick:-1,challenge:null,pledged:0,
    dayPost:0,last:-100,seen:[],reviews:0,rating:0,replies:0,wins:0}
 }
 const between=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
 function buzzValid(g){
  const x=g?.buzz;if(!x)return false;
  const nat=n=>Number.isSafeInteger(n)&&n>=0,day=n=>between(n,1,g.day),dish=n=>between(n,0,g.recipes.length-1);
  const str=(s,n)=>typeof s==='string'&&s.length<=n,num=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
  const report=v=>v&&between(v.id,1,x.serial)&&day(v.day)&&str(v.name,48)&&str(v.body,480)&&str(v.title,120)&&between(v.face,0,v.expert?51:23)&&between(v.score,1,5)&&num(v.delta,-1000,1000)&&typeof v.read==='boolean'&&typeof v.vip==='boolean'&&typeof v.expert==='boolean'&&between(v.reply,0,4)&&between(v.goal,0,3)&&num(v.effect,-10,10)&&between(v.hour,660,1260);
  const ad=a=>a&&between(a.plan,0,plans.length-1)&&dish(a.dish)&&day(a.day)&&num(a.left,0,plans[a.plan].days*DAY)&&[a.seats,a.plates,a.last].every(nat)&&str(a.shop,32)&&str(a.line,48);
  const t=x.challenge;
  return [x.serial,x.rating,x.reviews,x.replies,x.wins].every(nat)&&between(x.pledged,0,g.day)&&between(x.dayPost,0,5)&&num(x.last,-100,DAY+.5)&&
   (x.pick===-1||dish(x.pick))&&Array.isArray(x.seen)&&x.seen.length<=5&&x.seen.every(i=>between(i,0,23))&&
   Array.isArray(x.posts)&&x.posts.length<=26&&x.posts.every(report)&&Array.isArray(x.paper)&&x.paper.length<=16&&x.paper.every(report)&&
   (t===null||t&&between(t.id,1,x.serial)&&between(t.goal,0,3)&&day(t.day)&&nat(t.progress)&&nat(t.base)&&x.posts.some(v=>v.id===t.id&&v.reply===2))&&
   (x.ad===null||ad(x.ad))&&Array.isArray(x.archive)&&x.archive.length<=6&&x.archive.every(ad)
 }
 function buzzCount(tab){
  const x=G?.buzz;if(!x)return 0;
  const count=a=>a.reduce((n,v)=>n+Number(!v.read),0);
  return tab==='net'?count(x.posts):tab==='paper'?count(x.paper):tab?0:count(x.posts)+count(x.paper)
 }
 function post(data,isPaper=false){
  const x=G.buzz,list=isPaper?x.paper:x.posts,cap=isPaper?16:26;
  list.unshift({id:++x.serial,day:G.day,hour:660+Math.floor(Math.min(DAY,G.elapsed)*600/DAY),read:false,
   reply:0,effect:0,expert:false,vip:false,title:'',goal:0,...data});
  if(list.length>cap)list.splice(list.at(-1).id===x.challenge?.id?-2:-1,1)
 }
 function buzzPublish(v){
  post({day:clamp(Math.floor(v.day||G.day),1,G.day),expert:true,title:clip(v.title,120),name:clip(v.name,48),body:clip(v.body,480),
   face:clamp(Math.floor(v.face||42),0,51),score:clamp(Math.round(v.score||1),1,5),delta:clamp(+v.delta||0,-1000,1000),vip:!!v.vip},v.channel==='paper')
 }
 function finishPledge(ok){
  const x=G.buzz,t=x.challenge,v=x.posts.find(p=>p.id===t.id);
  const effect=fameAdd(ok?6:-2,ok?'兑现公开承诺':'公开承诺未达成');
  if(v){v.reply=ok?3:4;v.effect=effect;v.read=false}
  if(ok)x.wins++;
  x.challenge=null;
  dispatch('up',(ok?'街坊见证了承诺兑现':'公开承诺到期')+' · 知名度 '+stamp(effect))
 }
 function buzzDay(){
  const x=G.buzz;
  if(x.challenge&&G.day>x.challenge.day+1)finishPledge(false);
  if(x.challenge)x.challenge.base=0;
  x.seen=[];x.dayPost=0;x.last=-100
 }
 function buzzLeave(g){
  const x=G.buzz,t=x.challenge;
  const waiting=Math.max(0,g.longest||0,g.wait||0),seconds=Math.ceil(waiting),r=g.count?G.recipes[g.lastDish]:null;
  const short=g.count&&g.count<g.full&&G.elapsed<DAY-5;
  if(t&&t.goal===0&&g.count>=g.full&&waiting<=10&&++t.progress>=pledges[0][2])finishPledge(true);
  // Limit each edition to five different neighbors, sampling bad experiences sooner.
  if(x.dayPost>=5||x.seen.includes(g.id)||!between(g.id,0,23))return;
  const costly=!!r&&(g.lastPrice??r.price)>r.fair*1.14,slow=waiting>12;
  const score=!g.count?1:short?2:clamp(3+Number(!!g.liked)+Number(!!g.tea||!!r&&r.taste>=93||waiting<=4.5)-Number(costly)-(waiting>18?2:Number(slow)),1,5);
  if(G.elapsed-x.last<(score<3?12:35))return;
  x.last=G.elapsed;x.dayPost++;x.seen.push(g.id);
  const dish=r?'「'+clip(r.name,36)+'」':'最后那盘';
  let text=voices[g.id],goal=1;
  if(!g.count||short){
   text+=g.count?'只吃了 '+g.count+' 盘就走了，后面没等到想吃的菜。':'坐了 '+seconds+' 秒，一盘都没吃到。希望吧台能留点我爱吃的'+fishNames[faves[g.id]]+'。';
   goal=0
  }else if(slow){text+='最久等了 '+seconds+' 秒，'+dish+'总算到了。';goal=0}
  else if(costly){text+=dish+'要 '+money(g.lastPrice??r.price)+'，下次得先看看荷包。'}
  else if(g.tea){text+='店长亲自送来一杯茶，配着'+dish+'刚好。';goal=2}
  else if(g.loungePatience){text+='候位区有意思，进来吃了 '+g.count+' 盘，最后一盘是'+dish+'。';goal=2}
  else if(r&&r.taste>=93){text+=dish+'的搭配很合我心意，愿意为它再来一次。';goal=g.lastDish>=3&&r.extra<5?3:1}
  else if(g.liked){text+='如愿吃到了爱吃的菜，收尾还吃了'+dish+'。';goal=g.lastDish>=3&&r?.extra<5?3:1}
  else text+='吃了 '+g.count+' 盘。下回想试试'+fishNames[faves[g.id]]+'的别种做法。';
  x.rating+=score;x.reviews++;
  const name=neighbours[g.id],amount=fameAdd([0,-4,-2,0,1,3][score],'街坊评价 · '+name);
  post({face:g.id,name,body:text,score,goal,delta:amount});
  if(x.reviews===1)dispatch('up',name+' 写了第一条用餐评价，去看看吧')
 }
 const available=r=>!!r?.active&&kitchens(r).length>0;
 function liveAd(){
  const a=G.buzz.ad;
  return a&&a.left>0&&available(G.recipes[a.dish])?a:null
 }
 function buzzTraffic(){
  const a=liveAd();
  return a?1+plans[a.plan].reach/100:1
 }
 function buzzLure(id){
  const a=liveAd();
  return a&&G.recipes[a.dish].fish===favouriteFish(id)?(plans[a.plan].fans?3:1.5):0
 }
 function buzzSeat(){
  const a=liveAd();if(a)a.seats++
 }
 const statNow=k=>[0,G.stats.hits,G.stats.tea,G.stats.newSales][k];
 function buzzTick(dt){
  const x=G.buzz,a=x.ad,t=x.challenge;
  if(t&&t.goal){
   const n=statNow(t.goal);
   t.progress+=Math.max(0,n-t.base);t.base=n;
   if(t.progress>=pledges[t.goal][2])finishPledge(true)
  }
  if(!a)return;
  const sales=G.recipes[a.dish].sales,diff=Math.max(0,sales-a.last);a.last=sales;
  if(!liveAd())return;
  a.plates+=diff;
  a.left=Math.max(0,a.left-dt);
  if(a.left<=.000001){
   a.left=0;x.archive.unshift(a);x.archive=x.archive.slice(0,6);x.ad=null;
   dispatch('up',plans[a.plan].name+' 收官 · 期间接待 '+a.seats+' 人，主推菜售出 '+a.plates+' 盘')
  }
 }
 const fansNeeded=p=>Math.max(0,(p.fans||0)-G.book.filter(v=>v.hearts>=3).length);
 function launch(i){
  const x=G.buzz,p=plans[i],k=x.pick,r=G.recipes[k];
  if(G.pending||!p||fansNeeded(p)||level()<p.lv||x.ad||!available(r)||!spend(p.cost))return;
  x.ad={plan:i,dish:k,day:G.day,left:p.days*DAY,seats:0,plates:0,last:r.sales,shop:clip(G.shopName,32),line:clip(r.name,48)};
  toast(p.name+' 已刊出 · 客流 +'+p.reach+'%')
 }
 function reply(id,kind){
  const x=G.buzz,v=x.posts.find(p=>p.id===id);
  if(!v||v.expert||v.reply||G.pending||G.day>v.day+1)return;
  if(kind===1){
   v.reply=1;v.effect=fameAdd(1,'回应街坊 · '+v.name);
   toast('店长已回复 · 知名度 '+stamp(v.effect))
  }else if(kind===2&&!x.challenge&&x.pledged!==G.day){
   x.pledged=G.day;x.challenge={id:v.id,day:G.day,goal:v.goal,progress:0,base:statNow(v.goal)};v.reply=2;
   toast('承诺已公开 · 明天打烊前完成目标')
  }else return;
  x.replies++
 }
 function renderAd(a,channel){
  const r=G.recipes[a.dish],p=plans[a.plan];
  return '<div class="bz-adframe '+(channel==='paper'?'bz-print':'')+'">'+food(r,64)+'<div class="fill"><small>广告　'+esc(a.shop)+'　·　'+p.name+'</small><div class="bz-slogan">'+esc(a.line)+'</div><span>'+['今天，给自己留一盘喜欢的。','顺着海风，来商店街坐坐。','一握一卷，尝尝港城的味道。'][a.plan]+'</span></div>'+btn('buzz:ad','看成效')+'</div>'
 }
 function pledgeMeter(){
  const t=G.buzz.challenge;
  if(!t)return '';
  const [,name,n]=pledges[t.goal];
  return '<div class="bz-challenge"><div class="row"><b>店长公开承诺</b><small>第 '+(t.day+1)+' 天打烊前</small></div><div class="row"><span>'+name+'</span><b>'+t.progress+' / '+n+'</b></div><div class="bz-meter"><i style="width:'+Math.min(100,100*t.progress/n)+'%"></i></div><small>兑现提升口碑，逾期会扣分</small></div>'
 }
 function clipping(v){
  if(!v.expert)return '';
  const i=G.press.log.findIndex(r=>r.day===v.day&&r.k===v.face-42);
  if(i<0)return '';
  const r=G.press.log[i];
  return '<div class="pr-link22"><span>'+(r.secret?'暗访揭晓':r.first?'获赠签名':'来访记录')+' · '+r.total+' 分</span>'+btn('press:log:'+i,'评分明细','bz-link')+'</div>'
 }
 function renderPost(v,open){
  const x=G.buzz;
  const clock=Math.floor(v.hour/60)+':'+String(v.hour%60).padStart(2,'0');
  const user=v.expert?(v.vip?'特邀来宾':'美食评论家'):G.book[v.face].hearts>=3?'三心常客':'街坊';
  const greet=v.score>=4?'谢谢你记住了这一餐，下回见！':v.score===3?'谢谢你留下建议，我会和厨师一起看看。':'抱歉让你失望了，我会再检查菜单和出餐安排。';
  let a='<article class="bz-post'+(v.expert?' bz-feature':'')+'"><div class="bz-avatar">'+portrait(v.face,40)+'</div><div class="fill"><div class="bz-author"><b>'+esc(v.name)+'</b><span class="bz-role">'+user+'</span>'+stars(v.score)+'</div><small>第 '+v.day+' 天　'+clock+'</small>';
  if(v.title)a+='<div class="bz-story">'+esc(v.title)+'</div>';
  a+='<p>'+esc(v.body)+'</p><div class="row">'+delta(v.delta);
  if(!v.expert&&!v.reply&&G.day<=v.day+1)a+=btn('buzz:open:'+(open===v.id?0:v.id),open===v.id?'收起':'回复','bz-link');
  if(!v.expert&&!v.reply&&G.day>v.day+1)a+='<small>留言已归档</small>';
  a+='</div>';
  if(v.reply){
   a+='<div class="bz-quote"><b>店长回复</b>　'+(v.reply===1?greet:pledges[v.goal][0])+'<div class="bz-meta">'+['','已回应','履约中','已兑现','未达成'][v.reply]+(v.reply===2?'':(' · '+delta(v.effect)))+'</div></div>'
  }else if(open===v.id){
   const [words,goal,target]=pledges[v.goal];
   a+='<div class="bz-reply"><p>'+greet+'</p>'+btn('buzz:reply:'+v.id+':1','直接回复 · 改善口碑','mint')+'<p>'+words+'</p><b>承诺目标　'+goal+' '+target+' 次</b><div class="bz-meta">明天打烊前，兑现可以提升口碑，逾期扣分。每日可承诺一次。</div>'+btn('buzz:reply:'+v.id+':2',x.challenge?'先完成当前承诺':x.pledged===G.day?'今天已承诺':'公开承诺','primary',!!x.challenge||x.pledged===G.day)+'</div>'
  }
  return a+clipping(v)+'</div></article>'
 }
 function renderNet(open){
  const x=G.buzz,a=x.ad;
  let h='<section class="bz-feed"><div class="bz-nethead">'+icon('posts',39)+'<div class="fill"><b>港町食记</b><div>街坊评价 '+x.reviews+' 条　均分 '+(x.reviews?(x.rating/x.reviews).toFixed(1):'—')+' / 5</div></div><span>知名度 <b>'+fame()+'</b></span></div>'+pledgeMeter();
  if(a&&a.plan!==1&&liveAd())h+=renderAd(a,'net');
  if(x.posts.length)h+=x.posts.map(v=>renderPost(v,open)).join('');
  else h+='<div class="bz-empty">'+icon('posts',60)+'<b>店里的第一篇食记，等街坊来写。</b><p>用餐后，街坊会聊起价格、味道、等餐时间和招待。当天或隔天都能回信。</p></div>';
  return h+'<div class="bz-foot">每天最多收录 5 位街坊的评价。已回复 '+x.replies+' 条，兑现 '+x.wins+' 次承诺。</div></section>'
 }
 function pressArticle(v,headline=false){
  let h='<article class="bz-article'+(headline?' bz-lead':'')+'"><div class="bz-byline">'+portrait(v.face,headline?47:32)+'<div class="fill"><b>'+(v.vip?'人物专访':'食评专栏')+'　'+esc(v.name)+'</b><div>第 '+v.day+' 天　'+stars(v.score)+'</div></div>'+delta(v.delta)+'</div>';
  return h+'<h3>'+esc(v.title)+'</h3><p>'+esc(v.body)+'</p>'+clipping(v)+'</article>'
 }
 function localColumn(){
  const s=G.history[0],n=esc(G.shopName),r=G.career.results[0];
  if(!s)return '<article class="bz-article"><h3>新铺开张，回转带转出第一盘</h3><p>港口的商店街多了一块招牌。走进「'+n+'」，食客既能等寿司转到面前，也能找店员单点菜单上标明的料理。</p><small>商店街通讯员　小野</small></article>';
  const k=Object.keys(s.top).sort((a,b)=>s.top[b]-s.top[a])[0];
  const best=k===undefined?'':'其中「'+esc(G.recipes[k].name)+'」售出 '+s.top[k]+' 盘，居当日榜首。';
  const text=r?.day===s.day?'在'+leagues[r.tier].title+'中，店方拿到第 '+r.rank+' 名。':s.missed?'也有 '+s.missed+' 位客人没有用餐就离开，等候体验仍需改善。':s.leisure>0?'休闲设施也带来 '+money(s.leisure)+' 收入。':'有 '+s.hits+' 位客人吃到了心仪的料理。';
  return '<article class="bz-article"><h3>昨日食报　'+n+'接待 '+s.guests+' 人</h3><p>昨日共售出 '+s.orders+' 盘寿司，单点送达 '+s.custom+' 盘。'+best+text+'</p><small>商店街通讯员　小野</small></article>'
 }
 function renderPaper(){
  const x=G.buzz,a=x.ad,d=G.day,s=G.stats,lead=x.paper[0];
  const featured=lead&&d-lead.day<=1,dt=['春','夏','秋','冬'][Math.floor((d-1)/7)%4];
  const top=Object.keys(s.top).sort((i,j)=>s.top[j]-s.top[i]).slice(0,3);
  let h='<section class="bz-paper"><div class="bz-issue"><span>横滨市　商店街版</span><span>第 '+Math.ceil(d/28)+' 年　'+dt+'季第 '+((d-1)%7+1)+' 日</span></div><div class="bz-mast"><span>日<br>刊</span><b>横滨港报</b><span>食<br>味</span></div><div class="bz-issue"><span>横滨港报社　生活编辑部</span><span>第 '+d+' 期</span></div><div class="bz-cols"><div class="bz-main">';
  h+=featured?pressArticle(lead,true):localColumn();
  h+='</div><aside class="bz-sidebar"><b>今日风物</b>'+food({fish:trend(),base:0,extra:0},59)+'<span>'+fishNames[trend()]+'正当红</span><small>每盘加收 ¥50</small><b>店内畅销榜</b>'+(top.length?top.map((k,i)=>'<div class="bz-rank">'+(i+1)+'　'+esc(G.recipes[k].name)+'<span>'+s.top[k]+' 盘</span></div>').join(''):'<small>等待第一盘</small>')+'</aside></div>';
  h+=a&&a.plan!==0&&liveAd()?renderAd(a,'paper'):'<div class="bz-emptyad"><span><b>港报广告栏</b>　让更多市民认识你的招牌菜。</span>'+btn('buzz:ad','刊登广告','bz-link')+'</div>';
  if(featured)h+=localColumn();
  if(x.paper.length>Number(!!featured))h+='<div class="bz-archive">往期剪报</div>'+x.paper.slice(featured?1:0).map(v=>pressArticle(v)).join('');
  if(!x.paper.length)h+='<div class="bz-foot">评论家的专栏与来宾访谈将在见报后收入剪报。</div>';
  return h+'</section>'
 }
 function adSummary(a,active){
  const p=plans[a.plan],ok=active&&!!liveAd();
  const left=Math.ceil(a.left*600/DAY);
  const remaining=Math.floor(left/600)+' 天 '+Math.floor(left%600/60)+' 小时 '+left%60+' 分';
  let h='<div class="bz-recap"><div class="bz-author">'+icon(p.icon,34)+'<div class="fill"><b>'+p.name+' · '+esc(a.line)+'</b><div class="sub">第 '+a.day+' 天起　费用 '+money(p.cost)+'</div></div><span class="bz-role">'+(ok?'客流 +'+p.reach+'%':active?'已暂停':'已结束')+'</span></div>';
  if(active)h+='<div class="bz-meter"><i style="width:'+100*a.left/(p.days*DAY)+'%"></i></div><small>剩余营业时间　'+remaining+'</small>';
  h+='<p>投放期间接待 <b>'+a.seats+' 人</b>，主推菜售出 <b>'+a.plates+' 盘</b></p>';
  if(active&&!ok)h+='<p class="red">主推菜暂时无法供应。上架并派遣合格厨师后，广告会自动续投。</p><div class="wrap">'+btn('menu','菜单')+btn('station','分区派遣')+'</div>';
  if(ok)h+='<div class="wrap">'+(a.plan!==1?btn('buzz:net','看网络推广','mint'):'')+(a.plan!==0?btn('buzz:paper','看报纸版面','mint'):'')+'</div>';
  return h+'</div>'
 }
 function renderAds(){
  const x=G.buzz,a=x.ad,choices=G.recipes.map((r,i)=>({r,i})).filter(({r})=>available(r));
  let h='<section class="bz-ads"><div class="row"><b>宣传事务所</b><small>可用资金 '+money(G.cash)+'</small></div>';
  if(a)h+=adSummary(a,true);
  else{
   if(!choices.some(c=>c.i===x.pick))x.pick=choices[0]?.i??-1;
   h+='<div class="bz-guide">选一道在售的主推料理，再选刊位。拥有 1 位和 5 位三心常客会解锁新刊位。投放期间，喜爱主推食材的路人更容易进店。</div><div class="bz-picker">'+choices.map(({r,i})=>btn('buzz:pick:'+i,food(r,32)+esc(r.name),i===x.pick?'mint':'')).join('')+'</div>';
   if(x.pick===-1)h+='<div class="red">请先安排能制作在售料理的厨师。</div>'+btn('station','分区派遣');
   h+=plans.map((p,i)=>'<div class="bz-adplan">'+icon(p.icon,42)+'<div class="fill"><b>'+p.name+'</b><div class="sub">'+p.spot+' · '+(p.days===.5?'半天':p.days+' 天')+' · 客流 +'+p.reach+'%</div></div>'+btn('buzz:buy:'+i,fansNeeded(p)?'还差 '+fansNeeded(p)+' 位常客':level()<p.lv?'Lv.'+p.lv+' 解锁':'投放 '+money(p.cost),'primary',x.pick<0||!!fansNeeded(p)||level()<p.lv||G.cash<p.cost)+'</div>').join('');
  }
  h+='<small>一次投放一个计划，按营业时间计算。推广不改变星级，期间数据包含自然客流。</small>';
  if(x.archive.length)h+='<b>最近投放</b>'+x.archive.map(v=>adSummary(v,false)).join('');
  return h+'</section>'
 }
 function buzzPage(tab='net',keep=false,open=0){
  const x=G.buzz;
  if(!['net','paper','ad'].includes(tab))tab='net';
  if(tab!=='ad')(tab==='net'?x.posts:x.paper).forEach(v=>v.read=true);
  panel('buzz',{net:'街坊动态',paper:'城市报纸',ad:'广告宣传'}[tab],{net:'posts',paper:'press',ad:'ad'}[tab],
    pressTabs(tab)+(tab==='net'?renderNet(open):tab==='paper'?renderPaper():renderAds()),false,keep)
 }
 function buzzAction(code){
  const [op,name='net',i,j]=code.split(':');
  if(op!=='buzz')return false;
  if(name==='open')buzzPage('net',true,+i);
  else if(name==='reply'){reply(+i,+j);buzzPage('net',true)}
  else if(name==='pick'){if(!G.buzz.ad&&available(G.recipes[+i]))G.buzz.pick=+i;buzzPage('ad',true)}
  else if(name==='buy'){launch(+i);buzzPage('ad')}
  else buzzPage(name);
  return true
 }
 Object.assign(globalThis,{buzzStart,buzzValid,buzzDay,buzzTick,buzzLeave,buzzAction,buzzPage,buzzTraffic,buzzPublish,buzzCount,buzzSeat,buzzLure})
})();
