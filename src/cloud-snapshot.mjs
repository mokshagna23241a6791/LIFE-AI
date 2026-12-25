import {cleanEncryptedEnvelope} from './encrypted-backup.mjs';
import {cleanProjects} from './project-data.mjs';
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export class CloudError extends Error{
 constructor(status,message){super(message);this.status=status;}
}
export function cloudConfig(env){
 if(env.LIFE_CLOUD_ENABLED!=='true'||env.VERCEL_ENV!=='preview')return null;
 const url=env.SUPABASE_URL,key=env.SUPABASE_PUBLISHABLE_KEY;
 if(typeof url!=='string'||!/^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(url)||typeof key!=='string'||!/^sb_publishable_[A-Za-z0-9_-]{10,200}$/.test(key))return null;
 return {url:url.replace(/\/$/,''),key};
}
export function bearer(header){
 const match=typeof header==='string'&&header.match(/^Bearer ([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)$/);
 if(!match||header.length>10000)throw new CloudError(401,'Cloud sign-in required.');
 return match[1];
}
export function snapshotRevision(value){
 if(value!==null&&(typeof value!=='string'||!uuid.test(value)))throw new CloudError(400,'Invalid snapshot revision.');
 return value;
}
export function snapshotPayload(value){
 try{return Array.isArray(value)?cleanProjects(value):cleanEncryptedEnvelope(value);}catch{throw new CloudError(400,'Invalid workspace snapshot or capacity exceeded.');}
}
export function cloudService(config,{request=fetch,newRevision=()=>crypto.randomUUID()}={}){
 if(!config)throw new CloudError(503,'Cloud backup is disabled.');
 async function call(path,{method='GET',token,body,prefer}={}){
  const headers={apikey:config.key,Accept:'application/json'};
  if(token)headers.Authorization='Bearer '+token;
  if(body!==undefined)headers['Content-Type']='application/json';
  if(prefer)headers.Prefer=prefer;
  let response;
  try{response=await request(config.url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),redirect:'error',cache:'no-store',signal:AbortSignal.timeout(10000)});}catch{throw new CloudError(502,'Cloud service unavailable. Your local data was not changed.');}
  if(response.status===401||response.status===403)throw new CloudError(401,'Cloud sign-in expired or access was denied.');
  if(response.status===429)throw new CloudError(429,'Cloud service rate limit reached.');
  if(response.status===409)throw new CloudError(409,'Cloud snapshot changed. Reload before saving.');
  if(!response.ok)throw new CloudError(502,'Cloud request failed.');
  if(response.status===204)return null;
  try{return await response.json();}catch{throw new CloudError(502,'Invalid cloud response.');}
 }
 async function identity(token){
  const user=await call('/auth/v1/user',{token});
  if(!user||!uuid.test(user.id)||user.is_anonymous===true||!user.email_confirmed_at)throw new CloudError(403,'A verified email account is required.');
  return user.id;
 }
 // Server-only session primitives; never serialize these results to a browser.
 function validRefresh(value){return typeof value==='string'&&/^[A-Za-z0-9_-]{8,2048}$/.test(value);}
 function sessionResult(session,token,userId){
  if(!validRefresh(session?.refresh_token)||!Number.isSafeInteger(session?.expires_in)||session.expires_in<1||session.expires_in>86400)throw new CloudError(502,'Invalid cloud session.');
  return {accessToken:token,refreshToken:session.refresh_token,expiresIn:session.expires_in,userId};
 }
 async function passwordSession(email,password){
   const trimmedEmail=typeof email==='string'?email.trim():''; if(!trimmedEmail||trimmedEmail.length>254||!/^\S+@\S+\.\S+$/.test(trimmedEmail)||typeof password!=='string'||password.length<1||password.length>256)throw new CloudError(400,'Enter a valid email and password.');
   let session;try{session=await call('/auth/v1/token?grant_type=password',{method:'POST',body:{email:trimmedEmail,password}});}catch(e){if(e.status===429||e.status===502||e.status===503||e.status===504)throw e;throw new CloudError(401,'Unable to sign in. Check your credentials.');}
   const token=bearer('Bearer '+session?.access_token);
   return {session,token,userId:await identity(token)};
 }

 const table='/rest/v1/mokshagna_workspace_snapshots';
 const filter=id=>'user_id=eq.'+id;
 const select='select=revision,payload,updated_at';
 function result(rows){
  if(!Array.isArray(rows)||rows.length>1)throw new CloudError(502,'Invalid snapshot response.');
  if(!rows.length)return {revision:null,plans:[],updatedAt:null};
  const row=rows[0];if(!uuid.test(row?.revision)||typeof row.updated_at!=='string'||!Number.isFinite(Date.parse(row.updated_at)))throw new CloudError(502,'Invalid snapshot metadata.');
  const payload=snapshotPayload(row.payload);return Array.isArray(payload)?{revision:row.revision,plans:payload,updatedAt:row.updated_at}:{revision:row.revision,encrypted:payload,updatedAt:row.updated_at};
 }
 return {
  async verifyIdentity(token){return identity(bearer('Bearer '+token));},
  async signIn(email,password){const {token}=await passwordSession(email,password);return {accessToken:token};},
  async startSession(email,password){const {session,token,userId}=await passwordSession(email,password);return sessionResult(session,token,userId);},
  async renewSession(refreshToken){
   if(!validRefresh(refreshToken))throw new CloudError(401,'Cloud sign-in required.');
   let session;
   try{session=await call('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:refreshToken}});}
   catch(e){if(e.status===429||e.status===502||e.status===503||e.status===504)throw e;throw new CloudError(401,'Cloud sign-in expired.');}
   const token=bearer('Bearer '+session?.access_token);
   return sessionResult(session,token,await identity(token));
  },
  async signOut(token){await call('/auth/v1/logout?scope=local',{method:'POST',token});return {signedOut:true};},
  async load(token){const id=await identity(token);return result(await call(table+'?'+filter(id)+'&'+select,{token}));},
  async save(token,revision,plans){
   snapshotRevision(revision);const payload=snapshotPayload(plans);
   const id=await identity(token),next=newRevision();
   const fields={revision:next,payload,updated_at:new Date().toISOString()};
   const rows=revision===null?
    await call(table+'?'+select,{method:'POST',token,body:{user_id:id,...fields},prefer:'return=representation'}):
    await call(table+'?'+filter(id)+'&revision=eq.'+revision+'&'+select,{method:'PATCH',token,body:fields,prefer:'return=representation'});
   const saved=result(rows);if(saved.revision!==next)throw new CloudError(409,'Cloud snapshot changed. Reload before saving.');
   return saved;
  },
  async remove(token,revision){
   if(snapshotRevision(revision)===null)throw new CloudError(400,'Load an existing snapshot before deletion.');
   const id=await identity(token);
   const rows=await call(table+'?'+filter(id)+'&revision=eq.'+revision+'&select=revision',{method:'DELETE',token,prefer:'return=representation'});
   if(!Array.isArray(rows)||rows.length!==1||rows[0]?.revision!==revision)throw new CloudError(409,'Cloud snapshot changed. Reload before deleting.');
   return {deleted:true};
  }
 };
}
