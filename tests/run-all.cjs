const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const files=fs.readdirSync(__dirname).filter(x=>x.endsWith('.cjs')&&x!=='run-all.cjs').sort();
for(const file of files){console.log('\n== '+file+' ==');const p=spawnSync(process.execPath,[path.join(__dirname,file)],{cwd:root,stdio:'inherit'});if(p.error||p.status!==0)process.exit(p.status||1)}
console.log('\nPASS: '+files.length+' independent deterministic suites.');
