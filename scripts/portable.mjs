import {readFileSync,writeFileSync,mkdirSync,cpSync} from 'node:fs';
const read=file=>readFileSync(file,'utf8');
const data=(file,type)=>'data:'+type+';base64,'+readFileSync('public/'+file).toString('base64');
const css=read('public/styles.css').replace(/url\(\/(media\/[^)]+\.woff2)\)/g,(_,file)=>'url('+data(file,'font/woff2')+')');
const js=[read('src/workflow.mjs'),read('src/browser-profile.js'),read('public/app.js')].join('\n');
const html=read('public/index.html')
  .replaceAll('/mark.svg',data('mark.svg','image/svg+xml'))
  .replace('<link rel="stylesheet" href="/styles.css">',()=>'<style>'+css+'</style>')
  .replace('<script type="module" src="/app.js"></script>',()=>'<script type="module">'+js+'</script>')
  .replace('<script type="module" src="/decision-lab.js"></script>',()=>'<script type="module">'+read('src/decision-engine.mjs').replaceAll('export function','function')+'\n'+read('public/decision-lab.js').replace(/^import[^\n]*\n/,'')+'</script>')
  .replace('Guest plans stay in this browser. Account plans stay on this server. Use demo credentials only.', 'Device profiles are separate from server accounts. Create one here first. Refresh locks it. Clearing browser data removes it.')
  .replace('Welcome back','Device sign-in')
  .replace('Local demo · No external actions','On this device · No login required');
mkdirSync('dist',{recursive:true});
cpSync('public/media','dist/media',{recursive:true});
writeFileSync('dist/index.html',html.replace('</body>',()=>'<script>'+read('src/document-chunks.mjs').replace('export function chunkDocument','function chunkDocument')+'\nwindow.lifeChunkDocument=chunkDocument;</script>'+read('public/assistant-panel.html')+'</body>'));
