import {createAdmissionGuard} from '../src/request-guard.mjs';
const guard=createAdmissionGuard({maxConcurrent:2,maxPerMinute:12});
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
 if(process.env.VERCEL_ENV!=='preview')return res.status(503).json({error:'Preview only'});
 const key=process.env.GROQ_API_KEY,model='whisper-large-v3-turbo';
 if(!key||!/^gsk_[A-Za-z0-9_-]+$/.test(key))return res.status(503).json({error:'Voice unavailable'});
 if(req.method==='GET')return res.status(200).json({model,configured:true});
 if(req.method!=='POST')return res.status(405).json({error:'POST required'});
 if(req.headers.origin!=='https://'+req.headers.host)return res.status(403).json({error:'Request rejected'});
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return res.status(415).json({error:'JSON required'});
 if(Number(req.headers['content-length']||0)>3650000)return res.status(413).json({error:'Audio request exceeds capacity'});
 const {audio,format}=req.body||{};
 if(!['webm','mp4','ogg'].includes(format)||typeof audio!=='string'||audio.length>3600000||!/^[A-Za-z0-9+/]+={0,2}$/.test(audio)||audio.length%4!==0)return res.status(400).json({error:'Invalid audio'});
 const bytes=Buffer.from(audio,'base64');
 if(bytes.length<100||bytes.length>2700000||bytes.toString('base64')!==audio)return res.status(400).json({error:'Invalid audio size or encoding'});
 const validHeader=format==='webm'?bytes.subarray(0,4).equals(Buffer.from([0x1a,0x45,0xdf,0xa3])):format==='ogg'?bytes.subarray(0,4).toString()==='OggS':bytes.subarray(4,8).toString()==='ftyp';
 if(!validHeader)return res.status(400).json({error:'Audio format does not match its header'});
 const lease=guard.acquire();
 if(!lease.ok){res.setHeader('Retry-After',String(lease.retryAfter));return res.status(429).json({error:'Voice service busy. Retry later.'});}
 try{
  const form=new FormData();form.append('file',new Blob([bytes],{type:'audio/'+format}),'voice.'+format);form.append('model',model);form.append('response_format','json');
  const r=await fetch('https://api.groq.com/openai/v1/audio/transcriptions',{method:'POST',headers:{Authorization:'Bearer '+key},body:form,redirect:'error',signal:AbortSignal.timeout(25000)});
  if(!r.ok)return res.status(r.status===429?429:502).json({error:'Transcription unavailable ('+r.status+')'});
  const d=await r.json();
  if(typeof d.text!=='string'||!d.text.trim())return res.status(422).json({error:'No speech was recognised. Try another recording.'});
  if(d.text.length>20000)return res.status(413).json({error:'Transcript exceeds capacity. Record a shorter segment.'});
  return res.status(200).json({text:d.text});
 }catch{return res.status(502).json({error:'Voice service unavailable'});}finally{lease.release();}
}
