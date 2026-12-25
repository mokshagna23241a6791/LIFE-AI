export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method==='GET' && process.env.VERCEL_ENV==='preview'){
 if(!process.env.LIFE_AI_GOOGLE_KEY)return res.status(503).json({error:'Missing key'});
 try{
 const upstream=await fetch('https://generativelanguage.googleapis.com/v1beta/models',{headers:{'x-goog-api-key':process.env.LIFE_AI_GOOGLE_KEY},signal:AbortSignal.timeout(10000)});
 if(!upstream.ok){
 const failure=await upstream.json().catch(()=>({}));
 const reason=failure.error?.details?.find(d=>typeof d.reason==='string')?.reason;
 return res.status(502).json({providerStatus:upstream.status,reason:typeof reason==='string'&&/^[A-Z0-9_]{1,100}$/.test(reason)?reason:'UNKNOWN',keyHasOuterWhitespace:process.env.LIFE_AI_GOOGLE_KEY!==process.env.LIFE_AI_GOOGLE_KEY.trim(),credentialFormat:/^AQ\.[A-Za-z0-9_-]+$/.test(process.env.LIFE_AI_GOOGLE_KEY)?'AQ':/^AIza[A-Za-z0-9_-]+$/.test(process.env.LIFE_AI_GOOGLE_KEY)?'AIza':'unrecognized',quoted:/^["']|["']$/.test(process.env.LIFE_AI_GOOGLE_KEY)});
 }
 const data=await upstream.json();
 return res.status(200).json({configuredModel:process.env.GEMINI_MODEL,models:(data.models||[]).filter(m=>m.supportedGenerationMethods?.includes('generateContent')).map(m=>m.name)});
 }catch{return res.status(502).json({error:'Provider connection failed'});}
 }
 if(req.method!=='POST') return res.status(405).json({error:'POST required'});
 // Preview only until persistent authentication and quotas are implemented.
 if(process.env.VERCEL_ENV!=='preview') return res.status(503).json({error:'AI preview only'});
 const key=process.env.LIFE_AI_GOOGLE_KEY, model=process.env.GEMINI_MODEL;
 if(!key||!model||!/^gemini-[a-z0-9.-]+$/.test(model)) return res.status(503).json({error:'Gemini configuration missing'});
 const origin=req.headers.origin;
 if(!origin||origin!=='https://'+req.headers.host) return res.status(403).json({error:'Origin rejected'});
 const messages=req.body?.messages;
 if(!Array.isArray(messages)||messages.length<1||messages.length>12||messages.some(m=>!m||!['user','assistant'].includes(m.role)||typeof m.text!=='string'||!m.text.trim()||m.text.length>4000)||messages.at(-1).role!=='user') return res.status(400).json({error:'Invalid conversation'});
 try{
 const response=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+model+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},signal:AbortSignal.timeout(25000),body:JSON.stringify({systemInstruction:{parts:[{text:'You are LIFE AI, a general assistant and personal planning helper. Answer the actual question. Explain clearly. Do not claim to have browsed, accessed personal records or executed actions. Be transparent about uncertainty.'}]},contents:messages.map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.text}]})),generationConfig:{maxOutputTokens:2048}})});
 if(!response.ok){
 const code=response.status;
 const messages={400:'Gemini rejected the request or API key (400)',401:'Gemini authentication failed (401)',403:'Gemini access denied (403)',404:'Configured Gemini model unavailable (404)',429:'Gemini quota reached (429)',503:'Gemini temporarily unavailable (503)'};
 console.warn('Gemini upstream HTTP status',code);
 return res.status(code===429?429:502).json({error:messages[code]||'Gemini provider error ('+code+')'});
 }
 const data=await response.json();
 const answer=data.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text||'').join('').trim();
 if(!answer)return res.status(502).json({error:'No AI answer returned'});
 return res.status(200).json({answer});
 }catch{return res.status(502).json({error:'AI service unavailable'});}
}
