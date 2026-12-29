const fs=require('fs'),assert=require('node:assert/strict'),vm=require('vm');
const text=fs.readFileSync('index.html','utf8').split('<script type="module">')[1].split('</script>')[0];
const dsp=text.slice(0,text.indexOf('const LANGS='));
const runtime=text.slice(text.indexOf('// Runtime layer:'),text.indexOf("$('calibrateMic').addEventListener"));
const stub=`function microphoneInterrupted(){return false}
let clock=0,mode='mic',micMode='mic',refMode='off',chordOn=false,targetToneVoice=null,metroOn=false,misses=0,lastMeasure=0,smoothed=null,data=null,history=[],backCandidate=null,backCandidateCount=0;
let studioMode=null,studioPending=null;
let chordTunerTarget=null,measurementFrequency=()=>440,a4=()=>440,rate=48000,amp=.05,frequency=440,noise=0,seed=27;
const fields=new Map(),$=id=>{if(!fields.has(id))fields.set(id,{value:({analysisMode:'standard',sensitivityMode:'auto',sensitivity:'-50',micCorrection:'0',knownFrequency:'440'})[id]||'',paused:true,textContent:'',style:{},classList:{toggle(){}},setAttribute(k,v){this[k]=v}});return fields.get(id)};
const n=id=>Number($(id).value);
function setReading(f,c,now,r=true,raw=f){data={frequency:f,confidence:c,rawFrequency:raw};showQuality(c)}
function clearHistory(){history=[]}
function clearReading(){data=null;showQuality(null)}
function updateLabels(){updateGate()}
function save(){}
function message(id,key,error=false){$(id).textContent=key;$(id).error=error}
function showLevel(db){}
const perf={now:()=>clock},performance=perf;
let micContext={sampleRate:rate},buffer=new Float32Array(16384),demoBuffer=new Float32Array(16384);
const analyser={getFloatTimeDomainData(b){for(let i=0;i<b.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let x=2*Math.PI*frequency*i/rate; b[i]=amp*(Math.sin(x)+.4*Math.sin(2*x))+noise*(seed/4294967296-.5)}}};
function frame(ms=55){clock+=ms;measure(clock)}
`;
vm.runInNewContext(dsp+stub+runtime+`
for(const mode of Object.keys(ANALYSIS_PROFILES)){
 $('analysisMode').value=mode;resetAnalysis();misses=0;
 for(const f of [20,41.2,440,1760,5000]){frequency=f;for(let k=0;k<4;k++)frame();assert(data,mode+' '+f);assert(Math.abs(centsBetween(data.frequency,f))<.1);}
}
$('analysisMode').value='sensitive';resetAnalysis();amp=.00005;frequency=440;frame();assert(data&&Math.abs(centsBetween(data.frequency,440))<.1);
$('sensitivityMode').value='manual';$('sensitivity').value='-50';resetAnalysis();frame();frame();assert(!data);
$('sensitivity').value='-95';frame();assert(data);
$('sensitivityMode').value='auto';resetAnalysis();amp=0;noise=.001;for(let i=0;i<8;i++)frame();assert(!data);assert(noiseFloor!==null);assert(effectiveGate> -85);
amp=.02;noise=0;frequency=439.5;for(let i=0;i<28;i++)frame();assert(data);calibrationReference();assert(! $('calibrationMessage').error);assert(Math.abs(n('micCorrection')-centsBetween(440,439.5))<.02);assert(Math.abs(centsBetween(data.frequency,440))<.02);
micMode='demo';calibrationReference();assert($('calibrationMessage').error);
$('micCorrection').value='0';correctionInput();assert.equal(n('micCorrection'),0);
console.log('PASS all four profiles × five frequencies; -89 dBFS weak signal; manual gate rejection/recovery, adaptive noise floor, external frequency correction and demo rejection');
`,{console,assert});
