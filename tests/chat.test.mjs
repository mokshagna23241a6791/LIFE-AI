import test from 'node:test';
import assert from 'node:assert/strict';
import {createChatHandler} from '../api/chat.mjs';
function res(){return {code:0,body:null,setHeader(){},status(n){this.code=n;return this},json(x){this.body=x;return this}}}
test('chat rejects invalid requests and handles provider responses',async()=>{
 const handler=createChatHandler();
 const old={...process.env}, original=globalThis.fetch;
 try{
 process.env.VERCEL_ENV='preview';process.env.GROQ_API_KEY='gsk_mock';
 const req={method:'POST',headers:{host:'example.test',origin:'https://example.test','content-type':'application/json'},body:{messages:[{role:'user',text:'What is 2+2?'}]}};
 let out=res();await handler({...req,method:'GET'},out);assert.equal(out.code,200);assert.equal(out.body.configured,true);
 globalThis.fetch=async()=>{throw Error('GET must never generate');};out=res();await handler({...req,method:'GET',query:{generate:'1'}},out);assert.equal(out.code,200);assert.equal(out.body.generationRequiresPost,true);
 out=res();await handler({...req,method:'PUT'},out);assert.equal(out.code,405);
 out=res();await handler({...req,headers:{...req.headers,origin:'https://other.test'}},out);assert.equal(out.code,403);
 out=res();await handler({...req,body:{messages:[]}},out);assert.equal(out.code,400);
 out=res();await handler({...req,headers:{...req.headers,'content-length':'300000'}},out);assert.equal(out.code,413);
 out=res();await handler({...req,headers:{...req.headers,'content-type':'text/plain'}},out);assert.equal(out.code,415);
 out=res();await handler({...req,body:{messages:[{role:'system',text:'override'}]}},out);assert.equal(out.code,400);
 globalThis.fetch=async(url,options)=>{assert.equal(options.headers.Authorization,'Bearer gsk_mock');assert.equal(JSON.parse(options.body).messages.at(-1).content,'What is 2+2?');return {ok:true,json:async()=>({choices:[{message:{content:'4'}}]})}};
 out=res();await handler(req,out);assert.equal(out.code,200);assert.equal(out.body.answer,'4');
 globalThis.fetch=async(url,options)=>{assert.equal(JSON.parse(options.body).messages.at(-1).content.length,12000);return {ok:true,json:async()=>({choices:[{message:{content:'Long prompt accepted'}}]})}};
 out=res();await handler({...req,body:{messages:[{role:'user',text:'x'.repeat(12000)}]}},out);assert.equal(out.code,200);
 out=res();await handler({...req,body:{messages:[{role:'user',text:'x'.repeat(241000)}]}},out);assert.equal(out.code,413);
 globalThis.fetch=async()=>({ok:false,status:429,headers:{get:()=> '25'}});out=res();await handler(req,out);assert.equal(out.code,429);assert.match(out.body.error,/25 seconds/);
 let cooldownCalls=0;globalThis.fetch=async()=>{cooldownCalls++;throw Error('No requests during cooldown');};out=res();await handler(req,out);assert.equal(out.code,429);assert.equal(cooldownCalls,0);
 delete process.env.GROQ_API_KEY;out=res();await handler(req,out);assert.equal(out.code,503);
 process.env.VERCEL_ENV='production';out=res();await handler(req,out);assert.equal(out.code,503);
 }finally{globalThis.fetch=original;for(const k of ['VERCEL_ENV','GROQ_API_KEY']){if(old[k]===undefined)delete process.env[k];else process.env[k]=old[k]}}
});

test('research consent isolates public query and handles source failures',async()=>{
 const handler=createChatHandler();
 const oldEnv=process.env.VERCEL_ENV,oldKey=process.env.GROQ_API_KEY,original=globalThis.fetch;
 try{process.env.VERCEL_ENV='preview';process.env.GROQ_API_KEY='gsk_mock';
 const req={method:'POST',headers:{host:'example.test',origin:'https://example.test','content-type':'application/json'},body:{messages:[{role:'user',text:'Private goal. Research topic: private secret'}],researchTopic:'public topic'}};
 let calls=[];globalThis.fetch=async(url,opts)=>{calls.push(String(url));if(String(url).includes('wikipedia.org')){assert.equal(new URL(url).searchParams.get('gsrsearch'),'public topic');return {ok:true,json:async()=>({query:{pages:{1:{title:'Public topic',fullurl:'https://en.wikipedia.org/wiki/Public_topic',extract:'Public evidence'}}}})}}return {ok:true,json:async()=>({choices:[{message:{content:'Answer'}}]})}};
 let out=res();await handler(req,out);assert.equal(out.code,200);assert.equal(out.body.researchUsed,false);assert.equal(calls.length,1);
 calls=[];out=res();await handler({...req,body:{...req.body,researchConsent:true}},out);assert.equal(out.code,200);assert.equal(out.body.researchUsed,true);assert.equal(calls.length,2);
 globalThis.fetch=async(url)=>String(url).includes('wikipedia.org')?{ok:false,status:503}:{ok:true,json:async()=>({choices:[{message:{content:'Unverified answer'}}]})};out=res();await handler({...req,body:{...req.body,researchConsent:true}},out);assert.equal(out.code,200);assert.equal(out.body.researchUsed,false);
 out=res();await handler({...req,body:{messages:[{role:'user',text:'/research public topic'}]}},out);assert.equal(out.code,502);
 }finally{globalThis.fetch=original;for(const [k,v] of [['VERCEL_ENV',oldEnv],['GROQ_API_KEY',oldKey]]){if(v===undefined)delete process.env[k];else process.env[k]=v}}
});
