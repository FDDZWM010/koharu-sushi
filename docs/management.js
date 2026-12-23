'use strict';
// The entry form is a draft. Only the confirmed copy is scored and auto-saved.
let entryDraft=null,courseIndex=0;
const badge=(k,n=38)=>icon('badge,'+k,n);
const ribbon=t=>['店内','城市','地区','国家','世界'][t]+'赛';
const stars=n=>'<span class="rankstar">'+'★'.repeat(n)+'</span>';
const matchNotes=['街坊们看重人气和创意。招牌菜卖满 15 盘即可拿足口碑分。','主打刀工。参赛菜卖满 25 盘可拿足口碑分。','考查两种基本技法，刀工优先。两道菜各卖满 25 盘可拿足口碑分。','卫生与刀工并重，两道菜各卖满 25 盘可拿足口碑分。','预赛重视刀工与卫生，88 分晋级。决赛更看创意，不同做法和樱花各得 3 分。'];
function mgTabs(tab){
 return '<div class="row"><div class="wrap">'+[['league','赛历'],['crew','厨师'],['honors','战绩']].map(([k,t])=>btn(k,t,k===tab?'mint':'')).join('')+'</div><b class="sub">奖章 × '+G.medals+'</b></div>'
}
function chefSummary(i){
 const vals=chefSkills(i);
 return '刀工 '+vals[0]+'　创意 '+vals[1]+'　卫生 '+vals[2]
}
function crewPage(keep=false){
 const c=G.career;
 const duty=onDuty().slice(0,floorPlan.cooks.length);
 let a=mgTabs('crew')+Cash19.mini()+'<div class="wrap">'+btn('hr','离职记录')+btn('talent',icon('talent',27)+'来店面试','primary')+btn('station','分区派遣','mint')+btn('camp','修行手帐'+(campBadge()?' · 新来信':''),'primary')+'</div><div class="notice">'+row('独立回路 '+allZones().length+' 条 · '+lap+' 格','在岗 '+duty.length+' 人')+'<p>厨艺达到 Lv.12、30、55、80 时晋升，能做更难的料理。出餐和满足心愿积累实务经验，每天可额外进修一次。高阶菜较多时，留意厨师的修行申请。</p></div>'+row('可用资金',money(G.cash));
 a+=chefs.map((h,i)=>{
  let lv=c.staff[i],full=chefLevel(i)>=100,blocked=c.trained[i]===G.day||campBusy(i);
  if(!lv)return '';
  let actions=(cookArea(i)>=0?btn('workpost:'+i,'站位','mint'):'')+hrLinks(i)+btn('chief:'+i,i===c.chief?'领班':'任领班','',i===c.chief||campAway(i))+btn('train:'+i,full?'已满级':campBusy(i)?'修行中':blocked?'今日已修':'进修 +'+craftStudyXP(i)+' · '+money(studyCost(i)),'mint',full||blocked);
  return '<div class="item chef">'+portrait(chefFace(i),56)+'<div class="fill"><b>'+h.name+(staffFloor(i)>=0?' <em class="tag">'+floorNameFor(i)+'</em>':'')+'　'+stars(lv||h.rank)+' · 日薪 '+money(Economy21.wage(lv))+'</b><div class="sub">'+(lv?titles[lv]+' · '+bases[h.special]:h.title+' · '+bases[h.special])+'</div><div class="sub">'+chefSummary(i)+'</div>'+chefProgress(i)+traitLine(i)+campSummary(i)+'</div><div class="wrap">'+actions+'</div></div>'
 }).join('');
 panel('crew','职人名册','badge,staff',a,false,keep)
}
function leaguePage(){
 const c=G.career,entry=c.entry;
 let a=mgTabs('league')+Rank19.mini()+Almanac18.mini();
 a+='<div class="notice">'+(entry?'<b>已报名 · 第 '+entry.day+' 天　'+ribbon(entry.tier)+'</b><p>'+chefs[entry.chef].name+' 出赛 · '+entry.dishes.map(i=>esc(G.recipes[i].name)).join('、')+'</p>':'<b>第 '+G.day+' 天 · '+season()+'季　店铺 Lv.'+level()+'</b><p>每季 7 天，每年 28 天。每次只报一场，比赛当天打烊后评审。进入前三即可晋级。</p>')+'</div>';
 a+=leagues.map((m,i)=>{
  const lock=meetLock(i),selected=entry?.tier===i,when=meetDate(i);
  return '<div class="item event '+(selected?'visiting':'')+'">'+badge('tier'+i,54)+info(ribbon(i)+' · '+m.title,(lock?'最早第 ':'第 ')+when+' 天 · '+m.when+' · '+chefGradeLv(m.lev)+' 级起<br>'+(lock?lock:m.theme)+(c.wins[i]?'　获奖 '+c.wins[i]+' 次':''))+btn('event:'+i,selected?'修改':lock?'详情':'报名',selected?'mint':lock?'':'primary')+'</div>'
 }).join('');
 a+='<div class="sub">本赛历为游戏原创设定。全国赛借鉴日本统一食材的技艺竞赛，世界赛参考江户前预赛与创作决赛的结构。报名免费，可在打烊前撤回。</div>';
 panel('league','寿司大赛','badge,cup',a)
}
function setupEvent(i,keep=false){
 const m=leagues[i],c=G.career,lock=meetLock(i);
 if(!keep){
  let saved=c.entry?.tier===i?c.entry:null;
  entryDraft=saved?{...saved,dishes:[...saved.dishes]}:{tier:i,day:meetDate(i),chef:c.staff.findIndex((n,j)=>n>=m.lev&&!campAway(j)),focus:0,dishes:m.courses.map(()=>-1)};
 }
 let e=entryDraft;
 let a='<div class="row">'+btn('league','赛历')+'<b>第 '+e.day+' 天 · '+m.when+'</b>'+btn('crew','厨师')+'</div>';
 a+='<div class="notice"><b>'+m.theme+' · 冠军 '+money(m.prize)+'</b><p>'+m.note+'</p><div class="sub">'+matchNotes[i]+'</div></div>';
 if(lock){
  a+='<div class="box">'+badge('tier'+i,66)+info('晋级条件','上一级比赛进入前三 · 店铺 Lv.'+m.shop+' · 厨师 '+chefGradeLv(m.lev)+' 级起<br>目前还需'+lock)+'</div>';
  return panel('event',m.title,'badge,tier'+i,a);
 }
 a+='<div class="row"><b>选派厨师 · '+chefGradeLv(m.lev)+' 级起</b><small>'+(e.chef>=0?chefSummary(e.chef):'请招募或培养厨师')+'</small></div><div class="crewchoices">';
 a+=chefs.map((h,j)=>!c.staff[j]?'':'<button class="choice '+(j===e.chef?'sel':'')+'" data-go="assign:'+j+'" '+(c.staff[j]<m.lev||campAway(j)?'disabled':'')+'>'+portrait(chefFace(j),36)+'<b>'+h.name+'</b><small>'+(!c.staff[j]?'待招募':campAway(j)?'修行中':'Lv.'+chefLevel(j))+'</small></button>').join('')+'</div>';
 a+='<div class="choices">'+approaches.map((s,j)=>'<button class="choice '+(e.focus===j?'sel':'')+'" data-go="focus:'+j+'">'+s+'</button>').join('')+'</div>';
 for(let j=0;j<m.courses.length;j++){
  let r=G.recipes[e.dishes[j]];
  a+='<div class="item course">'+(r?food(r,48):badge('tier'+i,37))+info(m.courses[j][0],r?esc(r.name)+' · 需 Lv.'+dishNeed(r)+' · 风味 '+r.taste:'从已研发菜品中选一道')+btn('course:'+j,r?'更换':'选菜','mint')+'</div>';
 }
 const ready=eligible(e),ev=ready?evaluation(e):null;
 a+='<div class="row"><div class="fill sub">'+(ready?((i===4?'预赛 '+ev.prelim+' 分 · 决赛 ':'预计 ')+'<b>'+ev.score+' 分</b>'):'厨师等级须同时满足赛事和每道参赛菜的要求。')+'</div>'+(c.entry?.tier===i?btn('withdraw','撤回'):'')+btn('signup',c.entry?(c.entry.tier===i?'保存报名':'替换原报名'):'确认报名','primary',!ready)+'</div>';
 panel('event',m.title,'badge,tier'+i,a,false,keep)
}
function coursePage(j){
 courseIndex=j;const e=entryDraft,m=leagues[e.tier],req=m.courses[j];
 const options=G.recipes.map((r,k)=>({r,k})).filter(({k})=>canPlate(e.tier,j,k)&&!e.dishes.some((d,n)=>n!==j&&k===d));
 let a='<div class="row">'+btn('returnEvent','返回报名')+btn('develop','研发新菜','primary')+'</div>';
 a+='<div class="notice">'+m.note+' 每道作品只可选一次，无需上架。</div>';
 if(!options.length)a+='<p>还没有符合条件的菜品。可以先研发，再回到报名页。</p>';
 a+=options.map(({r,k})=>'<div class="item">'+food(r,53)+info(esc(r.name),'需 Lv.'+dishNeed(r)+' · '+Menu19.label(r)+'<br>风味 '+r.taste+' · 已售 '+r.sales+' 盘')+btn('pickdish:'+k,G.career.staff[e.chef]<dishRank(r)?'等级不足':'选用','mint',G.career.staff[e.chef]<dishRank(r))+'</div>').join('');
 panel('course',req[0],'menu',a,true)
}
function honorPage(){
 let c=G.career;
 let a=mgTabs('honors')+'<div class="showcase">'+leagues.map((m,i)=>'<div class="'+(c.wins[i]?'':'emptybadge')+'">'+badge('tier'+i,54)+'<b>'+m.name+' × '+c.wins[i]+'</b></div>').join('')+'</div>';
 if(!c.results.length)a+='<p class="notice">参赛后，这里会记录最近 24 次成绩，包含参赛厨师、作品和对手排名。</p>';
 a+=c.results.map((r,j)=>'<div class="item">'+badge('tier'+r.tier,46)+info('第 '+r.day+' 天 · '+ribbon(r.tier),chefs[r.chef].name+' · '+(r.out?'止步预赛':'第 '+r.rank+' 名'))+btn('result:'+j,'战报')+'</div>').join('');
 const legacy=G.medals-c.wins.reduce((x,y)=>x+y,0);
 if(legacy>0)a+='<div class="sub">另有 '+legacy+' 枚初代寿司祭纪念章。</div>';
 panel('honors','荣誉陈列室','badge,cup',a)
}
function matchRecap(r){
 return '<div class="box visiting '+(r.rank<=3?'prizebox':'')+'">'+badge('tier'+r.tier,49)+info(ribbon(r.tier)+' · '+(r.out?'止步预赛':'第 '+r.rank+' 名'),chefs[r.chef].name+' · 奖金 '+money(r.reward)+' · '+(r.classic?'旧版声望':'活动经验')+' +'+r.fame)+btn('result:0','看战报','mint')+'</div>'
}
function reportPage(j){
 const r=G.career.results[j],m=leagues[r.tier],win=r.rank<=3;
 let a='<div class="box visiting">'+portrait(chefFace(r.chef),56)+info(chefs[r.chef].name+' · '+(r.out?'止步预赛':'第 '+r.rank+' 名'),r.names.map(esc).join('、')+'<br>奖金 '+money(r.reward)+' · '+(r.classic?'旧版声望':'活动经验')+' +'+r.fame)+badge(win?'cup':'tier'+r.tier,62)+'</div>';
 if(r.prelim!==null)a+='<div class="notice">江户前预赛　'+r.prelim+' 分 · '+(r.out?'未达到 88 分晋级线':'晋级创作拼盘决赛')+'</div>';
 if(!r.out){
  a+='<div class="kpis">'+stat('职人表现',r.tech)+stat('作品风味',r.taste)+stat('最终评分',r.score)+'</div>';
  a+='<div class="sub">职人表现占 55%，作品风味占 37%。主题 +'+r.theme+'，特长 +'+r.fit+'，教练 +'+r.coaching+'。同分时店长优先。</div>';
  const table=[{name:r.shop,score:r.score,mine:true},...r.rivals].sort((a,b)=>b.score-a.score);
  a+='<div class="standings">'+table.map((v,i)=>'<div class="row '+(v.mine?'mine':'')+'"><span>'+(i+1)+'　'+esc(v.name)+'</span><b>'+v.score+' 分</b></div>').join('')+'</div>'
 }
 a+='<div class="notice">'+(win?(r.tier<4?'获得'+ribbon(r.tier+1)+'的参赛资格，仍需达到店铺和厨师等级要求。':'你的招牌寿司已获世界赛奖章！'):matchNotes[r.tier])+'</div>';
 a+='<div class="center">'+btn(G.pending?'summary':'honors',G.pending?'返回结算':'返回战绩','mint')+'</div>';
 panel('report',m.title,'badge,cup',a,true)
}
let returnToCourse=false;
function manage(op,i){
 const c=G.career;
 switch(op){
 case 'expand':openPlanner('land');break;
 case 'league':leaguePage();break;
 case 'crew':crewPage();break;
 case 'hire':talentPage();break;
 case 'chief':if(c.staff[i]&&!campAway(i)){c.chief=i;crewPage(true);toast(chefs[i].name+' 担任领班')}break;
 case 'train':trainer(i);serviceRefresh();break;
 case 'event':setupEvent(i);break;
 case 'assign':entryDraft.chef=i;setupEvent(entryDraft.tier,true);break;
 case 'focus':entryDraft.focus=i;setupEvent(entryDraft.tier,true);break;
 case 'course':coursePage(i);break;
 case 'returnEvent':setupEvent(entryDraft.tier,true);break;
 case 'pickdish':entryDraft.dishes[courseIndex]=i;setupEvent(entryDraft.tier,true);break;
 case 'signup':{
  if(!eligible(entryDraft)||entryDraft.day!==meetDate(entryDraft.tier))break;
  c.entry={...entryDraft,dishes:[...entryDraft.dishes]};leaguePage();sound('up');toast('报名成功，第 '+c.entry.day+' 天打烊后揭晓成绩');break
 }
 case 'withdraw':c.entry=null;leaguePage();toast('已撤回本次报名');break;
 case 'develop':{
  const [,f,b]=leagues[entryDraft.tier].courses[courseIndex],fish=f>=0?f:f===-3?7:f===-2?6:b===2?4:0;
  const k=fishOpen(fish)?fish:3;
  returnToCourse=true;cook({fish:k,base:b>=0?b:pairings[k][0],extra:pairings[k][1]});break
 }
 case 'honors':honorPage();break;
 case 'result':reportPage(i);break;
 case 'summary':endPanel();break;
 }
}
