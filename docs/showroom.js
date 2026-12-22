'use strict';
// Share the shop mesh with a separate turntable camera. Inspecting a fixture
// never advances the clock, changes the shop camera or rolls a customer event.
function showroomIcon(k){
 return '<button class="sr-link" data-go="showroom:'+k+'" aria-label="查看'+facilities[k][0]+'详情">'+prop(k,36)+'<span>详情</span></button>'
}
function showroomModel(c,k,grade=0){
 if(!c?.getContext)return;
 const ctx=c.getContext('2d'),b=new ModelBuilder();
 b.reset();modelProp(b,{type:k,grade},1.25);
 const model=b.finish();
 // Fit the complete model, including any moving pieces, at every angle.
 let tall=.1,r=k==='stool'?.25:.47;
 for(const {mesh,m} of model){
  const {n,f}=mesh.main;
  for(let i=0;i<n;i+=7){
   const x=f[i],y=f[i+1],z=f[i+2];
   const X=x*m[0]+y*m[1]+z*m[2]+m[3],Y=x*m[4]+y*m[5]+z*m[6]+m[7],Z=x*m[8]+y*m[9]+z*m[10]+m[11];
   tall=Math.max(tall,Y);r=Math.max(r,Math.hypot(X,Z))
  }
 }
 const base=new ModelBuilder(),tilt=.33;
 base.reset();
 base.cyl(0,-.049,0,r+.02,.09,r+.02,'#b45539',32);
 base.cyl(0,-.025,0,r+.03,.027,r+.03,'#ffca65',32);
 base.cyl(0,-.009,0,r,.017,r,'#ffe8b8',32);
 const display=base.finish(),{width:w,height:h}=c;
 const scale=Math.min((w-14)/(2*r+.06),(h-12)/((tall+.1)*Math.cos(tilt)+2*(r+.03)*Math.sin(tilt)));
 const sy=(tall*.5-.05-shopGrid.origin)*Math.cos(tilt)*scale;
 let yaw=-.5,drag=null;
 function draw(){
  const view=solidView.project({x:0,z:0,yaw,tilt,scale,sy},w,h,false);
  solidView.render(ctx,display,model,view,'fixture:'+k+':'+grade)
 }
 draw();
 const turn=amount=>{yaw+=amount;draw()};
 $('srPrev').onclick=()=>turn(-Math.PI/4);
 $('srNext').onclick=()=>turn(Math.PI/4);
 c.onpointerdown=e=>{
  if(drag||e.button!==0)return;
  drag={id:e.pointerId,x:e.clientX,yaw};c.setPointerCapture(e.pointerId)
 };
 c.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  yaw=drag.yaw+(e.clientX-drag.x)*.023;draw()
 };
 c.onlostpointercapture=c.onpointerup=c.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null}
}
function showroom(k){
 if(k==='lab18')return Lab18.page();
 if(!Object.hasOwn(facilities,k))return build();
 const [name,price]=facilities[k],cost=furnishCost(price);
 const ids=Object.keys(G.props).map(Number).filter(i=>G.props[i]===k&&slots[i]);
 const count=ids.length,empty=slots.length-Object.keys(G.props).length,leisure=isLounge(k);
 const visitors=guests.filter(g=>g.state!=='out'&&g.till18==null&&!g.queued);
 const newGuests=visitors.filter(g=>!g.count).length;
 let note='',numbers='',intro='';
 if(leisure){
  const f=loungeCatalog[k],l=G.lounge;
  const combos=loungePairs.filter(([a,b])=>a===k||b===k);
  const busy=l.queue.filter(v=>v.type===k).length;
  intro='新设 · 体验 '+f.duration+' 秒<br>'+(f.earn?'每次 '+money(f.earn):'免费')+' · 等餐耐心 +'+f.rest+' 秒';
  numbers=row('本层累计体验',(l.records[k]||0)+' 次')+
   row('已占用 / 已布置',busy+' / '+count+' 处');
  note='每处接待一位客人，旁边需留出可通行的过道。';
  if(k==='soda'){
   numbers+=row('本层累计汽水收入',money(l.sodaSales||0));
   note='主推'+sodaFlavors[sodaPick()]+'汽水。'+season()+'季主推'+sodaFlavors[sodaSeason()]+'每罐可多收 ¥30，喝到喜欢的口味会多等 3 秒。'
  }
  if(combos.length)note+='<br>搭配'+combos.map(([a,b])=>facilities[a===k?b:a][0]).join('或')+'，相距不超过 3 格且同时开放时，每次新体验多收 ¥40。';
  note+='<br>在「管理」里使用道具提升品质'+(f.earn?'和收费':'')+'，每处单独升级。';
 }else if(decorType17(k)){
  const flags=decorFlags17(),bit=k==='hedge'?1:2;
  const covered=flags.filter(v=>v&bit).length;
  intro=facilities[k][2];
  numbers=row('本层覆盖',covered+' / '+capacity()+' 席')+
   row('覆盖区域内的客人',visitors.filter(g=>flags[g.si]&bit).length+' 人')+
   row('其中 · 花影雅座',flags.filter(v=>v===3).length+' 席');
  note='从设施中心量到座位中心，半径 2.5 格。每种装饰为座位增加 3 点魅力，同类不叠加。两种同时覆盖会成为花影雅座，额外等餐 4 秒，每盘小费 +¥30。座椅升阶另有加成。'
 }else{
  const duration=maxWait({});
  const tip=[['bamboo',3],['lamp',5]].find(([type])=>type===k);
  if(tip){
   const extra=tip[1],partner=k==='lamp'?'青竹盆栽':'石灯笼';
   intro='等餐耐心 +'+extra+' 秒';
   numbers=row('本层基础耐心',duration+' 秒'+(count?'':' → '+(duration+extra)+' 秒'))+row('本层正在等餐',visitors.filter(g=>g.state==='wait').length+' 人');
   note='可与'+partner+'搭配。亲自送茶还能再延长 7 秒。'
  }else if(k==='cat'){
   intro='每盘获得 ¥50 小费的概率<br>提高 15 个百分点';
   const p=7+(count?15:0);
   numbers=row('本层基础概率',p+'%'+(count?'':' → 22%'))+row('已送茶且不高于建议价',(p+20)+'%'+(count?'':' → 42%'));
   note='送茶会让小费概率再提高 15 个百分点。价格不高于建议价时，再提高 5 个百分点。'
  }else if(k==='tea'||k==='arcade'){
   const fee=k==='tea'?60:100;
   intro='每位客人吃第一盘时<br>额外收入 '+money(fee);
   numbers=row('本层尚未吃到首盘',newGuests+' 人')+row('若这些客人都吃到首盘',money(newGuests*fee));
   note='每位客人只结算一次，计入小费。抹茶机和扭蛋机可以同时生效。'
  }else if(k==='tank'){
   intro='本层下次进客的间隔<br>缩短 12%';
   numbers=row('本层空座',streetFree().length+' / '+capacity()+' 席')+row('本层正在候位',G.lounge.queue.length+' 人');
   note='招揽期间也有效。座位紧张时，先增设吧台座椅，让客人能及时入席。'
  }else if(k==='sakura'){
   intro='满意的客人离店时<br>积累额外的用餐体验分';
   numbers=row('今日全店樱花好评',(G.stats.blossom||0)+' 次')+row('本层已满足心愿或送茶',visitors.filter(g=>g.liked||g.tea).length+' 人');
   note='客人吃过寿司，且心愿得到满足或收到热茶，离店时记一次。打烊时按全店接待人数折算。'
  }else if(k==='drum'){
   intro='本层发起招揽时<br>冷却从 36 秒缩短至 28 秒';
   numbers=row('当前冷却',G.cooldown>0?Math.ceil(G.cooldown)+' 秒':'已就绪')+row('今日全店招揽',G.stats.invited+' 次');
   note='一次招揽持续 16 秒。今天剩余营业时间不足 15 秒时，无法再次招揽。'
  }else{
   intro=facilities[k][2];
   numbers=row('本层在用座位',capacity()+' 席');
   note='随店配备，可移动到其他空格。'
  }
  if(count&&price)note+=' 同层重复摆放不增加效果。'
 }
 const target=leisure?'lounge':'build';
 const hint=!price?'随店配备':!empty?'设施位已满':G.cash<cost?'还差 '+money(cost-G.cash):'确认摆放后扣款';
 let body='<div class="sr-hero"><div class="sr-stage"><canvas width="212" height="184" id="srModel" aria-label="'+name+'的立体模型"></canvas>'+
  '<div><button id="srPrev" aria-label="向左旋转">◀</button><span>旋转</span><button id="srNext" aria-label="向右旋转">▶</button></div></div>'+
  '<div class="sr-spec"><small>'+(floorNo+1)+' 楼 · 已设 '+count+' 处</small><b>'+name+'</b><div>'+intro+'</div>'+
  '<strong>'+(price?money(cost):'随店配备')+'</strong></div></div>'+
  '<div class="sr-facts">'+numbers+'</div><div class="notice">'+note+'</div>';
 body+='<div class="sr-foot">'+btn(target,'返回'+(leisure?'休闲区':'设施'))+
  '<small>'+hint+'</small>'+(price?btn('buy:'+k,count?'增设':'摆放','mint',!empty||G.cash<cost):'')+'</div>';
 if(decorType17(k))body+='<div class="wrap">'+btn('seat18:'+Math.max(0,decorFlags17().findIndex(v=>v&(k==='hedge'?1:2))),'查看座位魅力','mint')+'</div>';
 if(count)body+=ids.map(i=>{
  let state='';
  if(decorType17(k)){
   const ids=decorReach17(k,slots[i].x,slots[i].z);
   state=ids.length?'覆盖座位 '+ids.map(si=>si+1).join('、')+' 号':'尚未覆盖座位，建议移动到吧台旁'
  }
  if(leisure){
   const v=G.lounge.queue.find(v=>v.slot===i);
   state=v?neighbours[v.id]+' · '+loungeStatus(v):G.lounge.closed.includes(i)?'暂停接待':loungeTarget(i)===null?'过道受阻':'空闲';
   if(loungePair(i))state+=' · '+loungePair(i)[2];
   state+='<br>'+loungeSpec18(i)
  }
  return '<div class="item">'+info(furnishLabel(slots[i].x,slots[i].z),state)+(leisure?btn('loungeSpot:'+i,'管理'):'')+btn('move:'+i,'移动')+'</div>'
 }).join('');
 panel('showroom','设施图鉴','build',body,true);
 showroomModel($('srModel'),k)
}
