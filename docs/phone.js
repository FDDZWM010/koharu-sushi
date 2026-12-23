'use strict';
// iOS Home Screen, local saves and the mobile control strip. This file is
// also used by the desktop version so its owner can move a shop to a phone.
const handset=()=>matchMedia('(max-width:1024px),(max-height:540px)').matches;
const touchScreen=()=>matchMedia('(any-pointer:coarse)').matches||navigator.maxTouchPoints>0;
const installedApp=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
const appPhone=()=>/iPhone|iPod|iPad/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
function shortMoney(n){
 if(G?.opening17>=3||!handset()||Math.abs(n)<1000000)return money(n);
 const big=Math.abs(n)>=1e8;
 return '¥'+(n/(big?1e8:1e4)).toFixed(big?1:0).replace(/\.0$/,'')+(big?'亿':'万')
}
function toolbarCopy(){
 const mini=handset(),v=$('view'),c=$('call'),l=$('lens');
 const text=view3?'上帝视角':'第一人称 · 老板巡店';
 if(v.querySelector('b'))v.querySelector('b').textContent=mini?(view3?'俯视':'巡店'):(view3?'上帝视角':'老板巡店');
 v.setAttribute('aria-label',text);
 const wide=orbiting()?orbit.wide:magnify<=minLens+.015;
 l.querySelector('b').textContent=view3?'回门口':wide?'近景':'全景';
 l.dataset.wide=(!view3&&wide)?'yes':'no';
 l.setAttribute('aria-label',view3?'回到门口':wide?'恢复近景':'缩小到全景');
 $('lensMark').setAttribute('d',view3?'M10 10h4v4h-4z':wide?'M8 12h8m-4-4v8':'M8 12h8');
 if(c)c.setAttribute('aria-label','招揽客人');
}
function centerLens(){
 if(orbiting()){orbitCenter(!orbit.wide);return}
 if(view3){Patrol23.command('patrol:door');return}
 magnify=magnify>minLens+.015?minLens:1;pan=panY=0;fit();
}
let offlineStatus='连接后可准备离线游戏',offlineState='idle';
function showConnection(){
 const node=$('cacheStatus');
 if(!node)return;
 node.textContent=offlineStatus;
 const retry=$('retryApp');
 if(retry){retry.hidden=!['error','idle'].includes(offlineState);retry.textContent=offlineState==='error'?'重新准备':'准备离线游戏'}
}
function updateConnection(state,desc){offlineState=state;offlineStatus=desc;showConnection()}
async function preparePocket(){
 if(offlineState==='loading')return;
 if(!isSecureContext||!('serviceWorker' in navigator)||!('caches' in window)){
  updateConnection('unsupported','当前环境仅支持联网游玩');return
 }
 updateConnection('loading','正在准备离线游戏…');
 try{
  const r=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
  // Ask the worker itself to check the installed pack. "Registered" by
  // itself does not mean every file was stored by the browser.
  const inspect=async()=>{
   const worker=r.active;
   if(!worker)return;
   const channel=new MessageChannel();
   channel.port1.onmessage=ev=>{
    if(worker!==r.active)return;
    channel.port1.close();
    if(ev.data?.ready)updateConnection('ready','离线已就绪 · 可断网启动');
    else updateConnection('error','离线文件不完整，请联网重新准备')
   };
   worker.postMessage({type:'checkGame'},[channel.port2])
  };
  const follow=worker=>{
   if(!worker)return;
   const step=()=>{
    if(worker.state==='activated')inspect();
    else if(worker.state==='redundant'&&!r.active)updateConnection('error','暂时只能联网游玩')
   };
   worker.addEventListener('statechange',step);step()
  };
  follow(r.installing||r.waiting);
  r.addEventListener('updatefound',()=>follow(r.installing));
  if(r.active){await inspect();r.active.postMessage({type:'repairGame'})}
  navigator.serviceWorker.ready.then(()=>inspect()).catch(()=>{});
  setTimeout(()=>{if(offlineState==='loading')updateConnection('error','未确认离线可用，请保持联网')},35000)
 }catch{updateConnection('error','暂时只能联网游玩')}
}
function startPocket(){
 if(window.top!==window.self)return;
 if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{
  if(e.data?.type==='gameReady')updateConnection('ready','离线已就绪 · 可断网启动')
 });
 preparePocket();
 window.addEventListener('online',()=>{if(offlineState==='error')preparePocket()})
}
function appRibbon(){
 return '<div class="pocket"><img width="56" height="56" alt="" src="apple-touch-icon.png">'+
 '<div class="fill"><b>'+(installedApp()?'小春寿司屋 · 主屏幕版':'在 iPhone 上玩')+'</b><small id="cacheStatus">'+esc(offlineStatus)+'</small></div>'+
 btn('phone',installedApp()?'玩法':'安装指南','mint')+'</div>'
}
function appHelp(){
 const here=installedApp(),phone=appPhone()||handset();
 const intro=here?'已从主屏幕打开':'添加到 iPhone 主屏幕';
 const guide=here?'':('<div class="installGuide">'+(!phone?'<div class="qrcode"><img width="180" height="180" alt="小春寿司屋游戏入口二维码" src="iphone-qr.png"><small>用 iPhone 相机扫码</small></div>':'')+
 '<ol><li>用 Safari 打开游戏即可游玩，无需登录。</li><li>轻点「共享」，选择「添加到主屏幕」。</li><li>如有「作为网页 App 打开」选项，请开启，然后点「添加」。</li><li>从主屏幕打开寿司猫图标，首次请保持联网。</li></ol></div>');
 panel('phone',intro,'build','<div class="pocket"><img width="60" height="60" alt="" src="apple-touch-icon.png">'+
 '<div class="fill"><b>小春寿司屋</b><small id="cacheStatus">'+esc(offlineStatus)+'</small></div>'+btn('settings','返回设置')+'</div>'+
 guide+'<div class="notice"><b>把店铺带到手机</b><p>存档保存在本机。旧网址、电脑、Safari 和主屏幕版可能各有一份进度。在原设备的设置中导出存档，传到 iPhone 的「文件」，再从主屏幕打开游戏，在设置中导入。</p></div>'+
 '<div class="item">'+icon('plan,map',40)+info('俯视与漫步','单指拖动店铺，双指缩放。点「全景」查看整块地皮。漫步时，左手摇杆行走，右手滑动环顾。')+'</div>'+
 '<div class="item">'+icon('face',40)+info('旋转与师傅特写','教学后以 45° 斜视开店。左右拖动环看店铺，上下拖动调俯角，点角度重置。点「俯视」切换为固定视角。点「看师傅」，用左右箭头换人，放慢到 0.5× 看递盘。')+'</div>'+
 '<div class="sub">请在主屏幕版的设置中确认「离线已就绪」后再断网。浏览器可能会清理本机数据，记得定期备份。</div>'+
 '<div class="wrap"><button class="action" id="retryApp" data-go="prepare" hidden>重新准备</button>'+btn('settings','存档管理','mint')+'</div>',true);
 showConnection()
}
function storeControls(){
 return '<div class="localSave"><div class="row"><b>我的存档</b><span>第 '+G.day+' 天 · Lv.'+level()+'</span></div>'+
 '<div class="sub">'+(storageOK?'自动保存在本机。换设备或从主屏幕继续时，可导入原来的存档。':'本机自动保存不可用，请导出备份。')+'</div>'+
 '<div class="wrap">'+btn('save','保存进度','mint')+btn('export','导出存档')+btn('import','导入存档')+
 (touchScreen()&&navigator.share&&navigator.canShare?btn('shareSave','分享存档'):'')+'</div></div>'
}
function saveFile(){return new File([snapshot()],'Koharu_Day'+G.day+'.json',{type:'application/json'})}
function exportGame(file=saveFile()){
 const a=document.createElement('a'),url=URL.createObjectURL(file);
 a.href=url;a.download=file.name;a.hidden=true;
 document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
async function shareGame(){
 const file=saveFile(),payload={files:[file]};
 try{
  if(navigator.canShare?.(payload)){await navigator.share(payload);return}
  exportGame(file)
 }catch(err){if(err.name!=='AbortError')toast('未能分享，请用「导出存档」保存到文件')}
}
// Safari changes the visual viewport independently of the layout viewport
// while editing a dish or the shop name. Constrain only the modal.
function keyboardFit(){
 const vv=window.visualViewport,box=$('shade');
 if(!vv||!box)return;
 const typing=document.activeElement?.matches('input[type=text]')&&vv.height<innerHeight-100;
 if(typing){
  box.style.top=vv.offsetTop+'px';box.style.height=vv.height+'px';
  requestAnimationFrame(()=>document.activeElement?.scrollIntoView?.({block:'nearest'}))
 }else if(box.style.top){box.style.top='';box.style.height=''}
}
window.visualViewport?.addEventListener('resize',keyboardFit);
document.addEventListener('focusout',()=>requestAnimationFrame(keyboardFit));
