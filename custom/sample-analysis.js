// Single-note analysis only. Processing is performed locally after consent.
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),rms=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/Math.max(1,x.length));
function norm(x,target){let peak=0;for(const v of x)peak=Math.max(peak,Math.abs(v));const scale=Math.min(target/Math.max(1e-8,rms(x)),.9/Math.max(1e-8,peak));return Float32Array.from(x,v=>v*scale)}
export function analyzeSample(input,rate,nominal=0){
 if(!Number.isFinite(rate)||rate<8000||rate>192000||input.length<rate*.12)throw Error('short');
 let peak=0;for(const v of input){if(!Number.isFinite(v))throw Error('sample');peak=Math.max(peak,Math.abs(v))}
 if(peak<.0001)throw Error('silent');const onset=Math.max(0,input.findIndex(v=>Math.abs(v)>peak*.025)-Math.round(rate*.005));
 let start=onset+Math.round(rate*.13);if(start+rate*.12>=input.length)start=onset;
 const len=Math.min(input.length-start,Math.round(rate*.30)),y=input.slice(start,start+len),mean=y.reduce((a,b)=>a+b,0)/y.length;
 for(let i=0;i<y.length;i++)y[i]-=mean;
 if(rms(y)<peak*.015)throw Error('silent');
 // Normalized lag correlation, decimated if needed, with interpolation.
 const step=Math.max(1,Math.floor(rate/12000)),lo=Math.max(2,Math.floor(rate/(nominal?nominal*1.10:2200))),hi=Math.min(Math.floor(len/3),Math.ceil(rate/(nominal?nominal*.90:35)));
 if(lo>=hi)throw Error('pitch');
 const ac=new Float64Array(hi+2);for(let k=lo;k<=hi;k++){let ab=0,aa=0,bb=0;for(let i=0;i+k<len;i+=step){const a=y[i],b=y[i+k];ab+=a*b;aa+=a*a;bb+=b*b}ac[k]=ab/Math.sqrt(aa*bb||1)}
 let max=0;for(let k=lo+1;k<hi;k++)if(ac[k]>=ac[k-1]&&ac[k]>ac[k+1])max=Math.max(max,ac[k]);
 let k=lo+1;while(k<hi&&!(ac[k]>=ac[k-1]&&ac[k]>ac[k+1]&&ac[k]>=Math.max(.60,max*.91)))k++;
 if(k>=hi)throw Error('pitch');
 const frac=clamp(.5*(ac[k-1]-ac[k+1])/(ac[k-1]-2*ac[k]+ac[k+1]||1),-.5,.5),period=k+frac,hz=rate/period;
 if(!Number.isFinite(hz)||hz<30||hz>2500)throw Error('pitch');
 const mid=start+Math.max(Math.ceil(period*4),Math.floor(len*.5));
 const sample=i=>{const j=Math.floor(i),t=i-j;return (input[j]||0)*(1-t)+(input[j+1]||0)*t};
 let cycle=new Float32Array(256);for(let i=0;i<256;i++){for(let j=-3;j<=3;j++)cycle[i]+=sample(mid+(j+i/256)*period)/7}
 // Align the fundamental to a sine; reconstruct only resolved harmonics.
 let re=[],im=[];const maxH=Math.min(48,Math.floor(rate/(2*hz))-1);for(let h=1;h<=maxH;h++){let a=0,b=0;for(let i=0;i<256;i++){const w=2*Math.PI*h*i/256;a+=cycle[i]*Math.cos(w);b-=cycle[i]*Math.sin(w)}re[h]=a/128;im[h]=b/128}
 const theta=-Math.PI/2-Math.atan2(im[1],re[1]);cycle=new Float32Array(256);
 for(let h=1;h<=maxH;h++){const a=re[h],b=im[h];for(let i=0;i<256;i++){const w=2*Math.PI*h*i/256+h*theta;cycle[i]+=a*Math.cos(w)-b*Math.sin(w)}}
 if(rms(cycle)<1e-6)throw Error('pitch');
 // Normalize and trim attacks to 24 kHz.
 const rateOut=Math.min(24000,rate),size=Math.min(Math.round(.32*rateOut),Math.floor((input.length-onset)*rateOut/rate));
 let attack=Float32Array.from({length:size},(_,i)=>sample(onset+i*rate/rateOut));const avg=attack.reduce((a,b)=>a+b,0)/attack.length;attack=norm(attack.map(v=>v-avg),.22);
 for(let i=0;i<attack.length;i++)attack[i]*=Math.min(1,i/Math.max(1,rateOut*.004),(attack.length-1-i)/Math.max(1,rateOut*.03));
 return {hz,confidence:ac[k],rms:rms(y),rate:rateOut,cycle:norm(cycle,.26),attack};
}
export function naturalSample(input,rate,analysis,loopAllowed){
 // Keep original waveform but limit imported decoded data to 10 seconds.
 const data=input.slice(0,Math.min(input.length,rate*10));let peak=0;for(const v of data)peak=Math.max(peak,Math.abs(v));
 const gain=Math.min(4,.24/Math.max(.001,analysis.rms),.9/Math.max(.001,peak));
 let loopStart=0,loopEnd=0;
 if(loopAllowed&&data.length>rate*.45){
  const period=rate/analysis.hz,lo=Math.floor(rate*.20),hi=Math.min(data.length-Math.ceil(period)*3,Math.floor(rate*.65)),n=Math.floor((hi-lo)/period);
  if(n>5){loopStart=lo/rate;loopEnd=(lo+n*period)/rate}
 }
 return {hz:analysis.hz,rms:analysis.rms,rate,data,gain,loopStart,loopEnd}
}
