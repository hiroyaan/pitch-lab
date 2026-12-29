const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('index.html','utf8').split('<script type="module">')[1].split('</script>')[0];
const part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const dsp=part('const {detectPitch','const LANGS='),chords=part('const CHORDS=','let chordJust='),models=part('const MAX_CHORD_OFFSET','let studioReady='),keys=part('function keyboardSpecs','function renderKeyboardKeys');
const studio=part('function studioNotes','function updateStudioButtons'),rec=part('const RECORD_LIMIT_MS','function initRecording');
const soundback=part('function setReading','function clearReading')+part('function loop(now)','// Practice workspace');
const script=dsp+chords+models+keys+`
let checked=0;
for(let kind=0;kind<CHORDS.length;kind++)for(let root=0;root<12;root++)for(let just of [false,true]){
 const rows=chordModel(root,4,kind,442,just),settings=rows.map((r,i)=>({cent:(i-2)*3.7,level:i*15}));
 const adjusted=adjustedRows(rows,settings);
 for(let i=0;i<adjusted.length;i++){
  const a=adjusted[i];assert(Math.abs(centsBetween(a.frequency,rows[i].frequency)-settings[i].cent)<1e-8);
  assert(Math.abs(midiToHz(a.midi,442,a.delta)-a.frequency)<1e-8);assert.equal(a.level,settings[i].level);checked++;
 }
}
assert.equal(normalizeVoiceSettings([{cent:999,level:-4}],1)[0].cent,100);
assert.equal(normalizeVoiceSettings([{cent:999,level:-4}],1)[0].level,0);
assert.equal(normalizeVoiceSettings([],1)[0].level,100);
for(let oct=2;oct<=6;oct++)for(let span of [1,2]){
 const k=keyboardSpecs(oct,span);assert.equal(k.keys.length,12*span+1);assert.equal(k.white,7*span+1);
 assert.equal(k.keys[0].midi,(oct+1)*12);assert.equal(k.keys.at(-1).midi,k.keys[0].midi+12*span);
 for(const v of k.keys)assert.equal(v.black,[1,3,6,8,10].includes(v.midi%12));
}
for(const [id,[p,q,semi]] of Object.entries(BEAT_INTERVALS))for(const midi of [36,48,60,69,84]){
 const pure=beatModel(midi,442,id,0);assert.equal(pure.rate,0);
 const equal=beatModel(midi,442,id,pure.et);
 assert(Math.abs(equal.f2-midiToHz(midi+semi,442))<1e-8);
 const detune=beatModel(midi,442,id,5);assert(Math.abs(detune.rate-Math.abs(p*detune.f1-q*detune.f2))<1e-8);
}
let fields=new Map(),clock=0;
const field=id=>{if(!fields.has(id))fields.set(id,{value:({keyboardTone:'sine',keyboardVolume:'30',beatInterval:'P5',beatVolume:'25',targetMode:'auto',smoothing:'0',analysisMode:'standard',tolerance:'2'})[id]||'',textContent:'',style:{},classList:{toggle(){}},pause(){this.paused=true},load(){},removeAttribute(){},paused:true});return fields.get(id)};
const $=field,n=id=>Number($(id).value),a4=()=>442;
const param=()=>({value:0,setTargetAtTime(v){this.target=v}});
let started=0,stopped=0,keysSelected=new Map([[60,{cent:10,level:40}],[64,{cent:-14,level:100}]]),studioMode='keyboard',studioBank=null;
const master={},audio={currentTime:1,createGain(){return {gain:param(),connect(){},disconnect(){}}},createOscillator(){return {frequency:param(),connect(){},disconnect(){},start(){started++},stop(){stopped++;this.onended?.()},setPeriodicWave(){}}},createPeriodicWave(){return {}}};
function makeChordWave(){return null}
function stopStudio(){studioMode=null;stopStudioBank()}
function currentBeat(){return beatModel(69,442,'P5',5)}
function message(){} function status(){} function updatePracticeDisplay(){}
function LT(el,key){el.textContent=key}
function updateRecordingDisplay(){}
function renderRecordingList(){}
function put(id,value){$(id).textContent=value}
const performance={now:()=>clock};
let micMode='idle',stream=null;
let issuedStream=null,deny=false,pendingResolve=null,delayPermission=false;
function makeStream(){const track={readyState:'live',stopped:false,addEventListener(){},stop(){this.stopped=true;this.readyState='ended'}};return {track,getTracks(){return [track]},getAudioTracks(){return [track]},clone(){return makeStream()}}}
const navigator={mediaDevices:{getUserMedia:()=>{if(deny)return Promise.reject(Error('denied'));issuedStream=makeStream();return delayPermission?new Promise(r=>pendingResolve=()=>r(issuedStream)):Promise.resolve(issuedStream)}}};
class MediaRecorder{static isTypeSupported(v){return v.startsWith('audio/webm')}constructor(stream,options){this.stream=stream;this.mimeType=options?.mimeType||'audio/webm';this.state='inactive';this.listeners={}}addEventListener(k,fn){this.listeners[k]=fn}start(){this.state='recording'}stop(){this.state='inactive';this.listeners.dataavailable({data:new Blob(['recording'],{type:this.mimeType})});this.listeners.stop()}}
let urlId=0,revoked=[];const URL={createObjectURL:()=> 'blob:local-'+(++urlId),revokeObjectURL:v=>revoked.push(v)};
`+studio+rec.replace(/function updateRecordingDisplay\(\)\{[\s\S]*?\n\}\nfunction renderRecordingList\(loadPlayer=true\)\{[\s\S]*?\n\}\n/,'')+`
async function run(){
 refreshStudioAudio();assert.equal(started,2);assert.equal(studioBank.voices.get(60).gain.gain.target,.2);assert.equal(studioBank.voices.get(64).gain.gain.target,.5);
 assert(Math.abs(studioBank.voices.get(60).osc.frequency.target-midiToHz(60,442,10))<1e-8);
 keysSelected.get(60).cent=25;refreshStudioAudio();assert.equal(started,2);
 keysSelected.delete(64);refreshStudioAudio();assert.equal(stopped,1);stopStudio();assert.equal(stopped,2);
 studioMode='beat';refreshStudioAudio();assert.equal(studioBank.voices.size,2);stopStudio();assert.equal(started,stopped);
 assert.equal(recordingExtension('audio/mp4'),'m4a');assert.equal(recordingExtension('audio/webm;codecs=opus'),'webm');
 await startRecording();assert(recordRun&&recordRun.recorder.state==='recording');clock+=1234;stopRecording();assert.equal(recordings.length,1);assert.equal(recordings[0].duration,1234);assert(issuedStream.track.stopped);assert(recordings[0].blob.size>0);
 micMode='mic';stream=makeStream();await startRecording();assert(recordRun.stream!==stream);const clone=recordRun.stream;clock+=500;stopRecording();assert(!stream.track.stopped&&clone.track.stopped);assert.equal(recordings.length,2);
 selectedRecording=recordings[0];deleteRecording();assert.equal(recordings.length,1);assert.equal(revoked.length,1);
 micMode='idle';delayPermission=true;const p=startRecording();assert(recordPending);stopRecording();pendingResolve();await p;assert(!recordRun&&issuedStream.track.stopped);
 delayPermission=false;deny=true;await startRecording();assert(!recordPending&&!recordRun);deny=false;
 console.log('PASS '+checked+' individual chord targets; 10 keyboard spans; beat math for all six intervals; polyphonic retuning, relative gain and oscillator cleanup; local recording lifecycle, clone ownership, cancel and denial');
}
run().catch(e=>{console.error(e);fail()});
`;
vm.runInNewContext(script,{assert,console,Blob,setTimeout,clearTimeout,fail:()=>process.exitCode=1});
// Actual existing sound-back logic, including nearest note, lock and input timeout.
const backTest=dsp+soundback+`
let backCandidate=null,backCandidateCount=0,refMode='back',refTarget=null,backLast=0,smoothed=null,prevMidi=null,data=null,history=[],lastGraph=0,lastDraw=0,chordTunerTarget=null,frequency=0,gain=0;
const a4=()=>442,offset=()=>0,selectedMidi=()=>69,measurementFrequency=m=>midiToHz(m,442);
const values={smoothing:0,tolerance:2,refVolume:25},elems=new Map();
const $=id=>{if(!elems.has(id))elems.set(id,{value:id==='targetMode'?'auto':id==='analysisMode'?'standard':'',style:{},parentElement:{}});return elems.get(id)};
const n=id=>values[id],fmt=x=>String(x),labelMidi=x=>String(x);function LT(){}function showQuality(){}function drawTunerNote(){}function drawGauge(){}function retuneRef(f){frequency=f}function setRefGain(g){gain=g}function lifecycleFrame(){}function measure(){}function renderBeats(){}function tickProgression(){}function drawHistory(){}function updatePracticeDisplay(){}function requestAnimationFrame(){}
setReading(460,.99,10);assert.equal(gain,0);setReading(460,.99,20);assert(Math.abs(frequency-midiToHz(70,442))<1e-8);assert(gain>0);
$('targetMode').value='lock';setReading(460,.99,40);setReading(460,.99,50);assert.equal(frequency,442);
loop(601);assert.equal(gain,0);assert.equal(refTarget,null);
console.log('PASS existing Sound Back: nearest note, locked target, two-reading validation and timeout mute');
`;vm.runInNewContext(backTest,{assert,console});
