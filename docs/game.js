'use strict';
// A partial network response is not a corrupt save. Stop before attaching
// pagehide, input or autosave listeners until every dependency is available.
if(window.KoharuBoot?.stopped||typeof Patrol23==='undefined'||typeof Team23==='undefined'||typeof deputyStatus23!=='function'||typeof councilStatus23!=='function'||typeof Economy21==='undefined'||typeof Build20==='undefined'||typeof Extend20==='undefined'||typeof Chef20==='undefined'||typeof Site20==='undefined'||typeof Icons20==='undefined'||typeof recipesMigrate!=='function'||typeof Lab18==='undefined'||typeof Register18==='undefined'||typeof Seats18==='undefined'||typeof Almanac18==='undefined'||typeof Rank19==='undefined'||typeof Guest19==='undefined'||typeof Cash19==='undefined'||typeof Replay19==='undefined'||typeof Menu19==='undefined'){
 window.KoharuBoot?.failed();
 throw new Error('Incomplete game files')
}
const filmStart=window.location?.hash==='#play=video'||/(?:^|[?&])play=video(?:&|$)/.test(window.location?.search||'');
const keyName=filmStart?'koharu.sushi.film.19':'koharu.sushi.v9.growth';
let storageOK=true,audioOn=false,audio=null,songStep=0,viewTimer,restoring;
let keys={},drag=null,pad={x:0,y:0};
const touches=new Map();let pinch=null;
function resetKeys(){keys={};drag=null;touches.clear();pinch=null;pad={x:0,y:0};$('pad').firstElementChild.style.transform='none'}
function snapshot(){return JSON.stringify({G,tower:towerSave(),guests,belt,spawnIn,uid,simTime,plates:plates.map(p=>[p.a,G.recipes.indexOf(p.r),p.age||0,p.zone,p.maker??null]),audioOn})}
function save(){
 if(window.KoharuBoot?.stopped||officeRunning||offlineRun||practiceReturn)return false;
 if(G?.office)G.office.last=G.office.on&&G.office.flags.away&&!G.pending&&!paused&&!placement&&!modal&&!Build20.active()?Date.now():0;
 try{localStorage.setItem(keyName,snapshot());storageOK=true}catch(e){storageOK=false}
 return storageOK
}
function valid(s){
 if(!s||!s.G||![4,5,6,7,8,9].includes(s.G.version)||!Array.isArray(s.guests)||s.guests.length>64||!Array.isArray(s.plates)||s.plates.length>320)return false;
 const g=s.G,ix=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
 if(g.payable21!=null&&(!Number.isSafeInteger(g.payable21)||g.payable21<0))return false;
 if(g.pricing21!=null&&g.pricing21!==true)return false;
 if(g.stats?.exitPay21!=null&&(!Number.isSafeInteger(g.stats.exitPay21)||g.stats.exitPay21<0))return false;
 if(g.screenSupply20!=null&&(!Number.isSafeInteger(g.screenSupply20)||g.screenSupply20<0))return false;
 if(g.fish20!=null&&(!Number.isSafeInteger(g.fish20.period)||!ix(g.fish20.left,4)))return false;
 // Pre-release v4 saves predate the editable sign and separate curtain color.
 if(g.version===4){g.shopName??='小春寿司';g.curtain??=g.theme}
 if(!Team23.valid(g)||!Almanac18.valid(g))return false;
 if(!Market.accept(g)||!Receipts17.valid(g,s))return false;
 if(!Rank19.valid(g)||!Guest19.valid(g)||!Lab18.valid(s)||!Cash19.valid(s)||!Menu19.check(g))return false;
 if(!Object.keys(newShop()).every(k=>Object.hasOwn(g,k))||!ix(g.seatCount,15)||g.seatCount<4||!ix(g.theme,3)||!ix(g.today,10))return false;
 if(typeof g.shopName!=='string'||!g.shopName.trim()||g.shopName.length>6||!ix(g.curtain,3))return false;
 if(![g.day,g.cash,g.rep,g.elapsed,s.simTime,s.uid,s.spawnIn,s.belt].every(Number.isFinite)||g.elapsed<0||g.elapsed>DAY||g.day<1||g.rep<0)return false;
 // Early advisor contracts were saved before the five style counters existed.
 // Backfill only missing counters, keeping any recorded team and contracts.
 if(g.version===8&&g.council&&typeof g.council==='object'){
  g.council.progress??=Array(5).fill(0);
  g.council.announced??=Array(5).fill(0)
 }
 if(g.version===8&&g.office?.flags&&g.office.flags.upstairs==null)g.office.flags.upstairs=false;
 const stage=g.version===4?0:g.career?.stage;
 if(!ix(stage,3)||(g.version>=5&&!validCareer(g,ix))||(g.version>=6&&!validateGridEstate(g.estate)))return false;
 if(!Object.entries(g.props).every(([i,t])=>ix(+i,g.version>=6?fixtures(g.estate.bounds).length:18+4*stage)&&Object.hasOwn(facilities,t))||g.book.length!==24||!Array.isArray(g.skins)||!Array.isArray(g.claimed))return false;
 if(!Array.isArray(g.recipes)||!g.recipes.length||g.recipes.length>156||!g.recipes.some(r=>r.active)||!g.recipes.every(r=>ix(r.fish,10)&&ix(r.base,3)&&Menu19.valid(r)&&typeof r.name==='string'&&[r.price,r.cost,r.fair,r.sales,r.taste].every(Number.isFinite)))return false;
 if(g.version<7&&Array.isArray(g.history))for(let rec of [...g.history,g.stats])Object.assign(rec,newFigures());
 if(g.version===6&&analyzeFloor(g.estate.bounds,g.estate.route,g.seatCount).error)return false;
 if(g.version>=7&&!serviceValid(g,s,ix))return false;
 if(g.version>=8&&(!towerValid(g,s,ix)||!pressValid(g,s)||!hrValid(g)||!officeValid(g)||!councilValid(g)||!talentValid(g)||!buzzValid(g)))return false;
 if(!Array.isArray(g.history)||![...g.history,g.stats].every(v=>Object.keys(dayStats()).every(key=>key==='top'?typeof v.top==='object'&&v.top&&Object.entries(v.top).every(([k,n])=>ix(+k,g.recipes.length)&&Number.isFinite(n)):Number.isFinite(v[key]))&&(v.day==null||Number.isFinite(v.day))))return false;
 if(g.version===9&&!growthValid(g))return false;
 if(!streetValid(s,ix))return false;
 if(!g.book.every(b=>Number.isFinite(b.visits)&&Number.isFinite(b.hearts)))return false;
 return s.plates.every(p=>ix(p[1],g.recipes.length)&&Number.isFinite(p[0]))&&s.guests.every(v=>ix(v.id,g.version>=8?58:24)&&(!s.tower?.index||!invitedGuest(v.id))&&(g.version>=6?ix(v.si,44):ix(v.si,g.seatCount)||(ix(v.si,14+4*stage)&&v.si>=14))&&[v.uid,v.x,v.z,v.wait,v.timer,v.count,v.tip].every(Number.isFinite)&&Array.isArray(v.path)&&v.path.every(a=>Array.isArray(a)&&a.every(Number.isFinite)));
}
function restore(s){
 if(!valid(s))throw Error('bad save');
 floorNo=0;annex=[null];G=s.G;G.tokens18??=0;if(G.version===4){G.career=careerStart(G);G.version=5}
 const legacy=G.version<7;
 if(G.version<6)G.estate=estateStart(G.career.stage);
 if(legacy)initialService();
 if(G.version<8){setFloor();startCity()}
 if(G.version<9)growthStart(G);
 guests=s.guests;uid=s.uid;simTime=s.simTime;spawnIn=s.spawnIn;belt=s.belt;
 plates=s.plates.map(([a,i,age,zone=0,maker=null])=>({a,r:G.recipes[i],age:age||0,zone,maker}));fx=[];audioOn=!!s.audioOn;
 if(legacy){
  allZones()[0].phase=belt;
  if(!G.recipes.some(r=>r.active&&dishRank(r)<=Math.max(...allZones()[0].crew.map(i=>G.career.staff[i])))){
   if(active().length>=maxDishes())active().at(-1).active=false;
   G.recipes[0].active=true
  }
  reseat(false);
  if(G.career.entry&&!eligible(G.career.entry)){
   const e=G.career.entry;
   const j=G.career.staff.findIndex(lv=>lv>=leagues[e.tier].lev&&e.dishes.every(k=>lv>=dishRank(G.recipes[k])));
   if(j>=0)e.chef=j;else {G.career.entry=null;toast('原参赛厨师等级不足，请重新报名')}
  }
 }
 else {
  setFloor();loadTower(s);
  if(guests.some(g=>!seats[g.si]))throw Error('invalid seat');
  resetCamera()
 }
 if(!G.street){freshStreet();G.guideOffer=true}
 Menu19.start(true);Economy21.migrate();migrateParcels();migrateWishes22();onLevels(()=>{dockLegacyPosts();Cash19.init()})
}
function startFresh(){floorNo=0;annex=[null];G=newShop();G.tokens18=0;G.lesson=0;G.gentle=true;G.version=6;G.career=careerStart(G);G.estate=actualEstate();initialService();Menu19.start();Cash19.init();Islands17.furnish(5);Menu19.layout(G.opening17);G.cash=Economy21.opening;G.pricing21=true;G.tokens18=0;setFloor();startCity();growthStart(G,true);simTime=0;belt=0;uid=0;startScene();resetCamera()}
function spend(n){if(G.cash<n){toast('资金不足，还差 '+money(n-G.cash));return false}G.cash-=n;G.stats.invest+=n;return true}
function bonus(n){G.cash+=n;G.stats.bonus+=n;sound('up');toast('奖励到账　+'+money(n))}
function unlockAudio(){
 if(!audioOn)return;
 try{
  if(!audio||audio.state==='closed')audio=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended'||audio.state==='interrupted')audio.resume().catch(()=>{})
 }catch(e){audioOn=false}
}
function note(hz,d=.12,vol=.025,type='sine',delay=0,bus='effects'){
 if(G?.opening17===5){vol*=Replay19.volume(bus);if(vol<=0)return}
 if(!audioOn||!audio||audio.state!=='running'||document.hidden)return;
 const osc=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime+delay;
 osc.type=type;osc.frequency.value=hz;gain.gain.setValueAtTime(.0001,at);gain.gain.linearRampToValueAtTime(vol,at+.014);gain.gain.exponentialRampToValueAtTime(.0001,at+d);
 osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+d+.03)
}
function sound(kind){
 if(offlineRun||officeRunning)return;
 if(!audioOn)return;
 if(kind==='sale'){note(1046,.24,.017);note(1318,.18,.01,'sine',.065)}
 else if(kind==='up')[523,659,784,1046].forEach((f,i)=>note(f,.35,.05,'triangle',i*.08));
 else if(kind==='call'){note(1175,1,.07);note(1760,.55,.03,'sine',.03)}
 else note(735,.11,.022,'triangle')
}
const song=[76,79,81,0,79,76,74,0,72,74,76,79,74,0,0,0,69,72,74,76,79,0,76,74,72,69,67,0,69,0,0,0,76,79,81,84,83,79,76,0,74,72,74,76,79,0,74,0,69,72,76,79,74,0,72,69,67,69,72,0,72,0,0,0];
setInterval(()=>{
 if(!audioOn||!audio||audio.state!=='running'||paused||document.hidden)return;
 const k=songStep++%song.length,f=song[k],hz=n=>440*2**((n-69)/12);
 if(k%4===0)note(hz([48,52,50,43,45,48,41,43,48,52,50,43,45,41,43,48][k>>2]),.87,.04,'triangle',0,'music');
 if(k%4===2)note(hz([67,65,64,62][(k>>2)%4]),.35,.013,'sine',0,'music');
 if(f)note(hz(f),.51,.028,'triangle',0,'music')
},240);
dispatch=(type,msg)=>{
 if(offlineRun||officeRunning)return;
 if(type==='close'){save();endPanel();sound('up')}
 else if(type==='up'){toast(msg);sound('up')}
 else if(type==='sale'&&msg)sound('sale')
};
function switchView(){
 view3=!view3;resetKeys();clearTimeout(viewTimer);$('walkHelp').hidden=true;
 if(view3)Patrol23.enter();
 Patrol23.sync();Replay19.hud();viewLabel();fit();hud();drawTime=-1
}
function rememberName(){draft.custom=$('dishname').value.trim()}
function action(code){
 if(inLesson()){
  const [prefix,op,i]=code.split(':');if(prefix==='learn')lessonAction(op,+i);
  return
 }
 if(code.startsWith('camera:'))return cameraAction(code.slice(7));
 if(code==='fullDesk'){G.fullDesk=true;hud();fit();save();return}
 if(code==='simpleDesk'){delete G.fullDesk;dismiss();hud();fit();save();return}
 if(code==='smallGoal'){
  const j=nextFirstJob();
  const content=j?'<div class="box">'+portrait(chefFace(0),48)+info(j[1],j[2])+'</div>':'<div class="box">开店任务都完成了！去看看今天的奖励吧。</div>';
  panel('smallGoal','春树的开店小贴士','quest',content+'<div class="row">'+btn('quest','所有目标')+btn(j?j[3]:'quest',j?j[4]:'领取奖励','mint')+'</div>',true);return
 }
 if(code==='practice'){startPractice();return}
 if(code==='later'){delete G.guideOffer;hud();save();return}
 if(offlineRun){if(code==='backNow')endAway(true);return}
 if(Build20.action(code))return;
 if(modal==='planning')return planAction(code);
 if(code.startsWith('team23')){Team23.action(code);hud();save();return}
 if(code.startsWith('patrol:')){Patrol23.command(code);hud();return}
 if(code.startsWith('tower')){towerAction(code);save();hud();return}
 if(code.startsWith('hr')){hrAction(code);save();hud();return}
 if(code.startsWith('office')){officeAction(code);save();hud();return}
 if(code.startsWith('insight')){insightAction(code);save();hud();return}
 if(code==='advisors'||code.startsWith('council')){councilAction(code);save();hud();return}
 if(code.startsWith('press')){pressAction(code);save();hud();return}
 if(code.startsWith('buzz')){buzzAction(code);save();hud();return}
 if(code.startsWith('talent')){talentAction(code);save();hud();return}
 if(code.startsWith('camp')){campAction(code);if(code.startsWith('campStart:')){onLevels(()=>{serviceRefresh();resetOrders()})}save();hud();return}
 if(code.startsWith('config19'))return Replay19.config(code);
 if(code.startsWith('lab18')){Lab18.action(code);hud();save();return}
 if(code.startsWith('menu19')){Menu19.action(code);hud();save();return}
 if(code.startsWith('construct19'))return construct19(code);
 if(code.startsWith('rank19'))return Rank19.page(code.split(':')[1]);
 if(code.startsWith('cash19')){Cash19.action(code);hud();save();return}
 if(code.startsWith('seat18')){Seats18.action(code);hud();save();return}
 if(code.startsWith('almanac18')){Almanac18.action(code);hud();save();return}
 if(code==='receipt17'||code.startsWith('receipt17:'))return Receipts17.page(code.includes(':')?+code.split(':')[1]:-1);
 if(code.startsWith('rail17:')){Rail17.action(code);hud();save();return}
 if(code.startsWith('market:')){Market.action(code);save();hud();return}
 if(code.startsWith('lounge')){loungeAction(code);save();hud();return}
 if(serviceAction(code)){hud();save();return}
 const [op,id,value]=code.split(':'),i=+id;
 let g=guests.find(v=>v.id===selectedGuest);
 switch(op){
 case 'close':if(returnToCourse&&modal==='cook'){coursePage(courseIndex);break}dismiss();break;
 case 'pause':paused=!paused;break;
 case 'speed':mult=mult===4?.5:mult*2;G.pace=mult;break;
 case 'view':switchView();break;
 case 'call':
  if(G.cooldown>0)return toast(G.rush>0?'客人正在赶来！':'稍等一下，铃声还在回荡');
  if(G.elapsed>DAY-15)return toast('快打烊了，明天再招揽吧');
  G.cooldown=has('drum')?28:36;G.rush=16;spawnIn=0;G.stats.invited++;sound('call');toast('欢迎光临！16 秒内客人加快进店');break;
 case 'settings':settings();break;
 case 'phone':appHelp();break;
 case 'showroom':showroom(id);break;
 case 'prepare':preparePocket();break;
 case 'lens':centerLens();break;
 case 'shareSave':shareGame();break;
 case 'save':toast(save()?'进度已保存在此浏览器':'自动保存不可用，请导出存档');break;
 case 'sound':audioOn=!audioOn;unlockAudio();sound('up');settings();break;
 case 'full':
  try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).then(settings).catch(()=>toast('当前浏览器不支持全屏'))}catch{toast('当前浏览器不支持全屏')}break;
 case 'export':exportGame();break;
 case 'import':$('import').click();break;
 case 'reset':panel('reset','重新开店','build','<p>这会清除当前的经营进度，回到第一天。需要保留记录时，请先导出存档。</p><div class="row">'+btn('settings','取消')+btn('new','确定重新开始','primary')+'</div>',true);break;
 case 'new':case 'load':
  if(op==='new')startFresh();
  else {
   const before=snapshot();
   try{
    restore(restoring);
    if(!valid(JSON.parse(snapshot())))throw Error('incompatible');
    restoring=null;unlockAudio()
   }catch{
    restore(JSON.parse(before));restoring=null;settings();
    toast('导入失败，已保留原来的店铺');return
   }
  }
  Object.assign(orbit,shopAngle);watchId=null;paused=false;mult=defaultPace();if(view3)switchView();magnify=1;pan=panY=0;drawLesson();dismiss();fit();save();break;
 case 'ledger':ledger();break;
 case 'menu':menu();break;
 case 'cook':cook();break;
 case 'mix':{
  rememberName();let t={...draft,[id]:+value};draft={...makeRecipe(t.fish,t.base,t.extra),custom:draft.custom};kitchen(true);break
 }
 case 'price':
  rememberName();draft.price=clamp(draft.price+i,Math.ceil((draft.cost+10)/10)*10,Math.round(draft.fair*.17)*10);
  if(modal==='edit')editing(edited,true);else kitchen(true);break;
 case 'edit':
  if(returnToCourse){if(!canPlate(entryDraft.tier,courseIndex,i)||entryDraft.dishes.some((d,n)=>n!==courseIndex&&i===d))return toast('这道菜不符合本轮条件，或已被选用');
   returnToCourse=false;entryDraft.dishes[courseIndex]=i;setupEvent(entryDraft.tier,true);break}
  editing(i);break;
 case 'create':{
  rememberName();if(!fishOpen(draft.fish))return toast('还未解锁这种食材');if(returnToCourse){let k=G.recipes.push(draft)-1,ok=canPlate(entryDraft.tier,courseIndex,k);G.recipes.pop();if(!ok)return toast('不符合本轮参赛要求，请调整配方')}
  if(!spend(recipeCost(draft)))return;
  draft.mode=2;draft.active=active().length<maxDishes();draft.name=draft.custom||draft.name;delete draft.custom;
  G.recipes.push(draft);if(draft.active)stock(draft);sound('up');if(returnToCourse){returnToCourse=false;entryDraft.dishes[courseIndex]=G.recipes.length-1;setupEvent(entryDraft.tier,true);toast('新品已加入参赛单');break}menu();toast(draft.active?'新品已上架，看看客人爱不爱吃！':'研发成功！下架一道菜即可换上新品');break
 }
 case 'update':rememberName();G.recipes[edited].price=draft.price;G.recipes[edited].name=draft.custom||draft.name;menu();toast('菜品已更新');break;
 case 'toggle':{
  let r=G.recipes[i];if(r.active&&active().length===1)return toast('至少保留一道在售寿司');
  if(!r.active&&active().length>=maxDishes())return toast('最多上架 '+maxDishes()+' 道，请先下架一道');
  r.active=!r.active;
  if(!levelReadyEverywhere()){r.active=!r.active;return toast('每层至少保留一道在岗厨师会做的料理')}
  stock(r);
  menu(true);break
 }
 case 'workpost':openPosts(id==null?undefined:+id);break;
 case 'planner':openPlanner(id||'land',parcels[value]?+value:undefined);break;
 case 'build':if(i===4)loungePage();else if(i===3)openPlanner('land');else build(i||0);break;
 case 'buy':place(id);break;
 case 'move':place(G.props[i],i);break;
 case 'cancel':finishPlace(-1);break;
 case 'sell':{
  let [n,c]=facilities[G.props[i]];
  panel('sell','回收设施','build','<div class="center">'+prop(G.props[i],70)+'回收'+n+'，返还 '+money(c/2)+'。</div><div class="row">'+btn('build:2','取消')+btn('sellok:'+i,'确定回收','primary')+'</div>',true);break
 }
 case 'sellok':{const q=furnishRemove(i);if(!q.ok)toast(q.error);build(2);break}
 case 'seat':if(canBuyStool()&&spend(seatCost())){G.seatCount++;G.builds++;reseat(false);build(0,true);toast('吧台已增加一席');sound('up')}break;
 case 'rename':{
  let name=$('shopname').value.trim();if(!name)return toast('请先写下店名');
  G.shopName=name;dismiss();sound('up');toast('新招牌挂好啦！');break
 }
 case 'curtain':G.curtain=i;dismiss();toast('暖帘已换好');break;
 case 'skin':if(!G.skins.includes(i)){if(!spend(i*i*12500))return;G.skins.push(i)}G.theme=i;G.curtain=i;dismiss();toast('换上了「'+themes[i]+'」');break;
 case 'stamps':stampBook();break;
 case 'guests':guestBook();break;
 case 'wishes22':wishesBoard22();break;
 case 'wishCook22':cook(wishes(i));break;
 case 'profile':profile(i);break;
 case 'wish':cook(wishes(selectedGuest));break;
 case 'invite':
  G.preferred=selectedGuest;dismiss();toast('下次有空位时，'+neighbours[selectedGuest]+' 会来光顾');break;
 case 'tea':
  if(!g||g.tea||!['wait','in','eat'].includes(g.state))return;
  offerTea(g);dismiss();toast(dinerName(g.id)+' 收到热茶，心情变好啦！');break;
 case 'serve':{
  if(!g||g.state!=='wait')return;
  const k=G.recipes.findIndex(r=>isCustom(r)&&matches(r,g.id)&&affordable22(r,g)&&kitchens(r).length);
  if(k<0||!placeTicket(g,k,true))return toast('请先检查单点菜单和厨师等级');
  dismiss();toast('已交给合格厨师，客人离店时一起结算');break
 }
 case 'growth':growthPage(id);break;
 case 'focusDay':if(!G.pending&&G.elapsed<DAY/2&&[0,1,2].includes(i)){G.growth.focus=i;growthPage('today',true)}break;
 case 'quest':quests();break;
 case 'claim':{
  if(i===-1){if(G.daily||objective()[1]<objective()[2])return;G.daily=true;bonus(1200)}
  else {const t=tasks()[i];if(G.claimed.includes(i)||t[2]<t[3])return;G.claimed.push(i);bonus(t[4])}
  quests(true);break
 }
 case 'next':if(G.pace===.5&&G.gentle&&G.day===1)G.pace=mult=1;nextDay();paused=false;dismiss();fit();toast(G.career.entry?.day===G.day?'今天参加'+ribbon(G.career.entry.tier)+'，打烊后公布排名！':'今天流行'+fishNames[trend()]+'，每盘多赚 '+money(50)+'！');break
 default:manage(op,i);break
 }
 hud();save();
}
function stock(r){
 onLevels(()=>{serviceRefresh();campCheck();
 if(isCommon(r))for(const i of kitchens(r))prioritizeDish(i,r);
 });
}
$('import').addEventListener('change',async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return;
 try{
  if(f.size>2000000)throw Error();let s=JSON.parse(await f.text());if(!valid(s))throw Error();
  restoring=s;panel('load','导入存档','book','<p>用第 '+s.G.day+' 天的存档替换当前进度？余额 '+money(s.G.cash)+'</p><div class="row">'+btn('settings','取消')+btn('load','确定导入','primary')+'</div>',true);
 }catch{toast('存档无法读取，请选择本游戏导出的 JSON 文件')}
});
document.body.addEventListener('click',e=>{
 const b=e.target.closest('[data-go]');if(b&&!b.disabled){unlockAudio();sound('tap');action(b.dataset.go)}
 else if(e.target===$('shade')&&!G.pending)dismiss()
});
function point(e){
 const r=world.getBoundingClientRect();
 return {x:(e.clientX-r.left)*world.width/r.width/topDensity,y:(e.clientY-r.top)*world.height/r.height/topDensity}
}
function atSlot(p){
 let d=20,index=-1;
 slots.forEach((s,i)=>{
  let r=Math.hypot(p.x-offsetX-px(s.x),p.y-offsetY-py(s.z)+10);
  if(r<d){d=r;index=i}
 });return index
}
function pick(p){
 return hit.filter(o=>(o.uid>0||o.cookId!=null)&&Math.hypot(p.x-o.x,p.y-o.y)<o.r*1.25).sort((a,b)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(p.x-b.x,p.y-b.y))[0]
}
function worldClick(p){
 if(Build20.active())return Build20.pick(p);
 if(inLesson()){
  const g=guests[0];
  if(G.lesson===1&&G.waitForMe&&Math.hypot(p.x-offsetX-240,p.y-offsetY+56)<46)lessonAction('greet');
  if(G.lesson===2&&g){
   const h=hit.find(v=>v.uid===g.uid);
   if(h&&Math.hypot(p.x-h.x,p.y-h.y)<Math.max(24,h.r*1.65))lessonAction('tea')
  }
  return
 }
 if(placement){let i=atSlot(p);if(i>=0)finishPlace(i);else toast('点一下绿色的加号');return}
 let o=pick(p),g=o&&guests.find(v=>v.uid===o.uid);
 if(view3&&Patrol23.tap(o))return;
 if(orbiting()&&o?.passer)return streetCall(o.passer.x,o.passer.y-18);
 if(orbiting()&&o?.prop||o?.prop?.type==='till'){
  if(o.prop.type==='stool')Seats18.page(o.prop.si);else if(o.prop.type==='till')Cash19.page();else if(isLounge(o.prop.type))loungeAction('loungeSpot:'+o.prop.slot);else showroom(o.prop.type);
  return
 }
 if(o?.cookId!=null){openPosts(o.cookId);return}

 if(g){profile(g.id);return}
 if(o?.uid>=900000){ordersPage();return}
 if(o?.uid>=800000){stationPage(o.uid-800000);return}
 if(o?.uid>=740000){action('talent');return}
 if(o?.uid>=500000){loungeAction('loungeGuest:'+o.uid);return}
 const closeCook=hit.filter(h=>h.uid<0&&Math.hypot(h.x-p.x,h.y-p.y)<h.r).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0];
 if(closeCook){openPosts(-1-closeCook.uid);return}
 if(orbiting())return orbitTap(p);
 if(!view3){
  let x=p.x-offsetX,y=p.y-offsetY;
  if(floorNo===0&&y<0&&streetCall(x,y))return;
  if(x>255&&x<385&&y<44&&y>=4){build(1);return}
  const sign=lotSigns().find(v=>Math.hypot(x-v.x,y-v.y)<17);
  if(sign){openPlanner('land',sign.i);return}
  let a=Math.floor((x-64)/32),b=Math.floor((y+15-102)/20);
  const parcel=plotIndex(a,Math.floor((y-102)/20));
  if(parcel>=0&&!containsPlot(G.estate.bounds.mask,parcel)){openPlanner('land',parcel);return}
  const found=floorPlan.parts.findIndex(p=>p.route.some(v=>v[0]===a&&v[1]===b));
  if(found>=0){stationPage(found);return}
  const insideZone=floorPlan.parts.findIndex(part=>postArea(part).inside.has(at(a,b)));
  if(insideZone>=0){const chef=zoneCrew(insideZone)[0];if(chef!=null)openPosts(chef);else stationPage(insideZone);return}
  for(let [i,k] of Object.entries(G.props)){
   let s=slots[i];if(Math.abs(x-px(s.x))<17&&y<py(s.z)+3&&y>py(s.z)-37){if(k==='till')Cash19.page();else if(isLounge(k))loungeAction('loungeSpot:'+i);else showroom(k);return}
  }
 }
}
// Pinch around the world point between the two fingers. Finishing a
// pinch or losing capture must never tap a guest or buy a decoration.
function pinchPair(){
 const [a,b]=touches.values();
 return {clientX:(a.x+b.x)/2,clientY:(a.y+b.y)/2,span:Math.max(4,Math.hypot(a.x-b.x,a.y-b.y))}
}
function lensAt(amount,center,anchor){
 const before=anchor||point(center);
 const ax=anchor?anchor.x:before.x-offsetX,ay=anchor?anchor.y:before.y-offsetY;
 magnify=clamp(amount,minLens,handset()?2.6:1.92);
 fit();const after=point(center);
 setPan(pan+after.x-offsetX-ax,panY+after.y-offsetY-ay)
}
world.addEventListener('pointerdown',e=>{
 if(modal||e.button>0||Build20.blocked())return;
 unlockAudio();
 if(e.pointerType==='touch'&&!view3&&!inLesson()){
  if(touches.size>=2)return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size===2){
   if(Build20.active())Build20.cancelDrag();
   world.setPointerCapture(e.pointerId);
   const pair=pinchPair(),anchor=point(pair);
   pinch=orbiting()?{zoom:orbit.zoom,span:pair.span,anchor:orbitPoint(anchor)}:{zoom:magnify,span:pair.span,x:anchor.x-offsetX,y:anchor.y-offsetY};
   drag=null;return
  }
 }
 if(drag)return;
 world.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};
 if(Build20.active())Build20.down(point(e),e)
});
world.addEventListener('pointermove',e=>{
 if(touches.has(e.pointerId)){
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&touches.size===2){
   const pair=pinchPair();if(orbiting())orbitZoom(pinch.zoom*pair.span/pinch.span,point(pair),pinch.anchor);
   else lensAt(pinch.zoom*pair.span/pinch.span,pair,pinch);return
  }
 }
 let p=point(e);
 if(placement)hoverSlot=atSlot(p);
 if(!drag&&Build20.active()){Build20.hover(p);world.style.cursor='crosshair';return}
 if(!drag&&orbiting()){world.style.cursor=pick(p)?'pointer':orbit.pan?'move':'grab';return}
 if(!drag){world.style.cursor=placement||pick(p)||hit.some(h=>h.uid<0&&Math.hypot(h.x-p.x,h.y-p.y)<h.r)||inLesson()&&G.lesson===1&&G.waitForMe||!view3&&!floorNo&&G.street.people.some(v=>v.mode==='walk'&&Math.hypot(v.x+offsetX-p.x,v.y+offsetY-p.y-18)<23)||(!view3&&lotSigns().some(v=>Math.hypot(p.x-offsetX-v.x,p.y-offsetY-v.y)<17))?'pointer':view3?'grab':'default';return}
 if(inLesson()||e.pointerId!==drag.id)return;
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.moved+=Math.hypot(dx,dy);
 const w=world.clientWidth,h=world.clientHeight;
 if(view3){if(drag.moved>3)Patrol23.stop();cam.yaw+=dx/w*3.2;cam.pitch=clamp(cam.pitch-dy/h*1.6,-.61,.61)}
 else if(Build20.active())Build20.drag(p,dx,dy,e);
 else if(orbiting())orbitMove(dx,dy,e.shiftKey);
 else setPan(pan+dx*world.width/w/topDensity,panY+dy*world.height/h/topDensity)
});
function finishPointer(e){
 if(touches.delete(e.pointerId)&&pinch){
  pinch=null;drag=null;
  // The remaining finger can continue to pan, but no tap is emitted.
  for(const [id,p] of touches)drag={id,x:p.x,y:p.y,moved:10};
  return
 }
 if(!drag||drag.id!==e.pointerId)return;
 const tap=drag.moved<9&&e.type==='pointerup'&&!modal;drag=null;
 if(tap)worldClick(point(e));else if(Build20.active())Build20.release(e)
}
for(const t of ['pointerup','pointercancel','lostpointercapture'])world.addEventListener(t,finishPointer);
world.addEventListener('wheel',e=>{
 if(inLesson()||view3||modal)return;
 e.preventDefault();if(orbiting())orbitZoom(orbit.zoom*Math.exp(-e.deltaY*.0011),point(e));else lensAt(magnify-e.deltaY*.001,e)
},{passive:false});
world.addEventListener('contextmenu',e=>{if(Build20.active()){e.preventDefault();Build20.back()}});
const joy=$('pad');
function steer(e){
 let r=joy.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width*.35),y=(e.clientY-r.top-r.height/2)/(r.height*.35),len=Math.max(1,Math.hypot(x,y));pad={x:x/len,y:y/len};
 joy.firstElementChild.style.transform='translate('+pad.x*34+'px,'+pad.y*34+'px)'
}
joy.onpointerdown=e=>{Patrol23.stop();joy.setPointerCapture(e.pointerId);steer(e)};
joy.onpointermove=e=>{if(joy.hasPointerCapture(e.pointerId))steer(e)};
joy.onpointercancel=joy.onpointerup=joy.onlostpointercapture=()=>{pad={x:0,y:0};joy.firstElementChild.style.transform='none'};
window.addEventListener('keydown',e=>{
 if(offlineRun||inLesson())return;
 if(Build20.active()){Build20.key(e);return}
 if(modal==='planning'){planKey(e);return}
 if(e.key==='Escape'){if(modal&&!G.pending)dismiss();else if(placement)finishPlace(-1);else if(watchId!=null)cameraAction('hide');else if(view3&&!modal)switchView();else if(orbiting())cameraAction('orbit');return}
 if(modal||placement||e.ctrlKey||e.metaKey||e.altKey)return;
 if(['Space','KeyV','KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();
 if(view3&&e.code==='KeyE'){e.preventDefault();if(!e.repeat)Patrol23.interact();return}
 if(view3&&['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.code))Patrol23.stop();
 if(view3&&e.code==='KeyC'){if(!e.repeat)action('patrol:find');return}
 if(!e.repeat&&['KeyR','KeyC','KeyQ','KeyE'].includes(e.code)){
  cameraAction(({KeyR:'orbit',KeyC:'watch',KeyQ:'left',KeyE:'right'})[e.code]);return
 }
 keys[e.code]=true;
 if(!e.repeat&&e.code==='Space')action('pause');
 if(!e.repeat&&e.code==='KeyV')switchView();
});
window.addEventListener('keyup',e=>delete keys[e.code]);
window.addEventListener('blur',resetKeys);
function refitGame(){
 if(window.KoharuBoot&&!window.KoharuBoot.done)return;
 resetKeys();fit();hud();
 if(plot){plot.hover=null;plot.dirty=true;drawPlan(performance.now(),true)}
}
window.addEventListener('resize',refitGame);
window.addEventListener('orientationchange',()=>setTimeout(refitGame,240));
window.addEventListener('pageshow',e=>{
 if(!e.persisted)return;
 last=performance.now();refitGame();resumeAway()
});
window.addEventListener('touchend',()=>{if(audioOn&&audio?.state!=='running')unlockAudio()},{passive:true});
window.addEventListener('pagehide',()=>{if(!document.hidden)save()});
document.addEventListener('visibilitychange',()=>{resetKeys();if(document.hidden)save();else{refitGame();resumeAway();if(audioOn&&audio)unlockAudio()}last=performance.now()});
function movement(dt,s){
 let x=(+!!keys.KeyD)-(+!!keys.KeyA)+pad.x,z=(+!!(keys.KeyW||keys.ArrowUp))-(+!!(keys.KeyS||keys.ArrowDown))-pad.y;
 cam.yaw+=dt*2*((+!!keys.ArrowRight)-(+!!keys.ArrowLeft));
 const co=Math.cos(cam.yaw),si=Math.sin(cam.yaw),speed=dt*(keys.ShiftLeft||keys.ShiftRight?3.45:2.14)/Math.max(1,Math.hypot(x,z));
 if(x||z)walkMove(cam,(co*x+si*z)*speed,(si*x-co*z)*speed,s)
}
let last=performance.now(),uiTimer=0,drawTime=-1;
function frame(now){
 requestAnimationFrame(frame);
 if(document.hidden||offlineRun)return;
 const cameraDelta=clamp((now-last)/1000,0,.85);
 let dt=Math.min(cameraDelta,.15);last=now;
 solidView.measure(now,!modal&&(view3||orbiting()||lessonAngle()));
 if(modal==='planning'){drawPlan(now);return}
 if(inLesson()){
  for(let n=dt;n>0;n-=.04)lessonTick(Math.min(n,.04))
 }else if((!modal||modal==='orders')&&!paused&&!placement&&!Build20.active()){
  let n=dt*mult;
  while(n>0&&!G.pending){let part=Math.min(n,.04);tick(part);n-=part}
  time=simTime;
  for(let f of fx)f.life-=dt*Math.min(mult,2);
  fx=fx.filter(f=>f.life>0);
 }
 uiTimer+=dt;
 if(uiTimer>.35){hud();refreshOrderBoard();uiTimer=0}
 if(view3&&!modal)Patrol23.advance(cameraDelta,scene(time));
 if(orbiting()&&!modal&&!Build20.active())orbitKeyboard(dt);
 if(now-drawTime<(modal?260:view3||orbiting()?30:23))return;
 drawTime=now;
 const s=scene(time);
 if(Build20.active())Build20.prepare(s);
 if(view3||orbiting()||lessonAngle()){
  const camera=view3?cam:lessonAngle()?lessonCamera():orbit;
  hit=walkDraw(ctx,world.width,world.height,camera,s);
  if(view3)Patrol23.scan(s,now);else if(!Build20.active())angledOverlay(camera)
 }else topView(s);
 if(Build20.active())Build20.overlay(now);else{floatText();detailView(s)}
}
try{
 let raw=localStorage.getItem(keyName);
 // Only migrate early stores into the regular slot.
 if(!raw&&!filmStart)raw=localStorage.getItem('koharu.sushi.v8.city')||localStorage.getItem('koharu.sushi.v7')||localStorage.getItem('koharu.sushi.v6')||localStorage.getItem('koharu.sushi.v5')||localStorage.getItem('koharu.sushi.v4');
 if(raw){
  const parsed=JSON.parse(raw);
  if(parsed.G?.estate?.lot?.mask==null)try{localStorage.setItem(keyName+'.beforeGrid',raw)}catch{}
  restore(parsed);
  // An untouched V16 welcome screen has no customers, furniture changes
  // or sales to preserve. Offer the choices there, leaving old saves intact.
  if(G.lesson===0&&G.opening17==null&&G.day===1&&G.totalOrders===0&&!G.builds&&!guests.length&&G.estate.bounds.mask===START_MASK&&!G.estate.bounds.furniture&&G.estate.zones.length===1){
   G.opening17=-1
  }
 }else{startFresh();if(filmStart){delete G.lesson;G.curtain=0;G.pace=1;G.gentle=false;spawnIn=1.8}}
}catch(e){
 if(e instanceof ReferenceError){window.KoharuBoot?.failed();throw e}
 // Keep the previous JSON available for manual recovery, even on a damaged import.
 try{const bad=localStorage.getItem(keyName);if(bad)localStorage.setItem(keyName+'.recovery',bad)}catch{}
 startFresh();toast('未能载入上次进度，可在设置中导入备份')
}
function defaultPace(){return [.5,1,2,4].includes(G.pace)?G.pace:G.gentle&&G.day===1?.5:1}
mult=defaultPace();initHud();drawLesson();fit();time=simTime;
if(G.pending)endPanel();
window.KoharuBoot?.ready();
setInterval(()=>{if(!document.hidden)save()},4500);resumeAway();
requestAnimationFrame(frame);

startPocket();
