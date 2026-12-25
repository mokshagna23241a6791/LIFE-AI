// Shared, persistent preview budgets. No prompt, account, token or IP is stored.
// UTC fixed windows; this is a request-start budget, not a provider token quota.
const limits={provider:{minute:5,day:60},cloud:{minute:10,day:120}};
export function reserveBudget(previous,bucket,now){
 if(!Object.hasOwn(limits,bucket)||!Number.isSafeInteger(now)||now<0)throw Error('Invalid quota request.');
 const minute=Math.floor(now/60000),day=Math.floor(now/86400000),limit=limits[bucket];
 const state={minute,day,minuteCount:previous?.minute===minute?previous.minuteCount:0,dayCount:previous?.day===day?previous.dayCount:0};
 if(!Number.isSafeInteger(state.minuteCount)||state.minuteCount<0||!Number.isSafeInteger(state.dayCount)||state.dayCount<0)throw Error('Invalid quota state.');
 if(state.dayCount>=limit.day)return {allowed:false,retryAfter:Math.max(1,Math.ceil(((day+1)*86400000-now)/1000)),state};
 if(state.minuteCount>=limit.minute)return {allowed:false,retryAfter:Math.max(1,Math.ceil(((minute+1)*60000-now)/1000)),state};
 state.minuteCount++;state.dayCount++;return {allowed:true,state};
}
export class PreviewBudget {
 constructor(ctx){this.storage=ctx.storage;}
 async fetch(request){
  if(request.method!=='POST'||new URL(request.url).pathname!=='/reserve')return new Response(null,{status:404});
  const bucket=await request.text();if(!Object.hasOwn(limits,bucket))return Response.json({allowed:false},{status:400});
  try{
   const result=await this.storage.transaction(async txn=>{
    const previous=await txn.get(bucket),next=reserveBudget(previous,bucket,Date.now());
    if(next.allowed)await txn.put(bucket,next.state);
    return {allowed:next.allowed,...(next.allowed?{}:{retryAfter:next.retryAfter})};
   });
   return Response.json(result,{status:result.allowed?200:429});
  }catch{return Response.json({allowed:false},{status:503});}
 }
}
export async function sharedBudget(env,bucket){
 try{
  if(!env.PREVIEW_BUDGET)return {allowed:false,status:503};
  const stub=env.PREVIEW_BUDGET.get(env.PREVIEW_BUDGET.idFromName('shared-preview-v1'));
  const response=await stub.fetch('https://budget.internal/reserve',{method:'POST',body:bucket});
  const data=await response.json();
  if(response.status===200&&data.allowed===true)return {allowed:true};
  if(response.status===429&&Number.isInteger(data.retryAfter)&&data.retryAfter>=1&&data.retryAfter<=86400)return {allowed:false,status:429,retryAfter:data.retryAfter};
 }catch{}
 return {allowed:false,status:503};
}
