import {loadBank, makeSynth, selectPatch} from './sf2-common.js';
class NoteVaneSF2 extends AudioWorkletProcessor{
 constructor(){super();this.s=null;this.patch=null;this.left=new Float32Array(128);this.right=new Float32Array(128);this.keys=new Map();this.events=[];
 this.port.onmessage=e=>{const m=e.data;try{
  if(m.type==='load'){this.s?.destroy();this.s=makeSynth(sampleRate,loadBank(m.buffer));this.patch=m.patch;selectPatch(this.s,0,this.patch);this.keys.clear();this.events=[];this.port.postMessage({type:'ready'});}
  else if(m.type==='dispose'){this.s?.destroy();this.s=null;this.keys.clear();this.events=[];}
  else if(this.s&&Number.isInteger(m.ch)&&m.ch>=0&&m.ch<16&&m.ch!==9){
   if(m.type==='off'){this.events=this.events.filter(x=>x.serial!==m.serial);this.apply(m)}
   else if(m.type==='on'||m.type==='tune'){this.events.push({...m,frame:Number.isFinite(m.at)?Math.round(m.at*sampleRate):currentFrame});this.events.sort((a,b)=>a.frame-b.frame)}
  }
 }catch(e){this.port.postMessage({type:'error',message:String(e.message).slice(0,100)});}}}
 apply(m){
  if(m.type==='on'){selectPatch(this.s,m.ch,this.patch);this.s.midiChannels[m.ch].setSystemParameter('fineTune',m.cents);this.keys.set(m.ch,m.serial);this.s.noteOn(m.ch,m.key,m.velocity)}
  else if(this.keys.get(m.ch)===m.serial){if(m.type==='tune')this.s.midiChannels[m.ch].setSystemParameter('fineTune',m.cents);else if(m.type==='off'){this.s.controllerChange(m.ch,120,0);this.keys.delete(m.ch)}}
 }
 process(inputs,outputs){try{if(this.s){const len=outputs[0][0].length;let i=0;
  while(i<len){
   while(this.events.length&&this.events[0].frame<=currentFrame+i)this.apply(this.events.shift());
   const end=Math.min(len,i+128,Math.max(i+1,(this.events[0]?.frame??Infinity)-currentFrame)),n=end-i;
   this.left.fill(0);this.right.fill(0);
   if(i===0&&n===len)this.s.process(this.left,this.right,0,n,outputs);
   else{const temp=outputs.map(o=>o.map(()=>new Float32Array(n)));this.s.process(this.left,this.right,0,n,temp);temp.forEach((o,ch)=>o.forEach((v,k)=>outputs[ch][k].set(v,i)))}
   i=end;
  }
 }}catch(e){this.port.postMessage({type:'error',message:'render'});this.s?.destroy();this.s=null;}return true}
}
registerProcessor('notevane-sf2',NoteVaneSF2);
