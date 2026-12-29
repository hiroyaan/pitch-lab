// Exercise the actual shipped preset/state logic, not a parallel implementation.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('index.html','utf8').split('<script type="module">')[1].split('</script>')[0];
const part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const source=part('const lastValidNumber=','let settings=')+part('function numberField','function changed(')+part("const PRACTICE_KEY=",'// Root-relative chord sequences');
const ctx=vm.createContext({assert,console,Option:class{constructor(text,value){this.textContent=text;this.value=String(value)}}});
vm.runInContext(`
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const fields=new Map(),stored=new Map(),updates=[];
const defaults={transpose:['select-one','0',['0','2','9','7','14']],instrumentPreset:['select-one','',['','flute','trumpet','clarinet','alto','tenor','horn','low','tuba']],referenceNote:['select-one','9',Array.from({length:12},(_,i)=>String(i))],referenceOctave:['select-one','4',Array.from({length:9},(_,i)=>String(i))],presetSlot:['select-one','0',['0','1','2','3']],presetName:['text',''],bpm:['number','120',20,300],calibration:['number','442',410,480],beats:['number','4',0,12],chordRoot:['select-one','0',['0','1']],chordType:['select-one','0',['0','1']],chordOctave:['select-one','4',['2','3','4','5']],progressBeats:['number','4',1,32],progressLoop:['checkbox',''],metroMute:['checkbox','']};
const $=id=>{if(!fields.has(id)){const [type='button',value='',items,max]=defaults[id]||[];const e={type,value,defaultValue:value,min:type==='number'?String(items):'',max:type==='number'?String(max):'',checked:false,disabled:false,open:false,step:'1',dataset:{},focus(){},showModal(){this.open=true},close(){this.open=false},options:Array.isArray(items)?items.map(v=>({value:v})):[],add(v){this.options.push(v)},replaceChildren(){this.options=[];this.value=''}};Object.defineProperty(e,'valueAsNumber',{get(){return e.value===''?NaN:Number(e.value)}});fields.set(id,e)}return fields.get(id)};
let failWrite=false;
const localStorage={getItem:k=>stored.get(k)??null,setItem(k,v){if(failWrite&&k==='pitchlab-practice-v1')throw Error('quota');stored.set(k,v)}};
const params=['bpm','calibration','beats','transpose','referenceNote','referenceOctave','metroMute','micCorrection'],chordFields=['chordRoot','chordType','chordOctave'];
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
renderPresetConfirmation=()=>{};
function confirmSave(){while(presetPending)applyPresetConfirmation()}
for(let i=0;i<4;i++){$('presetSlot').value=String(i);$('presetName').value='練習 '+i;$('instrumentPreset').value='horn';applyInstrument('horn');$('bpm').value=String(70+i);$('metroMute').checked=i%2===0;chordMask=[false,false,false];savePractice();confirmSave();assert.equal(practicePresets[i].name,'練習 '+i);assert.equal(practicePresets[i].instrument,'horn');assert.equal(readPrefs(PRACTICE_SLOT_KEY,null),i)}
renderPresetConfirmation=()=>{};
const initial=stored.get(PRACTICE_KEY);
$('presetSlot').value='3';$('presetName').value='cancelled change';savePractice();assert(presetPending&&$('presetConfirmDialog').open);assert.equal(stored.get(PRACTICE_KEY),initial);cancelPresetConfirmation();assert(!presetPending&&!$('presetConfirmDialog').open);assert.equal(stored.get(PRACTICE_KEY),initial);
$('presetName').value='approved change';savePractice();assert(presetPending);applyPresetConfirmation();assert(presetPending.phase==='review');assert.equal(stored.get(PRACTICE_KEY),initial);applyPresetConfirmation();assert(!presetPending);assert.equal(readPrefs(PRACTICE_KEY,[])[3].name,'approved change');
$('presetName').value='練習 3';savePractice();confirmSave();
const saved=readPrefs(PRACTICE_KEY,[]);assert.equal(saved.length,4);assert.deepEqual(saved[3].mask,[false,false,false]);
$('presetName').value='draft';renderPresets();assert.equal($('presetName').value,'draft');renderPresets(3,true);assert.equal($('presetName').value,'練習 3');
for(let i=0;i<4;i++){$('presetSlot').value=String(i);$('bpm').value='280';$('instrumentPreset').value='';loadPractice();assert.equal(n('bpm'),70+i);assert.equal($('instrumentPreset').value,'horn');assert.deepEqual(chordMask,[false,false,false]);assert.equal($('metroMute').checked,i%2===0);assert.equal($('presetName').value,'練習 '+i)}
failWrite=true;const prior=stored.get(PRACTICE_KEY);$('presetName').value='unsaved';savePractice();confirmSave();assert.equal(stored.get(PRACTICE_KEY),prior);assert.equal($('presetName').value,'unsaved');assert.equal(updates.at(-1).error,true);
for(const v of [null,42,{},[],{settings:[]},{settings:'x'}])assert.equal(validPracticePreset(v),null);
assert(validPracticePreset({settings:{},name:'legacy'}));assert.equal(validInstrument('__proto__'),'');

failWrite=false;
const json=makePresetBackup(saved);assert.deepEqual(parsePresetBackup(json),saved);
assert.deepEqual(parsePresetBackup('\uFEFF'+json),saved);
const merged=mergePresetSlots(saved,[null,saved[3],null,null]);assert.equal(merged[0],saved[0]);assert.equal(merged[1],saved[3]);assert.equal(merged[2],saved[2]);assert.equal(merged[3],saved[3]);
assert(samePracticePreset(saved[0],JSON.parse(JSON.stringify(saved[0]))));
let changedPreset=JSON.parse(JSON.stringify(saved[0]));changedPreset.settings.bpm='81';assert(!samePracticePreset(saved[0],changedPreset));
const legacy=JSON.parse(JSON.stringify(saved[0]));delete legacy.instrument;delete legacy.adjustments;delete legacy.mask;delete legacy.progression;delete legacy.progressLoop;delete legacy.progressBeats;assert.equal(normalizePracticePreset(legacy).instrument,'');assert.equal(normalizePracticePreset(legacy).mask.length,3);
let invalid=0;
function reject(mutator){const obj=JSON.parse(json);mutator(obj);assert.throws(()=>parsePresetBackup(JSON.stringify(obj)));invalid++}
for(const [field,value] of [['format','other'],['version',2],['slots',[]],['slots',[null,null,null,null,null]],['extra',true]])reject(obj=>obj[field]=value);
for(const [field,value] of [['name','x'.repeat(41)],['name',3],['instrument','__proto__'],['instrument','alto'],['chordJust','true'],['progressBeats',0],['progressBeats',33],['progressLoop',1],['mask',[true,'false']],['mask',[true,true,true,true]],['adjustments',[{cent:101,level:100}]],['adjustments',[{cent:0,level:-1}]],['progression',Array(9).fill({})],['extra','x']])reject(obj=>obj.slots[0][field]=value);
for(const [field,value] of [['bpm',301],['bpm',0],['bpm',''],['bpm',null],['bpm',100.5],['bpm',true],['calibration',409],['calibration',481],['transpose','1'],['beats',-1],['beats',13],['referenceNote',12],['referenceOctave',9],['metroMute','false'],['micCorrection',0]])reject(obj=>obj.slots[0].settings[field]=value);
for(const [field,value] of [['chordRoot',12],['chordType',99],['chordOctave',1]])reject(obj=>obj.slots[0].chord[field]=value);
reject(obj=>delete obj.slots[0].settings.bpm);
reject(obj=>delete obj.slots[0].chord.chordType);
reject(obj=>obj.slots[0].progression=[{root:12,kind:0,oct:4,just:true}]);
reject(obj=>obj.slots[0].progression=[{root:0,kind:0,oct:4,just:'false'}]);
reject(obj=>obj.slots[0].progression=[{root:0,kind:0,oct:4,just:true,adjustments:[{cent:101,level:100}]}]);
assert.throws(()=>parsePresetBackup('{broken'));assert.throws(()=>parsePresetBackup('x'.repeat(PRESET_MAX_BYTES+1)));
assert.throws(()=>parsePresetBackup(json.replace('"version": 1','"version": 1, "__proto__": {}')));
const before=currentStoredPresets();const incoming=[null,changedPreset,null,null];const pending={kind:'import',before,incoming,next:mergePresetSlots(before,incoming)};stored.set(PRACTICE_KEY,JSON.stringify([saved[2],...before.slice(1)]));assert(!commitPracticeSlots(pending));assert.equal(readPrefs(PRACTICE_KEY,[])[0].name,saved[2].name);

// Exhaustive occupied/empty and incoming masks (256 combinations), all mapping choices.
let defaultCases=0,routeCases=0;
for(let bm=0;bm<16;bm++)for(let im=1;im<16;im++){
 const base=Array.from({length:4},(_,i)=>bm&(1<<i)?saved[i]:null),inc=Array.from({length:4},(_,i)=>im&(1<<i)?{...saved[i],name:'incoming '+i}:null);
 const dst=defaultPresetDestinations(base,inc,'import',null),plan=planPresetDestinations(base,inc,dst);
 const selected=dst.filter(d=>d>=0);assert.equal(new Set(selected).size,selected.length);assert.equal(selected.length,Math.min(inc.filter(Boolean).length,base.filter(p=>!p).length));assert.equal(plan.overwrites,0);
 for(let i=0;i<4;i++){if(inc[i]&&!base[i])assert.equal(dst[i],i);if(!inc[i])assert.equal(dst[i],-1);if(base[i])assert.equal(plan.next[i],base[i])}
 defaultCases++;
}
for(let bm=0;bm<16;bm++)for(let im=1;im<16;im++){
 const base=Array.from({length:4},(_,i)=>bm&(1<<i)?saved[i]:null),inc=Array.from({length:4},(_,i)=>im&(1<<i)?{...saved[i],name:'incoming '+i}:null);
 for(let code=0;code<625;code++){let q=code;const dst=Array.from({length:4},()=>{const v=q%5-1;q=Math.floor(q/5);return v});const assigned=dst.filter((v,i)=>v!==-1&&inc[i]),unique=new Set(assigned);const p=planPresetDestinations(base,inc,dst);assert.equal(p.valid,assigned.length>0&&unique.size===assigned.length);if(p.valid){assert.equal(p.overwrites,[...unique].filter(d=>base[d]).length);for(let d=0;d<4;d++){const source=dst.findIndex((v,i)=>v===d&&inc[i]);assert.equal(p.next[d],source<0?base[d]:inc[source])}}routeCases++}
}
const emptyBank=[saved[0],null,saved[2],null],incomingSave=[saved[1],null,null,null];assert.equal(defaultPresetDestinations(emptyBank,incomingSave,'save',0)[0],1);
assert.equal(defaultPresetDestinations(saved,incomingSave,'save',0)[0],0);
assert(!planPresetDestinations(emptyBank,incomingSave,[99,-1,-1,-1]).valid);
stored.set(PRACTICE_KEY,JSON.stringify(emptyBank));practicePresets=emptyBank;renderPresets(0,true);$('presetName').value='Save as';savePractice();assert.equal(presetPending.destinations[0],1);applyPresetConfirmation();assert(!presetPending);assert.equal(practicePresets[0].name,saved[0].name);assert.equal(practicePresets[1].name,'Save as');assert.equal(selectedPracticeSlot(),1);
const beforeMove=stored.get(PRACTICE_KEY);$('presetName').value='Save elsewhere';savePractice();presetPending.destinations[1]=2;applyPresetConfirmation();assert.equal(presetPending.phase,'review');assert.equal(stored.get(PRACTICE_KEY),beforeMove);backPresetConfirmation();assert.equal(presetPending.phase,'choose');presetPending.destinations[1]=3;applyPresetConfirmation();assert.equal(readPrefs(PRACTICE_KEY,[])[3].name,'Save elsewhere');assert.equal(readPrefs(PRACTICE_KEY,[])[1].name,'Save as');
console.log('PASS '+defaultCases+' default assignment cases and '+routeCases+' routing combinations; save-as, review and back');
console.log('PASS 8 instrument mappings; 4-slot save/load; overwrite confirm/cancel; numeric boundary and blank edit; versioned JSON round-trip, merge, legacy; '+invalid+' invalid schemas rejected; write failure and concurrent change protected');

`,ctx);
