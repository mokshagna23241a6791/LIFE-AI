// Cloudflare Access application JWT validation for Workers with Static Assets.
// No authentication decisions are made from unverified request headers.
function decodePart(value,max){
 if(typeof value!=='string'||value.length>max||!/^[A-Za-z0-9_-]+$/.test(value)||value.length%4===1)throw Error('Invalid token encoding');
 const bytes=Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 let round='';for(const byte of bytes)round+=String.fromCharCode(byte);
 if(btoa(round).replace(/=+$/,'').replace(/\+/g,'-').replace(/\//g,'_')!==value)throw Error('Invalid token encoding');
 return bytes;
}
const objectPart=(value,max)=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(decodePart(value,max)));
export async function verifyAccessToken(token,env,{request=fetch,now=()=>Date.now()/1000}={}){
 try{
  const issuer=env.LIFE_CF_ACCESS_ISSUER,audience=env.LIFE_CF_ACCESS_AUD;
  if(env.LIFE_CF_ACCESS_ENABLED!=='true'||typeof issuer!=='string'||!/^https:\/\/[a-z0-9-]+\.cloudflareaccess\.com$/.test(issuer)||typeof audience!=='string'||! /^[a-f0-9]{64}$/i.test(audience))return false;
  if(typeof token!=='string'||token.length>12000)return false;
  const parts=token.split('.');if(parts.length!==3)return false;
  const head=objectPart(parts[0],2048),claims=objectPart(parts[1],8192),sig=decodePart(parts[2],1024);
  const t=now();
  if(head?.alg!=='RS256'||typeof head.kid!=='string'||!head.kid||head.kid.length>128||head.crit!==undefined)return false;
  if(claims?.iss!==issuer||!Array.isArray(claims.aud)||!claims.aud.includes(audience)||claims.type!=='app'||typeof claims.sub!=='string'||!claims.sub||typeof claims.email!=='string'||!claims.email.includes('@'))return false;
  if(!Number.isFinite(claims.exp)||claims.exp<=t||!Number.isFinite(claims.iat)||claims.iat>t+30||claims.iat>claims.exp||(claims.nbf!==undefined&&(!Number.isFinite(claims.nbf)||claims.nbf>t)))return false;
  const response=await request(issuer+'/cdn-cgi/access/certs',{redirect:'error',signal:AbortSignal.timeout(4000),headers:{Accept:'application/json'}});
  if(!response.ok)return false;
  const data=await response.json();
  if(!Array.isArray(data.keys)||data.keys.length>10)return false;
  const matches=data.keys.filter(k=>k.kid===head.kid&&k.kty==='RSA'&&(!k.alg||k.alg==='RS256')&&(!k.use||k.use==='sig'));
  if(matches.length!==1)return false;
  const key=await crypto.subtle.importKey('jwk',matches[0],{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
  return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,sig,new TextEncoder().encode(parts[0]+'.'+parts[1]));
 }catch{return false;}
}
