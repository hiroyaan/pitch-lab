const fs=require('fs'),assert=require('node:assert/strict');
const s=fs.readFileSync('index.html','utf8').split('<script type="module">')[1].split('</script>')[0];
const dsp=Function(s.slice(0,s.indexOf('const LANGS='))+'return {detectPitch,dbfs,centsBetween};')();
let seed=88;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
const err=(a,b)=>Math.abs(dsp.centsBetween(a,b));
let fails=[],count=0,max=0,weak=0,t=0;
for(const rate of [44100,48000,96000]) for(const hz of [20,22,27.5,29.135,40,60,82.4,123.47,220,261.63,442,661.23,1024,1760,2093,3520,4186,4900,5000])for(const amps of [[1],[1,.6,.25],[.1,1,.6],[0,1,.6]]) {
 const N=rate>64000?32768:16384,phase=rnd()*6.28,amp=.0005;
 const x=Float32Array.from({length:N},(_,i)=>amp*amps.reduce((a,b,j)=>a+b*Math.sin(2*Math.PI*hz*(j+1)*i/rate+phase),0)+.002);
 let start=performance.now(),r=dsp.detectPitch(x,rate);t+=performance.now()-start;count++;
 if(!r||err(r.frequency,hz)>.1)fails.push({rate,hz,amps,frequency:r?.frequency,err:r?err(r.frequency,hz):null});
 if(r){max=Math.max(max,err(r.frequency,hz));weak++;}
}
let falsePositive=0;
for(let j=0;j<120;j++){let x=Float32Array.from({length:8192},()=>.1*(rnd()-.5));if(dsp.detectPitch(x,48000))falsePositive++;}
console.log(JSON.stringify({count,weak,max,avgMs:t/count,falsePositive,failCount:fails.length,fails:fails.slice(0,30)},null,2));
assert.equal(falsePositive,0);assert.equal(fails.length,0);
// Identical seeded signals across SNR conditions; compare within-band outputs.
for(const snr of [30,20,10,5,0]){
 seed=203;let ok=0,detected=0,octaveErrors=0,max=0;
 for(const hz of [41.2034,65.4064,110,220,440,880,1760])for(const phase of [0,.89,2.1,3.3,4.9]){
  const noiseRms=.1*Math.sqrt((1+.6**2+.25**2)/2)*10**(-snr/20);
  const x=Float32Array.from({length:8192},(_,i)=>{const p=2*Math.PI*hz*i/48000+phase;return .1*(Math.sin(p)+.6*Math.sin(2*p)+.25*Math.sin(3*p))+noiseRms*(rnd()-.5)*Math.sqrt(12)});
  const r=dsp.detectPitch(x,48000);if(r){detected++;const e=err(r.frequency,hz);max=Math.max(max,e);if(e<5)ok++;if(e>600)octaveErrors++}
 }
 console.log({snr,detected,within5cent:ok,octaveErrors,maxErrorCent:+max.toFixed(3)});
 assert.equal(octaveErrors,0);assert(ok>=(snr===0?30:34));
}
