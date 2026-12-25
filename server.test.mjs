import test,{before,after} from 'node:test';import assert from 'node:assert/strict';import {makeServer} from '../server.mjs';
let server,url;before(async()=>{server=makeServer({database:':memory:',provider:{available:false}});await new Promise((resolve,reject)=>{
  server.once('error', reject);
  server.listen(0,'127.0.0.1',resolve);
});url=`http://127.0.0.1:${server.address().port}`;});after(async()=>{await new Promise(r=>server.close(r));});
const post=(path,body,headers={})=>fetch(url+path,{method:'POST',headers:{'Content-Type':'application/json',...headers},body:JSON.stringify(body)});
test('serves UI with security headers',async()=>{const r=await fetch(url);assert.equal(r.status,200);assert.match(r.headers.get('content-security-policy'),/script-src 'self'/);assert.match(await r.text(),/Make life/);});
test('local preview API works',async()=>{const r=await post('/api/workflow/preview',{problem:'Test',domain:'learning'});assert.equal(r.status,200);assert.equal((await r.json()).demo,true);});
test('bad input, malformed JSON, oversize request rejected',async()=>{assert.equal((await post('/api/workflow/preview',{problem:' '})).status,400);assert.equal((await fetch(url+'/api/workflow/preview',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'})).status,400);assert.equal((await post('/api/workflow/preview',{problem:'a'.repeat(17000)})).status,413);});
test('no live calls by default',async()=>{assert.equal((await post('/api/workflow/preview',{problem:'x',mode:'live'})).status,503);assert.equal((await (await fetch(url+'/api/status')).json()).liveAvailable,false);});
test('cross-origin mutation denied and internal files not served',async()=>{assert.equal((await post('/api/budget',{}, {Origin:'https://other.example'})).status,403);assert.equal((await fetch(url+'/server.mjs')).status,404);});
test('budget API verifies correct paise',async()=>{const r=await post('/api/budget',{income:'30000',fixed:'12000',variable:'8000',saving:'5000'});assert.equal(r.status,200);assert.equal((await r.json()).available,500000);});
test('account lifecycle, isolation and revision checks',async()=>{
 const credentials={name:'testaccount',password:'synthetic test only'};
 const signup=await post('/api/account/register',credentials);
 assert.equal(signup.status,200);
 const Cookie=signup.headers.get('set-cookie').split(';')[0];
 const save={name:credentials.name,rev:0,plans:[]};
 assert.equal((await post('/api/account/save',save)).status,401);
 assert.equal((await post('/api/account/save',save,{Cookie})).status,200);
 assert.equal((await post('/api/account/save',save,{Cookie})).status,409);
 assert.equal((await post('/api/account/save',{...save,name:'other'},{Cookie})).status,401);
 await post('/api/account/logout',{},{Cookie});
 assert.equal((await post('/api/account/save',save,{Cookie})).status,401);
 assert.equal((await post('/api/account/login',{...credentials,password:'wrong password'})).status,401);
 assert.equal((await post('/api/account/login',credentials)).status,200);
});
