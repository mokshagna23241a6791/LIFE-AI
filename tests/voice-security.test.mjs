import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/transcribe.mjs';
const key='gsk_fixture_not_real';
const validHeaders={host:'fixture.test',origin:'https://fixture.test','content-type':'application/json'};
const validAudio=Buffer.concat([Buffer.from([0x1a,0x45,0xdf,0xa3]),Buffer.alloc(100)]).toString('base64');
const request=(over={})=>({method:'POST',headers:{...validHeaders},body:{audio:validAudio,format:'webm'},...over});
async function call(req,reply={text:'Synthetic transcript'},status=200,env='preview'){
 const oldKey=process.env.GROQ_API_KEY,oldEnv=process.env.VERCEL_ENV,original=globalThis.fetch;
 process.env.GROQ_API_KEY=key;process.env.VERCEL_ENV=env;
 let calls=0,code,body,headers={};globalThis.fetch=async(url,opts)=>{calls++;assert.equal(url,'https://api.groq.com/openai/v1/audio/transcriptions');assert.equal(opts.redirect,'error');return {status,ok:status===200,json:async()=>reply};};
 const res={setHeader(k,v){headers[k]=v;},status(n){code=n;return this;},json(v){body=v;return this;}};
 try{await handler(req,res);return {code,body,headers,calls};}finally{globalThis.fetch=original;if(oldKey===undefined)delete process.env.GROQ_API_KEY;else process.env.GROQ_API_KEY=oldKey;if(oldEnv===undefined)delete process.env.VERCEL_ENV;else process.env.VERCEL_ENV=oldEnv;}
}
test('voice disabled outside preview',async()=>assert.equal((await call(request(),{},200,'production')).code,503));
test('voice health status makes no provider call',async()=>{const x=await call(request({method:'GET'}));assert.equal(x.code,200);assert.equal(x.calls,0);assert.equal(x.headers['Cache-Control'],'no-store');});
test('voice rejects unsupported method',async()=>assert.equal((await call(request({method:'PUT'}))).code,405));
test('voice rejects cross-origin',async()=>assert.equal((await call(request({headers:{...validHeaders,origin:'https://evil.test'}}))).code,403));
test('voice rejects invalid content type',async()=>assert.equal((await call(request({headers:{...validHeaders,'content-type':'text/plain'}}))).code,415));
test('voice rejects oversized body declaration',async()=>assert.equal((await call(request({headers:{...validHeaders,'content-length':'3650001'}}))).code,413));
for(const body of [{audio:'bad!',format:'webm'},{audio:'AAA',format:'webm'},{audio:validAudio,format:'mp4'},{audio:validAudio,format:'ogg'},{audio:validAudio,format:'wav'},{audio:'AAAA',format:'webm'}])test('voice rejects malformed audio '+JSON.stringify(body).slice(-30),async()=>{const x=await call(request({body}));assert.equal(x.code,400);assert.equal(x.calls,0);});
test('voice returns full valid transcript',async()=>{const text='x'.repeat(5000);const x=await call(request(),{text});assert.equal(x.code,200);assert.equal(x.body.text,text);});
test('voice handles empty transcription',async()=>assert.equal((await call(request(),{text:' '})).code,422));
test('voice rejects excessively long transcript without truncation',async()=>assert.equal((await call(request(),{text:'x'.repeat(20001)})).code,413));
test('voice handles provider rate limit',async()=>assert.equal((await call(request(),{},429)).code,429));
test('voice handles provider error',async()=>assert.equal((await call(request(),{},500)).code,502));
