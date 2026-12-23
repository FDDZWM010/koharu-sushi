'use strict';
// Shop XP is settled exactly once, across the whole building. In particular,
// changing floors, collecting prizes and opening the ledger never post XP.
const shopLimit=100;
const stepCost=lv=>210+4*(lv-1)+Math.floor(3*(lv-1)**2/40);
const levels=[0];
for(let lv=1;lv<shopLimit;lv++)levels.push(levels.at(-1)+stepCost(lv));
function xpLevel(x){
 let lo=0,hi=shopLimit;
 while(hi-lo>1){const j=(lo+hi)>>1;if(levels[j]<=x)lo=j;else hi=j}
 return lo+1
}
const classic=[0,62,195,390,675,1050,1550,2250,3200,4550];
const classicFish=[1,1,1,1,1,2,3,4,5,6];
function growthStart(g,fresh=false){
 if(g.growth)return;
 const old=classic.filter(n=>g.rep>=n).length;
 const carried=old===10?0:Math.min(stepCost(old)-1,Math.floor((g.rep-classic[old-1])*stepCost(old)/(classic[old]-classic[old-1])));
 g.growth={old:fresh?0:old,legacyRecipes:fresh?0:g.recipes.length,previous:g.rep,focus:0,bonus:0,last:null,settled:g.pending?g.day:g.day-1};
 g.rep=fresh?0:levels[old-1]+carried;
 initCraft(g);recipesMigrate(g);councilMigrate(g);campMigrate(g);
 if(!fresh){
  // Already earned qualifications, menu capacity, concessions, existing
  // competition entries and constructed assets can still be used.
  g.growth.menu=Math.max(g.recipes.filter(r=>r.active).length,5+g.career.stage+Math.min(3,Math.floor(old/3)));
  for(const r of g.career.results)r.classic=true
 }
 g.version=9
}
function growthValid(g){
 const p=g.growth,ok=(x,n)=>Number.isSafeInteger(x)&&x>=0&&x<=n;
 if(!p||!ok(g.rep,levels[99])||!ok(p.old,10)||!ok(p.bonus,24)||!ok(p.focus,2)||p.settled!==(g.pending?g.day:g.day-1))return false;
 const r=p.last;
 return (r===null||r&&r.day===p.settled&&ok(r.gain,100)&&ok(r.from,100)&&ok(r.to,100)&&r.to===xpLevel(g.rep)&&Array.isArray(r.rows)&&r.rows.length<=7&&r.rows.every(x=>Array.isArray(x)&&typeof x[0]==='string'&&ok(x[2],25))&&Array.isArray(r.ups)&&r.ups.every(i=>ok(i,g.recipes.length-1)))&&craftValid(g)&&recipesValid(g)
}
const fishOpen=i=>level()>=lvReq[i]||G.growth?.old>=classicFish[i];
const shopTitle=l=>['街角小店','街坊人气店','港湾名店','横滨老铺','关东名家','东海道名店','全日本名铺','远洋名家','环球名店','匠心殿堂','百级寿司屋'][Math.floor(l/10)];
const menuBonus=l=>[8,24,45,65,90].filter(n=>l>=n).length;
const seasonTip=l=>5*Math.floor(l/10);
function shopChallenge(){
 const l=level(),s=G.stats;
 return [
  ['街坊心愿','满足心愿',s.hits,10+Math.floor(l*.45),'次'],
  ['招牌研发','出售自创菜',s.newSales,15+Math.floor(l*.85),'盘'],
  ['单点专攻','完成单点',s.custom,12+Math.floor(l*.65),'份']
 ]
}
function growthBreakdown(done=false){
 const s=G.stats,n=level(),q=shopChallenge()[G.growth.focus],d=objective(),sold=s.orders;
 const goal=100+Math.floor((n-1)*2.1),kinds=3+Math.floor(n/18);
 const good=s.likes,people=Math.max(20,s.guests),net=s.sales+s.tips-s.cost-(done?s.rent:rent()),target=18000+(n-1)*1200;
 const capped=(n,max)=>Math.min(max,Math.max(0,Math.floor(n)));
 const menu=Object.values(s.top).filter(n=>n>=3).length;
 const rows=[
  ['出餐量',sold+' / '+goal+' 盘',capped(25*sold/goal,25),25],
  ['用餐体验',s.hits+' 个心愿 · '+(s.prompt||0)+' 位等餐 ≤8 秒',capped((good*5+s.hits*13+(s.prompt||0)*7+(s.blossom||0)*1.5)/people,25),25],
  ['营业净利',money(net)+' / '+money(target),capped(15*net/target,15),15],
  ['菜单广度',menu+' / '+kinds+' 款各卖 3 盘',capped(15*menu/kinds,15),15],
  ['今日委托',d[0],d[1]>=d[2]?10:0,10],
  [q[0],q[1]+' '+q[2]+' / '+q[3]+' '+q[4],capped(q[2]*10/q[3],10),10]
 ];
 if(G.growth.bonus)rows.push(['赛事与修行','全店每天最多 24 点',G.growth.bonus,24]);
 const total=rows.reduce((n,a)=>n+a[2],0);
 return {rows,total,gain:Math.min(100,levels[99]-G.rep,total)}
}
function changeRep(n){
 if(!G.growth||G.growth.settled===G.day||G.pending)return;
 G.growth.bonus=Math.min(24,G.growth.bonus+Math.max(0,Math.floor(n)))
}
function settleShop(ups){
 const a=G.growth;
 if(a.settled>=G.day)return;
 const from=level(),{gain,rows}=growthBreakdown(true);
 G.rep+=gain;
 const to=level();
 a.last={day:G.day,from,to,gain,rows,ups};a.settled=G.day;G.stats.shopXP=gain;
 if(to>from){
  G.stats.promotion=to;parcelAlert(G.career.sales,from);
  const msg='店铺升至 Lv.'+to+' · '+unlockText(to);
  if(G.office.on)officeNote(msg);
  G.cash+=levelGift(to);G.stats.bonus+=levelGift(to);
  if(!offlineRun&&!G.office.on)dispatch('up',msg)
 }
}
const levelGift=l=>gold21((20+4*l)*(l%10===0?2:1));
function unlocks(){
 const m=[];
 const add=(n,t,b,g)=>m.push([n,t,b,g]);
 for(let i=5;i<fishNames.length;i++)add(lvReq[i],fishNames[i]+'研究','开放食材与对应街坊','cook');
 for(const p of landSteps)add(p.lv,'第 '+p.no+' 块地契','任选一块共边邻地 · 累计销售 '+money(p.sales),'planner:land');
 for(let lv of [8,24,45,65,90])add(lv,'在售菜单 +1','全店共用新的菜单位','menu');
 for(let j=1;j<5;j++)add(leagues[j].shop,leagues[j].title,'前级前三 · 厨师 Lv.'+chefGradeLv(j+1),'league');
 for(const v of celebrities)add(v.lv,v.role+'来访','名气 '+v.need+(v.marks?' · 签名 '+v.marks+' 份':''),'press:vip');
 for(let i=2;i<=3;i++)add(serviceTier[i],tracks[i],'分区升级 · '+money(tierCost[i]),'station');
 add(2,'城市报纸','开放港报美食版推广','buzz:ad');
 add(3,'职人面试','店面 176 格 · 名气 55','talent');
 add(6,'首位顾问','第 10 天起 · 名气 80 · 营业额 '+money(350000),'council');
 add(9,'第二层','加盖资格 · 营业额 '+money(Economy21.towers[1].sales),'tower');
 add(11,'板长面试','店面 198 格 · 名气 160','talent');
 add(15,'港城美食特辑','开放报纸与网络联合推广','buzz:ad');
 add(20,'第二位顾问','第 45 天起 · 名气 250 · 营业额 '+money(2500000),'council');
 add(27,'料理长面试','店面 220 格 · 名气 370','talent');
 add(35,'第三层','加盖资格 · 营业额 '+money(Economy21.towers[2].sales),'tower');
 add(52,'名匠面试','店面 264 格 · 名气 640','talent');
 for(let i=10;i<=100;i+=10)add(i,shopTitle(i),'今日人气菜每盘小费加成升至 '+money(seasonTip(i)),'menu');
 return m.sort((a,b)=>a[0]-b[0])
}
function unlockText(n){
 return unlocks().filter(x=>x[0]===n).map(x=>x[1]).join('、')||'进店速度提升'
}
function growthNote(){
 const p=G.growth,r=p.last,n=level();
 if(!r||r.day!==G.day)return '';
 const next=n===100?'已满级':'距 Lv.'+(n+1)+' 还差 '+(levels[n]-G.rep)+' 点';
 const up=r.to>r.from;
 return '<div class="gr-wrap gr-evening"><div class="row"><b>店铺 Lv.'+n+'　经验 +'+r.gain+'</b><span>'+next+'</span></div>'+
 (up?'<div class="gr-win">升级奖励 '+money(levelGift(n))+' · '+unlockText(n)+'</div>':'')+
 '<div class="gr-minis">'+r.rows.map(x=>'<span>'+esc(x[0])+' +'+esc(x[2])+'</span>').join('')+'</div></div>'+craftResult()+
 (r.ups.length?'<div class="sub">熟练度升级　'+r.ups.map(i=>esc(G.recipes[i].name)+' Lv.'+dishLevel(G.recipes[i])).join('、')+'</div>':'')
}
function growthMeter(pc){
 const l=level(),gain=G.pending?0:growthBreakdown().gain,preview=l===100?0:Math.min(100-pc,100*gain/stepCost(l));
 $('estimate').style.width=preview+'%';
 $('level').title=l===100?'已满级':'本级经验 '+(G.rep-levels[l-1])+' / '+stepCost(l)+' · 预计打烊 +'+gain
}
// Live estimates and historical records use the same closing score.
function growthMini(){
 const n=level(),v=growthBreakdown();
 return '<div class="box">'+icon('star',44)+info('Lv.'+n+' · '+shopTitle(n),n===100?'满级 · 已走完百级之路':'距升级 '+(levels[n]-G.rep)+' 点 · 今日预计 +'+v.gain)+btn('growth','成长手账','mint')+'</div>'
}
function progressHero(n,gain){
 const max=n===100,need=max?0:stepCost(n),banked=G.rep-levels[n-1],diff=need-banked;
 const a=max?100:100*banked/need,b=max?0:Math.min(100-a,gain*100/need);
 const recent=G.history.filter(x=>x.shopXP!=null).slice(0,7);
 const avg=recent.reduce((s,v)=>s+v.shopXP,0)/Math.max(1,recent.length);
 const forecast=avg?'按近期表现约需 '+Math.ceil(diff/avg)+' 天':'最快还需 '+Math.ceil(diff/100)+' 天';
 return '<section class="gr-hero">'+badge('tier'+Math.min(4,Math.floor(n/20)),70)+
 '<div class="fill"><div class="row"><b class="gr-name">Lv.'+n+'　'+shopTitle(n)+'</b><b>'+(max?'已满级':banked+' / '+need+' 经验')+'</b></div>'+
 '<div class="gr-meter"><i style="width:'+a+'%"></i><u style="width:'+b+'%"></u></div>'+
 '<div class="row"><span>'+(max?'百级达成 · 累计 '+G.rep+' 经验':'还差 '+diff+' 点 · '+forecast)+'</span><strong>'+(max?'恭喜！':'今日预计 +'+gain)+'</strong></div></div></section>'
}
function growthToday(v){
 const n=level(),next=unlocks().find(a=>a[0]>n);
 let s=n===100?'<div class="notice">店铺已满级，厨师、顾问和单品依然可以继续精进。</div>':'<div class="gr-next">'+icon('star',27)+info('下一级 · Lv.'+(n+1)+'　奖励 '+money(levelGift(n+1)),next?'近期解锁　Lv.'+next[0]+' · '+next[1]:'每级都能吸引更多客人')+btn('growth:road','查看详情')+'</div>';
 s+='<div class="row gr-section"><b>第 '+G.day+' 天 · 经验明细</b><span>全店打烊结算 · 每天上限 100</span></div>'+
 '<div class="gr-grid">'+v.rows.map(([t,desc,score,m])=>'<div class="gr-factor"><div class="row"><b>'+t+'</b><strong>+'+score+' / '+m+'</strong></div><div class="gr-sliver"><i style="width:'+score*100/m+'%"></i></div><small>'+desc+'</small></div>').join('')+'</div>';
 const locked=G.elapsed>=DAY/2;
 s+='<div class="row gr-section"><b>经营重点 · 三选一</b><span>'+(locked?'今日已锁定，明天可换':'每天 16:00 前可改')+'</span></div>'+
 '<div class="gr-focus">'+shopChallenge().map(([name,d,x,t,u],i)=>btn('focusDay:'+i,'<b>'+name+'</b><small>'+d+' '+t+u+'</small>',G.growth.focus===i?'mint':'',locked&&G.growth.focus!==i)).join('')+'</div>'+
 '<div class="sub">经营重点会沿用到明天。用餐体验看心愿达成、送茶和等餐时长。接待不足 20 人时按 20 人计算。打烊后按实际结果结算。</div>';
 return s
}
function growthRoad(){
 const n=level(),entries=unlocks();
 const mark={cook:'menu',menu:'book',talent:'talent',tower:'build',council:'badge,advisor',league:'badge,cup',planner:'plan,land',station:'express','press:vip':'vip','buzz:ad':'press'};
 const items=rows=>rows.map(([lv,title,note,go])=>'<div class="gr-item"><b class="gr-stamp">Lv.'+lv+'</b>'+icon(mark[go]||mark[go.split(':')[0]],33)+info(title,note)+btn(go,'查看',lv<=n?'mint':'')+'</div>').join('');
 const after=entries.filter(x=>x[0]>n),before=entries.filter(x=>x[0]<=n);
 return '<div class="notice">每次升级都会缩短进店间隔，奖金自动入账。以下列出重要等级，地价、名气和人手等条件请查看对应项目。</div>'+
 (before.length?'<details class="gr-earned" '+(!after.length?'open':'')+'><summary>已达到的等级 · '+before.length+' 项</summary>'+items(before.reverse())+'</details>':'')+
 '<div class="gr-list">'+items(after)+'</div>'
}
function growthHistory(){
 const records=G.history.filter(v=>v.shopXP!=null);
 const bars=records.slice(0,7).reverse().map(d=>'<div><b>'+d.shopXP+'</b><span style="height:'+Math.max(2,d.shopXP*.72)+'px"></span><small>第 '+d.day+' 天</small></div>').join('');
 const n=level();
 return (records.length?'<div class="gr-history"><b>最近 '+Math.min(7,records.length)+' 天 · 店铺经验</b><div class="gr-histogram">'+bars+'</div></div>':'<div class="notice">打烊后，这里会记下每天的经验。</div>')+
 '<div class="row gr-section"><b>越往后，升级越难</b><span>累计 '+G.rep.toLocaleString()+' 点</span></div>'+
 '<div class="gr-table">'+[...new Set([1,10,25,50,75,99,...(n===100?[]:[n])])].sort((a,b)=>a-b).map(k=>'<div class="row'+(n===k?' gr-now':'')+'"><b>Lv.'+k+' 至 '+(k+1)+'</b><span>'+stepCost(k)+' 经验</span><span>最快 '+Math.ceil(stepCost(k)/100)+' 天</span></div>').join('')+'</div><div class="sub">表格按本级从零起算，升级多出的经验自动留到下一级。全店所有楼层、比赛和修行奖励合计每天最多 100 点，托管使用相同规则。</div>'+
 '<div class="wrap">'+btn('ledger','完整账本')+btn('league','大赛日程')+'</div>'+
 (G.growth.old?'<div class="notice">从旧版 Lv.'+G.growth.old+' 接续，已保留食材、厨师资历、已建楼层和已聘顾问。</div>':'')
}
function growthPeople(){
 const nums=G.career.staff.map((v,i)=>v?chefLevel(i):0),m=Math.max(...nums);
 const best=G.recipes.slice().sort((a,b)=>dishLevel(b)-dishLevel(a)||b.sales-a.sales)[0];
 return '<div class="item">'+portrait(chefFace(nums.indexOf(m)),49)+info('厨艺 · 最高 Lv.'+m,'按实际出餐与心愿达成结算，工作最多 45 点，额外进修每天最多 42 点。')+btn('crew','职人名册','mint')+'</div>'+
 '<div class="item">'+food(best,54)+info(esc(best.name)+' · 熟练度 Lv.'+dishLevel(best),'每道菜按当天售出数量成长，最多 24 点。熟练度越高，小费越多。')+btn('menu','看菜单','mint')+'</div>'+
 '<div class="item">'+icon('badge,advisor',46)+info('顾问专长 · 已聘 '+G.council.team.length+' / 2 位','按所负责的工作成果积累专长，四项独立，任职经验每天最多 20 点。')+btn('council','顾问招聘','mint')+'</div>'+
 '<div class="notice"><b>厨师职称与制作门槛</b>'+[1,2,3,4,5].map(k=>row(titles[k],'厨艺 Lv.'+chefGradeLv(k)+' 起')).join('')+'<p>菜品升级不会提高对厨师的要求。现有厨师可以继续制作自己的拿手菜。</p></div>'
}
function growthPage(tab='today',keep=false){
 const n=level(),v=growthBreakdown();
 const tabs=[['today','今日经验'],['road','解锁日程'],['people','人才与菜品'],['history','成长记录']];
 const nav='<div class="gr-tab">'+tabs.map(([key,title])=>btn('growth:'+key,title,tab===key?'mint':'')).join('')+'</div>';
 const body=tab==='road'?growthRoad():tab==='history'?growthHistory():tab==='people'?growthPeople():growthToday(v);
 panel('growth','店铺成长手账','star',progressHero(n,v.gain)+nav+body+'<div class="gr-foot">'+btn('quest','经营目标')+btn('ledger','今日账本')+'</div>',false,keep)
}
