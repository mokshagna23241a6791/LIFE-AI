import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/cloud.mjs';
const configured={VERCEL_ENV:'preview',LIFE_CLOUD_ENABLED:'true',SUPABASE_URL:'https://fixture.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fixture000000'};
const token='synthetic.jwt.fixture';
const validHeaders={host:'fixture.test',origin:'https://fixture.test','content-type':'application/json',authorization:'Bearer '+token};
function request(over={}){return {method:'POST',headers:{...validHeaders},body:{action:'load'},...over};}
async function run(req,env=configured){
 const old=Object.fromEntries(Object.keys(configured).map(k=>[k,process.env[k]]));
 const originalFetch=globalThis.fetch;let calls=0;
 globalThis.fetch=async()=>{calls++;throw Error('Unexpected network request');};
 for(const k of Object.keys(configured)){if(env[k]===undefined)delete process.env[k];else process.env[k]=env[k];}
 let code=200,body,headers={};const res={setHeader(k,v){headers[k]=v;},status(n){code=n;return this;},json(v){body=v;return this;}};
 try{await handler(req,res);return {code,body,headers,calls};}
 finally{globalThis.fetch=originalFetch;for(const [k,v] of Object.entries(old)){if(v===undefined)delete process.env[k];else process.env[k]=v;}}
}
test('GET reports disabled without configuration',async()=>{const x=await run(request({method:'GET'}),{});assert.equal(x.code,200);assert.deepEqual(x.body,{configured:false});assert.equal(x.calls,0);});
test('GET reports configured without exposing keys',async()=>{const x=await run(request({method:'GET'}));assert.deepEqual(x.body,{configured:true});assert.equal(x.calls,0);assert.equal(x.headers['Cache-Control'],'no-store');assert.equal(x.headers['Referrer-Policy'],'no-referrer');});
test('disabled cloud POST refuses all requests',async()=>assert.equal((await run(request(),{})).code,503));
test('production cloud cannot be enabled by preview flag',async()=>assert.equal((await run(request(),{...configured,VERCEL_ENV:'production'})).code,503));
for(const method of ['PUT','PATCH','DELETE','OPTIONS','HEAD'])test('cloud rejects unsupported method '+method,async()=>{const x=await run(request({method}));assert.equal(x.code,405);assert.equal(x.calls,0);});
for(const origin of [undefined,null,'null','http://fixture.test','https://evil.test','https://fixture.test.evil.test','https://fixture.test/'])test('cloud rejects invalid origin '+origin,async()=>{const x=await run(request({headers:{...validHeaders,origin}}));assert.equal(x.code,403);assert.equal(x.calls,0);});
for(const type of [undefined,'text/plain','application/x-www-form-urlencoded','multipart/form-data','application/jsonp'])test('cloud rejects content type '+type,async()=>{const x=await run(request({headers:{...validHeaders,'content-type':type}}));assert.equal(x.code,415);assert.equal(x.calls,0);});
test('cloud rejects declared oversized request',async()=>{const x=await run(request({headers:{...validHeaders,'content-length':'1500001'}}));assert.equal(x.code,413);assert.equal(x.calls,0);});
for(const body of [null,[],{},'load',{action:'unknown'},{action:123},{action:'signup'},{action:'admin'}])test('cloud rejects unsupported body '+JSON.stringify(body),async()=>{const x=await run(request({body}));assert.equal(x.code,400);assert.equal(x.calls,0);});
test('cloud rejects oversized actual body',async()=>{const x=await run(request({body:{action:'save',extra:'x'.repeat(1500000)}}));assert.equal(x.code,413);assert.equal(x.calls,0);});
for(const action of ['load','save','delete','signout'])test('cloud requires authentication for '+action,async()=>{const x=await run(request({headers:{...validHeaders,authorization:undefined},body:{action}}));assert.equal(x.code,401);assert.equal(x.calls,0);});
test('cloud requires valid sign-in credentials',async()=>{const x=await run(request({body:{action:'signin',email:'bad',password:''}}));assert.equal(x.code,400);assert.equal(x.calls,0);});
test('cloud save rejects invalid revision before provider request',async()=>{const x=await run(request({body:{action:'save',revision:'bad',plans:[]}}));assert.equal(x.code,400);assert.equal(x.calls,0);});
test('cloud delete requires revision before provider request',async()=>{const x=await run(request({body:{action:'delete',revision:null}}));assert.equal(x.code,400);assert.equal(x.calls,0);});
test('cloud save rejects invalid project before provider request',async()=>{const x=await run(request({body:{action:'save',revision:null,plans:[{}]}}));assert.equal(x.code,400);assert.equal(x.calls,0);});
