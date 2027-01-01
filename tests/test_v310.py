from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import mimetypes,json,math,http.server,threading,os
ROOT=Path(__file__).resolve().parents[1]
os.chdir(ROOT)
inject="""window.NV_TEST={CHORDS,chordModel,rangePlan,rawChordRows,chordRows,tuningOffsets,normalizePracticePreset,parsePresetBackup,makePresetBackup,captureCurrentPreset,liveChordPlan,getAudio:()=>audio,getBank:()=>chordBank,trace:[],stopChord};const oldClick=clickAt;clickAt=(time,strong,main)=>{if(main)NV_TEST.trace.push({type:'beat',time});return oldClick(time,strong,main)};const oldRefresh=refreshChordAudio;refreshChordAudio=(...args)=>{if(args.length>1)NV_TEST.trace.push({type:'chord',time:args[1],actual:audio.currentTime,rows:args[0].rows.map(x=>[x.midi,x.frequency])});return oldRefresh(...args)};"""
class H(http.server.SimpleHTTPRequestHandler):
 def do_GET(self):
  if urlparse(self.path).path=='/test-index.html':
   body=Path('index.html').read_text().replace('</script>\n</body></html>',inject+'\n</script>\n</body></html>').encode()
   self.send_response(200);self.send_header('Content-Type','text/html; charset=utf-8');self.send_header('Content-Length',str(len(body)));self.end_headers();self.wfile.write(body);return
  return super().do_GET()
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),H);threading.Thread(target=server.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required','--no-proxy-server'])
 c=b.new_context(service_workers='block',viewport={'width':390,'height':844});q=c.new_page();errors=[];q.on('pageerror',lambda e:errors.append(str(e)))
 q.goto(base+'test-index.html');q.wait_for_function('window.NV_TEST');q.evaluate('NVCustom.ready()');q.locator('#progressionPanel').evaluate('(e)=>e.open=true')
 def click(id):q.locator('#'+id).evaluate('(e)=>e.click()')
 def value(id,v):q.locator('#'+id).evaluate('(e,v)=>{e.value=v;e.dispatchEvent(new Event("change"))}',str(v))
 def sel(id,v):value(id,v)
 # Exhaustive interval/inversion/voicing conservation for every chord and pitch across ranges.
 r=q.evaluate("""()=>{let total=0,shifted=0,warning=0;const {CHORDS,rangePlan,rawChordRows}=NV_TEST;for(let root=0;root<12;root++)for(let kind=0;kind<CHORDS.length;kind++)for(let oct=2;oct<=5;oct++)for(const tone of ['flute','oboe','clarinet','sax','bassoon','trumpet','horn','trombone','euphonium','tuba','piano','organ','strings','choir']){const v={root,kind,oct,just:true,profile:'original',inversion:0,voicing:'standard',adjustments:[]};const raw=rawChordRows(v),p=rangePlan(raw,tone,'auto');if(p.shift)shifted++;if(!p.valid)warning++;for(let j=0;j<raw.length;j++){if(p.rows[j].midi!==raw[j].midi+12*p.shift||Math.abs(p.rows[j].frequency/raw[j].frequency-2**p.shift)>1e-8||p.rows[j].sourceIndex!==raw[j].sourceIndex)throw Error('interval')}total++}return {total,shifted,warning}}""")
 print('Range property tests',r,flush=True);assert r['shifted']>0
 sel('chordTone','tuba');sel('chordRoot','0');sel('chordOctave','5');sel('chordRange','auto');a=q.evaluate('NV_TEST.liveChordPlan()');assert a['shift']<0 and a['valid'];sel('chordRange','keep');a=q.evaluate('NV_TEST.liveChordPlan()');assert not a['valid'] and a['shift']==0
 # C major -> G major -> F major -> C major. Validate tonic interval and common-tone correction.
 sel('chordTone','harmonic');sel('chordOctave','4');sel('chordType','0');click('chordJI')
 items=q.evaluate("""()=>[0,7,5,0].map(root=>({root,kind:0,oct:4,just:true,profile:'original',inversion:0,voicing:'standard',adjustments:[]}))""")
 offsets=q.evaluate("""items=>['root','tonic','common'].map(m=>NV_TEST.tuningOffsets(items,m))""",items)
 print('Offsets',offsets,flush=True);assert offsets[0]==[0,0,0,0];assert abs(offsets[1][1]-(1200*math.log2(1.5)-700))<1e-8
 assert max(abs(x) for x in offsets[2])<=35 and abs(offsets[2][1])>1
 # Existing v1 backup with absent new fields, and both new fields roundtrip.
 p0=q.evaluate('NV_TEST.captureCurrentPreset()');p0['chord'].pop('chordRange');p0.pop('progressTuning')
 old=q.evaluate('p=>NV_TEST.parsePresetBackup(NV_TEST.makePresetBackup([p,null,null,null]))[0]',p0)
 assert old['progressTuning']=='root' and old['chord']['chordRange']=='keep'
 sel('chordRange','auto');sel('progressTuning','common')
 p1=q.evaluate('NV_TEST.captureCurrentPreset()');new=q.evaluate('p=>NV_TEST.parsePresetBackup(NV_TEST.makePresetBackup([p,null,null,null]))[0]',p1)
 assert new['progressTuning']=='common' and new['chord']['chordRange']=='auto'
 print('Legacy and new preset roundtrip PASS',flush=True)
 # Shared audio time; two beats per chord and triplet subdivision, metro started first.
 click('progressClear')
 for root in [0,7,5,0]:sel('chordRoot',root);click('progressAdd')
 value('bpm',240);value('progressBeats',2);sel('rhythm','3');click('metroBtn');q.wait_for_timeout(260);click('progressPlay')
 q.wait_for_function("!document.querySelector('#progressPlay').classList.contains('running')",timeout=7000)
 trace=q.evaluate('NV_TEST.trace');beats=[x['time'] for x in trace if x['type']=='beat'];chords=[x for x in trace if x['type']=='chord']
 assert len(chords)==4,trace
 delta=[min(abs(x['time']-y) for y in beats) for x in chords];periods=[chords[i+1]['time']-chords[i]['time'] for i in range(3)]
 print('Shared transport',delta,periods,'lookahead',[round(x['time']-x['actual'],4) for x in chords],flush=True)
 assert max(delta)<1e-9 and max(abs(x-.5) for x in periods)<1e-8 and all(x['time']>=x['actual'] for x in chords)
 click('metroBtn')
 # Silent progression then join metronome; no rephase (each later boundary remains shared).
 q.evaluate('NV_TEST.trace=[]');value('progressBeats',1);q.locator('#progressLoop').evaluate('(e)=>{e.checked=true;e.dispatchEvent(new Event("change"))}');click('progressPlay');q.wait_for_timeout(400);click('metroBtn');q.wait_for_timeout(1050)
 trace=q.evaluate('NV_TEST.trace');beats=[x['time'] for x in trace if x['type']=='beat'];chords=[x['time'] for x in trace if x['type']=='chord'];assert len(chords)>=4 and len(beats)>=2
 assert all(min(abs(x-y) for y in beats)<1e-8 for x in chords if beats[0]<=x<=beats[-1])
 value('bpm',180);q.wait_for_timeout(500);click('progressPlay');click('metroBtn')
 print('Silent clock, live metro join, tempo resync, stop PASS',flush=True)
 for code in q.locator('#languageSelect option').evaluate_all('(es)=>es.map(e=>e.value)'):
  sel('languageSelect',code);assert q.locator('#chordRange option').count()==2 and q.locator('#progressTuning option').count()==3
  if code!='ja':assert q.locator('#progressTuning option').first.inner_text()!='各ルートを平均律に固定'
 print('12 language controls PASS',flush=True);assert not errors,errors
 # Actual production page service worker install + transport in offline mode.
 c2=b.new_context();q=c2.new_page();requests=[];q.on('request',lambda r:requests.append(r.url));q.goto(base)
 q.wait_for_function('navigator.serviceWorker.controller',timeout=50000)
 keys=q.evaluate("async()=>await caches.keys()");assert any('3.1.0' in k for k in keys),keys
 c2.set_offline(True);q.reload();q.wait_for_function('window.NVCustom');click('progressAdd');click('progressPlay');q.wait_for_function("document.querySelector('#chordPlay').classList.contains('running')");click('progressPlay')
 print('PWA cache and live playback offline PASS',flush=True);assert all(x.startswith(base) for x in requests),requests
 b.close()
