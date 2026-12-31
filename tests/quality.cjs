const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const page=fs.readFileSync('index.html','utf8'),s=page.split('<script type="module">')[1].split('</script>')[0];
const lang=['ja','en','de','nl','fr','es','it','pt','zh-Hant','zh-Hans','ko','th'];
const a=s.indexOf('const FEEDBACK_CHECKS='),b=s.indexOf('function updateFeedbackReport()',a);
const ctx={assert,console,APP_VERSION:'2.7.1',LANGS:lang};
vm.runInNewContext(s.slice(a,b)+`
const all={language:'ja',platform:'ios',standalone:true,width:390,height:844,webAudio:true,microphone:true,recorder:true,wakeLock:false,worker:true,online:false,offline:'ready',deviceId:'secret',userAgent:'secret',ip:'secret',recordings:'secret',presets:'secret'};
let n=0;
for(const language of LANGS)for(const platform of ['ios','android','desktop','INVALID'])for(const standalone of [true,false])for(const online of [true,false]){
 const r=makeFeedbackReport({...all,language,platform,standalone,online},{tuner:'passed',tempo:'issue found',harmony:'not tested',recording:'<script>long secret</script>'});
 assert(r.includes('Version: 2.7.1')&&r.includes('Language: '+language)&&r.includes('tuner: passed')&&r.includes('tempo: issue found')&&r.includes('recording: not tested'));
 assert(r.includes('Platform: '+(platform==='INVALID'?'unknown':platform)));assert(r.includes(standalone?'Launch: installed app':'Launch: browser'));
 assert(r.includes(online?'Network indicator: online / unknown':'Network indicator: offline'));
 assert(!/secret|INVALID|<script>|deviceId|userAgent|IPAddress/.test(r));assert.equal(r.split('Field checks')[1].trim().split('\\n').length,8);
 n++;
}
assert(makeFeedbackReport(all,{}, {context:'ensemble',usability:'5'}).includes('Ease of use (1–5, voluntary): 5'));assert(makeFeedbackReport(all,{}, {context:'sectional',usability:'1'}).includes('Practice context: sectional'));assert(!makeFeedbackReport(all,{}, {context:'private-secret',usability:'99'}).includes('private-secret'));assert(makeFeedbackReport(all,{}, {context:'private-secret',usability:'99'}).includes('Ease of use (1–5, voluntary): not specified'));
assert(makeFeedbackReport({language:'<x>',width:NaN,height:Infinity,platform:'<x>',offline:'<x>'},{}).includes('Viewport: unknown'));
console.log('PASS',n,'environment/result combinations; strict fields, no personal/device identifiers, no external transmission');
`,ctx);
const schema=JSON.parse(page.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);assert.equal(schema.name,'NoteVane');assert.equal(schema.alternateName,'Pitch Lab');assert.equal(schema.softwareVersion,'2.7.1');assert.equal(schema.url,'https://hiroyaan.github.io/pitch-lab/');assert.equal(schema.inLanguage.length,12);assert.equal(schema.offers.price,'0');assert(!schema.aggregateRating);
const sitemap=fs.readFileSync('sitemap.xml','utf8');
for(const l of lang){const g=fs.readFileSync('guide/'+l+'.html','utf8');
 assert(g.includes('v2.7.1 · by hiroyaan'));assert(g.includes('id="share"'));assert(g.includes('lang='+l+'&amp;feedback=1'));assert(g.includes('Pitch Lab'));assert(g.includes('href="../social-preview.png" download'));assert(g.includes('href="../social-preview.jpg" download'));const gs=JSON.parse(g.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);assert.equal(gs.inLanguage,l);assert.equal(gs.about.name,'NoteVane');assert.equal(gs.author.name,'hiroyaan');
 assert(g.includes('href="https://hiroyaan.github.io/pitch-lab/guide/'+l+'.html"'));assert(sitemap.includes('<loc>https://hiroyaan.github.io/pitch-lab/guide/'+l+'.html</loc>'));
 for(const t of lang)assert(g.includes('hreflang="'+t+'" href="https://hiroyaan.github.io/pitch-lab/guide/'+t+'.html"'),l+'/'+t);
}
assert(page.includes('id="feedbackReport" readonly'));assert(page.includes('id="feedbackSave"'));assert(page.includes('id="shareIntro" readonly'));
assert(page.includes('href="https://github.com/hiroyaan/pitch-lab/issues/new?template=field-evaluation.md"'));
const quality=s.slice(a,s.indexOf('// Installation is progressive enhancement;',a));assert(!/fetch\s*\(|XMLHttpRequest|sendBeacon|localStorage|\.getUserMedia\s*\(/.test(quality));
assert(!/<script[^>]+src=["']https?:\/\//i.test(page));
console.log('PASS 12 guides, 144 reciprocal hreflang links, sitemap, canonical brand, honest schema, static report destination and no external analytics scripts');
