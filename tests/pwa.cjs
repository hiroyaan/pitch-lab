const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('index.html','utf8').split('<script type="module">')[1].split('</script>')[0];
const part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const harness=`
const fields=new Map(),listeners={},winListeners={};let reloaded=0,stops=0,disabled=0,prompted=0,updateChecks=0,fetches=0,complete=true,workerVersion='2.7.0',remoteVersion='2.7.0',standalone=false,recordPending=false,recordRun=null;
function field(){return {hidden:false,disabled:false,open:false,dataset:{},textContent:'',callbacks:{},addEventListener(k,f){this.callbacks[k]=f},showModal(){this.open=true},close(){this.open=false}}}
const $=id=>{if(!fields.has(id))fields.set(id,field());return fields.get(id)};
const LT=(e,key,args={})=>e.textContent=key.replace(/\\{(\\w+)\\}/g,(_,k)=>args[k]??'');
const window={addEventListener(k,f){winListeners[k]=f}},document={visibilityState:'visible',addEventListener(k,f){listeners[k]=f}},location={href:'https://hiroyaan.github.io/pitch-lab/',reload(){reloaded++}};
const matchMedia=q=>({matches:standalone&&q.includes('standalone'),addEventListener(){}});
const worker={scriptURL:new URL('./sw.js',location.href).href,postMessage(msg,ports){setTimeout(()=>ports[0].deliver({type:'PITCHLAB_STATUS',version:workerVersion,complete}),1)}};
const registration={scope:location.href,update(){updateChecks++;return Promise.resolve()}};
let navigator={userAgent:'Mozilla/5.0 Linux Android',platform:'Linux',onLine:true,serviceWorker:{controller:worker,register:async()=>registration,ready:Promise.resolve(registration),addEventListener(k,f){listeners[k]=f}}};
globalThis.isSecureContext=true;
const setInterval=()=>1;function stopAll(){stops++}function disableWake(){disabled++}
class MessageChannel{constructor(){this.port1={onmessage:null,close(){}};this.port2={deliver:v=>this.port1.onmessage?.({data:v})}}}
const fetch=async()=>{fetches++;return {ok:true,json:async()=>({version:remoteVersion})}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
`;
const cases=`
(async()=>{
 assert.equal(pwaPlatform({userAgent:'iPhone',platform:'iPhone'}),'ios');
 assert.equal(pwaPlatform({userAgent:'Mozilla Macintosh',platform:'MacIntel',maxTouchPoints:5}),'ios');
 assert.equal(pwaPlatform({userAgent:'Mozilla Macintosh',platform:'MacIntel',userAgentData:{platform:'Linux'},maxTouchPoints:5}),'ios');
 assert.equal(pwaPlatform({userAgent:'Android',platform:'Linux'}),'android');
 assert.equal(pwaPlatform({userAgent:'Macintosh',platform:'MacIntel',maxTouchPoints:0}),'desktop');
 assert(pwaStandalone({standalone:true},()=>({matches:false})));assert(!pwaStandalone({},()=>({matches:false})));
 for(const [v,want] of [['2.7.1',true],['2.8.0',true],['3.0.0',true],['2.7.0',false],['2.5.3',false],['2.7.0 evil',false],['99',false],[null,false]])assert.equal(versionNewer(v),want);
 initPWA();await sleep(45);assert.equal($('pwaStatus').dataset.state,'ready');assert.equal($('pwaInstallBtn').hidden,false);assert.equal($('pwaUpdateBtn').hidden,true);
 worker.scriptURL='https://hiroyaan.github.io/sw.js';await checkPWA(true);assert.equal($('pwaStatus').dataset.state,'missing');worker.scriptURL=new URL('./sw.js',location.href).href;
 complete=false;await checkPWA(true);assert.equal($('pwaStatus').dataset.state,'missing');assert(!$('pwaRefresh').hidden);complete=true;await checkPWA(true);assert.equal($('pwaStatus').dataset.state,'ready');
 navigator.userAgent='iPad';navigator.platform='MacIntel';navigator.maxTouchPoints=5;await pwaInstall();assert($('pwaInstallDialog').open);assert($('pwaInstructions').textContent.startsWith('iPhone・iPad'));$('pwaInstallClose').callbacks.click();
 let prevented=false;winListeners.beforeinstallprompt({preventDefault(){prevented=true},prompt:async()=>{prompted++},userChoice:Promise.resolve({outcome:'dismissed'})});assert(prevented);await pwaInstall();assert.equal(prompted,1);assert($('pwaInstallDialog').open);assert.equal(pwaInstalled,false);$('pwaInstallClose').callbacks.click();
 winListeners.beforeinstallprompt({preventDefault(){},prompt:async()=>{prompted++},userChoice:Promise.resolve({outcome:'accepted'})});await pwaInstall();assert.equal(prompted,2);assert($('pwaInstallBtn').hidden);
 pwaInstalled=false;standalone=true;renderPWA();assert($('pwaInstallBtn').hidden&&!$('pwaMode').hidden);standalone=false;renderPWA();assert(!$('pwaInstallBtn').hidden);
 remoteVersion='2.7.1';await checkPWA(true);assert(!$('pwaUpdateBtn').hidden);assert.equal(reloaded,0);assert.equal(stops,0);$('pwaUpdateBtn').callbacks.click();assert($('pwaUpdateDialog').open);$('pwaUpdateLater').callbacks.click();assert(!$('pwaUpdateDialog').open);assert.equal(reloaded,0);
 recordRun={};renderPWA();assert($('pwaUpdateApply').disabled);$('pwaUpdateApply').callbacks.click();assert.equal(reloaded,0);recordRun=null;navigator.onLine=false;renderPWA();assert($('pwaUpdateApply').disabled);$('pwaUpdateApply').callbacks.click();assert.equal(reloaded,0);
 navigator.onLine=true;renderPWA();$('pwaUpdateBtn').callbacks.click();$('pwaUpdateApply').callbacks.click();assert.equal(reloaded,1);assert.equal(stops,1);assert.equal(disabled,1);
 console.log('PASS 12-language PWA controls: platform / iPad desktop UA, standalone, prompt accepted/dismissed, worker status, cache missing, semantic updates, explicit reload, recording/offline guards');
})().catch(e=>{console.error(e);process.exitCode=1})
`;
vm.runInNewContext(harness+part('const APP_VERSION=','// Layout preferences are scoped')+cases,{assert,console,process,setTimeout,clearTimeout,AbortController,URL,Date});
