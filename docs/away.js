'use strict';
// Use the ordinary simulation clock for time spent away, bounded to three
// service days. Yield between batches so the owner can retake control.
function resumeAway(){
 const o=G.office;
 if(document.hidden||offlineRun||!o?.last||!o.on||!o.flags.away||paused||modal||placement||G.pending)return;
 const duration=Math.min(3*DAY,Math.floor((Date.now()-o.last)/1000));
 o.last=0;
 if(duration<3)return;
 offlineRun={left:duration,total:duration,day:G.day,initial:G.cash,sales:G.career.sales};
 $('backToShop').hidden=false;$('awayStatus').textContent='正在结算 '+duration+' 秒营业时间…';
 requestAnimationFrame(pump)
}
function pump(){
 const r=offlineRun;if(!r)return;
 const until=performance.now()+18;
 for(let k=0;k<220&&r.left>.0001&&G.office.on&&!G.pending;k++){
  let dt=Math.min(r.left,.1);
  tick(dt);r.left-=dt;fx.length=0;
  if(k%12===11&&performance.now()>=until)break
 }
 $('awayStatus').textContent='第 '+G.day+' 天 · 已结算 '+Math.floor(r.total-r.left)+' / '+r.total+' 秒';
 if(!G.office.on||G.pending||r.left<=.0001)endAway(false);
 else requestAnimationFrame(pump)
}
function endAway(take){
 const r=offlineRun;if(!r)return;
 if(take){G.office.on=false;G.office.last=0}
 offlineRun=null;last=performance.now();time=simTime;drawTime=-1;backKey='';
 $('backToShop').hidden=true;
 const note=(take?'已接管':'离店结算')+' · 营业 '+Math.round(r.total-r.left)+' 秒，营业额 '+money(G.career.sales-r.sales)+'，现金变化 '+(G.cash>r.initial?'+':'')+money(G.cash-r.initial);
 officeNote(note);hud();save();
 if(G.pending)endPanel();else toast(note)
}
