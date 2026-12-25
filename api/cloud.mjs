import {cloudConfig,cloudService,bearer,CloudError} from '../src/cloud-snapshot.mjs';
import {createAdmissionGuard} from '../src/request-guard.mjs';
const guard=createAdmissionGuard({maxConcurrent:3,maxPerMinute:30});
const loginGuard=createAdmissionGuard({maxConcurrent:1,maxPerMinute:8});
export default async function handler(req,res,env=process.env){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
 const config=cloudConfig(env);
 if(req.method==='GET')return res.status(200).json({configured:Boolean(config)});
 if(!config)return res.status(503).json({error:'Cloud backup is disabled.'});
 if(req.method!=='POST')return res.status(405).json({error:'POST required.'});
 if(req.headers.origin!=='https://'+req.headers.host)return res.status(403).json({error:'Origin rejected.'});
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return res.status(415).json({error:'JSON required.'});
 if(Number(req.headers['content-length']||0)>1700000)return res.status(413).json({error:'Cloud request exceeds capacity.'});
 const body=req.body;
 if(!body||typeof body!=='object'||Array.isArray(body)||!['signin','signout','load','save','saveEncrypted','delete'].includes(body.action))return res.status(400).json({error:'Invalid cloud action.'});
 const maxBody=body.action==='saveEncrypted'?1700000:1500000;
 if(Number(req.headers['content-length']||0)>maxBody||new TextEncoder().encode(JSON.stringify(body)).length>maxBody)return res.status(413).json({error:'Cloud request exceeds capacity.'});
 const lease=(body.action==='signin'?loginGuard:guard).acquire();
 if(!lease.ok){res.setHeader('Retry-After',String(lease.retryAfter));return res.status(429).json({error:'Cloud service busy. Retry later.'});}
 try{
  const service=cloudService(config);
  if(body.action==='signin')return res.status(200).json(await service.signIn(body.email,body.password));
  const token=bearer(req.headers.authorization);
  if(body.action==='signout')return res.status(200).json(await service.signOut(token));
  if(body.action==='load')return res.status(200).json(await service.load(token));
  if(body.action==='save'){if(!Array.isArray(body.plans))throw new CloudError(400,'Invalid plain snapshot.');return res.status(200).json(await service.save(token,body.revision,body.plans));}
  if(body.action==='saveEncrypted'){if(!body.encrypted||typeof body.encrypted!=='object'||Array.isArray(body.encrypted))throw new CloudError(400,'Invalid encrypted snapshot.');return res.status(200).json(await service.save(token,body.revision,body.encrypted));}
  return res.status(200).json(await service.remove(token,body.revision));
 }catch(e){return res.status(e instanceof CloudError?e.status:502).json({error:e instanceof CloudError?e.message:'Cloud service unavailable.'});}
 finally{lease.release();}
}
