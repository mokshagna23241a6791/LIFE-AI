import { readdir, readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
const paths=['server.mjs','public/app.js','public/decision-lab.js','public/practical-tools.js','public/wave-bg.js','public/evidence-lab.js','public/document-reader.mjs','src/browser-profile.js','scripts/portable.mjs','scripts/content-policy.mjs','scripts/evaluate-live-ai.mjs',...(await readdir('api')).filter(f=>f.endsWith('.mjs')).map(f=>`api/${f}`),...(await readdir('src')).filter(f=>f.endsWith('.mjs')).map(f=>`src/${f}`),...(await readdir('tests')).filter(f=>f.endsWith('.mjs')).map(f=>`tests/${f}`)];
for(const path of paths){const r=spawnSync(process.execPath,['--check',path],{stdio:'inherit'});if(r.status!==0)process.exit(1);}
for(const path of ['public/index.html','public/styles.css','public/mark.svg'])if(!(await readFile(path,'utf8')).trim())throw new Error(`Empty asset: ${path}`);
console.log(`Syntax and asset checks passed (${paths.length} scripts, 3 assets). No transpilation is required.`);

const panel=await readFile('public/assistant-panel.html','utf8');
for(const match of panel.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)){const result=spawnSync(process.execPath,['--input-type=module','--check'],{input:match[1],encoding:'utf8'});if(result.status!==0)throw Error('Assistant script syntax failure: '+result.stderr);}
console.log('Assistant module syntax passed.');
const tests=spawnSync(process.execPath,['--test'],{stdio:'inherit'});if(tests.status!==0)process.exit(1);
