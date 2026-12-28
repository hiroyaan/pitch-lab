const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('index.html','utf8').split('<script type="module">')[1].split('</script>')[0];
const code=s.slice(0,s.indexOf('const LANGS='))+
s.slice(s.indexOf('function chordTargetHz('),s.indexOf('function message('))+
s.slice(s.indexOf('function targetToneControls('),s.indexOf('function setView('))+
s.slice(s.indexOf('function makeChordWave('),s.indexOf('function refreshChordAudio('))+
s.slice(s.indexOf('const CHORDS='),s.indexOf('let chordJust='))+
`
function stopStudio(){}
let volume=25,pitch=442,view='tuner',chordTunerTarget=chordModel(0,4,0,442,true)[1],targetToneVoice=null,targetTonePending=false,targetToneToken=0;
let oscillatorStarts=0,oscillatorStops=0,delay=null,finish=null,oscList=[];
const button={setAttribute(k,v){this[k]=v}};
const $=id=>id==='targetToneBtn'?button:id==='workspace'?{dataset:{view}}:id==='chordTone'?{value:'harmonic'}:null;
function tunerVisible(){return ['tuner','both','duo'].includes(view)}
const n=id=>volume,a4=()=>pitch,targetFrequency=()=>999;
function setButton(e,html,running){e.html=html;e.running=running}
function message(id,msg,error){button.message=msg}
const param=()=>({value:0,setTargetAtTime(v){this.target=v},cancelScheduledValues(){}});
const master={};
const ctx={currentTime:2,createPeriodicWave(a,b){return {a,b}},createOscillator(){const o={frequency:param(),connect(){},disconnect(){this.disconnected=true},setPeriodicWave(wave){this.wave=wave},start(){oscillatorStarts++},stop(time){this.stoppedAt=time;oscillatorStops++}};oscList.push(o);return o},createGain(){return {gain:param(),connect(){},disconnect(){this.disconnected=true}}}};
function audioReady(){return delay?new Promise(r=>finish=()=>r(ctx)):Promise.resolve(ctx)}
(async()=>{
 // Every supported voice transfers exact just and equal frequency to oscillator.
 for(let k=0;k<24;k++)for(let root=0;root<12;root++)for(const just of [false,true]){
  for(const note of chordModel(root,4,k,pitch,just)){
   chordTunerTarget=note;
   await toggleTargetTone();
   assert.equal(button['aria-pressed'],'true');
   assert(Math.abs(targetToneVoice.osc.frequency.value-note.frequency)<1e-9);
   assert(Math.abs(targetToneVoice.osc.frequency.target-note.frequency)<1e-9);
   assert(Math.abs(targetToneVoice.gain.gain.target-.055)<1e-12);
   stopTargetTone();
   assert.equal(button['aria-pressed'],'false');
   assert.equal(targetToneVoice,null);
  }
 }
 const total=oscillatorStarts;
 chordTunerTarget=chordModel(0,4,0,442,true)[1];
 await toggleTargetTone();assert.equal(targetToneVoice.osc.frequency.value.toFixed(2),'328.52');
 pitch=440;volume=60;refreshTargetTone();
 assert.equal(targetToneVoice.osc.frequency.target.toFixed(2),'327.03');
 assert(Math.abs(targetToneVoice.gain.gain.target-.132)<1e-12);
 await toggleTargetTone();assert.equal(targetToneVoice,null);
 delay=true;
 const pending=toggleTargetTone();assert(targetTonePending);stopTargetTone();view='chord';finish();await pending;
 assert.equal(targetToneVoice,null);assert.equal(oscillatorStarts,total+1);
 assert.equal(oscillatorStarts,oscillatorStops);
 console.log('PASS: '+total+' oscillator targets (24 forms × 12 roots, both tunings, every voice); live recalibration, volume, stop, cancelled pending start.');
})().catch(e=>{console.error(e);fail(e)});
`;
vm.runInNewContext(code,{console,assert,fail:()=>{process.exitCode=1}});
