// Network-first; an active version is ready offline only if every asset exists.
// Preview builds use a separate cache namespace and cannot evict public assets.
const VERSION='3.0.1', SCOPE=new URL(self.registration.scope);
const PREFIX=SCOPE.pathname.endsWith('/pitch-lab/')?'pitchlab-':'pitchlabPreview-'+encodeURIComponent(SCOPE.pathname)+'-';
const CACHE=PREFIX+'v'+VERSION+'-20270101-sustain';
const LANGS=['ja','en','de','nl','fr','es','it','pt','zh-Hant','zh-Hans','ko','th'];
const FILES=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./release.json','./hybrid-samples.js','./hybrid-samples-2.js','./hybrid-samples-3.js','./hybrid-samples-license.html','./custom/i18n.js','./custom/custom-audio.js','./custom/sf2-core.js','./custom/sf2-common.js','./custom/sf2-worklet.js','./custom/sample-analysis.js','./custom/analysis-worker.js','./custom/credits.html','./custom/LICENSE-spessasynth-core.txt','./custom/LICENSE-fflate.txt','./custom/LICENSE-stb-vorbis.txt','./share-qr.png','./social-preview.png','./social-preview.jpg','./sitemap.xml',...LANGS.map(l=>'./guide/'+l+'.html')];
const canonical=path=>new URL(path,SCOPE).href;
const reloadRequest=path=>new Request(canonical(path),{cache:'reload'});
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);await cache.addAll(FILES.map(reloadRequest));await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
async function missingFiles(cache){const hits=await Promise.all(FILES.map(path=>cache.match(canonical(path))));return FILES.filter((_,i)=>!hits[i]?.ok)}
let repairTask=null;
self.addEventListener('message',event=>{
 if(event.data?.type!=='PITCHLAB_STATUS'||!event.ports?.[0])return;
 const port=event.ports[0];
 event.waitUntil((async()=>{
  let complete=false;
  try{
   const cache=await caches.open(CACHE);let missing=await missingFiles(cache);
   if(missing.length&&event.data.repair){
    if(!repairTask)repairTask=cache.addAll(missing.map(reloadRequest)).catch(()=>{}).finally(()=>{repairTask=null});
    await repairTask;missing=await missingFiles(cache);
   }
   complete=!missing.length;
  }catch{}
  port.postMessage({type:'PITCHLAB_STATUS',version:VERSION,complete});
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==SCOPE.origin||!url.pathname.startsWith(SCOPE.pathname))return;
 const path='./'+url.pathname.slice(SCOPE.pathname.length);
 // Don't cache arbitrary pages or query-string variants outside app resources.
 if(!FILES.includes(path))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE),key=canonical(path);
  try{const res=await fetch(req);if(res.ok)await cache.put(key,res.clone());return res}
  catch{return await cache.match(key)||(req.mode==='navigate'&&path==='./index.html'?await cache.match(canonical('./')):null)||Response.error()}
 })());
});
