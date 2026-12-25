if(process.env.CODEX_PREVIEW_HOST) process.env.LIFE_ORIGIN='https://'+process.env.CODEX_PREVIEW_HOST;
import {accounts} from './src/accounts.mjs';
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { preview, validateInput, calculateBudget, InputError } from './src/workflow.mjs';
import { createProvider } from './src/provider.mjs';
const publicDir=fileURLToPath(new URL('./public/',import.meta.url));
const files=new Map([['/','index.html'],['/index.html','index.html'],['/styles.css','styles.css'],['/app.js','app.js'],['/decision-lab.js','decision-lab.js'],['/src/decision-engine.mjs','../src/decision-engine.mjs'],['/src/progress-engine.mjs','../src/progress-engine.mjs'],['/src/project-data.mjs','../src/project-data.mjs'],['/src/practical-tools.mjs','../src/practical-tools.mjs'],['/src/evidence-engine.mjs','../src/evidence-engine.mjs'],['/src/workspace-merge.mjs','../src/workspace-merge.mjs'],['/src/encrypted-backup.mjs','../src/encrypted-backup.mjs'],['/src/mission-engine.mjs','../src/mission-engine.mjs'],['/src/outcome-engine.mjs','../src/outcome-engine.mjs'],['/practical-tools.js','practical-tools.js'],['/evidence-lab.js','evidence-lab.js'],['/mark.svg','mark.svg']]);
for(const file of 'hero business career money learning consumer style food'.split(' ').map(x=>x+'.jpg').concat(['body.woff2','display.woff2'])) files.set('/media/'+file,'media/'+file);
const mime={'.jpg':'image/jpeg','.woff2':'font/woff2','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.svg':'image/svg+xml'};
const json=(res,status,body)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body));};
async function readBody(req,limit=16000){
 if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']??'')) throw new InputError('Expected application/json.');
 let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>limit){ const error=new InputError('Request too large.');error.status=413;throw error;}chunks.push(chunk);}
 try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw new InputError('Invalid JSON.');}
}
export function makeServer({database=process.env.LIFE_DB,provider=createProvider(), allowedHost='127.0.0.1'}={}){
 const auth=accounts(database);
 const server=http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Frame-Options','DENY');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
  try{
   const host=req.headers.host??''; const validHost=new Set([process.env.LIFE_ORIGIN?new URL(process.env.LIFE_ORIGIN).hostname:allowedHost,allowedHost,'localhost','127.0.0.1']);
   const hostname=host.split(':')[0];
   if(!validHost.has(hostname)) return json(res,403,{error:{message:'Host not allowed.'}});
   const path=new URL(req.url,'http://localhost').pathname;
   if(req.method==='GET'&&path==='/api/account/session')return await auth.handle(req,res,'session',null,json);
   if(req.method==='POST'){
    if(req.headers.origin && req.headers.origin!==(process.env.LIFE_ORIGIN||`http://${host}`)) return json(res,403,{error:{message:'Origin not allowed.'}});
    if(path.startsWith('/api/account/'))return await auth.handle(req,res,path.slice(13),await readBody(req,path==='/api/account/save'?1500000:2000),json);
    if(path==='/api/workflow/preview'){
     const value=await readBody(req);const input=validateInput(value);
     if(value.mode==='live'){
      if(!provider.available) return json(res,503,{error:{message:'Live provider is disabled or its request allowance is exhausted.'}});
      try{return json(res,200,await provider.generate(input));}catch{return json(res,502,{error:{message:'Live provider did not return a valid plan. Try local mode.'}});}
     }
     if(value.mode!==undefined && value.mode!=='local') throw new InputError('Invalid mode.');
     return json(res,200,preview(input));
    }
    if(path==='/api/budget') return json(res,200,calculateBudget(await readBody(req)));
   }
   if(req.method==='GET'&&path==='/api/status')return json(res,200,{version:'0.3.0',liveAvailable:provider.available,defaultMode:'local'});
   if((req.method==='GET'||req.method==='HEAD')&&files.has(path)){
    const file=files.get(path);const content=await readFile(resolve(publicDir,file)); const ext=file.slice(file.lastIndexOf('.'));
    res.writeHead(200,{'Content-Type':mime[ext],'Cache-Control':'no-cache'});return res.end(req.method==='HEAD'?undefined:content);
   }
   return json(res,404,{error:{message:'Not found.'}});
  }catch(error){if(res.headersSent)return res.end();return json(res,error instanceof InputError?(error.status??400):500,{error:{message:error instanceof InputError?error.message:'Unable to complete the request. Please try again.'}});}
 });
 server.on("close",auth.close);
 server.requestTimeout=30000;server.headersTimeout=10000;return server;
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const port=Number(process.env.PORT??3000);if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Invalid port');
 makeServer().listen(port,process.env.LIFE_ORIGIN?'0.0.0.0':'127.0.0.1',()=>console.log(`LIFE AI running at http://127.0.0.1:${port}`));
}
