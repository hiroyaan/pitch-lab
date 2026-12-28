const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('index.html','utf8').split('<script type="module">')[1].split('</script>')[0];
const code=s.slice(s.indexOf('let keyboardOctave=4'),s.indexOf('function renderKeyboardKeys(){'));
vm.runInNewContext(`
let renders=0,audioRefreshes=0;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),keysSelected=new Map([[60,{cent:-13.7,level:37}]]),MAX_KEYS=12;
function renderKeyboardKeys(){renders++}
function syncKeyboardKeys(){}function renderKeyboardVoices(){}function refreshStudioAudioIf(){audioRefreshes++}function message(){}
`+code+`
assert.equal(keyboardSwipeStep(-60,3,350),1);assert.equal(keyboardSwipeStep(60,3,350),-1);
for(const [x,y] of [[5,0],[18,1],[90,120],[0,100],[-70,80]])assert.equal(keyboardSwipeStep(x,y,350),0);
assert.equal(keyboardSwipeStep(-50,1,220),1);assert.equal(keyboardSwipeStep(-50,1,800),0);
assert.equal(keyboardPinchSpan(100,50),2);assert.equal(keyboardPinchSpan(100,130),1);
assert.equal(keyboardPinchSpan(100,106),null);assert.equal(keyboardPinchSpan(3,100),null);
const wh=(x,y,shiftKey=false,ctrlKey=false,deltaMode=0)=>keyboardWheelDelta({deltaX:x,deltaY:y,shiftKey,ctrlKey,deltaMode},350);
assert.equal(wh(60,1),60);assert.equal(wh(1,60),0);assert.equal(wh(0,60,true),60);assert.equal(wh(60,0,false,true),0);assert.equal(wh(-3,1,false,false,1),-48);
setKeyboardWindow(7,1,true);assert.equal(keyboardOctave,6);assert.equal(keyboardSpan,1);assert(keyboardSpanManual);
setKeyboardWindow(-1,2);assert.equal(keyboardOctave,2);assert.equal(keyboardSpan,2);assert.equal(renders,2);assert.deepEqual([...keysSelected],[[60,{cent:-13.7,level:37}]]);assert.equal(audioRefreshes,0);
setKeyboardWindow(2,2);assert.equal(renders,2);
chooseKeyboardNote(61);assert(keysSelected.has(61));chooseKeyboardNote(61);assert(!keysSelected.has(61));assert.equal(audioRefreshes,2);
for(let n=61;n<80;n++)chooseKeyboardNote(n);assert.equal(keysSelected.size,12);
for(let oct=2;oct<=6;oct++)for(const span of [1,2]){const k=keyboardSpecs(oct,span);assert.equal(k.keys.length,span*12+1);assert.equal(k.keys[0].midi,(oct+1)*12);assert.equal(k.keys.at(-1).midi,k.keys[0].midi+span*12)}
console.log('PASS swipe direction, distance and axis thresholds; pinch thresholds; wheel normalization; range bounds; no selected-pitch or audio mutation; toggle and maximum polyphony; all 10 keyboard layouts');
`,{assert,console});
