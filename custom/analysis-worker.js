import {loadBank,getPatches,makeSynth,renderNote} from './sf2-common.js';
import {analyzeSample,naturalSample} from './sample-analysis.js';
self.onmessage=e=>{const m=e.data;let synth;try{
 if(m.type==='catalog'){const bank=loadBank(m.buffer);postMessage({ok:true,patches:getPatches(bank)})}
 else if(m.type==='sf2'){
  const bank=loadBank(m.buffer),p=m.patch; synth=makeSynth(24000,bank);const entries=[],calibration=[];
  for(const midi of [36,42,48,54,60,66,72,78,84,90,96,102]){
   try{const nominal=440*2**((midi-69)/12),a=renderNote(synth,p,midi,.85,m.velocity),s=analyzeSample(a,24000,nominal);
    const correction=1200*Math.log2(s.hz/nominal);
    if(Math.abs(correction)>150)continue;
    calibration.push({midi,hz:s.hz,rms:s.rms,correction});
    if(m.mode==='stable')entries.push({...s,midi});
   }catch{}
  }
  if(!calibration.length)throw Error('pitch');
  postMessage({ok:true,entries,calibration});
 }else if(m.type==='sample'){
  const a=analyzeSample(m.data,m.rate,m.nominal||0);
  postMessage({ok:true,analysis:{hz:a.hz,confidence:a.confidence,rms:a.rms},entry:m.mode==='stable'?a:naturalSample(m.data,m.rate,a,false)});
 }else throw Error('type')
 }catch(e){postMessage({ok:false,error:String(e.message).slice(0,100)})}finally{synth?.destroy()}};
