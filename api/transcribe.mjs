export default async function handler(req,res){
res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
if(process.env.VERCEL_ENV!=='preview')return res.status(503).json({error:'Preview only'});
const key=process.env.GROQ_API_KEY,model='whisper-large-v3-turbo';
if(!key)return res.status(503).json({error:'Voice unavailable'});
if(req.method==='GET')return res.status(200).json({model,configured:true});
if(req.method!=='POST'||req.headers.origin!=='https://'+req.headers.host)return res.status(403).json({error:'Request rejected'});
const {audio,format}=req.body||{};
if(!['webm','mp4','ogg'].includes(format)||typeof audio!=='string'||audio.length>3600000||! /^[A-Za-z0-9+/]+={0,2}$/.test(audio))return res.status(400).json({error:'Invalid audio'});
try{const bytes=Buffer.from(audio,'base64');if(bytes.length<100||bytes.length>2700000)return res.status(400).json({error:'Invalid audio size'});
const form=new FormData();form.append('file',new Blob([bytes],{type:'audio/'+format}),'voice.'+format);form.append('model',model);form.append('response_format','json');
const r=await fetch('https://api.groq.com/openai/v1/audio/transcriptions',{method:'POST',headers:{Authorization:'Bearer '+key},body:form,signal:AbortSignal.timeout(25000)});
if(!r.ok)return res.status(r.status===429?429:502).json({error:'Transcription unavailable ('+r.status+')'});
const d=await r.json();return res.status(200).json({text:typeof d.text==='string'?d.text.slice(0,4000):''});
}catch{return res.status(502).json({error:'Voice service unavailable'});}
}