// Best-effort warm-instance guard; not a distributed/authenticated rate limiter.
export function createAdmissionGuard({maxConcurrent=3,maxPerMinute=30,windowMs=60000,maxPerDay=null,dayMs=86400000,clock=Date.now}={}){
 if(!Number.isInteger(maxConcurrent)||maxConcurrent<1||!Number.isInteger(maxPerMinute)||maxPerMinute<1||!Number.isFinite(windowMs)||windowMs<=0||maxPerDay!==null&&(!Number.isInteger(maxPerDay)||maxPerDay<1)||!Number.isFinite(dayMs)||dayMs<=0)throw Error('Invalid guard limits.');
 let active=0,starts=[],daily=[],cooldownUntil=0;
 return {
  cooldown(seconds){if(typeof seconds!=='number'||!Number.isFinite(seconds)||seconds<1)seconds=60;cooldownUntil=Math.max(cooldownUntil,clock()+Math.min(3600,seconds)*1000);},
  acquire(){
   const now=clock();starts=starts.filter(t=>now-t<windowMs);daily=daily.filter(t=>now-t<dayMs);
   if(now<cooldownUntil)return {ok:false,reason:'provider-cooldown',retryAfter:Math.max(1,Math.ceil((cooldownUntil-now)/1000))};
   if(maxPerDay!==null&&daily.length>=maxPerDay)return {ok:false,reason:'daily',retryAfter:Math.max(1,Math.ceil((daily[0]+dayMs-now)/1000))};
   if(active>=maxConcurrent)return {ok:false,reason:'busy',retryAfter:5};
   if(starts.length>=maxPerMinute)return {ok:false,reason:'rate',retryAfter:Math.max(1,Math.ceil((starts[0]+windowMs-now)/1000))};
   starts.push(now);if(maxPerDay!==null)daily.push(now);active++;let released=false;
   return {ok:true,release(){if(!released){released=true;active--;}}};
  }
 };
}
export function validateChatEnvelope(body){
 if(!body||typeof body!=='object'||Array.isArray(body))return {ok:false,status:400,error:'Invalid request body'};
 const messages=body.messages;
 if(!Array.isArray(messages)||messages.length<1||messages.length>12||Array.from(messages).some((m,i)=>!m||m.role!==(i%2===0?'user':'assistant')||typeof m.text!=='string'||!m.text.trim())||messages.at(-1).role!=='user')return {ok:false,status:400,error:'Invalid conversation'};
 // Only accepted fields travel to the AI service. Unrecognized fields are ignored.
 const clean=messages.map(({role,text})=>({role,text}));
 if(new TextEncoder().encode(JSON.stringify(clean)).length>240000)return {ok:false,status:413,error:'Conversation exceeds processing capacity. Split it into smaller sections; your text has not been truncated.'};
 const topic=body.researchTopic;
 const researchTopic=body.researchConsent===true&&typeof topic==='string'&&topic.trim().length>=2&&topic.length<=240&&!/[\r\n]/.test(topic)?topic.trim():null;
 return {ok:true,messages:clean,researchTopic};
}
