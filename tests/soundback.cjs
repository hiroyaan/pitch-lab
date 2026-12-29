const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8').split('<script type="module">')[1].split('</script>')[0];
const block=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
const control=block('function stopMic(){',"$('micBtn').addEventListener('click',startMic);")+block('function setRefGain(value)',"$('refBtn').addEventListener('click',()=>toggleReference('tone'));");
const harness=`
let micMode='idle',micToken=0,micStartTask=null,micPendingContext=null,micContext=null,stream=null,micSource=null,analyser=null,buffer=null,showDemo=false,misses=0,data=null;
let refMode='off',refPending=false,refPendingMode=null,backOwnsMic=false,refToken=0,refOsc=null,refGain=null,refTarget=null,backCandidate=null,backCandidateCount=0,backLast=0;
let chordOn=false,chordPending=false,started=0,stopped=0,requests=0,delay=false,deny=null,outputFailure=false,queue=[],contexts=[],issued=[],recording=null;
const fields=new Map();
const $=id=>{if(!fields.has(id)){const set=new Set();fields.set(id,{textContent:'',value:id==='toneType'?'sine':'25',classList:{add:k=>set.add(k),remove:k=>set.delete(k),contains:k=>set.has(k),toggle(k,v){v?set.add(k):set.delete(k)}},setAttribute(k,v){this[k]=v}})}return fields.get(id)};
const param=()=>({value:0,setTargetAtTime(v){this.target=v}});
const performance={now:()=>10},a4=()=>442,n=()=>25,master={},pickedRef=()=>442,measurementFrequency=()=>442,hzToMidi=()=>69,offset=()=>0,labelMidi=()=> 'A4';
function LT(e,t){e.textContent=t}function LM(e,t){e.textContent=t}function setButton(e,t){e.textContent=t}
function message(id,t,error){$(id).textContent=t;$(id).error=!!error}function status(id,t){$(id).textContent=t}
function observeAudioContext(){}function resetInterruptedInput(){}function syncRecoveryUI(){}function updateLabels(){}function updatePracticeDisplay(){}function resetAnalysis(){}function clearHistory(){}function clearReading(){data=null}function showLevel(){}function stopStudio(){}function stopChord(){}
function makeStream(){const callbacks={};const track={readyState:'live',stop(){this.readyState='ended'},addEventListener(k,f){callbacks[k]=f},end(){this.readyState='ended';callbacks.ended?.()}};return {track,getTracks:()=>[track],getAudioTracks:()=>[track],clone:makeStream}}
class MicContext{constructor(){this.state='suspended';this.sampleRate=48000;contexts.push(this)}async resume(){this.state='running'}async close(){this.state='closed'}createMediaStreamSource(){return {connect(){},disconnect(){}}}createAnalyser(){return {}}}
const window={AudioContext:MicContext};
const navigator={mediaDevices:{getUserMedia(){requests++;if(deny){const e=new Error(deny);e.name=deny;return Promise.reject(e)}const s=makeStream();issued.push(s);return delay?new Promise(resolve=>queue.push(()=>resolve(s))):Promise.resolve(s)}}};
function cloneRecordingStream(){return recording?.clone()||null}
const audio={currentTime:1,createOscillator(){return {frequency:param(),connect(){},disconnect(){},start(){started++},stop(){stopped++}}},createGain(){return {gain:param(),connect(){},disconnect(){}}}};
function audioReady(){return outputFailure?Promise.reject(Error('no output')):Promise.resolve(audio)}
const flush=async()=>{for(let i=0;i<8;i++)await Promise.resolve()};
const idle=()=>{assert.equal(micMode,'idle');assert.equal(refMode,'off');assert.equal(refPending,false);assert.equal(backOwnsMic,false);assert.equal(refOsc,null)};
`;
const tests=`
(async()=>{
 // Automatic ownership; start once, stop both.
 await toggleReference('back');assert.equal(micMode,'mic');assert.equal(refMode,'back');assert(backOwnsMic);assert.equal(requests,1);const a=stream;
 await toggleReference('back');idle();assert.equal(a.track.readyState,'ended');
 // Existing manual microphone; no duplicate permission request or track stop.
 await startMic();const b=stream;await toggleReference('back');assert(!backOwnsMic);assert.equal(stream,b);assert.equal(requests,2);
 await toggleReference('back');assert.equal(micMode,'mic');assert.equal(b.track.readyState,'live');stopMic();idle();
 // Manual permission already pending; a cancelled back must not cancel it.
 delay=true;const manual=startMic();await flush();const back=toggleReference('back');await flush();assert.equal(requests,3);assert(refPending&&!backOwnsMic);
 await toggleReference('back');assert.equal(micMode,'pending');queue.shift()();await Promise.all([manual,back]);assert.equal(micMode,'mic');assert.equal(refMode,'off');stopMic();idle();
 // Pending manual request also joins successfully.
 const manual2=startMic();await flush();const back2=toggleReference('back');await flush();queue.shift()();await Promise.all([manual2,back2]);assert.equal(refMode,'back');assert(!backOwnsMic);await toggleReference('back');assert.equal(micMode,'mic');stopMic();idle();
 // Auto permission cancellation, then new acquisition before stale stream returns.
 const old=toggleReference('back');await flush();assert(backOwnsMic&&refPending);const late=issued.at(-1);
 await toggleReference('back');idle();const newBack=toggleReference('back');await flush();const fresh=issued.at(-1);
 queue.shift()();await old;assert.equal(late.track.readyState,'ended');assert(refPending);queue.shift()();await newBack;assert.equal(stream,fresh);assert.equal(refMode,'back');stopMic();idle();
 // Denial, no device, and unsupported API.
 delay=false;for(const name of ['NotAllowedError','NotFoundError']){deny=name;await toggleReference('back');idle();assert($('micMessage').error)}
 deny=null;const api=navigator.mediaDevices;navigator.mediaDevices=null;await toggleReference('back');idle();assert($('micMessage').error);navigator.mediaDevices=api;
 // Audio failure must abandon any mic we start, including a late stream.
 delay=true;outputFailure=true;const noAudio=toggleReference('back');await flush();await noAudio;idle();while(queue.length){queue.shift()();await flush()}outputFailure=false;delay=false;
 // External microphone end closes the reference, no orphan oscillators.
 await toggleReference('back');stream.track.end();idle();
 // Switching to continuous drone releases an auto mic; drone remains independent.
 await toggleReference('back');const c=stream;await toggleReference('tone');assert.equal(c.track.readyState,'ended');assert.equal(micMode,'idle');assert.equal(refMode,'tone');stopReference();idle();
 // Recorder clone shares source but has independent stop ownership.
 recording=makeStream();const pre=requests;await toggleReference('back');assert.equal(requests,pre);const clone=stream;assert.notEqual(clone,recording);stopReference();idle();assert.equal(clone.track.readyState,'ended');assert.equal(recording.track.readyState,'live');recording=null;
 // Existing explicit synthetic test mode is retained; no microphone prompt.
 micMode='demo';const preDemo=requests;await toggleReference('back');assert.equal(refMode,'back');assert.equal(requests,preDemo);stopReference();assert.equal(micMode,'demo');stopMic();idle();
 assert.equal(started,stopped);assert(contexts.every(c=>c.state==='closed'));assert(issued.every(s=>s.track.readyState==='ended'));console.log('PASS Sound Back automatic/independent/pending microphone ownership, stale permission and cancellation, denial, missing API/device, audio failure, track end, drone transition, recorder clone and demo; balanced oscillators and contexts');
})().catch(e=>{console.error(e);fail()})
`;
vm.runInNewContext(harness+control+tests,{assert,console,fail:()=>process.exitCode=1});
