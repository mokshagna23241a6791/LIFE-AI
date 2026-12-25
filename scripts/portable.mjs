import {securePortableHtml} from './content-policy.mjs';
import {readFileSync,writeFileSync,mkdirSync,cpSync} from 'node:fs';
const read=file=>readFileSync(file,'utf8');
const data=(file,type)=>'data:'+type+';base64,'+readFileSync('public/'+file).toString('base64');
const css=read('public/styles.css').replace(/url\(\/(media\/[^)]+\.woff2)\)/g,(_,file)=>'url('+data(file,'font/woff2')+')');
const js=[read('src/workflow.mjs'),read('src/browser-profile.js'),read('src/progress-engine.mjs').replaceAll('export function','function'),read('src/outcome-engine.mjs').replaceAll('export function','function'),read('src/project-data.mjs').replace(/^import[^\n]*\n/gm,'').replaceAll('export function','function'),read('src/practical-tools.mjs').replaceAll('export function','function'),read('src/workspace-merge.mjs').replace(/^import[^\n]*\n/,'').replaceAll('export function','function'),read('src/encrypted-backup.mjs').replace(/^import[^\n]*\n/,'').replaceAll('export async function','async function').replaceAll('export function','function'),read('src/mission-engine.mjs').replaceAll('export function','function'),read('public/app.js').replace(/^import[^\n]*\n/gm,'')].join('\n');
const html=read('public/index.html')
  .replaceAll('/mark.svg',data('mark.svg','image/svg+xml'))
  .replace('<link rel="stylesheet" href="/styles.css">',()=>'<style>'+css+'</style>')
  .replace('<script type="module" src="/app.js"></script>',()=>'<script type="module">'+js+'</script>')
  .replace('<script type="module" src="/decision-lab.js"></script>',()=>'<script type="module">'+read('src/decision-engine.mjs').replaceAll('export function','function')+'\n'+read('public/decision-lab.js').replace(/^import[^\n]*\n/,'')+'</script>')
  .replace('<script type="module" src="/practical-tools.js"></script>',()=>'<script type="module">'+read('src/practical-tools.mjs').replaceAll('export function','function')+'\n'+read('public/practical-tools.js').replace(/^import[^\n]*\n/,'')+'</script>')
  .replace('<script type="module" src="/evidence-lab.js"></script>',()=>'<script type="module">'+read('src/evidence-engine.mjs').replaceAll('export function','function')+'\n'+read('public/evidence-lab.js').replace(/^import[^\n]*\n/,'')+'</script>')
  .replace('<script type="module" src="/wave-bg.js"></script>',()=>'<script type="module">'+read('public/wave-bg.js')+'</script>')
  .replace('Guest plans stay in this browser. Account plans stay on this server. Use demo credentials only.', 'Device profiles are separate from server accounts. Create one here first. Refresh locks it. Clearing browser data removes it.')
  .replace('Welcome back','Device sign-in')
  .replace('Local demo · No external actions','On this device · No login required');
mkdirSync('dist',{recursive:true});
cpSync('workers/static-headers','dist/_headers');
cpSync('public/media','dist/media',{recursive:true});
mkdirSync('dist/vendor',{recursive:true});
cpSync('public/document-reader.mjs','dist/document-reader.mjs');
for(const file of ['pdf.mjs','pdf.worker.mjs'])cpSync('node_modules/pdfjs-dist/build/'+file,'dist/vendor/'+file);
for(const folder of ['cmaps','standard_fonts','wasm'])cpSync('node_modules/pdfjs-dist/'+folder,'dist/vendor/'+folder,{recursive:true});
cpSync('node_modules/pdfjs-dist/LICENSE','dist/vendor/PDFJS-LICENSE.txt');
cpSync('node_modules/fflate/esm/browser.js','dist/vendor/fflate.mjs');
cpSync('node_modules/fflate/LICENSE','dist/vendor/FFLATE-LICENSE.txt');
writeFileSync('dist/index.html',securePortableHtml(html.replace('</body>',()=>'<script>'+read('src/document-chunks.mjs').replace('export function chunkDocument','function chunkDocument')+'\nwindow.lifeChunkDocument=chunkDocument;</script>'+read('public/assistant-panel.html')+'</body>').replace(/<link\b[^>]*href="https:\/\/fonts\.googleapis\.com\/[^">]*"[^>]*>/gi,'')));

// Validate every emitted inline script, including combined portable modules.
import {spawnSync} from 'node:child_process';
const built=read('dist/index.html');
if(!built.includes('function mountDecisionLab')||!built.includes('function decisionSummary')||built.includes('src="/decision-lab.js"'))throw Error('Decision lab was not bundled.');
for(const match of built.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
  if(/\bsrc\s*=/.test(match[1]))continue;
  const args=['--input-type='+(/type=["']module["']/.test(match[1])?'module':'commonjs'),'--check'];
  const result=spawnSync(process.execPath,args,{input:match[2],encoding:'utf8'});
  if(result.status!==0)throw Error('Portable script syntax failure: '+result.stderr);
}
console.log('Portable build scripts and decision bundle validated.');
