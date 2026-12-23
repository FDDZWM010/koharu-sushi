'use strict';
// One shared season for all storeys. Scores are derived from the register
// history, so legacy saves can join mid-season without replaying old rewards.
const Almanac18=(()=>{
 const groups=['料理','职人','舒适','娱乐'],weights=[0,3,1,2];
 const meets=['春樱试味榜','港湾游乐榜','秋刀职人榜','暖帘待客榜'];
 const ranks=['商店街','横滨市','关东','全日本','世界'];
 const rivals=['汐见食堂','小松屋','灯笼寿司','朝凪亭','山猫茶屋','银杏小馆','四叶亭','渔火屋'];
 const dates=['上','下','上','中','下','上','下'];
 const celebrations={
  3:['黄金周',16,'家庭客出游'],9:['暑假开始',12,'学生结伴逛街'],11:['盂兰盆假期',20,'返乡探亲'],
  15:['秋日连休',14,'近郊赏景'],20:['红叶市集',12,'市集散场'],23:['冬假开始',16,'放假聚餐'],24:['新年初诣',22,'参拜归来']
 };
 const names=['四季手帐','店铺榜','职人考评','历届榜单'],pages=['calendar','board','team','archive'];
 const num=(x,hi)=>Number.isSafeInteger(x)&&x>=0&&x<=hi;
 function valid(g){
  if(g.tokens18!==undefined&&!num(g.tokens18,Number.MAX_SAFE_INTEGER))return false;
  const a=g.almanac18;if(a===undefined)return true;
  return !!a&&num(a.round,Math.floor((g.day-1)/7))&&num(a.settled,g.day)&&num(a.tier,4)&&num(a.rival,2)&&
   Array.isArray(a.log)&&a.log.length<=16&&a.log.every((x,i)=>x&&num(x.round,a.round)&&
    (x.round+1)*7<=a.settled&&(!i||a.log[i-1].round>x.round)&&num(x.tier,4)&&num(x.rival,2)&&
    num(x.place,4)&&x.place>0&&num(x.reward,10)&&num(x.score,100)&&
    Array.isArray(x.parts)&&x.parts.length===4&&x.parts.every(n=>num(n,100)))
 }
 function date(d=G.day){
  const round=Math.floor((d-1)/7),k=(d-1)%7,s=round%4,year=1+Math.floor(round/4);
  const month=(3+s*3+(k<2?0:k<5?1:2))%12+1;
  return {round,k,s,year,month,when:month+'月'+dates[k],event:celebrations[(d-1)%28+1]}
 }
 const label=()=>{const d=date();return d.year+'年'+d.when};
 const traffic=()=>1+(date().event?.[1]||0)/100;
 function alert(){
  const d=date(),tomorrow=date(G.day+1).event;
  if(d.k===6)return G.pending?'季榜揭晓':'今晚评榜';
  if(d.event)return d.event[0]+' +'+d.event[1]+'%';
  if(tomorrow)return '明日'+tomorrow[0];
  if(d.k===5)return '明晚评榜';
  if(d.k===0&&G.day>1)return groups[weights[d.s]]+'榜开赛';
  return ''
 }
 function state(){
  const old=G.almanac18,{round}=date();
  if(old?.round===round)return old;
  return {round,tier:[7,22,43,72].filter(l=>level()>=l).length,rival:0,settled:old?.settled||0,log:old?.log||[]}
 }
 // Count completed visits and orders only, without depending on the current
 // layout, roster, prices or live NPC list at the time of settlement.
 function metrics(s){
  const n=k=>Math.max(0,Math.floor(Number(s[k])||0));
  return [n('orders')+n('hits')*2+n('newSales')+n('premium'),
   Math.max(0,n('custom')*2+n('fresh17')+n('prompt')-n('dropped')),
   Math.max(0,n('likes')*2+n('tea')+n('prompt')+Math.floor(n('seatBonus17')/100)-n('missed')*2),
   Math.floor(n('leisure')/100)+n('fromLounge17')*2+n('visit17')]
 }
 const rules=['售出盘数 + 心愿 × 2 + 自创盘数 + 三阶以上盘数','单点送达 × 2 + 鲜取盘数 + 及时用餐人数 − 取消单数','好评 × 2 + 送茶次数 + 及时用餐人数 + 客席小费每满 ¥100 计 1 点 − 空腹离店 × 2','休闲收入每满 ¥100 计 1 点 + 候位入座 × 2 + 街边来体验人数'];
 function scores(a){
  const {s,k}=date(),first=a.round*7+1;
  const daily=Array.from({length:k+1},(_,i)=>metrics(i===k?G.stats:G.history.find(h=>h.day===first+i)||{}));
  const goal=[68,40,32,18].map(x=>Math.round(x*[1,1.32,1.7,2.15,2.75][a.tier]));
  const totals=goal.map((_,i)=>daily.reduce((v,b)=>v+b[i],0));
  const parts=goal.map((v,i)=>Math.min(100,Math.floor(100*totals[i]/(7*v))));
  const score=Math.floor((parts.reduce((n,v)=>n+v,0)+parts[weights[s]])/5);
  const lines=[42,58,73].map((v,j)=>({points:v+(a.round+j*3)%5,name:rivals[(a.round*3+j)%rivals.length]}));
  // Ties favor the player's restaurant. Targets are fixed for the season.
  const place=1+lines.filter(l=>l.points>score).length;
  const reward=[0,7,5,3,0][place]+(score>=lines[a.rival].points?a.rival+1:0);
  return {parts,score,place,reward,lines,daily,goal,totals}
 }
 function close(){
  const a=state();if(a.settled>=G.day||G.pending)return;
  a.settled=G.day;G.almanac18=a;
  if(G.day%7)return;
  const {score,place,reward,parts}=scores(a);
  a.log.unshift({round:a.round,tier:a.tier,rival:a.rival,score,place,reward,parts});
  a.log.length=Math.min(16,a.log.length);
  G.tokens18=(G.tokens18||0)+reward
 }
 const jump=(k,txt,style='')=>btn('almanac18:'+k,txt,style);
 const earned=x=>'第 '+x.place+' 名 · '+x.score+' 分'+(x.reward?' · 寿司币 +'+x.reward:'');
 function mini(){
  const a=state(),last=a.log[0],d=date(),result=last?.round===a.round;
  const headline=result?meets[d.s]+' · 已揭榜':label()+' · '+meets[d.s];
  const note=result?earned(last):(alert()||'本季'+groups[weights[d.s]]+'双倍计分')+' · '+scores(a).score+' 分';
  return '<div class="alm18-mini">'+icon('badge,cup',32)+info(headline,note)+jump(result?'archive':'calendar','手帐','mint')+'</div>'
 }
 function calendar(a){
  const d=date(),first=a.round*7+1;
  let h='<div class="alm18-banner"><b>第 '+d.year+' 年 · '+seasons[d.s]+'季</b><strong>'+meets[d.s]+'</strong><span>'+groups[weights[d.s]]+'双倍计分 · 第 '+(first+6)+' 天打烊揭榜</span></div>';
  h+='<div class="alm18-note">'+(alert()||'本季公告')+'　'+(d.event?d.event[2]+'，今天来客速度提高 '+d.event[1]+'%。':'店铺自动参评，料理大赛另行报名。')+'</div>';
  h+='<div class="alm18-days">';
  for(let i=0;i<7;i++){
   const v=date(first+i),e=v.event;
   const line=e?e[0]+' · 客流 +'+e[1]+'%':['开榜 · 选择对手','最后一天选对手','平日营业','查看中期成绩','平日营业','揭榜前夕','打烊公布名次'][i];
   h+='<div class="'+(i===d.k?'now':'')+'"><b>'+v.when+'旬</b><span>'+line+'</span><small>'+(i===d.k?'今日':'第 '+(first+i)+' 天')+'</small></div>'
  }
  const soon=Array.from({length:10},(_,i)=>date(first+7+i)).find(v=>v.event);
  h+='</div><div class="sub">下一季 · '+meets[(d.s+1)%4]+(soon?'　'+soon.when+'旬 '+soon.event[0]:'')+'</div>';
  const next=leagues.map((m,i)=>[m.title,meetDate(i),meetLock(i)]).filter(x=>!x[2]).sort((a,b)=>a[1]-b[1])[0];
  h+='<div class="row">'+info('料理大赛',next?next[0]+' · 第 '+next[1]+' 天':'暂无可报名场次')+(G.pending?'':btn('league','查看赛程'))+'</div>';
  return h+jump('board','查看店铺榜与对手','mint')
 }
 function board(a){
  const d=date(),q=scores(a),finish=a.log[0]?.round===a.round,editable=!G.pending&&d.k<2;
  let h='<div class="alm18-banner"><b>'+ranks[a.tier]+'组 · '+meets[d.s]+'</b><strong>'+q.score+' / 100 分</strong><span>'+(finish?earned(a.log[0]):'已达到第 '+q.place+' 名的分数 · 第 '+(7*(a.round+1))+' 天结算')+'</span></div>';
  h+='<p class="sub">四项满分各 100 分，'+groups[weights[d.s]]+'权重为 2，其余各为 1。加权总和除以 5 后取整。每项按本季累计点数占目标的比例计分。</p>';
  h+=groups.map((n,i)=>'<div class="alm18-axis"><b>'+n+(i===weights[d.s]?' ×2':'')+'</b><span><i style="width:'+q.parts[i]+'%"></i></span><b>'+q.parts[i]+' 分</b></div><div class="sub">今日 +'+q.daily.at(-1)[i]+' 点　累计 '+q.totals[i]+' / '+q.goal[i]*7+' 点</div>').join('');
  h+='<details><summary>计分明细与每日进度</summary>'+rules.map((x,i)=>'<p>'+groups[i]+' · '+x+'</p>').join('')+
   '<div class="sub">及时用餐指每盘等候均不超过 8 秒并已离店。各项每日最低 0 点。</div>'+
   '<div class="alm18-grid"><b>日期</b>'+groups.map(n=>'<b>'+n+'</b>').join('')+q.daily.map((l,i)=>'<b>'+date(a.round*7+i+1).when+'</b>'+l.map(v=>'<span>'+v+'</span>').join('')).join('')+'</div></details>';
  h+='<h4>同组对手 · '+(editable?'可更换挑战对象':'挑战对象已锁定')+'</h4><p class="sub">第 2 个营业日结束前选一店挑战。达到该店分数可获加奖。同分本店优先。</p>';
  h+=q.lines.map((x,i)=>'<div class="alm18-line">'+info(x.name+' · '+x.points+' 分','挑战加奖 '+(i+1)+' 枚 · '+(x.points<=q.score?'已达标':'还差 '+(x.points-q.score)+' 分'))+
   btn('almanac18:pick:'+i,i===a.rival?'已选':'挑战',i===a.rival?'mint':'',!editable||i===a.rival)+'</div>').join('');
  h+='<p class="alm18-note">前三名依次发放 7、5、3 枚寿司币。季末自动入账，含挑战加奖最高 10 枚。</p>';
  return h+'<div class="sub">新季按店铺等级分组。商店街 Lv.1、横滨市 Lv.7、关东 Lv.22、全日本 Lv.43、世界 Lv.72。</div>'
 }
 function team(){
  let h='<div class="alm18-note">今日职人考评 · 全店</div><p class="sub">个人贡献按出餐盘数 + 单点 × 2 + 满足心愿 × 3 排序，仅供排班参考。</p>';
  const cards=G.talent.memory.map((m,i)=>({m,i,pts:m.n+m.orders*2+m.praise*3})).filter(x=>G.career.staff[x.i]).sort((a,b)=>b.pts-a.pts);
  return h+cards.map(({m,i,pts},p)=>{
   const f=staffFloor(i),desc=i===Lab18.chef()?'试作中':campAway(i)?'修行中':f<0?'待派遣':(f+1)+' 楼';
   const hint=m.fatigue||m.n>=28?'适合搭班分担工作':!m.n?'检查派遣与菜品等级':m.praise*4>=m.n?'很懂客人的口味':m.orders*3>=m.n?'擅长处理单点':'回转出餐为主';
   return '<article><div class="alm18-line">'+portrait(chefFace(i),45)+info(esc(chefs[i].name)+' · Lv.'+chefLevel(i),desc+' · '+esc(talentTrait(i)))+'<b>'+(p===0&&pts?'★ ':'')+pts+' 点</b></div>'+
    '<div class="alm18-line"><span>出餐 '+m.n+' 盘</span><span>单点 '+m.orders+'</span><span>心愿 '+m.praise+'</span></div>'+
    '<div class="sub">刀工、创意、卫生　'+chefSkills(i).join(' / ')+'</div><div class="alm18-line">'+hint+(G.pending?'':btn('talentPlan:'+i,'带教'))+'</div></article>'
  }).join('')
 }
 function archive(a){
  return '<div class="alm18-note">近 16 季 · 持有寿司币 '+(G.tokens18||0)+' 枚</div>'+(a.log.length?a.log.map(x=>'<article><b>第 '+(Math.floor(x.round/4)+1)+' 年 · '+meets[x.round%4]+' · '+ranks[x.tier]+'组</b><p>'+earned(x)+'</p><div class="sub">'+groups.map((n,i)=>n+' '+x.parts[i]).join(' · ')+'</div></article>').join(''):'<p>首个赛季结束后，这里会记录各项得分、名次和奖励。</p>')
 }
 function action(code='almanac18'){
  const [,k,id]=code.split(':'),a=state();
  if(k==='pick'&&num(+id,2)&&date().k<2&&!G.pending){a.rival=+id;G.almanac18=a;save()}
  const page=k==='pick'?1:Math.max(0,pages.indexOf(k));
  const tabs='<nav>'+names.map((n,i)=>jump(pages[i],n,page===i?'mint':'')).join('')+'</nav>';
  panel('almanac18','四季营业历','badge,cup','<div class="alm18 s'+date().s+'">'+tabs+[calendar,board,team,archive][page](a)+'</div>',true,k==='pick')
 }
 return {valid,close,mini,action,traffic,label,alert,date}
})();
