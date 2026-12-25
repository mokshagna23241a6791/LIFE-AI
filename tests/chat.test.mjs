import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/chat.mjs';
function res(){return {code:0,body:null,setHeader(){},status(n){this.code=n;return this},json(x){this.body=x;return this}}}
test('chat rejects invalid requests and handles provider responses',async()=>{
 const old={...process.env}, original=globalThis.fetch;
 try{
 process.env.VERCEL_ENV='preview';process.env.GROQ_API_KEY='gsk_mock';
 const req={method:'POST',headers:{host:'example.test',origin:'https://example.test','content-type':'application/json'},body:{messages:[{role:'user',text:'What is 2+2?'}]}};
 let out=res();await handler({...req,method:'GET'},out);assert.equal(out.code,200);assert.equal(out.body.configured,true);
 out=res();await handler({...req,method:'PUT'},out);assert.equal(out.code,405);
 out=res();await handler({...req,headers:{...req.headers,origin:'https://other.test'}},out);assert.equal(out.code,403);
 out=res();await handler({...req,body:{messages:[]}},out);assert.equal(out.code,400);
 globalThis.fetch=async(url,options)=>{assert.equal(options.headers.Authorization,'Bearer gsk_mock');assert.equal(JSON.parse(options.body).messages.at(-1).content,'What is 2+2?');return {ok:true,json:async()=>({choices:[{message:{content:'4'}}]})}};
 out=res();await handler(req,out);assert.equal(out.code,200);assert.equal(out.body.answer,'4');
 globalThis.fetch=async()=>({ok:false,status:429});out=res();await handler(req,out);assert.equal(out.code,429);
 delete process.env.GROQ_API_KEY;out=res();await handler(req,out);assert.equal(out.code,503);
 process.env.VERCEL_ENV='production';out=res();await handler(req,out);assert.equal(out.code,503);
 }finally{globalThis.fetch=original;for(const k of ['VERCEL_ENV','GROQ_API_KEY']){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k]}}
});
