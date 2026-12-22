'use strict';
// One cumulative XP counter per chef, including alumni.  The five certificates
// remain the stable, compact keys for recipes, competitions and staffing.
;(()=>{
 const marks=[0,1,12,30,55,80],maxLevel=100;
 const required=[0,0];
 for(let n=0;n<maxLevel-1;n++)required.push(required[n+1]+Math.round(104+4*n+.024*n*n));
 const maximum=required[maxLevel];
 const chefGradeLv=tier=>marks[tier]??1;
 const chefTier=lv=>lv>=80?5:lv>=55?4:lv>=30?3:lv>=12?2:1;
 function levelFor(xp){
  let lo=1,hi=maxLevel;
  while(lo<hi){
   const guess=Math.ceil((lo+hi)/2);
   if(required[guess]<=xp)lo=guess;
   else hi=guess-1
  }
  return lo
 }
 const base=rank=>required[chefGradeLv(rank)];
 // Within each certificate, knife skill, presentation and hygiene improve
 // by two points at a time. Changing certificates never reduces those skills.
 function practiceFor(xp,rank){
  const span=(rank===5?maximum:base(rank+1))-base(rank);
  return Math.min(3,Math.floor(4*(xp-base(rank))/span))
 }
 function initCraft(g){
  if(g.craft)return g.craft;
  const c=g.career;
  const xp=chefs.map((_,i)=>{
   const rank=c.staff[i]||g.hr?.former?.[i];
   if(!rank)return 0;
   const start=base(rank),end=rank===5?maximum:base(rank+1);
   // Convert the original 1/2 or 1/3 training marks only once, including
   // the final 3/3 mastery. Preserve paid effort and every old certificate.
   const fraction=rank===5?Math.min(3,c.practice[i])/3:Math.min(1,c.practice[i])/2;
   const total=start+Math.round((end-start)*fraction);
   c.practice[i]=practiceFor(total,rank);
   return total
  });
  g.craft={xp,settled:g.pending?g.day:Math.max(0,g.day-1),last:[]};
  return g.craft
 }
 function craftValid(g){
  const a=g?.craft,c=g?.career;
  if(!a||!c||!Number.isSafeInteger(a.settled)||a.settled<0||a.settled>g.day||!Array.isArray(a.xp)||a.xp.length!==chefs.length)return false;
  if(!a.xp.every((x,i)=>{
   const rank=c.staff[i]||g.hr?.former?.[i];
   return Number.isInteger(x)&&x>=0&&x<=maximum&&(!rank?x===0:rank===chefTier(levelFor(x))&&c.practice[i]===practiceFor(x,rank))
  }))return false;
  const num=(v,limit)=>Number.isInteger(v)&&v>0&&v<=limit;
  return Array.isArray(a.last)&&a.last.length<=chefs.length&&a.last.every(r=>r&&Number.isInteger(r.i)&&r.i>=0&&r.i<chefs.length&&num(r.prev,r.level)&&num(r.level,maxLevel)&&num(r.xp,45))
 }
 // Read-only helpers can be called while an older shop is being restored.
 function chefLevel(i){
  const fallback=G.career.staff[i]||G.hr?.former?.[i]||chefs[i]?.rank||1;
  return Math.max(chefGradeLv(fallback),levelFor(G.craft?.xp?.[i]||0))
 }
 function craftOffer(i,tier){return Math.max(chefGradeLv(tier),chefLevel(i))}
 function craftHire(i){
  const a=initCraft(G),c=G.career;
  if(!c.staff[i])return;
  // A returning employee can interview for a better post, but never loses
  // the XP earned on earlier shifts, including the fractional level.
  const xp=a.xp[i]=Math.max(a.xp[i],base(c.staff[i]));
  const rank=c.staff[i]=chefTier(levelFor(xp));
  c.practice[i]=practiceFor(xp,rank)
 }
 function craftPreview(i,xp){
  const prev=chefLevel(i),current=G.craft?.xp?.[i]??base(G.career.staff[i]);
  const gain=G.career.staff[i]&&Number.isFinite(xp)?Math.min(maximum-current,Math.max(0,Math.floor(xp))):0;
  const level=levelFor(current+gain),rank=chefTier(level);
  return {prev,level,rank,practice:practiceFor(current+gain,rank),xp:gain}
 }
 function craftEarn(i,xp){
  const a=initCraft(G),result=craftPreview(i,xp);
  if(result.xp){
   a.xp[i]+=result.xp;
   G.career.staff[i]=result.rank;G.career.practice[i]=result.practice
  }
  return result
 }
 const craftStudyXP=i=>craftPreview(i,42).xp;
 // Work credit comes from plates actually accepted by diners. Capped
 // components avoid runaway promotion on three busy floors and reward
 // teaching, diverse orders and satisfying requests, even in a small shop.
 function workXP(i){
  const m=G.talent?.memory?.[i];
  if(!m?.n||!G.career.staff[i]||G.craft.settled===G.day)return 0;
  const dishes=Math.min(26,m.n),wishes=Math.min(8,m.praise*2);
  const orders=Math.min(6,m.orders),mentor=Math.min(3,m.coach);
  const focus=[m.orders+m.pressure,m.pair,m.praise][m.focus]>0?2:0;
  return craftPreview(i,Math.max(1,dishes+wishes+orders+mentor+focus-m.fatigue)).xp
 }
 function craftClose(){
  const a=initCraft(G);
  if(a.settled===G.day)return a.last;
  a.last=[];
  G.career.staff.forEach((rank,i)=>{
   if(!rank)return;
   const xp=workXP(i);
   if(xp){
    const {prev,level}=craftEarn(i,xp);
    a.last.push({i,prev,level,xp})
   }
  });
  a.settled=G.day;
  return a.last
 }
 function craftResult(){
  const a=G.craft;
  if(!a||a.settled!==G.day||!a.last.length)return '';
  const up=a.last.filter(r=>r.level>r.prev).map(r=>chefs[r.i].name+' Lv.'+r.level+(chefTier(r.prev)<chefTier(r.level)?' · 晋升'+titles[chefTier(r.level)]:r.level===100?' · 满级':''));
  const total=a.last.reduce((sum,r)=>sum+r.xp,0);
  return '<div class="craft-note"><b>厨师实务经验 +'+total+'</b>　'+a.last.length+' 人出餐'+(up.length?'<div>'+up.join('　')+'</div>':'')+'</div>'
 }
 function chefProgress(i){
  const lv=chefLevel(i),tier=chefTier(lv),cap=lv===maxLevel;
  const points=G.craft.xp[i]-required[lv],need=cap?0:required[lv+1]-required[lv],work=workXP(i);
  const percent=cap?100:Math.floor(100*points/need);
  const target=cap?'已满级':tier===5?'目标 Lv.100':'Lv.'+marks[tier+1]+' 晋升'+titles[tier+1];
  return '<span class="craft-row"><span class="craft-label"><b>厨艺 Lv.'+lv+'</b><span>'+(cap?'圆满':points+' / '+need+' 经验')+'</span></span>'+
   '<span class="craft-track"><i style="width:'+percent+'%"></i></span>'+
   '<span class="craft-label"><span>'+target+'</span>'+(work?'<b>打烊 +'+work+'</b>':'')+'</span></span>'
 }
 Object.assign(globalThis,{chefLevel,chefTier,chefGradeLv,chefProgress,craftResult,craftOffer,initCraft,craftValid,craftHire,craftEarn,craftPreview,craftStudyXP,craftClose})
})();
