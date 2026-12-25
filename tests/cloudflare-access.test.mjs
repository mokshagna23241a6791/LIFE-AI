import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyAccessToken} from '../workers/access-token.mjs';
const issuer='https://fixture.cloudflareaccess.com',aud='a'.repeat(64),now=1700000000;
const env={LIFE_CF_ACCESS_ENABLED:'true',LIFE_CF_ACCESS_ISSUER:issuer,LIFE_CF_ACCESS_AUD:aud};
const pair=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
const jwk={...await crypto.subtle.exportKey('jwk',pair.publicKey),kid:'fixture-key',alg:'RS256',use:'sig'};
const base={iss:issuer,aud:[aud],type:'app',sub:'synthetic-id',email:'test@example.test',iat:now-60,exp:now+600};
const enc=v=>Buffer.from(JSON.stringify(v)).toString('base64url');
async function token(over={},header={}){
 const body=enc({alg:'RS256',kid:jwk.kid,...header})+'.'+enc({...base,...over});
 const sig=await crypto.subtle.sign('RSASSA-PKCS1-v1_5',pair.privateKey,new TextEncoder().encode(body));
 return body+'.'+Buffer.from(sig).toString('base64url');
}
const opts={now:()=>now,request:async(url,init)=>{assert.equal(url,issuer+'/cdn-cgi/access/certs');assert.equal(init.redirect,'error');return Response.json({keys:[jwk]});}};
test('valid signed application token accepted',async()=>assert.equal(await verifyAccessToken(await token(),env,opts),true));
for(const [name,change] of [['expired',{exp:now}],['issuer',{iss:'https://wrong.cloudflareaccess.com'}],['audience',{aud:['wrong']}],['not yet valid',{nbf:now+10}],['future issue',{iat:now+100}],['wrong type',{type:'org'}],['missing user',{sub:''}],['service token',{email:undefined}]]){
 test('reject '+name,async()=>assert.equal(await verifyAccessToken(await token(change),env,opts),false));
}
test('reject wrong algorithm',async()=>assert.equal(await verifyAccessToken(await token({}, {alg:'none'}),env,opts),false));
test('reject unknown key',async()=>assert.equal(await verifyAccessToken(await token({}, {kid:'unknown'}),env,opts),false));
test('reject signature tampering',async()=>{const p=(await token()).split('.');p[1]=enc({...base,email:'other@example.test'});assert.equal(await verifyAccessToken(p.join('.'),env,opts),false);});
test('reject disabled integration',async()=>assert.equal(await verifyAccessToken(await token(),{...env,LIFE_CF_ACCESS_ENABLED:'false'},opts),false));
test('reject invalid configured issuer',async()=>assert.equal(await verifyAccessToken(await token(),{...env,LIFE_CF_ACCESS_ISSUER:'https://example.test'},opts),false));
test('reject unavailable signing keys',async()=>assert.equal(await verifyAccessToken(await token(),env,{...opts,request:async()=>{throw Error('unavailable');}}),false));
test('reject missing token',async()=>assert.equal(await verifyAccessToken(null,env,opts),false));
