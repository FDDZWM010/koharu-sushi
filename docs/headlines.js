'use strict';
function pressTabs(tab){
 return '<div class="pr-tabs">'+[['visit','press','来访','mic'],['net','buzz:net','网络','posts'],['paper','buzz:paper','市报','press'],['ad','buzz:ad','广告','ad'],['vip','press:vip','名人','vip']].map(([k,op,name,ic])=>{
  const badge=k==='visit'?G.press.unread:(k==='net'||k==='paper')&&buzzCount(k);
  return btn(op,icon(ic,24)+name+(badge&&tab!==k?'<span class="pr-dot"></span>':''),tab===k?'mint':'')
 }).join('')+'</div>'
}
function pressHud(){
 const p=G.press;if(!p)return;
 $('fameScore').textContent=fame();
 $('recruit').classList.toggle('news',talentBadge());
 $('media').classList.toggle('news',p.unread||buzzCount()>0);
 const bar=$('visitNow'),e=p.event;
 let t='',op='press',ic='mic';
 if(e&&e.day===G.day&&!e.secret&&e.step!=='done'){
  let v=cityGuests[e.k];ic=e.k>=4?'vip':'mic';
  t=e.step==='inside'?v.name+' · 去招待':e.step==='door'?v.role+' 在候位':visitClock(e.due)+' '+v.role+'预约';
  if(e.step==='inside')op='press:host'
 }else if(p.unread&&p.log.length){
  t='食评 '+p.log[0].score+' 星 · 名气 '+signNum(p.log[0].delta);ic='press';op='press:log:0'
 }
 bar.hidden=!t||G.pending;
 if(t&&bar.dataset.label!==t){bar.dataset.label=t;bar.innerHTML=icon(ic,26)+'<b>'+esc(t)+'</b>';paintIcons(bar)}
 bar.dataset.go=op
}
function pressSprites(s){
 for(let o of s.people){
  let x=px(o.x),y=py(o.z)-51+Math.round(Math.sin(time*3));
  if(o.candidate||o.notable&&o.state!=='out'){
   const symbol=o.candidate?'talent':o.id>=46?'vip':'mic';
   if(!o.candidate)x-=14;
   rim(x-11,y-11,22,22,ink,3);rim(x-10,y-10,20,20,o.candidate?'#ffeda3':'#fffde5',3);
   ctx.save();ctx.translate(x,y);ctx.scale(.78,.78);iconArt(ctx,0,0,symbol);ctx.restore();
   hit.push({x:x+offsetX,y:y+offsetY,r:11,uid:o.uid})
  }else if(o.uid<0){
   const m=workMood(-1-o.uid);if(!m||s.people.some(h=>h.uid<0&&h!==o&&Math.abs(h.x-o.x)<.9&&h.z<o.z&&o.z-h.z<=2))continue;
   rim(x-14,y-8,28,16,ink);rim(x-13,y-7,26,14,m==='摸鱼'?'#ffb198':'#ffea9b');
   ctx.save();ctx.fillStyle=ink;ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText(m,x,y+4);ctx.restore()
  }
 }
}
function prSynopsis(){
 const p=G.press,n=prominence(),a=fameSteps[n],end=fameSteps[n+1]||1000;
 const labels=fameLabels;
 return '<div class="pr-fame"><div class="row"><div>'+icon('vip',30)+' <b>'+labels[n]+'</b></div>'+btn('press:fame','名气明细')+'</div><div class="row"><span>知名度　<strong>'+fame()+'</strong>　今日 '+signNum(fame()-p.opening)+'</span><span>'+(n===5?'世界名店':end+' · '+labels[n+1])+'</span></div><div class="pr-meter"><i style="width:'+Math.min(100,100*(fame()-a)/(end-a))+'%"></i></div></div>'
}
function prPrep22(e){
 const v=cityGuests[e.k],id=e.k+24,w=fishNames[v.fish];
 const opts=G.recipes.filter(r=>matches(r,id));
 const affordable=r=>r.price<=r.fair*(1.3+budget18(id));
 const ready=opts.filter(r=>kitchens(r).length&&affordable(r));
 const custom=r=>G.recipes.indexOf(r)>=3&&r.extra<5;
 const r=ready.find(isCustom)||ready.find(r=>v.focus==='创意'&&custom(r))||ready[0]||opts.find(r=>kitchens(r).length)||opts[0];
 const plates=r?food(r,44):food({fish:v.fish,base:0,extra:0},44);
 const line=(title,note,button)=>'<div class="pr-prep22">'+plates+info(title,note)+button+'</div>';
 if(!r)return line('缺少'+w+'料理',fishOpen(v.fish)?'试做一份客人喜欢的料理。':'店铺 Lv.'+lvReq[v.fish]+' 解锁食材',btn('press:cook','去研发','mint',!fishOpen(v.fish)));
 const name=esc(r.name);
 if(!kitchens(r).length)return line(name+' · 无人能做','一楼需要厨师 Lv.'+dishNeed(r)+' 以上',btn('station','派厨师','primary'));
 if(!affordable(r))return line(name+' · 超出预算','现价 '+money(r.price)+' · 建议 '+money(r.fair),btn('edit:'+G.recipes.indexOf(r),'改价格','mint'));
 if(!isCustom(r)){
  if(!r.active&&active().length>=maxDishes())return line(name+' · 尚未上架','菜单已满，请先腾出一个位置。',btn('menu','调菜单','mint'));
  return line(name+' · '+money(r.price),r.active?'只在回转带供应':'菜单内有现成配方',btn('press:prepare:'+G.recipes.indexOf(r),r.active?'改为两用':'上架两用','primary'))
 }
 const zones=kitchens(r).map(sectionName).join('、');
 const note=zones+'可做 · '+money(r.price)+(e.zone>=0&&!canMake(r,e.zone)?' · 跨区送餐':'');
 return line('可单点 · '+name,note,v.focus==='创意'&&!custom(r)?btn('press:cook','做自创菜','mint'):btn('menu','调菜单'))
}
function prAppointment(){
 const p=G.press,e=p.event,slots=firstSlots22();
 if(slots.length){
  const v=critics[0];
  return '<article class="pr-letter"><div class="row">'+portrait(42,54)+info('探店博主 · '+v.name,'《'+v.by+'》想来尝三文鱼')+'<span class="pr-stamp">来信</span></div>'+
   '<p>「今天方便吗？我想写一篇学生也吃得起的寿司店推荐。」</p>'+
   '<div class="pr-seats">'+slots.map(due=>btn('press:first:'+due,'约今天 '+visitClock(due),'mint')).join('')+'</div>'+
   '<div class="sub">不提前邀请，她会在第 '+p.nextCrit+' 天来。用餐后发布真实评分，会影响名气和客流。</div></article>'
 }
 if(!e||e.secret||e.step==='done'||e.day!==G.day){
  const text=p.sequence===0?'第 '+p.nextCrit+' 天有探店博主想吃三文鱼，可以先准备菜单。':'食评人也会悄悄进店。平日里别忘了给客人送茶。';
  return '<div class="pr-letter"><div class="row">'+icon('mic',42)+info('今天没有待接的预约',text)+btn('menu','看菜单')+'</div></div>'
 }
 if(floorNo!==0)return '<div class="notice">预约客人在 1 楼接待。 '+btn('press:lobby','去一楼准备','mint')+'</div>';
 const v=cityGuests[e.k],vip=e.k>=4,open=e.step==='inside';
 const key={'价格':'按建议价或更低定价','创意':'端上研发的自创寿司','手艺':'派擅长这道菜的师傅','服务':'端上热茶，减少等候','速度':'缩短候位和送餐时间'}[v.focus];
 let a='<article class="pr-letter"><div class="row">'+portrait(42+e.k,54)+info(v.role+' · '+v.name,'第 '+e.day+' 天　'+visitClock(e.due)+'　·　'+(open?'正在店内':e.step==='door'?'门口候位':'已预约'))+'<span class="pr-stamp">'+(vip?'贵宾':'专访')+'</span></div>'+
  '<p>「'+v.note+'」</p><div class="sub">在意'+v.focus+' · '+key+' · '+(v.channel==='paper'?'市报见刊':'网络发布')+'</div>';
 if(open){
  const g=guests.find(g=>g.uid===e.uid);
  return a+'<div class="pr-prep22">'+info(g?.liked?'心愿达成':'想吃'+fishNames[v.fish],(g?.count||0)+' / 2 盘 · '+(g?.tea?'已送茶':'尚未送茶'))+btn('press:host','招待客人','primary')+'</div></article>'
 }
 a+=prPrep22(e)+'<div class="pr-seats">'+btn('press:zone:-1','任意席',!allZones()[e.zone]?'mint':'')+allZones().map((z,i)=>btn('press:zone:'+i,sectionName(i),e.zone===i?'mint':'')).join('')+'</div>';
 if(e.step==='booked')a+='<div class="row">'+info(e.reserve22?'已安排预留一席':'预约留座','从 '+visitClock(e.due-DAY/10)+' 开始留出首个空位，会少接待普通客人。')+btn('press:reserve',e.reserve22?'取消留座':'提前留座',e.reserve22?'':'mint')+'</div>';
 else a+='<div class="sub">优先安排所选分区，满座 6 秒后可改坐其他区。</div>';
 return a+'</article>'
}
function prReach22(){
 const d=pressReach22();
 if(!d)return '';
 return '<div class="pr-influence22">'+icon('press',24)+'<b>报道影响 · 客流系数 '+signNum(d/100)+'</b><span>至第 '+(G.press.log[0].day+1)+' 天打烊</span></div>'
}
function pressPage(){
 const p=G.press;p.unread=false;
 let a=pressTabs('visit')+prSynopsis()+prReach22()+prAppointment();
 const next=p.invite>=0?p.invite:celebrities.findIndex((v,i)=>!p.signed[i]);
 if(next>=0){
  const v=celebrities[next],ok=visitorUnlocked(next);
  a+='<div class="row">'+portrait(next+46,40)+info(v.role+' · '+v.name,p.invite>=0?'已发出优先邀请':ok?'名人册中可优先邀请':'Lv.'+v.lv+' · 名气 '+v.need+(v.marks?' · 签名 '+v.marks:''))+btn('press:vip','名人册','mint')+'</div>'
 }
 a+='<div class="row"><b>来访剪报　'+p.seen.reduce((a,b)=>a+b,0)+' 次</b><span class="sub">点开可查评分细节</span></div>';
 if(!p.log.length)a+='<div class="sub">客人用餐后，这里会收录第一篇报道。店内消息仅在游戏里流通。</div>';
 a+=p.log.map((r,i)=>{
  const v=cityGuests[r.k];
  return '<button class="pr-clip" data-go="press:log:'+i+'">'+portrait(r.k+42,40)+info(esc(r.title),'第 '+r.day+' 天 · '+(r.secret?'暗访':r.k>=4?'名人':'预约')+' · '+v.name)+'<span class="pr-rate">'+stars(r.score)+'<br><b class="'+(r.delta>=0?'green':'red')+'">名气 '+signNum(r.delta)+'</b></span></button>'
 }).join('');
 panel('press','城市风味志','press',a)
}
function pressFame(){
 const p=G.press;
 let a='<div class="row">'+info('知名度 '+fame()+' · '+fameLabels[prominence()],'客流系数 × '+shopTraffic().toFixed(2)+' · 含签名加成')+btn('press','返回来访')+'</div>';
 a+='<div class="notice">名气随报道、网络评价和比赛上下浮动，影响客流、面试和名人到访。名气越高，提升一点所需的好评越多。不满一点的影响会累计。店铺经验在打烊时结算，差评不会让店铺降级。</div>';
 a+=prReach22()+pathList();
 a+='<b>最近变动</b><div class="pr-list">'+(p.changes.map(c=>row('第 '+c.day+' 天　'+esc(c.why),'<span class="'+(c.d<0?'red':'green')+'">'+signNum(c.d)+'</span>')).join('')||'还没有新消息。')+'</div>';
 panel('press','名气明细','press',a,true)
}
function pressLog(i){
 const p=G.press,r=p.log[i];if(!r)return pressPage();if(i===0)p.unread=false;
 const v=cityGuests[r.k];
 let a='<div class="row">'+portrait(42+r.k,54)+info(v.name+'　'+stars(r.score),'第 '+r.day+' 天 · '+v.by+' · '+(r.secret?'暗访':r.k>=4?'名人到店':'预约食评'))+'<b class="'+(r.delta<0?'red':'green')+'">名气 '+signNum(r.delta)+'</b></div>';
 a+='<div class="pr-letter"><b>'+esc(r.title)+'</b><p>'+esc(r.body)+'</p>'+(r.first?'<div class="green">获赠「'+v.gift+'」· 收入名人册</div>':'')+'</div>';
 if(r.paid22!=null)a+='<div class="row">'+info('结账 '+money(r.paid22),'含小费 · 候位 '+r.lag22+' 秒 · 最长等餐 '+r.wait+' 秒')+(r.tea?'已送茶':'未送茶')+'</div>'+(i===0?prReach22():'');
 a+='<div class="row"><b>用餐评分　'+r.total+' / 100</b><span class="sub">'+(r.zone<0?'未入座':sectionName(r.zone)+' · '+r.n+' 盘'+(r.paid22==null?' · 最长等待 '+r.wait+' 秒':''))+'</span></div><div class="pr-score">';
 a+=['料理风味','心愿达成','候位与等餐','价格体验','送茶','特别关注 · '+v.focus].map((k,j)=>'<div>'+row(k,r.points[j]+' / '+[25,20,20,15,5,15][j])+'</div>').join('')+'</div>';
 a+='<div class="sub">'+(r.n===1?'只吃到一盘，另扣 10 分。':'')+'达到 40 / 58 / 72 / 87 分分别得 2 / 3 / 4 / 5 星。</div>';
 a+='<div class="notice">'+esc(r.advice)+'</div><div class="wrap">'+btn('press','返回来访')+btn('buzz:'+v.channel,v.channel==='paper'?'翻阅市报':'查看网络','mint')+btn('menu','调菜单')+'</div>';
 panel('press','食评原文与评分','mic',a)
}
function pressVip(){
 const p=G.press,n=p.signed.filter(Boolean).length;
 let a=pressTabs('vip')+'<div class="pr-fame"><div class="row"><b>'+icon('vip',30)+' 名人签名　'+n+' / 6</b><b>名气 '+fame()+'</b></div><div>收到 4 星以上评价可获得签名。每份签名为基础客流系数增加 0.018。</div></div>';
 a+='<div class="sub">达到条件后名人会自行到访。也可以邀请一位优先来店。名人来访至少间隔 3 个营业日，食评预约优先。角色和报道均为虚构。</div>';
 if(p.invite>=0)a+='<div class="notice">已邀请'+celebrities[p.invite].name+'。最快第 '+Math.max(G.day+1,p.nextVIP)+' 天到店，若已有其他安排则顺延。请准备'+fishNames[celebrities[p.invite].fish]+'。</div>';
 a+='<div class="pr-wall">'+celebrities.map((v,i)=>{
  const unlocked=visitorUnlocked(i),sig=p.signed[i],booked=p.event?.k===i+4&&p.event.step!=='done',called=p.invite===i,seen=p.seen[i+4];
  const want=(yes,label)=>'<span class="'+(yes?'green':'red')+'">'+label+'</span>';
  const condition=want(level()>=v.lv||sig,'Lv.'+v.lv)+' · '+want(fame()>=v.need,'名气 '+v.need)+(v.marks?' · '+want(n>=v.marks,'签名 '+v.marks):'');
  return '<article class="pr-card '+(sig?'signed':'')+'"><div class="row">'+portrait(46+i,47)+info(v.name,v.role)+'</div><div class="sub">'+condition+'</div><div class="pr-gift">'+(sig?'第 '+sig+' 天获赠 '+v.gift:'想吃'+fishNames[v.fish]+' · 在意'+v.focus)+'</div><div class="row"><span class="sub">'+(seen?'到访 '+seen+' 次':'未到访')+'</span>'+(booked?btn('press','查看预约','primary'):btn('press:invite:'+i,called?'撤回邀请':unlocked?p.invite>=0?'改邀此人':'优先邀请':'未解锁',unlocked&&!called?'mint':'',!called&&!unlocked))+'</div></article>'
 }).join('')+'</div>';
 panel('press','名人签名册','vip',a)
}
function visitorCard(id){
 const g=guests.find(o=>o.id===id);
 if(!g||g.state==='out')return pressPage();
 selectedGuest=id;
 const secret=isUndercover(id),v=cityGuests[id-24],w=visitWish(id),state={in:'正在入座',toTill:'前往收银台',tillLine:'排队买单',fromTill:'已付款离店',checkout:'正在结账',eat:'正在用餐',wait:'正在等餐'}[g.state];
 const r=G.recipes.find(r=>matches(r,id)&&isCustom(r)&&kitchens(r).length);
 let a='<div class="box">'+portrait(dinerFace(id),68)+info(dinerName(id),secret?'来店用餐 · '+sectionName(guestZone(g)):v.role+' · 偏重'+v.focus+'<br>'+v.note)+'</div>';
 a+='<div class="item">'+food({fish:w.fish,base:0,extra:0},51)+info((g.liked?'心愿达成':'想吃')+' · '+fishNames[w.fish],state+' · 已吃 '+g.count+' 盘 · 账单 '+money(g.tip))+'</div>';
 a+=Receipts17.guest(g)+wishPanel22(g);
 if(['wait','eat','in'].includes(g.state))a+='<div class="wrap">'+btn('tea',g.tea?'已送茶':'送一杯茶','mint',g.tea)+(!r?btn('wish','去配菜'):!g.liked?btn('serve','心愿单 +¥50','primary',!!ticketOf(g)||g.state!=='wait'||r.price>r.fair*1.3):'')+'</div>';
 a+=guestTicket(g);
 if(!secret)a+='<div class="sub">本次来访将按实际用餐情况评价，结果刊登在'+(v.channel==='paper'?'城市报纸':'网络动态')+'。</div>';
 panel('profile',dinerName(id),'guests',a,true)
}
function pressEvening(){
 const p=G.press,r=p.log[0],e=p.event;
 return '<div class="notice pr-eve">'+row('名气 '+fame()+' · '+fameLabels[prominence()],'今日 '+signNum(fame()-p.opening))+
 (r?.day===G.day?'<div>'+(r.secret?'暗访揭晓 · ':'')+cityGuests[r.k].name+'　'+stars(r.score)+'　'+signNum(r.delta)+(r.first?' · 获赠签名':'')+'</div>':'')+
 (e&&!e.secret&&e.day===G.day+1?'<div>明天 '+visitClock(e.due)+' · '+cityGuests[e.k].role+'预约，想吃'+fishNames[cityGuests[e.k].fish]+'</div>':'')+'</div>'
}
function pressAction(code){
 const [,op,value]=code.split(':'),p=G.press,e=p.event,i=Number(value);
 switch(op){
  case 'first':
   if(firstSlots22().includes(i)){
    p.nextCrit=G.day;scheduleVisit(G.day);p.event.due=i;
    toast('预约成功 · '+visitClock(i)+' 探店博主来访')
   }
   break;
  case 'reserve':
   if(!floorNo&&e&&!e.secret&&e.step==='booked'&&e.day===G.day)e.reserve22=!e.reserve22;
   break;
  case 'prepare':{
   const r=G.recipes[i];
   if(!floorNo&&e&&!e.secret&&['booked','door'].includes(e.step)&&r&&matches(r,e.k+24)&&kitchens(r).length&&!isCustom(r)){
    if(!r.active&&active().length>=maxDishes())return toast('菜单已满，请先下架一道');
    r.active=true;r.mode=2;stock(r);toast(r.name+' · 已开放单点和回转')
   }
   break
  }
  case 'lobby':towerGo(0);break;
  case 'host':if(e&&!e.secret&&e.step==='inside'){towerGo(0);return profile(24+e.k)}break;
  case 'log':return pressLog(i);
  case 'fame':return pressFame();
  case 'vip':return pressVip();
  case 'zone':if(e&&!e.secret&&['booked','door'].includes(e.step)&&(i===-1||allZones()[i]))e.zone=i;break;
  case 'invite':
   if(p.invite===i)p.invite=-1;
   else if(visitorUnlocked(i)){p.invite=i;toast(celebrities[i].name+' 已列为下一位优先邀请的客人')}
   return pressVip();
  case 'cook':if(e&&!e.secret)return cook(visitWish(e.k+24));break
 }
 pressPage()
}
