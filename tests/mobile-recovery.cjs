const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('index.html','utf8').split('<script type="module">')[1].split('</script>')[0];
const part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const harness=`
let time=0,sequence=0,timers=new Map(),intervals=new Map(),events=new Map(),requests=0,sourceClosed=0,resyncs=0,flushes=0;
const performance={now:()=>time},document={visibilityState:'visible',addEventListener(){}},navigator={},window={};
const setTimeout=(f,delay)=>{let id=++sequence;timers.set(id,{f,at:time+delay});return id},clearTimeout=id=>timers.delete(id);
const setInterval=f=>{const id=++sequence;intervals.set(id,f);return id},clearInterval=id=>intervals.delete(id);
async function micro(){for(let i=0;i<8;i++)await Promise.resolve()}
async function advance(ms){const target=time+ms;await micro();while(true){const entries=[...timers].sort((a,b)=>a[1].at-b[1].at);if(!entries.length||entries[0][1].at>target)break;let [id,x]=entries[0];time=x.at;timers.delete(id);x.f();await micro()}time=target;await micro()}
const mockGain=()=>({gain:{value:1},connect(){},disconnect(){this.disconnected=true}});
let contexts=[];
class FakeAudio{
 constructor(){this.raw='running';this.reported=null;this.currentTime=2;this.resumeCalls=0;this.suspendCalls=0;this.available=0;this.fail=false;this.suspendFail=false;this.closed=false;this.listeners=[];this.destination={};this.sampleRate=48000;contexts.push(this)}
 get state(){return this.raw==='closed'?'closed':this.reported||this.raw}
 addEventListener(e,f){if(e==='statechange')this.listeners.push(f)}
 change(v){this.raw=v;for(const f of this.listeners)Promise.resolve().then(f)}
 resume(){this.resumeCalls++;if(this.fail||time<this.available)return Promise.reject(Error('unavailable'));this.reported=null;this.change('running');return Promise.resolve()}
 suspend(){this.suspendCalls++;if(this.suspendFail)return Promise.reject(Error('unavailable'));this.change('suspended');return Promise.resolve()}
 close(){this.closed=true;this.change('closed');return Promise.resolve()}
 createGain(){return mockGain()}
 createMediaStreamSource(stream){this.input=stream;return {connect(){},disconnect(){sourceClosed++}}}
 createAnalyser(){return {fftSize:0}}
}
window.AudioContext=FakeAudio;
let audio=null,master=null,metroGain=null,micMode='idle',stream=null,micContext=null,micSource=null,analyser=null,buffer=null;
let metroOn=false,metroPending=false,metroTimer=null,metroNeedsResync_UNUSED=false,nextTime=0,scheduled=[],refMode='off',refPending=false,chordOn=false,chordPending=false,targetToneVoice=null,targetTonePending=false,studioMode=null,studioPending=false,progressionOn=false,progressionDeadline=0;
let recordRun=null,wakeWanted=false,wakeLock=null,refTarget=null,backCandidate=null,backCandidateCount=0,backLast=0;
const fields=new Map(),$=id=>{if(!fields.has(id))fields.set(id,{hidden:true,textContent:'',querySelector(){return this},classList:{toggle(){}},dataset:{},setAttribute(){}});return fields.get(id)};
const T=k=>k,LT=(e,k)=>e.textContent=k,status=(id,k)=>$(id).textContent=k;
function setMetroGain(){}function rebuildLights(){}function resetAnalysis(){}function clearHistory(){}function clearReading(){}function showLevel(){}function setRefGain(){}function updatePracticeDisplay(){}function message(){}function stopAll(){metroOn=false;micMode='idle'}function flushMetroNodes(){flushes++}function queueMetro(){}function resyncMetro(){resyncs++;nextTime=audio.currentTime+.1}
function killRef(){}function startRefOsc(){}function refreshChordAudio(){}function refreshStudioAudio(){}function stopTargetTone(){}function createTargetToneVoice(){}function tunerVisible(){return true}
const chordTunerTarget=null,progressDuration=()=>1000,liveAudioStream=s=>!!s&&s.getAudioTracks().some(t=>t.readyState==='live');
`;
const tests=`
(async()=>{
 function begin(raw='running'){resetRecoveryCycle();metroOn=true;micMode='idle';audio=new FakeAudio();audio.raw=raw;master=mockGain();observeAudioContext(audio,'output');return audio}
 let a=begin('interrupted');a.available=time+700;recoverPractice(false,true);await advance(850);assert.equal(a.raw,'running');assert(a.resumeCalls>=2);assert.equal(intervals.size,1);assert.equal(outputInterrupted(),false);
 resetRecoveryCycle();a=begin('interrupted');a.fail=true;recoverPractice(false,true);await advance(8000);assert(a.resumeCalls<=6);assert.equal(outputInterrupted(),true);assert.equal($('resumePanel').hidden,false);const tried=a.resumeCalls;await advance(20000);assert.equal(a.resumeCalls,tried);
 metroOn=false;resetRecoveryCycle();a.fail=false;await advance(8000);assert.equal(a.resumeCalls,tried,'stop must not retry');
 a=begin('interrupted');a.fail=true;document.visibilityState='hidden';recoverPractice(false,true);await advance(5000);assert.equal(a.resumeCalls,0);document.visibilityState='visible';a.fail=false;recoverPractice(false,true);await advance(50);assert.equal(a.raw,'running');
 a=begin('suspended');a.reported='running';inspectAudioClock(a,'output',time);await advance(1601);inspectAudioClock(a,'output',time);await micro();assert(a.suspendCalls>0&&a.resumeCalls>0);assert.equal(a.raw,'running');a.currentTime+=.5;inspectAudioClock(a,'output',time+10);assert.equal(clockStalled(a),false);assert.equal(outputInterrupted(),false);
 a=begin('suspended');a.reported='running';a.fail=true;a.suspendFail=true;const oldMaster=master;inspectAudioClock(a,'output',time);await advance(1601);inspectAudioClock(a,'output',time);await advance(4000);assert.notEqual(audio,a);assert(a.closed);assert(oldMaster.disconnected);assert.equal(audio.raw,'running');
 metroOn=false;micMode='mic';const track={readyState:'live',muted:false};stream={getAudioTracks:()=>[track]};const oldMic=micContext=new FakeAudio();oldMic.raw='closed';micSource={disconnect(){sourceClosed++}};resetRecoveryCycle();recoverPractice(false,true);await micro();assert.notEqual(micContext,oldMic);assert.equal(micContext.input,stream);assert.equal(requests,0);assert(sourceClosed>0);
 track.readyState='ended';assert(microphoneInterrupted());const mic=micContext;recoverPractice(false,true);await advance(10000);assert.equal(micContext,mic);
 recordRun={stopping:false,recorder:{state:'paused',resume(){this.state='recording'}},stream:{getAudioTracks:()=>[{readyState:'live',muted:false}]}};assert(recordInterrupted());recoverPractice(false,true);assert.equal(recordRun.recorder.state,'recording');assert.equal(recordInterrupted(),false);
 console.log('PASS: delayed interruption, retry bounds, hidden/explicit stop, falsely-running clock repair, failed repair replacement, live-track microphone context reconstruction, ended-track privacy, paused recorder');
})().catch(e=>{console.error(e);process.exitCode=1})
`;
vm.runInNewContext(harness+part('function createOutputContext(){','function setMetroGain(')+part('let wakeRequest=','document.addEventListener(\'keydown\'')+tests,{assert,console,process});
