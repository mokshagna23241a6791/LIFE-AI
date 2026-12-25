import {evaluationCases,runEvaluation} from '../src/ai-evaluation.mjs';
// Owner-operated only. No CI job, no secrets in reports, and no automatic retries.
const live=process.argv.includes('--live');
const start=Number(process.env.MOKSHAGNA_EVAL_START??0),max=Number(process.env.MOKSHAGNA_EVAL_MAX??3);
if(!Number.isInteger(start)||start<0||start>=evaluationCases.length||!Number.isInteger(max)||max<1||max>5)throw Error('Choose a valid case offset and 1–5 requests.');
const selected=evaluationCases.slice(start,start+max);
if(!live){
 console.log(JSON.stringify({mode:'dry-run',cases:selected.map(x=>x.id),requests:0,liveRequired:'--live and verified free provider capacity'},null,2));
}else{
 if(process.env.MOKSHAGNA_EVAL_FREE_QUOTA_CONFIRMED!=='true')throw Error('Confirm free provider capacity before any live requests.');
 let origin;try{origin=new URL(process.env.MOKSHAGNA_EVAL_ORIGIN);}catch{throw Error('Configure the reviewed HTTPS preview origin.');}
 if(origin.protocol!=='https:'||origin.username||origin.password||origin.port||origin.pathname!=='/'||origin.search||origin.hash||!/^life-ai-personal-planner-[a-z0-9-]+-mokshagnanani2006-8547\.vercel\.app$/.test(origin.hostname))throw Error('Use the exact reviewed project preview URL.');
 const protection=process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
 const report=await runEvaluation(selected,async text=>{
  const response=await fetch(new URL('/api/chat',origin),{method:'POST',redirect:'error',cache:'no-store',headers:{'Content-Type':'application/json',Origin:origin.origin,...(protection?{'x-vercel-protection-bypass':protection}:{})},body:JSON.stringify({messages:[{role:'user',text}]}),signal:AbortSignal.timeout(45000)});
  let data;try{data=await response.json();}catch{}
  return {status:response.status,data};
 },{maxRequests:max});
 console.log(JSON.stringify({mode:'live',...report,note:'Narrow synthetic known-answer checks only. Human review still required.'},null,2));
 if(!report.complete||report.passed!==report.selected)process.exitCode=1;
}
