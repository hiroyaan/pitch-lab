const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const actions={},cacheMap=new Map(),root='https://hiroyaan.github.io/pitch-lab/';
let offline=false,claimed=false,skip=false;
const key=v=>new URL(typeof v==='string'?v:v.url,root).href;
const data=r=>{let f=new URL(key(r)).pathname.slice('/pitch-lab/'.length)||'index.html';return {ok:true,content:fs.readFileSync(f),clone(){return this}}}
const caches={async open(name){if(!cacheMap.has(name))cacheMap.set(name,new Map());const m=cacheMap.get(name);return {async addAll(paths){if(offline)throw Error('offline');for(const p of paths)m.set(key(p),data(p))},async put(r,res){m.set(key(r),res)},async match(r){return m.get(key(r))}}},async keys(){return [...cacheMap.keys()]},async delete(k){return cacheMap.delete(k)}};
cacheMap.set('pitchlab-v2.5.3-20261240',new Map());cacheMap.set('other-app',new Map());cacheMap.set('pitchlabPreview-other-v2.5.3',new Map());
const self={registration:{scope:root},addEventListener(k,fn){actions[k]=fn},async skipWaiting(){skip=true},clients:{async claim(){claimed=true}}};
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{self,caches,URL,Request,fetch:async r=>{if(offline)throw Error('offline');return data(r)},Response:{error:()=>({ok:false})}});
async function status(repair=false){let reply,done;actions.message({data:{type:'PITCHLAB_STATUS',repair},ports:[{postMessage:v=>reply=v}],waitUntil:p=>done=p});await done;return reply}
(async()=>{for(let action of ['install','activate']){let done;actions[action]({waitUntil(p){done=p}});await done}
 assert(skip&&claimed);assert(!cacheMap.has('pitchlab-v2.5.3-20261240'));assert(cacheMap.has('other-app'));assert(cacheMap.has('pitchlabPreview-other-v2.5.3'));
 let cache=cacheMap.get('pitchlab-v2.7.1-20261231');assert.equal(cache.size,24);let info=await status();assert.equal(info.version,'2.7.1');assert(info.complete);
 offline=true;
 const paths=['./?lang=ja','./index.html?lang=en','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./apple-touch-icon.png','./release.json','./share-qr.png','./social-preview.png','./social-preview.jpg','./sitemap.xml',...['ja','en','de','nl','fr','es','it','pt','zh-Hant','zh-Hans','ko','th'].map(l=>'./guide/'+l+'.html')];
 for(let p of paths){let reply;actions.fetch({request:{method:'GET',url:key(p),mode:p.includes('.html')||p.includes('?')?'navigate':'cors'},respondWith(r){reply=r}});assert((await reply).ok,p)}
 cache.delete(key('./apple-touch-icon.png'));assert(!(await status()).complete,'missing file not falsely ready');assert(!(await status(true)).complete,'offline repair cannot falsely succeed');offline=false;assert((await status(true)).complete,'online repair restores readiness');assert.equal(cache.size,24);
 let reply;actions.fetch({request:{method:'GET',url:key('./tests/example.html'),mode:'navigate'},respondWith(r){reply=r}});assert(!reply,'unrelated pages not cached');
 actions.fetch({request:{method:'GET',url:key('./?lang=ko&x=1'),mode:'navigate'},respondWith(r){reply=r}});assert((await reply).ok);assert.equal(cache.size,24,'no query growth');
 const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');assert.equal(manifest.id,'./');assert.equal(manifest.display,'standalone');for(const i of manifest.icons)assert(fs.existsSync(i.src));assert.equal(JSON.parse(fs.readFileSync('release.json' )).version,'2.7.1');
 console.log('PASS service-worker install / update, 24 offline resources, readiness handshake, eviction repair, scope isolation, query normalization, stable manifest identity');
})().catch(e=>{console.error(e);process.exitCode=1})
