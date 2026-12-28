// Keep an offline copy of the single-page practice tool. Always prefer fresh HTML.
const CACHE='pitchlab-v2-20261228-credit';
const FILES=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);await cache.addAll(FILES);await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('pitchlab-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url),scope=new URL(self.registration.scope);
 if(req.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const relative=url.pathname.slice(scope.pathname.length);
 if(req.mode!=='navigate'&&!['','index.html','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png'].includes(relative))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const res=await fetch(req);if(res.ok)await cache.put(req,res.clone());return res;
  }catch{
   return await cache.match(req)|| (req.mode==='navigate'?await cache.match('./'):null)||Response.error();
  }
 })());
});
