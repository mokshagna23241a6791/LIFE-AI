import assert from 'node:assert/strict';
const url='http://127.0.0.1:8788/test-reserve';
let ready=false;for(let i=0;i<60;i++){try{if((await fetch(url,{method:'GET',signal:AbortSignal.timeout(1500)})).status===404){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,1000));}
assert.ok(ready,'Budget runtime did not start');
// Avoid crossing a minute boundary during the test.
const offset=Date.now()%60000;if(offset>50000)await new Promise(r=>setTimeout(r,61000-offset));
const reserve=bucket=>fetch(url,{method:'POST',body:bucket});
const results=await Promise.all(Array.from({length:8},()=>reserve('provider')));
assert.equal(results.filter(r=>r.status===200).length,5);
assert.equal(results.filter(r=>r.status===429).length,3);
console.log('WORKER PASS: real Durable Object enforces shared quota for concurrent calls');
assert.equal((await reserve('provider')).status,429);
assert.equal((await reserve('cloud')).status,200);
console.log('WORKER PASS: cloud request budget separate from AI budget');
assert.equal((await reserve('invalid')).status,503);
console.log('WORKER PASS: invalid shared quota bucket fails closed');
