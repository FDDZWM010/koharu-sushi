// Only the game's immutable static resources go in Cache Storage. Saves
// stay in the app's local storage. Never cache login, account or API traffic.
const prefix='koharu-koharu-sushi-shell-',name=prefix+version,root=new URL('./',self.location.href);
const entries=Object.keys(assets),url=key=>new URL(key,root).href;
const known=new Map(entries.map(key=>[url(key),key]));
const home=new Set([root.href,url('index.html')]);
let inFlight=null;
async function ready(){
 const store=await caches.open(name);
 const saved=new Set((await store.keys()).map(k=>k.url));
 return entries.every(k=>saved.has(url(k)))
}
async function putGame(){
 const store=await caches.open(name);
 const saved=new Set((await store.keys()).map(k=>k.url));
 const missing=entries.filter(k=>!saved.has(url(k)));
 // Throttle parallel connections on mobile data. Check the bytes before
 // admitting each response, so an auth page can never replace a script.
 async function load(){
  while(missing.length){
   const k=missing.shift(),u=url(k);
   const res=await fetch(u,{credentials:'same-origin',redirect:'error',cache:'reload'});
   if(!res.ok||res.redirected||res.type==='opaque')throw Error('offline file unavailable');
   const bytes=await res.arrayBuffer();
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
   if(hash!==assets[k])throw Error('game version changed');
   const type=k.endsWith('.js')?'text/javascript; charset=utf-8':k.endsWith('.css')?'text/css; charset=utf-8':k.endsWith('.png')?'image/png':'application/manifest+json';
   await store.put(u,new Response(bytes,{headers:{'Content-Type':type}}))
  }
 }
 await Promise.all(Array.from({length:5},load));
 if(!await ready())throw Error('cache incomplete')
}
function prepare(){return inFlight||(inFlight=putGame().finally(()=>{inFlight=null}))}
async function notifyReady(){
 for(const client of await self.clients.matchAll({type:'window'}))client.postMessage({type:'gameReady'})
}
self.addEventListener('install',e=>e.waitUntil(prepare().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 if(!await ready())return;
 await self.clients.claim();
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==name)await caches.delete(key);
 await notifyReady()
})()));
self.addEventListener('message',e=>{
 if(e.data?.type==='checkGame'&&e.ports[0]){
  e.waitUntil(ready().catch(()=>false).then(value=>e.ports[0].postMessage({ready:value})))
 }
 if(e.data?.type==='repairGame')e.waitUntil(prepare().then(notifyReady).catch(()=>{}))
});
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET')return;
 const isHome=req.mode==='navigate'&&home.has(req.url);
 if(!isHome&&!known.has(req.url))return;
 // Revalidate online to pick up new releases. Keep the last verified offline copy.
 e.respondWith((async()=>{
  try{return await fetch(req,{cache:"no-cache"})}
  catch(err){
   if(isHome&&await ready())return new Response(shell,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
   const stored=await (await caches.open(name)).match(req);
   if(stored)return stored;
   throw err
  }
 })())
});
