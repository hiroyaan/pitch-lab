// Exercise the actual shipped preset/state logic, not a parallel implementation.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('index.html','utf8').split('<script type="module">')[1].split('</script>')[0];
const part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const source=part('const lastValidNumber=','let settings=')+part('function numberField','function changed(')+part("const PRACTICE_KEY=",'// Root-relative chord sequences');
const ctx=vm.createContext({assert,console,Option:class{constructor(text,value){this.textContent=text;this.value=String(value)}}});
vm.runInContext(`
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const fields=new Map(),stored=new Map(),updates=[];
const defaults={transpose:['select-one','0',['0','2','9','7','14']],instrumentPreset:['select-one','',['','flute','trumpet','clarinet','alto','tenor','horn','low','tuba']],referenceNote:['select-one','9',Array.from({length:12},(_,i)=>String(i))],referenceOctave:['select-one','4',Array.from({length:9},(_,i)=>String(i))],presetSlot:['select-one','0',['0','1','2','3']],presetName:['text',''],bpm:['number','120',20,300],calibration:['number','442',410,480],beats:['number','4',0,12],chordRoot:['select-one','0',['0','1']],chordType:['select-one','0',['0','1']],progressBeats:['number','4',1,32],progressLoop:['checkbox',''],metroMute:['checkbox','']};
const $=id=>{if(!fields.has(id)){const [type='button',value='',items,max]=defaults[id]||[];const e={type,value,defaultValue:value,min:type==='number'?String(items):'',max:type==='number'?String(max):'',checked:false,disabled:false,options:Array.isArray(items)?items.map(v=>({value:v})):[],add(v){this.options.push(v)},replaceChildren(){this.options=[];this.value=''}};Object.defineProperty(e,'valueAsNumber',{get(){return e.value===''?NaN:Number(e.value)}});fields.set(id,e)}return fields.get(id)};
let failWrite=false;
const localStorage={getItem:k=>stored.get(k)??null,setItem(k,v){if(failWrite&&k==='pitchlab-practice-v1')throw Error('quota');stored.set(k,v)}};
const params=['bpm','calibration','beats','transpose','referenceNote','referenceOctave','metroMute','micCorrection'],chordFields=['chordRoot','chordType'];
const NOTE_NAMES=['C','C#'],CHORDS=[['','major','', [0,4,7]],['m','minor','',[0,3,7]]];
const T=(key,v={})=>key.replace('{n}',v.n),formatPitchBase=v=>v,transpose=()=>n('transpose'),currentChord=()=>CHORDS[n('chordType')];
let chordJust=false,chordMask=[true,false,true],chordAdjustments=[{cent:3,level:40},{cent:0,level:100},{cent:0,level:100}],progression=[],studioReady=true;
const normalizeVoiceSettings=(a,count)=>Array.from({length:count},(_,i)=>a?.[i]||{cent:0,level:100}),validProgression=v=>Array.isArray(v)?v:[];
function changed(id){syncInstrumentSelection();save()}function save(){stored.set('settings',JSON.stringify(captureValues(params)))}function message(id,key,error){updates.push({id,key,error})}
function stopAll(){}function clearChordContext(){}function updatePracticeDisplay(){}function resetAnalysis(){}function clearHistory(){}function clearReading(){}function rebuildLights(){}function updateLabels(){}function renderChord(){}function renderBeat(){}function saveChord(){}function saveProgression(){}function renderProgression(){}
`+source+`
assert.equal(practicePresets.length,4);assert.equal(n('bpm'),120);
$('bpm').value='';assert.equal(n('bpm'),120);$('bpm').value='999';assert.equal(n('bpm'),120);numberField('bpm');assert.equal(n('bpm'),300);
$('bpm').value='1';numberField('bpm');assert.equal(n('bpm'),20);$('bpm').value='';numberField('bpm');assert.equal(n('bpm'),20);
for(const [key,[trans,concert]] of Object.entries(INSTRUMENTS)){$('instrumentPreset').value=key;applyInstrument(key);assert.equal($('instrumentPreset').value,key);assert.equal(transpose(),trans);assert.equal((n('referenceOctave')+1)*12+n('referenceNote')-trans,concert)}
$('instrumentPreset').value='trumpet';applyInstrument('trumpet');$('transpose').value='9';syncInstrumentSelection();assert.equal($('instrumentPreset').value,'');
for(let i=0;i<4;i++){$('presetSlot').value=String(i);$('presetName').value='練習 '+i;$('instrumentPreset').value='horn';applyInstrument('horn');$('bpm').value=String(70+i);$('metroMute').checked=i%2===0;chordMask=[false,false,false];savePractice();assert.equal(practicePresets[i].name,'練習 '+i);assert.equal(practicePresets[i].instrument,'horn');assert.equal(readPrefs(PRACTICE_SLOT_KEY,null),i)}
const saved=readPrefs(PRACTICE_KEY,[]);assert.equal(saved.length,4);assert.deepEqual(saved[3].mask,[false,false,false]);
$('presetName').value='draft';renderPresets();assert.equal($('presetName').value,'draft');renderPresets(3,true);assert.equal($('presetName').value,'練習 3');
for(let i=0;i<4;i++){$('presetSlot').value=String(i);$('bpm').value='280';$('instrumentPreset').value='';loadPractice();assert.equal(n('bpm'),70+i);assert.equal($('instrumentPreset').value,'horn');assert.deepEqual(chordMask,[false,false,false]);assert.equal($('metroMute').checked,i%2===0);assert.equal($('presetName').value,'練習 '+i)}
failWrite=true;const prior=stored.get(PRACTICE_KEY);$('presetName').value='unsaved';savePractice();assert.equal(stored.get(PRACTICE_KEY),prior);assert.equal($('presetName').value,'unsaved');assert.equal(updates.at(-1).error,true);
for(const v of [null,42,{},[],{settings:[]},{settings:'x'}])assert.equal(validPracticePreset(v),null);
assert(validPracticePreset({settings:{},name:'legacy'}));assert.equal(validInstrument('__proto__'),'');
console.log('PASS 8 instrument mappings; 4-slot save/load and name persistence; all-muted chord; numeric boundary and blank edit; legacy/malformed records; failed writes preserve data and draft');
`,ctx);
