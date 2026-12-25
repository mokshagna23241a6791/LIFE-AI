import {sharedBudget} from './preview-budget.mjs';
export {PreviewBudget} from './preview-budget.mjs';
import {cloudConfig,cloudService,bearer} from '../src/cloud-snapshot.mjs';
import {readSessionCookies,sessionCookies,clearSessionCookies,withSessionCookies} from './session-cookies.mjs';
import {verifyAccessToken} from './access-token.mjs';
import chat from '../api/chat.mjs';
import cloud from '../api/cloud.mjs';
import transcribe from '../api/transcribe.mjs';
const routes=new Map([['/api/chat',{handler:chat,max:262144}],['/api/cloud',{handler:cloud,max:1700000}],['/api/transcribe',{handler:transcribe,max:3650000}]]);
const safeHeaders={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'};
function json(data,status=200,headers={}){return new Response(JSON.stringify(data),{status,headers:{...safeHeaders,...headers,'Content-Type':'application/json; charset=utf-8'}});}
async function sameSecret(a,b){
 if(typeof a!=='string'||typeof b!=='string'||a.length>256||b.length<32||b.length>256)return false;
 const encoder=new TextEncoder();
 const [x,y]=await Promise.all([a,b].map(v=>crypto.subtle.digest('SHA-256',encoder.encode(v))));
 const u=new Uint8Array(x),v=new Uint8Array(y);let diff=0;for(let i=0;i<u.length;i++)diff|=u[i]^v[i];return diff===0;
}
async function readBounded(request,max){
 const declared=request.headers.get('content-length');
 if(declared!==null&&(!/^\d+$/.test(declared)||Number(declared)>max))throw Object.assign(Error('Request exceeds capacity.'),{status:413});
 if(!request.body)throw Object.assign(Error('JSON required.'),{status:400});
 const reader=request.body.getReader();let size=0;const chunks=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();throw Object.assign(Error('Request exceeds capacity.'),{status:413});}chunks.push(value);}}
 finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
 try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));}catch{throw Object.assign(Error('Invalid JSON.'),{status:400});}
}
export function createWorker(){
 return {async fetch(request,env){
  const url=new URL(request.url),route=routes.get(url.pathname);
  if(!route){
   if(url.pathname.startsWith('/api/'))return json({error:'Unknown API endpoint.'},404);
   if(!['GET','HEAD'].includes(request.method))return json({error:'Method not allowed.'},405);
   return env.ASSETS.fetch(request);
  }
  if(!['GET','POST'].includes(request.method))return json({error:'Method not allowed.'},405);
  // Live routes require an operator secret or a verified Access application token.
  const operator=env.LIFE_CF_OPERATOR_PREVIEW==='true'&&await sameSecret(request.headers.get('x-mokshagna-preview-token'),env.LIFE_CF_PREVIEW_TOKEN);
  const browserAccess=!operator&&await verifyAccessToken(request.headers.get('cf-access-jwt-assertion'),env);
  if(url.protocol!=='https:')return json({error:'HTTPS required.'},403);
  if(request.method==='POST'&&request.headers.get('origin')!==url.origin)return json({error:'Origin rejected.'},403);
  if(request.method==='POST'&&!/^application\/json(?:;|$)/i.test(request.headers.get('content-type')||''))return json({error:'JSON required.'},415);
  const config=env.LIFE_SUPABASE_ACCESS_ENABLED==='true'&&cloudConfig({...env,VERCEL_ENV:'preview'});
  // Public capability discovery contains no user data or credentials.
  if(config&&url.pathname==='/api/cloud'&&request.method==='GET')return json({configured:true});
  // Separate opt-in for cookie sessions until browser and concurrency tests pass.
  const cookieEnabled=Boolean(config)&&env.LIFE_COOKIE_SESSIONS_ENABLED==='true'; let preloadedBody;
  if(cookieEnabled&&url.pathname==='/api/cloud'&&request.method==='POST'){
   let input;
   try{input=await readBounded(request,route.max);preloadedBody=input;}catch(e){return json({error:e.message},e.status||400);}
   if(['sessionStart','sessionRestore','sessionEnd'].includes(input?.action)){
    const budget=await sharedBudget(env,'cloud');
    if(!budget.allowed)return json({error:'Authentication allowance reached or unavailable.'},budget.status,budget.retryAfter?{'Retry-After':String(budget.retryAfter)}:{});
    const service=cloudService(config),cookies=readSessionCookies(request.headers.get('cookie'));
    try{
     if(input.action==='sessionEnd'){
      try{if(cookies.access){try{await service.signOut(cookies.access);}catch(e){if(e.status===401&&cookies.refresh){const renewed=await service.renewSession(cookies.refresh);await service.signOut(renewed.accessToken);}else throw e;}}else if(cookies.refresh){const renewed=await service.renewSession(cookies.refresh);await service.signOut(renewed.accessToken);}}
      catch{return withSessionCookies(json({error:'Local session cleared; remote revocation not confirmed.'},502),clearSessionCookies());}
      return withSessionCookies(json({signedOut:true}),clearSessionCookies());
     }
     if(input.action==='sessionRestore'&&cookies.access){
      try{const userId=await service.verifyIdentity(cookies.access);return json({authenticated:true,userId},200,{'Cache-Control':'private, no-store'});}catch(e){if(e.status!==401)throw e;}
     }
     const session=input.action==='sessionStart'?await service.startSession(input.email,input.password):await service.renewSession(cookies.refresh);
     return withSessionCookies(json({authenticated:true,userId:session.userId}),sessionCookies(session));
    }catch(e){const status=e.status||502;const message=status===401?'Sign-in required.':status===400?e.message:status===429?'Authentication rate limit reached. Retry later.':'Session service unavailable.';return json({error:message},status);}
   }
  }
  let supabaseAccess=false;
  let cloudAdmissionUsed=false;
  const cookieAccess=cookieEnabled&&!request.headers.has('authorization')?readSessionCookies(request.headers.get('cookie')).access:null;
  const authorization=request.headers.get('authorization')||(cookieAccess?'Bearer '+cookieAccess:null);
  if(config&&!operator&&!browserAccess&&authorization){
   const admission=await sharedBudget(env,'cloud');
   if(!admission.allowed)return json({error:'Authentication request allowance reached or unavailable.'},admission.status,admission.retryAfter?{'Retry-After':String(admission.retryAfter)}:{});
   cloudAdmissionUsed=true;
   try{await cloudService(config).verifyIdentity(bearer(authorization));supabaseAccess=true;}catch{}
  }
  const loginCandidate=Boolean(config)&&url.pathname==='/api/cloud'&&request.method==='POST';
  if(!operator&&!browserAccess&&!supabaseAccess&&!loginCandidate){
   if(request.method==='GET')return json({configured:false,hosting:'cloudflare',mode:'local-only'});
   return json({error:'Protected live preview is not enabled. Local tools remain available.'},503);
  }
  let body;
  if(request.method==='POST'){
   if(preloadedBody!==undefined){body=preloadedBody;}else{try{body=await readBounded(request,route.max);}catch(e){return json({error:e.status?e.message:'Unable to read request.'},e.status||400);}}
  }
  if(!operator&&!browserAccess&&!supabaseAccess&&(!loginCandidate||body?.action!=='signin'))return json({error:'Sign-in required.'},401);
  if(request.method==='POST'&&!(cloudAdmissionUsed&&url.pathname==='/api/cloud')){
   const budget=await sharedBudget(env,url.pathname==='/api/cloud'?'cloud':'provider');
   if(!budget.allowed)return json({error:budget.status===429?'Shared preview request allowance reached. Retry later.':'Shared request protection unavailable.'},budget.status,budget.retryAfter?{'Retry-After':String(budget.retryAfter)}:{});
  }
  const headers=Object.fromEntries(request.headers);headers.host=url.host;
  delete headers['x-mokshagna-preview-token'];delete headers['cf-access-jwt-assertion'];delete headers.cookie;
  if(supabaseAccess&&authorization)headers.authorization=authorization;
  const req={method:request.method,headers,body,query:Object.fromEntries(url.searchParams)};
  let status=200,response;const outputHeaders={};
  const res={setHeader(k,v){outputHeaders[k]=String(v);return this;},status(n){status=n;return this;},json(value){response=json(value,status,outputHeaders);return response;}};
  const runtime={VERCEL_ENV:'preview',GROQ_API_KEY:env.GROQ_API_KEY,LIFE_CLOUD_ENABLED:env.LIFE_CLOUD_ENABLED,SUPABASE_URL:env.SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY:env.SUPABASE_PUBLISHABLE_KEY};
  try{await route.handler(req,res,runtime);return response??json({error:'No API response.'},502);}catch{return json({error:'Preview service unavailable.'},502);}
 }};
}
export default createWorker();
