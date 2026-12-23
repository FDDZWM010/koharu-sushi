'use strict';
// Freeze the four scorecards and award together. Revisiting the review never
// pays again, even when the shop or its menu has changed since the event.
const Rank19=(()=>{
 const headings=['料理','接待','娱乐','席位'];
 const date=()=>Almanac18.date();
 const thresholds=[250,340,450,585,750],awards=[0,1300,2200,3200,4500,6000];
 const sum=a=>a.reduce((n,x)=>n+x,0);
 const rating=n=>thresholds.filter(t=>t<=n).length;
 const entry=(name,points,icon)=>({name,points,icon});
 function grade(r){
  const v=r.extra>=5?Menu19.stats(r).values:[2,2,2,2];
  const main=v.indexOf(Math.max(...v)),power=Math.floor((r.taste-60)/2)+Math.floor(dishLevel(r)/2);
  return v.map((n,i)=>Math.max(1,7+4*n+Math.floor(power/2)+(i===main?25:0)))
 }
 function score(){
  const choices=active().map(r=>({r,v:grade(r)})).sort((a,b)=>sum(b.v)-sum(a.v)||b.r.sales-a.r.sales);
  const best=choices[0],workers=[],leisure=[],chairs=[];
  onLevels(()=>{
   for(const i of allZones().flatMap(z=>z.crew)){
    if(!campAway(i))workers.push(entry(chefs[i].name,Math.max(0,Math.round(chefSkills(i)[1])),'face,'+chefFace(i)))
   }
   if(G.service.servers)workers.push(entry('兼职',10*G.service.servers,'face,15'));
   for(const i of loungeStations()){
    if(G.lounge.closed.includes(i))continue;
    const type=G.props[i],f=Seats18.facility(i);
    leisure.push(entry(type==='soda'?'自动贩卖机':facilities[type][0],2*f.quality+2+Math.min(18,G.lounge.records[type]||0),'prop,'+type))
   }
   for(let j=0;j<seats.length;j++){const q=Seats18.stats(j);chairs.push(q.quality+q.charm)}
  });
  const pick=rows=>rows.sort((a,b)=>b.points-a.points).filter((r,i,a)=>a.findIndex(t=>t.name===r.name)===i).slice(0,2);
  const r=best.r,rows=[
   [entry(r.name,sum(best.v),'food,'+r.fish+','+r.base+','+r.extra)],
   pick(workers),pick(leisure),[entry('旋转运输带',Math.round(sum(chairs)/Math.max(1,chairs.length))+chairs.length*2,'prop,stool')]
  ];
  const total=sum(rows.flat().map(v=>v.points)),stars=rating(total);
  return {year:date().year,rows,values:best.v,total,stars,reward:awards[stars]*100}
 }
 function valid(g){
  const x=g.rank19,n=k=>Number.isSafeInteger(k)&&k>=0&&k<1e7;
  if(x===undefined)return true;
  return !!x&&n(x.year)&&x.year>0&&x.year<=1+Math.floor((g.day-1)/28)&&Array.isArray(x.rows)&&x.rows.length===4&&
   x.rows.every((r,i)=>Array.isArray(r)&&r.length<=2&&(i===1||i===2||r.length===1)&&r.every(p=>p&&typeof p.name==='string'&&p.name.length<=80&&
   typeof p.icon==='string'&&/^(?:face,\d{1,2}|prop,[A-Za-z0-9]+|food,\d,\d,\d{1,2})$/.test(p.icon)&&n(p.points)))&&
   Array.isArray(x.values)&&x.values.length===4&&x.values.every(n)&&sum(x.values)===x.rows[0][0].points&&
   sum(x.rows.flat().map(p=>p.points))===x.total&&rating(x.total)===x.stars&&x.reward===awards[x.stars]*100
 }
 function close(){
  const d=date();
  if(!replayLayout19()||d.month!==8||G.rank19?.year===d.year)return;
  const x=G.rank19=score();
  G.cash+=x.reward;G.stats.bonus+=x.reward;G.stats.rating19=x.total
 }
 function mini(){
  if(!replayLayout19())return '';
  const x=G.rank19;
  return '<div class="r17-mini">'+icon('badge,cup',39)+info('全国寿司排名',x?'第 '+x.year+' 年　'+x.total+' 分 · '+x.stars+' 星'+(G.stats.rating19?'　奖金 '+money(x.reward):''):'8 月公布综合评价')+btn('rank19',x?'查看评价':'查看预评','mint')+'</div>'
 }
 function page(op){
  const x=G.rank19||score(),preview=!G.rank19;
  const mode=op==='details'?2:op==='total'?1:0;
  const foot=btn(G.pending?'close':'league',G.pending?'打烊结算':'返回')+
   btn(['rank19:total','rank19:details','rank19'][mode],['综合评价','查看明细','评分过程'][mode],'mint');
  let a='<section class="m19retro"><div class="rnk19">';
  if(mode===1){
   a+='<section><b>'+esc(G.shopName)+'</b><div>合计　<strong>'+x.total+'</strong> 分</div><span aria-label="'+x.stars+'星">'+'★'.repeat(x.stars)+'☆'.repeat(5-x.stars)+'</span></section>'
  }else{
   a+='<div class="'+(mode?'rk19detail':'rk19cards')+'">'+x.rows.map((list,i)=>{
    const lines=list.map(v=>mode?'<div>'+esc(v.name)+' <b>'+v.points+'分</b></div>':'<span>'+v.points+' 分'+icon(v.icon,53)+'</span>').join('');
    return '<article class="rk19c'+i+'"><b>'+headings[i]+'</b>'+(lines||'<small>暂无</small>')+
     (mode?(i===0?'<small>'+['美味','香气','口感','色彩'].map((m,j)=>m+' '+x.values[j]).join('　')+'</small>':''):'<div><i></i> +'+sum(list.map(v=>v.points))+'</div>')+'</article>'
   }).join('')+'</div>'
  }
  a+='<p>'+(preview?'8 月评审前预估 · 以揭榜时为准':'第 '+x.year+' 年 8 月　寿司联盟奖金 '+money(x.reward))+'</p></div>';
  panel('rank19','全国寿司排名 － '+['评分','综合评价','明细'][mode]+' －','badge,cup',a+'<div class="row">'+foot+'</div></section>',true)
 }
 return {mini,valid,close,page}
})();
// The catalogue, planner and refund all read the same per-shop unit price.
for(const [kind,unit] of Object.entries({lab18:250,arcade:300,tank:500})){
 const f=facilities[kind],base=f[1];
 Object.defineProperty(f,1,{enumerable:true,configurable:true,get:()=>replayLayout19()?unit*100:base})
}
function construct19(code){
 if(!replayLayout19())return build(0);
 const [,group,key]=code.split(':'),tab=Number(group)||0;
 const sets=[
  [['stool','旋转运输带','planner:belt'],['plan,grid','移动设施','build:2'],['shelf','厨房工位','workpost'],['lab18','寿司研究台'],['till','前台','move:'+Object.keys(G.props).find(k=>G.props[k]==='till')],['build','扩大店面','planner:land']],
  [['soda','自动贩卖机'],['arcade','胶囊机器'],['tea','抹茶机'],['tank','水族箱'],['bench','候位长椅'],['snack','和菓子摊'],['library','街角书架'],['game','街机']],
  [['hedge','矮篱花槽'],['screen','木格屏风'],['bamboo','青竹盆栽'],['sakura','八重樱'],['lamp','石灯笼'],['cat','招财猫'],['drum','祭典太鼓'],['build','店铺外观','build:1']]
 ];
 const list=sets[tab]||sets[0],sel=list[Number(key)]?Number(key):0;
 const [kind,label,go]=list[sel],doIt=go||'buy:'+kind;
 const cost=kind==='stool'?furnishCost(10000):!go?furnishCost(facilities[kind][1]):0;
 const tabs=['环境','设施','内饰'].map((n,i)=>'<button data-go="construct19:'+i+'" aria-pressed="'+(tab===i)+'">'+n+'</button>').join('');
 const cards=list.map(([k,name],i)=>{
  const art=facilities[k]?prop(k,61):icon(k==='plan,grid'?'plan,map':k,49);
  return '<button data-go="'+(i===sel?doIt:'construct19:'+tab+':'+i)+'" aria-label="'+name+'" aria-pressed="'+(i===sel)+'">'+art+(i===sel?'<i class="m19hand"></i>':'')+'</button>'
 }).join('');
 const details=kind==='till'?'cash19':kind==='stool'?'seat18':go||'showroom:'+kind;
 panel('construct19','建造','build','<section class="m19retro"><nav class="ct19tabs">'+tabs+'</nav><div class="ct19grid">'+cards+'</div><button class="ct19place" data-go="'+doIt+'">'+label+'　'+(cost?money(cost):'选择位置')+' ▶</button><div class="m19bar"><button data-go="'+details+'">详情</button><button data-go="close">返回</button></div></section>',true)
}
