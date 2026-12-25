import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {webcrypto} from 'node:crypto';
import {cleanProjects} from '../src/project-data.mjs';
const script=readFileSync(new URL('../src/browser-profile.js',import.meta.url),'utf8');
const pass='fixture-passphrase-123';
const name='fixtureprofile';
const id='life-portable-v1:'+name;
const project={id:'p1',objective:'Synthetic private objective',domain:'general',metric:'one result',demo:true,steps:['test'],done:[]};
function fixture(store=new Map()){
 const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const ctx=vm.createContext({TextEncoder,TextDecoder,Uint8Array,crypto:webcrypto,localStorage,cleanProjects,btoa,atob});
 const backend=vm.runInContext(script+'\nportableBackend()',ctx);
 return {backend,store};
}
const register=b=>b('/api/account/register',{name,password:pass});
const login=b=>b('/api/account/login',{name,password:pass});
test('compact encrypted profile round trip and deletion',async()=>{
 const {backend,store}=fixture();await register(backend);await backend('/api/account/save',{plans:[project]});
 const stored=JSON.parse(store.get(id));assert.equal(stored.version,2);assert.equal(typeof stored.data,'string');assert.ok(!store.get(id).includes(project.objective));
 await backend('/api/account/logout',{});const reopened=await login(backend);assert.equal(reopened.plans[0].objective,project.objective);
 await backend('/api/account/delete-device-profile',{});assert.equal(store.has(id),false);await assert.rejects(login(backend),/No profile here/);
});
test('legacy numeric-byte encrypted record remains readable and converts on save',async()=>{
 const {backend,store}=fixture();await register(backend);await backend('/api/account/save',{plans:[project]});await backend('/api/account/logout',{});
 const stored=JSON.parse(store.get(id));const legacy=Object.fromEntries(['salt','iv','data'].map(k=>[k,[...Uint8Array.from(atob(stored[k]),c=>c.charCodeAt(0))]]));store.set(id,JSON.stringify(legacy));
 assert.equal((await login(backend)).plans[0].id,project.id);await backend('/api/account/save',{plans:[project]});assert.equal(JSON.parse(store.get(id)).version,2);
});
test('wrong password leaves ciphertext unchanged',async()=>{
 const {backend,store}=fixture();await register(backend);await backend('/api/account/logout',{});const before=store.get(id);
 await assert.rejects(backend('/api/account/login',{name,password:'incorrect-fixture-password'}),/Incorrect password/);assert.equal(store.get(id),before);
});
test('malformed profile cannot be overwritten during login',async()=>{
 const {backend,store}=fixture();store.set(id,'{"salt":[-1],"iv":[],"data":[]}');const before=store.get(id);
 await assert.rejects(login(backend),/Unreadable device profile/);assert.equal(store.get(id),before);
});
test('signed-out device cannot delete a profile',async()=>{
 const {backend,store}=fixture();await register(backend);await backend('/api/account/logout',{});await assert.rejects(backend('/api/account/delete-device-profile',{}),/Reopen/);assert.ok(store.has(id));
});
test('two concurrent registrations cannot overwrite first encrypted profile',async()=>{
 const store=new Map(),a=fixture(store).backend,b=fixture(store).backend;
 const result=await Promise.allSettled([register(a),register(b)]);assert.equal(result.filter(x=>x.status==='fulfilled').length,1);assert.equal(result.filter(x=>x.status==='rejected').length,1);assert.ok(store.has(id));
});
test('stale signed-in tab cannot delete newer profile data',async()=>{
 const {backend,store}=fixture();await register(backend);const other=fixture(store).backend;await login(other);await other('/api/account/save',{plans:[project]});
 await assert.rejects(backend('/api/account/delete-device-profile',{}),/Reopen/);assert.equal((await login(other)).plans[0].id,project.id);
});
