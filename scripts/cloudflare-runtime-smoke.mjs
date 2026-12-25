import assert from 'node:assert/strict';
const origin='http://127.0.0.1:8787';
let ready=false;
for(let i=0;i<60;i++){try{const r=await fetch(origin+'/api/chat',{signal:AbortSignal.timeout(1500)});if(r.ok){ready=true;break;}}catch{}await new Promise(resolve=>setTimeout(resolve,1000));}
assert.ok(ready,'Local workerd server did not start');
const html=await fetch(origin+'/');
assert.equal(html.status,200);
assert.equal(html.headers.get('x-content-type-options'),'nosniff');
assert.match(await html.text(),/MOKSHAGNA AI/);
console.log('WORKER PASS: portable static application and security headers');
for(const path of ['/api/chat','/api/cloud','/api/transcribe']){
 const response=await fetch(origin+path);assert.equal(response.status,200);assert.equal((await response.json()).configured,false);
 const post=await fetch(origin+path,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:'{}'});assert.equal(post.status,503);
 console.log('WORKER PASS: default-disabled live route '+path);
}
assert.equal((await fetch(origin+'/api/not-a-route')).status,404);
console.log('WORKER PASS: unknown API returns 404');
const vendor=await fetch(origin+'/vendor/pdf.mjs');assert.equal(vendor.status,200);await vendor.body.cancel();
console.log('WORKER PASS: local document extraction module served');
