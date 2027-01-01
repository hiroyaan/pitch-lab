// SF2 only; validate RIFF framing before invoking the third-party parser.
import {SoundBankLoader, SpessaSynthProcessor, SpessaLog} from './sf2-core.js';
export function loadBank(buffer){
 const v=new DataView(buffer), str=(i,n)=>String.fromCharCode(...new Uint8Array(buffer,i,n));
 if(buffer.byteLength<32||buffer.byteLength>64*1024*1024||str(0,4)!=='RIFF'||str(8,4)!=='sfbk'||v.getUint32(4,true)+8!==buffer.byteLength)throw Error('format');
 let version=false, sections=new Set(), tables=new Map(), sampleLength=0;
 const scan=(start,end,kind)=>{for(let i=start;i<end;){if(i+8>end)throw Error('chunk');const id=str(i,4),n=v.getUint32(i+4,true),next=i+8+n+(n&1);if(next>end)throw Error('chunk');if(id==='LIST'){if(n<4||kind)throw Error('list');const child=str(i+8,4);if(sections.has(child))throw Error('duplicate');sections.add(child);scan(i+12,i+8+n,child)}else if(kind==='INFO'&&id==='ifil'){if(n!==4||v.getUint16(i+8,true)!==2)throw Error('version');version=true}else if(kind==='sdta'&&id==='smpl'){if(n%2)throw Error('sample length');sampleLength=n/2}else if(kind==='pdta'){if(tables.has(id))throw Error('table duplicate');tables.set(id,{start:i+8,n})} i=next;}};
 scan(12,buffer.byteLength,'');if(!version||!['INFO','sdta','pdta'].every(k=>sections.has(k)))throw Error('sections');
 const sizes={phdr:38,pbag:4,pmod:10,pgen:4,inst:22,ibag:4,imod:10,igen:4,shdr:46};
 if(!sampleLength)throw Error('samples');
 for(const [id,size] of Object.entries(sizes)){const a=tables.get(id);if(!a||!a.n||a.n%size||a.n/size>(['shdr','inst','phdr'].includes(id)?8193:262144))throw Error('table')}
 const sh=tables.get('shdr');for(let i=sh.start;i<sh.start+sh.n-46;i+=46){const a=v.getUint32(i+20,true),b=v.getUint32(i+24,true),l=v.getUint32(i+28,true),r=v.getUint32(i+32,true),rate=v.getUint32(i+36,true),type=v.getUint16(i+44,true);if(a>=b||b>sampleLength||((l!==0||r!==0)&&(l<a||r>b||l>r))||rate<4000||rate>192000||(type&0x8010))throw Error('sample header')}
 const bank=SoundBankLoader.fromArrayBuffer(buffer);
 if(!bank.presets.length||bank.presets.length>2048||bank.samples.length>8192||bank.instruments.length>8192)throw Error('bank');
 return bank;
}
export function getPatches(bank){return bank.presets.filter(p=>!p.isDrum&&p.program>=0&&p.program<128&&p.bankMSB>=0&&p.bankMSB<128&&p.bankLSB>=0&&p.bankLSB<128).map(p=>({name:String(p.name).slice(0,80),msb:p.bankMSB,lsb:p.bankLSB,program:p.program}));}
export function makeSynth(rate,bank){
 const s=new SpessaSynthProcessor(rate,{effectsEnabled:false,eventsEnabled:false,decodedSampleBudget:64*1024*1024,maxBufferSize:128});
 s.soundBankManager.addSoundBank(bank,'local');return s;
}
export function selectPatch(s,ch,p){
 s.controllerChange(ch,120,0);
 s.controllerChange(ch,0,p.msb);s.controllerChange(ch,32,p.lsb);s.programChange(ch,p.program);
 const x=s.midiChannels[ch].preset;
 if(!x||x.program!==p.program||x.bankMSB!==p.msb||x.bankLSB!==p.lsb||x.isDrum)throw Error('patch');
 s.controllerChange(ch,7,127);s.controllerChange(ch,11,127);
}
export function renderNote(s,p,midi,seconds=.85,velocity=96){
 s.stopAll(true);selectPatch(s,0,p);s.midiChannels[0].setSystemParameter('fineTune',0);s.noteOn(0,midi,velocity);
 const count=Math.round(s.sampleRate*seconds),a=new Float32Array(count),l=new Float32Array(128),r=new Float32Array(128);
 for(let pos=0;pos<count;pos+=128){const n=Math.min(128,count-pos);l.fill(0);r.fill(0);s.process(l,r,0,n);for(let i=0;i<n;i++)a[pos+i]=(l[i]+r[i])*.5}
 s.stopAll(true);return a;
}
