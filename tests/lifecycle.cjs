const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('index.html','utf8').split('<script type="module">')[1].split('</script>')[0];
const part=(a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const harness=`
function clockStalled(){return false}
let metroOn=true,metroTimer=null,scheduled=[],beat=0,sub=0,nextTime=0,metroNeedsResync=true;
let audio={state:'running',currentTime:30},metNodes=new Set,clicks=[],intervals=new Map,serial=0,flushed=0;
const $=()=>({checked:true}),n=id=>id==='bpm'?120:4,numBeats=()=>4,rhythm=()=>[{at:0,sound:true},{at:.5,sound:true}];
const clickAt=(t,strong,main)=>clicks.push({t,strong,main});
const setInterval=fn=>{const id=++serial;intervals.set(id,fn);return id};
const clearInterval=id=>intervals.delete(id);
`;
const test=`
armMetroClock();assert.equal(intervals.size,1);assert.equal(clicks.length,1);assert.equal(clicks[0].t,30.065);assert.equal(clicks[0].strong,true);
armMetroClock();assert.equal(intervals.size,1);assert.equal(clicks.length,1);
audio.currentTime=30.25;queueMetro();assert.equal(clicks.length,2);assert.ok(Math.abs(clicks[1].t-clicks[0].t-.25)<1e-9);
audio.state='suspended';pauseMetroClock();assert.equal(intervals.size,0);assert.equal(scheduled.length,0);queueMetro();assert.equal(clicks.length,2);
audio.currentTime=600;audio.state='running';armMetroClock();assert.equal(intervals.size,1);assert.equal(clicks.length,3);assert.equal(clicks[2].t,600.065);assert.equal(clicks[2].strong,true);
audio.currentTime=1200;queueMetro();assert.equal(clicks.length,4);assert.equal(clicks[3].t,1200.065);assert.equal(scheduled.length,1);
for(let i=0;i<200;i++){audio.currentTime+=.25;queueMetro()}assert.ok(scheduled.length<=128);
for(let i=0;i<20;i++){audio.state='suspended';pauseMetroClock();assert.equal(intervals.size,0);audio.state='running';audio.currentTime+=100;armMetroClock();assert.equal(intervals.size,1)}
metroOn=false;clearInterval(metroTimer);metroTimer=null;armMetroClock();assert.equal(intervals.size,0);
console.log('PASS: delayed clock, 20 suspension cycles, no catch-up burst, exact subdivisions, one scheduler, bounded visual queue, explicit stop');
`;
vm.runInNewContext(harness+part('function queueMetro(){','function renderBeats(){')+part('function pauseMetroClock(){','function syncRecoveryUI(){')+test,{assert,console});
