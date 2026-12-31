const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('index.html','utf8').split('<script type="module">')[1].split('</script>')[0];
const core=s.slice(0,s.indexOf('captureStatic();applyStatic();'))+s.slice(s.indexOf('const CHORDS='),s.indexOf('let chordJust='));
const ctx=vm.createContext({console,assert,URLSearchParams,navigator:{languages:['ja-JP']},localStorage:{getItem(){return null}}});
vm.runInContext(core+`
assert.equal(lang,'ja');
assert.equal(notation,'cde');
assert.equal(LANGS.length,12);
assert.equal(Object.keys(STRINGS).length,519);
assert.equal(STRINGS['音を読み、響きを合わせる。'][1],'Read the sound. Find your harmony.');
assert.equal(STRINGS['自動基準音'][1],'Auto Reference Tone');
for(const v of Object.values(STRINGS)){assert.equal(v.length,12);assert(v.every(x=>x.length))}
notation='german';
assert.deepEqual(NOTE_NAMES.map(formatPitchBase),['C','Cis','D','Es','E','F','Fis','G','As','A','B','H']);
assert.equal(formatSpelled('B♭4'),'B4');assert.equal(formatSpelled('B4'),'H4');assert.equal(formatSpelled('E♯4'),'Eis4');assert.equal(formatSpelled('B𝄫4'),'Heses4');
notation='solfege';
assert.equal(formatSpelled('B♭4'),'シ♭4');assert.equal(formatSpelled('C♯4'),'ド♯4');
let cases=0,notes=0;
for(const l of LANGS){lang=l;for(const n of ['cde','solfege','german']){notation=n;
 for(let r=0;r<12;r++)for(let k=0;k<24;k++){
  const rows=chordModel(r,4,k,442,true);
  assert(T(CHORDS[k][1]).length);assert(T(CHORDS[k][2]).length);
  for(const row of rows){
    const display=formatSpelled(row.name);assert(display.length);assert(/\\d$/.test(display));
    const msg=T('{note}（{degree}度）をチューナーで練習',{note:display,degree:row.degree});assert(msg.includes(display));assert(!msg.includes('{'));
    notes++;
  }
 }
 cases++;
}}
assert.equal(cases,36);console.log('PASS',cases,'language/notation combinations,',notes,'chord-note labels, 519 translated UI entries; German H/B verified');
`,ctx);
