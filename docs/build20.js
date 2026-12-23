'use strict';
// Grid coordinates refer to the floor in the live shop, never to a second drawing.
const Build20=(()=>{
 let state=null,choice=[0,0],cursor=null,anchor=null,quote=null,turn=0,from=-1,chef,
     pointer=null,warning='',floaters=[],dialog=[],restoreCamera=null,remembered=null;
 const active=()=>!!state;
 const blocked=()=>state==='catalog'||dialog.length>0;
 const fixed=()=>state==='archive'||state==='salad';
 const angle=(slot,base=0)=>Number.isInteger(G.estate.turn20?.[slot])?G.estate.turn20[slot]*Math.PI/2:base;
 const tabs=['环境','设施','内饰'];
 const list=()=>[
  [['belt','旋转运输带',10000],['remove','撤除',0],['kitchen','厨房',15000],
    ...(G.labBuild18!=null||G.lab18||G.day>1?[['lab18','寿司研究台']]:[]),['till','前台',0]],
  [['arcade','胶囊机器'],['soda','自动贩卖机'],['archive','鱼类资料馆'],['salad','自助色拉吧']],
  [['hedge','观叶植物'],['screen','竹子屏风']]
 ];
 const info20={
  belt:'在店内点选起点，再把蓝框延伸到终点。每个新格 100G，旧格不重复收费。转角和座席会自动调整。',
  remove:'点选设备可撤除。要拆运输带，先点起点，再点终点。横切长环能把它拆成两个独立的环。',
  kitchen:'每间厨房容纳一位师傅。选运输带里的空格，旋转操作台，让出餐的一面紧靠运输带。',
  till:'移动前台时要保留通往入口和排队区的通道。点柜台即可查看收银员和结账记录。',
  hedge:'用低矮的绿植划分客席和通道。可旋转、连续摆放，提高临近座席的魅力。',
  screen:'点空格摆一段，再点相邻格接长。撤除可取回屏风，施工费不退。可在「购买」的筑地鲜鱼店进货。'
 };
 // Supply belongs to the shop, not to a particular floor or its boundary.
 const stock=()=>Number.isSafeInteger(G.screenSupply20)&&G.screenSupply20>=0?G.screenSupply20:2;
 function supply(delta){G.screenSupply20=stock()+delta}
 function merchant(buy){
  const {year,month}=Almanac18.date(),period=year*12+month;
  let count=G.fish20?.period===period?G.fish20.left:3;
  const cost=15000;
  if(buy&&count>0&&spend(cost)){
   G.fish20={period,left:--count};supply(1);sound('tap');save()
  }
  const empty=count===0,poor=G.cash<cost;
  panel('fish20','筑地鲜鱼店','coin','<section class="m19retro"><div class="stock20">'+
   '<div><b>品名</b><b>库存</b><b>价格</b></div>'+
   '<button data-go="fish20:buy" '+(empty||poor?'disabled':'')+'><span>竹子屏风</span><b>'+count+'</b><span>'+money(cost)+'</span></button>'+
   '<p>可连续摆放，提升周边座席的魅力。</p><p>持有数　<b>'+stock()+'</b> 个</p>'+
   '<p>每月进货 3 个　·　施工每段 '+money(furnishCost(facilities.screen[1]))+'</p></div></section>'+
   '<div class="row">'+btn('close','返回')+btn('construct19:2:1','去建造','',!stock())+
   btn('fish20:buy',empty?'已售罄':poor?'资金不足':'购买 1 个','mint',empty||poor)+'</div>',true)
 }
 const price=([k,,n])=>n??furnishCost(facilities[k]?.[1]||0);
 function line(text,cost,back='返回',left='',bad=false){
  $('b20msg').textContent=text;$('b20price').textContent=cost==null?'':money(cost);
  $('b20left').textContent=left;$('b20left').disabled=!left;
  $('b20back').textContent=back;$('b20back').disabled=!back;
  $('b20line').disabled=state!=='catalog'&&!cursor;
  $('b20line').classList.toggle('bad',bad);
 }
 function tell(messages){
  dialog=messages.slice();
  const b=$('b20note');b.hidden=!dialog.length;
  if(!b.hidden)b.innerHTML='<strong>'+esc(state==='catalog'?'设施信息':'建造说明')+'</strong><span>'+esc(dialog[0])+'</span><small>小春　'+(dialog.length>1?'▶':'确定')+'</small>'
 }
 function open(mode){
  if(modal)dismiss();if(view3)switchView();
  if(!orbit.on)cameraAction('orbit');
  watchId=null;resetKeys();$('e21land').hidden=true;state=mode;anchor=quote=pointer=null;warning='';floaters=[];
  document.body.classList.add('build20');$('build20').hidden=false;
  $('build20').dataset.menu=mode==='catalog'?'yes':'no';
  $('b20grid').hidden=mode!=='catalog';tell([]);
  $('b20note').onclick=()=>tell(dialog.slice(1));
  $('b20left').onclick=left;$('b20back').onclick=back;
  $('b20line').onclick=()=>state==='catalog'?choose():cursor&&place(cursor);
  hud();fit();drawTime=-1
 }
 function close(){
  if(restoreCamera){Object.assign(orbit,restoreCamera);restoreCamera=null}
  state=null;dialog=[];cursor=quote=anchor=pointer=null;floaters=[];warning='';
  $('build20').hidden=true;document.body.classList.remove('build20');
  resetKeys();hud();fit();drawTime=-1;save()
 }
 function catalog(code='construct19'){
  if(G.pending||inLesson())return;
  const [,tab,idx]=code.split(':');
  const t=list()[+tab]?+tab:0,items=list()[t];
  choice=[t,items[+idx]?+idx:0];
  if(state!=='catalog')open('catalog');
  const grid=$('b20grid');
  grid.innerHTML='<nav role="tablist">'+tabs.map((name,i)=>'<button role="tab" aria-selected="'+(t===i)+'" data-go="construct19:'+i+'">'+name+'</button>').join('')+
   '</nav><article>'+Array.from({length:6},(_,i)=>{
    if(!items[i])return '<div aria-hidden="true"></div>';
    const [k,label]=items[i];
    return '<button aria-label="'+label+'" title="'+label+'" data-item="'+i+'" aria-pressed="'+(i===choice[1])+'"><canvas width="128" height="90"></canvas>'+
     (k==='screen'?'<em>×'+stock()+'</em>':'')+(i===choice[1]?'<i class="m19hand"></i>':'')+'</button>'
   }).join('')+'</article>';
  for(const b of grid.querySelectorAll('button[data-item]')){
   const i=+b.dataset.item;
   Icons20.draw(b.querySelector('canvas'),items[i][0]);
   const select=()=>{
    if(i===choice[1])return;
    const old=grid.querySelector('button[aria-pressed=true]'),hand=grid.querySelector('i.m19hand');
    old?.setAttribute('aria-pressed','false');b.setAttribute('aria-pressed','true');if(hand)b.appendChild(hand);
    choice=[t,i];line(items[i][1],price(items[i])||null,'返回','详情')
   };
   b.onpointerenter=e=>{if(e.pointerType==='mouse'&&e.buttons===0)select()};
   b.onclick=()=>i===choice[1]?choose():select()
  }
  const current=items[choice[1]];
  line(current[1],price(current)||null,'返回','详情')
 }
 function choose(){
  const kind=list()[choice[0]][choice[1]][0];
  start(kind)
 }
 function left(){
  if(blocked()&&dialog.length)return;
  if(state==='catalog'){
   const [k]=list()[choice[0]][choice[1]];
   tell([info20[k]||facilities[k]?.[2]||'点选空格摆放。']);return
  }
  if(!state||!$('b20left').textContent)return;
  turn=(turn+1)%4;refresh()
 }
 function back(){
  if(dialog.length){tell([]);return}
  if(anchor){anchor=null;pointer=null;refresh();return}
  close()
 }
 function action(code){
  if(!replayLayout19()||G.pending)return false;
  if(state){
   if(code.startsWith('construct19'))catalog(code);
   else if(code==='close')back();
   return true
  }
  if(code==='fish20'||code==='fish20:buy'){merchant(code==='fish20:buy');return true}
  if(code==='planner:belt'||code==='planner:rail'||code==='planner'||code==='build:3'||code==='planner:land'||code.startsWith('planner:land:')){
   start(code==='planner:belt'||code==='planner:rail'?'belt':'land');return true
  }
  if(code==='workpost'||code.startsWith('workpost:')){start('kitchen',-1,code.includes(':')?+code.split(':')[1]:undefined);return true}
  if(code.startsWith('buy:')&&facilities[code.slice(4)]){start(code.slice(4));return true}
  if(code.startsWith('move:')&&G.props[+code.slice(5)]){start(G.props[+code.slice(5)],+code.slice(5));return true}
  return false
 }
 function start(k,id=-1,staff){
  if(G.pending||inLesson())return;
  if(k==='screen'&&id<0&&!stock()){
   if(state!=='catalog')catalog('construct19:2:1');
   tell(['竹子屏风已用完。可在「购买」的筑地鲜鱼店补货，也可以撤除已摆的屏风再利用。']);return
  }
  open(k);chef=staff;from=id;
  if(k==='till'&&from<0)from=Number(Object.keys(G.props).find(i=>G.props[i]==='till')??-1);
  turn=k==='kitchen'?Math.max(0,postDirs.indexOf(chef==null?null:cookPost(chef)?.dir)):G.estate.turn20?.[from]??(G.opening17===5?1:0);
  cursor=remembered&&inShop(G.estate.bounds,...remembered)?remembered:[Math.floor(orbit.x),Math.floor(orbit.z)];
  if(k==='land'){landCamera();return}
  if(k==='kitchen'){
   const p=chef==null?null:cookPost(chef);
   if(p)cursor=[p.x,p.z];else cursor=floorPlan.inside.find(t=>!operatorList().some(i=>cookPost(i)&&postKey(cookPost(i))===tileKey(t)))||cursor
  }
  refresh();
  const help=k==='belt'?'belt':k==='remove'||k==='kitchen'?null:'prop';
  if(help&&!G.tips20?.[help]){
   (G.tips20??={})[help]=true;
   tell(help==='belt'?['点一下起点，移动到终点再点一下。手机上也可按住起点，再拖到终点。右下角「中止」可取消这次铺设。','座席会自动出现。空地上框出至少 2 × 2 格，可以另建一圈。把两圈之间的空隙铺满，就能接起来。']:['点空格建造，点「旋转」调整朝向。手机可按住拖动预览，松手放下。竹子屏风可逐格接长。'])
  }
 }
 const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
 const band=()=>state==='belt'||state==='remove';
 const item=([x,z])=>furnishingIndex().inventory.get(at(x,z));
 const room=([x,z])=>inShop(G.estate.bounds,x,z);
 function propQuote([x,z]){
  if(orchard([x,z]))return {error:'这里是店外庭院。'};
  if(from>=0&&Site20.left(from))return {error:'请等施工完毕后再移动'};
  if(state==='till'&&from<0)return {error:'本层没有可以移动的前台'};
  const q=furnishPreview(x,z,state,from);
  if(q.error)return q;
  if(['archive','salad','soda','till'].includes(state)){
   const clear=d=>{
    const a=x+[0,1,0,-1][d],b=z+[1,0,-1,0][d];
    return !furnishDoor(a,b)&&(floorPlan.from.has(at(a,b))||from>=0&&item([a,b])===from)
   };
   if(fixed())turn=(G.opening17===5&&x===5?[1,0,3,2]:[0,1,3,2]).find(clear)??0;
   if(!clear(turn))return {error:fixed()?'请在设施旁留出通道。':'正面需要留出通道，请旋转。'}
  }
  return {...q,cost:q.price}
 }
 function refresh(){
  warning='';quote=null;drawTime=-1;
  if(!cursor)return;
  if(state==='land'){landLine();return}
  if(band()){
   if(anchor){
    quote=Extend20.preview(anchor,cursor,state==='remove');
    if(state==='belt'&&quote.changed.some(orchard))quote.error='这里是店外庭院。'
   }
   else if(state==='remove'){
    const slot=item(cursor);
    if(slot!=null){
     const type=G.props[slot];
     quote={slot,type,error:!facilities[type][1]?'前台只能移动':protectedWall(cursor)?'这里是外墙，无法撤除。':''}
    }else if(!Extend20.has(...cursor))quote={error:'这里没有可以撤除的设施。'}
   }else if(!room(cursor)||protectedWall(cursor)||orchard(cursor))quote={error:'无法在此建造。'}
  }else if(state==='kitchen')quote=Chef20.preview(...cursor,turn,chef);
  else quote=propQuote(cursor);
  update()
 }
 function orchard([x,z]){
  return x<4&&x>=0&&z>=0&&z<16&&protectedWall([4,z])
 }
 function protectedWall([x,z]){
  return G.opening17===5&&x===4&&z>=0&&z<16&&G.props[item([x,z])]==='screen'&&
   Array.from({length:16},(_,i)=>G.props[item([4,i])]).every(k=>k==='screen')
 }
 function update(){
  let msg='',left='',right='返回',cost=quote?.cost,err=warning;
  if(band()){
   if(anchor){
    msg=state==='remove'?'要撤除到哪里？':'要铺设到哪里？';
    if(state==='belt'){right='中止';if(quote?.error&&same(anchor,cursor))cost=0}else cost=null;
    if(!same(anchor,cursor)&&quote?.error&&!err)err=quote.error
   }else if(state==='belt')msg='要从哪里开始铺设旋转运输带？';
   else msg=quote?.type?'撤除「'+facilities[quote.type][0]+'」':quote?.error||'撤除「旋转运输带」'
  }else{
   left=fixed()?'':'旋转';
   msg='地址('+(35-cursor[1])+','+(cursor[0]+20)+')';
   if(quote?.error&&!err)err=quote.error;
   if(state==='kitchen'&&quote?.name&&quote?.ok)msg+='　'+quote.name;
   if(err)cost=null
  }
  if(cost>G.cash)err='资金不足';
  line(err||msg,cost,right,left,!!err)
 }
 function fail(msg){warning=msg||'无法在此建造。';update();return false}
 function seatMap(){
  return new Map(seats.map(([x,z],i)=>[x+','+z,Seats18.stats(i)]))
 }
 function signals(before){
  const now=performance.now();
  floaters=seats.flatMap(([x,z],i)=>{
   const p=before.get(x+','+z),q=Seats18.stats(i);
   const label=q.grade>(p?.grade??0)?'进化':!p?'座席':q.charm>p.charm?'魅力 ↑':null;
   return label?[{x,z,label,at:now}]:[]
  })
 }
 function placed(){
  remembered=cursor;anchor=null;pointer=null;
  sound('tap');hud();save();drawTime=-1
 }
 function place(tile){
  if(!state||blocked()||!tile)return false;
  cursor=tile;refresh();
  if(state==='land')return landPlace();
  if(band()){
   if(!anchor){
    if(quote?.error)return fail(quote.error);
    if(state==='remove'&&quote?.slot!=null){
     const slot=quote.slot,type=quote.type;
     const r=furnishRemove(slot);if(!r.ok)return fail(r.error);
     if(G.estate.turn20)delete G.estate.turn20[slot];
     // Removing an object here is not a sale.
     if(r.refund){G.cash-=r.refund;G.stats.invest+=r.refund}
     Site20.clear(slot);placed();refresh();line('已撤除「'+facilities[type][0]+'」');return true
    }
    anchor=tile;refresh();sound('tap');return true
   }
   if(quote?.error)return fail(quote.error);
   if(quote.cost>G.cash)return fail('资金不足');
   const before=seatMap();
   if(!Extend20.commit(quote))return fail('未能铺设，请重新选择。');
   signals(before);
   placed();refresh();return true
  }
  if(!quote?.ok)return fail(quote?.error);
  if(state==='kitchen'){
   if(!Chef20.commit(quote))return fail('请重新选择厨房位置。');
   placed();close();return true
  }
  const before=seatMap(),q=furnishPlace(...tile,state,from);
  if(!q.ok)return fail(q.error);
  if(fixed())delete G.estate.turn20?.[q.slot];else (G.estate.turn20??={})[q.slot]=turn;
  if(from<0)Site20.start(q.slot);else{Site20.clear(q.slot);if(isLounge(state))loungeReset();if(state==='till')Register18.reseat()}
  placed();
  if(from>=0||state==='lab18'||state==='screen'&&!stock()){close();return true}
  signals(before);
  // Keep the orientation and the construction cursor until the stack is empty.
  quote=null;line('正在建造'+facilities[state][0]+'。',null,'返回',fixed()?'':'旋转');
  return true
 }
 function prepare(s){
  if(!state||blocked()||!cursor||!quote||state==='land')return;
  if(band()){
   if(!anchor||!quote.plan||quote.error)return;
   // The preview uses the installed seating models. Keep upgraded chairs intact.
   const oldSeats=new Map(s.props.filter(p=>p.type==='stool').map(p=>[p.x+','+p.z,p.grade]));
   const f=quote.plan;
   s.zones=f.parts.map((p,i)=>({index:i,t:s.t,tier:s.zones[i]?.tier||1,route:p.route,inside:p.inside,belt:s.zones[i]?.belt||0,people:s.people.filter(o=>o.zone===i)}));
   s.route=f.route;s.inside=f.inside;
   s.props=s.props.filter(p=>p.type!=='stool').concat(f.places.map(([x,z,dir],si)=>({x,z,type:'stool',dir,si,grade:oldSeats.get(x+','+z)||0})));
   s.plates=s.plates.filter(p=>f.route.some(([x,z])=>Math.floor(p.x)===x&&Math.floor(p.z)===z));
   for(const p of s.people){
    if(p.cookId!=null||p.si==null||!['eat','happy','sit'].includes(p.act))continue;
    const dest=f.places[p.si];if(dest)[p.x,p.z,p.dir]=dest
   }
  }else if(state==='kitchen'){
   if(quote.zone>=0&&quote.draw)Chef20.paint(s,quote)
  }else if(quote.ok){
   s.props=s.props.filter(p=>p.slot!==quote.slot);
   s.props.push({x:cursor[0]+.5,z:cursor[1]+.5,type:state,turn,slot:quote.slot})
  }
 }
 function tileAt(p){
  const cellAt=h=>{const q=orbitPoint(p,h);return [Math.floor(q.x),Math.floor(q.z)]};
  // One construction plane: a previewed counter must never change the
  // tile directly under a stationary pointer. The midpoint accepts the
  // centre of the floor and its raised worktop at the home camera angle.
  return cellAt(band()||state==='kitchen'?shopGrid.bench*.5:0)
 }
 function hover(p){
  if(blocked())return;
  const t=tileAt(p);if(!same(t,cursor)){cursor=t;refresh()}
 }
 function pick(p){
  pointer=null;
  if(!blocked())return place(tileAt(p))
 }
 function down(p,e){
  if(blocked())return;
  pointer={a:tileAt(p),x:p.x,y:p.y,when:performance.now(),touch:e.pointerType==='touch',started:false,wasAnchor:!!anchor};
  hover(p)
 }
 function move(p,dx,dy,e){
  if(!pointer||blocked())return;
  const span=Math.hypot(p.x-pointer.x,p.y-pointer.y)*world.clientWidth/world.width;
  if(!pointer.started&&span<8)return;
  if(!pointer.started){
   pointer.started=true;
   pointer.select=band()&&!e.shiftKey&&(!!anchor||!pointer.touch||performance.now()-pointer.when>270);
   if(pointer.select&&!anchor&&room(pointer.a)&&(state!=='remove'||Extend20.has(...pointer.a)))anchor=pointer.a;
   if(!anchor)pointer.select=false;
   if(!band()&&state!=='land'&&pointer.touch&&performance.now()-pointer.when>270)pointer.select=true
  }
  if(pointer.select){cursor=tileAt(p);refresh()}
  else{orbitMove(dx,dy,true);if(!band())hover(p)}
 }
 function cancelDrag(){
  if(pointer?.started&&!pointer.wasAnchor&&pointer.select){anchor=null;refresh()}pointer=null
 }
 function release(e){
  if(!pointer)return;
  if(e.type!=='pointerup'){cancelDrag();return}
  const go=pointer.select;pointer=null;
  if(go&&(anchor||!band()))place(tileAt(point(e)))
 }
 function key(e){
  if(e.ctrlKey||e.metaKey||e.altKey||e.key==='Tab')return;
  const k=e.key;
  if(k==='Escape'){e.preventDefault();back();return}
  if(dialog.length){if(k==='Enter'||k===' '){e.preventDefault();tell(dialog.slice(1))}return}
  const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(state==='catalog'){
   if(k==='Enter'||k===' '){e.preventDefault();choose();return}
   let [t,i]=choice;
   if(k==='q'||k==='e')return catalog('construct19:'+((t+(k==='q'?2:1))%3));
   if(directions[k]){e.preventDefault();const [x,z]=directions[k],n=i+x+z*2;if(n>=0&&n<list()[t].length)catalog('construct19:'+t+':'+n)}
   return
  }
  if(k==='r'||k==='R')return left();
  if(k==='Enter'||k===' '){e.preventDefault();if(!e.repeat)place(cursor);return}
  if(k==='q'||k==='e'){orbit.yaw+=Math.PI/2*(k==='q'?-1:1);orbitUpdate();return}
  if(directions[k]){
   e.preventDefault();
   let [x,z]=directions[k];const a=orbit.yaw,step=state==='land'?16:1;
   const q=Math.round((a-Math.PI/4)/(Math.PI/2))*Math.PI/2;
   cursor=[cursor[0]+step*Math.round(x*Math.cos(q)-z*Math.sin(q)),cursor[1]+step*Math.round(x*Math.sin(q)+z*Math.cos(q))];refresh();
   if(state!=='land'&&(Math.abs(cursor[0]-orbit.x)+Math.abs(cursor[1]-orbit.z)>5)){orbit.x=cursor[0]+.5;orbit.z=cursor[1]+.5;orbitUpdate()}
  }
 }
 // Extra land is an independent shop upgrade. Keep the original ownership,
 // adjacency, storey and rent rules, with the tiles projected into the street.
 function landCamera(){
  restoreCamera={x:orbit.x,z:orbit.z,zoom:orbit.zoom,wide:orbit.wide,yaw:orbit.yaw,tilt:orbit.tilt};
  const b=G.estate.bounds;
  orbit.wide=false;orbit.tilt=.62;orbit.x=(b.left+b.right)/2;orbit.z=Math.min(b.bottom,(b.bottom+16)/2);
  const w=Math.min(64,b.right-b.left+32),h=Math.min(64,b.bottom+16);
  const c=Math.abs(Math.cos(orbit.yaw)),s=Math.abs(Math.sin(orbit.yaw));
  const scale=Math.min(world.width*.94/(w*c+h*s),world.height*.72/((w*s+h*c)*Math.sin(orbit.tilt)));
  orbit.min=Math.min(scale/orbit.base,.2);orbit.zoom=scale/orbit.base;orbit.scale=scale;
  const a=parcels[firstExtension()];cursor=[a.left+8,a.top+8];refresh()
 }
 function landLine(){
  const q=quote=gridQuote(plotIndex(...cursor)),p=q?.p;
  landCard21(q,!!anchor&&plotIndex(...anchor)===q?.i);
  if(!q||q.built||!q.connected){line('选择与店面相邻的空地');return}
  let msg=!q.supported?'请先扩建下一层':!q.qualified?'需 Lv.'+p.lv+' · 菜款 '+money(p.sales):
    q.p.label+'　'+(q.owned?'施工':'购地并扩建')+'　日租 +'+money(q.rental);
  if(anchor&&plotIndex(...anchor)===q.i)msg='再次点选 '+p.label+' 确认扩建';
  line(msg,q.total,anchor?'中止':'返回','',q.total>G.cash)
 }
 function landPlace(){
  if(!quote||quote.built||!quote.connected||!quote.supported||!(quote.room||quote.ready)){anchor=null;landLine();return false}
  if(quote.total>G.cash){anchor=null;line('还差 '+money(quote.total-G.cash),quote.total,'返回','',true);return false}
  if(!anchor||plotIndex(...anchor)!==quote.i){anchor=cursor;landLine();return true}
  const openWing=quote.i===0&&protectedWall([4,0]);
  if(!commitParcel(quote,!quote.owned,true)){line('无法扩建，请检查通道。');return false}
  if(openWing){
   // Open the original garden façade to the newly purchased west wing.
   // Only stock wall cells are removed. User placements retain their slots.
   const b=G.estate.bounds,furniture=furnishingSnapshot();
   const ids=Object.keys(furniture).filter(k=>furniture[k][0]===4&&furniture[k][1]<16&&G.props[k]==='screen');
   for(const k of ids)delete furniture[k];
   const next={...b,furniture},p=analyzeZones(next,allZones(),G.seatCount);
   if(!p.error){for(const k of ids){delete G.props[k];delete G.estate.turn20?.[k]}applyFurnishing(next,p)}
  }
  placed();close();toast('扩建完成　新增 16 × 16 格');return true
 }
 function overlay(now){
  if(!cursor||blocked())return;
  const w=world.width,h=world.height,view=solidView.project(orbit,w,h,false),c=ctx;
  const unit=Math.max(.8,w/world.clientWidth);
  const point=(x,z,y=0)=>view.point(x,y,z).slice(0,2);
  const diamond=(a,b,y=0)=>{const x=Math.min(a[0],b[0]),z=Math.min(a[1],b[1]),u=Math.max(a[0],b[0])+1,v=Math.max(a[1],b[1])+1;
   return [point(x,z,y),point(u,z,y),point(u,v,y),point(x,v,y)]};
  function path(pts,stroke,width,fill,closed=true){
   c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);
   if(closed)c.closePath();if(fill){c.fillStyle=fill;c.fill()}c.lineWidth=width*unit;c.strokeStyle=stroke;c.stroke()
  }
  function tag(x,z,text,air=0,bright=true){
   const [u,v]=point(x,z,air),r=unit*13;
   c.font='bold '+r+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
   let n=c.measureText(text).width+unit*12;c.fillStyle=bright?'#fffff1':'#523840';
   c.fillRect(u-n/2,v-r*.77,n,r*1.54);c.strokeStyle=bright?'#2a67bb':'#ffe6ae';c.lineWidth=unit;
   c.strokeRect(u-n/2,v-r*.77,n,r*1.54);c.fillStyle=bright?'#133d9e':'#fff0cc';c.fillText(text,u,v)
  }
  c.save();c.lineJoin='round';c.lineCap='square';
  if(state==='land'){
   for(const a of parcels){
    const q=gridQuote(a.i);
    if(!q.connected||q.built)continue;
    const ok=q.supported&&(q.room||q.ready),sel=anchor&&plotIndex(...anchor)===a.i;
    path(diamond([a.left,a.top],[a.right-1,a.bottom-1],.1),sel?'#203cec':ok?'#fff9c1':'#675750',sel?3:1.5,sel?'#5788ff77':ok?'#51daa699':'#15132977');
    tag(a.left+8,a.top+8,a.label+(ok?' '+money(q.total):' Lv.'+q.p.lv),.24,ok)
   }
   c.restore();return
  }
  const [x,z]=cursor,raised=band()||state==='kitchen';
  const bad=!!quote?.error&&(!anchor||!same(anchor,cursor)),y=raised?shopGrid.bench*.5:.018;
  if(anchor){
   const wrap=diamond(anchor,cursor,y);
   path(wrap,'#f6f6ff99',3.2);path(wrap,bad?'#e02e37':'#1436d3',1.85,bad?'#ff482319':'#2d5dff0e')
  }
  const corners=diamond(cursor,cursor,y);
  if(state==='remove'&&!anchor)path(corners,'#e72923',2.3,'#fb412026');
  else for(let i=0;i<4;i++){
   const b=corners[i],toward=([a,d])=>[b[0]+(a-b[0])*.285,b[1]+(d-b[1])*.285];
   const p=[toward(corners[(i+3)%4]),b,toward(corners[(i+1)%4])];
   path(p,'#163b6677',3.3,null,false);path(p,'#36eeff',1.9,null,false)
  }
  if(bad&&!anchor){
   const [u,v]=point(x+.5,z+.5,.42),r=Math.max(7*unit,Math.min(orbit.scale*.27,18*unit));
   for(const [color,width] of [['#fffcda',5],['#ee2523',2.8]]){
    c.beginPath();c.arc(u,v,r,0,2*Math.PI);c.moveTo(u-.70*r,v-.70*r);c.lineTo(u+.70*r,v+.70*r);
    c.lineWidth=width*unit;c.strokeStyle=color;c.stroke()
   }
  }
  if(state==='screen'&&from<0){
   const [u,v]=point(x+.5,z+.5,1.19),qty='×'+stock();
   c.font='900 '+unit*16+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
   c.lineWidth=3*unit;c.strokeStyle='#281311';c.strokeText(qty,u,v);
   c.fillStyle='#ffec61';c.fillText(qty,u,v)
  }
  if(!bad&&state==='kitchen'&&quote?.ok){
   const [dx,dz]=postVector[quote.dir],u=x+.5,v=z+.5;
   path([point(u+dx*.92,v+dz*.92,.79),point(u+dx*.55+dz*.17,v+dz*.55-dx*.17,.79),point(u+dx*.55-dz*.17,v+dz*.55+dx*.17,.79)],'#634019',1.4,'#ffe939')
  }
  floaters=floaters.filter(f=>now-f.at<1550);
  for(const f of floaters)tag(f.x,f.z,f.label,.87+(now-f.at)/2600);
  c.restore()
 }
 return {active,blocked,angle,action,catalog,stock,supply,protectedWall,start,close,back,left,choose,place,pick,down,hover,drag:move,release,cancelDrag,key,prepare,overlay,
  status:()=>({state,choice,anchor,cursor,quote,turn,warning,dialog}),advance:()=>tell(dialog.slice(1))};
})();
