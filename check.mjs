import { readdir, readFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
const paths=['server.mjs','public/app.js',...(await readdir('src')).filter(f=>f.endsWith('.mjs')).map(f=>`src/${f}`),...(await readdir('tests')).filter(f=>f.endsWith('.mjs')).map(f=>`tests/${f}`)];
for(const path of paths){const r=spawnSync(process.execPath,['--check',path],{stdio:'inherit'});if(r.status!==0)process.exit(1);}
for(const path of ['public/index.html','public/styles.css','public/mark.svg'])if(!(await readFile(path,'utf8')).trim())throw new Error(`Empty asset: ${path}`);
console.log(`Syntax and asset checks passed (${paths.length} scripts, 3 assets). No transpilation is required.`);
