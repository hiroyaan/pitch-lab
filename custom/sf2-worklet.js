import {loadBank, makeSynth, selectPatch} from './sf2-common.js';
class NoteVaneSF2 extends AudioWorkletProcessor{
 constructor(){super();this.s=null;this.patch=null;this.left=new Float32Array(128);this.right=new Float32Array(128);this.keys=new Map();this.port.onmessage=e=>{const m=e.data;try{
  if(m.type==='load'){this.s?.destroy();this.s=makeSynth(sampleRate,loadBank(m.buffer));this.patch=m.patch;selectPatch(this.s,0,this.patch);this.port.postMessage({type:'ready'});}
  else if(m.type==='dispose'){this.s?.destroy();this.s=null;this.keys.clear();}
  else if(this.s&&Number.isInteger(m.ch)&&m.ch>=0&&m.ch<16&&m.ch!==9){
   if(m.type==='on'){selectPatch(this.s,m.ch,this.patch);this.s.midiChannels[m.ch].setSystemParameter('fineTune',m.cents);this.keys.set(m.ch,m.key);this.s.noteOn(m.ch,m.key,m.velocity);}
   else if(m.type==='tune'&&this.keys.has(m.ch))this.s.midiChannels[m.ch].setSystemParameter('fineTune',m.cents);
   else if(m.type==='off'){this.s.controllerChange(m.ch,120,0);this.keys.delete(m.ch);}
  }
 }catch(e){this.port.postMessage({type:'error',message:String(e.message).slice(0,100)});}}}
 process(inputs,outputs){try{if(this.s){const len=outputs[0][0].length;for(let i=0;i<len;i+=128){const n=Math.min(128,len-i);this.left.fill(0);this.right.fill(0);if(i===0&&len<=128)this.s.process(this.left,this.right,0,n,outputs);else {const temp=outputs.map(o=>o.map(()=>new Float32Array(n)));this.s.process(this.left,this.right,0,n,temp);temp.forEach((o,ch)=>o.forEach((v,k)=>outputs[ch][k].set(v,i)))}}}}catch(e){this.port.postMessage({type:'error',message:'render'});this.s?.destroy();this.s=null;}return true}
}
registerProcessor('notevane-sf2',NoteVaneSF2);
