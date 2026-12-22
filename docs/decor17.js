'use strict';
// Effects belong to a seat on this floor. Replanning the floor rebuilds
// its geometry, so moving or removing a divider also updates occupied seats.
Object.assign(facilities,{
 hedge:['矮篱花槽',1450,'2.5 格内魅力 +3，每盘小费 +¥20'],
 screen:['木格屏风',1900,'2.5 格内魅力 +3，等餐耐心 +4 秒']
});
const decorType17=k=>k==='hedge'||k==='screen';
function decorReach17(type,x,z,places=seats){
 const out=[];
 if(decorType17(type))places.forEach(([a,b],i)=>{
  if((a-x)**2+(b-z)**2<=6.25)out.push(i)
 });
 return out
}
const decorCache17=new WeakMap();
function decorFlags17(){
 let flags=decorCache17.get(floorPlan);
 if(!flags){
  flags=new Uint8Array(seats.length);
  for(const i in G.props){
   const k=G.props[i],p=slots[i];
   if(decorType17(k)&&p)for(const si of decorReach17(k,p.x,p.z))flags[si]|=k==='hedge'?1:2
  }
  decorCache17.set(floorPlan,flags)
 }
 return flags
}
const decorEffects17=[
 {tip:0,patience:0,text:''},
 {tip:20,patience:0,text:'花边席 · 每盘小费 +¥20'},
 {tip:0,patience:4,text:'静谧席 · 等餐 +4 秒'},
 {tip:30,patience:4,text:'花影雅座 · 每盘小费 +¥30，等餐 +4 秒'}
];
function ambiance17(g){
 if(!Number.isInteger(g?.si)||g.queued||!seats[g.si])return decorEffects17[0];
 return typeof Seats18==='undefined'?decorEffects17[decorFlags17()[g.si]]:Seats18.stats(g.si)
}
// A move may reroute a seat. Preview the same plan that Apply will commit.
// Run this once on selection, never during the animation or drag loops.
function decorPreview17(p,type){
 if(!p?.ok||!decorType17(type))return;
 let places=seats;
 if(!p.same){
  const furniture=furnishingSnapshot();furniture[p.slot]=[p.x,p.z,type];
  const plan=analyzeZones({...G.estate.bounds,furniture},allZones(),G.seatCount);
  if(plan.places)places=plan.places
 }
 const cells=decorReach17(type,p.x+.5,p.z+.5,places).map(i=>{
  const [x,z]=places[i];
  const pair=Object.keys(G.props).some(j=>{
   if(G.props[j]!== (type==='hedge'?'screen':'hedge'))return false;
   const s=slots[j];return s&&(s.x-x)**2+(s.z-z)**2<=6.25
  });
  return {x,z,pair}
 });
 return cells
}
