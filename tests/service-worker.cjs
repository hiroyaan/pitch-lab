const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const actions={},cacheMap=new Map(),root='https://hiroyaan.github.io/pitch-lab/';
let offline=false,claimed=false,skip=false;
const key=v=>new URL(typeof v==='string'?v:v.url,root).href;
const data=r=>{let f=new URL(key(r)).pathname.slice('/pitch-lab/'.length)||'index.html';return {ok:true,content:fs.readFileSync(f),clone(){return this}}}
const caches={async open(name){if(!cacheMap.has(name))cacheMap.set(name,new Map());const m=cacheMap.get(name);return {async addAll(paths){for(const p of paths)m.set(key(p),data(p))},async put(r,res){m.set(key(r),res)},async match(r,opts){if(opts?.ignoreSearch){const a=new URL(key(r));a.search='';return m.get(a.href)||m.get(key(r))}return m.get(key(r))}}},async keys(){return [...cacheMap.keys()]},async delete(k){return cacheMap.delete(k)}};
cacheMap.set('pitchlab-v2.4.3-20261229',new Map());cacheMap.set('other-app',new Map());
const self={registration:{scope:root},addEventListener(k,fn){actions[k]=fn},async skipWaiting(){skip=true},clients:{async claim(){claimed=true}}};
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{self,caches,URL,fetch:async r=>{if(offline)throw Error('offline');return data(r)},Response:{error:()=>({ok:false})}});
(async()=>{for(let action of ['install','activate']){let done;actions[action]({waitUntil(p){done=p}});await done}
 assert(skip&&claimed);assert(!cacheMap.has('pitchlab-v2.4.3-20261229'));assert(cacheMap.has('other-app'));
 offline=true;let cache=cacheMap.get('pitchlab-v2.5.0-20261229');assert.equal(cache.size,21);
 const paths=['./?lang=ja','./index.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./share-qr.png','./social-preview.png','./sitemap.xml',...['ja','en','de','nl','fr','es','it','pt','zh-Hant','zh-Hans','ko','th'].map(l=>'./guide/'+l+'.html')];
 for(let p of paths){let reply;actions.fetch({request:{method:'GET',url:key(p),mode:p.includes('.html')||p.includes('?')?'navigate':'cors'},respondWith(r){reply=r}});assert((await reply).ok,p)}
 console.log('PASS simulated service worker install, update, cache isolation and offline requests for all 21 resources');
})().catch(e=>{console.error(e);process.exitCode=1})
