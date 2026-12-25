// CI-only entry point. Do not deploy. This has no provider credentials or external network calls.
export {PreviewBudget} from '../../workers/preview-budget.mjs';
import {sharedBudget} from '../../workers/preview-budget.mjs';
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.hostname!=='127.0.0.1'||request.method!=='POST'||url.pathname!=='/test-reserve')return new Response(null,{status:404});
 const result=await sharedBudget(env,await request.text());
 return Response.json(result,{status:result.allowed?200:result.status});
}};
