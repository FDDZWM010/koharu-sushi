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
 panel('crew','职人名册','badge,staff',Team23.mini()+a+leagueMini22(),false,keep)
}
function leagueStatus22(){
 const n=leagueMeet22();
 if(!n)return '查看赛程';
 const days=n.day-G.day;
 if(!days)return n.entered?'今晚出赛':'今晚截止';
 return (days===1?'明晚':days+'天后')+(n.entered?'出赛':'开赛')
}
function leagueWhen22(d){
 return d===G.day?'今天打烊':d===G.day+1?'明天打烊':'第 '+d+' 天 · 还有 '+(d-G.day)+' 天'
}
function leagueMini22(){
 const n=leagueMeet22(),e=G.career.entry;
 if(!n)return '';
 const line=e?chefs[e.chef].name+' 已报名':n.day===G.day?'今晚截止':'可提前报名';
 return '<div class="league22mini">'+badge('tier'+n.tier,41)+info(ribbon(n.tier)+' · '+leagues[n.tier].title,leagueWhen22(n.day)+' · '+line)+(G.pending?'':btn('league','大赛','mint'))+'</div>'
}
function leaguePage(){
 const c=G.career,entry=c.entry;
 let a=mgTabs('league');
 if(entry){
  a+='<div class="league22ticket">'+portrait(chefFace(entry.chef),47)+info('已报名 · '+leagues[entry.tier].title,leagueWhen22(entry.day)+' · '+chefs[entry.chef].name+' · '+approaches[entry.focus]+'<br>'+entry.dishes.map(i=>esc(G.recipes[i].name)).join('、'))+btn('event:'+entry.tier,'调整','mint')+'</div>';
 }else{
  a+='<div class="league22ticket">'+badge('cup',42)+info('第 '+G.day+' 天 · '+season()+'季　店铺 Lv.'+level(),'报名免费，开店首日就能选人备赛。每次限报一场，打烊后评审，前三名可晋级。')+'</div>'
 }
 a+=leagues.map((m,i)=>{
  const lock=meetLock(i),selected=entry?.tier===i,when=meetDate(i),jury=juryFor22(i,when);
  const deadline=lock?'<span class="red">'+lock+'</span>':(when===G.day?'今晚报名截止':leagueWhen22(when))+' · '+jury.place;
  const label='店铺 Lv.'+m.shop+' · 厨师 Lv.'+chefGradeLv(m.lev)+' · '+m.when;
  return '<div class="item event league22event '+(selected?'visiting':'')+'">'+badge('tier'+i,49)+info(ribbon(i)+' · '+m.title+(c.wins[i]?' <em class="tag">前三 × '+c.wins[i]+'</em>':''),deadline+'<br>'+label+'<br>'+m.theme+' · 冠军 '+money(m.prize))+btn('event:'+i,selected?'修改':lock?'条件':'报名',selected?'mint':lock?'':'primary')+'</div>'
 }).join('');
 a+='<div class="sub league22foot">游戏赛历每季 7 天，每年 28 天。各场评委轮换，报名可在打烊前撤回。入围前三获得奖金和名气，所有参赛厨师都能积累经验。店铺季榜另行评选。</div>';
 panel('league','寿司大赛','badge,cup',a+Rank19.mini()+Almanac18.mini())
}
function chefLock22(t,i){
 return !G.career.staff[i]?'未在职':Lab18.chef()===i?'试作中':campAway(i)?'外出修行':G.career.staff[i]<leagues[t].lev?'等级不足':''
}
function menuOptions22(e,j){
 const jury=juryFor22(e.tier,e.day),prelim=e.tier===4&&!j;
 return G.recipes.map((r,k)=>{
  const valid=canPlate(e.tier,j,k)&&!e.dishes.some((d,n)=>n!==j&&k===d);
  if(!valid)return null;
  const match=!prelim&&jury.match(r),allowed=G.career.staff[e.chef]>=dishRank(r);
  const special=!prelim&&chefs[e.chef]?.special===r.base;
  const popularity=e.tier===0?6*Math.min(1,r.sales/15):e.tier<4?3*Math.min(1,r.sales/25):0;
  const style=e.tier===4&&j>0?(r.extra===4?3:0)+(j===2&&G.recipes[e.dishes[1]]?.base!==r.base?3:0):0;
  return {k,r,allowed,match,special,points:r.taste*.37+popularity+style+(special?2:0)+(match?2:0)}
 }).filter(Boolean).sort((a,b)=>b.allowed-a.allowed||b.points-a.points)
}
// Assemble a reversible sample for this chef only. Reserve original dishes
// for the final before filling the easier qualifying round.
function suggest22(e){
 if(chefLock22(e.tier,e.chef))return;
 const order=e.tier===4?[1,2,0]:e.dishes.map((_,i)=>i);
 e.dishes.fill(-1);
 for(const j of order){
  const top=menuOptions22(e,j)[0];
  if(top?.allowed)e.dishes[j]=top.k
 }
 if(!eligible(e))return toast('已填入可用作品，缺少的菜品可在选菜时研发');
 const choices=approaches.map((_,focus)=>{
  const test=evaluation({...e,focus});
  return {focus,value:test.prelim!==null&&test.prelim<88?test.prelim-100:test.score}
 });
 e.focus=choices.sort((a,b)=>b.value-a.value)[0].focus
}
function forecast22(e){
 if(!eligible(e))return '';
 const ev=evaluation(e),pred=placing22(e,ev);
 const third=pred.rivals.map(v=>v.score).sort((a,b)=>b-a)[2];
 const forecast=pred.out?'预赛还差 '+(88-ev.prelim)+' 分':(e.tier===4?'决赛 ':'')+ev.score+' 分 · 暂列第 '+pred.rank+' 名';
 const gap=pred.out?'提高刀工、卫生和预赛握寿司的风味':pred.reward?'预计奖金 '+money(pred.reward):'距前三差 '+(third-ev.score)+' 分';
 return '<div class="league22forecast">'+info((e.tier===4?'预赛 '+ev.prelim+' / 88 · ':'')+forecast,gap+' · 本场评委 +'+ev.guestPoints+' / 3<br>按当前厨艺和销量试算，打烊时确定成绩。')+'</div>'
}
function setupEvent(i,keep=false){
 const m=leagues[i],c=G.career,lock=meetLock(i);
 if(!keep){
  const saved=c.entry?.tier===i?c.entry:null,chef=c.staff.findIndex((n,j)=>!chefLock22(i,j));
  entryDraft=saved?{...saved,dishes:[...saved.dishes]}:{tier:i,day:meetDate(i),chef,focus:0,dishes:m.courses.map(()=>-1)};
 }
 let e=entryDraft;
 const jury=juryFor22(i,e.day),min=chefGradeLv(m.lev);
 let a='<div class="row">'+btn('league','赛历')+'<b>'+(lock?'最早第 '+e.day+' 天':leagueWhen22(e.day))+'</b>'+btn('crew','厨师')+'</div>';
 a+='<div class="notice"><b>'+m.theme+' · 冠军 '+money(m.prize)+'</b><p>'+m.note+'</p><div class="sub">'+matchNotes[i]+'</div></div>';
 if(lock){
  a+='<div class="box">'+badge('tier'+i,55)+info('晋级条件','前一级进入前三 · 店铺 Lv.'+m.shop+' · 厨师 Lv.'+min+'<br>还需'+lock)+btn('event:'+(i-1),'上一级','mint')+'</div>';
  return panel('event',m.title,'badge,tier'+i,a);
 }
 a+='<div class="league22jury"><b>'+jury.place+' · 特邀评委</b><span>'+(i===4?'决赛作品':'作品')+'含'+jury.flavor+' +2 分 · '+approaches[jury.focus]+' +1 分</span></div>';
 a+='<div class="row"><b>选派厨师 · Lv.'+min+' 起</b>'+btn('suggest22','为此人试配','mint',e.chef<0)+'</div><div class="league22roster">';
 a+=chefs.map((h,j)=>{
  if(!c.staff[j])return '';
  const reason=chefLock22(i,j);
  return '<button class="choice '+(j===e.chef?'sel':'')+'" data-go="assign:'+j+'" '+(reason?'disabled':'')+'>'+portrait(chefFace(j),39)+'<span>'+h.name+' · Lv.'+chefLevel(j)+'<small>'+(reason||('擅长'+bases[h.special]))+'</small></span></button>'
 }).join('')+'</div>';
 if(e.chef<0){
  a+='<div class="box">'+info('暂时没有符合条件的厨师','需要在店且厨艺达到 Lv.'+min+'，可在名册进修或安排面试。')+btn('talent','面试','primary')+'</div>';
  return panel('event',m.title,'badge,tier'+i,a)
 }
 a+='<div class="sub league22focus">'+chefs[e.chef].name+' · '+chefSummary(e.chef)+'<br>选择一项赛前特训，该项临场 +12，最高 104。</div>';
 a+='<div class="choices">'+approaches.map((s,j)=>'<button class="choice '+(e.focus===j?'sel':'')+'" data-go="focus:'+j+'">'+s+'</button>').join('')+'</div>';
 for(let j=0;j<m.courses.length;j++){
  const r=G.recipes[e.dishes[j]],reason=!r?'':!canPlate(i,j,e.dishes[j])?'本届需换菜':dishRank(r)>c.staff[e.chef]?'厨师等级不足':'';
  a+='<div class="item course">'+(r?food(r,45):badge('tier'+i,37))+info(m.courses[j][0],r?esc(r.name)+' · 需 Lv.'+dishNeed(r)+' · 风味 '+r.taste+(reason?' <span class="red">'+reason+'</span>':''):'从菜谱选一道，可现场研发')+btn('course:'+j,r?'更换':'选菜','mint')+'</div>';
 }
 const ready=eligible(e);
 a+=forecast22(e);
 if(c.entry&&c.entry.tier!==i)a+='<div class="sub red">确认后将取消第 '+c.entry.day+' 天的'+leagues[c.entry.tier].title+'。</div>';
 a+='<div class="row"><div class="fill sub">'+(ready?'前三获冠军奖金的 100%、70%、45%。':'每道菜都要符合厨师等级和赛事要求。')+'</div>'+(c.entry?.tier===i?btn('withdraw','撤回'):'')+btn('signup',c.entry?(c.entry.tier===i?'保存报名':'替换原报名'):'确认报名','primary',!ready)+'</div>';
 panel('event',m.title,'badge,tier'+i,a,false,keep)
}
function coursePage(j){
 courseIndex=j;const e=entryDraft,m=leagues[e.tier],req=m.courses[j];
 const options=menuOptions22(e,j);
 let a='<div class="row">'+btn('returnEvent','返回报名')+btn('develop','研发新菜','primary')+'</div>';
 a+='<div class="notice">'+m.note+' 每道作品只可选一次，无需上架。'+(e.tier===4&&j>0?'决赛请用自己研发的配方。':'')+'</div>';
 if(!options.length)a+='<p>还没有符合条件的菜品。可以先研发，再回到报名页。</p>';
 a+=options.map(({r,k,match,special,allowed})=>'<div class="item">'+food(r,50)+info(esc(r.name)+(match?' <em class="tag">评委喜爱</em>':''),'需 Lv.'+dishNeed(r)+' · '+Menu19.label(r)+'<br>风味 '+r.taste+' · 已售 '+r.sales+' 盘'+(special?' · 厨师特长':''))+btn('pickdish:'+k,allowed?'选用':'等级不足','mint',!allowed)+'</div>').join('');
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
 if(r.craftXP!==undefined)a+='<div class="league22jury"><b>'+juryFor22(r.tier,r.day).place+' · '+approaches[r.focus]+'</b><span>厨艺经验 +'+r.craftXP+' · 名气 +'+r.publicity+'</span></div>';
 if(r.prelim!==null)a+='<div class="notice">江户前预赛　'+r.prelim+' 分 · '+(r.out?'未达到 88 分晋级线':'晋级创作拼盘决赛')+'</div>';
 if(!r.out){
  a+='<div class="kpis">'+stat('职人表现',r.tech)+stat('作品风味',r.taste)+stat('最终评分',r.score)+'</div>';
  a+='<div class="sub">职人表现占 55%，作品风味占 37%。主题 +'+r.theme+'，特长 +'+r.fit+'，教练 +'+r.coaching+(r.guestPoints===undefined?'':'，本场评委 +'+r.guestPoints)+'。同分时店长优先。</div>';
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
 case 'assign':if(!chefLock22(entryDraft.tier,i)){entryDraft.chef=i;setupEvent(entryDraft.tier,true)}break;
 case 'suggest22':suggest22(entryDraft);setupEvent(entryDraft.tier,true);break;
 case 'focus':entryDraft.focus=i;setupEvent(entryDraft.tier,true);break;
 case 'course':coursePage(i);break;
 case 'returnEvent':setupEvent(entryDraft.tier,true);break;
 case 'pickdish':entryDraft.dishes[courseIndex]=i;setupEvent(entryDraft.tier,true);break;
 case 'signup':{
  if(!eligible(entryDraft)||entryDraft.day!==meetDate(entryDraft.tier))break;
  c.entry={...entryDraft,league22:true,dishes:[...entryDraft.dishes]};leaguePage();sound('up');toast('报名成功，第 '+c.entry.day+' 天打烊后揭晓成绩');break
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
