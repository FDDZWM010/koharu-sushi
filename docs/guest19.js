'use strict';
// Class totals belong to the whole shop. Transient announcements are keyed
// to the actual guest, so they cannot reappear on another floor or in a save.
const Guest19=(()=>{
 const kinds=[
  {name:'闲逛的少年',fans:5,gold:4},
  {name:'大学生',fans:4,gold:7},
  {name:'街坊',fans:4,gold:4}
 ];
 const group=[1,2,0,1,0,0,2,1,0,2,0,2,1,2,2,1,2,0,1,0,2,1,0,2];
 const events=new WeakMap();
 const key=id=>G?.opening17>=3&&Number.isInteger(id)?group[id]:undefined;
 const blank=()=>({fans:0,gold:0,hunger:0});
 function read(id){
  const k=key(id);
  return k==null?null:G.guests19?.[k]||blank()
 }
 function row(id){
  const k=key(id);
  if(k==null)return null;
  return (G.guests19??=kinds.map(blank))[k]
 }
 function valid(shop){
  const a=shop.guests19;
  return a===undefined||Array.isArray(a)&&a.length===kinds.length&&a.every(s=>s&&
   Number.isSafeInteger(s.fans)&&s.fans>=0&&Number.isSafeInteger(s.gold)&&s.gold>=0&&s.gold<=30&&
   Number.isSafeInteger(s.hunger)&&s.hunger>=0&&s.hunger<=20&&s.hunger%5===0)
 }
 // A 100G reference budget maps to the existing plate price tolerance.
 const budget=id=>(read(id)?.gold||0)/100;
 const appetite=id=>Math.floor((read(id)?.hunger||0)/10);
 function bite(g){
  if(!g.count||g.act!=='happy'||!g.liked||g.hunger19)return;
  const s=row(g.id);
  if(!s||s.hunger>=20)return;
  g.hunger19=true;
  s.hunger+=5;
  events.set(g,{at:simTime,hunger:5})
 }
 function credit(g){
  // collect18 is the only ledger writer. Never award a second set of fans
  // from the receipt window or from a repeating clock tick.
  if(!g.count||g.credited19||!(g.liked||g.count>=g.full))return;
  const s=row(g.id);
  if(!s)return;
  const type=kinds[key(g.id)],gold=Math.min(type.gold,30-s.gold);
  const fans=g.liked?type.fans:Math.max(1,type.fans-2);
  g.credited19=true;
  s.fans+=fans;s.gold+=gold;
  events.set(g,{at:simTime,fans,gold})
 }
 function info(id){
  const s=read(id);
  if(!s)return '';
  const extra=appetite(id);
  return '<section class="guest19Info"><b>'+kinds[key(id)].name+'</b><span>粉丝 <strong>'+s.fans+'</strong></span>'+
   '<span>预算 <strong>+'+s.gold+'G</strong></span><span>食欲 <strong>'+s.hunger+'</strong></span>'+
   '<small>同类食客共享成长。满足心愿加 5 点食欲，每 10 点下次多吃 1 盘，最多多吃 2 盘。'+
   '当前每盘可接受的价格提高 '+s.gold+'%，下次可多吃 '+extra+' 盘。</small></section>'
 }
 let strip=null,shown=null;
 function hud(){
  if(strip)strip.hidden=true;
  if(!G||!(G.opening17>=3)||G.pending||G.expanded19||modal||view3||placement||!orbit.on||inLesson())return;
  const el=$('r19Moment');
  if(!el||!$('r19Drawer')?.hidden||guests.some(g=>g.state==='checkout'))return;
  let chosen=null,event=null;
  for(const g of guests){
   const v=events.get(g);
   if(!v||g.queued||simTime<v.at||simTime-v.at>2.8)continue;
   if(v.hunger?g.state!=='eat':g.state!=='fromTill'&&g.state!=='out')continue;
   if(!event||v.at>event.at){chosen=g;event=v}
  }
  if(!event)return;
  if(!strip){
   strip=document.createElement('span');strip.id='guest19Strip';strip.setAttribute('aria-live','polite');
   el.appendChild(strip)
  }
  if(shown!==event){
   shown=event;
   const label=event.hunger?'<em>食欲</em><b>+5</b><strong>▲ 上升</strong>':
    '<em>粉丝</em><b>+'+event.fans+'</b>'+(event.gold?'<em>预算</em><span>+'+event.gold+'G</span>':'');
   strip.innerHTML='<span>'+kinds[key(chosen.id)].name+'</span>'+label+portrait(dinerFace(chosen.id),24);
   paintIcons(strip)
  }
  strip.hidden=false;el.hidden=false;el.dataset.go='profile:'+chosen.id
 }
 return {valid,budget,appetite,bite,credit,info,hud}
})();
