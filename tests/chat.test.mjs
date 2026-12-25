import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/chat.mjs';
function res(){return {code:0,body:null,setHeader(){},status(n){this.code=n;return this},json(x){this.body=x;return this}}}
test('chat rejects invalid requests and handles provider responses',async()=>{
 const old={...process.env}, original=globalThis.fetch;
 try{
 process.env.VERCEL_ENV='preview';process.env.GEMINI_API_KEY='mock';process.env.GEMINI_MODEL='gemini-test';
 const req={method:'POST',headers:{host:'example.test',origin:'https://example.test'},body:{messages:[{role:'user',text:'What is 2+2?'}]}};
 let out=res();await handler({...req,method:'GET'},out);assert.equal(out.code,405);
 out=res();await handler({...req,headers:{...req.headers,origin:'https://other.test'}},out);assert.equal(out.code,403);
 out=res();await handler({...req,body:{messages:[]}},out);assert.equal(out.code,400);
 globalThis.fetch=async(url,options)=>{assert.equal(options.headers['x-goog-api-key'],'mock');assert.equal(JSON.parse(options.body).contents[0].parts[0].text,'What is 2+2?');return {ok:true,json:async()=>({candidates:[{content:{parts:[{text:'4'}]}}]})}};
 out=res();await handler(req,out);assert.equal(out.code,200);assert.equal(out.body.answer,'4');
 globalThis.fetch=async()=>({ok:false,status:429});out=res();await handler(req,out);assert.equal(out.code,429);
 delete process.env.GEMINI_API_KEY;out=res();await handler(req,out);assert.equal(out.code,503);
 process.env.VERCEL_ENV='production';out=res();await handler(req,out);assert.equal(out.code,503);
 }finally{globalThis.fetch=original;for(const k of ['VERCEL_ENV','GEMINI_API_KEY','GEMINI_MODEL']){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k]}}
});
