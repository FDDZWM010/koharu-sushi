'use strict';
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const navs=[['cook','menu','研发'],['menu','book','菜单'],['planner','plan,map','规划'],['station','orders','调度'],['build','build','装修'],['guests','guests','常客'],['league','badge,cup','大赛'],['ledger','ledger','账本'],['quest','quest','目标']];
const icon=(kind,size=36)=>'<canvas class="art" data-draw="'+kind+'" style="width:'+size+'px"></canvas>';
const food=(r,size=54)=>icon('food,'+r.fish+','+r.base+','+r.extra,size),portrait=(id,size=60)=>icon('face,'+id,size),prop=(type,size=42)=>icon('prop,'+type,size);
const btn=(go,title,style='',disabled=false)=>'<button class="action '+style+'" data-go="'+go+'" '+(disabled?'disabled':'')+'>'+title+'</button>';
const info=(a,b)=>'<div class="fill"><b>'+a+'</b><div class="sub">'+b+'</div></div>';
const stat=(a,b)=>'<div class="stat"><small>'+a+'</small><strong>'+b+'</strong></div>';
const row=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>';
const hearts=i=>'<span class="hearts">'+('♥'.repeat(Math.min(3,G.book[i].hearts))+'♡'.repeat(Math.max(0,3-G.book[i].hearts)))+'</span>';
const balance=s=>s.sales+s.tips-s.cost-s.rent;
let draft,selectedGuest=-1,edited=-1,curTab=0,toastTimer=0;
function paintIcons(root=document){
 root.querySelectorAll('[data-ic]').forEach(el=>{el.innerHTML=icon(el.dataset.ic==='advisor'?'badge,advisor':el.dataset.ic,el.dataset.ic==='bell'?43:36);el.removeAttribute('data-ic')});
 root.querySelectorAll('canvas[data-draw]').forEach(c=>{
  const [k,a,b,d]=c.dataset.draw.split(',');c.removeAttribute('data-draw');
  c.width=k==='badge'||k==='plan'?32:k==='face'||k==='prop'?32:24;c.height=k==='badge'||k==='plan'?32:k==='face'?38:k==='prop'?48:k==='food'?18:24;
  const p=c.getContext('2d');p.imageSmoothingEnabled=false;
  if(k==='plan')layoutArt(p,16,16,a);
  else if(k==='badge')badgeArt(p,16,16,a);
  else if(k==='face')person(p,16,38,+a,'down','idle',.9);
  else if(k==='food')dishArt(p,12,9,+a,+b,+d,true);
  else if(k==='prop')propArt(p,16,48,a,.2);
  else iconArt(p,12,12,k)
 })
}
function toast(text){if(offlineRun||officeRunning)return;$('tip').textContent=text;$('tip').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('tip').classList.remove('show'),2550)}
function viewLabel(){
 $('view').innerHTML=(view3?icon('build',39):portrait(24,34))+'<b>'+(view3?'上帝视角':'店内漫步')+'</b>';
 paintIcons($('view'));$('pad').hidden=!view3||!touchScreen();toolbarCopy();
}
function initHud(){
 $('nav').innerHTML=navs.map(([id,i,label])=>'<button id="nav-'+id+'" class="navbtn" data-go="'+id+'">'+icon(i,44)+'<span>'+label+'</span></button>').join('');
 paintIcons();viewLabel();hud();
}
function hud(){
 cameraHud();
 const first=G.gentle&&G.day===1&&!G.fullDesk&&!G.pending&&!inLesson();
 $('morning').hidden=!first;
 document.body.classList.toggle('opening',!!first);
 if(first){
  const job=nextFirstJob(),tea=G.loyalTea;
  $('smallTask').textContent=job&&job[1]==='试着送三杯茶'?'给客人送茶 '+tea+'/3':job?.[1]||'领取开店奖励'
 }
 $('guideOffer').hidden=!G.guideOffer||!!modal||view3||!!placement||offlineRun||G.pending;
 let elapsed=Math.floor(G.elapsed/DAY*600)+660;
 $('day').textContent=Almanac18.label()+(handset()?'':' · 第 '+G.day+' 天');
 $('coins18').textContent='寿司币 '+(G.tokens18<10000?G.tokens18:(G.tokens18/10000).toFixed(1)+'万');
 $('clock').textContent=Math.floor(elapsed/60)+':'+String(elapsed%60).padStart(2,'0');
 $('cash').textContent=shortMoney(G.cash);$('cash').setAttribute('aria-label','余额 '+money(G.cash));$('level').textContent='Lv. '+level();
 let pc=level()===levels.length?100:100*(G.rep-levels[level()-1])/(levels[level()]-levels[level()-1]);
 $('repute').style.width=pc+'%';growthMeter(pc);$('speed').textContent=mult+'×';
 $('hold').classList.toggle('play',paused);$('paused').hidden=!paused||!!modal||!!placement;
 let wt=G.elapsed<126?'sun':'moon';
 if($('weather').dataset.mode!==wt){$('weather').innerHTML=icon(wt,37);$('weather').dataset.mode=wt;paintIcons($('weather'))}
 $('calltxt').textContent=G.rush>0?(handset()?'热闹中':'热闹中 '+Math.ceil(G.rush)):G.cooldown>0?Math.ceil(G.cooldown)+' 秒':handset()?'招揽':'招揽客人';
 $('call').classList.toggle('wait',G.cooldown>0&&!G.rush);
 $('case').classList.toggle('ready',councilBadge());
 towerHud();$('managerLabel').textContent=G.office.on?'托管中':'托管';$('manager').classList.toggle('auto',G.office.on);
 pressHud();
 const desk=$('nav-station');desk.classList.toggle('ready',campBadge());
 $('nav-cook').classList.toggle('ready',!!G.lab18&&!G.lab18.left);
 if(G.service.tickets.length)desk.dataset.count=G.service.tickets.length;else delete desk.dataset.count;
 $('nav-league').classList.toggle('ready',!!Almanac18.alert()||(G.career.entry?.day===G.day)||(!G.career.entry&&leagues.some((m,i)=>meetDate(i)===G.day&&!meetLock(i))));
 let a=objective();$('nav-quest').classList.toggle('ready',(!G.daily&&a[1]>=a[2])||tasks().some((t,i)=>!G.claimed.includes(i)&&t[2]>=t[3]));
 Replay19.hud();Guest19.hud();
}
function panel(key,title,kind,body,small=false,keep=false){
 if(officeRunning||offlineRun)return;
 const y=keep?$('body').scrollTop:0;
 modal=key;if(!['cook','course','edit'].includes(key))returnToCourse=false;resetKeys();$('shade').hidden=false;$('xbtn').hidden=key==='end';$('shade').firstElementChild.classList.toggle('small',small);
 $('heading').innerHTML=icon(kind,34)+title;$('body').innerHTML=G.opening17>=3?body.replace(/¥([0-9]+(?:,[0-9]{3})*)/g,(_,v)=>money(Number(v.replaceAll(',','')))):body;paintIcons($('shade'));$('body').scrollTop=y;
 hud();
}
function dismiss(){returnToCourse=false;if(G.pending){endPanel();return}modal='';$('shade').hidden=true;save();hud()}
function cook(seed={}){
 const pick=makeRecipe(seed.fish??3,Math.max(0,seed.base??0),Math.max(0,seed.extra??0));
 draft={...pick,custom:''};kitchen()
}
function kitchen(keep=false){
 const t=draft,k=t.fish;
 const chip=(action,title,sel,disabled=false)=>'<button class="choice '+(sel?'sel':'')+'" data-go="'+action+'" '+(disabled?'disabled':'')+'>'+title+'</button>';
 const line=(data,key)=>'<div class="choices">'+data.map((n,i)=>chip('mix:'+key+':'+i,n,t[key]===i)).join('')+'</div>';
 const dup=G.recipes.findIndex(r=>r.fish===k&&r.base===t.base&&r.extra===t.extra);
 const hints=t.taste>=95?'绝妙搭配！':t.base!==pairings[k][0]?'师傅建议试试'+bases[pairings[k][0]]:'师傅建议试试'+extras[pairings[k][1]];
 let cost=recipeCost(t);
 let a='<div class="box">'+food(t,89)+'<div class="fill"><input id="dishname" type="text" aria-label="料理名称" maxlength="12" value="'+esc(t.custom)+'" placeholder="'+esc(t.name)+'"><p class="sub">风味 '+t.taste+' / 99　'+hints+'</p>'+describeRecipe(t)+'</div></div>';
 a+='<div class="chips">'+fishNames.map((n,i)=>chip('mix:fish:'+i,food({fish:i,base:0,extra:0},45)+(!fishOpen(i)?'Lv.'+lvReq[i]+' '+n:n),i===k,!fishOpen(i))).join('')+'</div>';
 a+=line(bases,'base')+line(extras,'extra')+priceBlock(t);
 if(!returnToCourse&&dup<0&&has('lab18')&&!G.lab18&&!G.labBuild18&&fishOpen(t.fish))a+='<div class="row">'+info('研究台试作','使用自动名称与建议价，完成后可改名调价。')+btn('lab18:try:'+Lab18.code(t),'派师傅试作','mint')+'</div>';
 if(!returnToCourse&&G.lab18)a+=Lab18.mini();
 if(returnToCourse)a+='<div>'+btn('course:'+courseIndex,'返回参赛选菜')+'</div>';
 a+='<div class="row"><div class="sub">余额 '+money(G.cash)+(dup<0&&active().length>=maxDishes()?'<br>菜单位已满，先存入菜谱':'')+'</div>'+(dup>=0?btn('edit:'+dup,returnToCourse?'选用此配方':'已有配方 · 编辑','mint'):btn('create','研发 '+money(cost),'primary'))+'</div>';
 panel('cook','寿司研究所','menu',a,false,keep)
}
function recipeCost(r){return 480+lvReq[r.fish]*180+r.base*100+(r.extra?120:0)}
function priceBlock(r){
 return '<div class="row"><div class="fill"><b>定价 '+money(r.price)+'</b> <span class="'+(r.price>r.fair*1.15?'red':'green')+'">'+(r.price>r.fair*1.15?'容易劝退客人':'每盘毛利 '+money(r.price-foodCost(r)))+'</span><div class="sub">成本 '+money(foodCost(r))+' · 建议 '+money(r.fair)+'</div></div>'+btn('price:-30','−')+btn('price:30','＋')+'</div>'
}
function editing(i,keep=false){
 if(!keep){edited=i;draft={...G.recipes[i],custom:G.recipes[i].name}}
 const r=draft;
 panel('edit','编辑菜品','book','<div class="center">'+food(r,113)+'</div><input id="dishname" type="text" maxlength="12" value="'+esc(r.custom)+'" placeholder="'+esc(r.name)+'" aria-label="菜品名称"><div class="center">'+Menu19.label(r)+'</div>'+describeRecipe(r)+recipeDetail(G.recipes[i])+priceBlock(r)+'<div class="row">'+btn('menu','返回菜单')+btn('update','保存改动','primary')+'</div>',true,keep)
}
function build(tab=0,keep=false){
 curTab=tab;
 let a='<div class="row"><div class="wrap">'+['设施','店面','移动','扩店','休闲区'].map((s,i)=>btn('build:'+i,s,tab===i?'mint':'')).join('')+'</div><b>'+money(G.cash)+'</b></div>';
 if(tab===0){
  a+='<div class="item">'+prop('stool',36)+info('客席养成 · '+G.tokens18+' 寿司币','用工具改善单个座位。附近摆上花槽和屏风可提升魅力。')+btn('seat18','查看客席','mint')+'</div>';
  a+='<div class="item">'+icon('plan,map',45)+info('地皮与回转带','店面 '+areaOf(G.estate.bounds)+' 格 · 地皮 '+areaOf(G.estate.lot)+' 格')+btn('planner:land','扩建')+btn('planner:belt','改传送带','mint')+'</div>';
  a+='<div class="item">'+prop('stool',37)+info('回转吧台 · '+capacity()+' / '+seatAllowance(G.estate.bounds,G.seatCount)+' 席在用','当前路线最多容纳 '+floorPlan.maxSeats+' 席。'+(capacity()<seatAllowance(G.estate.bounds,G.seatCount)?'调整路线可启用闲置座椅。':'扩建可获赠座椅。'))+btn('seat',canBuyStool()?money(seatCost()):'满席','primary',!canBuyStool())+'</div>';
  a+='<div class="sub">点地板格预览摆放，确认后扣款。同一座位的同类效果不叠加。</div>';
  a+='<div class="grid">'+Object.entries(facilities).filter(([k,f])=>f[1]&&!isLounge(k)).sort((a,b)=>has(a[0])-has(b[0])).map(([k,[name,cost,desc]])=>'<div class="item" style="margin:0">'+showroomIcon(k)+info(name,desc)+btn('buy:'+k,money(furnishCost(cost)),has(k)?'':'mint')+'</div>').join('')+'</div>';
 }else if(tab===1){
  a+='<div class="box"><div class="fill"><label for="shopname">手作招牌 · 1 到 6 个字</label><input id="shopname" type="text" maxlength="6" value="'+esc(G.shopName)+'"></div>'+btn('rename','挂上招牌','mint')+'</div>';
  a+='<div class="wrap"><b>暖帘</b>'+['靛青','桃红','竹绿'].map((v,i)=>btn('curtain:'+i,v,G.curtain===i?'mint':'')).join('')+'</div>';
  a+=themes.map((name,i)=>'<div class="item"><span style="background:'+['#df9857','#eaa0a0','#415577'][i]+';padding:5px 10px;border:2px solid var(--ink);border-radius:6px">'+icon('build',57)+'</span>'+info(name,['日光落在暖色木地板上。','粉色暖帘，春日樱花的颜色。','深色木地板和竹绿暖帘。'][i])+btn('skin:'+i,i===G.theme?'使用中':G.skins.includes(i)?'换上':money(i*i*12500),'mint',i===G.theme)+'</div>').join('');
 }else{
  a+='<div class="notice">点选设施，再在店内选一个新位置。可按原价的一半回收付费设施。</div>';
  a+=Object.entries(G.props).map(([slot,t])=>'<div class="item">'+showroomIcon(t)+info(facilities[t][0],furnishLabel(slots[slot].x,slots[slot].z)+' · '+facilities[t][2])+btn('move:'+slot,'移动','mint')+(facilities[t][1]?btn('sell:'+slot,'回收'):'')+'</div>').join('')
 }
 panel('build','店铺装修','build',a,false,keep)
}
function canBuyStool(){return G.seatCount<14&&capacity()<Math.min(floorPlan.maxSeats,seatAllowance(G.estate.bounds,14))}
function seatCost(){return furnishCost(10000+5000*Math.max(0,G.seatCount-9))}
function place(type,from=-1){
 if(type==='lab18'&&from===-1&&Lab18.owner()>=0)return Lab18.page();
 if(from<0&&G.cash<furnishCost(facilities[type][1]))return toast('资金不足，再卖几盘吧');
 if(from<0&&Object.keys(G.props).length>=slots.length)return toast('店里摆满啦，请先回收一件设施');
 openPlanner('decor',undefined,{type,from})
}
function finishPlace(){if(plot?.mode==='decor')cancelGrid()}
function guestBook(){
 let seen=G.book.filter(p=>p.visits).length;
 let entries=G.book.map((p,id)=>({p,id})).sort((a,b)=>(+!!b.p.visits)-(+!!a.p.visits)||a.id-b.id);
 panel('guests','街坊图鉴 · '+seen+' / 24','guests','<div class="row"><b>来自远方</b>'+btn('stamps','旅人印章 '+stampCount()+' / 24','mint')+'</div><div class="notice">每次来访，满足一次心愿就能收获一颗心。三心常客下次多吃一盘，预算提高 10%，每盘多付 ¥60，还可指定邀请。现有 '+regulars()+' 位常客。</div><div class="guests">'+entries.map(({p,id})=>'<button class="choice" data-go="profile:'+id+'"><span style="'+(p.visits?'':'filter:brightness(.35);opacity:.6')+'">'+portrait(id,54)+'</span><b>'+(p.visits?neighbours[id]:'未遇见')+'</b>'+(p.visits?hearts(id):'<small>'+(!fishOpen(faves[id])?'Lv.'+lvReq[faves[id]]+' 来访':fishNames[faves[id]])+'</small>')+'</button>').join('')+'</div>')
}
function profile(id){
 if(invitedGuest(id))return visitorCard(id);
 selectedGuest=id;let g=guests.find(g=>g.id===id),p=G.book[id],w=wishes(id),r=G.recipes.find(r=>matches(r,id)&&isCustom(r)&&kitchens(r).length&&(!g||affordable22(r,g)));
 const waiting=g?.state==='wait'&&!g.queued&&!ticketOf(g),complete=g?.liked;
 const journey=traveller(id);
 let a=journey?'<div class="box">'+portrait(dinerFace(id),80)+info(dinerName(id),G.stamps?.includes(id)?'已留下家乡印章':'旅行客 · 满足心愿获得家乡印章')+'</div>':'<div class="box">'+portrait(id,80)+info((p.visits?neighbours[id]:'未遇见的街坊')+'　'+hearts(id),(p.visits?stories[id]+'<br>':'')+'到访 '+p.visits+' 次 · 心愿达成 '+p.hearts+' 次')+'</div>';
 if(p?.visits)a+='<div class="row">'+info(fan18(id)?'三心常客 · 预算 +10%':'食客 · 还差 '+(3-p.hearts)+' 颗心成为常客',fan18(id)?'下次光顾预计 3–4 盘，每盘另加 ¥60。':'预计 2–3 盘，满足一次心愿得一颗心。')+btn('buzz:ad','街坊宣传')+'</div>';
 if(p?.last)a+='<div class="notice">'+(p.hearts>=3?'「老样子！上次的':'「还记得那盘')+'<b>'+esc(p.last)+'</b>'+(p.hearts>=3?'，我一直惦记着。」':'吗？那天吃得好开心。」')+'</div>';
 a+='<div class="item">'+food({fish:w.fish,base:Math.max(0,w.base),extra:Math.max(0,w.extra)},66)+info((complete?'下次心愿':'想吃')+' · '+wishName(id),w.extra<0?(w.base<0?'做法和配料都可以。':'配料不限。'):'认准这个味道。')+(!G.recipes.some(r=>matches(r,id))&&fishOpen(w.fish)?btn('wish','去配菜','mint'):'')+'</div>';
 if(g){
  const state={in:'正在入座',out:'正要回家',toTill:'前往收银台',tillLine:'排队买单',fromTill:'已付款离店',checkout:'正在结账',eat:'正在享用',wait:'正在等餐'}[g.state];
  a+='<div class="notice">'+(Register18.active(g)||g.state==='checkout'?state:complete?'今天的心愿实现了！':state)+'　已吃 '+g.count+' 盘 · 账单 '+money(g.tip)+'</div>';
  if(!Register18.active(g)&&!g.queued&&ambiance17(g).text)a+='<div class="sub">'+ambiance17(g).text+'</div>';
  a+=wishPanel22(g)+Receipts17.guest(g);
  if(['in','wait','eat'].includes(g.state)){
   const expensive=r&&r.price>r.fair*(1.3+budget18(g.id));
   a+='<div class="wrap">'+btn('tea',g.tea?'已送茶':'送一杯茶','mint',g.tea)+(r&&!complete?btn('serve',expensive?'定价过高':waiting?'心愿单 +¥50':state,'primary',!waiting||expensive):'')+'</div><div class="sub">送茶会增加耐心和小费机会。单点由合格厨师制作，离店时结算。</div>';
  }
  a+=guestTicket(g);
 }else if(p?.hearts>=3)a+=btn('invite',G.preferred===id?'已预约':'邀请下次到店','mint',G.preferred===id);
 else if(!fishOpen(w.fish))a+='<div class="sub">达到 Lv.'+lvReq[w.fish]+' 后会来到店里。</div>';
 a+=Guest19.info(id);
 a+='<div>'+(journey?btn('stamps','旅人印章册'):btn('guests','街坊图鉴'))+'</div>';panel('profile',journey?dinerName(id):p.visits?neighbours[id]:'街坊的心愿','guests',a,true)
}
function ledgerBlock(s){
 let top=Object.keys(s.top).sort((a,b)=>s.top[b]-s.top[a])[0],best=top===undefined?'暂无':esc(G.recipes[top].name)+' × '+s.top[top];
 return '<div class="kpis">'+stat('接待',s.guests+' 人')+stat('卖出',s.orders+' 盘')+stat(s.expenses21||G.pending?'经营净利':'扣固定费后',money(balance(s)-(s===G.stats&&!G.pending?rent():0)))+'</div><div class="notice">'+row('畅销第一',best)+(s.passed!=null?row('门前经过 / 进店用餐',s.passed+' / '+(s.turns||0)+' 人'):'')+(s.tourists?row('其中旅行客',s.tourists+' 人'):'')+(s.visit17?row('进店候位 / 已转入座位',s.visit17+' / '+(s.fromLounge17||0)+' 人'):'')+row('心愿达成',s.hits+' 次')+row('单点送达 / 跨区',s.custom+' / '+s.cross+' 盘')+row('普通带 / 人工 / 特急',s.ordinary+' / '+s.manual+' / '+s.express+' 盘')+row('高级料理',s.premium+' 盘')+(s.dropped?row('订单未送达',s.dropped+' 单'):'')+row('空手离店',s.missed+' 人')+'</div><div>'+row('寿司销售',money(s.sales))+row('小费与其他附加收入',money(s.tips-(s.leisure||0)))+row('休闲设施收入',money(s.leisure||0))+(s.marketTips?row('其中 · 当季与食材强化',money(s.marketTips)):'')+(s.marketWon?row('本季委托达成',fishNames[s.marketWon-1]+' · 奖励已发'):'')+(s.ftips17?row('其中 · 鲜取奖励',money(s.ftips17)):'')+(s.seatBonus17?row('其中 · 景观座位',money(s.seatBonus17)):'')+(s.labTips18?row('其中 · 研究台试作',money(s.labTips18)):'')+row('食材与耗材','−'+money(s.cost))+(s.supplies21?row('其中 · 休闲设施耗材',money(s.supplies21)):'')+(s.waste17?row('其中 · 撤盘 '+s.waste17+' 盘','−'+money(s.loss17||0)):'')+costs21(s)+(s.cashBills19?row('收银笔数 / 快速结账',s.cashBills19+' / '+(s.fast19||0)):'')+'<div class="line"></div>'+row('扩建、研发、进货等净支出',money(s.invest))+row('额外奖励',money(s.bonus))+row(s.expenses21||G.pending?'现金变动':'已收付现金变动',money(balance(s)+s.bonus-s.invest+(s.carry21??s.unpaidLoss21??0)))+'</div>'
}
function ledger(){
 let a=finance21()+Cash19.mini()+Receipts17.mini()+Receipts17.till()+Almanac18.mini()+row('当前余额',money(G.cash))+'<div class="row">'+info('累计营业额 '+money(G.career.sales),'累计已收菜款，含今日，不含小费。')+btn('advisors','顾问招聘','mint')+'</div>'+ledgerBlock(G.stats)+'<div class="sub">打烊时收齐未结菜款并结清固定开支。欠款结转，补缴时不会重复扣利润。普通、双层、跨区传送带每格每天分别收 '+[40,80,120].map(money).join('、')+'。扩建和奖励只影响现金。</div>';
 if(G.history.length)a+='<div class="line"></div><b>最近 28 天</b><div>'+G.history.map(s=>row('第 '+s.day+' 天 · '+s.orders+' 盘',money(balance(s))+(s.shopXP!=null?' · 经验 +'+s.shopXP:''))).join('')+'</div>';
 panel('ledger','第 '+G.day+' 天的账本','ledger',a,true)
}
function prize(n,desc,i,total,amt,id,claimed){
 return '<div class="item">'+info(n,desc+' · '+Math.min(i,total)+' / '+total)+btn('claim:'+id,claimed?'已领取':(i>=total?'领取 ':'')+money(amt),'mint',i<total||claimed)+'</div>'
}
function quests(keep=false){
 const d=objective();
 let a=firstSteps()+growthMini()+Market.promo();
 a+='<div class="wrap">'+btn('league','寿司大赛','mint')+btn('crew','厨师进修')+btn('advisors','顾问招聘')+btn('build:3','扩店')+'</div>';
 a+=prize('今日委托',d[0],d[1],d[2],1200,-1,G.daily);
 a+=tasks().map((t,i)=>prize(...t,i,G.claimed.includes(i))).join('');
 panel('quest','经营目标','quest',a,false,keep)
}
function endPanel(){
 let a=(G.guideOffer?openingHelp():'')+growthNote()+Rank19.mini()+Almanac18.mini()+Receipts17.mini()+row('今日结账所得', (G.stats.tokens18||0)+' 寿司币')+pressEvening()+ledgerBlock(G.stats);
 if(G.career.results[0]?.day===G.day)a=matchRecap(G.career.results[0])+a;
 else if(G.career.entry)a+='<div class="notice">已报名第 '+G.career.entry.day+' 天的'+ribbon(G.career.entry.tier)+'，由'+chefs[G.career.entry.chef].name+'出赛。</div>';
 a+='<div class="row"><b>余额 '+money(G.cash)+'</b>'+btn('next','第 '+(G.day+1)+' 天开店','primary')+'</div>';
 a+='<div class="center">'+btn('settings','设置与存档')+'</div>';
 panel('end','打烊啦 · 第 '+G.day+' 天','moon',a,true)
}
function settings(){
 const full=document.fullscreenEnabled&&document.documentElement.requestFullscreen&&!installedApp();
 const a=openingHelp()+(G.fullDesk&&G.gentle&&G.day===1&&!G.pending?btn('simpleDesk','切换到入门工具栏'):'')+appRibbon()+storeControls()+'<div class="wrap">'+btn('sound','音乐与音效 '+(audioOn?'开':'关'),audioOn?'mint':'')+(full?btn('full',document.fullscreenElement?'退出全屏':'全屏'):'')+'</div>'+
 '<details class="notice manual"><summary><b>店长手记 · 玩法与操作</b></summary><p>新店可选六种布局。点前台查看收银员或翻阅小票。挂上暖帘后开始迎客。点「菜单 → 调整备餐」，每条回转带可各自推荐两道菜。6 秒内被取走的回转菜会多收 ¥20，22 秒无人取走就撤盘。首日免损耗费，第二天起每次计入三成食材成本。点余额看保本进度和扩建预算。累计菜款达到 '+money(landSteps[0].sales)+' 且店铺达到 Lv.'+landSteps[0].lv+' 后，方可购买第一块相邻地。点账本也能翻阅最近 24 张小票。取盘先记账，离店时在收银台一起付。每盘得 1 枚寿司币，满足心愿再得 1 枚。</p><p>点左上日期查看四季手帐。每季前两天可选对手，第七天打烊时按料理、职人、舒适、娱乐评榜。三心常客会多吃一盘，预算提高 10%。有 1 位、5 位常客时，可在「名气 → 广告宣传」选择新的刊位。</p><p>在「装修 → 客席养成」给一张椅子用道具。点「菜单 → 试作」建造研究台，派一位师傅开发有收益加成的新菜。厨师试作时会暂离工位，体力低时可在职人详情安排缓班。</p><p>在座位 2.5 格内放置矮篱花槽和木格屏风，能营造花影雅座。摆放时先看高亮的座位，再确认位置。</p><p>「菜单 → 港口朝市」可以进货、强化食材、接当季委托。背包里有一份免费昆布熟成盒，试试给三文鱼提升鲜味。每季七天，选定委托后才开始计数，完成会自动发奖。</p><p>「装修」中点设施图案查看立体模型与效果。候位区的汽水机可换口味。改造回转带时选择「边线拉伸」，点选直边再按箭头逐格调整。</p><p>点上方星星查看百级成长。打烊才结算，三层合计每天最多 100 点。菜单中的熟练度增加小费，厨艺门槛决定能否制作。</p><p>点店内厨师，或进入「规划 → 厨师站位」。只有紧贴本区回转带的绿色工位能出餐。点绿色格移动，面前的金色箭头标出出餐口。转角可点相邻带面选择朝向，也可点本人或按 R 切换。设施也能按格摆放，门口和座位旁要留出过道。</p><p>在「规划」里点选地块。新店从 B1 起步，沿上下左右购地，角落也能买。已买空地不收日租，施工时须与本层店面共边，楼上还需下层支撑。在「回转带设计」里可把长方形回路左右或上下分岛，也可以添加独立回路，点应用后去「调度」分派厨师。</p><p>厨师等级必须达到料理要求。在「菜单」切换回转、单点、两用。店铺 Lv.12 可安装上层专送，Lv.29 可开跨区快轨。在「装修 → 休闲区」给候位客人安排活动。</p><p>点击「面试」约谈应聘者。店面越大、等级与名气越高，来面试的师傅就越出色。点击「名气」看网络留言、城市报纸和来访日程。食评有明访也有暗访，影响名气和客流。所有报道、广告和名人均为游戏内虚构内容。</p><p>点击右上角公文包查看顾问招聘条件。点楼层按钮切换与加盖楼层，共用资金与菜单，每层需配置厨师。点击「托管」授权副店长。「大赛」可以管理厨师、参赛和查战绩。</p><p>新店首日默认半速，点速度可以在半速、正常、两倍和四倍之间切换。点街上的行人可以单独招揽，账本会记录经过与进店人数。</p><p>每天 11:00 到 21:00 营业。师傅会自动补菜，点顾客可以送茶或帮忙点单。研发时试着搭配师傅推荐的配料。</p><p>点击上方时钟旁的按钮暂停或加速。手机上单指拖动、双指缩放。漫步时左手控制摇杆，右手拖动环顾。电脑上按 V 切换视角、空格暂停、Esc 返回，滚轮缩放，WASD 行走。</p></details>'+
 '<div class="row"><span class="sub">小春寿司屋 · 柜台物语 V22</span>'+btn('reset','重新开店')+'</div>';
 panel('settings','小春寿司屋 · 设置','build',a,true);showConnection()
}
