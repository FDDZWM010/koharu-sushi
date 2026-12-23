'use strict';
// The compact menu dispatches the same live actions as the full desk.
const Replay19=(()=>{
 const groups=[
  ['建造','build',[['回转带','planner:belt'],['厨师工位','workpost'],['设置设施','construct19'],['移动设施','build:2'],['店铺外观','build:1'],['扩大店面','planner:land'],['增建楼层','tower']]],
  ['料理','food,0,0,0',[['料理一览','menu19'],['店内菜单','menu'],['研发寿司','cook'],['职人试作','lab18'],['出餐调度','station'],['单点配送','orders']]],
  ['购买','coin',[['筑地鲜鱼店','fish20'],['料理道具','menu19:tools:6'],['寿司食材','market:shop'],['客席道具','seat18'],['候位设施','build:4'],['当季渔获','market:season']]],
  ['顾问室','badge,advisor',[['聘请顾问','advisors'],['委托管理','office'],['职人面试','talent'],['厨师修行','camp']]],
  ['经营','ledger',[['推荐','menu19:recommend'],['寿司比赛','league'],['职人招聘','talent'],['特殊访客','press'],['师傅管理','crew'],['收银台','cash19'],['全国寿司排名','rank19'],['宣传','buzz:ad'],['招揽客人','call'],['扩大店面','planner:land'],['店铺设置','build:1']]],
  ['信息','book',[['顾客图鉴','guests'],['四季手帐','almanac18'],['营业账本','ledger'],['人气评价','press'],['店铺成长','growth'],['经营目标','quest']]],
  ['系统','plan,map',[['游戏设置','settings'],['旋转镜头','camera:pan'],['重置角度','camera:home'],['全景切换','lens'],['老板巡店','view'],['观察师傅','camera:watch'],['展开工具栏','tools19']]]
 ];
 const setup=[['保存','save'],['更改设定','config19'],['游戏说明','help19'],['纪录','ledger']];
 let shell,menuOpen=false;
 const put=(id,text)=>{const v=$(id),s=String(text);if(v.textContent!==s)v.textContent=s};
 function init(){
  shell=document.createElement('div');shell.id='tapeHud19';
  shell.innerHTML=
   '<div class="r19-top">'+
    '<button data-go="pause" id="r19Sky" title="暂停或继续" aria-label="暂停或继续"></button>'+
    '<button data-go="almanac18" id="r19Date" title="查看四季手帐"><b id="r19Year"></b>年<b id="r19Month"></b>月</button>'+
    '<button data-go="speed" title="切换速度" id="r19Clock"><small id="r19Half"></small><b id="r19Time"></b></button>'+
    '<button data-go="ledger" id="r19Money" title="营业账本"></button>'+
    '<button data-go="seat18" id="r19Tokens" title="寿司币与客席道具">'+icon('coin',24)+'<b id="r19Count"></b></button>'+
   '</div>'+
   '<button data-go="view" id="entry23" title="第一人称巡店 · V">'+portrait(15,26)+'<span>老板巡店</span></button>'+
   '<div id="r19Drawer" hidden><div class="r19-stack">'+groups.map(([name,art],i)=>'<button id="r19Cat'+i+'" data-cat="'+i+'" aria-expanded="false">'+icon(art,23)+'<span>'+name+'</span></button>').join('')+'</div>'+
   '<div id="r22Hub">'+[['wishes22','顾客心愿','heart'],['league','寿司比赛','badge,cup'],['talent','职人招聘','talent'],['press','特殊访客','press']].map(([go,label,art],i)=>
    '<button data-go="'+go+'">'+icon(art,26)+'<span><b>'+label+'</b><small id="hint22'+i+'"></small></span></button>').join('')+'</div>'+
   '<div id="staff23Hub">'+[['view','老板巡店','face,15'],['team23','店员心声','badge,staff'],['office','副店长','office'],['council','顾问分工','badge,advisor']].map(([go,label,art],i)=>
   '<button data-go="'+go+'">'+icon(art,26)+'<span><b>'+label+'</b><small id="h23'+i+'"></small></span></button>').join('')+'</div>'+
   '<div id="r19Choices" class="r19-stack" hidden></div></div>'+
   '<div class="r19-bar"><button class="r19-button" id="r19Save" data-go="save">保存</button>'+
    '<button id="r19Moment" data-go="cash19" hidden><span id="r19Who"></span><b id="r19What"></b><span id="r19How"></span><span id="r19Face"></span><i id="r19Progress"></i></button>'+
    '<div id="r19Stats" hidden><button data-go="guests" title="今日接待">'+portrait(0,24)+'<b id="r19Visitors"></b></button><button data-go="seat18" title="客席数量">'+prop('stool',22)+'<b id="r19Plates"></b></button><button data-go="press">店铺人气<b id="r19Fame"></b></button></div>'+
    '<button class="r19-button" id="r19Menu" aria-controls="r19Drawer" aria-expanded="false" data-r19="menu">菜单</button></div>';
  const toggle=document.createElement('button');toggle.id='r19Return';toggle.className='r19-button';toggle.textContent='简洁菜单';
  toggle.hidden=true;toggle.addEventListener('click',()=>{if(view3)switchView();if(!orbit.on)cameraAction('orbit');tools(false)});
  $('hud').appendChild(shell);$('hud').appendChild(toggle);paintIcons(shell);
  shell.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.cat!=null){choices(+b.dataset.cat);return}
   if(b.dataset.r19==='menu'){show(!menuOpen);return}
   const expand=b.dataset.r19==='tools',help=b.dataset.r19==='help';
   if(expand)e.stopPropagation();
   show(false);
   if(expand)tools(true);
   if(help)panel('help19','游戏说明','book',openingHelp()+
    '<p>拖动查看店面，双指缩放。按左上角的季节图案暂停或继续，按时间调整速度。</p>'+
    '<p>师傅在吧台里取料、捏寿司并放上回转带。客人吃完起身，前往入口旁的收银台结账。点收银员可以查看前台和小票。</p>'+
    '<p>选择「老板巡店」进入第一人称。左侧摇杆移动，拖动画面环顾，点店员交谈，也能点客人送茶。电脑按 V 切换视角。</p>'+
    '<p>首笔结账后可以购买道具。选择「工具栏」即可切换视角、安排职人、查看经营目标。</p>'+
    '<div class="wrap">'+btn('settings','设置与存档')+'</div>',true)
  });
  document.addEventListener('pointerdown',e=>{
   if(menuOpen&&!shell.contains(e.target)){show(false);if(e.target===world)e.stopPropagation()}
  },true);
  document.addEventListener('input',e=>{
   const bus=e.target.dataset?.volume19;if(modal!=='config19'||!['music','effects'].includes(bus))return;
   adjust(bus,+e.target.value);put('v19'+bus,amount(bus));save()
  });
  document.addEventListener('keydown',e=>{
   if(menuOpen&&e.key==='Escape'){e.stopPropagation();e.preventDefault();show(false)}
  },true)
 }
 function tools(on){
  if(on){G.expanded19=true;G.fullDesk=true}else delete G.expanded19;
  hud();fit();save()
 }
 function show(open){
  menuOpen=open;
  if(open){$('r19Moment').hidden=true;hint22()}
  $('entry23').hidden=open||Build20.active();
  $('r19Drawer').hidden=$('r19Stats').hidden=!open;
  $('r19Choices').hidden=true;
  $('r19Drawer').dataset.sub='no';
  for(const b of shell.querySelectorAll('button[data-cat]'))b.setAttribute('aria-expanded','false');
  $('r19Menu').setAttribute('aria-expanded',String(open));
  put('r19Menu',open?'返回':'菜单');
  const save=$('r19Save');
  if(open){save.removeAttribute('data-go');save.dataset.r19='tools'}
  else{delete save.dataset.r19;save.dataset.go='save'}
  put('r19Save',open?'工具栏':'保存')
 }
 function hint22(){
  const waiting=waiting22();
  put('hint220',waiting.length?waiting.length+' 位等餐':'已满足 '+G.stats.hits+' 位');
  put('hint221',leagueStatus22());
  put('hint222',G.talent.list.length?G.talent.list.length+' 人待面试':'查看团队');
  put('hint223',pressHint22());
  put('h230','第一人称');
  put('h231',Team23.status());
  put('h232',deputyStatus23());
  put('h233',councilStatus23())
 }
 function choices(i){
  if(i===0){show(false);action('construct19');return}
  const col=$('r19Choices'),same=!col.hidden&&col.dataset.cat===String(i);
  col.dataset.cat=String(i);col.hidden=same;
  for(const b of shell.querySelectorAll('button[data-cat]'))b.setAttribute('aria-expanded',String(!same&&+b.dataset.cat===i));
  $('r19Drawer').dataset.sub=same?'no':'yes';
  $('r19Stats').hidden=!same;
  if(same)return;
  const actions=i===6&&G.opening17===5?setup:groups[i][2];
  col.innerHTML=actions.map(([name,action])=>{
   if(action==='help19')return '<button data-r19="help">'+name+'</button>';
   if(action==='tools19')return '<button data-r19="tools">'+name+'</button>';
   if(action==='camera:pan')name=orbit.pan?'拖动旋转':'拖动平移';
   return '<button data-go="'+action+'">'+name+'</button>'
  }).join('');
  col.scrollTop=0;
  const root=$('r19Drawer');
  col.style.marginTop=clamp($('r19Cat'+i).offsetTop||0,0,Math.max(0,root.clientHeight-col.offsetHeight))+'px';
 }
 function update(){
  const visible=replayLayout19()&&!G.pending&&!placement&&!inLesson();
  if(!visible&&!shell)return;
  if(!shell)init();
  const compact=visible&&(!G.expanded19||Build20.active())&&!view3&&orbit.on;
  document.body.classList.toggle('replay19',compact);
  $('r19Return').hidden=!visible||compact;
  shell.hidden=!compact;
  if(menuOpen&&(!compact||modal))show(false);
  if(!compact)return;
  $('entry23').hidden=menuOpen||Build20.active();
  const opening=G.opening17===5;
  shell.classList.toggle('opening19',opening);
  const shopLocked=opening&&G.day===1&&!G.stats.cashBills19;
  $('r19Cat2').hidden=shopLocked;
  $('r19Tokens').hidden=shopLocked&&!G.tokens18;
  $('r19Cat3').hidden=opening&&!councilSlots();
  const t=(opening?30*Math.floor(G.elapsed/DAY*20):Math.floor(G.elapsed/DAY*600))+660,hr=Math.floor(t/60);
  const d=Almanac18.label().match(/(\d+)年(\d+)月/);
  put('r19Year',d?.[1]??1);put('r19Month',d?.[2]??4);
  put('r19Half',hr<12?'上午':'下午');put('r19Time',(hr%12||(opening?0:12))+':'+String(t%60).padStart(2,'0'));
  $('r19Clock').setAttribute('aria-label','当前 '+mult+' 倍速，点按切换速度');
  const sky=paused?'pause':t>=1080?'moon':opening&&season()==='春'?'sakura':'sun';
  if($('r19Sky').dataset.sky!==sky){
   $('r19Sky').dataset.sky=sky;
   $('r19Sky').innerHTML=paused?'▶':sky==='sakura'?'':icon(sky,30);
   paintIcons($('r19Sky'))
  }
  put('r19Money',money(G.cash));put('r19Count',G.tokens18);
  if(!menuOpen)moment();else hint22();
  put('r19Visitors',G.stats.guests);put('r19Plates',seats.length);put('r19Fame',fame())
 }
 function moment(){
  const g=guests.find(g=>g.state==='checkout')||
   guests.find(g=>g.state==='eat'&&g.mealAt!=null&&simTime-g.mealAt<2.8)||
   waiting22().find(v=>ticketOf(v)&&matches(G.recipes[ticketOf(v).recipe],v.id));
  const el=$('r19Moment');el.hidden=!g;if(!g)return;
  const pay=g.state==='checkout',face=dinerFace(g.id);
  el.dataset.go=pay?'cash19':'profile:'+g.id;
  const order=g.state==='wait'?ticketOf(g):null;
  put('r19Who',dinerName(g.id));put('r19What',order?fishNames[G.recipes[order.recipe].fish]:pay?'结账中':g.act==='happy'?'满意':'用餐');
  put('r19How',order?wishStage22(order):pay?money(g.tip):g.count+' 盘');
  if($('r19Face').dataset.id!==String(face)){
   $('r19Face').dataset.id=String(face);
   $('r19Face').innerHTML=portrait(face,24);paintIcons($('r19Face'))
  }
  const portion=order?(order.step==='prep'?(G.service.jobs?.[order.cook]?.ticket===order.id?G.service.jobs[order.cook].progress*.74:0):order.step==='ready'?.65:.85):pay?1-g.checkoutLeft/(g.span19||2.8):1-g.timer/(g.mealLength||4);
  $('r19Progress').style.width=clamp(portion*100,0,100)+'%'
 }
 function machine(B,p,t){
  B.at(0,0,0,0,()=>{
   modelProp(B,p,t);
   const coat=p.slot%2?'#ecece2':'#50c836',trim=p.slot%2?'#b7c1c4':'#2a9934';
   B.box(0,1.168,-.02,.892,.035,.59,coat);
   for(const s of [-1,1]){
    B.box(s*.445,.617,-.008,.04,1.107,.555,coat);
    B.box(s*.404,.619,.28,.058,1.051,.043,trim);
    for(let i=0;i<4;i++)B.box(s*.468,.15+.03*i,-.035,.007,.013,.258,'#455147')
   }
   B.box(0,.612,-.305,.903,1.104,.03,coat);
   B.box(0,.108,.304,.81,.064,.042,trim);
   B.box(0,.468,.304,.787,.105,.023,coat)
  },.84)
 }
 // The full entry wall is cut away, leaving a small tiled gate.
 function entry(B,scene){
  const dark='#1b213b',edge='#344a71',eave='#52668b',wood='#70402c',gold='#f6b951',paper='#f9dfa1';
  const cloth=['#375786','#d85375','#33806d'][scene.curtain]||edge;
  B.at(8,0,0,0,()=>{
   B.box(0,.019,-.06,2.84,.06,.4,wood);
   B.box(0,.028,-.36,1.65,.035,.61,gold);
   B.box(0,.052,-.36,1.52,.018,.49,'#cc3838');
   for(const side of [-1,1]){
    const x=side*1.23;
    B.box(x,.72,0,.67,1.44,.17,wood);
    B.box(x,.88,-.09,.57,.86,.04,paper);
    for(const k of [-1,0,1])B.box(x+k*.144,.88,-.12,.025,.86,.04,wood);
    B.box(x,.88,-.118,.57,.036,.04,wood);
    for(const dx of [-.33,.33]){
     B.box(x+dx,.74,0,.098,1.48,.251,dark);
     B.box(x+dx,.22,0,.108,.074,.277,gold)
    }
   }
   B.box(1.552,.738,.554,.158,1.47,1.11,paper);
   for(const y of [.08,.192,1.368])B.box(1.552,y,.554,.19,.126,1.11,wood);
   B.box(1.552,.716,1.064,.213,1.432,.128,wood);
   B.rod(1.62,.835,.512,1.69,.835,.512,.328,wood,16);
   B.rod(1.69,.835,.512,1.716,.835,.512,.285,dark,16);
   for(let i=-2;i<=2;i++)B.box(1.725,.835,.512+i*.102,.035,.51-.048*Math.abs(i),.035,wood);
   B.box(1.552,1.493,.596,.381,.155,1.318,dark);
   B.box(1.552,1.599,.596,.378,.088,1.318,edge);
   for(let i=0;i<5;i++)B.box(1.552,1.663,.47+i*.169,.378,.06,.066,eave);
   B.box(0,1.41,0,3.35,.14,.32,wood);
   for(let k=-2;k<=2;k++){
    B.box(.347*k,1.071,-.162,.323,.608,.071,cloth);
    B.box(.347*k,.826,-.207,.314,.036,.014,paper);
    B.box(.347*k,1.179,-.208,.131,.112,.017,paper)
   }
   B.box(0,1.49,0,3.66,.096,.93,dark);
   for(let j=-1;j<=1;j+=2)B.pose(0,1.58,.22*j,0,-.29*j,0,()=>{
    B.box(0,0,0,3.72,.119,.486,edge);
    for(let k=-10;k<=10;k++)B.box(k*.172,.078,0,.06,.061,.49,eave)
   });
   B.box(0,1.723,0,3.85,.13,.14,dark);
   B.box(0,1.793,0,3.83,.04,.074,eave)
  })
 }
 // Old saves inferred a row from adjacent tiles. An explicit turn keeps
 // the chosen front even when the next segment is facing the other way.
 function partition(B,p,all){
  const {x,z,type}=p,screen=type==='screen';
  const beside=(v,dx,dz)=>all.find(a=>a.type===type&&a.x===v.x+dx&&a.z===v.z+dz);
  const direction=v=>v.turn??(beside(v,0,1)||beside(v,0,-1)?1:0);
  const turn=direction(p),dx=[1,0,-1,0][turn],dz=[0,-1,0,1][turn];
  const joins=side=>{
   const n=beside(p,dx*side,dz*side);
   return n&&direction(n)===turn?1:0
  };
  const left=joins(-1),right=joins(1);
  B.at(x,0,z,turn*Math.PI/2,()=>B.cache('r19:'+type+':'+left+right,()=>{
   const ends=[-1,1];
   B.shade(0,0,screen?-.048:0,.577,screen?.206:.217,.24);
   if(!screen){
    // A continuous glazed trough. Only exposed ends need a return lip.
    B.box(0,.022,0,1,.044,.268,'#a48a69');
    B.box(0,.177,0,1,.292,.302,'#fffff5');
    B.box(0,.304,0,1,.018,.314,'#e0d9c5');
    B.box(0,.333,0,1,.045,.33,'#fffff3');
    B.box(0,.357,0,1,.016,.269,'#5b482a');
    for(const s of ends)if(!(s<0?left:right))B.box(.483*s,.356,0,.034,.02,.326,'#fffdef');
    B.box(0,.398,0,1,.075,.269,'#347936');
    for(let i=0;i<5;i++){
     const u=(i-2)*.19,h=.437+[0,.009,.014,.003,-.002][i];
     B.ball(u,h,0,.123,.108,.16,i%2?'#50b73a':'#5bc53c',7,4);
     for(const side of ends)B.ball(u+.027*side,h-.031,.098*side,.092,.067,.063,
      (i+side)%3?'#399a35':'#4aac32',5,3);
    }
    return
   }
   const wood='#814a2c',cedar='#b87b42',light='#deac62',dark='#453939';
   // Infill, sill and a genuinely open lattice above the hinoki boards.
   B.box(0,.233,0,1,.355,.057,'#ffe5ac');
   B.box(0,.059,0,1,.064,.104,wood);
   B.box(0,.103,0,1,.025,.085,light);
   B.box(0,.377,0,1,.025,.085,light);
   B.box(0,.414,0,1,.05,.104,wood);
   B.box(0,.629,0,1,.044,.111,cedar);
   for(let j=-4;j<=4;j++)B.box(j*.091,.524,0,.033,.177,.052,light);
   // Two halves make a single post at a straight join. Different facing
   // segments, including returning corners, keep independent full posts.
   for(const side of ends){
    const shared=side<0?left:right,w=shared?.045:.074,u=side*(.5-w*.5);
    B.box(u,.329,0,w,.658,.134,wood);
    B.box(u,.346,.068,w*.57,.566,.011,light);
    B.box(u,.038,0,w,.076,.166,dark);
    B.box(u,.619,0,w,.048,.147,wood)
   }
   // A ridge cap, two roof slopes and raised ribs cast a dark eave.
   B.box(0,.656,0,1,.036,.174,'#373238');
   for(const side of ends)B.pose(0,.684,side*.061,0,side*.245,0,()=>{
    B.box(0,0,0,1,.038,.134,'#51515a');
    for(let j=-4;j<=4;j++)B.box(j/9,.024,0,.043,.024,.136,'#797879')
   });
   B.box(0,.726,0,1,.034,.059,'#393c44');
   B.box(0,.745,0,1,.011,.041,'#85847e');
   // The back has a gravel bed and jointed bamboo. Each leaf is folded
   // around a midrib so it remains solid in the walk-through camera.
   B.box(0,.02,-.134,1,.04,.185,'#b3aba2');
   B.box(0,.044,-.135,1,.019,.155,'#f7f6e8');
   function leaf(u,h,d,a,yaw,length,width){
    B.pose(u,h,d,yaw,0,a,()=>{
     const base=[0,0,0],tip=[length,-width*.67,0],l=[length*.45,width,0],r=[length*.45,-width,0],
      spine=[length*.46,0,width*.53],back=[length*.46,0,-width*.53];
     B.tri(base,r,spine,'#32882f');B.tri(spine,r,tip,'#4ba636');
     B.tri(base,spine,l,'#70be37');B.tri(l,spine,tip,'#95cf48');
     B.tri(base,back,r,'#287639');B.tri(back,tip,r,'#369134');
     B.tri(base,l,back,'#5eae33');B.tri(l,tip,back,'#71bc38')
    })
   }
   for(let j=-1;j<=1;j++){
    const u=j*.291,h=[.828,.961,.869][j+1],d=-.161+j*.012;
    B.cyl(u,h*.5+.026,d,.024,h-.052,.024,'#5caa2b',6);
    for(let i=0;i<3;i++){
     const y=h-.06-i*.274;
     B.cyl(u,y,d,.03,.024,.03,'#257037',5);
     B.cyl(u,y+.018,d,.028,.016,.028,'#b0d44d',5);
     for(const side of ends){
      const a=i*.77+j*.68+side*.43;
      leaf(u,y,d,side*.28+.38*Math.sin(a),side>0?.23:Math.PI-.33,.154,.041);
      if(!i)leaf(u,y+.014,d,.37+.24*Math.sin(a),side>0?.76:Math.PI-.87,.148,.049)
     }
     leaf(u,y,d,-.58,1.24+.46*j,.151,.042)
    }
   }
  }))
 }
 const amount=bus=>Number.isInteger(G.settings19?.[bus])?clamp(G.settings19[bus],0,5):5;
 const volume=bus=>amount(bus)/5;
 function adjust(bus,n){
  if(!Number.isFinite(n))return;
  G.settings19={...G.settings19,[bus]:clamp(Math.round(n),0,5)};
  if(amount(bus)){audioOn=true;unlockAudio()}
  if(bus==='effects')sound('tap');else note(659,.26,.026,'triangle',0,'music')
 }
 function config(code){
  if(G.opening17!==5||G.pending)return;
  const [,key,n]=code.split(':'),setting=G.settings19;
  if(key==='fine'){
   G.settings19={...setting,fine:n==='1'};fit()
  }else if(key==='pace'){
   G.pace=mult=n==='1'?2:1
  }else if(key==='music'||key==='effects')adjust(key,amount(key)+Number(n));
  const fine=!!G.settings19?.fine,fast=mult>1;
  const pair=(label,name,a,b,left)=>{
   const pick=(v,txt,current='')=>'<button data-go="config19:'+name+':'+v+'" '+current+'>'+txt+'</button>';
   return '<div class="r19-choice"><span>'+label+'</span>'+pick(+!left,'◀','aria-label="切换'+label+'"')+
    pick(1,a,'aria-pressed="'+left+'"')+pick(0,b,'aria-pressed="'+!left+'"')+pick(+!left,'▶','aria-label="切换'+label+'"')+'</div>'
  };
  const slider=(name,label)=>'<div class="r19-volume"><label for="adj19'+name+'">'+label+'<output id="v19'+name+'">'+amount(name)+'</output></label>'+
   '<button data-go="config19:'+name+':-1" aria-label="调低'+label+'">⊖</button>'+
   '<input type="range" id="adj19'+name+'" min="0" max="5" step="1" value="'+amount(name)+'" data-volume19="'+name+'">'+
   '<button data-go="config19:'+name+':1" aria-label="调高'+label+'">⊕</button></div>';
  const help={fine:'画质优先显示更精细的画面。速度优先降低绘制负担。',pace:'当前 '+mult+' 倍速。回到店内点时间，还可切换半速和四倍速。',music:'调节店内播放的音乐音量。',effects:'调节收银、招揽客人和按键音量。'};
  panel('config19','设定','book','<section class="m19retro settings19"><div class="m19paper">'+
   pair('画面','fine','画质优先','速度优先',fine)+pair('速度','pace','高速','普通',fast)+
   slider('music','音乐')+slider('effects','音效')+'</div><div class="r19-hint">'+
   (help[key]||'选择画面和游戏速度，调节音乐与音效。')+'</div><div class="m19bar">'+
   '<button data-go="settings">更多设置</button><button data-go="close">返回</button></div></section>',true);
  save()
 }
 return {hud:update,entry,partition,machine,volume,config}
})();
