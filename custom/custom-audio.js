/* NoteVane local custom instruments. No upload, external service, or tracking. */
(() => {
'use strict';
const MB=1024*1024, FILE_MAX=64*MB, LIMIT=256*MB, MAX_TONES=20, MAX_SAMPLES=12;
const ID=/^nvuser:[0-9a-f]{64}$/;
const custom=id=>typeof id==='string'&&ID.test(id);
const el=id=>document.getElementById(id), clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
let dbPromise, tones=new Map(), active=null, boot=Promise.resolve(), api, pending=null, busy=false, worker=null, prepareGeneration=0;
const scriptURL=new URL('.',document.currentScript.src);
const CALIBRATION_VERSION=2;
const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),x=>x.toString(16).padStart(2,'0')).join('');
const identity=async data=>'nvuser:'+await hash(new TextEncoder().encode(JSON.stringify(data)));
function db(){
 if(!dbPromise)dbPromise=new Promise((resolve,reject)=>{
  const r=indexedDB.open('notevane-custom-audio',1);
  r.onupgradeneeded=()=>{for(const n of ['tones','data','files'])r.result.createObjectStore(n,{keyPath:'id'})};
  r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();dbPromise=null};resolve(r.result)};
  r.onerror=()=>{dbPromise=null;reject(r.error)};r.onblocked=()=>{dbPromise=null;reject(Error('blocked'))};
 });
 return dbPromise;
}
async function read(store,key){const d=await db();return new Promise((res,rej)=>{const r=d.transaction(store).objectStore(store).get(key);r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function all(store){const d=await db();return new Promise((res,rej)=>{const r=d.transaction(store).objectStore(store).getAll();r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function transact(fn){const d=await db();return new Promise((res,rej)=>{const tx=d.transaction(['tones','data','files'],'readwrite');tx.oncomplete=()=>res();tx.onerror=tx.onabort=()=>rej(tx.error||Error('storage'));try{fn(tx)}catch(e){tx.abort();rej(e)}})}
const t=(key,vars)=>api?.t(key,vars)||key;
function msg(key,vars={},error=false){const e=el('customMessage');e.dataset.key=key;e._vars=vars;e.textContent=t(key,vars);e.classList.toggle('error',error)}
function ensureOption(id){
 if(!custom(id))return;
 const s=el('chordTone');if(![...s.options].some(o=>o.value===id)){const o=new Option(tones.get(id)?.name||t('独自音源（未登録）'),id);o.dataset.custom='1';s.append(o)}
}
function refreshMenu(){
 const s=el('chordTone');if(!s)return;const selected=s.value;
 for(const o of [...s.querySelectorAll('[data-custom]')])o.remove();
 const group=document.createElement('optgroup');group.dataset.custom='1';group.label=t('ユーザー独自音源');
 for(const v of [...tones.values()].sort((a,b)=>a.name.localeCompare(b.name)))group.append(new Option(v.name+' · '+(v.kind==='sf2'?'SF2':t('録音ファイル')),v.id));
 if(group.children.length)s.append(group);
 if(custom(selected))ensureOption(selected);
 if([...s.options].some(o=>o.value===selected))s.value=selected;
 refreshList();renderInfo();
}
function renderInfo(){const s=el('chordTone'),box=el('customToneInfo');if(!box)return;box.hidden=!custom(s.value);if(box.hidden)return;const v=tones.get(s.value);
 box.textContent=t(v?v.mode==='stable'?'独自音源：音程安定モード':'独自音源：自然音モード（持続時間・音程は元音源に依存）':'音源が未登録です。登録し直すか標準音色を選んでください。');
}
function refreshList(){
 const list=el('customList');if(!list)return;list.replaceChildren();
 const files=new Map();for(const v of tones.values())for(const [i,h] of v.files.entries())files.set(h,v.fileSizes?.[i]||0);const sum=[...files.values()].reduce((a,v)=>a+v,0)+[...tones.values()].reduce((a,v)=>a+(v.entryBytes||0),0);
 el('customUsage').textContent=t('{n} 音色 / 約 {mb} MiB',{n:tones.size,mb:(sum/MB).toFixed(1)});
 for(const v of tones.values()){
  const item=document.createElement('div');item.className='custom-item';
  const title=document.createElement('span');title.textContent=v.name+' · '+(v.kind==='sf2'?'SF2':t('録音ファイル'))+' · '+t(v.mode==='stable'?'音程安定モード':'自然音モード');
  const use=document.createElement('button');use.type='button';use.className='secondary';use.textContent=t('使用');use.disabled=busy;use.onclick=()=>{el('chordTone').value=v.id;el('customDialog').close();api.change()};
  const del=document.createElement('button');del.type='button';del.className='secondary';del.textContent=t('削除');del.disabled=busy;del.onclick=async()=>{if(!confirm(t('この独自音源を削除しますか？')))return;setBusy(true);try{api.stop();if(active?.id===v.id)dispose(active);const others=[...tones.values()].filter(x=>x.id!==v.id);await transact(tx=>{tx.objectStore('tones').delete(v.id);tx.objectStore('data').delete(v.id);for(const f of v.files)if(!others.some(x=>x.files.includes(f)))tx.objectStore('files').delete(f)});tones.delete(v.id);refreshMenu();msg('削除しました。')}catch{msg('保存に失敗しました。',{},true)}finally{setBusy(false)}};
  item.append(title,use,del);list.append(item);
 }
}
function setBusy(on){busy=on;for(const id of ['customFiles','customMode','customName','customPatch','customVelocity','customConsent','customProcessConsent','customInspect','customRegister','customClose','customPersist'])el(id).disabled=on;
 el('customRegister').disabled=on||!pending;refreshList();
}
function resetPending(){pending=null;el('customPatchWrap').hidden=true;el('customSampleRows').replaceChildren();el('customRegister').disabled=true;}
function rpc(message,transfer=[]){return new Promise((resolve,reject)=>{
 const w=new Worker(new URL('analysis-worker.js',scriptURL),{type:'module'});worker=w;
 let timer=setTimeout(()=>finish(null,Error('timeout')),90000);
 function finish(x,e){clearTimeout(timer);w.terminate();if(worker===w)worker=null;e?reject(e):resolve(x)}
 w.onmessage=e=>e.data.ok?finish(e.data):finish(null,Error(e.data.error));w.onerror=()=>finish(null,Error('worker'));w.postMessage(message,transfer)
})}
function metadata(file){return new Promise((res,rej)=>{const a=new Audio(),u=URL.createObjectURL(file);let timer=setTimeout(()=>done(Error('metadata')),10000);function done(e){clearTimeout(timer);a.removeAttribute('src');a.load();URL.revokeObjectURL(u);e?rej(e):res()}a.onloadedmetadata=()=>done(!Number.isFinite(a.duration)||a.duration<.12||a.duration>10?Error('duration'):null);a.onerror=()=>done(Error('format'));a.preload='metadata';a.src=u})}
async function decode(file){
 await metadata(file);const ctx=new OfflineAudioContext(1,1,48000);const buf=await ctx.decodeAudioData(await file.arrayBuffer());
 if(buf.duration<.12||buf.duration>10||buf.numberOfChannels>2)throw Error('duration');
 const data=new Float32Array(buf.length);for(let ch=0;ch<buf.numberOfChannels;ch++){const x=buf.getChannelData(ch);for(let i=0;i<x.length;i++)data[i]+=x[i]/buf.numberOfChannels}
 return {data,rate:buf.sampleRate};
}
function nominalMidi(hz){return clamp(Math.round(69+12*Math.log2(hz/440)),0,127)}
function noteText(m){return ['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'][m%12]+(Math.floor(m/12)-1)}
function sampleRows(samples){
 const box=el('customSampleRows');box.replaceChildren();
 for(const s of samples){const row=document.createElement('label');row.className='custom-item';const title=document.createElement('span');title.textContent=s.file.name+' · '+s.hz.toFixed(2)+' Hz · '+s.confidence.toFixed(2);const input=document.createElement('input');input.type='number';input.min='0';input.max='127';input.step='1';input.value=s.midi;input.setAttribute('aria-label',t('実音MIDI番号'));const pitch=document.createElement('output');pitch.textContent=noteText(s.midi);
 input.onchange=()=>{const n=Number(input.value);if(Number.isInteger(n)&&n>=0&&n<=127){s.midi=n;pitch.textContent=noteText(n)}else input.value=s.midi};
 row.append(title,input,pitch);box.append(row);
 }
}
async function inspect(){
 if(busy)return;resetPending();if(!el('customConsent').checked){msg('先に利用権限を確認してください。',{},true);return}
 const files=[...el('customFiles').files];if(!files.length||files.length>MAX_SAMPLES||files.some(f=>!f.size||f.size>FILE_MAX)||files.reduce((s,f)=>s+f.size,0)>FILE_MAX){msg('ファイル数または容量の上限を超えています。',{},true);return}
 const sf2=files.some(f=>/\.sf2$/i.test(f.name));if(sf2&&(files.length!==1||!files[0].name.toLowerCase().endsWith('.sf2'))||!sf2&&files.some(f=>!(/\.(wav|flac|mp3|ogg|oga)$/i.test(f.name))||f.size>16*MB)){msg('対応する音源ファイルを選択してください。',{},true);return}
 setBusy(true);msg('音源を解析中…');
 try{
  const sources=[];for(const f of files)sources.push({id:await hash(await f.arrayBuffer()),blob:f,name:f.name,size:f.size});
  if(sf2){const buffer=await files[0].arrayBuffer(),r=await rpc({type:'catalog',buffer},[buffer]);if(!r.patches.length)throw Error('no patches');pending={kind:'sf2',sources,patches:r.patches};
   const sel=el('customPatch');sel.replaceChildren();r.patches.forEach((p,i)=>sel.add(new Option(p.name+' ['+p.msb+'/'+p.lsb+':'+p.program+']',i)));el('customPatchWrap').hidden=false;el('customName').value=r.patches[0].name.slice(0,60);
  }else{
   const samples=[];for(let i=0;i<files.length;i++){const f=files[i],{data,rate}=await decode(f);const r=await rpc({type:'sample',data,rate,mode:'natural'},[data.buffer]);const a=r.analysis;samples.push({file:f,index:i,hz:a.hz,confidence:a.confidence,midi:nominalMidi(a.hz)})}
   pending={kind:'sample',sources,samples};sampleRows(samples);el('customName').value=files[0].name.replace(/\.[^.]+$/,'').slice(0,60);
  }
  msg('内容を確認し、登録してください。');
 }catch(e){resetPending();msg('音源を解析できません。形式・単音・録音時間を確認してください。',{},true);console.warn('NoteVane custom audio inspection',e.message)}finally{setBusy(false)}
}
async function register(){
 if(busy||!pending)return;const p=pending,mode=el('customMode').value,velocity=p.kind==='sf2'?clamp(Math.round(Number(el('customVelocity').value)||96),1,127):96,name=el('customName').value.trim().slice(0,60);
 if(!name||!el('customConsent').checked||mode==='stable'&&!el('customProcessConsent').checked){msg('楽器名・利用権限・加工許諾を確認してください。',{},true);return}
 setBusy(true);msg('音源を準備中…');
 try{
  let entries=[],calibration=[],patch=null;
  if(p.kind==='sf2'){
   patch=p.patches[Number(el('customPatch').value)];if(!patch)throw Error('patch');
   const buffer=await p.sources[0].blob.arrayBuffer(),r=await rpc({type:'sf2',buffer,patch,mode,velocity},[buffer]);entries=r.entries;calibration=r.calibration;
  }else{
   const seen=new Set();for(const s of p.samples){
    if(seen.has(s.midi))throw Error('duplicate pitch');seen.add(s.midi);
    const {data,rate}=await decode(s.file),nominal=440*2**((s.midi-69)/12);const r=await rpc({type:'sample',data,rate,nominal,mode},[data.buffer]);entries.push(mode==='stable'?{...r.entry,midi:s.midi}:{hz:r.analysis.hz,rms:r.analysis.rms,midi:s.midi,sourceId:p.sources[s.index].id});}
  }
  const identitySources=p.kind==='sample'?p.samples.map(x=>[p.sources[x.index].id,x.midi]).sort((a,b)=>a[0].localeCompare(b[0])):p.sources.map(x=>x.id);const id=await identity([identitySources,mode,patch,velocity]),entryBytes=entries.reduce((sum,x)=>sum+(x.data?.byteLength||0)+(x.cycle?.byteLength||0)+(x.attack?.byteLength||0),0);
  const existing=tones.get(id);if(existing){el('chordTone').value=id;msg('同じ音源は登録済みです。');api.change();return}
  if(tones.size>=MAX_TONES)throw Error('limit');
  const uniqueFiles=new Map();for(const v of tones.values())for(const h of v.files)if(!uniqueFiles.has(h))uniqueFiles.set(h,(await read('files',h))?.size||0);for(const f of p.sources)uniqueFiles.set(f.id,f.size);
  const total=[...uniqueFiles.values()].reduce((a,b)=>a+b,0)+[...tones.values()].reduce((a,v)=>a+(v.entryBytes||0),0)+entryBytes;
  if(total>LIMIT)throw Error('limit');const estimate=await navigator.storage?.estimate?.();if(estimate?.quota&&estimate.quota-(estimate.usage||0)<entryBytes+p.sources.reduce((a,b)=>a+b.size,0)+MB)throw Error('limit');
  const record={id,name,kind:p.kind,mode,velocity,patch,rangeKeys:(p.kind==='sf2'?calibration:entries).map(x=>x.midi),files:p.sources.map(x=>x.id),fileSizes:p.sources.map(x=>x.size),entryBytes,bytes:entryBytes+p.sources.reduce((s,x)=>s+x.size,0),created:Date.now(),consent:1};
  await transact(tx=>{for(const x of p.sources)tx.objectStore('files').put(x);tx.objectStore('data').put({id,entries,calibration,calibrationVersion:CALIBRATION_VERSION});tx.objectStore('tones').put(record)});
  tones.set(id,record);refreshMenu();el('chordTone').value=id;api.change();msg('登録しました。');resetPending();el('customFiles').value='';el('customConsent').checked=false;el('customProcessConsent').checked=false;
 }catch(e){msg(e.message==='limit'?'ファイル数または容量の上限を超えています。':'登録できません。音源や端末の空き容量を確認してください。',{},true);console.warn('NoteVane custom audio registration',e.message)}finally{setBusy(false)}
}
function dispose(a){if(!a)return;for(const v of [...a.voices.values()])v.clean?.();if(a.node){try{a.node.port.postMessage({type:'dispose'});a.node.disconnect();a.node.port.close()}catch{}}if(active===a)active=null;}
async function prepare(ctx,id){
 if(!custom(id)){const old=active;if(old)setTimeout(()=>{if(active===old&&el('chordTone').value!==old.id)dispose(old)},150);return}
 await boot;const v=tones.get(id);if(!v)throw Error('missing');
 if(active?.id===id&&active.ctx===ctx&&!active.failed)return;
 const generation=++prepareGeneration;if(active){if(active.voices.size)await new Promise(r=>setTimeout(r,100));if(generation!==prepareGeneration)throw Error('cancelled');dispose(active)}
 let d=await read('data',id);if(!d)throw Error('missing');
 // Recalibrate older natural-mode registrations lazily, preserving their IDs,
 // original files, names and preset references. A failed update leaves the old
 // calibration intact rather than deleting a working instrument.
 if(v.mode==='natural'&&d.calibrationVersion!==CALIBRATION_VERSION){
  try{
   let updated;
   if(v.kind==='sf2'){
    const f=await read('files',v.files[0]);if(!f)throw Error('missing');
    const buffer=await f.blob.arrayBuffer(),r=await rpc({type:'sf2',buffer,patch:v.patch,mode:v.mode,velocity:v.velocity},[buffer]);
    updated={...d,calibration:r.calibration,calibrationVersion:CALIBRATION_VERSION};
   }else{
    const entries=[];for(const x of d.entries){
     const f=await read('files',x.sourceId);if(!f)throw Error('missing');
     const {data,rate}=await decode(f.blob),nominal=440*2**((x.midi-69)/12);
     const r=await rpc({type:'sample',data,rate,nominal,mode:'natural'},[data.buffer]);
     entries.push({...x,hz:r.analysis.hz,rms:r.analysis.rms});
    }
    updated={...d,entries,calibrationVersion:CALIBRATION_VERSION};
   }
   if(generation!==prepareGeneration||!tones.has(id))throw Error('cancelled');
   await transact(tx=>{const r=tx.objectStore('tones').get(id);r.onsuccess=()=>{if(r.result)tx.objectStore('data').put(updated)}});
   d=updated;
  }catch(e){if(generation!==prepareGeneration||!tones.has(id))throw Error('cancelled');console.warn('NoteVane calibration update',e.message)}
 }
 if(generation!==prepareGeneration)throw Error('cancelled');
 const a={id,ctx,meta:v,entries:d.entries,calibration:d.calibration,voices:new Map(),buffers:new Map(),node:null,failed:false};
 if(v.kind==='sample'&&v.mode==='natural'){
  for(const x of a.entries){const file=await read('files',x.sourceId);if(!file)throw Error('missing');const b=await ctx.decodeAudioData(await file.blob.arrayBuffer());let peak=0;for(let ch=0;ch<b.numberOfChannels;ch++)for(const z of b.getChannelData(ch))peak=Math.max(peak,Math.abs(z));x.gain=Math.min(4,.24/Math.max(.001,x.rms),.9/Math.max(.001,peak));a.buffers.set(x,{natural:b});}
 }
 if(v.kind==='sf2'&&v.mode==='natural'){
  if(!ctx.audioWorklet)throw Error('unsupported');await ctx.audioWorklet.addModule(new URL('sf2-worklet.js',scriptURL));
  if(generation!==prepareGeneration)throw Error('cancelled');
  const node=new AudioWorkletNode(ctx,'notevane-sf2',{numberOfInputs:0,numberOfOutputs:16,outputChannelCount:Array(16).fill(2)});a.node=node;
  try{const file=await read('files',v.files[0]);if(!file)throw Error('missing');
   const buffer=await file.blob.arrayBuffer();
   await new Promise((res,rej)=>{const timer=setTimeout(()=>rej(Error('timeout')),25000);
    node.port.onmessage=e=>{if(e.data.type==='ready'){clearTimeout(timer);res()}else if(e.data.type==='error'){clearTimeout(timer);a.failed=true;rej(Error(e.data.message))}};
    node.onprocessorerror=()=>{clearTimeout(timer);a.failed=true;rej(Error('processor'))};node.port.postMessage({type:'load',buffer,patch:v.patch},[buffer]);
   });node.port.onmessage=e=>{if(e.data.type==='error'){a.failed=true;api.error()}};node.onprocessorerror=()=>{a.failed=true;api.error()};
  }catch(e){dispose(a);throw e}
 }
 if(generation!==prepareGeneration){dispose(a);throw Error('cancelled')}
 active=a;v.rangeKeys=(v.kind==='sf2'?a.calibration:a.entries).map(x=>x.midi);
}
function entry(id,hz){if(!custom(id)||active?.id!==id)return null;const xs=active.entries;if(!xs.length)return active.meta;return xs.reduce((best,x)=>Math.abs(Math.log(x.hz/hz))<Math.abs(Math.log(best.hz/hz))?x:best)}
function range(id){const v=tones.get(id);if(!v||!v.rangeKeys?.length)return null;const keys=[...new Set(v.rangeKeys)].sort((a,b)=>a-b);return v.kind==='sf2'&&v.mode==='natural'?{keys,bounds:[keys[0],keys.at(-1)],strict:true}:{bounds:[keys[0]-3,keys.at(-1)+3],strict:false}}
let voiceSerial=0;
function voice(ctx,id,hz,dest,midi,startAt=ctx.currentTime){
 const a=active;if(!a||a.id!==id||a.ctx!==ctx||a.failed)throw Error('missing');const gain=ctx.createGain();gain.gain.value=0;gain.connect(dest);const now=startAt;
 if(a.node){
  const allowed=Array.from({length:16},(_,i)=>i).filter(i=>i!==9);let ch=allowed.find(i=>!a.voices.has(i));if(ch===undefined){const old=[...a.voices.values()].find(v=>v.retiring);if(old){ch=old.ch;old.clean()}else throw Error('polyphony')}
  const key=Number.isInteger(midi)?clamp(midi,0,127):nominalMidi(hz),nominal=440*2**((key-69)/12),cal=a.calibration.find(x=>x.midi===key),nearest=a.calibration.reduce((best,x)=>!best||Math.abs(x.midi-key)<Math.abs(best.midi-key)?x:best,null);
  const trim=ctx.createGain();trim.gain.value=clamp(.23/Math.max(.015,nearest?.rms||.12),.25,10);a.node.connect(trim,ch);trim.connect(gain);
  const tune=f=>1200*Math.log2(f/nominal)-(cal?.correction??nearest?.correction??0);
  const serial=++voiceSerial;const send=m=>a.node.port.postMessage({...m,ch,serial});
  send({type:'on',key,cents:tune(hz),velocity:a.meta.velocity,at:now});
  let timer,finished=false,callback;const v={ch,context:ctx,gain,retiring:false,last:tune(hz),setFrequency(f,time=ctx.currentTime){const c=tune(f);if(Math.abs(c-v.last)>.0001){v.last=c;send({type:'tune',cents:c,at:time})}},stop(time,done){if(finished||v.retiring)return;v.retiring=true;callback=done;timer=setTimeout(()=>v.clean(),Math.max(0,(time-ctx.currentTime)*1000))},clean(){if(finished)return;finished=true;clearTimeout(timer);try{send({type:'off'});a.node.disconnect(trim,ch);trim.disconnect();gain.disconnect()}catch{}a.voices.delete(ch);callback?.()}};
  a.voices.set(ch,v);return v;
 }
 const x=entry(id,hz);if(!x)throw Error('sample');
 let b=a.buffers.get(x);if(!b){const make=(data,rate)=>{const z=ctx.createBuffer(1,data.length,rate);z.copyToChannel(data,0);return z};b=x.data?{natural:make(x.data,x.rate)}:{cycle:make(x.cycle,ctx.sampleRate),attack:make(x.attack,x.rate)};a.buffers.set(x,b)}
 const sources=[],nodes=[];let loop,attack,osc;
 if(b.natural){loop=ctx.createBufferSource();loop.buffer=b.natural;loop.playbackRate.value=hz/x.hz;loop.loop=false;const g=ctx.createGain();g.gain.value=x.gain;loop.connect(g);g.connect(gain);nodes.push(g);sources.push(loop);loop.start(now)}
 else{loop=ctx.createBufferSource();loop.buffer=b.cycle;loop.loop=true;loop.playbackRate.value=hz*b.cycle.length/b.cycle.sampleRate;
  const body=ctx.createGain();body.gain.value=1.48;loop.connect(body);body.connect(gain);nodes.push(body);sources.push(loop);loop.start(now);
  osc=ctx.createOscillator();osc.type='sine';osc.frequency.value=hz;const g=ctx.createGain();g.gain.value=.25;osc.connect(g);g.connect(gain);nodes.push(g);sources.push(osc);osc.start(now);
  attack=ctx.createBufferSource();attack.buffer=b.attack;attack.playbackRate.value=hz/x.hz;const ag=ctx.createGain();ag.gain.value=.35;ag.gain.setTargetAtTime(0,now+.2,.055);attack.connect(ag);ag.connect(gain);nodes.push(ag);sources.push(attack);attack.start(now);attack.stop(now+.6)}
 let stopped=false;return {context:ctx,gain,setFrequency(f,time){loop.playbackRate.setTargetAtTime(b.natural?f/x.hz:f*b.cycle.length/b.cycle.sampleRate,time,.018);osc?.frequency.setTargetAtTime(f,time,.018);if(attack)attack.playbackRate.setTargetAtTime(f/x.hz,time,.018)},stop(time,done){if(stopped)return;stopped=true;for(const s of sources)try{s.stop(time)}catch{}setTimeout(()=>{for(const n of [...sources,...nodes,gain])try{n.disconnect()}catch{}done?.()},Math.max(0,(time-ctx.currentTime)*1000)+20)}};
}
function locale(){refreshMenu();const e=el('customMessage');if(e?.dataset.key)e.textContent=t(e.dataset.key,e._vars);if(pending?.kind==='sample')sampleRows(pending.samples)}
function init(options){api=options;el('customManage').onclick=()=>{refreshMenu();el('customDialog').showModal()};el('customClose').onclick=()=>el('customDialog').close();el('customDialog').addEventListener('cancel',e=>{if(busy)e.preventDefault()});el('customFiles').onchange=()=>{resetPending();el('customConsent').checked=false;el('customProcessConsent').checked=false;msg('音源を確認してください。')};el('customInspect').onclick=inspect;el('customRegister').onclick=register;el('customPatch').onchange=()=>{if(pending?.kind==='sf2')el('customName').value=pending.patches[Number(el('customPatch').value)]?.name.slice(0,60)||''};el('customPersist').onclick=async()=>{try{const ok=await navigator.storage?.persist?.();msg(ok?'端末内の永続保存が許可されました。':'永続保存は保証されません。元の音源ファイルを保管してください。')}catch{msg('永続保存は保証されません。元の音源ファイルを保管してください。')}};
 boot=all('tones').then(xs=>{tones=new Map(xs.filter(v=>custom(v.id)).map(v=>[v.id,v]));refreshMenu();return Promise.all([...tones.values()].filter(v=>!v.rangeKeys).map(async v=>{const d=await read('data',v.id);v.rangeKeys=(v.kind==='sf2'?d?.calibration:d?.entries)?.map(x=>x.midi)||[]})).then(()=>api.range?.())}).catch(()=>msg('端末内保存を利用できません。',{},true));
}
window.NVCustom={range,is:custom,ensureOption,init,locale,renderInfo,prepare,entry,voice,ready:()=>boot,has:id=>tones.has(id),label:id=>tones.get(id)?.name||t('独自音源（未登録）'),cancelPrepare:()=>{prepareGeneration++},dispose:()=>{prepareGeneration++;dispose(active)}};
})();
