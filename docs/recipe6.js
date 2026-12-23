'use strict';
// Each recipe has a fixed chef requirement and a separate level earned by serving it.
// XP is shared across floors and posted once at closing, including offline shifts.
;(()=>{
 const ranks=[1,12,30,55,80];
 const dishNeed=r=>ranks[dishRank(r)-1];
 const titles=[
  [1,'初作',0],[3,'熟练',2],[8,'拿手',4],[18,'招牌',7],
  [35,'名品',10],[55,'匠心',14],[80,'殿堂',19],[100,'传世',25]
 ];
 const threshold=[0,0];
 for(let l=1;l<100;l++){
  const n=l-1;
  threshold[l+1]=threshold[l]+48+n+Math.floor(n*n/100)
 }
 const max=threshold[100];
 function dishLevel(r){
  const xp=r.dishXp||0;
  let low=1,high=100;
  while(low<high){
   const middle=Math.ceil((low+high)/2);
   if(xp>=threshold[middle])low=middle;else high=middle-1
  }
  return low
 }
 const byRank=titles.slice().reverse(),medal=l=>byRank.find(v=>l>=v[0]);
 const recipeBonus=r=>medal(dishLevel(r))[2];
 // Diminishing returns on the day's 11th and 31st plates; the 50th reaches the cap.
 function credit(sold){
  const n=Math.min(50,Math.max(0,Math.floor(sold||0)));
  return n<=10?n:n<=30?10+Math.floor((n-10)/2):20+Math.floor((n-30)/5)
 }
 function pending(r,i){
  if(G.pending||r.dishDay===G.day||i<0)return 0;
  return Math.min(max-(r.dishXp||0),credit(G.stats.top[i]))
 }
 function recipeClose(){
  const promoted=[];
  G.recipes.forEach((r,i)=>{
   const gain=pending(r,i);
   if(!gain)return;
   const before=dishLevel(r);
   r.dishXp=(r.dishXp||0)+gain;
   r.dishDay=G.day;
   if(dishLevel(r)>before)promoted.push(i)
  });
  return promoted
 }
 // The last 28 daily ledgers can be replayed exactly. Older unitemised sales
 // receive a conservative credit, bounded by the actual number of prior days.
 function recipesMigrate(g){
  const through=g.day-(g.pending?0:1);
  const logs=(g.history||[]).slice(0,through);
  g.recipes.forEach((r,i)=>{
   if(r.dishXp!==undefined)return;
   let left=Math.max(0,r.sales-(g.pending?0:g.stats.top[i]||0)),xp=0;
   for(const day of logs){
    const sold=Math.min(left,day.top?.[i]||0);
    xp+=credit(sold);
    left-=sold
   }
   xp+=Math.min((through-logs.length)*24,Math.floor(left*.48));
   if(xp>0){r.dishXp=Math.min(max,xp);r.dishDay=through}
  })
 }
 function recipesValid(g){
  return Array.isArray(g.recipes)&&g.recipes.every(r=>r&&(
   r.dishXp===undefined&&r.dishDay===undefined||
   Number.isSafeInteger(r.dishDay)&&r.dishDay>=1&&r.dishDay<=g.day&&
   Number.isSafeInteger(r.dishXp)&&r.dishXp>=0&&r.dishXp<=Math.min(max,24*r.dishDay,r.sales)
  ))
 }
 function dishProgress(r){
  const lv=dishLevel(r),[,title,tip]=medal(lv),full=lv===100;
  const done=(r.dishXp||0)-threshold[lv],need=threshold[lv+1]-threshold[lv];
  const gain=pending(r,G.recipes.indexOf(r)),next=done+gain>=need;
  const pct=full?100:100*done/need,add=full?0:100*Math.min(gain,need-done)/need;
  const details=full?'已满级':done+' / '+need+(gain?'　今日 +'+gain:'');
  return '<div class="dish6"><div><b>菜品 Lv.'+lv+' · '+title+'</b>'+
   (tip?'<span>每盘小费 +¥'+tip+'</span>':'')+'<span>'+details+'</span>'+
   (next?'<b>打烊升级</b>':'')+'</div><div class="dish6-track"><i style="width:'+pct+'%"></i><i style="width:'+add+'%"></i></div></div>'
 }
 function recipeDetail(r){
  const lv=dishLevel(r),next=titles.find(v=>v[0]>lv);
  return '<div class="dish6-detail">'+dishProgress(r)+'<div class="sub">'+
   (next?'练到 Lv.'+next[0]+'「'+next[1]+'」，每盘小费增加到 ¥'+next[2]+'。':'已获得最高小费加成。')+
   '厨师要求固定为 Lv.'+dishNeed(r)+'。</div>'+
   (next?'<div class="sub">全店销量合计，打烊时结算熟练度。前 10 盘每盘 1 点，第 11 至 30 盘每 2 盘 1 点，此后每 5 盘 1 点，每天最多 24 点。</div>':'')+
   (r.extra>=5?'<div class="row">'+btn('menu19:show:'+r.extra,'料理信息')+btn('menu19:tools:'+r.extra,'强化食材','mint')+'</div>':'')+'</div>'
 }
 Object.assign(globalThis,{dishNeed,dishLevel,dishProgress,recipeDetail,recipeBonus,recipeClose,recipesMigrate,recipesValid})
})();
